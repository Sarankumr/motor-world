export type JobStatus =
  | "BOOKED"
  | "INSPECTION"
  | "ESTIMATE_PENDING"
  | "APPROVED"
  | "IN_PROGRESS"
  | "QC"
  | "INVOICED"
  | "PAID"
  | "READY_FOR_HANDOVER"
  | "CLOSED";

export type Job = {
  id: string;
  jobNo: string;
  customer: string;
  phone: string;
  vehicle: string;
  registration: string;
  service: string;
  advisor: string;
  technician: string;
  status: JobStatus;
  openedAt: string;
  dueAt: string;
  odometer: number;
  complaint: string;
  inspectionNotes: string;
  estimate: number;
  invoice: number;
  paid: number;
  parts: string[];
  timeline: { at: string; title: string; detail: string }[];
};

export const STATUS_LABELS: Record<JobStatus, string> = {
  BOOKED: "Booked",
  INSPECTION: "Inspection",
  ESTIMATE_PENDING: "Estimate pending",
  APPROVED: "Approved",
  IN_PROGRESS: "In progress",
  QC: "Quality check",
  INVOICED: "Invoiced",
  PAID: "Paid",
  READY_FOR_HANDOVER: "Ready for handover",
  CLOSED: "Closed"
};

export const STATUS_ORDER: JobStatus[] = [
  "BOOKED", "INSPECTION", "ESTIMATE_PENDING", "APPROVED",
  "IN_PROGRESS", "QC", "INVOICED", "PAID", "READY_FOR_HANDOVER", "CLOSED"
];

export const SEED_JOBS: Job[] = [
  {
    id: "job-1001", jobNo: "MW-2026-1001", customer: "Arun Kumar", phone: "+91 98765 43210",
    vehicle: "Hyundai Creta", registration: "TN 09 AB 1234", service: "Accident repair",
    advisor: "Priya S", technician: "Karthik R", status: "IN_PROGRESS",
    openedAt: "2026-10-20", dueAt: "2026-10-24", odometer: 48200,
    complaint: "Front bumper damage and right headlamp alignment.",
    inspectionNotes: "Bumper replacement recommended. Headlamp bracket needs inspection.",
    estimate: 28500, invoice: 0, paid: 0, parts: ["Front bumper", "Headlamp bracket", "Clips and fasteners"],
    timeline: [
      { at: "20 Oct, 09:10", title: "Vehicle received", detail: "Intake photos and odometer recorded." },
      { at: "20 Oct, 10:25", title: "Inspection completed", detail: "Damage recorded and estimate prepared." },
      { at: "20 Oct, 12:05", title: "Customer approved estimate", detail: "Approval recorded by service advisor." },
      { at: "21 Oct, 09:00", title: "Repair started", detail: "Technician assigned and work started." }
    ]
  },
  {
    id: "job-1002", jobNo: "MW-2026-1002", customer: "Meena Raj", phone: "+91 98400 11223",
    vehicle: "Maruti Baleno", registration: "TN 10 CD 5678", service: "Periodic service",
    advisor: "Priya S", technician: "Suresh M", status: "ESTIMATE_PENDING",
    openedAt: "2026-10-22", dueAt: "2026-10-23", odometer: 32700,
    complaint: "Routine service and brake noise check.",
    inspectionNotes: "Oil service due. Front brake pads at 20% life; customer approval required.",
    estimate: 12400, invoice: 0, paid: 0, parts: ["Engine oil", "Oil filter", "Front brake pads"],
    timeline: [{ at: "22 Oct, 08:45", title: "Vehicle received", detail: "Routine service check-in." }, { at: "22 Oct, 09:30", title: "Inspection completed", detail: "Estimate awaiting customer approval." }]
  },
  {
    id: "job-1003", jobNo: "MW-2026-1003", customer: "Naveen Kumar", phone: "+91 90030 44556",
    vehicle: "Honda City", registration: "TN 07 EF 9012", service: "Mechanical repair",
    advisor: "Ravi K", technician: "Suresh M", status: "QC",
    openedAt: "2026-10-19", dueAt: "2026-10-22", odometer: 61800,
    complaint: "Engine vibration while idling.",
    inspectionNotes: "Engine mount replacement and road test required.",
    estimate: 18750, invoice: 0, paid: 0, parts: ["Engine mount", "Mounting bolts"],
    timeline: [{ at: "19 Oct, 10:00", title: "Vehicle received", detail: "Customer complaint recorded." }, { at: "21 Oct, 16:20", title: "Repair completed", detail: "Moved to quality check." }]
  },
  {
    id: "job-1004", jobNo: "MW-2026-1004", customer: "Divya S", phone: "+91 99404 77889",
    vehicle: "Tata Nexon", registration: "TN 22 GH 3456", service: "Body shop",
    advisor: "Ravi K", technician: "Karthik R", status: "PAID",
    openedAt: "2026-10-17", dueAt: "2026-10-21", odometer: 40500,
    complaint: "Left door dent and paint scuff.",
    inspectionNotes: "Panel beating, paint matching and final polish completed.",
    estimate: 22300, invoice: 22300, paid: 22300, parts: ["Paint materials", "Door trim clips"],
    timeline: [{ at: "17 Oct, 09:10", title: "Vehicle received", detail: "Intake checklist completed." }, { at: "21 Oct, 14:00", title: "Payment received", detail: "Invoice settled." }]
  }
];
