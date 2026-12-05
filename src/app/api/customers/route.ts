import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { apiError } from "@/lib/http";
import { listCustomers } from "@/lib/services";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    return NextResponse.json(
      await listCustomers(request.nextUrl.searchParams.get("q") ?? ""),
    );
  } catch (error) {
    return apiError(error);
  }
}
