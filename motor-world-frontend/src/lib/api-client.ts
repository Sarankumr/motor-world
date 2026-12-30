/**
 * End-to-End API Client for Motor World White-Label Frontend
 * Connects to the API Gateway (motor-world-backend/api-gateway on port 4000).
 * All business data, white-label branding, reference dropdowns, offers, credits,
 * vendors, POs, invoices, and payments come from the backend only.
 */

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export const DEFAULT_TENANT_SLUG =
  process.env.NEXT_PUBLIC_TENANT_SLUG || "motor-world";

const TOKEN_KEY = "mw_jwt_token";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (!token) window.localStorage.removeItem(TOKEN_KEY);
  else window.localStorage.setItem(TOKEN_KEY, token);
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  tenantSlug: string = DEFAULT_TENANT_SLUG
): Promise<T> {
  const token = getStoredToken();
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "x-tenant-slug": tenantSlug,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `API request failed (${res.status})`);
  }
  return data as T;
}

export interface TenantBranding {
  id: string;
  slug: string;
  name: string;
  app_title: string;
  logo_url?: string;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  currency_code: string;
  currency_symbol: string;
  tax_rate_percent: number;
  invoice_prefix: string;
  job_prefix: string;
  feature_flags: Record<string, boolean>;
}

export interface ReferenceOption {
  id: string;
  code: string;
  label: string;
  description?: string;
  sort_order: number;
}

export const backendApi = {
  // White-label branding
  getPublicBranding: (slug: string = DEFAULT_TENANT_SLUG) =>
    apiRequest<TenantBranding>(`/api/v1/tenants/public/${slug}`, {}, slug),

  // SUPER_ADMIN tenant management
  listTenants: () => apiRequest<TenantBranding[]>("/api/v1/tenants"),
  createTenant: (payload: Partial<TenantBranding>) =>
    apiRequest<TenantBranding>("/api/v1/tenants", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateTenant: (id: string, payload: Partial<TenantBranding>) =>
    apiRequest<TenantBranding>(`/api/v1/tenants/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  // Auth
  login: async (email: string, password: string) => {
    const res = await apiRequest<{ token: string; user: any }>("/api/v1/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setStoredToken(res.token);
    return res;
  },
  requestOtp: (phone: string) =>
    apiRequest<{ message: string; expiresAt: string; devOtp?: string }>(
      "/api/v1/auth/otp/request",
      { method: "POST", body: JSON.stringify({ phone }) }
    ),
  verifyOtp: async (phone: string, code: string) => {
    const res = await apiRequest<{ token: string; user: any }>(
      "/api/v1/auth/otp/verify",
      { method: "POST", body: JSON.stringify({ phone, code }) }
    );
    setStoredToken(res.token);
    return res;
  },
  me: () => apiRequest<any>("/api/v1/auth/me"),

  // Branches & Users (ADMIN)
  listBranches: () => apiRequest<any[]>("/api/v1/branches"),
  listUsers: (role?: string) =>
    apiRequest<any[]>(role ? `/api/v1/users?role=${encodeURIComponent(role)}` : "/api/v1/users"),
  createUser: (payload: any) =>
    apiRequest<any>("/api/v1/users", { method: "POST", body: JSON.stringify(payload) }),

  // Backend-driven Reference Dropdown
  listReferenceOptions: () => apiRequest<ReferenceOption[]>("/api/v1/reference-options"),
  createReferenceOption: (payload: { code: string; label: string; description?: string }) =>
    apiRequest<ReferenceOption>("/api/v1/reference-options", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // Job Cards (Reference + Manual Offer & Credit)
  listJobs: (params?: { status?: string; search?: string }) => {
    const qs = new URLSearchParams();
    if (params?.status) qs.set("status", params.status);
    if (params?.search) qs.set("search", params.search);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return apiRequest<any[]>(`/api/v1/jobs${suffix}`);
  },
  getJob: (id: string) => apiRequest<any>(`/api/v1/jobs/${id}`),
  createJob: (payload: any) =>
    apiRequest<any>("/api/v1/jobs", { method: "POST", body: JSON.stringify(payload) }),
  updateJob: (id: string, payload: any) =>
    apiRequest<any>(`/api/v1/jobs/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
  transitionJobStatus: (id: string, status: string, note?: string) =>
    apiRequest<any>(`/api/v1/jobs/${id}/status`, {
      method: "POST",
      body: JSON.stringify({ status, note }),
    }),
  getReportSummary: () => apiRequest<any>("/api/v1/reports/summary"),

  // Vendors & Purchase Orders (ADMIN -> VENDOR)
  listVendors: () => apiRequest<any[]>("/api/v1/vendors"),
  createVendor: (payload: any) =>
    apiRequest<any>("/api/v1/vendors", { method: "POST", body: JSON.stringify(payload) }),
  listPurchaseOrders: () => apiRequest<any[]>("/api/v1/purchase-orders"),
  updatePurchaseOrderStatus: (id: string, status: string, note?: string) =>
    apiRequest<any>(`/api/v1/purchase-orders/${id}/status`, {
      method: "POST",
      body: JSON.stringify({ status, note }),
    }),

  // Invoices & Payments (applies offer & credit deductions before tax)
  listInvoices: () => apiRequest<any[]>("/api/v1/invoices"),
  generateInvoiceFromJob: (jobId: string) =>
    apiRequest<any>(`/api/v1/invoices/from-job/${jobId}`, { method: "POST" }),
  recordPayment: (payload: {
    invoice_id: string;
    amount: number;
    method: "CASH" | "CARD" | "UPI" | "BANK_TRANSFER" | "CREDIT_NOTE";
    reference_no?: string;
  }) =>
    apiRequest<any>("/api/v1/payments", { method: "POST", body: JSON.stringify(payload) }),
};
