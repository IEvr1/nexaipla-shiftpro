import { z } from "zod";

/** Parameters for `no_overlap_assignments` (MH). */
export const noOverlapAssignmentsParamsSchema = z.object({
  allowTouching: z.boolean().default(false),
});

export type NoOverlapAssignmentsParams = z.infer<
  typeof noOverlapAssignmentsParamsSchema
>;

export type ShiftInterval = {
  assignmentId: string;
  employeeId: string;
  startsAt: Date;
  endsAt: Date;
};

export type RuleViolation = {
  code: "overlap";
  message: string;
  assignmentIds: string[];
};

/**
 * Validator stub: detects overlapping assignments for the same employee.
 * Full schedule validation ships in Phase 4.
 */
export function validateNoOverlapAssignments(
  assignments: ShiftInterval[],
  params: NoOverlapAssignmentsParams,
): RuleViolation[] {
  const parsed = noOverlapAssignmentsParamsSchema.parse(params);
  const violations: RuleViolation[] = [];
  const byEmployee = new Map<string, ShiftInterval[]>();

  for (const a of assignments) {
    const list = byEmployee.get(a.employeeId) ?? [];
    list.push(a);
    byEmployee.set(a.employeeId, list);
  }

  for (const intervals of byEmployee.values()) {
    const sorted = [...intervals].sort(
      (a, b) => a.startsAt.getTime() - b.startsAt.getTime(),
    );
    for (let i = 0; i < sorted.length - 1; i++) {
      const current = sorted[i];
      const next = sorted[i + 1];
      const overlaps = parsed.allowTouching
        ? current.endsAt > next.startsAt
        : current.endsAt >= next.startsAt;
      if (overlaps) {
        violations.push({
          code: "overlap",
          message: `Assignments ${current.assignmentId} and ${next.assignmentId} overlap`,
          assignmentIds: [current.assignmentId, next.assignmentId],
        });
      }
    }
  }

  return violations;
}