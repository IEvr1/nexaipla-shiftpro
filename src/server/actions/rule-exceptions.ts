"use server";

import { desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb, isDatabaseConfigured } from "@/server/db/client";
import { ruleExceptions } from "@/server/db/schema";
import { canManageSchedulingExceptions } from "@/server/auth/scheduling-access";
import { requireOrgWorkspaceContext } from "@/server/org/context";
import { ruleExceptionInputSchema } from "@/server/scheduling/validators";

export async function listRuleExceptions(slug: string) {
  if (!isDatabaseConfigured()) {
    return { exceptions: [] as const, demo: true as const };
  }
  const ctx = await requireOrgWorkspaceContext(slug);
  if (!ctx) {
    return { exceptions: [] as const, demo: true as const };
  }

  const db = getDb();
  const rows = await db
    .select()
    .from(ruleExceptions)
    .where(eq(ruleExceptions.organizationId, ctx.organization.id))
    .orderBy(desc(ruleExceptions.startsAt));

  return { exceptions: rows, demo: false as const };
}

export async function createRuleExceptionAction(
  formData: FormData,
): Promise<void> {
  const parsed = ruleExceptionInputSchema.safeParse({
    slug: formData.get("slug"),
    departmentId: formData.get("departmentId") || undefined,
    schedulingRuleId: formData.get("schedulingRuleId") || undefined,
    exceptionType: formData.get("exceptionType"),
    title: formData.get("title"),
    reason: formData.get("reason") || undefined,
    startsAt: formData.get("startsAt"),
    endsAt: formData.get("endsAt"),
  });
  if (!parsed.success || !isDatabaseConfigured()) {
    return;
  }

  const ctx = await requireOrgWorkspaceContext(parsed.data.slug);
  if (!ctx) {
    return;
  }

  const allowed = canManageSchedulingExceptions({
    membershipRole: ctx.membership.role,
    managerAssignments: ctx.managerAssignments,
    departmentId: parsed.data.departmentId ?? null,
    userId: ctx.user.id,
  });
  if (!allowed) {
    return;
  }

  const db = getDb();
  const d = parsed.data;
  await db.insert(ruleExceptions).values({
    organizationId: ctx.organization.id,
    departmentId: d.departmentId,
    schedulingRuleId: d.schedulingRuleId,
    exceptionType: d.exceptionType,
    title: d.title,
    reason: d.reason,
    startsAt: new Date(d.startsAt),
    endsAt: new Date(d.endsAt),
    approvedByUserId: ctx.user.id,
  });

  revalidatePath(`/org/${d.slug}/exceptions`);
}