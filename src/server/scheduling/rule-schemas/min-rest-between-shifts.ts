import { z } from "zod";

/** Parameters for `min_rest_between_shifts` (MH). */
export const minRestBetweenShiftsParamsSchema = z.object({
  minRestMinutes: z.number().int().min(0).max(24 * 60),
});

export type MinRestBetweenShiftsParams = z.infer<
  typeof minRestBetweenShiftsParamsSchema
>;

export type RestShiftInterval = {
  assignmentId: string;
  employeeId: string;
  startsAt: Date;
  endsAt: Date;
};

export type RestViolation = {
  code: "insufficient_rest";
  message: string;
  assignmentIds: string[];
  restMinutes: number;
};

/**
 * Validator stub: enforces minimum rest between consecutive shifts per employee.
 */
export function validateMinRestBetweenShifts(
  assignments: RestShiftInterval[],
  params: MinRestBetweenShiftsParams,
): RestViolation[] {
  const { minRestMinutes } = minRestBetweenShiftsParamsSchema.parse(params);
  const violations: RestViolation[] = [];
  const byEmployee = new Map<string, RestShiftInterval[]>();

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
      const gapMs = sorted[i + 1].startsAt.getTime() - sorted[i].endsAt.getTime();
      const gapMinutes = Math.floor(gapMs / 60_000);
      if (gapMinutes < minRestMinutes) {
        violations.push({
          code: "insufficient_rest",
          message: `Rest ${gapMinutes}m is below minimum ${minRestMinutes}m`,
          assignmentIds: [sorted[i].assignmentId, sorted[i + 1].assignmentId],
          restMinutes: gapMinutes,
        });
      }
    }
  }

  return violations;
}