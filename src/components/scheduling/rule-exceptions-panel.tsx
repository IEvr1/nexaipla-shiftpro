import { createRuleExceptionAction } from "@/server/actions/rule-exceptions";
import type { getSchedulingMessages } from "@/i18n/org-messages";

type ExceptionRow = {
  id: string;
  title: string;
  exceptionType: string;
  startsAt: Date;
  endsAt: Date;
  reason: string | null;
};

type Department = { id: string; name: string };

type Props = {
  slug: string;
  demo: boolean;
  exceptions: ExceptionRow[];
  departments: Department[];
  canCreate: boolean;
  messages: ReturnType<typeof getSchedulingMessages>;
};

export function RuleExceptionsPanel({
  slug,
  demo,
  exceptions,
  departments,
  canCreate,
  messages: m,
}: Props) {
  return (
    <div className="space-y-8">
      {demo ? (
        <p className="text-sm text-amber-800" role="status">
          {m.demoNoDb}
        </p>
      ) : null}

      {canCreate ? (
        <form
          action={createRuleExceptionAction}
          className="grid gap-4 rounded-xl border border-zinc-200 p-6 dark:border-zinc-800 md:grid-cols-2"
        >
          <input type="hidden" name="slug" value={slug} />
          <h3 className="md:col-span-2 text-lg font-medium">{m.exceptions.addTitle}</h3>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium" htmlFor="ex-title">
              {m.exceptions.fieldTitle}
            </label>
            <input
              id="ex-title"
              name="title"
              required
              className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:bg-zinc-950"
            />
          </div>
          <div>
            <label className="block text-sm font-medium" htmlFor="ex-type">
              {m.exceptions.type}
            </label>
            <input
              id="ex-type"
              name="exceptionType"
              defaultValue="temporary_override"
              required
              className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:bg-zinc-950"
            />
          </div>
          <div>
            <label className="block text-sm font-medium" htmlFor="ex-dept">
              {m.exceptions.departmentOptional}
            </label>
            <select
              id="ex-dept"
              name="departmentId"
              className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:bg-zinc-950"
            >
              <option value="">{m.exceptions.orgWide}</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium" htmlFor="ex-start">
              {m.exceptions.startsAt}
            </label>
            <input
              id="ex-start"
              name="startsAt"
              type="datetime-local"
              required
              className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:bg-zinc-950"
            />
          </div>
          <div>
            <label className="block text-sm font-medium" htmlFor="ex-end">
              {m.exceptions.endsAt}
            </label>
            <input
              id="ex-end"
              name="endsAt"
              type="datetime-local"
              required
              className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:bg-zinc-950"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium" htmlFor="ex-reason">
              {m.exceptions.reason}
            </label>
            <textarea
              id="ex-reason"
              name="reason"
              rows={2}
              className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:bg-zinc-950"
            />
          </div>
          <p className="md:col-span-2 text-xs text-zinc-500">{m.phase4Note}</p>
          <button
            type="submit"
            className="md:col-span-2 w-fit rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white"
          >
            {m.exceptions.save}
          </button>
        </form>
      ) : (
        <p className="text-sm text-zinc-600">{m.exceptions.managerOnly}</p>
      )}

      <ul className="divide-y rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
        {exceptions.length === 0 ? (
          <li className="px-4 py-6 text-sm text-zinc-500">{m.exceptions.empty}</li>
        ) : (
          exceptions.map((ex) => (
            <li key={ex.id} className="px-4 py-4 text-sm">
              <p className="font-medium">{ex.title}</p>
              <p className="mt-1 text-zinc-600 dark:text-zinc-400">
                {ex.exceptionType} · {ex.startsAt.toLocaleString()} – {ex.endsAt.toLocaleString()}
              </p>
              {ex.reason ? <p className="mt-1 text-zinc-500">{ex.reason}</p> : null}
            </li>
          ))
        )}
      </ul>
    </div>
  );
}