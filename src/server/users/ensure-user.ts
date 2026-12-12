import { currentUser } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/server/db/client";
import { users } from "@/server/db/schema";

export type EnsureUserResult =
  | { ok: true; userId: string; created: boolean }
  | { ok: false; reason: "no_clerk_user" | "no_database" | "no_email" };

export async function ensureUserFromClerk(): Promise<EnsureUserResult> {
  if (!isDatabaseConfigured()) {
    return { ok: false, reason: "no_database" };
  }

  const clerkUser = await currentUser();
  if (!clerkUser) {
    return { ok: false, reason: "no_clerk_user" };
  }

  const email =
    clerkUser.primaryEmailAddress?.emailAddress ??
    clerkUser.emailAddresses[0]?.emailAddress;
  if (!email) {
    return { ok: false, reason: "no_email" };
  }

  const displayName =
    [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") ||
    clerkUser.username ||
    undefined;

  const db = getDb();
  const [existing] = await db
    .select()
    .from(users)
    .where(eq(users.clerkUserId, clerkUser.id))
    .limit(1);

  if (existing) {
    await db
      .update(users)
      .set({
        email,
        displayName,
      })
      .where(eq(users.id, existing.id));
    return { ok: true, userId: existing.id, created: false };
  }

  const [created] = await db
    .insert(users)
    .values({
      clerkUserId: clerkUser.id,
      email,
      displayName,
    })
    .returning({ id: users.id });

  return { ok: true, userId: created.id, created: true };
}