import mongoose, { Schema } from "mongoose";

const invoiceSchema = new Schema(
  {
    invoiceNumber: { type: String, required: true, unique: true, index: true },
    jobNumber: { type: String, required: true, index: true },
    customerCode: { type: String, required: true, index: true },
    customerName: { type: String, required: true },
    amount: { type: Number, min: 0, required: true },
    status: { type: String, enum: ["Open", "Paid", "Overdue"], required: true },
    issuedAt: { type: Date, required: true },
    dueAt: { type: Date, required: true },
    paymentMethod: { type: String, default: "Not recorded" },
    metadata: {
      type: Map,
      of: String,
      default: {},
    },
  },
  { timestamps: true },
);

export const Invoice =
  mongoose.models.Invoice || mongoose.model("Invoice", invoiceSchema);
