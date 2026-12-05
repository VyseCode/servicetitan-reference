import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { apiError } from "@/lib/http";
import { inventoryAdjustmentSchema } from "@/lib/schemas";
import { adjustInventory } from "@/lib/services";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ sku: string }> },
) {
  try {
    await connectToDatabase();
    const { sku } = await context.params;
    const input = inventoryAdjustmentSchema.parse(await request.json());
    return NextResponse.json(await adjustInventory(sku, input.delta, input.reason));
  } catch (error) {
    return apiError(error);
  }
}
