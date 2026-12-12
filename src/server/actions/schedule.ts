"use server";

import { and, eq } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/server/db/client";
import {
  departments,
  schedules,
  shiftAssignments,
  shiftTypes,
  employees,
} from "@/server/db/schema";
import { canConfigureDeptSchedulingRules } from "@/server/auth/scheduling-access";
import { canManuallyManageSchedule } from "@/server/auth/rbac";
import { requireOrgWorkspaceContext } from "@/server/org/context";
import { eachDateIso } from "@/server/solver/snapshot";

export type ScheduleGridRow = {
  employeeId: string;
  employeeName: string;
  cells: Array<{
    date: string;
    shiftTypeCode: string | null;
    color: string | null;
    startsAt: string | null;
    endsAt: string | null;
  }>;
};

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
      department: null,
    };
  }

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

  let assignmentRows: Array<{
    employeeId: string;
    firstName: string;
    lastName: string;
    startsAt: Date;
    endsAt: Date;
    code: string;
    color: string;
  }> = [];

  if (schedule?.currentVersionId) {
    assignmentRows = await db
      .select({
        employeeId: shiftAssignments.employeeId,
        firstName: employees.firstName,
        lastName: employees.lastName,
        startsAt: shiftAssignments.startsAt,
        endsAt: shiftAssignments.endsAt,
        code: shiftTypes.code,
        color: shiftTypes.color,
      })
      .from(shiftAssignments)
      .innerJoin(employees, eq(shiftAssignments.employeeId, employees.id))
      .innerJoin(shiftTypes, eq(shiftAssignments.shiftTypeId, shiftTypes.id))
      .where(eq(shiftAssignments.scheduleVersionId, schedule.currentVersionId));
  }

  const byEmployee = new Map<string, ScheduleGridRow>();
  for (const a of assignmentRows) {
    const name = `${a.firstName} ${a.lastName}`.trim();
    let row = byEmployee.get(a.employeeId);
    if (!row) {
      row = {
        employeeId: a.employeeId,
        employeeName: name,
        cells: dates.map((date) => ({
          date,
          shiftTypeCode: null,
          color: null,
          startsAt: null,
          endsAt: null,
        })),
      };
      byEmployee.set(a.employeeId, row);
    }
    const dateKey = a.startsAt.toISOString().slice(0, 10);
    const cell = row.cells.find((c) => c.date === dateKey);
    if (cell) {
      cell.shiftTypeCode = a.code;
      cell.color = a.color;
      cell.startsAt = a.startsAt.toISOString();
      cell.endsAt = a.endsAt.toISOString();
    }
  }

  return {
    demo: false as const,
    period,
    dates,
    rows: [...byEmployee.values()],
    canGenerate,
    department: { id: department.id, name: department.name, code: department.code },
  };
}
