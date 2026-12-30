"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { readJobs, writeJobs } from "@/lib/demo-store";
import { Job } from "@/lib/types";

export default function NewJobPage() {
  const router = useRouter();
  const [form, setForm] = useState({ customer:"", phone:"", vehicle:"", registration:"", service:"Periodic service", advisor:"Priya S", technician:"Karthik R", dueAt:"2026-10-24", odometer:"", complaint:"" });
  const [error, setError] = useState("");
  function update(key: keyof typeof form, value: string) { setForm(p => ({...p,[key]:value})); }
  function submit(e: FormEvent) {
    e.preventDefault();
    if (!form.customer.trim() || !form.vehicle.trim() || !form.registration.trim() || !form.complaint.trim()) { setError("Please complete customer, vehicle, registration and complaint fields."); return; }
    const jobs = readJobs();
    const sequence = 1001 + jobs.length;
    const job: Job = {
      id: `job-${Date.now()}`, jobNo: `MW-2026-${sequence}`, customer: form.customer.trim(), phone: form.phone,
      vehicle: form.vehicle.trim(), registration: form.registration.trim().toUpperCase(), service: form.service,
      advisor: form.advisor, technician: form.technician, status:"BOOKED", openedAt:new Date().toISOString().slice(0,10),
      dueAt:form.dueAt, odometer:Number(form.odometer)||0, complaint:form.complaint.trim(), inspectionNotes:"",
      estimate:0, invoice:0, paid:0, parts:[], timeline:[{at:new Date().toLocaleString("en-IN",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"}),title:"Vehicle intake created",detail:"Customer and vehicle details recorded."}]
    };
    writeJobs([job,...jobs]); router.push(`/jobs/${job.id}`);
  }
  return <div className="page-stack">
    <div className="page-heading"><div><div className="eyebrow">OPERATIONS / VEHICLE INTAKE</div><h1>Create a job card</h1><p>Record the customer, vehicle and initial complaint to start the service journey.</p></div><button className="btn btn-secondary" onClick={()=>router.back()}>← Back</button></div>
    <form onSubmit={submit} className="form-layout">
      <div className="panel form-panel"><div className="form-section-title"><span className="section-icon orange">01</span><div><h2>Customer details</h2><p>Who owns or is responsible for the vehicle?</p></div></div><div className="form-grid">
        <label>Customer name <em>*</em><input value={form.customer} onChange={e=>update("customer",e.target.value)} placeholder="e.g. Arun Kumar" /></label>
        <label>Phone number<input value={form.phone} onChange={e=>update("phone",e.target.value)} placeholder="+91 98765 43210" /></label>
      </div>
      <div className="form-section-title section-gap"><span className="section-icon blue">02</span><div><h2>Vehicle details</h2><p>Capture the vehicle identity and service request.</p></div></div><div className="form-grid">
        <label>Vehicle make / model <em>*</em><input value={form.vehicle} onChange={e=>update("vehicle",e.target.value)} placeholder="e.g. Hyundai Creta" /></label>
        <label>Registration number <em>*</em><input value={form.registration} onChange={e=>update("registration",e.target.value)} placeholder="TN 09 AB 1234" /></label>
        <label>Service type<select value={form.service} onChange={e=>update("service",e.target.value)}>{["Periodic service","Mechanical repair","Accident repair","Body shop","Electrical repair","Diagnostics"].map(x=><option key={x}>{x}</option>)}</select></label>
        <label>Odometer (km)<input type="number" min="0" value={form.odometer} onChange={e=>update("odometer",e.target.value)} placeholder="e.g. 48200" /></label>
        <label>Service advisor<select value={form.advisor} onChange={e=>update("advisor",e.target.value)}><option>Priya S</option><option>Ravi K</option><option>Meena P</option></select></label>
        <label>Assigned technician<select value={form.technician} onChange={e=>update("technician",e.target.value)}><option>Karthik R</option><option>Suresh M</option><option>Arun V</option></select></label>
        <label>Target completion date<input type="date" value={form.dueAt} onChange={e=>update("dueAt",e.target.value)} /></label>
        <label className="full-field">Customer complaint / requested work <em>*</em><textarea rows={4} value={form.complaint} onChange={e=>update("complaint",e.target.value)} placeholder="Describe symptoms, damage or requested service…" /></label>
      </div>
      {error&&<div className="form-error">{error}</div>}
      <div className="form-footer"><span><em>*</em> Required fields</span><button className="btn btn-primary" type="submit">Create job card <span>→</span></button></div></div>
      <aside className="panel side-info"><div className="side-info-icon">✦</div><h3>What happens next?</h3><p>Once you create the job card, continue through the workshop lifecycle.</p><ol><li><b>Inspect vehicle</b><small>Record findings and recommended work.</small></li><li><b>Prepare estimate</b><small>Set labour and parts charges.</small></li><li><b>Get approval</b><small>Record customer approval before repair.</small></li><li><b>Repair & QC</b><small>Track work, then quality check.</small></li><li><b>Invoice & handover</b><small>Record payment and close the job.</small></li></ol></aside>
    </form>
  </div>;
}
