import { z } from "zod";

/** Parameters for `min_staff_per_shift` (CH). */
export const minStaffPerShiftParamsSchema = z.object({
  minStaff: z.number().int().min(1).max(500),
  shiftTypeId: z.string().uuid().optional(),
});

export type MinStaffPerShiftParams = z.infer<typeof minStaffPerShiftParamsSchema>;

export type ShiftSlot = {
  slotKey: string;
  departmentId: string;
  shiftTypeId: string;
  startsAt: Date;
  endsAt: Date;
  employeeId: string;
};

export type StaffingViolation = {
  code: "understaffed";
  message: string;
  slotKey: string;
  actual: number;
  required: number;
};

/**
 * Validator stub: counts assignments per shift slot (dept + type + start).
 */
export function validateMinStaffPerShift(
  assignments: ShiftSlot[],
  params: MinStaffPerShiftParams,
): StaffingViolation[] {
  const { minStaff, shiftTypeId } = minStaffPerShiftParamsSchema.parse(params);
  const counts = new Map<string, { departmentId: string; count: number }>();

  for (const a of assignments) {
    if (shiftTypeId && a.shiftTypeId !== shiftTypeId) {
      continue;
    }
    const slotKey = `${a.departmentId}:${a.shiftTypeId}:${a.startsAt.toISOString()}`;
    const row = counts.get(slotKey) ?? {
      departmentId: a.departmentId,
      count: 0,
    };
    row.count += 1;
    counts.set(slotKey, row);
  }

  const violations: StaffingViolation[] = [];
  for (const [slotKey, row] of counts) {
    if (row.count < minStaff) {
      violations.push({
        code: "understaffed",
        message: `Slot ${slotKey} has ${row.count} staff, need ${minStaff}`,
        slotKey,
        actual: row.count,
        required: minStaff,
      });
    }
  }

  return violations;
}