 "use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { readJobs, writeJobs } from "@/lib/demo-store";
import { Job, JobStatus, STATUS_LABELS, STATUS_ORDER } from "@/lib/types";

const money = (n:number) => new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(n);
const actionByStatus: Partial<Record<JobStatus,{label:string; next:JobStatus; note:string}>> = {
  BOOKED:{label:"Start inspection",next:"INSPECTION",note:"Vehicle inspection started."},
  INSPECTION:{label:"Prepare estimate",next:"ESTIMATE_PENDING",note:"Inspection completed and estimate prepared."},
  ESTIMATE_PENDING:{label:"Approve estimate",next:"APPROVED",note:"Customer approval recorded in this demo."},
  APPROVED:{label:"Start repair",next:"IN_PROGRESS",note:"Repair work started."},
  IN_PROGRESS:{label:"Send to quality check",next:"QC",note:"Repair completed; vehicle moved to QC."},
  QC:{label:"Pass QC & create invoice",next:"INVOICED",note:"QC passed and invoice created."},
  INVOICED:{label:"Record payment",next:"PAID",note:"Payment recorded against invoice."},
  PAID:{label:"Mark ready for handover",next:"READY_FOR_HANDOVER",note:"Vehicle is ready for handover."},
  READY_FOR_HANDOVER:{label:"Close job card",next:"CLOSED",note:"Vehicle handed over and job closed."}
};

