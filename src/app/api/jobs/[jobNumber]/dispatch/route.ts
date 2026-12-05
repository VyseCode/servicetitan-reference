import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { apiError } from "@/lib/http";
import { dispatchUpdateSchema } from "@/lib/schemas";
import { dispatchJob } from "@/lib/services";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ jobNumber: string }> },
) {
  try {
    await connectToDatabase();
    const { jobNumber } = await context.params;
    const input = dispatchUpdateSchema.parse(await request.json());
    return NextResponse.json(
      await dispatchJob(jobNumber, input.technicianCode, input.scheduledAt),
    );
  } catch (error) {
    return apiError(error);
  }
}
