import mongoose, { Schema } from "mongoose";

const propertySchema = new Schema(
  {
    label: { type: String, required: true },
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    postalCode: { type: String, required: true },
    kind: { type: String, enum: ["Residential", "Commercial"], required: true },
    isPrimary: { type: Boolean, default: false },
  },
  { _id: false },
);

const customerSchema = new Schema(
  {
    customerCode: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    segment: { type: String, enum: ["Residential", "Commercial"], required: true },
    properties: { type: [propertySchema], default: [] },
    balance: { type: Number, default: 0 },
    lifetimeValue: { type: Number, default: 0 },
    notes: { type: String, default: "" },
  },
  { timestamps: true },
);

export const Customer =
  mongoose.models.Customer || mongoose.model("Customer", customerSchema);
