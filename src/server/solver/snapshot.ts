import { and, eq, isNull } from "drizzle-orm";
import { getDb } from "@/server/db/client";
import {
  employeeDepartmentAssignments,
  employees,
  schedulingRules,
  shiftTypeDepartments,
  shiftTypes,
  staffingRequirements,
} from "@/server/db/schema";

export type SolverSnapshot = {
  organizationId: string;
  departmentId: string;
  period: { start: string; end: string };
  mode: "automatic" | "semi_automatic" | "manual";
  lockedAssignments: unknown[];
  rules: Array<{
    ruleType: string;
    classification: string;
    parameters: Record<string, unknown>;
  }>;
  employees: Array<{ id: string; displayName: string }>;
  shiftTypes: Array<{
    id: string;
    code: string;
    startTime: string;
    endTime: string;
    isOvernight: boolean;
  }>;
  requirements: Array<{
    shiftTypeId: string;
    dayPattern: string;
    minStaff: number;
  }>;
  timeLimitSeconds: number;
};

function formatTime(t: string): string {
  return t.length >= 5 ? t.slice(0, 5) : t;
}

function eachDateIso(start: string, end: string): string[] {
  const dates: string[] = [];
  const cur = new Date(`${start}T12:00:00.000Z`);
  const last = new Date(`${end}T12:00:00.000Z`);
  while (cur <= last) {
    dates.push(cur.toISOString().slice(0, 10));
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return dates;
}

export { eachDateIso };

export async function buildSolverSnapshot(input: {
  organizationId: string;
  departmentId: string;
  periodStart: string;
  periodEnd: string;
  timeLimitSeconds?: number;
}): Promise<SolverSnapshot> {
  const db = getDb();

  const empRows = await db
    .select({
      id: employees.id,
      firstName: employees.firstName,
      lastName: employees.lastName,
    })
    .from(employees)
    .innerJoin(
      employeeDepartmentAssignments,
      eq(employeeDepartmentAssignments.employeeId, employees.id),
    )
    .where(
      and(
        eq(employees.organizationId, input.organizationId),
        eq(employeeDepartmentAssignments.departmentId, input.departmentId),
        eq(employees.status, "active"),
        isNull(employees.deletedAt),
      ),
    );

  const stRows = await db
    .select({
      id: shiftTypes.id,
      code: shiftTypes.code,
      startTime: shiftTypes.startTime,
      endTime: shiftTypes.endTime,
      isOvernight: shiftTypes.isOvernight,
    })
    .from(shiftTypes)
    .innerJoin(
      shiftTypeDepartments,
      eq(shiftTypeDepartments.shiftTypeId, shiftTypes.id),
    )
    .where(
      and(
        eq(shiftTypes.organizationId, input.organizationId),
        eq(shiftTypeDepartments.departmentId, input.departmentId),
        isNull(shiftTypes.deletedAt),
      ),
    );

  const reqRows = await db
    .select({
      shiftTypeId: staffingRequirements.shiftTypeId,
      dayPattern: staffingRequirements.dayPattern,
      minStaff: staffingRequirements.minStaff,
    })
    .from(staffingRequirements)
    .where(
      and(
        eq(staffingRequirements.organizationId, input.organizationId),
        eq(staffingRequirements.departmentId, input.departmentId),
      ),
    );

  const ruleRows = await db
    .select({
      ruleType: schedulingRules.ruleType,
      classification: schedulingRules.classification,
      parameters: schedulingRules.parameters,
    })
    .from(schedulingRules)
    .where(
      and(
        eq(schedulingRules.organizationId, input.organizationId),
        eq(schedulingRules.isActive, true),
      ),
    );

  return {
    organizationId: input.organizationId,
    departmentId: input.departmentId,
    period: { start: input.periodStart, end: input.periodEnd },
    mode: "automatic",
    lockedAssignments: [],
    rules: ruleRows.map((r) => ({
      ruleType: r.ruleType,
      classification: r.classification,
      parameters: (r.parameters ?? {}) as Record<string, unknown>,
    })),
    employees: empRows.map((e) => ({
      id: e.id,
      displayName: `${e.firstName} ${e.lastName}`.trim(),
    })),
    shiftTypes: stRows.map((st) => ({
      id: st.id,
      code: st.code,
      startTime: formatTime(String(st.startTime)),
      endTime: formatTime(String(st.endTime)),
      isOvernight: st.isOvernight,
    })),
    requirements: reqRows.map((r) => ({
      shiftTypeId: r.shiftTypeId,
      dayPattern: r.dayPattern,
      minStaff: r.minStaff,
    })),
    timeLimitSeconds: input.timeLimitSeconds ?? 120,
  };
}