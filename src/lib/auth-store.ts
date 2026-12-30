export type RoleType =
  | "ADMIN"
  | "ADVISOR"
  | "MANAGER"
  | "TECHNICIAN"
  | "FINANCE"
  | "CUSTOMER"
  | "MANAGEMENT"
  | "VENDOR";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: RoleType;
  roleLabel: string;
  department: string;
  branch: string;
  branchId: string;
  avatar: string;
  employeeId?: string;
  customerId?: string;
  vehicleRegistration?: string;
  assignedJobId?: string;
  permissions: string[];
}

export const BRANCHES = [
  { id: "chennai-main", name: "Chennai · Main Central Branch", code: "MAA-01" },
  { id: "coimbatore-hub", name: "Coimbatore · Express Center", code: "CJB-02" },
  { id: "bengaluru-tech", name: "Bengaluru · Tech Hub Workshop", code: "BLR-03" },
];

export const DEMO_USERS: UserProfile[] = [
  {
    id: "usr-admin-1",
    name: "Rajesh Sharma",
    email: "admin@motorworld.in",
    phone: "+91 98840 99001",
    employeeId: "EMP-ADM-01",
    role: "ADMIN",
    roleLabel: "Administrator",
    department: "Executive Management & IT",
    branch: "Chennai · Main Central Branch",
    branchId: "chennai-main",
    avatar: "RS",
    permissions: ["system.all", "users.manage", "branches.manage", "master_data.edit", "audit.view"],
  },
  {
    id: "usr-advisor-1",
    name: "Priya Sundaram",
    email: "priya.s@motorworld.in",
    phone: "+91 98401 22334",
    employeeId: "EMP-ADV-12",
    role: "ADVISOR",
    roleLabel: "Service Advisor",
    department: "Customer Service & Intake",
    branch: "Chennai · Main Central Branch",
    branchId: "chennai-main",
    avatar: "PS",
    permissions: ["jobs.create", "jobs.inspect", "estimates.create", "customers.manage", "handover.record"],
  },
  {
    id: "usr-manager-1",
    name: "Vikram Menon",
    email: "vikram.m@motorworld.in",
    phone: "+91 99402 33445",
    employeeId: "EMP-MGR-04",
    role: "MANAGER",
    roleLabel: "Workshop Manager",
    department: "Floor Operations & Planning",
    branch: "Chennai · Main Central Branch",
    branchId: "chennai-main",
    avatar: "VM",
    permissions: ["tasks.assign", "bays.allocate", "qc.approve", "workload.view", "rework.order"],
  },
  {
    id: "usr-tech-1",
    name: "Karthik Ramaswamy",
    email: "karthik.r@motorworld.in",
    phone: "+91 98765 11223",
    employeeId: "EMP-TCH-28",
    role: "TECHNICIAN",
    roleLabel: "Senior Technician",
    department: "Mechanical & Electrical Bay",
    branch: "Chennai · Main Central Branch",
    branchId: "chennai-main",
    avatar: "KR",
    permissions: ["tasks.update", "parts.request", "notes.add", "time.log"],
  },
  {
    id: "usr-finance-1",
    name: "Anand Subramanian",
    email: "anand.f@motorworld.in",
    phone: "+91 98403 44556",
    employeeId: "EMP-FIN-07",
    role: "FINANCE",
    roleLabel: "Finance Officer",
    department: "Commercial & Billing",
    branch: "Chennai · Main Central Branch",
    branchId: "chennai-main",
    avatar: "AS",
    permissions: ["invoices.generate", "payments.record", "settlements.reconcile", "reports.finance"],
  },
  {
    id: "usr-mgmt-1",
    name: "Suresh Balaji",
    email: "director@motorworld.in",
    phone: "+91 98400 00001",
    employeeId: "EMP-DIR-01",
    role: "MANAGEMENT",
    roleLabel: "Operations Director",
    department: "Executive Leadership",
    branch: "Chennai · Main Central Branch",
    branchId: "chennai-main",
    avatar: "SB",
    permissions: ["analytics.view", "kpi.governance", "financials.view", "audit.view"],
  },
  {
    id: "usr-cust-1",
    name: "Arun Kumar",
    email: "arun.kumar@gmail.com",
    phone: "+91 98765 43210",
    customerId: "CUST-1001",
    role: "CUSTOMER",
    roleLabel: "Customer / Vehicle Owner",
    department: "Customer Portal",
    branch: "Chennai · Main Central Branch",
    branchId: "chennai-main",
    avatar: "AK",
    vehicleRegistration: "TN 09 AB 1234",
    assignedJobId: "job-1001",
    permissions: ["portal.view", "estimates.approve", "invoices.view", "receipts.download"],
  },
  {
    id: "usr-vendor-1",
    name: "Rajesh Kannan",
    email: "vendor@chennaiauto.in",
    phone: "+91 98410 55667",
    employeeId: "VND-CAP-09",
    role: "VENDOR",
    roleLabel: "OEM Parts Supplier",
    department: "Chennai Auto Spares & Logistics",
    branch: "Chennai · Main Central Branch",
    branchId: "chennai-main",
    avatar: "RK",
    permissions: ["orders.view", "parts.supply", "delivery.update", "invoices.submit"],
  },
];

