/**
 * Synthetic schedule data for marketing previews only.
 * Clearly labeled in UI — not tied to a live organization.
 */

export const DEMO_PREVIEW_DISCLAIMER =
  "Synthetic demo preview — illustrative data only";

export const DEMO_WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export type ShiftColorKey = "blue" | "teal" | "amber" | "violet";

export type DemoShift = {
  dayIndex: number;
  timeLabel: string;
  role: string;
  statusLabel: string;
  colorKey: ShiftColorKey;
};

export type DemoEmployee = {
  id: string;
  name: string;
  initials: string;
  shifts: DemoShift[];
};

export const demoEmployees: DemoEmployee[] = [
  {
    id: "e1",
    name: "Alex Morgan",
    initials: "AM",
    shifts: [
      {
        dayIndex: 0,
        timeLabel: "09:00–17:00",
        role: "Front desk",
        statusLabel: "Confirmed",
        colorKey: "blue",
      },
      {
        dayIndex: 2,
        timeLabel: "09:00–17:00",
        role: "Front desk",
        statusLabel: "Confirmed",
        colorKey: "blue",
      },
      {
        dayIndex: 4,
        timeLabel: "12:00–20:00",
        role: "Supervisor",
        statusLabel: "Confirmed",
        colorKey: "teal",
      },
    ],
  },
  {
    id: "e2",
    name: "Jordan Lee",
    initials: "JL",
    shifts: [
      {
        dayIndex: 1,
        timeLabel: "07:00–15:00",
        role: "Security",
        statusLabel: "Confirmed",
        colorKey: "amber",
      },
      {
        dayIndex: 3,
        timeLabel: "07:00–15:00",
        role: "Security",
        statusLabel: "Open shift",
        colorKey: "amber",
      },
      {
        dayIndex: 5,
        timeLabel: "15:00–23:00",
        role: "Security",
        statusLabel: "Confirmed",
        colorKey: "violet",
      },
    ],
  },
  {
    id: "e3",
    name: "Sam Rivera",
    initials: "SR",
    shifts: [
      {
        dayIndex: 0,
        timeLabel: "14:00–22:00",
        role: "Housekeeping",
        statusLabel: "Confirmed",
        colorKey: "teal",
      },
      {
        dayIndex: 4,
        timeLabel: "09:00–17:00",
        role: "Housekeeping",
        statusLabel: "Confirmed",
        colorKey: "teal",
      },
    ],
  },
  {
    id: "e4",
    name: "Taylor Kim",
    initials: "TK",
    shifts: [
      {
        dayIndex: 2,
        timeLabel: "06:00–14:00",
        role: "Kitchen",
        statusLabel: "Confirmed",
        colorKey: "violet",
      },
      {
        dayIndex: 6,
        timeLabel: "10:00–18:00",
        role: "Kitchen",
        statusLabel: "Confirmed",
        colorKey: "blue",
      },
    ],
  },
];

export const shiftColorStyles: Record<
  ShiftColorKey,
  { bg: string; border: string; text: string }
> = {
  blue: { bg: "#DBEAFE", border: "#93C5FD", text: "#1E3A5F" },
  teal: { bg: "#CCFBF1", border: "#5EEAD4", text: "#115E59" },
  amber: { bg: "#FEF3C7", border: "#FCD34D", text: "#78350F" },
  violet: { bg: "#EDE9FE", border: "#C4B5FD", text: "#4C1D95" },
};

export type MobileCalendarDay = {
  date: number;
  isCurrentMonth: boolean;
  hasShift: boolean;
};

export const demoMobileMonthLabel = "March 2026";

export const demoMobileCalendar: MobileCalendarDay[] = [
  { date: 24, isCurrentMonth: false, hasShift: false },
  { date: 25, isCurrentMonth: false, hasShift: false },
  { date: 26, isCurrentMonth: false, hasShift: false },
  { date: 27, isCurrentMonth: false, hasShift: false },
  { date: 28, isCurrentMonth: false, hasShift: false },
  { date: 1, isCurrentMonth: true, hasShift: true },
  { date: 2, isCurrentMonth: true, hasShift: false },
  { date: 3, isCurrentMonth: true, hasShift: true },
  { date: 4, isCurrentMonth: true, hasShift: false },
  { date: 5, isCurrentMonth: true, hasShift: true },
  { date: 6, isCurrentMonth: true, hasShift: false },
  { date: 7, isCurrentMonth: true, hasShift: false },
  { date: 8, isCurrentMonth: true, hasShift: true },
  { date: 9, isCurrentMonth: true, hasShift: false },
  { date: 10, isCurrentMonth: true, hasShift: false },
  { date: 11, isCurrentMonth: true, hasShift: true },
  { date: 12, isCurrentMonth: true, hasShift: true },
  { date: 13, isCurrentMonth: true, hasShift: false },
  { date: 14, isCurrentMonth: true, hasShift: false },
];

export const demoMobileShifts = [
  {
    id: "ms1",
    dayLabel: "Wed, Mar 11",
    timeLabel: "09:00–17:00",
    role: "Front desk",
    site: "Demo Hotel — Main",
    statusLabel: "Confirmed",
    colorKey: "blue" as ShiftColorKey,
  },
  {
    id: "ms2",
    dayLabel: "Thu, Mar 12",
    timeLabel: "14:00–22:00",
    role: "Housekeeping",
    site: "Demo Hotel — East wing",
    statusLabel: "Confirmed",
    colorKey: "teal" as ShiftColorKey,
  },
  {
    id: "ms3",
    dayLabel: "Sat, Mar 14",
    timeLabel: "07:00–15:00",
    role: "Security",
    site: "Demo Hotel — Perimeter",
    statusLabel: "Available to claim",
    colorKey: "amber" as ShiftColorKey,
  },
];