export default function JobDetailPage() {
  const params=useParams<{id:string}>();
  const router=useRouter();
  const [jobs,setJobs]=useState<Job[]>([]);
  const [estimate,setEstimate]=useState("18500");
  const [invoice,setInvoice]=useState("18500");
  const [inspection,setInspection]=useState("");
  const [partInput,setPartInput]=useState("");
  const [toast,setToast]=useState("");
  useEffect(()=>{const all=readJobs();setJobs(all);const job=all.find(j=>j.id===params.id);if(job){setEstimate(String(job.estimate||18500));setInvoice(String(job.invoice||job.estimate||18500));setInspection(job.inspectionNotes||"");}},[params.id]);
  const job=useMemo(()=>jobs.find(j=>j.id===params.id),[jobs,params.id]);
  if(!job) return <div className="page-stack"><Link className="text-link" href="/jobs">← Back to job cards</Link><div className="panel empty-state">Job card not found. It may have been cleared from this browser.</div></div>;
  function updateJob(patch:Partial<Job>, eventTitle:string, detail:string) {
    if(!job) return;
    const next=jobs.map(j=>j.id===job.id?{...j,...patch,timeline:[{at:new Date().toLocaleString("en-IN",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"}),title:eventTitle,detail},...j.timeline]}:j);
    setJobs(next);writeJobs(next);setToast(eventTitle);setTimeout(()=>setToast(""),2600);
  }
  function advance() {
    if(!job) return;
    const action=actionByStatus[job.status];if(!action)return;
    let patch:Partial<Job>={status:action.next};
    if(action.next==="ESTIMATE_PENDING") patch={...patch,estimate:Number(estimate)||18500,inspectionNotes:inspection};
    if(action.next==="INVOICED") patch={...patch,invoice:Number(invoice)||job.estimate||18500};
    if(action.next==="PAID") patch={...patch,paid:job.invoice||Number(invoice)||job.estimate};
    updateJob(patch,action.note,`Status changed to ${STATUS_LABELS[action.next]}.`);
  }
  const action=actionByStatus[job.status];
  const idx=STATUS_ORDER.indexOf(job.status);
  const steps=["Intake","Inspection","Estimate","Approval","Repair","QC","Invoice","Payment","Handover","Closed"];
  return <div className="page-stack">
    <div className="detail-top"><div><Link href="/jobs" className="back-link">← All job cards</Link><div className="detail-title-row"><h1>{job.jobNo}</h1><span className={`status status-${job.status.toLowerCase()}`}>{STATUS_LABELS[job.status]}</span></div><p>{job.customer} · {job.vehicle} · {job.registration}</p></div><button className="btn btn-secondary" onClick={()=>router.push("/jobs")}>Close view</button></div>
    <div className="progress-panel panel"><div className="progress-heading"><div><h2>Service journey</h2><p>Advance the demo through each lifecycle gate.</p></div><span className="progress-count">{idx+1} of {STATUS_ORDER.length} stages</span></div><div className="progress-track">{steps.map((s,i)=><div key={s} className={`progress-step ${i<=idx?"complete":""}`}><span>{i<idx?"✓":String(i+1).padStart(2,"0")}</span><small>{s}</small></div>)}</div></div>
    <div className="detail-grid">
      <div className="detail-main">
        <section className="panel detail-panel"><div className="panel-heading"><div><h2>Job overview</h2><p>Customer, vehicle and service request</p></div><span className="status status-neutral">{job.service}</span></div><div className="info-grid">
          {[["CUSTOMER",job.customer],["PHONE",job.phone||"Not provided"],["VEHICLE",job.vehicle],["REGISTRATION",job.registration],["ODOMETER",job.odometer?`${job.odometer.toLocaleString("en-IN")} km`:"Not recorded"],["TARGET DATE",job.dueAt],["SERVICE ADVISOR",job.advisor],["TECHNICIAN",job.technician]].map(([k,v])=><div className="info-item" key={k}><small>{k}</small><b>{v}</b></div>)}
        </div><div className="complaint-box"><small>CUSTOMER COMPLAINT</small><p>{job.complaint}</p></div></section>
        <section className="panel detail-panel"><div className="panel-heading"><div><h2>Inspection & parts</h2><p>Update findings and the parts list for this demo job.</p></div></div><label className="field-label">Inspection findings<textarea rows={3} value={inspection} onChange={e=>setInspection(e.target.value)} placeholder="Enter inspection findings…" /></label><div className="parts-header"><b>Parts required</b><span>{job.parts.length} items</span></div><div className="parts-list">{job.parts.map((p,i)=><span className="part-chip" key={`${p}-${i}`}>{p}</span>)}</div><div className="inline-add"><input value={partInput} onChange={e=>setPartInput(e.target.value)} placeholder="Add a part or material…" /><button className="btn btn-secondary btn-small" onClick={()=>{if(partInput.trim()){updateJob({parts:[...job.parts,partInput.trim()]},"Part added",`${partInput.trim()} added to parts list.`);setPartInput("");}}}>Add part</button></div></section>
        <section className="panel detail-panel"><div className="panel-heading"><div><h2>Activity timeline</h2><p>Audit-style history for this sample job card</p></div></div><div className="timeline">{job.timeline.map((t,i)=><div className="timeline-row" key={`${t.at}-${i}`}><div className="timeline-marker"/><div className="timeline-content"><div><b>{t.title}</b><small>{t.at}</small></div><p>{t.detail}</p></div></div>)}</div></section>
      </div>
      <aside className="detail-aside">
        <section className="panel action-panel"><div className="action-panel-top"><span className="eyebrow">CURRENT ACTION</span><span className="action-star">✦</span></div><h2>{action?action.label:"Lifecycle complete"}</h2><p>{action?"Complete the current stage to advance this job card to the next workflow step.":"This job card is closed. You can review its details and timeline."}</p>
          {job.status==="INSPECTION"&&<label className="field-label">Proposed estimate (₹)<input type="number" min="0" value={estimate} onChange={e=>setEstimate(e.target.value)}/></label>}
          {job.status==="ESTIMATE_PENDING"&&<div className="approval-box"><div><span>ESTIMATE TOTAL</span><b>{money(job.estimate||Number(estimate))}</b></div><p>Demo action records customer approval. In production, capture approval channel, user and timestamp.</p></div>}
          {job.status==="INVOICED"&&<label className="field-label">Invoice amount (₹)<input type="number" min="0" value={invoice} onChange={e=>setInvoice(e.target.value)}/></label>}
          {job.status==="QC"&&<div className="approval-box"><div><span>ESTIMATED BILL</span><b>{money(job.estimate)}</b></div><p>Demo QC passes immediately. Production should record checklist results, defects and sign-off.</p></div>}
          {job.status==="PAID"&&<div className="approval-box"><div><span>PAYMENT RECORDED</span><b>{money(job.paid)}</b></div><p>Payment is marked paid in demo mode. Production needs gateway/accounting reconciliation.</p></div>}
          {action&&<button className="btn btn-primary btn-full" onClick={advance}>{action.label} <span>→</span></button>}
          {toast&&<div className="toast-message">✓ {toast}</div>}
          <div className="financial-mini"><div><span>Estimate</span><b>{money(job.estimate)}</b></div><div><span>Invoice</span><b>{money(job.invoice)}</b></div><div><span>Paid</span><b>{money(job.paid)}</b></div></div>
        </section>
        <section className="panel customer-card"><div className="customer-avatar">{job.customer.split(" ").map(x=>x[0]).slice(0,2).join("")}</div><div><b>{job.customer}</b><small>Customer profile</small></div><span className="customer-card-arrow">↗</span><p>Customer portal, approval links and automated notifications can be added as separate modules.</p></section>
      </aside>
    </div>
  </div>;
}
