"use server";

import { and, eq, inArray, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb, isDatabaseConfigured } from "@/server/db/client";
import {
  departments,
  shiftTypeDepartments,
  shiftTypes,
} from "@/server/db/schema";
import { canConfigureOrgScheduling } from "@/server/auth/scheduling-access";
import {
  requireOrgWorkspaceContext,
  type OrgWorkspaceContext,
} from "@/server/org/context";
import { shiftTypeInputSchema } from "@/server/scheduling/validators";

function assertOrgSchedulingAdmin(
  ctx: OrgWorkspaceContext | null,
): OrgWorkspaceContext {
  if (!ctx || !canConfigureOrgScheduling(ctx.membership.role)) {
    throw new Error("Forbidden");
  }
  return ctx;
}

export async function listShiftTypes(slug: string) {
  if (!isDatabaseConfigured()) {
    return { shiftTypes: [] as const, demo: true as const };
  }
  const ctx = await requireOrgWorkspaceContext(slug);
  if (!ctx) {
    return { shiftTypes: [] as const, demo: true as const };
  }

  const db = getDb();
  const rows = await db
    .select()
    .from(shiftTypes)
    .where(
      and(
        eq(shiftTypes.organizationId, ctx.organization.id),
        isNull(shiftTypes.deletedAt),
      ),
    );

  const shiftIds = rows.map((r) => r.id);
  if (shiftIds.length === 0) {
    return { demo: false as const, shiftTypes: [] };
  }

  const deptRows = await db
    .select()
    .from(shiftTypeDepartments)
    .where(inArray(shiftTypeDepartments.shiftTypeId, shiftIds));
  const deptByShift = new Map<string, string[]>();
  for (const link of deptRows) {
    const list = deptByShift.get(link.shiftTypeId) ?? [];
    list.push(link.departmentId);
    deptByShift.set(link.shiftTypeId, list);
  }

  return {
    demo: false as const,
    shiftTypes: rows.map((st) => ({
      ...st,
      departmentIds: deptByShift.get(st.id) ?? [],
    })),
  };
}

export async function listDepartmentsForOrg(slug: string) {
  if (!isDatabaseConfigured()) {
    return { departments: [] as const, demo: true as const };
  }
  const ctx = await requireOrgWorkspaceContext(slug);
  if (!ctx) {
    return { departments: [] as const, demo: true as const };
  }

  const db = getDb();
  const rows = await db
    .select({ id: departments.id, name: departments.name, code: departments.code })
    .from(departments)
    .where(
      and(
        eq(departments.organizationId, ctx.organization.id),
        isNull(departments.deletedAt),
      ),
    );

  return { departments: rows, demo: false as const };
}

export async function upsertShiftTypeAction(formData: FormData): Promise<void> {
  const rawDeptIds = formData.getAll("departmentIds").map(String);
  const parsed = shiftTypeInputSchema.safeParse({
    slug: formData.get("slug"),
    code: formData.get("code"),
    name: formData.get("name"),
    color: formData.get("color"),
    startTime: formData.get("startTime"),
    endTime: formData.get("endTime"),
    paidMinutes: formData.get("paidMinutes"),
    breakMinutes: formData.get("breakMinutes"),
    isOvernight: formData.get("isOvernight") === "on",
    departmentIds: rawDeptIds.filter(Boolean),
  });
  if (!parsed.success || !isDatabaseConfigured()) {
    return;
  }

  const ctx = assertOrgSchedulingAdmin(
    await requireOrgWorkspaceContext(parsed.data.slug),
  );
  const db = getDb();
  const d = parsed.data;

  const [existing] = await db
    .select()
    .from(shiftTypes)
    .where(
      and(
        eq(shiftTypes.organizationId, ctx.organization.id),
        eq(shiftTypes.code, d.code),
        isNull(shiftTypes.deletedAt),
      ),
    )
    .limit(1);

  let shiftTypeId = existing?.id;
  if (existing) {
    await db
      .update(shiftTypes)
      .set({
        name: d.name,
        color: d.color,
        startTime: d.startTime,
        endTime: d.endTime,
        paidMinutes: d.paidMinutes,
        breakMinutes: d.breakMinutes,
        isOvernight: d.isOvernight,
        updatedAt: new Date(),
      })
      .where(eq(shiftTypes.id, existing.id));
  } else {
    const [inserted] = await db
      .insert(shiftTypes)
      .values({
        organizationId: ctx.organization.id,
        code: d.code,
        name: d.name,
        color: d.color,
        startTime: d.startTime,
        endTime: d.endTime,
        paidMinutes: d.paidMinutes,
        breakMinutes: d.breakMinutes,
        isOvernight: d.isOvernight,
      })
      .returning();
    shiftTypeId = inserted.id;
  }

  if (!shiftTypeId) {
    return;
  }

  await db
    .delete(shiftTypeDepartments)
    .where(eq(shiftTypeDepartments.shiftTypeId, shiftTypeId));

  if (d.departmentIds.length > 0) {
    await db.insert(shiftTypeDepartments).values(
      d.departmentIds.map((departmentId) => ({
        shiftTypeId,
        departmentId,
      })),
    );
  }

  revalidatePath(`/org/${d.slug}/settings/shifts`);
}

export async function deleteShiftTypeAction(formData: FormData): Promise<void> {
  const slug = String(formData.get("slug") ?? "");
  const id = String(formData.get("id") ?? "");
  if (!slug || !id || !isDatabaseConfigured()) {
    return;
  }

  const ctx = assertOrgSchedulingAdmin(await requireOrgWorkspaceContext(slug));
  const db = getDb();
  await db
    .update(shiftTypes)
    .set({ deletedAt: new Date(), updatedAt: new Date() })
    .where(
      and(
        eq(shiftTypes.id, id),
        eq(shiftTypes.organizationId, ctx.organization.id),
      ),
    );
  revalidatePath(`/org/${slug}/settings/shifts`);
}