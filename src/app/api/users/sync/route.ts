import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/server/db/client";
import { ensureUserFromClerk } from "@/server/users/ensure-user";

export async function POST() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { ok: false, reason: "no_database" },
      { status: 503 },
    );
  }

  const result = await ensureUserFromClerk();
  if (!result.ok) {
    return NextResponse.json({ ok: false, reason: result.reason }, { status: 400 });
  }

  return NextResponse.json({
    ok: true,
    userId: result.userId,
    created: result.created,
  });
}