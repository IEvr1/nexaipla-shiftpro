import {
  isMvpRuleType,
  parseRuleParameters,
  type MvpRuleType,
} from "./rule-schemas";
import {
  validateMinRestBetweenShifts,
  type RestShiftInterval,
} from "./rule-schemas/min-rest-between-shifts";
import {
  validateMinStaffPerShift,
  type ShiftSlot,
} from "./rule-schemas/min-staff-per-shift";
import {
  validateNoOverlapAssignments,
  type ShiftInterval,
} from "./rule-schemas/no-overlap-assignments";

export type ValidationSeverity = "error" | "warning" | "preference";

export type ValidationIssue = {
  code: string;
  severity: ValidationSeverity;
  ruleType: string | null;
  message: string;
  assignmentIds?: string[];
  slotKey?: string;
  employeeId?: string;
};

export type DraftAssignment = {
  id: string;
  employeeId: string;
  departmentId: string;
  shiftTypeId: string;
  startsAt: Date;
  endsAt: Date;
};

export type ActiveSchedulingRule = {
  ruleType: string;
  classification: "mandatory_hard" | "configurable_hard" | "soft";
  parameters: Record<string, unknown>;
  isActive: boolean;
};

export type ValidateScheduleInput = {
  assignments: DraftAssignment[];
  rules: ActiveSchedulingRule[];
  /** Slots that must meet min_staff (from staffing requirements). */
  requiredSlots?: Array<{
    slotKey: string;
    departmentId: string;
    shiftTypeId: string;
    startsAt: Date;
    endsAt: Date;
    minStaff: number;
  }>;
};

export type ValidationResult = {
  valid: boolean;
  blocking: ValidationIssue[];
  warnings: ValidationIssue[];
  preferences: ValidationIssue[];
};

function toShiftInterval(a: DraftAssignment): ShiftInterval {
  return {
    assignmentId: a.id,
    employeeId: a.employeeId,
    startsAt: a.startsAt,
    endsAt: a.endsAt,
  };
}

function toRestInterval(a: DraftAssignment): RestShiftInterval {
  return toShiftInterval(a);
}

function toShiftSlot(a: DraftAssignment): ShiftSlot {
  return {
    slotKey: `${a.departmentId}:${a.shiftTypeId}:${a.startsAt.toISOString()}`,
    departmentId: a.departmentId,
    shiftTypeId: a.shiftTypeId,
    startsAt: a.startsAt,
    endsAt: a.endsAt,
    employeeId: a.employeeId,
  };
}

function mapSeverity(
  classification: ActiveSchedulingRule["classification"],
): ValidationSeverity {
  if (classification === "soft") {
    return "preference";
  }
  if (classification === "configurable_hard") {
    return "warning";
  }
  return "error";
}

export function validateSchedule(input: ValidateScheduleInput): ValidationResult {
  const blocking: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  const preferences: ValidationIssue[] = [];

  const push = (issue: ValidationIssue) => {
    if (issue.severity === "error") {
      blocking.push(issue);
    } else if (issue.severity === "warning") {
      warnings.push(issue);
    } else {
      preferences.push(issue);
    }
  };

  const intervals = input.assignments.map(toShiftInterval);

  for (const rule of input.rules) {
    if (!rule.isActive || !isMvpRuleType(rule.ruleType)) {
      continue;
    }
    const severity = mapSeverity(rule.classification);
    const ruleType = rule.ruleType as MvpRuleType;
    const params = parseRuleParameters(rule.ruleType, rule.parameters);

    if (ruleType === "no_overlap_assignments") {
      for (const v of validateNoOverlapAssignments(
        intervals,
        params as Parameters<typeof validateNoOverlapAssignments>[1],
      )) {
        push({
          code: "OVERLAP",
          severity,
          ruleType: rule.ruleType,
          message: v.message,
          assignmentIds: v.assignmentIds,
        });
      }
    }

    if (ruleType === "min_rest_between_shifts") {
      for (const v of validateMinRestBetweenShifts(
        input.assignments.map(toRestInterval),
        params as Parameters<typeof validateMinRestBetweenShifts>[1],
      )) {
        push({
          code: "MIN_REST_VIOLATION",
          severity,
          ruleType: rule.ruleType,
          message: v.message,
          assignmentIds: v.assignmentIds,
        });
      }
    }

    if (ruleType === "min_staff_per_shift") {
      for (const v of validateMinStaffPerShift(
        input.assignments.map(toShiftSlot),
        params as Parameters<typeof validateMinStaffPerShift>[1],
      )) {
        push({
          code: "UNDERSTAFFED",
          severity,
          ruleType: rule.ruleType,
          message: v.message,
          slotKey: v.slotKey,
        });
      }
    }
  }

  if (input.requiredSlots?.length) {
    for (const slot of input.requiredSlots) {
      const count = input.assignments.filter(
        (a) =>
          a.departmentId === slot.departmentId &&
          a.shiftTypeId === slot.shiftTypeId &&
          a.startsAt.getTime() === slot.startsAt.getTime(),
      ).length;
      if (count < slot.minStaff) {
        push({
          code: "STAFFING_REQUIREMENT",
          severity: "error",
          ruleType: "min_staff_per_shift",
          message: `Slot ${slot.slotKey} has ${count} staff, need ${slot.minStaff}`,
          slotKey: slot.slotKey,
        });
      }
    }
  }

  return {
    valid: blocking.length === 0,
    blocking,
    warnings,
    preferences,
  };
}

/** Publish gate helper — blocking issues prevent publish. */
export function canPublishSchedule(result: ValidationResult): boolean {
  return result.valid;
}