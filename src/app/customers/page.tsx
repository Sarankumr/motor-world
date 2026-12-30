"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { readJobs } from "@/lib/demo-store";
import { Job } from "@/lib/types";

export default function CustomersPage(){
  const [jobs,setJobs]=useState<Job[]>([]);
  useEffect(()=>setJobs(readJobs()),[]);
  const map=new Map<string,Job>();
  jobs.forEach(j=>{if(!map.has(j.customer))map.set(j.customer,j)});
  const customers=[...map.values()];
  return <div className="page-stack"><div className="page-heading"><div><div className="eyebrow">MASTER DATA</div><h1>Customers & vehicles</h1><p>Customer identity and vehicle records represented by demo job data.</p></div><Link href="/jobs/new" className="btn btn-primary">＋ New intake</Link></div><div className="customer-grid">{customers.map(j=><div className="panel customer-tile" key={j.customer}><div className="customer-avatar">{j.customer.split(" ").map(x=>x[0]).slice(0,2).join("")}</div><div className="customer-tile-title"><b>{j.customer}</b><small>{j.phone||"Phone not provided"}</small></div><div className="vehicle-mini"><span className="vehicle-mini-icon">▱</span><div><b>{j.vehicle}</b><small>{j.registration}</small></div></div><div className="customer-tile-footer"><span>{j.service}</span><Link href={`/jobs/${j.id}`}>Open job →</Link></div></div>)}</div><div className="demo-note"><span>i</span><div><b>Sample data model</b><p>This starter represents customer and vehicle details on job records for simplicity. In a production database, customers and vehicles should have their own tables and relationships.</p></div></div></div>;
}
