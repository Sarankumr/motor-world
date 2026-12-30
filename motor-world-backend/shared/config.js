require("dotenv").config();

module.exports = {
  port: {
    gateway: Number(process.env.GATEWAY_PORT || 4000),
    tenantAuth: Number(process.env.TENANT_AUTH_PORT || 4001),
    workshop: Number(process.env.WORKSHOP_PORT || 4002),
    vendorBilling: Number(process.env.VENDOR_BILLING_PORT || 4003),
  },
  services: {
    tenantAuthUrl: process.env.TENANT_AUTH_URL || "http://localhost:4001",
    workshopUrl: process.env.WORKSHOP_URL || "http://localhost:4002",
    vendorBillingUrl: process.env.VENDOR_BILLING_URL || "http://localhost:4003",
  },
  databaseUrl:
    process.env.DATABASE_URL ||
    "postgresql://postgres:postgres@localhost:5432/motor_world",
  jwtSecret: process.env.JWT_SECRET || "dev-change-me-in-production-secret",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "24h",
  defaultTenantSlug: process.env.DEFAULT_TENANT_SLUG || "motor-world",
};
