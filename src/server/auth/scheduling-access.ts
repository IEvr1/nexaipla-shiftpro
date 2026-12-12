import {
  canManuallyManageSchedule,
  isOrgAdmin,
  type ManagerAssignment,
  type MembershipRole,
} from "./rbac";

export function requireActiveDepartmentManager(
  managerAssignments: ManagerAssignment[],
  departmentId: string,
  userId: string,
  at: Date = new Date(),
): boolean {
  return canManuallyManageSchedule({
    membershipRole: null,
    managerAssignments,
    departmentId,
    userId,
    at,
  });
}

export function canConfigureOrgScheduling(
  membershipRole: MembershipRole | null,
): boolean {
  return isOrgAdmin(membershipRole);
}

export function canConfigureDeptSchedulingRules(input: {
  membershipRole: MembershipRole | null;
  managerAssignments: ManagerAssignment[];
  departmentId: string;
  userId: string;
}): boolean {
  if (isOrgAdmin(input.membershipRole)) {
    return true;
  }
  return requireActiveDepartmentManager(
    input.managerAssignments,
    input.departmentId,
    input.userId,
  );
}

export function canManageSchedulingExceptions(input: {
  membershipRole: MembershipRole | null;
  managerAssignments: ManagerAssignment[];
  departmentId: string | null;
  userId: string;
}): boolean {
  if (isOrgAdmin(input.membershipRole)) {
    return true;
  }
  if (!input.departmentId) {
    return false;
  }
  return requireActiveDepartmentManager(
    input.managerAssignments,
    input.departmentId,
    input.userId,
  );
}