import type { MembershipRole } from "./rbac";

export type MembershipRecord = {
  role: MembershipRole;
  status: "active" | "invited" | "revoked";
};

export function isMembershipActive(
  status: MembershipRecord["status"],
): boolean {
  return status === "active";
}

export function canAccessOrgWorkspace(
  membership: MembershipRecord | null,
): boolean {
  if (!membership) {
    return false;
  }
  return isMembershipActive(membership.status);
}

export function membershipMeetsRole(
  membership: MembershipRecord | null,
  allowed: MembershipRole[],
): boolean {
  if (!membership || !canAccessOrgWorkspace(membership)) {
    return false;
  }
  return allowed.includes(membership.role);
}