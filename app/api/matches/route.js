import { NextResponse } from "next/server";
import { read } from "@/lib/db.mjs";
import { listMatches } from "@/lib/logic.mjs";

export const dynamic = "force-dynamic";

export async function GET() {
  const matches = await read(listMatches);
  return NextResponse.json({ matches, count: matches.length });
}
