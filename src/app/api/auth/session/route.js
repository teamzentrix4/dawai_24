import { NextResponse } from "next/server";
import { getPublicSession } from "@/lib/auth";

export async function GET() {
  return NextResponse.json(await getPublicSession(), {
    headers: { "Cache-Control": "private, no-store" },
  });
}
