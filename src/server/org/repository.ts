import { and, eq, isNull, sql } from "drizzle-orm";
import { getDb } from "@/server/db/client";
import {
  departments,
  employees,
  locations,
  memberships,
  organizationSettings,
  organizations,
} from "@/server/db/schema";
import type { MembershipRole } from "@/server/auth/rbac";
import { seedAbsenceTypesForOrg } from "@/server/scheduling/absence-seed";

export async function findOrganizationBySlug(slug: string) {
  const db = getDb();
  const [row] = await db
    .select()
    .from(organizations)
    .where(eq(organizations.slug, slug))
    .limit(1);
  return row;
}

export async function findMembershipForUserInOrg(
  organizationId: string,
  userId: string,
) {
  const db = getDb();
  const [row] = await db
    .select()
    .from(memberships)
    .where(
      and(
        eq(memberships.organizationId, organizationId),
        eq(memberships.userId, userId),
      ),
    )
    .limit(1);
  return row;
}

export async function createOrganizationWithAdmin(input: {
  slug: string;
  name: string;
  adminUserId: string;
  industryTemplate?: string;
}) {
  const db = getDb();
  const [org] = await db
    .insert(organizations)
    .values({
      slug: input.slug,
      name: input.name,
      industryTemplate: input.industryTemplate,
    })
    .returning();

  await db.insert(organizationSettings).values({
    organizationId: org.id,
    onboardingStep: 1,
    onboardingState: {},
  });

  await db.insert(memberships).values({
    organizationId: org.id,
    userId: input.adminUserId,
    role: "org_admin" satisfies MembershipRole,
    status: "active",
  });

  await seedAbsenceTypesForOrg(db, org.id);

  return org;
}

export async function getOrganizationSettings(organizationId: string) {
  const db = getDb();
  const [row] = await db
    .select()
    .from(organizationSettings)
    .where(eq(organizationSettings.organizationId, organizationId))
    .limit(1);
  return row;
}

export async function updateOnboardingState(
  organizationId: string,
  step: number,
  state: Record<string, unknown>,
) {
  const db = getDb();
  await db
    .update(organizationSettings)
    .set({
      onboardingStep: step,
      onboardingState: state,
    })
    .where(eq(organizationSettings.organizationId, organizationId));
}

export async function countOrgMetrics(organizationId: string) {
  const db = getDb();
  const [empRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(employees)
    .where(
      and(
        eq(employees.organizationId, organizationId),
        isNull(employees.deletedAt),
      ),
    );
  const [deptRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(departments)
    .where(
      and(
        eq(departments.organizationId, organizationId),
        isNull(departments.deletedAt),
      ),
    );
  const [locRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(locations)
    .where(
      and(
        eq(locations.organizationId, organizationId),
        isNull(locations.deletedAt),
      ),
    );
  return {
    employees: empRow?.count ?? 0,
    departments: deptRow?.count ?? 0,
    locations: locRow?.count ?? 0,
  };
}

export async function slugExists(slug: string) {
  const org = await findOrganizationBySlug(slug);
  return Boolean(org);
}