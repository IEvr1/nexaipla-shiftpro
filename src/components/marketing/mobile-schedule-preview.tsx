import { cn } from "cn";
import { brand } from "@/lib/design-tokens";
import {
  DEMO_PREVIEW_DISCLAIMER,
  demoMobileCalendar,
  demoMobileMonthLabel,
  demoMobileShifts,
  shiftColorStyles,
} from "@/lib/demo-preview-data";

type MobileSchedulePreviewProps = {
  className?: string;
  showDisclaimer?: boolean;
};

export function MobileSchedulePreview({
  className,
  showDisclaimer = false,
}: MobileSchedulePreviewProps) {
  return (
    <div
      className={cn("flex flex-col", className)}
      role="img"
      aria-labelledby="mobile-preview-title"
    >
      <div className="rounded-[1.75rem] border-[3px] border-zinc-800 bg-zinc-900 p-2 shadow-xl dark:border-zinc-600">
        <div className="overflow-hidden rounded-[1.35rem] bg-white dark:bg-zinc-950">
          <div className="flex items-center justify-center py-1.5">
            <div className="h-1 w-12 rounded-full bg-zinc-200 dark:bg-zinc-700" />
          </div>
          <div className="px-3 pb-3 pt-1">
            <p className="text-[10px] font-medium uppercase tracking-wide text-zinc-500">
              My schedule
            </p>
            <h3
              id="mobile-preview-title"
              className="text-sm font-semibold text-zinc-900 dark:text-zinc-50"
            >
              {demoMobileMonthLabel}
            </h3>
            {showDisclaimer ? (
              <p className="mt-0.5 text-[9px] text-zinc-500">{DEMO_PREVIEW_DISCLAIMER}</p>
            ) : null}

            <div className="mt-2 grid grid-cols-7 gap-0.5 text-center text-[9px] text-zinc-400">
              {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                <span key={`${d}-${i}`}>{d}</span>
              ))}
            </div>
            <div className="mt-1 grid grid-cols-7 gap-0.5">
              {demoMobileCalendar.map((day, i) => (
                <p
                  key={i}
                  className={cn(
                    "relative flex flex-col items-center py-1 text-[10px]",
                    day.isCurrentMonth ? "font-medium text-zinc-800 dark:text-zinc-100" : "text-zinc-300 dark:text-zinc-600"
                  )}
                >
                  {day.date}
                  {day.hasShift && day.isCurrentMonth ? (
                    <span
                      className="mt-0.5 size-1 rounded-full"
                      style={{ backgroundColor: brand.teal }}
                      aria-label="Shift scheduled"
                    />
                  ) : null}
                </p>
              ))}
            </div>

            <ul className="mt-3 space-y-2" aria-label="Upcoming shifts">
              {demoMobileShifts.map((shift) => {
                const colors = shiftColorStyles[shift.colorKey];
                const label = `${shift.dayLabel}, ${shift.role}, ${shift.timeLabel}, ${shift.statusLabel}`;
                return (
                  <li
                    key={shift.id}
                    className="rounded-lg border px-2.5 py-2"
                    style={{
                      backgroundColor: colors.bg,
                      borderColor: colors.border,
                      color: colors.text,
                    }}
                  >
                    <span className="sr-only">{label}</span>
                    <div aria-hidden>
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-[11px] font-semibold">{shift.dayLabel}</p>
                        <span className="rounded px-1 text-[8px] font-medium uppercase opacity-90">
                          {shift.statusLabel}
                        </span>
                      </div>
                      <p className="text-[10px] opacity-90">{shift.timeLabel}</p>
                      <p className="text-[10px] font-medium">{shift.role}</p>
                      <p className="text-[9px] opacity-75">{shift.site}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}