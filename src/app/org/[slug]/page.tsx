import Link from "next/link";

type OrgHomeProps = PageProps<"/org/[slug]">;

export default async function OrgHomePage({ params }: OrgHomeProps) {
  const { slug } = await params;

  const wizardSteps = [
    "Create organization",
    "Industry template",
    "Locations & departments",
    "Department managers",
    "Employees",
    "Shift types",
    "Staffing requirements",
    "Scheduling rules",
    "Employee restrictions",
    "First schedule",
  ];

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Onboarding
        </h2>
        <p className="mt-2 max-w-2xl text-zinc-600 dark:text-zinc-400">
          Guided setup for <span className="font-medium">{slug}</span>. Progress
          is saved per organization and can be resumed later. Scheduling
          controls unlock after department managers are assigned.
        </p>
      </section>

      <ol className="grid gap-3 sm:grid-cols-2">
        {wizardSteps.map((step, index) => (
          <li
            key={step}
            className="rounded-lg border border-zinc-200 bg-zinc-50/80 px-4 py-3 text-sm dark:border-zinc-800 dark:bg-zinc-900/50"
          >
            <span className="font-mono text-xs text-zinc-500">
              {String(index + 1).padStart(2, "0")}
            </span>
            <p className="mt-1 font-medium text-zinc-900 dark:text-zinc-100">
              {step}
            </p>
            {index > 0 && (
              <p className="mt-1 text-xs text-amber-700 dark:text-amber-400">
                Incomplete — Phase 1 stub
              </p>
            )}
          </li>
        ))}
      </ol>

      <p className="text-sm text-zinc-500">
        Continue to{" "}
        <Link
          href={`/org/${slug}/settings`}
          className="font-medium text-emerald-700 underline dark:text-emerald-400"
        >
          organization settings
        </Link>{" "}
        (placeholder).
      </p>
    </div>
  );
}