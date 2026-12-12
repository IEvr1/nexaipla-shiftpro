import { and, eq, isNull } from "drizzle-orm";
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";
import { getDb, isDatabaseConfigured } from "@/server/db/client";
import {
  departments,
  locations,
  memberships,
  users,
} from "@/server/db/schema";
import { requireOrgWorkspaceContext } from "@/server/org/context";

type OnboardingProps = PageProps<"/org/[slug]/onboarding">;

export default async function OnboardingPage({ params }: OnboardingProps) {
  const { slug } = await params;
  const ctx = await requireOrgWorkspaceContext(slug);

  if (!ctx || !isDatabaseConfigured()) {
    return (
      <p className="text-sm text-amber-800">
        Onboarding requires DATABASE_URL and an active membership.
      </p>
    );
  }

  const db = getDb();
  const locs = await db
    .select({ id: locations.id, name: locations.name })
    .from(locations)
    .where(
      and(
        eq(locations.organizationId, ctx.organization.id),
        isNull(locations.deletedAt),
      ),
    );
  const depts = await db
    .select({
      id: departments.id,
      name: departments.name,
      code: departments.code,
    })
    .from(departments)
    .where(
      and(
        eq(departments.organizationId, ctx.organization.id),
        isNull(departments.deletedAt),
      ),
    );

  const memberRows = await db
    .select({
      id: users.id,
      email: users.email,
      displayName: users.displayName,
    })
    .from(memberships)
    .innerJoin(users, eq(memberships.userId, users.id))
    .where(eq(memberships.organizationId, ctx.organization.id));

  return (
    <OnboardingWizard
      slug={slug}
      orgName={ctx.organization.name}
      step={ctx.settings.onboardingStep}
      locations={locs}
      departments={depts}
      orgUsers={memberRows}
      currentUserId={ctx.user.id}
    />
  );
}