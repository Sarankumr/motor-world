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
  res.json({ service: "workshop-service", status: "ok" });
});

// ---------------------------------------------------------------------------
// Reference Dropdown Options (Global + Tenant-specific)
// ---------------------------------------------------------------------------
app.get("/api/v1/reference-options", authenticate, resolveTenant, async (req, res) => {
  try {
    const { rows } = await query(
      `SELECT id, tenant_id, code, label, description, sort_order, is_active
       FROM reference_options
       WHERE (tenant_id IS NULL OR tenant_id = $1) AND is_active = TRUE
       ORDER BY sort_order ASC, label ASC`,
      [req.tenant.id]
    );
    return res.json(rows);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post("/api/v1/reference-options", authenticate, requireRoles("ADMIN"), resolveTenant, async (req, res) => {
  try {
    const { code, label, description, sort_order = 10, is_global = false } = req.body || {};
    if (!code || !label) return res.status(400).json({ error: "code and label are required" });
    const tenantId = is_global && req.user.role === "SUPER_ADMIN" ? null : req.tenant.id;
    const { rows } = await query(
      `INSERT INTO reference_options (tenant_id, code, label, description, sort_order)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [tenantId, code.toUpperCase(), label, description || null, sort_order]
    );
    return res.status(201).json(rows[0]);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ---------------------------------------------------------------------------
// Customers & Vehicles
// ---------------------------------------------------------------------------
app.get("/api/v1/customers", authenticate, resolveTenant, async (req, res) => {
  try {
    const { rows } = await query(
      `SELECT c.*, COALESCE(json_agg(v.*) FILTER (WHERE v.id IS NOT NULL), '[]') AS vehicles
       FROM customers c
       LEFT JOIN vehicles v ON v.customer_id = c.id
       WHERE c.tenant_id = $1
       GROUP BY c.id
       ORDER BY c.created_at DESC`,
      [req.tenant.id]
    );
    return res.json(rows);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post("/api/v1/customers", authenticate, resolveTenant, async (req, res) => {
  try {
    const { name, phone, email, address } = req.body || {};
    if (!name || !phone) return res.status(400).json({ error: "name and phone are required" });
    const { rows } = await query(
      `INSERT INTO customers (tenant_id, name, phone, email, address)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (tenant_id, phone) DO UPDATE SET name = EXCLUDED.name, email = COALESCE(EXCLUDED.email, customers.email)
       RETURNING *`,
      [req.tenant.id, name, phone, email || null, address || null]
    );
    return res.status(201).json(rows[0]);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ---------------------------------------------------------------------------
// Job Cards (Reference Dropdown + Manual Offer & Credit Entry)
// ---------------------------------------------------------------------------
app.get("/api/v1/jobs", authenticate, resolveTenant, async (req, res) => {
  try {
    const { status, search } = req.query;
    const params = [req.tenant.id];
    let sql = `
      SELECT j.*,
             c.name AS customer_name, c.phone AS customer_phone,
             v.make_model AS vehicle_name, v.registration AS vehicle_registration,
             r.code AS reference_code, r.label AS reference_label,
             adv.name AS advisor_name, tech.name AS technician_name
      FROM job_cards j
      JOIN customers c ON c.id = j.customer_id
      JOIN vehicles v ON v.id = j.vehicle_id
      LEFT JOIN reference_options r ON r.id = j.reference_option_id
      LEFT JOIN users adv ON adv.id = j.advisor_id
      LEFT JOIN users tech ON tech.id = j.technician_id
      WHERE j.tenant_id = $1
    `;
    if (req.user.role === "CUSTOMER") {
      params.push(req.user.sub);
      sql += ` AND c.user_id = $${params.length}`;
    }
    if (status) {
      params.push(status);
      sql += ` AND j.status = $${params.length}`;
    }
    if (search) {
      params.push(`%${search}%`);
      sql += ` AND (j.job_no ILIKE $${params.length} OR c.name ILIKE $${params.length} OR v.registration ILIKE $${params.length})`;
    }
    sql += " ORDER BY j.created_at DESC";
    const { rows } = await query(sql, params);
    return res.json(rows);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.get("/api/v1/jobs/:id", authenticate, resolveTenant, async (req, res) => {
  try {
    const jobRes = await query(
      `SELECT j.*,
              c.name AS customer_name, c.phone AS customer_phone, c.email AS customer_email,
              v.make_model AS vehicle_name, v.registration AS vehicle_registration,
              r.code AS reference_code, r.label AS reference_label
       FROM job_cards j
       JOIN customers c ON c.id = j.customer_id
       JOIN vehicles v ON v.id = j.vehicle_id
       LEFT JOIN reference_options r ON r.id = j.reference_option_id
       WHERE j.id = $1 AND j.tenant_id = $2 LIMIT 1`,
      [req.params.id, req.tenant.id]
    );
    if (!jobRes.rows[0]) return res.status(404).json({ error: "Job card not found" });
    const timelineRes = await query(
      "SELECT * FROM job_timeline WHERE job_card_id = $1 ORDER BY created_at DESC",
      [req.params.id]
    );
    return res.json({ ...jobRes.rows[0], timeline: timelineRes.rows });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post("/api/v1/jobs", authenticate, resolveTenant, async (req, res) => {
  try {
    const {
      customer_name, customer_phone, customer_email,
      vehicle_registration, vehicle_make_model,
      service_type, complaint, odometer = 0, due_at,
      reference_option_id, reference_note,
      estimate_amount = 0,
      offer_label, offer_amount = 0,
      credit_reference, credit_note, credit_amount = 0,
      parts = [],
    } = req.body || {};

    if (!customer_name || !customer_phone || !vehicle_registration || !vehicle_make_model || !service_type || !complaint) {
      return res.status(400).json({
        error: "customer_name, customer_phone, vehicle_registration, vehicle_make_model, service_type, and complaint are required",
      });
    }

    const created = await withTransaction(async (client) => {
      const custRes = await client.query(
        `INSERT INTO customers (tenant_id, name, phone, email)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (tenant_id, phone) DO UPDATE SET name = EXCLUDED.name
         RETURNING id`,
        [req.tenant.id, customer_name, customer_phone, customer_email || null]
      );
      const customerId = custRes.rows[0].id;

      const vehRes = await client.query(
        `INSERT INTO vehicles (tenant_id, customer_id, registration, make_model)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (tenant_id, registration) DO UPDATE SET make_model = EXCLUDED.make_model
         RETURNING id`,
        [req.tenant.id, customerId, vehicle_registration, vehicle_make_model]
      );
      const vehicleId = vehRes.rows[0].id;

      const countRes = await client.query("SELECT COUNT(*)::int AS cnt FROM job_cards WHERE tenant_id = $1", [req.tenant.id]);
      const seq = 1001 + countRes.rows[0].cnt;
      const jobNo = `${req.tenant.job_prefix}-${new Date().getFullYear()}-${seq}`;

      const jobRes = await client.query(
        `INSERT INTO job_cards (
          tenant_id, branch_id, job_no, customer_id, vehicle_id, advisor_id,
          reference_option_id, reference_note, service_type, status, due_at, odometer,
          complaint, parts, estimate_amount, offer_label, offer_amount,
          credit_reference, credit_note, credit_amount
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'BOOKED',$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
        RETURNING *`,
        [
          req.tenant.id, req.user.branchId || null, jobNo, customerId, vehicleId, req.user.sub,
          reference_option_id || null, reference_note || null, service_type, due_at || null,
          Number(odometer) || 0, complaint, JSON.stringify(parts),
          Number(estimate_amount) || 0, offer_label || null, Number(offer_amount) || 0,
          credit_reference || null, credit_note || null, Number(credit_amount) || 0,
        ]
      );

      await client.query(
        `INSERT INTO job_timeline (tenant_id, job_card_id, actor_id, title, detail)
         VALUES ($1, $2, $3, 'Vehicle received', $4)`,
        [req.tenant.id, jobRes.rows[0].id, req.user.sub, `Job ${jobNo} created via API.`]
      );
      return jobRes.rows[0];
    });

    return res.status(201).json(created);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.patch("/api/v1/jobs/:id", authenticate, resolveTenant, async (req, res) => {
  try {
    const {
      reference_option_id, reference_note, inspection_notes, estimate_amount,
      offer_label, offer_amount, credit_reference, credit_note, credit_amount, parts,
    } = req.body || {};

    const { rows } = await query(
      `UPDATE job_cards SET
        reference_option_id = COALESCE($3, reference_option_id),
        reference_note = COALESCE($4, reference_note),
        inspection_notes = COALESCE($5, inspection_notes),
        estimate_amount = COALESCE($6, estimate_amount),
        offer_label = COALESCE($7, offer_label),
        offer_amount = COALESCE($8, offer_amount),
        credit_reference = COALESCE($9, credit_reference),
        credit_note = COALESCE($10, credit_note),
        credit_amount = COALESCE($11, credit_amount),
        parts = COALESCE($12, parts),
        updated_at = NOW()
      WHERE id = $1 AND tenant_id = $2 RETURNING *`,
      [
        req.params.id, req.tenant.id, reference_option_id || null, reference_note ?? null,
        inspection_notes ?? null, estimate_amount ?? null,
        offer_label ?? null, offer_amount ?? null,
        credit_reference ?? null, credit_note ?? null, credit_amount ?? null,
        parts ? JSON.stringify(parts) : null,
      ]
    );
    if (!rows[0]) return res.status(404).json({ error: "Job card not found" });
    return res.json(rows[0]);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post("/api/v1/jobs/:id/status", authenticate, resolveTenant, async (req, res) => {
  try {
    const { status, note } = req.body || {};
    if (!status) return res.status(400).json({ error: "status is required" });
    const { rows } = await query(
      `UPDATE job_cards SET status = $3, updated_at = NOW()
       WHERE id = $1 AND tenant_id = $2 RETURNING *`,
      [req.params.id, req.tenant.id, status]
    );
    if (!rows[0]) return res.status(404).json({ error: "Job card not found" });
    await query(
      `INSERT INTO job_timeline (tenant_id, job_card_id, actor_id, title, detail)
       VALUES ($1, $2, $3, $4, $5)`,
      [req.tenant.id, req.params.id, req.user.sub, `Status: ${status}`, note || `Moved to ${status}`]
    );
    return res.json(rows[0]);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.get("/api/v1/reports/summary", authenticate, resolveTenant, async (req, res) => {
  try {
    const { rows } = await query(
      `SELECT
        COUNT(*)::int AS total_jobs,
        COUNT(*) FILTER (WHERE status NOT IN ('CLOSED'))::int AS active_jobs,
        COALESCE(SUM(estimate_amount), 0)::numeric(12,2) AS total_estimates,
        COALESCE(SUM(offer_amount), 0)::numeric(12,2) AS total_offers,
        COALESCE(SUM(credit_amount), 0)::numeric(12,2) AS total_credits,
        COALESCE(SUM(invoice_amount), 0)::numeric(12,2) AS total_invoiced,
        COALESCE(SUM(paid_amount), 0)::numeric(12,2) AS total_collected
       FROM job_cards WHERE tenant_id = $1`,
      [req.tenant.id]
    );
    return res.json(rows[0]);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.listen(config.port.workshop, () => {
  console.log(`[workshop-service] listening on port ${config.port.workshop}`);
});
