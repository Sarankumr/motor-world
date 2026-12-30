 "use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { readJobs } from "@/lib/demo-store";
import { Job, STATUS_LABELS, STATUS_ORDER } from "@/lib/types";

const money=(n:number)=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(n);
export default function ReportsPage(){
 const [jobs,setJobs]=useState<Job[]>([]);
 useEffect(()=>setJobs(readJobs()),[]);
 const revenue=jobs.reduce((s,j)=>s+j.invoice,0), collected=jobs.reduce((s,j)=>s+j.paid,0), outstanding=revenue-collected;
 const count=(status:string)=>jobs.filter(j=>j.status===status).length;
 return <div className="page-stack"><div className="page-heading"><div><div className="eyebrow">ANALYTICS / REPORTING</div><h1>Workshop performance</h1><p>Starter KPIs computed from the sample job cards stored in this browser.</p></div><Link className="btn btn-secondary" href="/jobs">Review job cards →</Link></div>
 <div className="metric-grid report-metrics">{[{label:"Total job cards",value:jobs.length,note:"Sample records",tone:"orange",icon:"▤"},{label:"Invoiced value",value:money(revenue),note:"Invoice total",tone:"blue",icon:"₹"},{label:"Collected",value:money(collected),note:"Recorded payments",tone:"green",icon:"✓"},{label:"Outstanding",value:money(outstanding),note:"Invoice less payment",tone:"purple",icon:"◷"}].map(c=><div className="metric-card" key={c.label}><div className={`metric-icon ${c.tone}`}>{c.icon}</div><div className="metric-label">{c.label}</div><div className="metric-value">{c.value}</div><div className="metric-note">{c.note}</div></div>)}</div>
 <div className="content-grid report-grid"><div className="panel"><div className="panel-heading"><div><h2>Jobs by lifecycle stage</h2><p>Current distribution of demo jobs</p></div></div><div className="bar-list">{STATUS_ORDER.map((s,i)=>{const n=count(s);const max=Math.max(jobs.length,1);return <div className="bar-row" key={s}><div className="bar-label"><span>{STATUS_LABELS[s]}</span><b>{n}</b></div><div className="bar-track"><div className={`bar-fill bar-color-${i%5}`} style={{width:`${n/max*100}%`}}/></div></div>})}</div></div><div className="panel"><div className="panel-heading"><div><h2>Financial snapshot</h2><p>Indicative only — demo values</p></div></div><div className="finance-summary"><div><span>Invoiced</span><b>{money(revenue)}</b></div><div><span>Collected</span><b>{money(collected)}</b></div><div><span>Outstanding</span><b>{money(outstanding)}</b></div><div><span>Awaiting approval</span><b>{count("ESTIMATE_PENDING")} jobs</b></div><div><span>In quality check</span><b>{count("QC")} jobs</b></div></div></div></div>
 <div className="demo-note"><span>i</span><div><b>Production analytics next step</b><p>Define KPI formulas with business owners, then move aggregation to server-side queries or reporting tables when data volume grows.</p></div></div>
 </div>;
}
