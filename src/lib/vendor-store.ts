export type POStatus =
  | "PENDING_ACCEPTANCE"
  | "CONFIRMED"
  | "DISPATCHED"
  | "DELIVERED_TO_BAY"
  | "INVOICED"
  | "PAID";

export interface PurchaseOrderItem {
  id: string;
  partName: string;
  oemNumber: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  vendorName: string;
  vendorGst: string;
  jobCardId: string;
  jobNo: string;
  vehicle: string;
  registration: string;
  technician: string;
  bay: string;
  createdAt: string;
  expectedDelivery: string;
  status: POStatus;
  items: PurchaseOrderItem[];
  subtotal: number;
  gstAmount: number;
  totalAmount: number;
  invoiceNumber?: string;
  deliveryNotes?: string;
  timeline: { at: string; status: string; note: string }[];
}

export const SEED_POS: PurchaseOrder[] = [
  {
    id: "po-101",
    poNumber: "PO-2026-0081",
    vendorName: "Chennai Auto Spares & Logistics",
    vendorGst: "33AAACH1234F1Z8",
    jobCardId: "job-1001",
    jobNo: "MW-2026-1001",
    vehicle: "Hyundai Creta",
    registration: "TN 09 AB 1234",
    technician: "Karthik R",
    bay: "Body Shop Bay 2",
    createdAt: "2026-10-21 11:30",
    expectedDelivery: "2026-10-22 14:00",
    status: "DISPATCHED",
    items: [
      { id: "item-1", partName: "Front Bumper Assembly (OEM)", oemNumber: "86511-M6000", quantity: 1, unitPrice: 12500, totalPrice: 12500 },
      { id: "item-2", partName: "Headlamp Bracket Right", oemNumber: "92102-M6000", quantity: 1, unitPrice: 2400, totalPrice: 2400 },
      { id: "item-3", partName: "Fasteners & Retainer Clips Pack", oemNumber: "86595-2T000", quantity: 1, unitPrice: 700, totalPrice: 700 },
    ],
    subtotal: 15600,
    gstAmount: 2808,
    totalAmount: 18408,
    invoiceNumber: "INV-CAP-2026-441",
    deliveryNotes: "Dispatched via Express Courier. Courier Track: EXP-99882.",
    timeline: [
      { at: "21 Oct, 11:30", status: "PO Issued", note: "Generated from Approved Job Card MW-2026-1001" },
      { at: "21 Oct, 13:00", status: "Accepted by Vendor", note: "Parts verified in stock at Guindy warehouse" },
      { at: "22 Oct, 08:30", status: "Dispatched", note: "Handed over to delivery agent for Workshop Bay 2" }
    ]
  },
  {
    id: "po-102",
    poNumber: "PO-2026-0082",
    vendorName: "Chennai Auto Spares & Logistics",
    vendorGst: "33AAACH1234F1Z8",
    jobCardId: "job-1002",
    jobNo: "MW-2026-1002",
    vehicle: "Maruti Baleno",
    registration: "TN 10 CD 5678",
    technician: "Suresh M",
    bay: "Quick Service Bay 1",
    createdAt: "2026-10-22 09:45",
    expectedDelivery: "2026-10-22 17:00",
    status: "CONFIRMED",
    items: [
      { id: "item-4", partName: "Synthetic Engine Oil 5W30 (3.5L)", oemNumber: "OIL-5W30-SYN", quantity: 1, unitPrice: 2800, totalPrice: 2800 },
      { id: "item-5", partName: "OEM Oil Filter", oemNumber: "16510-M68K00", quantity: 1, unitPrice: 380, totalPrice: 380 },
      { id: "item-6", partName: "Front Brake Pads Set", oemNumber: "55810-M68K00", quantity: 1, unitPrice: 2200, totalPrice: 2200 },
    ],
    subtotal: 5380,
    gstAmount: 968,
    totalAmount: 6348,
    deliveryNotes: "Awaiting final dispatch scan at depot.",
    timeline: [
      { at: "22 Oct, 09:45", status: "PO Issued", note: "Generated from Estimate MW-2026-1002" },
      { at: "22 Oct, 10:15", status: "Confirmed", note: "Vendor confirmed 100% item availability" }
    ]
  },
  {
    id: "po-103",
    poNumber: "PO-2026-0083",
    vendorName: "Bosch Genuine Parts India",
    vendorGst: "33AABCB5544J1Z2",
    jobCardId: "job-1003",
    jobNo: "MW-2026-1003",
    vehicle: "Honda City",
    registration: "TN 07 EF 9012",
    technician: "Suresh M",
    bay: "Mechanical Bay 4",
    createdAt: "2026-10-20 14:00",
    expectedDelivery: "2026-10-21 12:00",
    status: "DELIVERED_TO_BAY",
    items: [
      { id: "item-7", partName: "Hydraulic Engine Mount", oemNumber: "50820-T9A-T01", quantity: 1, unitPrice: 8500, totalPrice: 8500 },
      { id: "item-8", partName: "High-Tensile Mounting Bolts", oemNumber: "90161-SDA-A00", quantity: 2, unitPrice: 350, totalPrice: 700 },
    ],
    subtotal: 9200,
    gstAmount: 1656,
    totalAmount: 10856,
    invoiceNumber: "BOSCH-TN-9812",
    deliveryNotes: "Signed off by Technician Suresh M at Bay 4.",
    timeline: [
      { at: "20 Oct, 14:00", status: "PO Issued", note: "Urgent procurement" },
      { at: "20 Oct, 16:30", status: "Dispatched", note: "Bosch Priority Courier" },
      { at: "21 Oct, 11:45", status: "Delivered to Bay", note: "Received and fitted by workshop team" }
    ]
  }
];

const PO_STORE_KEY = "motor-world-purchase-orders";

export function readPurchaseOrders(): PurchaseOrder[] {
  if (typeof window === "undefined") return SEED_POS;
  try {
    const raw = window.localStorage.getItem(PO_STORE_KEY);
    if (!raw) {
      window.localStorage.setItem(PO_STORE_KEY, JSON.stringify(SEED_POS));
      return SEED_POS;
    }
    return JSON.parse(raw) as PurchaseOrder[];
  } catch {
    return SEED_POS;
  }
}

export function writePurchaseOrders(orders: PurchaseOrder[]): void {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(PO_STORE_KEY, JSON.stringify(orders));
  }
}

export function updatePOStatus(
  poId: string,
  newStatus: POStatus,
  note: string
): PurchaseOrder[] {
  const current = readPurchaseOrders();
  const updated = current.map(po => {
    if (po.id === poId) {
      return {
        ...po,
        status: newStatus,
        deliveryNotes: note,
        timeline: [
          {
            at: new Date().toLocaleString("en-IN", {
              day: "2-digit",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            }),
            status: newStatus.replace(/_/g, " "),
            note,
          },
          ...po.timeline,
        ],
      };
    }
    return po;
  });
  writePurchaseOrders(updated);
  return updated;
}
