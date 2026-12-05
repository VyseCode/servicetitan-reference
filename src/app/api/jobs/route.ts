import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { apiError } from "@/lib/http";
import { jobCreateSchema } from "@/lib/schemas";
import { createJob, listJobs } from "@/lib/services";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const search = request.nextUrl.searchParams.get("q") ?? "";
    const status = request.nextUrl.searchParams.get("status") ?? "";
    return NextResponse.json(await listJobs(search, status));
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const input = jobCreateSchema.parse(await request.json());
    return NextResponse.json(await createJob(input), { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
