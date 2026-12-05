import mongoose, { Schema } from "mongoose";

const inventoryItemSchema = new Schema(
  {
    sku: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    category: { type: String, required: true },
    onHand: { type: Number, min: 0, required: true },
    allocated: { type: Number, min: 0, default: 0 },
    reorderPoint: { type: Number, min: 0, required: true },
    unitCost: { type: Number, min: 0, required: true },
    location: { type: String, required: true },
    supplier: { type: String, default: "Demo supplier" },
  },
  { timestamps: true },
);

export const InventoryItem =
  mongoose.models.InventoryItem ||
  mongoose.model("InventoryItem", inventoryItemSchema);
