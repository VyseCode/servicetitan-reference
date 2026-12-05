export type JobStatus =
  | "scheduled"
  | "dispatched"
  | "in-progress"
  | "completed"
  | "on-hold"
  | "cancelled";

export interface CustomerRecord {
  _id: string;
  customerCode: string;
  name: string;
  phone: string;
  email: string;
  segment: "Residential" | "Commercial";
  properties: PropertyRecord[];
  balance: number;
  lifetimeValue: number;
  notes: string;
}

export interface PropertyRecord {
  label: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  kind: "Residential" | "Commercial";
  isPrimary: boolean;
}

export interface TechnicianRecord {
  _id: string;
  technicianCode: string;
  name: string;
  initials: string;
  role: string;
  team: string;
  status: "Available" | "On job" | "Off duty";
  color: string;
  skills: string[];
  phone: string;
  utilization: number;
}

export interface JobRecord {
  _id: string;
  jobNumber: string;
  customerCode: string;
  customerName: string;
  propertyLabel: string;
  address: string;
  serviceType: string;
  summary: string;
  status: JobStatus;
  priority: "Low" | "Normal" | "High" | "Urgent";
  technicianCode: string;
  technicianName: string;
  technicianInitials: string;
  technicianColor: string;
  scheduledAt: string;
  durationMinutes: number;
  window: string;
  amount: number;
  source: string;
  note: string;
}

export interface EstimateRecord {
  _id: string;
  estimateNumber: string;
  customerCode: string;
  customerName: string;
  title: string;
  status: "Draft" | "Sent" | "Approved" | "Declined" | "Expired";
  amount: number;
  validUntil: string;
  jobNumber: string;
  lineItems: { description: string; quantity: number; unitPrice: number }[];
  note: string;
}

export interface InvoiceRecord {
  _id: string;
  invoiceNumber: string;
  jobNumber: string;
  customerCode: string;
  customerName: string;
  amount: number;
  status: "Open" | "Paid" | "Overdue";
  issuedAt: string;
  dueAt: string;
  paymentMethod: string;
  metadata: Record<string, string>;
}

export interface AgreementRecord {
  _id: string;
  agreementNumber: string;
  customerCode: string;
  customerName: string;
  propertyLabel: string;
  plan: string;
  status: "Active" | "Renewal due" | "Expired";
  startDate: string;
  renewalDate: string;
  annualValue: number;
  visitsPerYear: number;
  visitsCompleted: number;
  benefits: string[];
}

export interface InventoryRecord {
  _id: string;
  sku: string;
  name: string;
  category: string;
  onHand: number;
  allocated: number;
  reorderPoint: number;
  unitCost: number;
  location: string;
  supplier: string;
}

export interface ActivityRecord {
  _id: string;
  eventKey: string;
  kind: string;
  title: string;
  detail: string;
  actor: string;
  relatedNumber: string;
  occurredAt: string;
}

export interface OverviewData {
  jobs: JobRecord[];
  technicians: TechnicianRecord[];
  activities: ActivityRecord[];
  metrics: {
    jobsToday: number;
    inProgress: number;
    completed: number;
    revenueBooked: number;
    openEstimates: number;
    activeAgreements: number;
    inventoryAlerts: number;
  };
}
