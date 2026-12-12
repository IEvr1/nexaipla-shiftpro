import { deleteShiftTypeAction } from "@/server/actions/shift-types";
import type { getSchedulingMessages } from "@/i18n/org-messages";

type ShiftRow = {
  id: string;
  code: string;
  name: string;
  color: string;
  startTime: string;
  endTime: string;
  paidMinutes: number;
  breakMinutes: number;
  isOvernight: boolean;
  departmentIds: string[];
};

type Department = { id: string; name: string; code: string };

type Props = {
  slug: string;
  demo: boolean;
  shiftTypes: ShiftRow[];
  departments: Department[];
  upsertShiftTypeAction: (formData: FormData) => Promise<void>;
  messages: ReturnType<typeof getSchedulingMessages>;
};

export function ShiftTypesPanel({
  slug,
  demo,
  shiftTypes,
  departments,
  upsertShiftTypeAction,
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
        action={upsertShiftTypeAction}
        className="grid gap-4 rounded-xl border border-zinc-200 p-6 dark:border-zinc-800 md:grid-cols-2"
      >
        <input type="hidden" name="slug" value={slug} />
        <h3 className="md:col-span-2 text-lg font-medium">{m.shiftTypes.addTitle}</h3>

        <div>
          <label className="block text-sm font-medium" htmlFor="st-code">
            {m.shiftTypes.code}
          </label>
          <input
            id="st-code"
            name="code"
            required
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:bg-zinc-950"
          />
        </div>
        <div>
          <label className="block text-sm font-medium" htmlFor="st-name">
            {m.shiftTypes.name}
          </label>
          <input
            id="st-name"
            name="name"
            required
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:bg-zinc-950"
          />
        </div>
        <div>
          <label className="block text-sm font-medium" htmlFor="st-color">
            {m.shiftTypes.color}
          </label>
          <input
            id="st-color"
            name="color"
            type="color"
            defaultValue="#0d9488"
            className="mt-1 h-10 w-full cursor-pointer rounded-md border bg-transparent"
            aria-describedby="st-color-hint"
          />
          <p id="st-color-hint" className="mt-1 text-xs text-zinc-500">
            {m.shiftTypes.colorHint}
          </p>
        </div>
        <TimePairFields
          startId="st-start"
          endId="st-end"
          startLabel={m.shiftTypes.startTime}
          endLabel={m.shiftTypes.endTime}
        />
        <div>
          <label className="block text-sm font-medium" htmlFor="st-paid">
            {m.shiftTypes.paidMinutes}
          </label>
          <input
            id="st-paid"
            name="paidMinutes"
            type="number"
            min={0}
            defaultValue={480}
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:bg-zinc-950"
          />
        </div>
        <div>
          <label className="block text-sm font-medium" htmlFor="st-break">
            {m.shiftTypes.breakMinutes}
          </label>
          <input
            id="st-break"
            name="breakMinutes"
            type="number"
            min={0}
            defaultValue={30}
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:bg-zinc-950"
          />
        </div>
        <div className="flex items-center gap-2 md:col-span-2">
          <input id="st-overnight" name="isOvernight" type="checkbox" />
          <label htmlFor="st-overnight" className="text-sm">
            {m.shiftTypes.overnight}
          </label>
        </div>
        {departments.length > 0 ? (
          <fieldset className="md:col-span-2">
            <legend className="text-sm font-medium">{m.shiftTypes.departments}</legend>
            <ul className="mt-2 flex flex-wrap gap-3">
              {departments.map((d) => (
                <li key={d.id}>
                  <label className="inline-flex items-center gap-2 text-sm">
                    <input type="checkbox" name="departmentIds" value={d.id} />
                    {d.name} ({d.code})
                  </label>
                </li>
              ))}
            </ul>
          </fieldset>
        ) : (
          <p className="md:col-span-2 text-sm text-zinc-500">{m.shiftTypes.noDepartments}</p>
        )}
        <p className="md:col-span-2 text-xs text-zinc-500">{m.phase4Note}</p>
        <button
          type="submit"
          className="md:col-span-2 w-fit rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white"
        >
          {m.shiftTypes.save}
        </button>
      </form>

      <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-zinc-50 text-xs uppercase text-zinc-500 dark:bg-zinc-900">
            <tr>
              <th className="px-4 py-3" scope="col">
                {m.shiftTypes.code}
              </th>
              <th className="px-4 py-3" scope="col">
                {m.shiftTypes.name}
              </th>
              <th className="px-4 py-3" scope="col">
                {m.shiftTypes.times}
              </th>
              <th className="px-4 py-3" scope="col">
                {m.shiftTypes.actions}
              </th>
            </tr>
          </thead>
          <tbody>
            {shiftTypes.length === 0 ? (
              <tr>
                <td className="px-4 py-6 text-zinc-500" colSpan={4}>
                  {m.shiftTypes.empty}
                </td>
              </tr>
            ) : (
              shiftTypes.map((st) => (
                <tr key={st.id} className="border-t border-zinc-100 dark:border-zinc-800">
                  <td className="px-4 py-3 font-mono text-xs">
                    <span
                      className="mr-2 inline-block h-3 w-3 rounded-full"
                      style={{ backgroundColor: st.color }}
                      aria-hidden
                    />
                    {st.code}
                  </td>
                  <td className="px-4 py-3">{st.name}</td>
                  <td className="px-4 py-3">
                    {st.startTime} – {st.endTime}
                    {st.isOvernight ? ` (${m.shiftTypes.overnight})` : ""}
                  </td>
                  <td className="px-4 py-3">
                    <form action={deleteShiftTypeAction}>
                      <input type="hidden" name="slug" value={slug} />
                      <input type="hidden" name="id" value={st.id} />
                      <button type="submit" className="text-sm text-red-700 underline">
                        {m.shiftTypes.remove}
                      </button>
                    </form>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TimePairFields({
  startId,
  endId,
  startLabel,
  endLabel,
}: {
  startId: string;
  endId: string;
  startLabel: string;
  endLabel: string;
}) {
  return (
    <>
      <div>
        <label className="block text-sm font-medium" htmlFor={startId}>
          {startLabel}
        </label>
        <input
          id={startId}
          name="startTime"
          type="time"
          required
          className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:bg-zinc-950"
        />
      </div>
      <div>
        <label className="block text-sm font-medium" htmlFor={endId}>
          {endLabel}
        </label>
        <input
          id={endId}
          name="endTime"
          type="time"
          required
          className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:bg-zinc-950"
        />
      </div>
    </>
  );
}