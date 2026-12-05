import mongoose, { Schema } from "mongoose";

const agreementSchema = new Schema(
  {
    agreementNumber: { type: String, required: true, unique: true, index: true },
    customerCode: { type: String, required: true, index: true },
    customerName: { type: String, required: true },
    propertyLabel: { type: String, required: true },
    plan: { type: String, required: true },
    status: { type: String, enum: ["Active", "Renewal due", "Expired"], required: true },
    startDate: { type: Date, required: true },
    renewalDate: { type: Date, required: true },
    annualValue: { type: Number, min: 0, required: true },
    visitsPerYear: { type: Number, min: 1, required: true },
    visitsCompleted: { type: Number, min: 0, required: true },
    benefits: { type: [String], default: [] },
  },
  { timestamps: true },
);

export const Agreement =
  mongoose.models.Agreement || mongoose.model("Agreement", agreementSchema);
