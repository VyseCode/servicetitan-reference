import { z } from "zod";

export const jobStatusUpdateSchema = z.object({
  status: z.enum(["scheduled", "dispatched", "in-progress", "completed", "on-hold", "cancelled"]),
  note: z.string().trim().max(180).optional(),
});

export const dispatchUpdateSchema = z.object({
  technicianCode: z.string().trim().min(1).max(24),
  scheduledAt: z.iso.datetime(),
});

export const estimateStatusSchema = z.object({
  status: z.enum(["Sent", "Approved", "Declined"]),
});

export const inventoryAdjustmentSchema = z.object({
  delta: z.number().int().min(-500).max(500).refine((value) => value !== 0),
  reason: z.string().trim().min(3).max(120),
});

export const jobCreateSchema = z.object({
  customerCode: z.string().trim().min(2).max(24),
  serviceType: z.string().trim().min(2).max(70),
  summary: z.string().trim().min(5).max(180),
  scheduledAt: z.iso.datetime(),
  technicianCode: z.string().trim().max(24).optional().default(""),
  priority: z.enum(["Low", "Normal", "High", "Urgent"]).default("Normal"),
});
