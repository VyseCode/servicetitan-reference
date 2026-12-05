import { randomUUID } from "node:crypto";
import { Activity } from "@/models/activity";
import { Agreement } from "@/models/agreement";
import { Customer } from "@/models/customer";
import { Estimate } from "@/models/estimate";
import { InventoryItem } from "@/models/inventory-item";
import { Invoice } from "@/models/invoice";
import { Job } from "@/models/job";
import { Technician } from "@/models/technician";
import type { JobStatus } from "@/lib/types";

const plain = <T>(value: T) => JSON.parse(JSON.stringify(value)) as T;
const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export async function getOverview() {
  const [jobs, technicians, activities, openEstimates, activeAgreements, inventoryAlerts] =
    await Promise.all([
      Job.find().sort({ scheduledAt: 1 }).lean(),
      Technician.find().sort({ name: 1 }).lean(),
      Activity.find().sort({ occurredAt: -1 }).limit(8).lean(),
      Estimate.countDocuments({ status: { $in: ["Draft", "Sent"] } }),
      Agreement.countDocuments({ status: { $in: ["Active", "Renewal due"] } }),
      InventoryItem.countDocuments({ $expr: { $lte: ["$onHand", "$reorderPoint"] } }),
    ]);

  const dayJobs = jobs.filter((job) => job.scheduledAt.toISOString().startsWith("2026-12-05"));
  const completed = dayJobs.filter((job) => job.status === "completed");
  return {
    jobs: plain(dayJobs),
    technicians: plain(technicians),
    activities: plain(activities),
    metrics: {
      jobsToday: dayJobs.filter((job) => job.status !== "cancelled").length,
      inProgress: dayJobs.filter((job) => job.status === "in-progress").length,
      completed: completed.length,
      revenueBooked: dayJobs.reduce((total, job) => total + job.amount, 0),
      openEstimates,
      activeAgreements,
      inventoryAlerts,
    },
  };
}

export async function listJobs(search = "", status = "") {
  const query: Record<string, unknown> = {};
  if (status && status !== "all") query.status = status;
  if (search.trim()) {
    const match = new RegExp(escapeRegex(search.trim()), "i");
    query.$or = [
      { jobNumber: match },
      { customerName: match },
      { serviceType: match },
      { address: match },
      { technicianName: match },
    ];
  }
  return plain(await Job.find(query).sort({ scheduledAt: 1 }).lean());
}

export async function listTechnicians() {
  return plain(await Technician.find().sort({ name: 1 }).lean());
}

export async function listCustomers(search = "") {
  const query = search.trim()
    ? {
        $or: [
          { customerCode: new RegExp(escapeRegex(search.trim()), "i") },
          { name: new RegExp(escapeRegex(search.trim()), "i") },
          { email: new RegExp(escapeRegex(search.trim()), "i") },
          { "properties.street": new RegExp(escapeRegex(search.trim()), "i") },
        ],
      }
    : {};
  return plain(await Customer.find(query).sort({ name: 1 }).lean());
}

export async function listEstimates() {
  return plain(await Estimate.find().sort({ updatedAt: -1 }).lean());
}

export async function listInvoices() {
  return plain(await Invoice.find().sort({ issuedAt: -1 }).lean());
}

export async function listAgreements() {
  return plain(await Agreement.find().sort({ renewalDate: 1 }).lean());
}

export async function listInventory() {
  return plain(await InventoryItem.find().sort({ category: 1, name: 1 }).lean());
}

export async function listActivities() {
  return plain(await Activity.find().sort({ occurredAt: -1 }).limit(30).lean());
}

export async function createJob(input: {
  customerCode: string;
  serviceType: string;
  summary: string;
  scheduledAt: string;
  technicianCode?: string;
  priority: "Low" | "Normal" | "High" | "Urgent";
}) {
  const [customer, technician, latest] = await Promise.all([
    Customer.findOne({ customerCode: input.customerCode }).lean(),
    input.technicianCode
      ? Technician.findOne({ technicianCode: input.technicianCode }).lean()
      : Promise.resolve(null),
    Job.findOne().sort({ jobNumber: -1 }).select("jobNumber").lean(),
  ]);
  if (!customer) throw new Error("Customer not found.");
  if (input.technicianCode && !technician) throw new Error("Technician not found.");

  const lastNumber = Number(latest?.jobNumber.match(/\d+$/)?.[0] ?? "10493");
  const jobNumber = `ST-${String(lastNumber + 1).padStart(5, "0")}`;
  const properties = customer.properties as Array<{
    label: string;
    street: string;
    city: string;
    isPrimary: boolean;
  }>;
  const property = properties.find((row) => row.isPrimary) ?? properties[0];
  if (!property) throw new Error("Customer does not have a service property.");

  const created = await Job.create({
    jobNumber,
    customerCode: customer.customerCode,
    customerName: customer.name,
    propertyLabel: property.label,
    address: `${property.street}, ${property.city}`,
    serviceType: input.serviceType,
    summary: input.summary,
    status: "scheduled",
    priority: input.priority,
    technicianCode: technician?.technicianCode ?? "",
    technicianName: technician?.name ?? "",
    technicianInitials: technician?.initials ?? "",
    technicianColor: technician?.color ?? "#8291a3",
    scheduledAt: new Date(input.scheduledAt),
    durationMinutes: 60,
    window: "1-hour appointment",
    amount: 0,
    source: "New service call",
    note: "Created in the local demo.",
  });
  await Activity.create({
    eventKey: randomUUID(),
    kind: "job",
    title: "Job created",
    detail: `${jobNumber} scheduled for ${customer.name}.`,
    actor: "Demo administrator",
    relatedNumber: jobNumber,
    occurredAt: new Date(),
  });
  return plain(created.toObject());
}

