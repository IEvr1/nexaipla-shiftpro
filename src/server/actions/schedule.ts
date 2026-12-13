"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb, isDatabaseConfigured } from "@/server/db/client";
import {
  departments,
  scheduleVersions,
  schedules,
  shiftAssignments,
  shiftTypes,
} from "@/server/db/schema";
import { canConfigureDeptSchedulingRules } from "@/server/auth/scheduling-access";
import { canManuallyManageSchedule } from "@/server/auth/rbac";
import { requireOrgWorkspaceContext } from "@/server/org/context";
import {
  listDepartmentEmployees,
  loadDeptShiftTypes,
  publishDepartmentDraft,
  setEmployeeDayAssignment,
  validateDepartmentDraft,
} from "@/server/scheduling/schedule-editor";
import type { ValidationResult } from "@/server/scheduling/validate-schedule";
import { eachDateIso } from "@/server/solver/snapshot";

export type ScheduleGridRow = {
  employeeId: string;
  employeeName: string;
  cells: Array<{
    date: string;
    assignmentId: string | null;
    shiftTypeId: string | null;
    shiftTypeCode: string | null;
    color: string | null;
    startsAt: string | null;
    endsAt: string | null;
  }>;
};

export type ScheduleShiftTypeOption = {
  id: string;
  code: string;
  color: string;
};

const cellUpdateSchema = z.object({
  slug: z.string().min(1),
  departmentId: z.string().uuid(),
  employeeId: z.string().uuid(),
  dateIso: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  shiftTypeId: z.string().uuid().nullable(),
});

function currentMonthRange(): { start: string; end: string } {
  const now = new Date();
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0));
  return {
    start: start.toISOString().slice(0, 10),
    end: end.toISOString().slice(0, 10),
  };
}

export async function getDepartmentScheduleView(
  slug: string,
  departmentId: string,
) {
  const period = currentMonthRange();
  const dates = eachDateIso(period.start, period.end);

  if (!isDatabaseConfigured()) {
    return {
      demo: true as const,
      period,
      dates,
      rows: [] as ScheduleGridRow[],
      canGenerate: false,
      canEdit: false,
      versionState: null as string | null,
      shiftTypes: [] as ScheduleShiftTypeOption[],
      department: null,
    };
  }

  const ctx = await requireOrgWorkspaceContext(slug);
  if (!ctx) {
    return {
      demo: true as const,
      period,
      dates,
      rows: [] as ScheduleGridRow[],
      canGenerate: false,
      canEdit: false,
      versionState: null as string | null,
      shiftTypes: [] as ScheduleShiftTypeOption[],
      department: null,
    };
  }

  const db = getDb();
  const [department] = await db
    .select()
    .from(departments)
    .where(
      and(
        eq(departments.id, departmentId),
        eq(departments.organizationId, ctx.organization.id),
      ),
    )
    .limit(1);

  const canGenerate = canManuallyManageSchedule({
    membershipRole: ctx.membership.role,
    managerAssignments: ctx.managerAssignments,
    departmentId,
    userId: ctx.user.id,
  });

  const canView =
    canGenerate ||
    canConfigureDeptSchedulingRules({
      membershipRole: ctx.membership.role,
      managerAssignments: ctx.managerAssignments,
      departmentId,
      userId: ctx.user.id,
    }) ||
    ctx.membership.role === "employee";

  if (!department || !canView) {
    return {
      demo: false as const,
      period,
      dates,
      rows: [] as ScheduleGridRow[],
      canGenerate: false,
      canEdit: false,
      versionState: null as string | null,
      shiftTypes: [] as ScheduleShiftTypeOption[],
      department: null,
    };
  }

  const shiftTypeOptions = (
    await loadDeptShiftTypes(ctx.organization.id, departmentId)
  ).map((st) => ({ id: st.id, code: st.code, color: st.color }));

  const [schedule] = await db
    .select()
    .from(schedules)
    .where(
      and(
        eq(schedules.departmentId, departmentId),
        eq(schedules.periodStart, period.start),
        eq(schedules.periodEnd, period.end),
      ),
    )
    .limit(1);

  let versionState: string | null = null;
  if (schedule?.currentVersionId) {
    const [version] = await db
      .select({ state: scheduleVersions.state })
      .from(scheduleVersions)
      .where(eq(scheduleVersions.id, schedule.currentVersionId))
      .limit(1);
    versionState = version?.state ?? null;
  }

  const empRows = await listDepartmentEmployees(
    ctx.organization.id,
    departmentId,
  );

  let assignmentRows: Array<{
    id: string;
    employeeId: string;
    shiftTypeId: string;
    startsAt: Date;
    endsAt: Date;
    code: string;
    color: string;
  }> = [];

  if (schedule?.currentVersionId) {
    assignmentRows = await db
      .select({
        id: shiftAssignments.id,
        employeeId: shiftAssignments.employeeId,
        shiftTypeId: shiftAssignments.shiftTypeId,
        startsAt: shiftAssignments.startsAt,
        endsAt: shiftAssignments.endsAt,
        code: shiftTypes.code,
        color: shiftTypes.color,
      })
      .from(shiftAssignments)
      .innerJoin(shiftTypes, eq(shiftAssignments.shiftTypeId, shiftTypes.id))
      .where(eq(shiftAssignments.scheduleVersionId, schedule.currentVersionId));
  }

  const assignmentsByEmployeeDate = new Map<string, (typeof assignmentRows)[0]>();
  for (const a of assignmentRows) {
    const dateKey = a.startsAt.toISOString().slice(0, 10);
    assignmentsByEmployeeDate.set(`${a.employeeId}:${dateKey}`, a);
  }

  const rows: ScheduleGridRow[] = empRows.map((e) => {
    const employeeName = `${e.firstName} ${e.lastName}`.trim();
    return {
      employeeId: e.id,
      employeeName,
      cells: dates.map((date) => {
        const hit = assignmentsByEmployeeDate.get(`${e.id}:${date}`);
        return {
          date,
          assignmentId: hit?.id ?? null,
          shiftTypeId: hit?.shiftTypeId ?? null,
          shiftTypeCode: hit?.code ?? null,
          color: hit?.color ?? null,
          startsAt: hit ? hit.startsAt.toISOString() : null,
          endsAt: hit ? hit.endsAt.toISOString() : null,
        };
      }),
    };
  });

  const canEdit = canGenerate;

  return {
    demo: false as const,
    period,
    dates,
    rows,
    canGenerate,
    canEdit,
    versionState,
    shiftTypes: shiftTypeOptions,
    department: { id: department.id, name: department.name, code: department.code },
  };
}

