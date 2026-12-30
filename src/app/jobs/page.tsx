 "use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { readJobs } from "@/lib/demo-store";
import { Job, STATUS_LABELS } from "@/lib/types";

const money = (n: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("ALL");
  useEffect(() => setJobs(readJobs()), []);
  const filtered = useMemo(() => jobs.filter(j => {
    const match = `${j.jobNo} ${j.customer} ${j.registration} ${j.vehicle}`.toLowerCase().includes(query.toLowerCase());
    return match && (status === "ALL" || j.status === status);
  }), [jobs, query, status]);
  return <div className="page-stack">
    <div className="page-heading"><div><div className="eyebrow">OPERATIONS / JOB CARDS</div><h1>Workshop job cards</h1><p>Track each vehicle from check-in to customer handover.</p></div><Link className="btn btn-primary" href="/jobs/new">＋ New job card</Link></div>
    <div className="panel filters-panel"><div className="search-box"><span>⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search job, customer, vehicle or registration…" /></div><select value={status} onChange={e=>setStatus(e.target.value)}><option value="ALL">All statuses</option>{Object.entries(STATUS_LABELS).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select><span className="result-count">{filtered.length} job cards</span></div>
    <div className="panel"><div className="table-wrap"><table className="jobs-table"><thead><tr><th>JOB CARD</th><th>CUSTOMER</th><th>VEHICLE</th><th>SERVICE TYPE</th><th>STATUS</th><th>DUE DATE</th><th>ESTIMATE</th><th /></tr></thead><tbody>{filtered.map(j=><tr key={j.id}><td><Link href={`/jobs/${j.id}`} className="job-link">{j.jobNo}</Link><small>Opened {j.openedAt}</small></td><td><b>{j.customer}</b><small>{j.phone}</small></td><td><b>{j.vehicle}</b><small>{j.registration}</small></td><td>{j.service}</td><td><span className={`status status-${j.status.toLowerCase()}`}>{STATUS_LABELS[j.status]}</span></td><td>{j.dueAt}</td><td className="amount">{money(j.estimate)}</td><td><Link className="row-arrow" href={`/jobs/${j.id}`}>↗</Link></td></tr>)}</tbody></table>{filtered.length===0&&<div className="empty-state">No job cards match this filter.</div>}</div></div>
  </div>;
}
