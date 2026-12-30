"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useState, useEffect } from "react";
import {
  getCurrentUser,
  setCurrentUser,
  logout,
  UserProfile,
  DEMO_USERS,
  BRANCHES,
} from "@/lib/auth-store";

export default function AppShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();

  const [user, setUser] = useState<UserProfile | null>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showBranchModal, setShowBranchModal] = useState(false);

  useEffect(() => {
    setUser(getCurrentUser());

    const handleAuthChange = () => {
      setUser(getCurrentUser());
    };

    window.addEventListener("auth-changed", handleAuthChange);
    return () => window.removeEventListener("auth-changed", handleAuthChange);
  }, []);

  // If on /login page, render clean full-screen view without the internal shell
  if (path === "/login") {
    return <main className="auth-fullscreen-layout">{children}</main>;
  }

  function handleLogout() {
    logout();
    setShowUserMenu(false);
    router.push("/login");
  }

  function handleSwitchUser(targetUser: UserProfile) {
    setCurrentUser(targetUser);
    setShowRoleModal(false);
    setShowUserMenu(false);
    if (targetUser.role === "CUSTOMER") {
      router.push("/customer");
    } else if (targetUser.role === "VENDOR") {
      router.push("/vendor");
    } else if (targetUser.role === "ADMIN") {
      router.push("/admin");
    } else {
      router.push("/");
    }
  }

  function handleSwitchBranch(branchId: string) {
    if (!user) return;
    const branchObj = BRANCHES.find(b => b.id === branchId);
    if (branchObj) {
      setCurrentUser({
        ...user,
        branchId,
        branch: branchObj.name,
      });
    }
    setShowBranchModal(false);
  }

  // Determine navigation items according to Role
  const isCustomer = user?.role === "CUSTOMER";
  const isVendor = user?.role === "VENDOR";
  const isAdmin = user?.role === "ADMIN";
  const isTech = user?.role === "TECHNICIAN";
  const isFinance = user?.role === "FINANCE";

  const defaultLinks = [
    { href: "/", label: "Overview", icon: "◫" },
    { href: "/jobs", label: "Job cards", icon: "▤" },
    { href: "/jobs/new", label: "Vehicle intake", icon: "+" },
    { href: "/customers", label: "Customers & vehicles", icon: "♧" },
    { href: "/reports", label: "Reports & KPIs", icon: "▥" },
  ];

  const adminLinks = [
    { href: "/", label: "Executive Overview", icon: "◫" },
    { href: "/admin", label: "Admin Console", icon: "🛡️" },
    { href: "/jobs", label: "Job cards", icon: "▤" },
    { href: "/jobs/new", label: "Vehicle intake", icon: "+" },
    { href: "/vendor", label: "Parts Suppliers", icon: "📦" },
    { href: "/customers", label: "Customers & Fleet", icon: "♧" },
    { href: "/reports", label: "Reports & KPIs", icon: "▥" },
  ];

  const vendorLinks = [
    { href: "/vendor", label: "Purchase Orders", icon: "📦" },
    { href: "/jobs", label: "Workshop Queue Ref", icon: "▤" },
    { href: "/reports", label: "Delivery Metrics", icon: "▥" },
  ];

  const customerLinks = [
    { href: "/customer", label: "My Vehicle Status", icon: "🚗" },
    { href: "/customer", label: "Estimate & Approvals", icon: "✓" },
    { href: "/customer", label: "Invoices & Payments", icon: "₹" },
  ];

  const techLinks = [
    { href: "/", label: "Floor Overview", icon: "◫" },
    { href: "/jobs", label: "Assigned Repair Tasks", icon: "🔧" },
    { href: "/jobs", label: "QC & Inspections", icon: "✓" },
  ];

  const financeLinks = [
    { href: "/", label: "Commercial Dashboard", icon: "◫" },
    { href: "/jobs", label: "Billing & Invoices", icon: "₹" },
    { href: "/reports", label: "Revenue & Reconciliation", icon: "▥" },
    { href: "/customers", label: "Customer Accounts", icon: "♧" },
  ];

  const activeLinks = isCustomer
    ? customerLinks
    : isVendor
    ? vendorLinks
    : isAdmin
    ? adminLinks
    : isTech
    ? techLinks
    : isFinance
    ? financeLinks
    : defaultLinks;

  return (
    <div className="app-frame">
      {/* Sidebar */}
      <aside className="sidebar">
        <Link href="/" className="brand">
          <span className="brand-mark">MW</span>
          <span>
            <b>MOTOR WORLD</b>
            <small>WORKSHOP STUDIO</small>
          </span>
        </Link>

        <div className="workspace-label">
          {isCustomer
            ? "CUSTOMER SELF-SERVICE"
            : isVendor
            ? "VENDOR PORTAL"
            : isAdmin
            ? "ADMINISTRATION SCOPE"
            : "OPERATIONS WORKSPACE"}
        </div>

        <nav>
          {activeLinks.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-link ${
                path === item.href ||
                (item.href !== "/" &&
                  item.href !== "/customer" &&
                  item.href !== "/vendor" &&
                  item.href !== "/admin" &&
                  path.startsWith(item.href) &&
                  item.href !== "/jobs/new")
                  ? "active"
                  : ""
              }`}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Portal Shortcuts for rapid testing */}
        <div className="sidebar-shortcut-box">
          <small>ECOSYSTEM PORTALS</small>
          <div style={{ display: "grid", gap: 5 }}>
            <Link href="/customer" className="shortcut-btn" style={{ color: "var(--orange)" }}>
              <span>🚗 Customer Portal</span>
              <span>↗</span>
            </Link>
            <Link href="/vendor" className="shortcut-btn" style={{ color: "#22a9a7" }}>
              <span>📦 Vendor Portal</span>
              <span>↗</span>
            </Link>
            <Link href="/admin" className="shortcut-btn" style={{ color: "#a78bfa" }}>
              <span>🛡️ Admin Console</span>
              <span>↗</span>
            </Link>
          </div>
        </div>

        {/* Sidebar Bottom Branch Switcher */}
        <div
          className="sidebar-bottom clickable"
          onClick={() => setShowBranchModal(true)}
          title="Click to switch workshop branch"
        >
          <div className="branch-dot" />
          <div>
            <b>{user?.branch || "Chennai · Main branch"}</b>
            <small>Click to switch branch ▾</small>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-area">
        {/* Topbar */}
        <header className="topbar">
          <div className="topbar-left">
            <span className="eyebrow">
              {isCustomer ? "CUSTOMER VEHICLE TRACKER" : "WORKSHOP OPERATIONS CONSOLE"}
            </span>
            <b>{user?.branch || "Chennai · Main Branch"}</b>
          </div>

          <div className="topbar-right">
            <span className="live-dot" />
            <span className="live-text">Demo Environment</span>

            {/* Quick Role Switcher Button */}
            <button
              type="button"
              className="btn btn-secondary btn-small topbar-role-switch-btn"
              onClick={() => setShowRoleModal(true)}
            >
              ⚡ Switch Role
            </button>

            {/* User Profile Dropdown Pill */}
            <div className="user-profile-menu-wrap">
              <button
                type="button"
                className="user-pill-btn"
                onClick={() => setShowUserMenu(!showUserMenu)}
              >
                <span className="avatar avatar-custom">
                  {user?.avatar || "MW"}
                </span>
                <div className="user-pill-info">
                  <b>{user?.name || "Sign In"}</b>
                  <small className={`role-badge badge-${user?.role?.toLowerCase() || "advisor"}`}>
                    {user?.roleLabel || "Service Advisor"}
                  </small>
                </div>
                <span className="chevron-down">▾</span>
              </button>

              {/* Dropdown Menu */}
              {showUserMenu && (
                <div className="user-dropdown-card">
                  <div className="dropdown-header">
                    <b>{user?.name}</b>
                    <small>{user?.email}</small>
                    <span className="dropdown-dept">{user?.department}</span>
                  </div>

                  <div className="dropdown-items">
                    <button
                      type="button"
                      className="dropdown-item"
                      onClick={() => {
                        setShowUserMenu(false);
                        setShowRoleModal(true);
                      }}
                    >
                      <span>⚡</span> Switch Role / Persona
                    </button>

                    <button
                      type="button"
                      className="dropdown-item"
                      onClick={() => {
                        setShowUserMenu(false);
                        setShowBranchModal(true);
                      }}
                    >
                      <span>🏢</span> Change Workshop Branch
                    </button>

                    <Link
                      href="/customer"
                      className="dropdown-item"
                      onClick={() => setShowUserMenu(false)}
                    >
                      <span>🚗</span> Customer Vehicle Portal
                    </Link>

                    <Link
                      href="/vendor"
                      className="dropdown-item"
                      onClick={() => setShowUserMenu(false)}
                    >
                      <span>📦</span> Vendor Parts Portal
                    </Link>

                    <Link
                      href="/admin"
                      className="dropdown-item"
                      onClick={() => setShowUserMenu(false)}
                    >
                      <span>🛡️</span> Admin Console & Master Data
                    </Link>

                    <Link
                      href="/login"
                      className="dropdown-item"
                      onClick={() => setShowUserMenu(false)}
                    >
                      <span>🔑</span> Login Methods (All Flows)
                    </Link>

                    <div className="dropdown-divider" />

                    <button
                      type="button"
                      className="dropdown-item logout-item"
                      onClick={handleLogout}
                    >
                      <span>🚪</span> Log out session
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Inner Content */}
        <div className="page-content">{children}</div>
      </main>

      {/* Role Switcher Modal */}
      {showRoleModal && (
        <div className="modal-overlay" onClick={() => setShowRoleModal(false)}>
          <div className="modal-card wide-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>Switch Architectural Role Persona</h3>
                <p style={{ margin: "4px 0 0", fontSize: 11, color: "#8b95a4" }}>
                  Instant 1-click login as any of the 7 roles from the system specification:
                </p>
              </div>
              <button
                type="button"
                className="close-btn"
                onClick={() => setShowRoleModal(false)}
              >
                ✕
              </button>
            </div>

            <div className="role-modal-grid">
              {DEMO_USERS.map(u => (
                <div
                  key={u.id}
                  className={`role-select-card ${user?.id === u.id ? "active-role" : ""}`}
                  onClick={() => handleSwitchUser(u)}
                >
                  <div className={`persona-avatar avatar-${u.role.toLowerCase()}`}>
                    {u.avatar}
                  </div>
                  <div className="role-select-info">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <b>{u.name}</b>
                      <span className={`role-badge badge-${u.role.toLowerCase()}`}>
                        {u.roleLabel}
                      </span>
                    </div>
                    <small>{u.department}</small>
                    <div className="role-meta-row">
                      <span>{u.email}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="modal-footer" style={{ marginTop: 18, borderTop: "1px solid #eef0f4", paddingTop: 14 }}>
              <Link
                href="/login"
                className="text-link"
                onClick={() => setShowRoleModal(false)}
              >
                Open Full Login Page (Password, OTP, SSO, Job Token) →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Branch Switcher Modal */}
      {showBranchModal && (
        <div className="modal-overlay" onClick={() => setShowBranchModal(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Switch Workshop Branch</h3>
              <button
                type="button"
                className="close-btn"
                onClick={() => setShowBranchModal(false)}
              >
                ✕
              </button>
            </div>

            <div className="branch-list">
              {BRANCHES.map(b => (
                <div
                  key={b.id}
                  className={`branch-item-card ${user?.branchId === b.id ? "selected" : ""}`}
                  onClick={() => handleSwitchBranch(b.id)}
                >
                  <div>
                    <b>{b.name}</b>
                    <small>Branch Code: {b.code}</small>
                  </div>
                  {user?.branchId === b.id && <span className="check-mark">✓ Active</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
