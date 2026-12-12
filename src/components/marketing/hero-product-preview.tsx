import {
  CalendarDays,
  LayoutDashboard,
  Settings,
  Users,
} from "lucide-react";
import { brand } from "@/lib/design-tokens";
import { ScheduleGridPreview } from "@/components/marketing/schedule-grid-preview";
import { MobileSchedulePreview } from "@/components/marketing/mobile-schedule-preview";

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Schedule", icon: CalendarDays, active: true },
  { label: "Employees", icon: Users },
  { label: "Settings", icon: Settings },
];

export function HeroProductPreview() {
  return (
    <div className="relative w-full max-w-xl lg:max-w-none">
      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50 shadow-lg ring-1 ring-zinc-900/5 dark:border-zinc-800 dark:bg-zinc-900/50 dark:ring-white/10">
        <div className="flex items-center gap-1.5 border-b border-zinc-200 bg-white px-3 py-2 dark:border-zinc-800 dark:bg-zinc-950">
          <span className="size-2 rounded-full bg-zinc-300 dark:bg-zinc-600" />
          <span className="size-2 rounded-full bg-zinc-300 dark:bg-zinc-600" />
          <span className="size-2 rounded-full bg-zinc-300 dark:bg-zinc-600" />
          <span className="ml-2 text-[10px] text-zinc-500">ShiftPro — schedule (preview)</span>
        </div>
        <div className="flex min-h-[280px]">
          <aside
            className="hidden w-36 shrink-0 flex-col justify-between p-3 sm:flex"
            style={{ backgroundColor: brand.navy }}
            aria-hidden
          >
            <NavStack />
            <p className="rounded-md bg-white/10 px-2 py-1.5 text-[9px] leading-snug text-white/80">
              Configurable rules for your industry
            </p>
          </aside>
          <div className="flex min-w-0 flex-1 flex-col p-3 sm:p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div
                className="h-7 max-w-[140px] flex-1 rounded-md border border-zinc-200 bg-white px-2 text-[10px] leading-7 text-zinc-400 dark:border-zinc-700 dark:bg-zinc-900"
                aria-hidden
              >
                Search team…
              </div>
              <span
                className="flex size-7 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white"
                style={{ backgroundColor: brand.blue }}
                aria-hidden
              >
                NK
              </span>
            </div>
            <ScheduleGridPreview compact showDisclaimer />
          </div>
        </div>
      </div>

      <div className="absolute -bottom-6 -right-2 w-[42%] min-w-[140px] max-w-[200px] sm:-right-4 lg:-right-8">
        <MobileSchedulePreview />
      </div>
    </div>
  );
}

function NavStack() {
  return (
    <ul className="space-y-1">
      {navItems.map(({ label, icon: Icon, active }) => (
        <li key={label}>
          <span
            className="flex items-center gap-2 rounded-md px-2 py-1.5 text-[10px] font-medium text-white/70"
            style={
              active ? { backgroundColor: "rgba(255,255,255,0.12)", color: "#fff" } : undefined
            }
          >
            <Icon className="size-3.5 shrink-0 opacity-80" strokeWidth={1.75} />
            {label}
          </span>
        </li>
      ))}
    </ul>
  );
}