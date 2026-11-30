import { NextResponse } from "next/server";
import { reset } from "@/lib/db.mjs";

export const dynamic = "force-dynamic";

export async function POST() {
  await reset();
  return NextResponse.json({ ok: true });
}
