"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb, isDatabaseConfigured } from "@/server/db/client";
import { departments, staffingRequirements, shiftTypes } from "@/server/db/schema";
import { canConfigureOrgScheduling } from "@/server/auth/scheduling-access";
import {
  requireOrgWorkspaceContext,
  type OrgWorkspaceContext,
} from "@/server/org/context";
import { staffingRequirementInputSchema } from "@/server/scheduling/validators";

function assertOrgSchedulingAdmin(
  ctx: OrgWorkspaceContext | null,
): OrgWorkspaceContext {
  if (!ctx || !canConfigureOrgScheduling(ctx.membership.role)) {
    throw new Error("Forbidden");
  }
  return ctx;
}

export async function listStaffingRequirements(slug: string, departmentId: string) {
  if (!isDatabaseConfigured()) {
    return { requirements: [] as const, demo: true as const };
  }
  const ctx = await requireOrgWorkspaceContext(slug);
  if (!ctx) {
    return { requirements: [] as const, demo: true as const };
  }

  const db = getDb();
  const rows = await db
    .select({
      id: staffingRequirements.id,
      dayPattern: staffingRequirements.dayPattern,
      minStaff: staffingRequirements.minStaff,
      maxStaff: staffingRequirements.maxStaff,
      notes: staffingRequirements.notes,
      shiftTypeId: staffingRequirements.shiftTypeId,
      shiftTypeName: shiftTypes.name,
      shiftTypeCode: shiftTypes.code,
    })
    .from(staffingRequirements)
    .innerJoin(shiftTypes, eq(staffingRequirements.shiftTypeId, shiftTypes.id))
    .where(
      and(
        eq(staffingRequirements.organizationId, ctx.organization.id),
        eq(staffingRequirements.departmentId, departmentId),
      ),
    );

  return { requirements: rows, demo: false as const };
}

export async function getDepartmentForStaffing(
  slug: string,
  departmentId: string,
) {
  if (!isDatabaseConfigured()) {
    return { department: null, demo: true as const };
  }
  const ctx = await requireOrgWorkspaceContext(slug);
  if (!ctx) {
    return { department: null, demo: true as const };
  }

  const db = getDb();
  const [row] = await db
    .select()
    .from(departments)
    .where(
      and(
        eq(departments.id, departmentId),
        eq(departments.organizationId, ctx.organization.id),
      ),
    )
    .limit(1);

  return { department: row ?? null, demo: false as const };
}

export async function saveStaffingRequirementAction(
  formData: FormData,
): Promise<void> {
  const parsed = staffingRequirementInputSchema.safeParse({
    slug: formData.get("slug"),
    departmentId: formData.get("departmentId"),
    shiftTypeId: formData.get("shiftTypeId"),
    dayPattern: formData.get("dayPattern"),
    minStaff: formData.get("minStaff"),
    maxStaff: formData.get("maxStaff") || undefined,
    notes: formData.get("notes") || undefined,
  });
  if (!parsed.success || !isDatabaseConfigured()) {
    return;
  }

  const ctx = assertOrgSchedulingAdmin(
    await requireOrgWorkspaceContext(parsed.data.slug),
  );
  const db = getDb();
  const d = parsed.data;

  const [dept] = await db
    .select({ id: departments.id })
    .from(departments)
    .where(
      and(
        eq(departments.id, d.departmentId),
        eq(departments.organizationId, ctx.organization.id),
      ),
    )
    .limit(1);
  if (!dept) {
    return;
  }

  await db
    .insert(staffingRequirements)
    .values({
      organizationId: ctx.organization.id,
      departmentId: d.departmentId,
      shiftTypeId: d.shiftTypeId,
      dayPattern: d.dayPattern,
      minStaff: d.minStaff,
      maxStaff: d.maxStaff,
      notes: d.notes,
    })
    .onConflictDoUpdate({
      target: [
        staffingRequirements.departmentId,
        staffingRequirements.shiftTypeId,
        staffingRequirements.dayPattern,
      ],
      set: {
        minStaff: d.minStaff,
        maxStaff: d.maxStaff,
        notes: d.notes,
        updatedAt: new Date(),
      },
    });

  revalidatePath(`/org/${d.slug}/departments/${d.departmentId}/staffing`);
}