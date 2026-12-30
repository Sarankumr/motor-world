"use client";

import { useState } from "react";
import Link from "next/link";
import { DEMO_USERS } from "@/lib/auth-store";

export default function AdminConsolePage() {
  const [activeTab, setActiveTab] = useState<
    "branches" | "staff" | "vendors" | "catalog" | "audit" | "config"
  >("branches");

  // Local state for interactive administration
  const [branchesList] = useState([
    {
      id: "chennai-main",
      name: "Chennai · Main Central Branch",
      code: "MAA-01",
      city: "Chennai",
      address: "Anna Salai, Mount Road, Chennai, Tamil Nadu 600002",
      bays: 12,
      activeBays: 10,
      manager: "Vikram Menon",
      phone: "+91 44 2855 0100",
      status: "ACTIVE",
    },
    {
      id: "coimbatore-hub",
      name: "Coimbatore · Express Center",
      code: "CJB-02",
      city: "Coimbatore",
      address: "Avinashi Road, Peelamedu, Coimbatore, Tamil Nadu 641004",
      bays: 8,
      activeBays: 7,
      manager: "Murugan Swamy",
      phone: "+91 422 2570 020",
      status: "ACTIVE",
    },
    {
      id: "bengaluru-tech",
      name: "Bengaluru · Tech Hub Workshop",
      code: "BLR-03",
      city: "Bengaluru",
      address: "Hosur Road, Electronic City, Bengaluru, Karnataka 560100",
      bays: 16,
      activeBays: 14,
      manager: "Deepak Rao",
      phone: "+91 80 4112 0300",
      status: "ACTIVE",
    },
  ]);

  const [staffList] = useState(DEMO_USERS);

  const [vendorList] = useState([
    {
      id: "vnd-1",
      name: "Chennai Auto Spares & Logistics",
      code: "VND-CAP-09",
      category: "OEM Mechanical & Body Panels",
      gstin: "33AAACH1234F1Z8",
      contactPerson: "Rajesh Kannan (+91 98410 55667)",
      slaLeadTime: "4 - 8 Hours",
      rating: "4.9 ★",
      activePOs: 2,
      status: "VERIFIED",
    },
    {
      id: "vnd-2",
      name: "Bosch Genuine Parts India",
      code: "VND-BOSCH-01",
      category: "Electricals, Mounts & Fuel Injection",
      gstin: "33AABCB5544J1Z2",
      contactPerson: "Kavitha Raman (+91 98402 88990)",
      slaLeadTime: "Same Day",
      rating: "4.8 ★",
      activePOs: 1,
      status: "VERIFIED",
    },
    {
      id: "vnd-3",
      name: "TVS Lucas Auto Logistics",
      code: "VND-TVS-04",
      category: "Braking Systems & Suspension",
      gstin: "33AABCT9988K1Z5",
      contactPerson: "Nagarajan P (+91 94440 12345)",
      slaLeadTime: "12 Hours",
      rating: "4.7 ★",
      activePOs: 0,
      status: "VERIFIED",
    },
  ]);

  const [serviceCatalog] = useState([
    { id: "srv-1", code: "SRV-PERIODIC", name: "Periodic Comprehensive Service", category: "Maintenance", labourRate: 3500, estHours: 3.5, gstRate: "18%" },
    { id: "srv-2", code: "SRV-ACCIDENT", name: "Accident Structural & Panel Repair", category: "Body Shop", labourRate: 9500, estHours: 12.0, gstRate: "18%" },
    { id: "srv-3", code: "SRV-MECH", name: "Engine & Suspension Diagnostic Overhaul", category: "Mechanical", labourRate: 6200, estHours: 5.0, gstRate: "18%" },
    { id: "srv-4", code: "SRV-AC", name: "AC Disinfection & Compressor Overhaul", category: "HVAC", labourRate: 2800, estHours: 2.5, gstRate: "18%" },
    { id: "srv-5", code: "SRV-PAINT", name: "Full Panel Denting & Oven Baking Paint", category: "Paint", labourRate: 8000, estHours: 8.0, gstRate: "18%" },
  ]);

  const [auditLog, setAuditLog] = useState([
    { id: "evt-101", event: "EstimateApproved", actor: "Arun Kumar (Customer)", entity: "Job MW-2026-1001", timestamp: "22 Oct, 09:30", ip: "157.48.21.90", status: "SUCCESS" },
    { id: "evt-102", event: "VendorPODispatched", actor: "Rajesh Kannan (Vendor)", entity: "PO-2026-0081", timestamp: "22 Oct, 08:30", ip: "182.73.19.12", status: "SUCCESS" },
    { id: "evt-103", event: "VehicleCheckedIn", actor: "Priya Sundaram (Advisor)", entity: "Job MW-2026-1002", timestamp: "22 Oct, 08:45", ip: "192.168.1.42 (Internal)", status: "SUCCESS" },
    { id: "evt-104", event: "InvoiceIssued", actor: "Anand Subramanian (Finance)", entity: "Job MW-2026-1004", timestamp: "21 Oct, 13:45", ip: "192.168.1.18 (Internal)", status: "SUCCESS" },
    { id: "evt-105", event: "UserRoleModified", actor: "Rajesh Sharma (Admin)", entity: "EMP-TCH-28 (Karthik R)", timestamp: "20 Oct, 16:10", ip: "192.168.1.10 (Internal)", status: "AUDITED" },
  ]);

  // System Configuration states
  const [labourHourlyRate, setLabourHourlyRate] = useState("850");
  const [gstStandardRate, setGstStandardRate] = useState("18");
  const [maxDiscountLimit, setMaxDiscountLimit] = useState("15");
  const [autoQcThreshold, setAutoQcThreshold] = useState("25000");
  const [configToast, setConfigToast] = useState("");

  function handleSaveConfig(e: React.FormEvent) {
    e.preventDefault();
    setConfigToast("✓ System parameters and tax rules successfully updated & audited.");
    setTimeout(() => setConfigToast(""), 3007);

    // Add audit entry
    setAuditLog([
      {
        id: `evt-${Date.now()}`,
        event: "SystemConfigUpdated",
        actor: "Rajesh Sharma (Administrator)",
        entity: "System Settings / Financial Rules",
        timestamp: new Date().toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }),
        ip: "192.168.1.10 (Internal)",
        status: "COMMITTED",
      },
      ...auditLog,
    ]);
  }

  return (
    <div className="page-stack">
      {/* Admin Top Header Banner */}
      <div className="panel customer-banner" style={{ borderLeftColor: "var(--purple)" }}>
        <div className="customer-banner-info">
          <div className="eyebrow" style={{ color: "var(--purple)" }}>
            ENTERPRISE ADMINISTRATION & MASTER DATA GOVERNANCE
          </div>
          <div className="detail-title-row">
            <h1>Platform Administration Console</h1>
            <span className="role-badge badge-admin">Super Admin Scope</span>
            <span className="status status-neutral">Multi-Branch Network</span>
          </div>
          <p style={{ marginTop: 6, color: "#64748b", fontSize: 11 }}>
            Manage Workshop Locations, Staff RBAC, OEM Parts Suppliers, Service Pricing & Real-Time Audit Trails
          </p>
        </div>
        <div className="customer-banner-actions">
          <Link href="/login" className="btn btn-secondary">
            Switch Role
          </Link>
        </div>
      </div>

      {configToast && <div className="toast-message">{configToast}</div>}

      {/* Admin Quick Metrics */}
      <section className="metric-grid">
        <div className="metric-card">
          <div className="metric-icon purple">🏢</div>
          <div className="metric-label">Workshop Branches</div>
          <div className="metric-value">{branchesList.length}</div>
          <div className="metric-note">36 Total Work Bays Active</div>
        </div>

        <div className="metric-card">
          <div className="metric-icon blue">👥</div>
          <div className="metric-label">Authorized Staff</div>
          <div className="metric-value">{staffList.length}</div>
          <div className="metric-note">Across 6 Operating Roles</div>
        </div>

        <div className="metric-card">
          <div className="metric-icon green">📦</div>
          <div className="metric-label">Verified Suppliers</div>
          <div className="metric-value">{vendorList.length}</div>
          <div className="metric-note">OEM Certified Partners</div>
        </div>

        <div className="metric-card">
          <div className="metric-icon orange">🛡️</div>
          <div className="metric-label">Security Audit Events</div>
          <div className="metric-value">{auditLog.length}</div>
          <div className="metric-note">Zero security anomalies</div>
        </div>
      </section>

      {/* Navigation Sub-Tabs */}
      <div className="login-tabs" style={{ background: "#ffffff", padding: 6, border: "1px solid #e2e8f0" }}>
        <button
          type="button"
          className={`login-tab ${activeTab === "branches" ? "active" : ""}`}
          onClick={() => setActiveTab("branches")}
        >
          <span>🏢</span> Workshop Branches
        </button>
        <button
          type="button"
          className={`login-tab ${activeTab === "staff" ? "active" : ""}`}
          onClick={() => setActiveTab("staff")}
        >
          <span>👥</span> Staff & RBAC
        </button>
        <button
          type="button"
          className={`login-tab ${activeTab === "vendors" ? "active" : ""}`}
          onClick={() => setActiveTab("vendors")}
        >
          <span>📦</span> Parts Vendors
        </button>
        <button
          type="button"
          className={`login-tab ${activeTab === "catalog" ? "active" : ""}`}
          onClick={() => setActiveTab("catalog")}
        >
          <span>📋</span> Service Catalog
        </button>
        <button
          type="button"
          className={`login-tab ${activeTab === "audit" ? "active" : ""}`}
          onClick={() => setActiveTab("audit")}
        >
          <span>🛡️</span> Security Audit Log
        </button>
        <button
          type="button"
          className={`login-tab ${activeTab === "config" ? "active" : ""}`}
          onClick={() => setActiveTab("config")}
        >
          <span>⚙️</span> System Config
        </button>
      </div>

      {/* Tab 1: Workshop Branches */}
      {activeTab === "branches" && (
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h2>Workshop Locations & Bay Capacities</h2>
              <p>Branch infrastructure management for multi-location scheduling</p>
            </div>
            <button
              className="btn btn-primary"
              style={{ background: "var(--purple)" }}
              onClick={() => alert("Add Branch modal is configured for enterprise expansion.")}
            >
              ＋ Add New Branch
            </button>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>BRANCH NAME & CODE</th>
                  <th>CITY & ADDRESS</th>
                  <th>WORK BAYS</th>
                  <th>GENERAL MANAGER</th>
                  <th>CONTACT</th>
                  <th>STATUS</th>
                </tr>
              </thead>
              <tbody>
                {branchesList.map(b => (
                  <tr key={b.id}>
                    <td>
                      <b>{b.name}</b>
                      <small>Code: {b.code}</small>
                    </td>
                    <td>
                      <b>{b.city}</b>
                      <small style={{ maxWidth: 300, whiteSpace: "normal" }}>{b.address}</small>
                    </td>
                    <td>
                      <b style={{ color: "var(--purple)" }}>{b.activeBays} / {b.bays} Bays</b>
                      <small>Operational</small>
                    </td>
                    <td><b>{b.manager}</b></td>
                    <td>{b.phone}</td>
                    <td>
                      <span className="status status-approved">{b.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Staff & Access Control (RBAC) */}
      {activeTab === "staff" && (
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h2>User Directory & Role-Based Access Control</h2>
              <p>Permissions, role assignments, and branch scoping</p>
            </div>
            <button
              className="btn btn-primary"
              style={{ background: "var(--purple)" }}
              onClick={() => alert("Invite Staff Member: Sends email invitation with default temporary credentials.")}
            >
              ＋ Invite Staff Member
            </button>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>NAME & EMPLOYEE ID</th>
                  <th>WORK EMAIL / PHONE</th>
                  <th>ROLE & BADGE</th>
                  <th>DEPARTMENT</th>
                  <th>ASSIGNED BRANCH</th>
                  <th>PERMISSIONS</th>
                </tr>
              </thead>
              <tbody>
                {staffList.map(u => (
                  <tr key={u.id}>
                    <td>
                      <b>{u.name}</b>
                      <small>{u.employeeId || u.customerId || "N/A"}</small>
                    </td>
                    <td>
                      <b>{u.email}</b>
                      <small>{u.phone}</small>
                    </td>
                    <td>
                      <span className={`role-badge badge-${u.role.toLowerCase()}`}>
                        {u.roleLabel}
                      </span>
                    </td>
                    <td>{u.department}</td>
                    <td>
                      <b>{u.branch.split("·")[0]}</b>
                    </td>
                    <td>
                      <small style={{ color: "#475569" }}>
                        {u.permissions.slice(0, 3).join(", ")}
                        {u.permissions.length > 3 ? "..." : ""}
                      </small>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Parts Vendors Master */}
      {activeTab === "vendors" && (
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h2>Verified Parts Suppliers & Logistics Partners</h2>
              <p>Approved suppliers integrated into workshop procurement</p>
            </div>
            <Link href="/vendor" className="btn btn-secondary">
              Open Live Vendor Portal ↗
            </Link>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>SUPPLIER NAME</th>
                  <th>CATEGORY / PARTS SCOPE</th>
                  <th>GSTIN REGISTRATION</th>
                  <th>KEY ACCOUNT MANAGER</th>
                  <th>DELIVERY SLA</th>
                  <th>RATING</th>
                  <th>ACTIVE POS</th>
                </tr>
              </thead>
              <tbody>
                {vendorList.map(v => (
                  <tr key={v.id}>
                    <td>
                      <b style={{ color: "var(--teal)" }}>{v.name}</b>
                      <small>{v.code}</small>
                    </td>
                    <td>{v.category}</td>
                    <td>
                      <code>{v.gstin}</code>
                    </td>
                    <td>{v.contactPerson}</td>
                    <td>
                      <b style={{ color: "#25836b" }}>{v.slaLeadTime}</b>
                    </td>
                    <td>
                      <b>{v.rating}</b>
                    </td>
                    <td className="amount">
                      {v.activePOs > 0 ? (
                        <span className="status status-in_progress">{v.activePOs} Pending</span>
                      ) : (
                        <span className="status status-closed">All Fulfilled</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Master Service Catalog */}
      {activeTab === "catalog" && (
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h2>Standard Service Catalogue & Labour Rates</h2>
              <p>Controlled tariff list used for estimate calculations and billing</p>
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>SERVICE CODE</th>
                  <th>SERVICE TITLE</th>
                  <th>CATEGORY</th>
                  <th>ESTIMATED TIME</th>
                  <th>BASE LABOUR (₹)</th>
                  <th>TAX SLAB</th>
                </tr>
              </thead>
              <tbody>
                {serviceCatalog.map(s => (
                  <tr key={s.id}>
                    <td>
                      <code>{s.code}</code>
                    </td>
                    <td>
                      <b>{s.name}</b>
                    </td>
                    <td>
                      <span className="part-chip">{s.category}</span>
                    </td>
                    <td>{s.estHours} Hours</td>
                    <td className="amount">₹{s.labourRate.toLocaleString("en-IN")}</td>
                    <td>{s.gstRate} GST</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 5: Real-Time Security Audit Log */}
      {activeTab === "audit" && (
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h2>Enterprise Domain Events Audit Trail</h2>
              <p>Cryptographically sequenced, immutable audit records for regulatory compliance</p>
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>EVENT NAME</th>
                  <th>ACTOR / USER</th>
                  <th>ENTITY REFERENCE</th>
                  <th>TIMESTAMP</th>
                  <th>IP / CLIENT</th>
                  <th>OUTCOME</th>
                </tr>
              </thead>
              <tbody>
                {auditLog.map(log => (
                  <tr key={log.id}>
                    <td>
                      <b style={{ color: "var(--purple)", fontFamily: "monospace" }}>
                        {log.event}
                      </b>
                    </td>
                    <td>{log.actor}</td>
                    <td>
                      <code>{log.entity}</code>
                    </td>
                    <td>{log.timestamp}</td>
                    <td>
                      <small>{log.ip}</small>
                    </td>
                    <td>
                      <span className="status status-in_progress">{log.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 6: System Configuration */}
      {activeTab === "config" && (
        <div className="panel form-panel">
          <div className="form-section-title">
            <div className="section-icon purple">⚙</div>
            <div>
              <h2>System-Wide Financial & Operational Parameters</h2>
              <p>Configure tax calculations, default tariffs, and approval thresholds</p>
            </div>
          </div>

          <form onSubmit={handleSaveConfig}>
            <div className="form-grid">
              <label>
                Standard Labour Hourly Rate (₹ / Hour)
                <input
                  type="number"
                  value={labourHourlyRate}
                  onChange={e => setLabourHourlyRate(e.target.value)}
                  required
                />
              </label>

              <label>
                Standard Automotive GST Percentage (%)
                <input
                  type="number"
                  value={gstStandardRate}
                  onChange={e => setGstStandardRate(e.target.value)}
                  required
                />
              </label>

              <label>
                Maximum Service Advisor Discount Authority (%)
                <input
                  type="number"
                  value={maxDiscountLimit}
                  onChange={e => setMaxDiscountLimit(e.target.value)}
                  required
                />
              </label>

              <label>
                Mandatory QC Escalation Threshold (₹)
                <input
                  type="number"
                  value={autoQcThreshold}
                  onChange={e => setAutoQcThreshold(e.target.value)}
                  required
                />
              </label>
            </div>

            <div className="form-footer">
              <span>All adjustments are logged in the immutable security audit log.</span>
              <button
                type="submit"
                className="btn btn-primary"
                style={{ background: "var(--purple)" }}
              >
                Save Configuration Changes →
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
