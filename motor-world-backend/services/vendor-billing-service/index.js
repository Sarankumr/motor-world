const express = require("express");
const cors = require("cors");
const config = require("../../shared/config");
const { query, withTransaction } = require("../../shared/db");
const { authenticate, requireRoles } = require("../../shared/auth");
const { resolveTenant } = require("../../shared/tenant");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ service: "vendor-billing-service", status: "ok" });
});

// ---------------------------------------------------------------------------
// Vendors (ADMIN manages vendors; VENDOR sees their orders)
// ---------------------------------------------------------------------------
app.get("/api/v1/vendors", authenticate, resolveTenant, async (req, res) => {
  try {
    const { rows } = await query(
      "SELECT * FROM vendors WHERE tenant_id = $1 ORDER BY name ASC",
      [req.tenant.id]
    );
    return res.json(rows);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post("/api/v1/vendors", authenticate, requireRoles("ADMIN"), resolveTenant, async (req, res) => {
  try {
    const { name, gst_number, contact_name, phone, email, category = "OEM Parts", user_id } = req.body || {};
    if (!name) return res.status(400).json({ error: "name is required" });
    const { rows } = await query(
      `INSERT INTO vendors (tenant_id, user_id, name, gst_number, contact_name, phone, email, category)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [req.tenant.id, user_id || null, name, gst_number || null, contact_name || null, phone || null, email || null, category]
    );
    return res.status(201).json(rows[0]);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ---------------------------------------------------------------------------
// Purchase Orders (ADMIN -> VENDOR lifecycle)
// ---------------------------------------------------------------------------
app.get("/api/v1/purchase-orders", authenticate, resolveTenant, async (req, res) => {
  try {
    const params = [req.tenant.id];
    let sql = `
      SELECT po.*, v.name AS vendor_name, v.gst_number AS vendor_gst,
             COALESCE(json_agg(poi.*) FILTER (WHERE poi.id IS NOT NULL), '[]') AS items
      FROM purchase_orders po
      JOIN vendors v ON v.id = po.vendor_id
      LEFT JOIN purchase_order_items poi ON poi.purchase_order_id = po.id
      WHERE po.tenant_id = $1
    `;
    if (req.user.role === "VENDOR") {
      params.push(req.user.sub);
      sql += ` AND v.user_id = $${params.length}`;
    }
    sql += " GROUP BY po.id, v.name, v.gst_number ORDER BY po.created_at DESC";
    const { rows } = await query(sql, params);
    return res.json(rows);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post("/api/v1/purchase-orders/:id/status", authenticate, requireRoles("ADMIN", "MANAGER", "VENDOR", "TECHNICIAN"), resolveTenant, async (req, res) => {
  try {
    const { status, note } = req.body || {};
    if (!status) return res.status(400).json({ error: "status is required" });
    const { rows } = await query(
      `UPDATE purchase_orders SET status = $3, delivery_notes = COALESCE($4, delivery_notes), updated_at = NOW()
       WHERE id = $1 AND tenant_id = $2 RETURNING *`,
      [req.params.id, req.tenant.id, status, note || null]
    );
    if (!rows[0]) return res.status(404).json({ error: "Purchase order not found" });
    await query(
      `INSERT INTO purchase_order_timeline (purchase_order_id, status, note, actor_id)
       VALUES ($1, $2, $3, $4)`,
      [req.params.id, status, note || `Status changed to ${status}`, req.user.sub]
    );
    return res.json(rows[0]);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ---------------------------------------------------------------------------
// Invoices (Applies Manual Offer & Manual Credit from Job Card)
// ---------------------------------------------------------------------------
app.get("/api/v1/invoices", authenticate, resolveTenant, async (req, res) => {
  try {
    const { rows } = await query(
      `SELECT i.*, j.job_no
       FROM invoices i
       JOIN job_cards j ON j.id = i.job_card_id
       WHERE i.tenant_id = $1
       ORDER BY i.issued_at DESC`,
      [req.tenant.id]
    );
    return res.json(rows);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post("/api/v1/invoices/from-job/:jobId", authenticate, requireRoles("ADMIN", "FINANCE", "ADVISOR"), resolveTenant, async (req, res) => {
  try {
    const invoice = await withTransaction(async (client) => {
      const jobRes = await client.query(
        "SELECT * FROM job_cards WHERE id = $1 AND tenant_id = $2 LIMIT 1",
        [req.params.jobId, req.tenant.id]
      );
      const job = jobRes.rows[0];
      if (!job) throw new Error("Job card not found");

      const subtotal = Number(job.estimate_amount || 0);
      const offer = Number(job.offer_amount || 0);
      const credit = Number(job.credit_amount || 0);
      const taxable = Math.max(0, subtotal - offer - credit);
      const taxRate = Number(req.tenant.tax_rate_percent || 0) / 100;
      const taxAmount = Number((taxable * taxRate).toFixed(2));
      const totalAmount = Number((taxable + taxAmount).toFixed(2));

      const countRes = await client.query("SELECT COUNT(*)::int AS cnt FROM invoices WHERE tenant_id = $1", [req.tenant.id]);
      const invNumber = `${req.tenant.invoice_prefix}-${new Date().getFullYear()}-${1001 + countRes.rows[0].cnt}`;

      const invRes = await client.query(
        `INSERT INTO invoices (
          tenant_id, job_card_id, invoice_number, subtotal, offer_amount, credit_amount,
          tax_amount, total_amount, paid_amount, status
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,0,'UNPAID') RETURNING *`,
        [req.tenant.id, job.id, invNumber, subtotal, offer, credit, taxAmount, totalAmount]
      );

      await client.query(
        `UPDATE job_cards SET status = 'INVOICED', tax_amount = $2, invoice_amount = $3, updated_at = NOW()
         WHERE id = $1`,
        [job.id, taxAmount, totalAmount]
      );
      return invRes.rows[0];
    });
    return res.status(201).json(invoice);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post("/api/v1/payments", authenticate, requireRoles("ADMIN", "FINANCE", "ADVISOR"), resolveTenant, async (req, res) => {
  try {
    const { invoice_id, amount, method = "UPI", reference_no } = req.body || {};
    if (!invoice_id || !amount) {
      return res.status(400).json({ error: "invoice_id and amount are required" });
    }
    const result = await withTransaction(async (client) => {
      const invRes = await client.query(
        "SELECT * FROM invoices WHERE id = $1 AND tenant_id = $2 LIMIT 1",
        [invoice_id, req.tenant.id]
      );
      const inv = invRes.rows[0];
      if (!inv) throw new Error("Invoice not found");

      const payRes = await client.query(
        `INSERT INTO payments (tenant_id, invoice_id, amount, method, reference_no, recorded_by)
         VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
        [req.tenant.id, invoice_id, Number(amount), method, reference_no || null, req.user.sub]
      );

      const newPaid = Number(inv.paid_amount) + Number(amount);
      const newStatus = newPaid >= Number(inv.total_amount) ? "PAID" : "PARTIAL";

      await client.query(
        "UPDATE invoices SET paid_amount = $2, status = $3 WHERE id = $1",
        [invoice_id, newPaid, newStatus]
      );
      await client.query(
        `UPDATE job_cards SET paid_amount = $2, status = CASE WHEN $3 = 'PAID' THEN 'PAID' ELSE status END, updated_at = NOW()
         WHERE id = $1`,
        [inv.job_card_id, newPaid, newStatus]
      );
      return payRes.rows[0];
    });
    return res.status(201).json(result);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.listen(config.port.vendorBilling, () => {
  console.log(`[vendor-billing-service] listening on port ${config.port.vendorBilling}`);
});
