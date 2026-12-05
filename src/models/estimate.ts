import mongoose, { Schema } from "mongoose";

const estimateSchema = new Schema(
  {
    estimateNumber: { type: String, required: true, unique: true, index: true },
    customerCode: { type: String, required: true, index: true },
    customerName: { type: String, required: true },
    title: { type: String, required: true },
    status: {
      type: String,
      enum: ["Draft", "Sent", "Approved", "Declined", "Expired"],
      required: true,
    },
    amount: { type: Number, min: 0, required: true },
    validUntil: { type: Date, required: true },
    jobNumber: { type: String, default: "" },
    lineItems: {
      type: [{ description: String, quantity: Number, unitPrice: Number }],
      default: [],
    },
    note: { type: String, default: "" },
  },
  { timestamps: true },
);

export const Estimate =
  mongoose.models.Estimate || mongoose.model("Estimate", estimateSchema);
