import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/server/db/client";
import {
  scheduleVersions,
  schedules,
  shiftAssignments,
} from "@/server/db/schema";

export async function applySolverAssignmentsToSchedule(input: {
  organizationId: string;
  departmentId: string;
  periodStart: string;
  periodEnd: string;
  userId: string;
  assignments: Array<{
    employeeId: string;
    shiftTypeId: string;
    departmentId: string;
    startsAt: string;
    endsAt: string;
  }>;
}) {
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
        mode: "automatic",
      })
      .returning();
    schedule = created;
  }

  const [latest] = await db
    .select({ versionNumber: scheduleVersions.versionNumber })
    .from(scheduleVersions)
    .where(eq(scheduleVersions.scheduleId, schedule.id))
    .orderBy(desc(scheduleVersions.versionNumber))
    .limit(1);

  const nextVersion = (latest?.versionNumber ?? 0) + 1;

  const [version] = await db
    .insert(scheduleVersions)
    .values({
      scheduleId: schedule.id,
      versionNumber: nextVersion,
      state: "draft",
      createdByUserId: input.userId,
      changeReason: "Solver generation",
    })
    .returning();

  if (input.assignments.length > 0) {
    await db.insert(shiftAssignments).values(
      input.assignments.map((a) => ({
        scheduleVersionId: version.id,
        organizationId: input.organizationId,
        employeeId: a.employeeId,
        shiftTypeId: a.shiftTypeId,
        departmentId: a.departmentId,
        startsAt: new Date(a.startsAt),
        endsAt: new Date(a.endsAt),
        source: "solver" as const,
      })),
    );
  }

  await db
    .update(schedules)
    .set({ currentVersionId: version.id, updatedAt: new Date() })
    .where(eq(schedules.id, schedule.id));
}