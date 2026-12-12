import { redirect } from "next/navigation";
import { StaffingRequirementsPanel } from "@/components/scheduling/staffing-requirements-panel";
import {
  getSchedulingMessages,
  resolveOrgLocale,
} from "@/i18n/org-messages";
import {
  getDepartmentForStaffing,
  listStaffingRequirements,
} from "@/server/actions/staffing";
import { listShiftTypes } from "@/server/actions/shift-types";
import { isOrgAdmin } from "@/server/auth/rbac";
import { requireOrgWorkspaceContext } from "@/server/org/context";
import { getOrganizationSettings } from "@/server/org/repository";

type DeptStaffingProps = PageProps<"/org/[slug]/departments/[deptId]/staffing">;

export default async function DepartmentStaffingPage({ params }: DeptStaffingProps) {
  const { slug, deptId } = await params;
  const ctx = await requireOrgWorkspaceContext(slug);
  if (ctx && !isOrgAdmin(ctx.membership.role)) {
    redirect(`/org/${slug}/overview`);
  }

  const { department } = await getDepartmentForStaffing(slug, deptId);
  if (!department && ctx) {
    redirect(`/org/${slug}/departments`);
  }

  const settings = ctx
    ? await getOrganizationSettings(ctx.organization.id)
    : null;
  const m = getSchedulingMessages(resolveOrgLocale(settings?.defaultLocale));

  const { requirements, demo } = await listStaffingRequirements(slug, deptId);
  const { shiftTypes } = await listShiftTypes(slug);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header>
        <h2 className="text-2xl font-semibold">{m.staffing.title}</h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          {department ? `${department.name} (${department.code})` : m.staffing.subtitle}
        </p>
      </header>
      <StaffingRequirementsPanel
        slug={slug}
        departmentId={deptId}
        demo={demo}
        requirements={[...requirements]}
        shiftTypes={shiftTypes.map((st) => ({
          id: st.id,
          name: st.name,
          code: st.code,
        }))}
        messages={m}
      />
    </div>
  );
}