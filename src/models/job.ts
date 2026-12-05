import mongoose, { Schema } from "mongoose";

const jobSchema = new Schema(
  {
    jobNumber: { type: String, required: true, unique: true, index: true },
    customerCode: { type: String, required: true, index: true },
    customerName: { type: String, required: true },
    propertyLabel: { type: String, required: true },
    address: { type: String, required: true },
    serviceType: { type: String, required: true },
    summary: { type: String, required: true },
    status: {
      type: String,
      enum: ["scheduled", "dispatched", "in-progress", "completed", "on-hold", "cancelled"],
      required: true,
      index: true,
    },
    priority: { type: String, enum: ["Low", "Normal", "High", "Urgent"], required: true },
    technicianCode: { type: String, default: "" },
    technicianName: { type: String, default: "" },
    technicianInitials: { type: String, default: "" },
    technicianColor: { type: String, default: "#8291a3" },
    scheduledAt: { type: Date, required: true, index: true },
    durationMinutes: { type: Number, min: 15, required: true },
    window: { type: String, required: true },
    amount: { type: Number, min: 0, required: true },
    source: { type: String, default: "Service call" },
    note: { type: String, default: "" },
  },
  { timestamps: true },
);

export const Job = mongoose.models.Job || mongoose.model("Job", jobSchema);
