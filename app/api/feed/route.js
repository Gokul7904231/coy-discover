import { NextResponse } from "next/server";
import { read } from "@/lib/db.mjs";
import { buildFeed } from "@/lib/logic.mjs";

export const dynamic = "force-dynamic";

export async function GET() {
  const profiles = await read(buildFeed);
  return NextResponse.json({ profiles, remaining: profiles.length });
}
