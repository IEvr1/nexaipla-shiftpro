import Link from "next/link";
import { redirect } from "next/navigation";
import { DepartmentSchedulePanel } from "@/components/scheduling/department-schedule-panel";
import {
  getSchedulingMessages,
  resolveOrgLocale,
} from "@/i18n/org-messages";
import { getDepartmentScheduleView } from "@/server/actions/schedule";
import { getDepartmentForStaffing } from "@/server/actions/staffing";
import { requireOrgWorkspaceContext } from "@/server/org/context";
import { getOrganizationSettings } from "@/server/org/repository";

type SchedulePageProps = PageProps<"/org/[slug]/departments/[deptId]/schedule">;

export default async function DepartmentSchedulePage({ params }: SchedulePageProps) {
  const { slug, deptId } = await params;
  const ctx = await requireOrgWorkspaceContext(slug);

  const settings = ctx
    ? await getOrganizationSettings(ctx.organization.id)
    : null;
  const m = getSchedulingMessages(resolveOrgLocale(settings?.defaultLocale));

  const view = await getDepartmentScheduleView(slug, deptId);
  const { department: deptMeta } = await getDepartmentForStaffing(slug, deptId);

  if (!view.department && !view.demo && ctx) {
    redirect(`/org/${slug}/departments`);
  }

  const departmentName =
    view.department?.name ?? deptMeta?.name ?? m.schedule.subtitle;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <Link
            href={`/org/${slug}/departments`}
            className="text-emerald-700 underline dark:text-emerald-400"
          >
            Departments
          </Link>
          <span className="text-zinc-400">/</span>
          <Link
            href={`/org/${slug}/departments/${deptId}/staffing`}
            className="text-emerald-700 underline dark:text-emerald-400"
          >
            {m.staffing.link}
          </Link>
        </div>
        <h2 className="text-2xl font-semibold">{m.schedule.title}</h2>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          {departmentName} — {m.schedule.subtitle}
        </p>
        <p className="text-xs text-zinc-500">{m.phase5Note}</p>
      </header>

      <DepartmentSchedulePanel
        slug={slug}
        departmentId={deptId}
        demo={view.demo}
        canGenerate={view.canGenerate}
        canEdit={view.canEdit}
        versionState={view.versionState}
        shiftTypes={view.shiftTypes}
        period={view.period}
        dates={view.dates}
        rows={view.rows}
        messages={{ schedule: m.schedule }}
      />
    </div>
  );
}