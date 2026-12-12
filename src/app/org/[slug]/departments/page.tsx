import Link from "next/link";
import { listDepartmentsForOrg } from "@/server/actions/shift-types";
import { requireOrgWorkspaceContext } from "@/server/org/context";
import { isOrgAdmin } from "@/server/auth/rbac";
import { redirect } from "next/navigation";
import {
  getSchedulingMessages,
  resolveOrgLocale,
} from "@/i18n/org-messages";
import { getOrganizationSettings } from "@/server/org/repository";

type DepartmentsPageProps = PageProps<"/org/[slug]/departments">;

export default async function DepartmentsPage({ params }: DepartmentsPageProps) {
  const { slug } = await params;
  const ctx = await requireOrgWorkspaceContext(slug);
  if (ctx && !isOrgAdmin(ctx.membership.role)) {
    redirect(`/org/${slug}/overview`);
  }

  const settings = ctx
    ? await getOrganizationSettings(ctx.organization.id)
    : null;
  const m = getSchedulingMessages(resolveOrgLocale(settings?.defaultLocale));
  const { departments, demo } = await listDepartmentsForOrg(slug);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <h2 className="text-2xl font-semibold">Departments</h2>
        <p className="mt-1 text-sm text-zinc-600">
          Configure staffing per department. Add departments via onboarding if
          the list is empty.
        </p>
        {demo ? (
          <p className="mt-2 text-sm text-amber-800">{m.demoNoDb}</p>
        ) : null}
      </header>
      <ul className="divide-y rounded-xl border border-zinc-200 dark:border-zinc-800">
        {departments.length === 0 ? (
          <li className="px-4 py-6 text-sm text-zinc-500">No departments yet.</li>
        ) : (
          departments.map((d) => (
            <li key={d.id} className="flex items-center justify-between px-4 py-4">
              <span className="text-sm font-medium">
                {d.name} <span className="text-zinc-500">({d.code})</span>
              </span>
              <span className="flex gap-4">
                <Link
                  href={`/org/${slug}/departments/${d.id}/schedule`}
                  className="text-sm font-medium text-emerald-700 underline dark:text-emerald-400"
                >
                  {m.schedule.title}
                </Link>
                <Link
                  href={`/org/${slug}/departments/${d.id}/staffing`}
                  className="text-sm font-medium text-emerald-700 underline dark:text-emerald-400"
                >
                  {m.staffing.link}
                </Link>
              </span>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}