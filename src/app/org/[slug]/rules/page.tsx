import { redirect } from "next/navigation";
import { RulesBuilderPanel } from "@/components/scheduling/rules-builder-panel";
import {
  getSchedulingMessages,
  resolveOrgLocale,
} from "@/i18n/org-messages";
import { listSchedulingRules } from "@/server/actions/scheduling-rules";
import { listDepartmentsForOrg } from "@/server/actions/shift-types";
import { canConfigureOrgScheduling } from "@/server/auth/scheduling-access";
import { isActiveDepartmentManagerAssignment, isOrgAdmin } from "@/server/auth/rbac";
import { requireOrgWorkspaceContext } from "@/server/org/context";
import { getOrganizationSettings } from "@/server/org/repository";

type RulesPageProps = PageProps<"/org/[slug]/rules">;

export default async function RulesPage({ params }: RulesPageProps) {
  const { slug } = await params;
  const ctx = await requireOrgWorkspaceContext(slug);

  const allowed =
    ctx &&
    (canConfigureOrgScheduling(ctx.membership.role) ||
      ctx.managerAssignments.some((a) =>
        isActiveDepartmentManagerAssignment(a, a.departmentId, ctx.user.id),
      ));

  if (ctx && !allowed) {
    redirect(`/org/${slug}/overview`);
  }

  const settings = ctx
    ? await getOrganizationSettings(ctx.organization.id)
    : null;
  const m = getSchedulingMessages(resolveOrgLocale(settings?.defaultLocale));

  const { rules, demo } = await listSchedulingRules(slug);
  const { departments } = await listDepartmentsForOrg(slug);

  const managedDepartmentIds =
    ctx?.managerAssignments
      .filter((a) =>
        isActiveDepartmentManagerAssignment(
          a,
          a.departmentId,
          ctx.user.id,
        ),
      )
      .map((a) => a.departmentId) ?? [];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header>
        <h2 className="text-2xl font-semibold">{m.rules.title}</h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{m.rules.subtitle}</p>
      </header>
      <RulesBuilderPanel
        slug={slug}
        demo={demo}
        rules={[...rules]}
        departments={[...departments]}
        isOrgAdmin={ctx ? isOrgAdmin(ctx.membership.role) : true}
        managedDepartmentIds={managedDepartmentIds}
        messages={m}
      />
    </div>
  );
}