const statusTransitions: Record<JobStatus, JobStatus[]> = {
  scheduled: ["dispatched", "cancelled", "on-hold"],
  dispatched: ["in-progress", "cancelled", "on-hold", "scheduled"],
  "in-progress": ["completed", "on-hold"],
  completed: [],
  "on-hold": ["scheduled", "dispatched", "cancelled"],
  cancelled: ["scheduled"],
};

export async function updateJobStatus(jobNumber: string, status: JobStatus, note = "") {
  const current = await Job.findOne({ jobNumber });
  if (!current) throw new Error("Job not found.");
  if (!statusTransitions[current.status as JobStatus].includes(status)) {
    throw new Error(`Cannot move a ${current.status} job to ${status}.`);
  }
  current.status = status;
  if (note) current.note = note;
  await current.save();
  await Activity.create({
    eventKey: randomUUID(),
    kind: "job",
    title: `Job ${status.replace("-", " ")}`,
    detail: `${jobNumber} · ${current.customerName}${note ? ` — ${note}` : ""}`,
    actor: "Demo administrator",
    relatedNumber: jobNumber,
    occurredAt: new Date(),
  });
  return plain(current.toObject());
}

export async function dispatchJob(
  jobNumber: string,
  technicianCode: string,
  scheduledAt: string,
) {
  const [job, technician] = await Promise.all([
    Job.findOne({ jobNumber }),
    Technician.findOne({ technicianCode }),
  ]);
  if (!job) throw new Error("Job not found.");
  if (!technician) throw new Error("Technician not found.");
  if (["completed", "cancelled"].includes(job.status)) {
    throw new Error("Completed or cancelled jobs cannot be dispatched.");
  }
  job.technicianCode = technician.technicianCode;
  job.technicianName = technician.name;
  job.technicianInitials = technician.initials;
  job.technicianColor = technician.color;
  job.scheduledAt = new Date(scheduledAt);
  job.status = "dispatched";
  await job.save();
  await Activity.create({
    eventKey: randomUUID(),
    kind: "job",
    title: "Dispatch updated",
    detail: `${technician.name} assigned to ${job.customerName} · ${jobNumber}.`,
    actor: "Dispatch",
    relatedNumber: jobNumber,
    occurredAt: new Date(),
  });
  return plain(job.toObject());
}

export async function updateEstimateStatus(
  estimateNumber: string,
  status: "Sent" | "Approved" | "Declined",
) {
  const estimate = await Estimate.findOne({ estimateNumber });
  if (!estimate) throw new Error("Estimate not found.");
  const transitions: Record<string, string[]> = {
    Draft: ["Sent"],
    Sent: ["Approved", "Declined"],
    Approved: [],
    Declined: [],
    Expired: [],
  };
  if (!transitions[estimate.status]?.includes(status)) {
    throw new Error(`Cannot change a ${estimate.status} estimate to ${status}.`);
  }
  estimate.status = status;
  await estimate.save();
  await Activity.create({
    eventKey: randomUUID(),
    kind: "estimate",
    title: `Estimate ${status.toLowerCase()}`,
    detail: `${estimate.estimateNumber} · ${estimate.customerName} · $${estimate.amount.toLocaleString("en-US")}.`,
    actor: "Demo administrator",
    relatedNumber: estimate.estimateNumber,
    occurredAt: new Date(),
  });
  return plain(estimate.toObject());
}

export async function adjustInventory(
  sku: string,
  delta: number,
  reason: string,
) {
  const item = await InventoryItem.findOneAndUpdate(
    { sku, ...(delta < 0 ? { onHand: { $gte: Math.abs(delta) } } : {}) },
    { $inc: { onHand: delta } },
    { new: true, runValidators: true },
  );
  if (!item) throw new Error("Item not found or adjustment would make stock negative.");
  await Activity.create({
    eventKey: randomUUID(),
    kind: "inventory",
    title: "Inventory adjusted",
    detail: `${sku} ${delta > 0 ? "+" : ""}${delta} · ${reason}`,
    actor: "Demo administrator",
    relatedNumber: sku,
    occurredAt: new Date(),
  });
  return plain(item.toObject());
}

export async function renewAgreement(agreementNumber: string) {
  const agreement = await Agreement.findOne({ agreementNumber });
  if (!agreement) throw new Error("Agreement not found.");
  if (!["Renewal due", "Expired"].includes(agreement.status)) {
    throw new Error("Only an expired or renewal-due agreement can be renewed.");
  }
  const renewalStart = new Date();
  const renewalEnd = new Date(renewalStart);
  renewalEnd.setFullYear(renewalEnd.getFullYear() + 1);
  agreement.status = "Active";
  agreement.startDate = renewalStart;
  agreement.renewalDate = renewalEnd;
  agreement.visitsCompleted = 0;
  await agreement.save();
  await Activity.create({
    eventKey: randomUUID(),
    kind: "agreement",
    title: "Agreement renewal simulated",
    detail: `${agreement.agreementNumber} · ${agreement.customerName} renewed for one year.`,
    actor: "Demo administrator",
    relatedNumber: agreement.agreementNumber,
    occurredAt: renewalStart,
  });
  return plain(agreement.toObject());
}
