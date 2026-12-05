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
  if (/not found/i.test(message)) {
    return NextResponse.json({ error: message }, { status: 404 });
  }
  if (/cannot |negative|already/i.test(message)) {
    return NextResponse.json({ error: message }, { status: 409 });
  }
  if (error instanceof Error && /customer does not have a service property/i.test(message)) {
    return NextResponse.json({ error: message }, { status: 422 });
  }
  return NextResponse.json({ error: "Request could not be completed." }, { status: 500 });
}
