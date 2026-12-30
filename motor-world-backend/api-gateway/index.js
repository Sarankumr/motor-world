const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");
const { createProxyMiddleware } = require("http-proxy-middleware");
const config = require("../shared/config");
const openApiSpec = require("./openapi.json");

const app = express();
app.use(cors());

app.get("/health", (_req, res) => {
  res.json({
    service: "api-gateway",
    status: "ok",
    swagger: "/docs",
    openapi: "/openapi.json",
    services: config.services,
  });
});

// Swagger / OpenAPI Documentation
app.get("/openapi.json", (_req, res) => res.json(openApiSpec));
app.use("/docs", swaggerUi.serve, swaggerUi.setup(openApiSpec, {
  customSiteTitle: "Motor World White-Label API Docs",
}));

// Route proxies to microservices
const tenantAuthProxy = createProxyMiddleware({ target: config.services.tenantAuthUrl, changeOrigin: true });
const workshopProxy = createProxyMiddleware({ target: config.services.workshopUrl, changeOrigin: true });
const vendorBillingProxy = createProxyMiddleware({ target: config.services.vendorBillingUrl, changeOrigin: true });

app.use("/api/v1/auth", tenantAuthProxy);
app.use("/api/v1/tenants", tenantAuthProxy);
app.use("/api/v1/branches", tenantAuthProxy);
app.use("/api/v1/users", tenantAuthProxy);

app.use("/api/v1/reference-options", workshopProxy);
app.use("/api/v1/customers", workshopProxy);
app.use("/api/v1/vehicles", workshopProxy);
app.use("/api/v1/jobs", workshopProxy);
app.use("/api/v1/reports", workshopProxy);

app.use("/api/v1/vendors", vendorBillingProxy);
app.use("/api/v1/purchase-orders", vendorBillingProxy);
app.use("/api/v1/invoices", vendorBillingProxy);
app.use("/api/v1/payments", vendorBillingProxy);

app.listen(config.port.gateway, () => {
  console.log(`[api-gateway] listening on http://localhost:${config.port.gateway}`);
  console.log(`[api-gateway] Swagger UI at http://localhost:${config.port.gateway}/docs`);
});
