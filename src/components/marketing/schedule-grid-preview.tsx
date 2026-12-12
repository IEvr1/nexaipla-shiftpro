import { cn } from "cn";
import { brand } from "@/lib/design-tokens";
import {
  DEMO_PREVIEW_DISCLAIMER,
  DEMO_WEEK_DAYS,
  demoEmployees,
  shiftColorStyles,
  type DemoShift,
} from "@/lib/demo-preview-data";

function ShiftPill({ shift, employeeName }: { shift: DemoShift; employeeName: string }) {
  const colors = shiftColorStyles[shift.colorKey];
  const accessibleLabel = `${employeeName}, ${shift.role}, ${shift.timeLabel}, ${shift.statusLabel}`;

  return (
    <div
      className="rounded-md border px-1.5 py-1 text-[10px] leading-tight shadow-sm"
      style={{
        backgroundColor: colors.bg,
        borderColor: colors.border,
        color: colors.text,
      }}
      role="group"
      aria-label={accessibleLabel}
    >
      <p className="font-semibold">{shift.timeLabel}</p>
      <p className="mt-0.5 truncate font-medium opacity-90">{shift.role}</p>
      <p
        className="mt-0.5 inline-block rounded px-1 text-[9px] font-medium uppercase tracking-wide opacity-80"
        style={{ backgroundColor: "rgba(255,255,255,0.55)" }}
      >
        {shift.statusLabel}
      </p>
    </div>
  );
}

type ScheduleGridPreviewProps = {
  className?: string;
  compact?: boolean;
  showDisclaimer?: boolean;
};

export function ScheduleGridPreview({
  className,
  compact = false,
  showDisclaimer = true,
}: ScheduleGridPreviewProps) {
  const employees = compact ? demoEmployees.slice(0, 3) : demoEmployees;

  return (
    <div
      className={cn("flex flex-col", className)}
      role="img"
      aria-labelledby="schedule-preview-title"
      aria-describedby={showDisclaimer ? "schedule-preview-desc" : undefined}
    >
      <div className="flex items-center justify-between gap-2 px-1">
        <h3
          id="schedule-preview-title"
          className="text-xs font-semibold text-zinc-800 dark:text-zinc-100"
        >
          Weekly schedule
        </h3>
        <span className="text-[10px] text-zinc-500">Mar 9–15, 2026</span>
      </div>
      {showDisclaimer ? (
        <p id="schedule-preview-desc" className="mt-1 px-1 text-[10px] text-zinc-500">
          {DEMO_PREVIEW_DISCLAIMER}
        </p>
      ) : null}

      <div className="mt-2 overflow-x-auto rounded-lg border border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-900">
        <table className="w-full min-w-[520px] border-collapse text-left">
          <thead>
            <tr className="border-b border-zinc-100 dark:border-zinc-800">
              <th
                scope="col"
                className="w-28 px-2 py-2 text-[10px] font-medium uppercase tracking-wide text-zinc-500"
              >
                Employee
              </th>
              {DEMO_WEEK_DAYS.map((day) => (
                <th
                  key={day}
                  scope="col"
                  className="px-1 py-2 text-center text-[10px] font-medium uppercase tracking-wide text-zinc-500"
                >
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {employees.map((employee) => (
              <tr
                key={employee.id}
                className="border-b border-zinc-50 last:border-0 dark:border-zinc-800/80"
              >
                <th
                  scope="row"
                  className="px-2 py-2 align-top text-[11px] font-medium text-zinc-800 dark:text-zinc-100"
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      className="flex size-6 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold text-white"
                      style={{ backgroundColor: brand.navy }}
                      aria-hidden
                    >
                      {employee.initials}
                    </span>
                    <span className="truncate">{employee.name}</span>
                  </div>
                </th>
                {DEMO_WEEK_DAYS.map((_, dayIndex) => {
                  const shift = employee.shifts.find((s) => s.dayIndex === dayIndex);
                  return (
                    <td key={dayIndex} className="px-1 py-1.5 align-top">
                      {shift ? (
                        <ShiftPill shift={shift} employeeName={employee.name} />
                      ) : (
                        <span className="sr-only">
                          {employee.name}, no shift scheduled
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}