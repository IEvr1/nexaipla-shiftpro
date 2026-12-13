import { and, desc, eq, gte, lt } from "drizzle-orm";
import { getDb } from "@/server/db/client";
import {
  employeeDepartmentAssignments,
  employees,
  scheduleVersions,
  schedules,
  schedulingRules,
  shiftAssignments,
  shiftTypeDepartments,
  shiftTypes,
  staffingRequirements,
} from "@/server/db/schema";
import { eachDateIso } from "@/server/solver/snapshot";
import {
  shiftIntervalForDate,
  staffingDayMatches,
} from "./shift-instances";
import {
  canPublishSchedule,
  validateSchedule,
  type ValidationResult,
} from "./validate-schedule";

export type DeptShiftTypeOption = {
  id: string;
  code: string;
  color: string;
  startTime: string;
  endTime: string;
  isOvernight: boolean;
};

async function loadDeptShiftTypes(
  organizationId: string,
  departmentId: string,
): Promise<DeptShiftTypeOption[]> {
  const db = getDb();
  const rows = await db
    .select({
      id: shiftTypes.id,
      code: shiftTypes.code,
      color: shiftTypes.color,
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
        eq(shiftTypes.organizationId, organizationId),
        eq(shiftTypeDepartments.departmentId, departmentId),
      ),
    );
  return rows.map((r) => ({
    id: r.id,
    code: r.code,
    color: r.color,
    startTime: String(r.startTime),
    endTime: String(r.endTime),
    isOvernight: r.isOvernight,
  }));
}

async function copyAssignmentsToVersion(input: {
  fromVersionId: string;
  toVersionId: string;
  organizationId: string;
  source: "solver" | "manual";
}) {
  const db = getDb();
  const existing = await db
    .select()
    .from(shiftAssignments)
    .where(eq(shiftAssignments.scheduleVersionId, input.fromVersionId));

  if (existing.length === 0) {
    return;
  }

  await db.insert(shiftAssignments).values(
    existing.map((a) => ({
      scheduleVersionId: input.toVersionId,
      organizationId: input.organizationId,
      employeeId: a.employeeId,
      shiftTypeId: a.shiftTypeId,
      departmentId: a.departmentId,
      startsAt: a.startsAt,
      endsAt: a.endsAt,
      source: input.source,
    })),
  );
}

