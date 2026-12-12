import { notFound, redirect } from "next/navigation";
import { ensureUserFromClerk } from "@/server/users/ensure-user";
import { isDatabaseConfigured } from "@/server/db/client";
import {
  findMembershipForUserInOrg,
  findOrganizationBySlug,
  getOrganizationSettings,
} from "./repository";
import { canAccessOrgWorkspace } from "@/server/auth/membership-access";
import type { MembershipRole } from "@/server/auth/rbac";
import type { ManagerAssignment } from "@/server/auth/rbac";
import { eq, and, isNull } from "drizzle-orm";
import { departmentManagerAssignments } from "@/server/db/schema";
import { getDb } from "@/server/db/client";

export type OrgWorkspaceContext = {
  organization: {
    id: string;
    slug: string;
    name: string;
    industryTemplate: string | null;
  };
  membership: {
    role: MembershipRole;
    status: "active" | "invited" | "revoked";
  };
  settings: {
    onboardingStep: number;
    onboardingState: Record<string, unknown> | null;
  };
  user: { id: string };
  managerAssignments: ManagerAssignment[];
};

export type LoadOrgContextResult =
  | { mode: "preview"; slug: string }
  | { mode: "loaded"; ctx: OrgWorkspaceContext }
  | { mode: "forbidden"; slug: string }
  | { mode: "not_found" };

export async function loadOrgWorkspaceContext(
  slug: string,
): Promise<LoadOrgContextResult> {
  if (!isDatabaseConfigured()) {
    return { mode: "preview", slug };
  }

  const org = await findOrganizationBySlug(slug);
  if (!org) {
    return { mode: "not_found" };
  }

  const ensured = await ensureUserFromClerk();
  if (!ensured.ok) {
    redirect("/sign-in");
  }

  const membership = await findMembershipForUserInOrg(org.id, ensured.userId);
  if (
    !membership ||
    !canAccessOrgWorkspace({
      role: membership.role,
      status: membership.status,
    })
  ) {
    return { mode: "forbidden", slug };
  }

  const settings = await getOrganizationSettings(org.id);
  const db = getDb();
  const rows = await db
    .select({
      departmentId: departmentManagerAssignments.departmentId,
      userId: departmentManagerAssignments.userId,
      startsAt: departmentManagerAssignments.startsAt,
      expiresAt: departmentManagerAssignments.expiresAt,
      revokedAt: departmentManagerAssignments.revokedAt,
    })
    .from(departmentManagerAssignments)
    .where(
      and(
        eq(departmentManagerAssignments.organizationId, org.id),
        eq(departmentManagerAssignments.userId, ensured.userId),
        isNull(departmentManagerAssignments.revokedAt),
      ),
    );

  const managerAssignments: ManagerAssignment[] = rows.map((r) => ({
    departmentId: r.departmentId,
    userId: r.userId,
    startsAt: r.startsAt,
    expiresAt: r.expiresAt,
    revokedAt: r.revokedAt,
  }));

  return {
    mode: "loaded",
    ctx: {
      organization: {
        id: org.id,
        slug: org.slug,
        name: org.name,
        industryTemplate: org.industryTemplate,
      },
      membership: {
        role: membership.role,
        status: membership.status,
      },
      settings: {
        onboardingStep: settings?.onboardingStep ?? 1,
        onboardingState: (settings?.onboardingState as Record<string, unknown>) ?? null,
      },
      user: { id: ensured.userId },
      managerAssignments,
    },
  };
}

export async function requireOrgWorkspaceContext(
  slug: string,
): Promise<OrgWorkspaceContext | null> {
  const result = await loadOrgWorkspaceContext(slug);
  if (result.mode === "not_found") {
    notFound();
  }
  if (result.mode === "forbidden") {
    redirect(`/org/${slug}/forbidden`);
  }
  if (result.mode === "preview") {
    return null;
  }
  return result.ctx;
}