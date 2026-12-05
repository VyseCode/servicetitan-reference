import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function apiError(error: unknown) {
  if (error instanceof ZodError) {
    return NextResponse.json(
      { error: "Please check the submitted fields.", issues: error.issues },
      { status: 400 },
    );
  }
  const message = error instanceof Error ? error.message : "Request could not be completed.";
  const status = /not found/i.test(message)
    ? 404
    : /cannot |negative|already/i.test(message)
      ? 409
      : 400;
  return NextResponse.json({ error: message }, { status });
}
