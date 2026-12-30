"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  PurchaseOrder,
  POStatus,
  readPurchaseOrders,
  updatePOStatus,
} from "@/lib/vendor-store";

const money = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);

const STATUS_LABELS: Record<POStatus, string> = {
  PENDING_ACCEPTANCE: "Pending acceptance",
  CONFIRMED: "Confirmed / Reserved",
  DISPATCHED: "In transit / Dispatched",
  DELIVERED_TO_BAY: "Delivered to bay",
  INVOICED: "Invoice submitted",
  PAID: "Settled / Paid",
};

export default function VendorPortalPage() {
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [selectedPO, setSelectedPO] = useState<PurchaseOrder | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [toastMessage, setToastMessage] = useState("");

  // Modal states
  const [activeActionModal, setActiveActionModal] = useState<{
    po: PurchaseOrder;
    action: "DISPATCH" | "DELIVER" | "INVOICE";
  } | null>(null);
  const [trackingNote, setTrackingNote] = useState("");
  const [invoiceNumberInput, setInvoiceNumberInput] = useState("");

  useEffect(() => {
    const data = readPurchaseOrders();
    setOrders(data);
    if (data.length > 0) {
      setSelectedPO(data[0]);
    }
  }, []);

  const filteredOrders = orders.filter(po => {
    const matchesStatus = statusFilter === "ALL" || po.status === statusFilter;
    const matchesSearch =
      po.poNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      po.jobNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      po.vehicle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      po.registration.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const activeCount = orders.filter(
    po => po.status !== "PAID" && po.status !== "INVOICED"
  ).length;
  const dispatchNeeded = orders.filter(po => po.status === "CONFIRMED").length;
  const inTransit = orders.filter(po => po.status === "DISPATCHED").length;
  const totalReceivables = orders
    .filter(po => po.status === "INVOICED" || po.status === "DELIVERED_TO_BAY")
    .reduce((sum, po) => sum + po.totalAmount, 0);

  function handleQuickStatusChange(poId: string, next: POStatus, note: string) {
    const updated = updatePOStatus(poId, next, note);
    setOrders(updated);
    const updatedSelected = updated.find(o => o.id === poId);
    if (updatedSelected) setSelectedPO(updatedSelected);

    setToastMessage(`✓ ${updatedSelected?.poNumber || "PO"} updated to ${STATUS_LABELS[next]}`);
    setTimeout(() => setToastMessage(""), 3007);
  }

  function handleConfirmAction() {
    if (!activeActionModal) return;
    const { po, action } = activeActionModal;

    let nextStatus: POStatus = "CONFIRMED";
    let note = "";

    if (action === "DISPATCH") {
      nextStatus = "DISPATCHED";
      note = trackingNote.trim()
        ? `Dispatched via courier: ${trackingNote}`
        : "Dispatched by internal supplier logistics to workshop floor.";
    } else if (action === "DELIVER") {
      nextStatus = "DELIVERED_TO_BAY";
      note = `Handed over and verified with Technician ${po.technician} at ${po.bay}.`;
    } else if (action === "INVOICE") {
      nextStatus = "INVOICED";
      note = `Vendor Tax Invoice #${invoiceNumberInput || "INV-CAP-991"} submitted for ₹${po.totalAmount.toLocaleString("en-IN")}.`;
    }

    handleQuickStatusChange(po.id, nextStatus, note);
    setActiveActionModal(null);
    setTrackingNote("");
    setInvoiceNumberInput("");
  }

  return (
    <div className="page-stack">
      {/* Vendor Top Banner */}
      <div className="panel customer-banner" style={{ borderLeftColor: "var(--teal)" }}>
        <div className="customer-banner-info">
          <div className="eyebrow" style={{ color: "var(--teal)" }}>
            OEM PARTS VENDOR & LOGISTICS PORTAL
          </div>
          <div className="detail-title-row">
            <h1>Chennai Auto Spares & Logistics</h1>
            <span className="role-badge badge-finance">GSTIN: 33AAACH1234F1Z8</span>
            <span className="status status-neutral">Vendor Code: VND-CAP-09</span>
          </div>
          <p style={{ marginTop: 6, color: "#64748b", fontSize: 11 }}>
            Authorized Parts Supplier for Motor World Workshop Network · Real-Time Job Card Procurement Sync
          </p>
        </div>
        <div className="customer-banner-actions">
          <Link href="/login" className="btn btn-secondary">
            Switch Role
          </Link>
        </div>
      </div>

      {toastMessage && <div className="toast-message">{toastMessage}</div>}

      {/* Metrics Grid */}
      <section className="metric-grid">
        <div className="metric-card">
          <div className="metric-icon blue">📦</div>
          <div className="metric-label">Active Purchase Orders</div>
          <div className="metric-value">{activeCount}</div>
          <div className="metric-note">Live requests from workshop floor</div>
        </div>

        <div className="metric-card">
          <div className="metric-icon orange">⏳</div>
          <div className="metric-label">Awaiting Dispatch</div>
          <div className="metric-value">{dispatchNeeded}</div>
          <div className="metric-note">Stock confirmed · ready to ship</div>
        </div>

        <div className="metric-card">
          <div className="metric-icon purple">🚚</div>
          <div className="metric-label">In Transit to Bays</div>
          <div className="metric-value">{inTransit}</div>
          <div className="metric-note">Out for delivery to Chennai bays</div>
        </div>

        <div className="metric-card">
          <div className="metric-icon green">₹</div>
          <div className="metric-label">Pending Billing & Invoices</div>
          <div className="metric-value">{money(totalReceivables)}</div>
          <div className="metric-note">Delivered & ready for settlement</div>
        </div>
      </section>

      {/* Filters and Search Bar */}
      <div className="panel filters-panel">
        <div className="search-box">
          <span>🔍</span>
          <input
            type="text"
            placeholder="Search by PO number, Job Card, Vehicle, or Plate..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
        >
          <option value="ALL">All PO Statuses</option>
          <option value="PENDING_ACCEPTANCE">Pending acceptance</option>
          <option value="CONFIRMED">Confirmed / Reserved</option>
          <option value="DISPATCHED">In transit / Dispatched</option>
          <option value="DELIVERED_TO_BAY">Delivered to bay</option>
          <option value="INVOICED">Invoice submitted</option>
          <option value="PAID">Settled / Paid</option>
        </select>
        <span className="result-count">{filteredOrders.length} orders found</span>
      </div>

      {/* Main Two-Column Layout */}
      <div className="content-grid" style={{ gridTemplateColumns: "1.4fr 1.6fr" }}>
        {/* Left Column: PO List */}
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h2>Purchase Orders</h2>
              <p>Parts requisitions triggered by workshop estimate approvals</p>
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>PO NUMBER</th>
                  <th>JOB & VEHICLE</th>
                  <th>STATUS</th>
                  <th>AMOUNT</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map(po => {
                  const isSelected = selectedPO?.id === po.id;
                  return (
                    <tr
                      key={po.id}
                      onClick={() => setSelectedPO(po)}
                      style={{
                        cursor: "pointer",
                        background: isSelected ? "#f8fafc" : undefined,
                      }}
                    >
                      <td>
                        <b style={{ color: "var(--teal)" }}>{po.poNumber}</b>
                        <small>{po.createdAt}</small>
                      </td>
                      <td>
                        <b>{po.jobNo}</b>
                        <small>
                          {po.vehicle} · {po.registration}
                        </small>
                      </td>
                      <td>
                        <span className={`status status-${po.status.toLowerCase()}`}>
                          {STATUS_LABELS[po.status]}
                        </span>
                      </td>
                      <td className="amount">{money(po.totalAmount)}</td>
                      <td>
                        <span style={{ color: isSelected ? "var(--teal)" : "#94a3b8" }}>
                          {isSelected ? "▶" : "→"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Detailed Selected PO Card */}
        {selectedPO ? (
          <div className="panel detail-panel" style={{ padding: "20px 24px" }}>
            <div className="detail-top" style={{ marginBottom: 16 }}>
              <div>
                <span className="eyebrow" style={{ color: "var(--teal)" }}>
                  ORDER FULFILLMENT & TRACKING
                </span>
                <div className="detail-title-row">
                  <h1 style={{ fontSize: 20 }}>{selectedPO.poNumber}</h1>
                  <span className={`status status-${selectedPO.status.toLowerCase()}`}>
                    {STATUS_LABELS[selectedPO.status]}
                  </span>
                </div>
                <p>
                  Destination: <b>{selectedPO.bay}</b> · Assigned to <b>{selectedPO.technician}</b> (Job: {selectedPO.jobNo})
                </p>
              </div>

              {/* Action Buttons depending on status */}
              <div style={{ display: "flex", gap: 8 }}>
                {selectedPO.status === "PENDING_ACCEPTANCE" && (
                  <button
                    className="btn btn-primary"
                    style={{ background: "var(--teal)" }}
                    onClick={() =>
                      handleQuickStatusChange(
                        selectedPO.id,
                        "CONFIRMED",
                        "Parts reserved in warehouse inventory. Packaging for dispatch."
                      )
                    }
                  >
                    ✓ Accept & Reserve
                  </button>
                )}

                {selectedPO.status === "CONFIRMED" && (
                  <button
                    className="btn btn-primary"
                    style={{ background: "var(--orange)" }}
                    onClick={() =>
                      setActiveActionModal({ po: selectedPO, action: "DISPATCH" })
                    }
                  >
                    🚚 Dispatch to Bay
                  </button>
                )}

                {selectedPO.status === "DISPATCHED" && (
                  <button
                    className="btn btn-primary"
                    style={{ background: "var(--green)" }}
                    onClick={() =>
                      setActiveActionModal({ po: selectedPO, action: "DELIVER" })
                    }
                  >
                    📍 Confirm Handover to Bay
                  </button>
                )}

                {selectedPO.status === "DELIVERED_TO_BAY" && (
                  <button
                    className="btn btn-primary"
                    style={{ background: "var(--blue)" }}
                    onClick={() =>
                      setActiveActionModal({ po: selectedPO, action: "INVOICE" })
                    }
                  >
                    🧾 Submit GST Invoice
                  </button>
                )}
              </div>
            </div>

            {/* Target Delivery & Bay Info */}
            <div className="info-grid" style={{ paddingBottom: 14 }}>
              <div className="info-item">
                <small>WORKSHOP LOCATION</small>
                <b>Chennai Central Main Hub</b>
              </div>
              <div className="info-item">
                <small>TARGET WORK BAY</small>
                <b>{selectedPO.bay}</b>
              </div>
              <div className="info-item">
                <small>RECEIVING TECHNICIAN</small>
                <b>{selectedPO.technician}</b>
              </div>
              <div className="info-item">
                <small>EXPECTED TIMELINE</small>
                <b>{selectedPO.expectedDelivery}</b>
              </div>
            </div>

            {/* Line Items Table */}
            <div className="panel-heading" style={{ padding: "14px 0 8px" }}>
              <h2>Itemized Required Parts</h2>
              <span className="result-count">{selectedPO.items.length} parts</span>
            </div>

            <div className="table-wrap" style={{ border: "1px solid #eef2f6", borderRadius: 8, marginBottom: 16 }}>
              <table>
                <thead>
                  <tr>
                    <th>PART NAME & DESCRIPTION</th>
                    <th>OEM CODE</th>
                    <th>QTY</th>
                    <th>UNIT RATE</th>
                    <th>TOTAL</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedPO.items.map(item => (
                    <tr key={item.id}>
                      <td>
                        <b>{item.partName}</b>
                      </td>
                      <td>
                        <code>{item.oemNumber}</code>
                      </td>
                      <td>{item.quantity}</td>
                      <td>{money(item.unitPrice)}</td>
                      <td className="amount">{money(item.totalPrice)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Financial Summary */}
            <div className="financial-mini" style={{ marginBottom: 16 }}>
              <div>
                <span>Parts Subtotal (Excl. Tax)</span>
                <b>{money(selectedPO.subtotal)}</b>
              </div>
              <div>
                <span>GST (18% Input Credit)</span>
                <b>{money(selectedPO.gstAmount)}</b>
              </div>
              <div style={{ fontSize: 13, borderTop: "1px dashed #cbd5e1", paddingTop: 8 }}>
                <span>Total PO Amount Payable</span>
                <b style={{ color: "var(--teal)" }}>{money(selectedPO.totalAmount)}</b>
              </div>
            </div>

            {/* Timeline Audit */}
            <div className="panel-heading" style={{ padding: "14px 0 8px" }}>
              <h2>Order Activity Audit Trail</h2>
            </div>
            <div className="timeline">
              {selectedPO.timeline.map((t, i) => (
                <div className="timeline-row" key={i}>
                  <div className="timeline-marker" style={{ borderColor: "var(--teal)" }} />
                  <div className="timeline-content">
                    <div>
                      <b>{t.status}</b>
                      <small>{t.at}</small>
                    </div>
                    <p>{t.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="panel empty-state">Select a purchase order to view details.</div>
        )}
      </div>

      {/* Action Modal (Dispatch / Delivery / Invoice) */}
      {activeActionModal && (
        <div className="modal-overlay" onClick={() => setActiveActionModal(null)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                {activeActionModal.action === "DISPATCH"
                  ? "Dispatch Parts to Workshop"
                  : activeActionModal.action === "DELIVER"
                  ? "Confirm Delivery at Bay"
                  : "Submit Vendor Tax Invoice"}
              </h3>
              <button
                type="button"
                className="close-btn"
                onClick={() => setActiveActionModal(null)}
              >
                ✕
              </button>
            </div>

            <div className="modal-body">
              <p style={{ fontSize: 11, color: "#64748b", margin: 0 }}>
                Updating <b>{activeActionModal.po.poNumber}</b> for {activeActionModal.po.vehicle} ({activeActionModal.po.registration})
              </p>

              {activeActionModal.action === "DISPATCH" && (
                <div className="form-group">
                  <label>Courier Tracking Number / Driver Contact</label>
                  <input
                    type="text"
                    value={trackingNote}
                    onChange={e => setTrackingNote(e.target.value)}
                    placeholder="e.g. Bluedart AWB-889912 or Internal Driver Murugan"
                    autoFocus
                  />
                </div>
              )}

              {activeActionModal.action === "DELIVER" && (
                <div className="demo-note">
                  <span>ℹ</span>
                  <div>
                    <b>Physical Bay Handover</b>
                    <p>
                      Parts will be received by Technician {activeActionModal.po.technician} at {activeActionModal.po.bay}.
                    </p>
                  </div>
                </div>
              )}

              {activeActionModal.action === "INVOICE" && (
                <div className="form-group">
                  <label>Vendor Invoice Number (GST Compliant)</label>
                  <input
                    type="text"
                    value={invoiceNumberInput}
                    onChange={e => setInvoiceNumberInput(e.target.value)}
                    placeholder="e.g. INV-CAP-2026-904"
                    autoFocus
                  />
                  <small style={{ color: "#8b95a4", fontSize: 10 }}>
                    Invoice value: {money(activeActionModal.po.totalAmount)} (Includes 18% GST)
                  </small>
                </div>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setActiveActionModal(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{
                    background:
                      activeActionModal.action === "DISPATCH"
                        ? "var(--orange)"
                        : activeActionModal.action === "DELIVER"
                        ? "var(--green)"
                        : "var(--blue)",
                  }}
                  onClick={handleConfirmAction}
                >
                  Confirm & Update →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
