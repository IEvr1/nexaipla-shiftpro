export type MembershipRole = "org_admin" | "employee";
export type PlatformRole = "none" | "platform_owner";

export type ManagerAssignment = {
  departmentId: string;
  userId: string;
  startsAt: Date;
  expiresAt: Date | null;
  revokedAt: Date | null;
};

export function isPlatformOwner(platformRole: PlatformRole): boolean {
  return platformRole === "platform_owner";
}

export function isOrgAdmin(membershipRole: MembershipRole | null): boolean {
  return membershipRole === "org_admin";
}

/**
 * Pure check: is this manager assignment active at `at`?
 */
export function isActiveDepartmentManagerAssignment(
  assignment: ManagerAssignment,
  departmentId: string,
  userId: string,
  at: Date = new Date(),
): boolean {
  if (assignment.departmentId !== departmentId || assignment.userId !== userId) {
    return false;
  }
  if (assignment.revokedAt && assignment.revokedAt <= at) {
    return false;
  }
  if (assignment.startsAt > at) {
    return false;
  }
  if (assignment.expiresAt && assignment.expiresAt <= at) {
    return false;
  }
  return true;
}

export function canManuallyManageSchedule(input: {
  membershipRole: MembershipRole | null;
  managerAssignments: ManagerAssignment[];
  departmentId: string;
  userId: string;
  at?: Date;
}): boolean {
  const active = input.managerAssignments.some((a) =>
    isActiveDepartmentManagerAssignment(
      a,
      input.departmentId,
      input.userId,
      input.at,
    ),
  );
  if (!active) {
    return false;
  }
  // Org admin without assignment cannot edit — only active manager counts.
  return true;
}

export function canOrgAdminAccessOrg(
  membershipRole: MembershipRole | null,
  membershipActive: boolean,
): boolean {
  return membershipActive && isOrgAdmin(membershipRole);
}