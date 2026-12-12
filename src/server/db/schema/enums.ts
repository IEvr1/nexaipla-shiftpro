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