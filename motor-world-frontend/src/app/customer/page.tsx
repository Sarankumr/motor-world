"use client";

import Link from "next/link";
import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { getCurrentUser, UserProfile } from "@/lib/auth-store";
import { readJobs, writeJobs } from "@/lib/demo-store";
import { Job, JobStatus, STATUS_LABELS, STATUS_ORDER } from "@/lib/types";

const money = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);

export default function CustomerPortalPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [feedbackToast, setFeedbackToast] = useState("");

  // Modals
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);

  // Booking Form State
  const [serviceType, setServiceType] = useState("Periodic Maintenance");
  const [preferredDate, setPreferredDate] = useState("2026-10-28");
  const [preferredTime, setPreferredTime] = useState("10:00 AM");
  const [serviceNotes, setServiceNotes] = useState("");

  // Feedback State
  const [ratingStars, setRatingStars] = useState(5);
  const [ratingFeedback, setRatingFeedback] = useState("");

  useEffect(() => {
    const cur = getCurrentUser();
    setUser(cur);
    setJobs(readJobs());
  }, []);

  // Find job associated with customer or fallback to first job
  const activeJob = useMemo(() => {
    if (!jobs.length) return null;
    if (user?.assignedJobId) {
      const match = jobs.find(j => j.id === user.assignedJobId);
      if (match) return match;
    }
    if (user?.phone) {
      const cleanPhone = user.phone.replace(/[^0-9]/g, "").slice(-10);
      const match = jobs.find(j => j.phone.replace(/[^0-9]/g, "").includes(cleanPhone));
      if (match) return match;
    }
    return jobs[0];
  }, [jobs, user]);

  const idx = activeJob ? STATUS_ORDER.indexOf(activeJob.status) : 0;
  const steps = [
    "Intake",
    "Inspection",
    "Estimate",
    "Approval",
    "Repair",
    "QC",
    "Invoice",
    "Payment",
    "Handover",
    "Closed",
  ];

  function handleCustomerApproval(approved: boolean) {
    if (!activeJob) return;
    const nextStatus: JobStatus = approved ? "APPROVED" : "ESTIMATE_PENDING";
    const title = approved ? "Customer Approved Estimate" : "Customer Requested Estimate Revision";
    const detail = approved
      ? `Approved online via Customer Portal by ${user?.name || "Customer"}.`
      : `Customer requested callback or pricing clarification.`;

    const updated = jobs.map(j =>
      j.id === activeJob.id
        ? {
            ...j,
            status: nextStatus,
            timeline: [
              {
                at: new Date().toLocaleString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                }),
                title,
                detail,
              },
              ...j.timeline,
            ],
          }
        : j
    );

    setJobs(updated);
    writeJobs(updated);
    setFeedbackToast(
      approved ? "✓ Estimate approved successfully! Workshop technician notified." : "Feedback submitted to your Service Advisor."
    );
    setTimeout(() => setFeedbackToast(""), 3500);
  }

  function handlePayOnline() {
    if (!activeJob) return;
    const amountPaid = activeJob.invoice || activeJob.estimate || 28500;
    const updated = jobs.map(j =>
      j.id === activeJob.id
        ? {
            ...j,
            status: "PAID" as const,
            paid: amountPaid,
            invoice: amountPaid,
            timeline: [
              {
                at: new Date().toLocaleString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                }),
                title: "Digital Payment Received",
                detail: `Payment of ${money(amountPaid)} settled via UPI / NetBanking.`,
              },
              ...j.timeline,
            ],
          }
        : j
    );
    setJobs(updated);
    writeJobs(updated);
    setFeedbackToast("✓ Payment settled successfully! GST receipt is ready to download.");
    setTimeout(() => setFeedbackToast(""), 3500);
  }

  function handleBookAppointment(e: React.FormEvent) {
    e.preventDefault();
    setShowBookingModal(false);
    setFeedbackToast(`✓ Appointment booked for ${preferredDate} at ${preferredTime}. We look forward to seeing you!`);
    setTimeout(() => setFeedbackToast(""), 4000);
  }

  function handleFeedbackSubmit(e: React.FormEvent) {
    e.preventDefault();
    setShowFeedbackModal(false);
    setFeedbackToast("✓ Thank you for your feedback! Your review has been recorded.");
    setTimeout(() => setFeedbackToast(""), 3500);
  }

  if (!activeJob) {
    return (
      <div className="page-stack">
        <div className="panel empty-state">
          <h3>No active job card found</h3>
          <p>Please enter your vehicle registration or Job ID.</p>
          <Link href="/login" className="btn btn-primary" style={{ marginTop: 12 }}>
            Return to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-stack">
      {/* Customer Header Banner */}
      <div className="customer-banner panel">
        <div className="customer-banner-info">
          <div className="eyebrow" style={{ color: "var(--orange)", fontWeight: 800 }}>
            VEHICLE OWNER PORTAL · LIVE STATUS
          </div>
          <div className="detail-title-row">
            <h1>{activeJob.vehicle}</h1>
            <span className="part-chip" style={{ fontSize: 11, fontWeight: 700 }}>
              {activeJob.registration}
            </span>
            <span className={`status status-${activeJob.status.toLowerCase()}`}>
              {STATUS_LABELS[activeJob.status]}
            </span>
          </div>
          <p style={{ marginTop: 6, color: "#667085", fontSize: 12 }}>
            Job Card <b>{activeJob.jobNo}</b> · Handled by Service Advisor <b>{activeJob.advisor}</b> · Target Date: <b>{activeJob.dueAt}</b>
          </p>
        </div>
        <div className="customer-banner-actions" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setShowBookingModal(true)}
          >
            ＋ Book Next Service
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setShowReceiptModal(true)}
          >
            🧾 View Tax Receipt
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => router.push("/login")}
            title="Switch login profile"
          >
            Switch Account
          </button>
        </div>
      </div>

      {feedbackToast && (
        <div className="toast-message" style={{ padding: 14, fontSize: 13 }}>
          {feedbackToast}
        </div>
      )}

      {/* Progress Track */}
      <div className="progress-panel panel">
        <div className="progress-heading">
          <div>
            <h2>Service Lifecycle Progress</h2>
            <p>Real-time milestone tracking from vehicle check-in to final handover</p>
          </div>
          <span className="progress-count">
            Stage {idx + 1} of {STATUS_ORDER.length}: {STATUS_LABELS[activeJob.status]}
          </span>
        </div>
        <div className="progress-track">
          {steps.map((s, i) => (
            <div key={s} className={`progress-step ${i <= idx ? "complete" : ""}`}>
              <span>{i < idx ? "✓" : String(i + 1).padStart(2, "0")}</span>
              <small>{s}</small>
            </div>
          ))}
        </div>
      </div>

      {/* Main Grid */}
      <div className="detail-grid">
        <div className="detail-main">
          {/* Action Needed Card: Estimate Approval */}
          {activeJob.status === "ESTIMATE_PENDING" && (
            <section
              className="panel action-panel"
              style={{
                border: "2px solid #f15b3b",
                background: "#fffaf7",
              }}
            >
              <div className="action-panel-top">
                <span className="eyebrow" style={{ color: "#d94c2f" }}>
                  ACTION REQUIRED
                </span>
                <span className="action-star" style={{ background: "#f15b3b", color: "#fff" }}>
                  !
                </span>
              </div>
              <h2 style={{ color: "#1d2939" }}>Estimate Ready for Your Approval</h2>
              <p style={{ fontSize: 12 }}>
                Our technician has inspected your {activeJob.vehicle} and prepared an itemized estimate of{" "}
                <b style={{ color: "var(--orange)", fontSize: 15 }}>{money(activeJob.estimate)}</b>. Review the details below and confirm to authorize repairs.
              </p>

              <div className="approval-box" style={{ background: "#fff" }}>
                <div>
                  <span>ESTIMATE TOTAL</span>
                  <b style={{ color: "#142236", fontSize: 20 }}>{money(activeJob.estimate)}</b>
                </div>
                <p style={{ margin: "8px 0 0", color: "#667085" }}>
                  Includes labour, original equipment parts, taxes and standard warranty.
                </p>
              </div>

              <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ flex: 1.5, padding: "12px 20px", fontSize: 12 }}
                  onClick={() => handleCustomerApproval(true)}
                >
                  ✓ Approve & Authorize Repairs
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ flex: 1, padding: "12px 14px" }}
                  onClick={() => handleCustomerApproval(false)}
                >
                  Request Advisor Callback
                </button>
              </div>
            </section>
          )}

          {/* Pay Invoice Card */}
          {activeJob.status === "INVOICED" && (
            <section
              className="panel action-panel"
              style={{
                border: "2px solid #25836b",
                background: "#f3fbf7",
              }}
            >
              <div className="action-panel-top">
                <span className="eyebrow" style={{ color: "#25836b" }}>
                  READY FOR COLLECTION & PAYMENT
                </span>
                <span className="action-star" style={{ background: "#25836b", color: "#fff" }}>
                  ₹
                </span>
              </div>
              <h2>Invoice Generated</h2>
              <p>
                Repairs and Quality Inspection have been completed. Your final invoice is ready for settlement.
              </p>
              <div className="approval-box" style={{ background: "#fff" }}>
                <div>
                  <span>TOTAL AMOUNT PAYABLE</span>
                  <b style={{ color: "#25836b", fontSize: 22 }}>{money(activeJob.invoice || activeJob.estimate)}</b>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                style={{ background: "#25836b", width: "100%", marginTop: 12 }}
                onClick={handlePayOnline}
              >
                Pay Online via UPI / Card <span>→</span>
              </button>
            </section>
          )}

          {/* If Paid / Handover: Feedback Rating CTA */}
          {(activeJob.status === "PAID" || activeJob.status === "READY_FOR_HANDOVER" || activeJob.status === "CLOSED") && (
            <section className="panel" style={{ padding: 18, background: "#f8fafc" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <b>How was your service experience?</b>
                  <p style={{ margin: "4px 0 0", fontSize: 11, color: "#64748b" }}>
                    Rate your service advisor Priya and technician Karthik.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowFeedbackModal(true)}
                >
                  ★ Leave Feedback
                </button>
              </div>
            </section>
          )}

          {/* Inspection and Parts */}
          <section className="panel detail-panel">
            <div className="panel-heading">
              <div>
                <h2>Inspection Notes & Findings</h2>
                <p>Recorded by certified workshop technical advisor</p>
              </div>
            </div>
            <div className="complaint-box" style={{ background: "#fff", border: "1px solid #e8ebf0" }}>
              <small>REPORTED COMPLAINT</small>
              <p>{activeJob.complaint}</p>
            </div>
            <div style={{ marginTop: 14 }} className="complaint-box">
              <small>TECHNICIAN DIAGNOSIS</small>
              <p>{activeJob.inspectionNotes || "Standard multi-point check completed."}</p>
            </div>

            <div className="parts-header" style={{ marginTop: 20 }}>
              <b>Required Parts & Materials</b>
              <span>{activeJob.parts.length} items</span>
            </div>
            <div className="parts-list">
              {activeJob.parts.map((p, i) => (
                <span className="part-chip" key={i}>
                  {p}
                </span>
              ))}
            </div>
          </section>

          {/* Activity Timeline */}
          <section className="panel detail-panel">
            <div className="panel-heading">
              <div>
                <h2>Live Service Timeline</h2>
                <p>Audit log of all steps completed on your vehicle</p>
              </div>
            </div>
            <div className="timeline">
              {activeJob.timeline.map((t, i) => (
                <div className="timeline-row" key={i}>
                  <div className="timeline-marker" />
                  <div className="timeline-content">
                    <div>
                      <b>{t.title}</b>
                      <small>{t.at}</small>
                    </div>
                    <p>{t.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="detail-aside">
          {/* Workshop Contact */}
          <section className="panel side-info" style={{ display: "block" }}>
            <div className="side-info-icon">☎</div>
            <h3>Your Service Team</h3>
            <p>Direct contact for any questions regarding your vehicle service.</p>
            <div style={{ marginTop: 16, display: "grid", gap: 12 }}>
              <div className="info-item">
                <small>SERVICE ADVISOR</small>
                <b>{activeJob.advisor}</b>
                <span style={{ fontSize: 10, color: "#667085" }}>+91 98401 22334</span>
              </div>
              <div className="info-item">
                <small>LEAD TECHNICIAN</small>
                <b>{activeJob.technician}</b>
                <span style={{ fontSize: 10, color: "#667085" }}>Mechanical Bay 3</span>
              </div>
              <div className="info-item">
                <small>WORKSHOP BRANCH</small>
                <b>Chennai Central Workshop</b>
                <span style={{ fontSize: 10, color: "#667085" }}>Anna Salai, Chennai</span>
              </div>
            </div>
          </section>

          {/* Quick Links */}
          <div className="demo-note">
            <span>⚙</span>
            <div>
              <b>Workshop Management</b>
              <p>Explore the full workshop queue or administrative controls.</p>
              <div style={{ display: "flex", gap: 10, marginTop: 6 }}>
                <Link href="/admin" className="text-link">
                  Admin Console →
                </Link>
                <Link href="/vendor" className="text-link">
                  Vendor Portal →
                </Link>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Tax Invoice Modal */}
      {showReceiptModal && (
        <div className="modal-overlay" onClick={() => setShowReceiptModal(false)}>
          <div className="modal-card wide-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>Tax Invoice & Payment Receipt</h3>
                <p style={{ margin: "3px 0 0", fontSize: 11, color: "#64748b" }}>
                  Invoice #{activeJob.jobNo.replace("MW", "INV")} · GST Compliant
                </p>
              </div>
              <button
                type="button"
                className="close-btn"
                onClick={() => setShowReceiptModal(false)}
              >
                ✕
              </button>
            </div>

            <div className="modal-body">
              <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #eef2f6", paddingBottom: 14 }}>
                <div>
                  <b style={{ fontSize: 14, color: "var(--navy)" }}>MOTOR WORLD WORKSHOPS PVT LTD</b>
                  <p style={{ margin: "2px 0 0", fontSize: 10, color: "#64748b" }}>
                    Anna Salai, Mount Road, Chennai - 600002<br />
                    GSTIN: 33AAACM1920J1Z3 · State Code: 33
                  </p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <b style={{ color: "#25836b", fontSize: 13 }}>PAID IN FULL</b>
                  <p style={{ margin: "2px 0 0", fontSize: 10, color: "#64748b" }}>
                    Date: {new Date().toLocaleDateString("en-IN")}<br />
                    Vehicle: {activeJob.vehicle} ({activeJob.registration})
                  </p>
                </div>
              </div>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>DESCRIPTION</th>
                      <th>TYPE</th>
                      <th>QTY</th>
                      <th>AMOUNT</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><b>{activeJob.service} - Labour Charges</b></td>
                      <td>Labour</td>
                      <td>1</td>
                      <td>{money((activeJob.invoice || activeJob.estimate || 28500) * 0.45)}</td>
                    </tr>
                    <tr>
                      <td><b>Parts & Consumables (OEM Pack)</b></td>
                      <td>Parts</td>
                      <td>{activeJob.parts.length || 3}</td>
                      <td>{money((activeJob.invoice || activeJob.estimate || 28500) * 0.40)}</td>
                    </tr>
                    <tr>
                      <td><b>Integrated GST (18%)</b></td>
                      <td>Tax</td>
                      <td>1</td>
                      <td>{money((activeJob.invoice || activeJob.estimate || 28500) * 0.15)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="financial-mini" style={{ background: "#f8fafc", padding: 12, borderRadius: 8 }}>
                <div>
                  <span>Total Amount Paid</span>
                  <b style={{ color: "#25836b", fontSize: 16 }}>{money(activeJob.paid || activeJob.invoice || activeJob.estimate)}</b>
                </div>
                <div>
                  <span>Payment Gateway</span>
                  <b>UPI / NetBanking Instant Settlement (TXN-99882)</b>
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    alert("Tax receipt downloaded to your device as PDF.");
                    setShowReceiptModal(false);
                  }}
                >
                  ⬇ Download Official PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Book Service Modal */}
      {showBookingModal && (
        <div className="modal-overlay" onClick={() => setShowBookingModal(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Book Next Service Appointment</h3>
              <button
                type="button"
                className="close-btn"
                onClick={() => setShowBookingModal(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleBookAppointment} className="modal-body">
              <div className="form-group">
                <label>Vehicle</label>
                <input
                  type="text"
                  value={`${activeJob.vehicle} (${activeJob.registration})`}
                  disabled
                  style={{ background: "#f8fafc" }}
                />
              </div>

              <div className="form-group">
                <label>Service Type Required</label>
                <select
                  value={serviceType}
                  onChange={e => setServiceType(e.target.value)}
                >
                  <option value="Periodic Maintenance">Periodic Maintenance (10,000 km / 1 Year)</option>
                  <option value="Brake Overhaul & Fluid">Brake Overhaul & Fluid Replacement</option>
                  <option value="AC Service & Gas Refill">AC Service & Cabin Filter Cleaning</option>
                  <option value="Wheel Alignment & Balancing">Wheel Alignment & Balancing</option>
                  <option value="Body Denting & Painting">Body Denting & Paint Touchup</option>
                </select>
              </div>

              <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
                <div className="form-group">
                  <label>Preferred Date</label>
                  <input
                    type="date"
                    value={preferredDate}
                    onChange={e => setPreferredDate(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Preferred Time Slot</label>
                  <select
                    value={preferredTime}
                    onChange={e => setPreferredTime(e.target.value)}
                  >
                    <option value="09:00 AM">09:00 AM - Morning Slot</option>
                    <option value="11:30 AM">11:30 AM - Midday Slot</option>
                    <option value="02:30 PM">02:30 PM - Afternoon Slot</option>
                    <option value="05:00 PM">05:00 PM - Evening Dropoff</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Additional Notes / Specific Complaints</label>
                <textarea
                  rows={2}
                  value={serviceNotes}
                  onChange={e => setServiceNotes(e.target.value)}
                  placeholder="Mention any squeaks, rattles or specific items to inspect..."
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowBookingModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Confirm Booking →
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Leave Feedback Modal */}
      {showFeedbackModal && (
        <div className="modal-overlay" onClick={() => setShowFeedbackModal(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Service Feedback & Review</h3>
              <button
                type="button"
                className="close-btn"
                onClick={() => setShowFeedbackModal(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleFeedbackSubmit} className="modal-body">
              <div style={{ textAlign: "center", margin: "10px 0" }}>
                <div style={{ fontSize: 28, letterSpacing: 6, color: "#f59e0b", cursor: "pointer" }}>
                  {[1, 2, 3, 4, 5].map(star => (
                    <span
                      key={star}
                      onClick={() => setRatingStars(star)}
                      style={{ opacity: star <= ratingStars ? 1 : 0.25 }}
                    >
                      ★
                    </span>
                  ))}
                </div>
                <p style={{ fontSize: 11, color: "#64748b", margin: "6px 0 0" }}>
                  {ratingStars === 5
                    ? "Excellent! Fully satisfied with repair & delivery"
                    : ratingStars >= 4
                    ? "Very good service experience"
                    : "Room for improvement"}
                </p>
              </div>

              <div className="form-group">
                <label>Comments or Suggestions for our Workshop Team</label>
                <textarea
                  rows={3}
                  value={ratingFeedback}
                  onChange={e => setRatingFeedback(e.target.value)}
                  placeholder="How was the communication, cleanliness, and repair quality?"
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowFeedbackModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Submit Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
