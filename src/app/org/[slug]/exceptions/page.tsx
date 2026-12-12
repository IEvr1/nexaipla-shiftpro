import { redirect } from "next/navigation";
import { RuleExceptionsPanel } from "@/components/scheduling/rule-exceptions-panel";
import {
  getSchedulingMessages,
  resolveOrgLocale,
} from "@/i18n/org-messages";
import { listRuleExceptions } from "@/server/actions/rule-exceptions";
import { listDepartmentsForOrg } from "@/server/actions/shift-types";
import { canManageSchedulingExceptions } from "@/server/auth/scheduling-access";
import { isActiveDepartmentManagerAssignment } from "@/server/auth/rbac";
import { requireOrgWorkspaceContext } from "@/server/org/context";
import { getOrganizationSettings } from "@/server/org/repository";

type ExceptionsPageProps = PageProps<"/org/[slug]/exceptions">;

export default async function ExceptionsPage({ params }: ExceptionsPageProps) {
  const { slug } = await params;
  const ctx = await requireOrgWorkspaceContext(slug);

  const canView =
    ctx &&
    (canManageSchedulingExceptions({
      membershipRole: ctx.membership.role,
      managerAssignments: ctx.managerAssignments,
      departmentId: null,
      userId: ctx.user.id,
    }) ||
      ctx.managerAssignments.some((a) =>
        isActiveDepartmentManagerAssignment(a, a.departmentId, ctx.user.id),
      ));

  if (ctx && !canView) {
    redirect(`/org/${slug}/overview`);
  }

  const settings = ctx
    ? await getOrganizationSettings(ctx.organization.id)
    : null;
  const m = getSchedulingMessages(resolveOrgLocale(settings?.defaultLocale));

  const { exceptions, demo } = await listRuleExceptions(slug);
  const { departments } = await listDepartmentsForOrg(slug);

  const canCreate = ctx
    ? canManageSchedulingExceptions({
        membershipRole: ctx.membership.role,
        managerAssignments: ctx.managerAssignments,
        departmentId: departments[0]?.id ?? null,
        userId: ctx.user.id,
      }) || ctx.membership.role === "org_admin"
    : true;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header>
        <h2 className="text-2xl font-semibold">{m.exceptions.title}</h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{m.exceptions.subtitle}</p>
      </header>
      <RuleExceptionsPanel
        slug={slug}
        demo={demo}
        exceptions={exceptions.map((ex) => ({
          ...ex,
          startsAt: new Date(ex.startsAt),
          endsAt: new Date(ex.endsAt),
        }))}
        departments={[...departments]}
        canCreate={canCreate}
        messages={m}
      />
    </div>
  );
}