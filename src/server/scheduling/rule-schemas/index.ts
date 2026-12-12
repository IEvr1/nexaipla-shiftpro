import {
  minRestBetweenShiftsParamsSchema,
} from "./min-rest-between-shifts";
import { minStaffPerShiftParamsSchema } from "./min-staff-per-shift";
import {
  noOverlapAssignmentsParamsSchema,
} from "./no-overlap-assignments";

const RULE_PARAM_SCHEMAS = {
  no_overlap_assignments: noOverlapAssignmentsParamsSchema,
  min_rest_between_shifts: minRestBetweenShiftsParamsSchema,
  min_staff_per_shift: minStaffPerShiftParamsSchema,
} as const;

export type MvpRuleType = keyof typeof RULE_PARAM_SCHEMAS;

export function parseRuleParameters(
  ruleType: string,
  parameters: unknown,
): Record<string, unknown> {
  const schema = RULE_PARAM_SCHEMAS[ruleType as MvpRuleType];
  if (!schema) {
    throw new Error(`Unknown rule_type parameters: ${ruleType}`);
  }
  return schema.parse(parameters ?? {}) as Record<string, unknown>;
}

export function isMvpRuleType(ruleType: string): ruleType is MvpRuleType {
  return ruleType in RULE_PARAM_SCHEMAS;
}

export * from "./no-overlap-assignments";
export * from "./min-rest-between-shifts";
export * from "./min-staff-per-shift";