import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { apiError } from "@/lib/http";
import { renewAgreement } from "@/lib/services";

export const dynamic = "force-dynamic";

export async function PATCH(
  _request: Request,
  context: { params: Promise<{ agreementNumber: string }> },
) {
  try {
    await connectToDatabase();
    const { agreementNumber } = await context.params;
    return NextResponse.json(await renewAgreement(agreementNumber));
  } catch (error) {
    return apiError(error);
  }
}
