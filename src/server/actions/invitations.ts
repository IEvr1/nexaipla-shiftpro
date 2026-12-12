"use server";

import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb, isDatabaseConfigured } from "@/server/db/client";
import { employeeInvitations } from "@/server/db/schema";
import {
  requireOrgWorkspaceContext,
  type OrgWorkspaceContext,
} from "@/server/org/context";
import { isOrgAdmin } from "@/server/auth/rbac";
import {
  generateInvitationToken,
  hashInvitationToken,
} from "@/server/invitations/tokens";

const inviteSchema = z.object({
  slug: z.string().min(1),
  email: z.string().email(),
});

function assertOrgAdmin(ctx: OrgWorkspaceContext | null): OrgWorkspaceContext {
  if (!ctx || !isOrgAdmin(ctx.membership.role)) {
    throw new Error("Forbidden");
  }
  return ctx;
}

export async function listEmployeeInvitations(slug: string) {
  if (!isDatabaseConfigured()) {
    return { invitations: [], demo: true };
  }
  const ctx = await requireOrgWorkspaceContext(slug);
  if (!ctx || !isOrgAdmin(ctx.membership.role)) {
    return { invitations: [], demo: false };
  }
  const db = getDb();
  const rows = await db
    .select({
      id: employeeInvitations.id,
      email: employeeInvitations.email,
      expiresAt: employeeInvitations.expiresAt,
      consumedAt: employeeInvitations.consumedAt,
      revokedAt: employeeInvitations.revokedAt,
      createdAt: employeeInvitations.createdAt,
    })
    .from(employeeInvitations)
    .where(
      and(
        eq(employeeInvitations.organizationId, ctx.organization.id),
        isNull(employeeInvitations.revokedAt),
      ),
    );
  return { invitations: rows, demo: false };
}

export async function createEmployeeInvitationAction(formData: FormData) {
  const parsed = inviteSchema.safeParse({
    slug: formData.get("slug"),
    email: formData.get("email"),
  });
  if (!parsed.success) {
    return { error: "Valid email required." };
  }
  if (!isDatabaseConfigured()) {
    return { error: "Database not configured." };
  }

  const ctx = assertOrgAdmin(
    await requireOrgWorkspaceContext(parsed.data.slug),
  );
  const token = generateInvitationToken();
  const tokenHash = hashInvitationToken(token);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  const db = getDb();
  await db.insert(employeeInvitations).values({
    organizationId: ctx.organization.id,
    email: parsed.data.email.toLowerCase(),
    tokenHash,
    expiresAt,
    createdByUserId: ctx.user.id,
  });

  revalidatePath(`/org/${parsed.data.slug}/employees`);

  const base =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ??
    "http://localhost:3000";
  return {
    ok: true as const,
    inviteUrl: `${base}/invite/employee?token=${encodeURIComponent(token)}&org=${encodeURIComponent(parsed.data.slug)}`,
  };
}

export async function revokeEmployeeInvitationAction(
  formData: FormData,
): Promise<void> {
  const slug = String(formData.get("slug") ?? "");
  const id = String(formData.get("id") ?? "");
  if (!slug || !id) {
    return;
  }
  if (!isDatabaseConfigured()) {
    return;
  }
  const ctx = assertOrgAdmin(await requireOrgWorkspaceContext(slug));
  const db = getDb();
  await db
    .update(employeeInvitations)
    .set({ revokedAt: new Date() })
    .where(
      and(
        eq(employeeInvitations.id, id),
        eq(employeeInvitations.organizationId, ctx.organization.id),
      ),
    );
  revalidatePath(`/org/${slug}/employees`);
}