/** Ensures a draft `schedule_versions` row exists and is editable (forks off published). */
export async function ensureEditableDraftVersion(input: {
  organizationId: string;
  departmentId: string;
  periodStart: string;
  periodEnd: string;
  userId: string;
}): Promise<{ scheduleId: string; versionId: string; versionState: "draft" }> {
  const db = getDb();

  let [schedule] = await db
    .select()
    .from(schedules)
    .where(
      and(
        eq(schedules.departmentId, input.departmentId),
        eq(schedules.periodStart, input.periodStart),
        eq(schedules.periodEnd, input.periodEnd),
      ),
    )
    .limit(1);

  if (!schedule) {
    const [created] = await db
      .insert(schedules)
      .values({
        organizationId: input.organizationId,
        departmentId: input.departmentId,
        periodStart: input.periodStart,
        periodEnd: input.periodEnd,
        mode: "semi_automatic",
      })
      .returning();
    schedule = created;

    const [version] = await db
      .insert(scheduleVersions)
      .values({
        scheduleId: schedule.id,
        versionNumber: 1,
        state: "draft",
        createdByUserId: input.userId,
        changeReason: "Manual schedule",
      })
      .returning();

    await db
      .update(schedules)
      .set({ currentVersionId: version.id, updatedAt: new Date() })
      .where(eq(schedules.id, schedule.id));

    return {
      scheduleId: schedule.id,
      versionId: version.id,
      versionState: "draft",
    };
  }

  if (!schedule.currentVersionId) {
    const [version] = await db
      .insert(scheduleVersions)
      .values({
        scheduleId: schedule.id,
        versionNumber: 1,
        state: "draft",
        createdByUserId: input.userId,
        changeReason: "Manual schedule",
      })
      .returning();
    await db
      .update(schedules)
      .set({ currentVersionId: version.id, updatedAt: new Date() })
      .where(eq(schedules.id, schedule.id));
    return {
      scheduleId: schedule.id,
      versionId: version.id,
      versionState: "draft",
    };
  }

  const [current] = await db
    .select()
    .from(scheduleVersions)
    .where(eq(scheduleVersions.id, schedule.currentVersionId))
    .limit(1);

  if (!current) {
    throw new Error("Schedule version missing");
  }

  if (current.state === "draft" || current.state === "generating") {
    return {
      scheduleId: schedule.id,
      versionId: current.id,
      versionState: "draft",
    };
  }

  const [latest] = await db
    .select({ versionNumber: scheduleVersions.versionNumber })
    .from(scheduleVersions)
    .where(eq(scheduleVersions.scheduleId, schedule.id))
    .orderBy(desc(scheduleVersions.versionNumber))
    .limit(1);

  const nextVersion = (latest?.versionNumber ?? 0) + 1;

  const [draft] = await db
    .insert(scheduleVersions)
    .values({
      scheduleId: schedule.id,
      versionNumber: nextVersion,
      state: "draft",
      createdByUserId: input.userId,
      changeReason: "Edits after publish",
    })
    .returning();

  await copyAssignmentsToVersion({
    fromVersionId: current.id,
    toVersionId: draft.id,
    organizationId: input.organizationId,
    source: "manual",
  });

  await db
    .update(schedules)
    .set({ currentVersionId: draft.id, updatedAt: new Date() })
    .where(eq(schedules.id, schedule.id));

  if (current.state === "published") {
    await db
      .update(scheduleVersions)
      .set({ state: "superseded" })
      .where(eq(scheduleVersions.id, current.id));
  }

  return {
    scheduleId: schedule.id,
    versionId: draft.id,
    versionState: "draft",
  };
}

export async function setEmployeeDayAssignment(input: {
  organizationId: string;
  departmentId: string;
  periodStart: string;
  periodEnd: string;
  userId: string;
  employeeId: string;
  dateIso: string;
  shiftTypeId: string | null;
}) {
  const db = getDb();
  const { versionId } = await ensureEditableDraftVersion({
    organizationId: input.organizationId,
    departmentId: input.departmentId,
    periodStart: input.periodStart,
    periodEnd: input.periodEnd,
    userId: input.userId,
  });

  const dayStart = new Date(`${input.dateIso}T00:00:00.000Z`);
  const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);

  await db
    .delete(shiftAssignments)
    .where(
      and(
        eq(shiftAssignments.scheduleVersionId, versionId),
        eq(shiftAssignments.employeeId, input.employeeId),
        gte(shiftAssignments.startsAt, dayStart),
        lt(shiftAssignments.startsAt, dayEnd),
      ),
    );

  if (!input.shiftTypeId) {
    return;
  }

  const shiftTypeMap = await loadDeptShiftTypes(
    input.organizationId,
    input.departmentId,
  );
  const st = shiftTypeMap.find((s) => s.id === input.shiftTypeId);
  if (!st) {
    throw new Error("Invalid shift type");
  }

  const { startsAt, endsAt } = shiftIntervalForDate({
    dateIso: input.dateIso,
    startTime: st.startTime,
    endTime: st.endTime,
    isOvernight: st.isOvernight,
  });

  await db.insert(shiftAssignments).values({
    scheduleVersionId: versionId,
    organizationId: input.organizationId,
    employeeId: input.employeeId,
    shiftTypeId: input.shiftTypeId,
    departmentId: input.departmentId,
    startsAt,
    endsAt,
    source: "manual",
  });
}

