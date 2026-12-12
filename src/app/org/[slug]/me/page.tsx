import { requireOrgWorkspaceContext } from "@/server/org/context";

type MeProps = PageProps<"/org/[slug]/me">;

const syntheticWeek = [
  { day: "Mon", shift: "08:00–16:00 · Ward A", stub: true },
  { day: "Tue", shift: "Off", stub: true },
  { day: "Wed", shift: "14:00–22:00 · Ward A", stub: true },
  { day: "Thu", shift: "08:00–16:00 · Ward A", stub: true },
  { day: "Fri", shift: "Off", stub: true },
];

export default async function EmployeeMePage({ params }: MeProps) {
  const { slug } = await params;
  await requireOrgWorkspaceContext(slug);

  return (
    <div className="mx-auto max-w-lg space-y-6 md:max-w-none">
      <header>
        <h2 className="text-xl font-semibold sm:text-2xl">My shifts</h2>
        <p className="mt-1 text-sm text-zinc-600">
          Mobile-first view. Schedule data below is synthetic until Phase 3
          scheduling is connected.
        </p>
      </header>

      <section className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-5 dark:border-emerald-900 dark:bg-emerald-950/30">
        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
          Next shift (placeholder)
        </p>
        <p className="mt-2 text-lg font-semibold">Wed · 14:00–22:00</p>
        <p className="text-sm text-zinc-600">Department: Ward A</p>
      </section>

      <section>
        <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
          This week
        </h3>
        <ul className="mt-3 space-y-2">
          {syntheticWeek.map((row) => (
            <li
              key={row.day}
              className="flex items-center justify-between rounded-lg border border-zinc-200 bg-white px-4 py-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
            >
              <span className="font-medium">{row.day}</span>
              <span className="text-zinc-600">{row.shift}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-amber-700">
          Stub data — employees cannot edit schedules from this view.
        </p>
      </section>
    </div>
  );
}