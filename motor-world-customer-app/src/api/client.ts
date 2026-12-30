export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:4000";
export const TENANT_SLUG = process.env.EXPO_PUBLIC_TENANT_SLUG || "motor-world";

export interface TenantTheme {
  id: string;
  slug: string;
  app_title: string;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  currency_symbol: string;
}

export interface ReferenceOption {
  id: string;
  code: string;
  label: string;
  description?: string;
}

async function request<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "x-tenant-slug": TENANT_SLUG,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data as T;
}

export const customerApi = {
  getTheme: () => request<TenantTheme>(`/api/v1/tenants/public/${TENANT_SLUG}`),
  login: (email: string, password: string) =>
    request<{ token: string; user: any }>("/api/v1/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  getReferenceOptions: (token: string) =>
    request<ReferenceOption[]>("/api/v1/reference-options", {}, token),
  getJobs: (token: string) => request<any[]>("/api/v1/jobs", {}, token),
  createJob: (token: string, payload: any) =>
    request<any>("/api/v1/jobs", {
      method: "POST",
      body: JSON.stringify(payload),
    }, token),
  getInvoices: (token: string) => request<any[]>("/api/v1/invoices", {}, token),
};
