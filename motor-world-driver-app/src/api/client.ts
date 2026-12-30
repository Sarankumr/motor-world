export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:4000";
export const TENANT_SLUG = process.env.EXPO_PUBLIC_TENANT_SLUG || "motor-world";

export interface TenantTheme {
  id: string;
  slug: string;
  app_title: string;
  logo_url?: string;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  currency_symbol: string;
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

export const driverApi = {
  getTheme: () => request<TenantTheme>(`/api/v1/tenants/public/${TENANT_SLUG}`),
  login: (email: string, password: string) =>
    request<{ token: string; user: any }>("/api/v1/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  getJobs: (token: string) => request<any[]>("/api/v1/jobs", {}, token),
  updateJobStatus: (token: string, jobId: string, status: string, note: string) =>
    request<any>(`/api/v1/jobs/${jobId}/status`, {
      method: "POST",
      body: JSON.stringify({ status, note }),
    }, token),
  getPurchaseOrders: (token: string) => request<any[]>("/api/v1/purchase-orders", {}, token),
  updatePOStatus: (token: string, poId: string, status: string, note: string) =>
    request<any>(`/api/v1/purchase-orders/${poId}/status`, {
      method: "POST",
      body: JSON.stringify({ status, note }),
    }, token),
};
