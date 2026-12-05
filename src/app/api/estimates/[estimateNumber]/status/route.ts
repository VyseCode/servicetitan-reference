import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { apiError } from "@/lib/http";
import { estimateStatusSchema } from "@/lib/schemas";
import { updateEstimateStatus } from "@/lib/services";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ estimateNumber: string }> },
) {
  try {
    await connectToDatabase();
    const { estimateNumber } = await context.params;
    const input = estimateStatusSchema.parse(await request.json());
    return NextResponse.json(
      await updateEstimateStatus(estimateNumber, input.status),
    );
  } catch (error) {
    return apiError(error);
  }
}
