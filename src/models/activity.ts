import mongoose, { Schema } from "mongoose";

const activitySchema = new Schema(
  {
    eventKey: { type: String, required: true, unique: true, index: true },
    kind: { type: String, required: true },
    title: { type: String, required: true },
    detail: { type: String, required: true },
    actor: { type: String, required: true },
    relatedNumber: { type: String, default: "" },
    occurredAt: { type: Date, required: true, index: true },
  },
  { timestamps: true },
);

export const Activity =
  mongoose.models.Activity || mongoose.model("Activity", activitySchema);
