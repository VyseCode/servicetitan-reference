import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { apiError } from "@/lib/http";
import { jobStatusUpdateSchema } from "@/lib/schemas";
import { updateJobStatus } from "@/lib/services";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ jobNumber: string }> },
) {
  try {
    await connectToDatabase();
    const { jobNumber } = await context.params;
    const input = jobStatusUpdateSchema.parse(await request.json());
    const updated = await updateJobStatus(jobNumber, input.status, input.note);
    return NextResponse.json(updated);
  } catch (error) {
    return apiError(error);
  }
}
