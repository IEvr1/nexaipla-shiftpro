"use server";

import { desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb, isDatabaseConfigured } from "@/server/db/client";
import {
  schedulingRuleVersions,
  schedulingRules,
} from "@/server/db/schema";
import { canConfigureDeptSchedulingRules } from "@/server/auth/scheduling-access";
import {
  requireOrgWorkspaceContext,
  type OrgWorkspaceContext,
} from "@/server/org/context";
import { getCatalogEntry } from "@/server/scheduling/rule-catalog";
import { parseRuleParameters } from "@/server/scheduling/rule-schemas";
import { schedulingRuleInputSchema } from "@/server/scheduling/validators";

function assertCanManageRule(
  ctx: OrgWorkspaceContext,
  scopeType: string,
  scopeIds: string[],
): void {
  if (scopeType === "organization") {
    if (ctx.membership.role !== "org_admin") {
      throw new Error("Forbidden");
    }
    return;
  }
  if (scopeType === "department" && scopeIds[0]) {
    const ok = canConfigureDeptSchedulingRules({
      membershipRole: ctx.membership.role,
      managerAssignments: ctx.managerAssignments,
      departmentId: scopeIds[0],
      userId: ctx.user.id,
    });
    if (!ok) {
      throw new Error("Forbidden");
    }
    return;
  }
  if (ctx.membership.role !== "org_admin") {
    throw new Error("Forbidden");
  }
}

export async function listSchedulingRules(slug: string) {
  if (!isDatabaseConfigured()) {
    return { rules: [] as const, demo: true as const };
  }
  const ctx = await requireOrgWorkspaceContext(slug);
  if (!ctx) {
    return { rules: [] as const, demo: true as const };
  }

  const db = getDb();
  const rows = await db
    .select()
    .from(schedulingRules)
    .where(eq(schedulingRules.organizationId, ctx.organization.id))
    .orderBy(desc(schedulingRules.priority), desc(schedulingRules.createdAt));

  return { rules: rows, demo: false as const };
}

export async function createSchedulingRuleAction(
  formData: FormData,
): Promise<void> {
  const scopeIds = formData.getAll("scopeIds").map(String).filter(Boolean);
  const ruleType = String(formData.get("ruleType") ?? "");
  let parameters: Record<string, unknown> = {};
  if (ruleType === "no_overlap_assignments") {
    parameters = {
      allowTouching: formData.get("allowTouching") === "true",
    };
  } else if (ruleType === "min_rest_between_shifts") {
    parameters = {
      minRestMinutes: Number(formData.get("minRestMinutes") ?? 660),
    };
  } else if (ruleType === "min_staff_per_shift") {
    parameters = {
      minStaff: Number(formData.get("minStaffCount") ?? 2),
    };
  }

  const parsed = schedulingRuleInputSchema.safeParse({
    slug: formData.get("slug"),
    ruleType: formData.get("ruleType"),
    scopeType: formData.get("scopeType"),
    scopeIds,
    classification: formData.get("classification"),
    priority: formData.get("priority"),
    parameters,
    effectiveFrom: formData.get("effectiveFrom") || undefined,
    effectiveTo: formData.get("effectiveTo") || undefined,
  });
  if (!parsed.success || !isDatabaseConfigured()) {
    return;
  }

  const ctx = await requireOrgWorkspaceContext(parsed.data.slug);
  if (!ctx) {
    return;
  }

  const catalog = getCatalogEntry(parsed.data.ruleType);
  if (!catalog?.formImplemented) {
    return;
  }

  try {
    assertCanManageRule(ctx, parsed.data.scopeType, parsed.data.scopeIds);
    parseRuleParameters(parsed.data.ruleType, parsed.data.parameters);
  } catch {
    return;
  }

  const db = getDb();
  const [rule] = await db
    .insert(schedulingRules)
    .values({
      organizationId: ctx.organization.id,
      ruleType: parsed.data.ruleType,
      scopeType: parsed.data.scopeType,
      scopeIds: parsed.data.scopeIds,
      classification: parsed.data.classification,
      priority: parsed.data.priority,
      parameters: parsed.data.parameters,
      effectiveFrom: parsed.data.effectiveFrom ?? null,
      effectiveTo: parsed.data.effectiveTo ?? null,
    })
    .returning();

  await db.insert(schedulingRuleVersions).values({
    schedulingRuleId: rule.id,
    versionNumber: 1,
    parameters: parsed.data.parameters,
    classification: parsed.data.classification,
    createdByUserId: ctx.user.id,
  });

  revalidatePath(`/org/${parsed.data.slug}/rules`);
}