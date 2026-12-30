const { query } = require("./db");
const config = require("./config");

/**
 * Resolves the active white-label tenant from:
 * 1) Authenticated user's tenantId (unless SUPER_ADMIN overrides via x-tenant-id / x-tenant-slug)
 * 2) x-tenant-slug header
 * 3) x-tenant-id header
 * 4) Default tenant slug
 */
async function resolveTenant(req, res, next) {
  try {
    const headerSlug = req.headers["x-tenant-slug"];
    const headerId = req.headers["x-tenant-id"];
    const userTenantId = req.user && req.user.tenantId;
    const isSuperAdmin = req.user && req.user.role === "SUPER_ADMIN";

    let row;
    if (headerId && (isSuperAdmin || !userTenantId)) {
      const r = await query("SELECT * FROM tenants WHERE id = $1 LIMIT 1", [headerId]);
      row = r.rows[0];
    } else if (userTenantId && !isSuperAdmin) {
      const r = await query("SELECT * FROM tenants WHERE id = $1 LIMIT 1", [userTenantId]);
      row = r.rows[0];
    } else {
      const slug = headerSlug || config.defaultTenantSlug;
      const r = await query("SELECT * FROM tenants WHERE slug = $1 LIMIT 1", [slug]);
      row = r.rows[0];
    }

    if (!row) {
      return res.status(404).json({ error: "Tenant not found" });
    }
    if (row.status === "SUSPENDED" && !isSuperAdmin) {
      return res.status(403).json({ error: "Tenant account is suspended" });
    }

    req.tenant = row;
    return next();
  } catch (err) {
    console.error("[tenant] resolve error:", err.message);
    return res.status(500).json({ error: "Failed to resolve tenant" });
  }
}

module.exports = { resolveTenant };
