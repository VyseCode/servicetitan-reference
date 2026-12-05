import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { apiError } from "@/lib/http";
import { listTechnicians } from "@/lib/services";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectToDatabase();
    return NextResponse.json(await listTechnicians());
  } catch (error) {
    return apiError(error);
  }
}
