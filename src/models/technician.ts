import mongoose, { Schema } from "mongoose";

const technicianSchema = new Schema(
  {
    technicianCode: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    initials: { type: String, required: true },
    role: { type: String, required: true },
    team: { type: String, required: true },
    status: { type: String, enum: ["Available", "On job", "Off duty"], required: true },
    color: { type: String, required: true },
    skills: { type: [String], default: [] },
    phone: { type: String, required: true },
    utilization: { type: Number, min: 0, max: 100, default: 0 },
  },
  { timestamps: true },
);

export const Technician =
  mongoose.models.Technician || mongoose.model("Technician", technicianSchema);
