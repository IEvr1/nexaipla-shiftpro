import { pgEnum } from "drizzle-orm/pg-core";

export const organizationStatusEnum = pgEnum("organization_status", [
  "trial",
  "active",
  "suspended",
]);

export const platformRoleEnum = pgEnum("platform_role", ["none", "platform_owner"]);

export const membershipRoleEnum = pgEnum("membership_role", [
  "org_admin",
  "employee",
]);

export const membershipStatusEnum = pgEnum("membership_status", [
  "active",
  "invited",
  "revoked",
]);

export const managerAssignmentTypeEnum = pgEnum("manager_assignment_type", [
  "primary",
  "deputy",
  "acting",
]);

export const employeeStatusEnum = pgEnum("employee_status", [
  "pending",
  "active",
  "inactive",
]);

export const ruleClassificationEnum = pgEnum("rule_classification", [
  "mandatory_hard",
  "configurable_hard",
  "soft",
]);

export const ruleScopeTypeEnum = pgEnum("rule_scope_type", [
  "organization",
  "location",
  "department",
  "employee",
]);

export const staffingDayPatternEnum = pgEnum("staffing_day_pattern", [
  "all",
  "weekdays",
  "weekend",
  "mon",
  "tue",
  "wed",
  "thu",
  "fri",
  "sat",
  "sun",
]);

export const solverJobStatusEnum = pgEnum("solver_job_status", [
  "queued",
  "running",
  "completed",
  "failed",
  "cancelled",
]);

export const scheduleModeEnum = pgEnum("schedule_mode", [
  "automatic",
  "semi_automatic",
  "manual",
]);

export const scheduleVersionStateEnum = pgEnum("schedule_version_state", [
  "draft",
  "generating",
  "published",
  "superseded",
]);

export const assignmentSourceEnum = pgEnum("assignment_source", [
  "solver",
  "manual",
  "import",
]);