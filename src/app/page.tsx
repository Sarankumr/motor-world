"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { readJobs } from "@/lib/demo-store";
import { Job, STATUS_LABELS } from "@/lib/types";

const money = (n: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export default function DashboardPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  useEffect(() => setJobs(readJobs()), []);
  const active = jobs.filter(j => !["CLOSED", "PAID"].includes(j.status)).length;
  const awaiting = jobs.filter(j => j.status === "ESTIMATE_PENDING").length;
  const qc = jobs.filter(j => j.status === "QC").length;
  const billed = jobs.reduce((sum, j) => sum + j.invoice, 0);
  const cards = [
    { label: "Active job cards", value: active, note: "Across current workshop queue", tone: "orange", icon: "↗" },
    { label: "Awaiting approval", value: awaiting, note: "Customer decision needed", tone: "blue", icon: "◷" },
    { label: "Quality check", value: qc, note: "Ready for inspection", tone: "purple", icon: "✓" },
    { label: "Invoiced value", value: money(billed), note: "Sample data · current jobs", tone: "green", icon: "₹" },
  ];
  const queue = useMemo(() => jobs.slice(0, 4), [jobs]);
  return <div className="page-stack">
    <section className="hero-panel">
      <div className="hero-copy"><div className="hero-kicker"><span className="live-dot" /> THURSDAY, 22 OCTOBER 2026</div><h1>Good morning, Priya.</h1><p>Your workshop at a glance. Keep every vehicle moving from intake to handover.</p><div className="hero-actions"><Link className="btn btn-primary" href="/jobs/new">＋ Create job card</Link><Link className="btn btn-glass" href="/jobs">View workshop queue <span>→</span></Link></div></div>
      <div className="hero-art"><div className="art-ring ring-one"/><div className="art-ring ring-two"/><div className="car-body"><div className="car-window"/><div className="car-wheel wheel-one"/><div className="car-wheel wheel-two"/><div className="car-light"/></div><div className="art-caption">WORKSHOP<br/><b>CONTROL</b></div></div>
    </section>
    <section className="metric-grid">{cards.map(c => <div className="metric-card" key={c.label}><div className={`metric-icon ${c.tone}`}>{c.icon}</div><div className="metric-label">{c.label}</div><div className="metric-value">{c.value}</div><div className="metric-note">{c.note}</div></div>)}</section>
    <section className="content-grid">
      <div className="panel queue-panel"><div className="panel-heading"><div><h2>Workshop queue</h2><p>Recent job cards and current status</p></div><Link href="/jobs" className="text-link">View all →</Link></div>
        <div className="table-wrap"><table><thead><tr><th>JOB CARD</th><th>CUSTOMER / VEHICLE</th><th>STATUS</th><th>ESTIMATE</th><th /></tr></thead><tbody>{queue.map(job => <tr key={job.id}><td><Link className="job-link" href={`/jobs/${job.id}`}>{job.jobNo}</Link><small>{job.openedAt}</small></td><td><b>{job.customer}</b><small>{job.vehicle} · {job.registration}</small></td><td><span className={`status status-${job.status.toLowerCase()}`}>{STATUS_LABELS[job.status]}</span></td><td className="amount">{money(job.estimate)}</td><td><Link className="row-arrow" href={`/jobs/${job.id}`}>↗</Link></td></tr>)}</tbody></table></div>
      </div>
      <div className="panel journey-panel"><div className="panel-heading"><div><h2>Service lifecycle</h2><p>Standard end-to-end flow</p></div></div><div className="journey-list">{[
        ["01","Vehicle intake","Capture customer, vehicle & condition","orange"],
        ["02","Inspect & estimate","Record findings and prepare estimate","blue"],
        ["03","Approve & repair","Customer approval, assign technician","purple"],
        ["04","QC & invoice","Quality check, billing and payment","green"],
        ["05","Handover","Release vehicle and close job","orange"]
      ].map(([n,t,d,c])=><div className="journey-item" key={n}><div className={`journey-number ${c}`}>{n}</div><div><b>{t}</b><small>{d}</small></div></div>)}</div><Link href="/jobs/new" className="journey-cta">Start a new service journey <span>→</span></Link></div>
    </section>
    <div className="demo-note"><span>i</span><div><b>Interactive demo</b><p>Create a job card, move it through inspection, approval, repair, QC, invoice and handover. Changes are saved in this browser using local storage.</p></div></div>
  </div>;
}
