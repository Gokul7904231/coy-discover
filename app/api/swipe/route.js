import { NextResponse } from "next/server";
import { mutate } from "@/lib/db.mjs";
import { applySwipe } from "@/lib/logic.mjs";

export const dynamic = "force-dynamic";

const STATUS = { INVALID_DECISION: 400, UNKNOWN_PROFILE: 404, ALREADY_SWIPED: 409 };

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const profileId = body?.profileId;
  const decision = body?.decision;

  if (typeof profileId !== "string" || profileId.trim() === "") {
    return NextResponse.json({ error: "INVALID_PROFILE_ID" }, { status: 400 });
  }
  if (decision !== "like" && decision !== "pass") {
    return NextResponse.json({ error: "INVALID_DECISION" }, { status: 400 });
  }

  const result = await mutate((db) => applySwipe(db, profileId, decision));

  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: STATUS[result.error] ?? 400 });
  }

  return NextResponse.json({ ok: true, matched: result.matched, match: result.match });
}