export async function validateDepartmentDraft(input: {
  organizationId: string;
  departmentId: string;
  periodStart: string;
  periodEnd: string;
}): Promise<ValidationResult | null> {
  const db = getDb();

  const [schedule] = await db
    .select()
    .from(schedules)
    .where(
      and(
        eq(schedules.departmentId, input.departmentId),
        eq(schedules.periodStart, input.periodStart),
        eq(schedules.periodEnd, input.periodEnd),
      ),
    )
    .limit(1);

  if (!schedule?.currentVersionId) {
    return null;
  }

  const assignmentRows = await db
    .select()
    .from(shiftAssignments)
    .where(eq(shiftAssignments.scheduleVersionId, schedule.currentVersionId));

  const ruleRows = await db
    .select({
      ruleType: schedulingRules.ruleType,
      classification: schedulingRules.classification,
      parameters: schedulingRules.parameters,
      isActive: schedulingRules.isActive,
    })
    .from(schedulingRules)
    .where(
      and(
        eq(schedulingRules.organizationId, input.organizationId),
        eq(schedulingRules.isActive, true),
      ),
    );

  const shiftTypeMap = await loadDeptShiftTypes(
    input.organizationId,
    input.departmentId,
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

  const requiredSlots: Array<{
    slotKey: string;
    departmentId: string;
    shiftTypeId: string;
    startsAt: Date;
    endsAt: Date;
    minStaff: number;
  }> = [];

  for (const dateIso of eachDateIso(input.periodStart, input.periodEnd)) {
    for (const st of shiftTypeMap) {
      for (const req of reqRows) {
        if (req.shiftTypeId !== st.id) {
          continue;
        }
        if (!staffingDayMatches(dateIso, req.dayPattern)) {
          continue;
        }
        const { startsAt, endsAt } = shiftIntervalForDate({
          dateIso,
          startTime: st.startTime,
          endTime: st.endTime,
          isOvernight: st.isOvernight,
        });
        requiredSlots.push({
          slotKey: `${input.departmentId}:${st.id}:${startsAt.toISOString()}`,
          departmentId: input.departmentId,
          shiftTypeId: st.id,
          startsAt,
          endsAt,
          minStaff: req.minStaff,
        });
      }
    }
  }

  return validateSchedule({
    assignments: assignmentRows.map((a) => ({
      id: a.id,
      employeeId: a.employeeId,
      departmentId: a.departmentId,
      shiftTypeId: a.shiftTypeId,
      startsAt: a.startsAt,
      endsAt: a.endsAt,
    })),
    rules: ruleRows.map((r) => ({
      ruleType: r.ruleType,
      classification: r.classification,
      parameters: (r.parameters ?? {}) as Record<string, unknown>,
      isActive: r.isActive,
    })),
    requiredSlots,
  });
}

export async function publishDepartmentDraft(input: {
  organizationId: string;
  departmentId: string;
  periodStart: string;
  periodEnd: string;
}): Promise<
  | { ok: true }
  | { ok: false; reason: "no_draft"; validation: null }
  | { ok: false; reason: "validation"; validation: ValidationResult }
> {
  const validation = await validateDepartmentDraft(input);
  if (!validation) {
    return { ok: false, reason: "no_draft", validation: null };
  }
  if (!canPublishSchedule(validation)) {
    return { ok: false, reason: "validation", validation };
  }

  const db = getDb();
  const [schedule] = await db
    .select()
    .from(schedules)
    .where(
      and(
        eq(schedules.departmentId, input.departmentId),
        eq(schedules.periodStart, input.periodStart),
        eq(schedules.periodEnd, input.periodEnd),
      ),
    )
    .limit(1);

  if (!schedule?.currentVersionId) {
    return { ok: false, reason: "no_draft", validation: null };
  }

  const now = new Date();
  await db
    .update(scheduleVersions)
    .set({ state: "published", publishedAt: now })
    .where(eq(scheduleVersions.id, schedule.currentVersionId));

  await db
    .update(schedules)
    .set({ updatedAt: now })
    .where(eq(schedules.id, schedule.id));

  return { ok: true };
}

export async function listDepartmentEmployees(
  organizationId: string,
  departmentId: string,
) {
  const db = getDb();
  return db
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
        eq(employees.organizationId, organizationId),
        eq(employeeDepartmentAssignments.departmentId, departmentId),
        eq(employees.status, "active"),
      ),
    );
}

export { loadDeptShiftTypes };