const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const config = require("../../shared/config");
const { query } = require("../../shared/db");
const { signToken, authenticate, requireRoles } = require("../../shared/auth");
const { resolveTenant } = require("../../shared/tenant");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ service: "tenant-auth-service", status: "ok" });
});

// ---------------------------------------------------------------------------
// Public White-Label Branding Config (for Web, Customer App, Driver App)
// ---------------------------------------------------------------------------
app.get("/api/v1/tenants/public/:slug", async (req, res) => {
  try {
    const { rows } = await query(
      `SELECT id, slug, name, app_title, logo_url, favicon_url,
              primary_color, secondary_color, accent_color,
              currency_code, currency_symbol, locale, tax_rate_percent,
              invoice_prefix, job_prefix, support_email, support_phone, feature_flags
       FROM tenants WHERE slug = $1 AND status != 'SUSPENDED' LIMIT 1`,
      [req.params.slug]
    );
    if (!rows[0]) return res.status(404).json({ error: "Tenant not found" });
    return res.json(rows[0]);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ---------------------------------------------------------------------------
// Authentication (Email/Password + OTP)
// ---------------------------------------------------------------------------
app.post("/api/v1/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: "email and password are required" });
    }
    const { rows } = await query(
      "SELECT * FROM users WHERE LOWER(email) = LOWER($1) AND is_active = TRUE LIMIT 1",
      [email]
    );
    const user = rows[0];
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: "Invalid credentials" });

    const token = signToken(user);
    const { password_hash, ...safeUser } = user;
    return res.json({ token, user: safeUser });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post("/api/v1/auth/otp/request", async (req, res) => {
  try {
    const { phone } = req.body || {};
    if (!phone) return res.status(400).json({ error: "phone is required" });
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
    await query(
      "INSERT INTO otp_codes (phone, code, expires_at) VALUES ($1, $2, $3)",
      [phone, code, expiresAt]
    );
    // In production, integrate SMS/WhatsApp provider here
    return res.json({ message: "OTP sent", expiresAt, devOtp: code });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post("/api/v1/auth/otp/verify", async (req, res) => {
  try {
    const { phone, code } = req.body || {};
    if (!phone || !code) return res.status(400).json({ error: "phone and code are required" });
    const otpRes = await query(
      `SELECT * FROM otp_codes
       WHERE phone = $1 AND code = $2 AND consumed_at IS NULL AND expires_at > NOW()
       ORDER BY created_at DESC LIMIT 1`,
      [phone, code]
    );
    if (!otpRes.rows[0]) return res.status(401).json({ error: "Invalid or expired OTP" });
    await query("UPDATE otp_codes SET consumed_at = NOW() WHERE id = $1", [otpRes.rows[0].id]);

    const userRes = await query(
      "SELECT * FROM users WHERE phone = $1 AND is_active = TRUE LIMIT 1",
      [phone]
    );
    const user = userRes.rows[0];
    if (!user) return res.status(404).json({ error: "No user found for this phone number" });

    const token = signToken(user);
    const { password_hash, ...safeUser } = user;
    return res.json({ token, user: safeUser });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.get("/api/v1/auth/me", authenticate, async (req, res) => {
  try {
    const { rows } = await query(
      `SELECT id, tenant_id, branch_id, role, name, email, phone, employee_code,
              department, avatar_initials, permissions, is_active, created_at
       FROM users WHERE id = $1 LIMIT 1`,
      [req.user.sub]
    );
    if (!rows[0]) return res.status(404).json({ error: "User not found" });
    return res.json(rows[0]);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ---------------------------------------------------------------------------
// SUPER_ADMIN -> White-Label Tenant Management
// ---------------------------------------------------------------------------
app.get("/api/v1/tenants", authenticate, requireRoles("SUPER_ADMIN"), async (_req, res) => {
  try {
    const { rows } = await query("SELECT * FROM tenants ORDER BY created_at DESC");
    return res.json(rows);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post("/api/v1/tenants", authenticate, requireRoles("SUPER_ADMIN"), async (req, res) => {
  try {
    const {
      slug, name, custom_domain, plan = "PRO", app_title, logo_url,
      primary_color = "#13293d", secondary_color = "#e85d4a", accent_color = "#f4f1ea",
      currency_code = "INR", currency_symbol = "₹", locale = "en-IN",
      tax_rate_percent = 18, invoice_prefix = "INV", job_prefix = "MW",
      support_email, support_phone,
    } = req.body || {};

    if (!slug || !name || !app_title) {
      return res.status(400).json({ error: "slug, name, and app_title are required" });
    }
    const { rows } = await query(
      `INSERT INTO tenants (
        slug, name, custom_domain, plan, app_title, logo_url,
        primary_color, secondary_color, accent_color, currency_code, currency_symbol,
        locale, tax_rate_percent, invoice_prefix, job_prefix, support_email, support_phone
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
      RETURNING *`,
      [
        slug, name, custom_domain || null, plan, app_title, logo_url || null,
        primary_color, secondary_color, accent_color, currency_code, currency_symbol,
        locale, tax_rate_percent, invoice_prefix, job_prefix, support_email || null, support_phone || null,
      ]
    );
    return res.status(201).json(rows[0]);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.patch("/api/v1/tenants/:id", authenticate, requireRoles("SUPER_ADMIN", "ADMIN"), async (req, res) => {
  try {
    const { id } = req.params;
    if (req.user.role !== "SUPER_ADMIN" && req.user.tenantId !== id) {
      return res.status(403).json({ error: "Admins can only update their own tenant" });
    }
    const {
      app_title, logo_url, primary_color, secondary_color, accent_color,
      tax_rate_percent, support_email, support_phone, feature_flags, status,
    } = req.body || {};
    const { rows } = await query(
      `UPDATE tenants SET
        app_title = COALESCE($2, app_title),
        logo_url = COALESCE($3, logo_url),
        primary_color = COALESCE($4, primary_color),
        secondary_color = COALESCE($5, secondary_color),
        accent_color = COALESCE($6, accent_color),
        tax_rate_percent = COALESCE($7, tax_rate_percent),
        support_email = COALESCE($8, support_email),
        support_phone = COALESCE($9, support_phone),
        feature_flags = COALESCE($10, feature_flags),
        status = CASE WHEN $11::text IS NOT NULL AND $12 = 'SUPER_ADMIN' THEN $11 ELSE status END,
        updated_at = NOW()
      WHERE id = $1 RETURNING *`,
      [
        id, app_title || null, logo_url || null, primary_color || null, secondary_color || null,
        accent_color || null, tax_rate_percent ?? null, support_email || null, support_phone || null,
        feature_flags ? JSON.stringify(feature_flags) : null, status || null, req.user.role,
      ]
    );
    if (!rows[0]) return res.status(404).json({ error: "Tenant not found" });
    return res.json(rows[0]);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ---------------------------------------------------------------------------
// Branches & Users (Tenant-scoped)
// ---------------------------------------------------------------------------
app.get("/api/v1/branches", authenticate, resolveTenant, async (req, res) => {
  try {
    const { rows } = await query(
      "SELECT * FROM branches WHERE tenant_id = $1 ORDER BY name ASC",
      [req.tenant.id]
    );
    return res.json(rows);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post("/api/v1/branches", authenticate, requireRoles("ADMIN"), resolveTenant, async (req, res) => {
  try {
    const { code, name, city, address, phone } = req.body || {};
    if (!code || !name) return res.status(400).json({ error: "code and name are required" });
    const { rows } = await query(
      `INSERT INTO branches (tenant_id, code, name, city, address, phone)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [req.tenant.id, code, name, city || null, address || null, phone || null]
    );
    return res.status(201).json(rows[0]);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.get("/api/v1/users", authenticate, requireRoles("ADMIN", "MANAGER"), resolveTenant, async (req, res) => {
  try {
    const { role } = req.query;
    const params = [req.tenant.id];
    let sql = `SELECT id, tenant_id, branch_id, role, name, email, phone, employee_code,
                      department, avatar_initials, is_active, created_at
               FROM users WHERE tenant_id = $1`;
    if (role) {
      params.push(role);
      sql += ` AND role = $${params.length}`;
    }
    sql += " ORDER BY created_at DESC";
    const { rows } = await query(sql, params);
    return res.json(rows);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post("/api/v1/users", authenticate, requireRoles("ADMIN"), resolveTenant, async (req, res) => {
  try {
    const {
      name, email, phone, password = "Password@123", role, branch_id,
      employee_code, department, permissions = [],
    } = req.body || {};
    if (!name || !email || !role) {
      return res.status(400).json({ error: "name, email, and role are required" });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const initials = name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
    const { rows } = await query(
      `INSERT INTO users (
        tenant_id, branch_id, role, name, email, phone, password_hash,
        employee_code, department, avatar_initials, permissions
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
      RETURNING id, tenant_id, branch_id, role, name, email, phone, employee_code, department, avatar_initials, is_active, created_at`,
      [
        req.tenant.id, branch_id || null, role, name, email, phone || null,
        passwordHash, employee_code || null, department || null, initials, JSON.stringify(permissions),
      ]
    );
    return res.status(201).json(rows[0]);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.listen(config.port.tenantAuth, () => {
  console.log(`[tenant-auth-service] listening on port ${config.port.tenantAuth}`);
});
