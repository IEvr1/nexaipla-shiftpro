import Link from "next/link";
import type { ReactNode } from "react";
import { INDUSTRY_SLUGS } from "@/config/industries";
import {
  continueOnboardingFromStep1,
  continueOnboardingFromStep3,
  saveOnboardingDepartment,
  saveOnboardingIndustry,
  saveOnboardingLocation,
  saveOnboardingManager,
} from "@/server/actions/onboarding";

type WizardLocation = { id: string; name: string };
type WizardDepartment = { id: string; name: string; code: string };
type WizardUser = { id: string; displayName: string | null; email: string };

type OnboardingWizardProps = {
  slug: string;
  orgName: string;
  step: number;
  locations: WizardLocation[];
  departments: WizardDepartment[];
  orgUsers: WizardUser[];
  currentUserId: string;
};

const steps = [
  "Organization",
  "Industry",
  "Locations & departments",
  "Managers",
] as const;

export function OnboardingWizard({
  slug,
  orgName,
  step,
  locations,
  departments,
  orgUsers,
  currentUserId,
}: OnboardingWizardProps) {
  const activeStep = Math.min(Math.max(step, 1), 4);

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <header>
        <h2 className="text-2xl font-semibold tracking-tight">Setup wizard</h2>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          {orgName} — progress is saved. You can continue later from this page.
        </p>
        <ol className="mt-6 flex flex-wrap gap-2" aria-label="Onboarding steps">
          {steps.map((label, index) => {
            const n = index + 1;
            const done = n < activeStep;
            const current = n === activeStep;
            return (
              <li
                key={label}
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  current
                    ? "bg-emerald-600 text-white"
                    : done
                      ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100"
                      : "bg-zinc-100 text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400"
                }`}
              >
                {n}. {label}
              </li>
            );
          })}
        </ol>
      </header>

      {activeStep === 1 ? (
        <section className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h3 className="font-semibold">Organization details</h3>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Workspace <span className="font-mono">{slug}</span> is ready. Continue to
            pick your industry template.
          </p>
          <form action={continueOnboardingFromStep1} className="mt-4">
            <input type="hidden" name="slug" value={slug} />
            <button
              type="submit"
              className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
            >
              Save & continue
            </button>
          </form>
        </section>
      ) : null}

      {activeStep === 2 ? (
        <section className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h3 className="font-semibold">Industry template</h3>
          <form action={saveOnboardingIndustry} className="mt-4 space-y-4">
            <input type="hidden" name="slug" value={slug} />
            <label className="block text-sm font-medium" htmlFor="industryTemplate">
              Industry
            </label>
            <select
              id="industryTemplate"
              name="industryTemplate"
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              required
              defaultValue=""
            >
              <option value="" disabled>
                Select…
              </option>
              {INDUSTRY_SLUGS.map((ind) => (
                <option key={ind} value={ind}>
                  {ind}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white"
            >
              Save & continue
            </button>
          </form>
        </section>
      ) : null}

      {activeStep === 3 ? (
        <section className="space-y-6">
          <Panel title="Add location">
            <form action={saveOnboardingLocation} className="space-y-3">
              <input type="hidden" name="slug" value={slug} />
              <Field label="Location name" name="name" required />
              <Field
                label="Timezone"
                name="timezone"
                placeholder="Europe/Athens"
              />
              <Submit label="Add location" />
            </form>
            <ul className="mt-4 text-sm text-zinc-600">
              {locations.map((l) => (
                <li key={l.id}>• {l.name}</li>
              ))}
            </ul>
          </Panel>
          <Panel title="Add department">
            <form action={saveOnboardingDepartment} className="space-y-3">
              <input type="hidden" name="slug" value={slug} />
              <label className="block text-sm" htmlFor="locationId">
                Location
              </label>
              <select
                id="locationId"
                name="locationId"
                required
                className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              >
                <option value="">Select location…</option>
                {locations.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
              <Field label="Department name" name="name" required />
              <Field label="Code" name="code" required placeholder="ICU" />
              <Submit label="Add department" />
            </form>
            <ul className="mt-4 text-sm text-zinc-600">
              {departments.map((d) => (
                <li key={d.id}>
                  • {d.name} ({d.code})
                </li>
              ))}
            </ul>
          </Panel>
          <form action={continueOnboardingFromStep3}>
            <input type="hidden" name="slug" value={slug} />
            <Submit label="Continue to managers" />
          </form>
        </section>
      ) : null}

      {activeStep === 4 ? (
        <section className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h3 className="font-semibold">Department managers</h3>
          <p className="mt-2 text-sm text-zinc-600">
            Assign a primary manager per department. Schedule editing unlocks only for
            active managers.
          </p>
          <form action={saveOnboardingManager} className="mt-4 space-y-3">
            <input type="hidden" name="slug" value={slug} />
            <label className="block text-sm" htmlFor="departmentId">
              Department
            </label>
            <select
              id="departmentId"
              name="departmentId"
              required
              className="w-full rounded-md border px-3 py-2 text-sm dark:bg-zinc-950"
            >
              <option value="">Select…</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
            <label className="block text-sm" htmlFor="managerUserId">
              Manager user
            </label>
            <select
              id="managerUserId"
              name="managerUserId"
              required
              defaultValue={currentUserId}
              className="w-full rounded-md border px-3 py-2 text-sm dark:bg-zinc-950"
            >
              {orgUsers.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.displayName ?? u.email}
                </option>
              ))}
            </select>
            <Submit label="Assign manager" />
          </form>
          <p className="mt-6 text-sm">
            <Link
              href={`/org/${slug}/overview`}
              className="font-medium text-emerald-700 underline"
            >
              Finish and open overview →
            </Link>
          </p>
        </section>
      ) : null}
    </div>
  );
}

function Panel({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
      <h3 className="font-semibold">{title}</h3>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Field({
  label,
  name,
  required,
  placeholder,
}: {
  label: string;
  name: string;
  required?: boolean;
  placeholder?: string;
}) {
  const id = name;
  return (
    <div>
      <label className="block text-sm font-medium" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        name={name}
        required={required}
        placeholder={placeholder}
        className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
      />
    </div>
  );
}

function Submit({ label }: { label: string }) {
  return (
    <button
      type="submit"
      className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
    >
      {label}
    </button>
  );
}