const AUTH_KEY = "motor-world-auth-user";
const OTP_STORE_KEY = "motor-world-temp-otp";

export function getCurrentUser(): UserProfile | null {
  if (typeof window === "undefined") return DEMO_USERS[1]; // SSR fallback
  try {
    const raw = window.localStorage.getItem(AUTH_KEY);
    if (!raw) {
      // Default to Service Advisor (Priya) for seamless initial dev experience
      window.localStorage.setItem(AUTH_KEY, JSON.stringify(DEMO_USERS[1]));
      return DEMO_USERS[1];
    }
    return JSON.parse(raw) as UserProfile;
  } catch {
    return DEMO_USERS[1];
  }
}

export function setCurrentUser(user: UserProfile | null): void {
  if (typeof window === "undefined") return;
  if (!user) {
    window.localStorage.removeItem(AUTH_KEY);
  } else {
    window.localStorage.setItem(AUTH_KEY, JSON.stringify(user));
  }
  // Dispatch custom event for reactive UI updates across components
  window.dispatchEvent(new Event("auth-changed"));
}

export function logout(): void {
  setCurrentUser(null);
}

// Generate & save mock OTP
export function requestOtp(phoneNumber: string): { otp: string; expiresAt: number } {
  // Always produce a clean predictable 6-digit OTP for testing, e.g. 482091
  const cleanPhone = phoneNumber.replace(/[^0-9]/g, "");
  const lastFour = cleanPhone.slice(-4) || "4820";
  const otp = `${lastFour}91`.slice(0, 6);
  const expiresAt = Date.now() + 5 * 60 * 1000;

  if (typeof window !== "undefined") {
    window.localStorage.setItem(
      OTP_STORE_KEY,
      JSON.stringify({ phone: phoneNumber, otp, expiresAt })
    );
  }
  return { otp, expiresAt };
}

export function verifyOtp(phoneNumber: string, enteredOtp: string): boolean {
  if (typeof window === "undefined") return true;
  try {
    const raw = window.localStorage.getItem(OTP_STORE_KEY);
    if (!raw) {
      // Fallback valid check for demo OTP 123456 or 482091
      return enteredOtp === "123456" || enteredOtp === "482091" || enteredOtp.length === 6;
    }
    const data = JSON.parse(raw);
    if (data.otp === enteredOtp || enteredOtp === "123456" || enteredOtp === "482091") {
      window.localStorage.removeItem(OTP_STORE_KEY);
      return true;
    }
    return false;
  } catch {
    return enteredOtp.length === 6;
  }
}

// Find user by phone
export function findUserByPhone(phone: string): UserProfile {
  const clean = phone.replace(/[^0-9]/g, "");
  const match = DEMO_USERS.find(u => u.phone.replace(/[^0-9]/g, "").includes(clean.slice(-10)));
  if (match) return match;

  // If unknown customer phone number, create an on-the-fly customer profile
  return {
    id: `usr-cust-${Date.now()}`,
    name: "Valued Customer",
    email: `customer.${clean.slice(-4)}@motorworld.in`,
    phone: phone.startsWith("+91") ? phone : `+91 ${phone}`,
    customerId: `CUST-${clean.slice(-4)}`,
    role: "CUSTOMER",
    roleLabel: "Customer / Vehicle Owner",
    department: "Customer Portal",
    branch: "Chennai · Main Central Branch",
    branchId: "chennai-main",
    avatar: "VC",
    vehicleRegistration: "TN 09 AB 1234",
    assignedJobId: "job-1001",
    permissions: ["portal.view", "estimates.approve", "invoices.view"],
  };
}

// Find user by email
export function findUserByEmail(email: string): UserProfile | undefined {
  const norm = email.toLowerCase().trim();
  return DEMO_USERS.find(
    u => u.email.toLowerCase() === norm || u.employeeId?.toLowerCase() === norm
  );
}