function schedulePath(slug: string, departmentId: string) {
  return `/org/${slug}/departments/${departmentId}/schedule`;
}

export async function updateScheduleCellAction(
  input: z.infer<typeof cellUpdateSchema>,
): Promise<{ ok: boolean; error?: string }> {
  const parsed = cellUpdateSchema.safeParse(input);
  if (!parsed.success || !isDatabaseConfigured()) {
    return { ok: false, error: "Invalid input" };
  }

  const ctx = await requireOrgWorkspaceContext(parsed.data.slug);
  if (
    !ctx ||
    !canManuallyManageSchedule({
      membershipRole: ctx.membership.role,
      managerAssignments: ctx.managerAssignments,
      departmentId: parsed.data.departmentId,
      userId: ctx.user.id,
    })
  ) {
    return { ok: false, error: "Forbidden" };
  }

  const period = currentMonthRange();

  try {
    await setEmployeeDayAssignment({
      organizationId: ctx.organization.id,
      departmentId: parsed.data.departmentId,
      periodStart: period.start,
      periodEnd: period.end,
      userId: ctx.user.id,
      employeeId: parsed.data.employeeId,
      dateIso: parsed.data.dateIso,
      shiftTypeId: parsed.data.shiftTypeId,
    });
    revalidatePath(schedulePath(parsed.data.slug, parsed.data.departmentId));
    return { ok: true };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Update failed",
    };
  }
}

export async function validateDepartmentScheduleAction(
  slug: string,
  departmentId: string,
): Promise<ValidationResult | { error: string } | null> {
  if (!isDatabaseConfigured()) {
    return { error: "Database not configured" };
  }
  const ctx = await requireOrgWorkspaceContext(slug);
  if (!ctx) {
    return { error: "Forbidden" };
  }

  const period = currentMonthRange();
  return validateDepartmentDraft({
    organizationId: ctx.organization.id,
    departmentId,
    periodStart: period.start,
    periodEnd: period.end,
  });
}

export async function publishDepartmentScheduleAction(
  slug: string,
  departmentId: string,
): Promise<
  | { ok: true }
  | { ok: false; error: string; validation?: ValidationResult | null }
> {
  if (!isDatabaseConfigured()) {
    return { ok: false, error: "Database not configured" };
  }
  const ctx = await requireOrgWorkspaceContext(slug);
  if (
    !ctx ||
    !canManuallyManageSchedule({
      membershipRole: ctx.membership.role,
      managerAssignments: ctx.managerAssignments,
      departmentId,
      userId: ctx.user.id,
    })
  ) {
    return { ok: false, error: "Forbidden" };
  }

  const period = currentMonthRange();
  const result = await publishDepartmentDraft({
    organizationId: ctx.organization.id,
    departmentId,
    periodStart: period.start,
    periodEnd: period.end,
  });

  if (result.ok) {
    revalidatePath(schedulePath(slug, departmentId));
    return { ok: true };
  }

  if (result.reason === "no_draft") {
    return { ok: false, error: "No schedule to publish" };
  }

  return {
    ok: false,
    error: "Validation failed",
    validation: result.validation,
  };
}
