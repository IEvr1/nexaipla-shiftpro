import { saveStaffingRequirementAction } from "@/server/actions/staffing";
import type { getSchedulingMessages } from "@/i18n/org-messages";

type Requirement = {
  id: string;
  dayPattern: string;
  minStaff: number;
  maxStaff: number | null;
  notes: string | null;
  shiftTypeName: string;
  shiftTypeCode: string;
};

type ShiftType = { id: string; name: string; code: string };

type Props = {
  slug: string;
  departmentId: string;
  demo: boolean;
  requirements: Requirement[];
  shiftTypes: ShiftType[];
  messages: ReturnType<typeof getSchedulingMessages>;
};

const PATTERNS = [
  "all",
  "weekdays",
  "weekend",
  "mon",
  "tue",
  "wed",
  "thu",
  "fri",
  "sat",
  "sun",
] as const;

export function StaffingRequirementsPanel({
  slug,
  departmentId,
  demo,
  requirements,
  shiftTypes,
  messages: m,
}: Props) {
  return (
    <div className="space-y-8">
      {demo ? (
        <p className="text-sm text-amber-800" role="status">
          {m.demoNoDb}
        </p>
      ) : null}

      <form
        action={saveStaffingRequirementAction}
        className="grid gap-4 rounded-xl border border-zinc-200 p-6 dark:border-zinc-800 md:grid-cols-2"
      >
        <input type="hidden" name="slug" value={slug} />
        <input type="hidden" name="departmentId" value={departmentId} />
        <h3 className="md:col-span-2 text-lg font-medium">{m.staffing.addTitle}</h3>

        <div>
          <label className="block text-sm font-medium" htmlFor="staff-shift">
            {m.staffing.shiftType}
          </label>
          <select
            id="staff-shift"
            name="shiftTypeId"
            required
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:bg-zinc-950"
          >
            <option value="">{m.staffing.chooseShift}</option>
            {shiftTypes.map((st) => (
              <option key={st.id} value={st.id}>
                {st.name} ({st.code})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium" htmlFor="staff-pattern">
            {m.staffing.dayPattern}
          </label>
          <select
            id="staff-pattern"
            name="dayPattern"
            required
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:bg-zinc-950"
          >
            {PATTERNS.map((p) => (
              <option key={p} value={p}>
                {m.staffing.patterns[p]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium" htmlFor="staff-min">
            {m.staffing.minStaff}
          </label>
          <input
            id="staff-min"
            name="minStaff"
            type="number"
            min={1}
            defaultValue={1}
            required
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:bg-zinc-950"
          />
        </div>
        <div>
          <label className="block text-sm font-medium" htmlFor="staff-max">
            {m.staffing.maxStaff}
          </label>
          <input
            id="staff-max"
            name="maxStaff"
            type="number"
            min={1}
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:bg-zinc-950"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium" htmlFor="staff-notes">
            {m.staffing.notes}
          </label>
          <textarea
            id="staff-notes"
            name="notes"
            rows={2}
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:bg-zinc-950"
          />
        </div>
        <p className="md:col-span-2 text-xs text-zinc-500">{m.phase4Note}</p>
        <button
          type="submit"
          className="md:col-span-2 w-fit rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white"
        >
          {m.staffing.save}
        </button>
      </form>

      <ul className="divide-y rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
        {requirements.length === 0 ? (
          <li className="px-4 py-6 text-sm text-zinc-500">{m.staffing.empty}</li>
        ) : (
          requirements.map((r) => (
            <li key={r.id} className="px-4 py-4 text-sm">
              <p className="font-medium">
                {r.shiftTypeName}{" "}
                <span className="text-zinc-500">· {m.staffing.patterns[r.dayPattern as keyof typeof m.staffing.patterns] ?? r.dayPattern}</span>
              </p>
              <p className="mt-1 text-zinc-600 dark:text-zinc-400">
                {m.staffing.minStaff}: {r.minStaff}
                {r.maxStaff ? ` · ${m.staffing.maxStaff}: ${r.maxStaff}` : ""}
              </p>
              {r.notes ? <p className="mt-1 text-zinc-500">{r.notes}</p> : null}
            </li>
          ))
        )}
      </ul>
    </div>
  );
}