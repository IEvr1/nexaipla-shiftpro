import Link from "next/link";
import { isDatabaseConfigured } from "@/server/db/client";
import { requireOrgWorkspaceContext } from "@/server/org/context";
import { countOrgMetrics } from "@/server/org/repository";
import { isOrgAdmin } from "@/server/auth/rbac";

type OverviewProps = PageProps<"/org/[slug]/overview">;

export default async function OrgOverviewPage({ params }: OverviewProps) {
  const { slug } = await params;
  const ctx = await requireOrgWorkspaceContext(slug);

  let metrics = { employees: 0, departments: 0, locations: 0, demo: true };
  if (ctx && isDatabaseConfigured()) {
    const counts = await countOrgMetrics(ctx.organization.id);
    metrics = { ...counts, demo: false };
  }

  const admin = ctx ? isOrgAdmin(ctx.membership.role) : true;
  const step = ctx?.settings.onboardingStep ?? 1;

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header>
        <h2 className="text-2xl font-semibold tracking-tight">Overview</h2>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          {metrics.demo
            ? "Demo metrics — connect Neon for live counts."
            : "Live organization metrics from your database."}
        </p>
      </header>

      {step < 4 && admin ? (
        <div
          role="status"
          className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950"
        >
          Onboarding step {step} of 4 —{" "}
          <Link
            href={`/org/${slug}/onboarding`}
            className="font-medium underline"
          >
            continue setup
          </Link>
          .
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-3">
        <MetricCard label="Employees" value={metrics.employees} />
        <MetricCard label="Departments" value={metrics.departments} />
        <MetricCard label="Locations" value={metrics.locations} />
      </div>

      {admin ? (
        <section className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h3 className="font-semibold">Quick actions</h3>
          <ul className="mt-4 flex flex-wrap gap-3 text-sm">
            <li>
              <Link
                href={`/org/${slug}/departments`}
                className="rounded-md border px-3 py-2 font-medium hover:bg-zinc-50 dark:hover:bg-zinc-800"
              >
                Add department
              </Link>
            </li>
            <li>
              <Link
                href={`/org/${slug}/employees/new`}
                className="rounded-md bg-emerald-700 px-3 py-2 font-medium text-white"
              >
                Add employee
              </Link>
            </li>
            <li>
              <Link
                href={`/org/${slug}/employees#import`}
                className="rounded-md border px-3 py-2 font-medium"
              >
                Import CSV
              </Link>
            </li>
          </ul>
          <p className="mt-4 text-xs text-zinc-500">
            Schedule editing appears in the sidebar only when you are an active
            department manager.
          </p>
        </section>
      ) : null}
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
      <p className="text-xs uppercase tracking-wide text-zinc-500">{label}</p>
      <p className="mt-2 text-3xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}