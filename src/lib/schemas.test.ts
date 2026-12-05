import assert from "node:assert/strict";
import test from "node:test";
import {
  dispatchUpdateSchema,
  estimateStatusSchema,
  inventoryAdjustmentSchema,
  jobCreateSchema,
  jobStatusUpdateSchema,
} from "./schemas";

test("job status validation accepts modeled transitions as status values", () => {
  assert.equal(jobStatusUpdateSchema.safeParse({ status: "in-progress" }).success, true);
  assert.equal(jobStatusUpdateSchema.safeParse({ status: "teleported" }).success, false);
  assert.equal(
    jobStatusUpdateSchema.safeParse({ status: "completed", note: "Verified" }).success,
    true,
  );
});

test("job creation requires a customer, service summary, and ISO appointment", () => {
  const parsed = jobCreateSchema.safeParse({
    customerCode: "CUS-2401",
    serviceType: "HVAC repair",
    summary: "Inspect heat pump noise",
    scheduledAt: "2026-12-05T05:30:00.000Z",
  });
  assert.equal(parsed.success, true);
  if (parsed.success) {
    assert.equal(parsed.data.priority, "Normal");
    assert.equal(parsed.data.technicianCode, "");
  }
  assert.equal(jobCreateSchema.safeParse({ customerCode: "CUS-2401" }).success, false);
});

test("dispatch assignments reject malformed timestamps and empty technician IDs", () => {
  assert.equal(
    dispatchUpdateSchema.safeParse({
      technicianCode: "TECH-101",
      scheduledAt: "2026-12-05T05:30:00.000Z",
    }).success,
    true,
  );
  assert.equal(
    dispatchUpdateSchema.safeParse({ technicianCode: "", scheduledAt: "later" }).success,
    false,
  );
});

test("inventory adjustment bounds input and rejects a zero-count operation", () => {
  assert.equal(inventoryAdjustmentSchema.safeParse({ delta: -2, reason: "Van usage" }).success, true);
  assert.equal(inventoryAdjustmentSchema.safeParse({ delta: 0, reason: "No change" }).success, false);
  assert.equal(inventoryAdjustmentSchema.safeParse({ delta: 501, reason: "Restock" }).success, false);
});

test("estimate status accepts only local workflow states", () => {
  assert.equal(estimateStatusSchema.safeParse({ status: "Approved" }).success, true);
  assert.equal(estimateStatusSchema.safeParse({ status: "Paid" }).success, false);
});
