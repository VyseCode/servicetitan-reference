import { connectToDatabase } from "@/lib/db";
import {
  activities,
  agreements,
  customers,
  estimates,
  inventory,
  invoices,
  jobs,
  technicians,
} from "@/lib/fixtures";
import { Activity } from "@/models/activity";
import { Agreement } from "@/models/agreement";
import { Customer } from "@/models/customer";
import { Estimate } from "@/models/estimate";
import { InventoryItem } from "@/models/inventory-item";
import { Invoice } from "@/models/invoice";
import { Job } from "@/models/job";
import { Technician } from "@/models/technician";

async function seed() {
  await connectToDatabase();

  await Promise.all([
    Customer.bulkWrite(customers.map((row) => ({
      updateOne: { filter: { customerCode: row.customerCode }, update: { $set: row }, upsert: true },
    }))),
    Technician.bulkWrite(technicians.map((row) => ({
      updateOne: { filter: { technicianCode: row.technicianCode }, update: { $set: row }, upsert: true },
    }))),
    Job.bulkWrite(jobs.map((row) => ({
      updateOne: { filter: { jobNumber: row.jobNumber }, update: { $set: row }, upsert: true },
    }))),
    Estimate.bulkWrite(estimates.map((row) => ({
      updateOne: { filter: { estimateNumber: row.estimateNumber }, update: { $set: row }, upsert: true },
    }))),
    Invoice.bulkWrite(invoices.map((row) => ({
      updateOne: { filter: { invoiceNumber: row.invoiceNumber }, update: { $set: row }, upsert: true },
    }))),
    Agreement.bulkWrite(agreements.map((row) => ({
      updateOne: { filter: { agreementNumber: row.agreementNumber }, update: { $set: row }, upsert: true },
    }))),
    InventoryItem.bulkWrite(inventory.map((row) => ({
      updateOne: { filter: { sku: row.sku }, update: { $set: row }, upsert: true },
    }))),
    Activity.bulkWrite(activities.map((row) => ({
      updateOne: { filter: { eventKey: row.eventKey }, update: { $set: row }, upsert: true },
    }))),
  ]);

  const counts = await Promise.all([
    Customer.countDocuments(),
    Technician.countDocuments(),
    Job.countDocuments(),
    Estimate.countDocuments(),
    Invoice.countDocuments(),
    Agreement.countDocuments(),
    InventoryItem.countDocuments(),
    Activity.countDocuments(),
  ]);

  console.log("ServiceTitan Reference seed complete (safe upserts; no collections cleared).");
  console.log(
    JSON.stringify(
      Object.fromEntries(
        ["customers", "technicians", "jobs", "estimates", "invoices", "agreements", "inventory", "activities"].map(
          (name, index) => [name, counts[index]],
        ),
      ),
      null,
      2,
    ),
  );
}

seed()
  .catch((error: unknown) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    const mongoose = await import("mongoose");
    await mongoose.default.disconnect();
  });
