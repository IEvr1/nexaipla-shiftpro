/** UTC shift window for a calendar day — matches solver `_parse_time` / overnight handling. */

export function formatShiftTime(t: string): string {
  return t.length >= 5 ? t.slice(0, 5) : t;
}

export function shiftIntervalForDate(input: {
  dateIso: string;
  startTime: string;
  endTime: string;
  isOvernight: boolean;
}): { startsAt: Date; endsAt: Date } {
  const [y, m, d] = input.dateIso.split("-").map(Number);
  const parse = (hhmm: string) => {
    const [h, min] = formatShiftTime(hhmm).split(":").map(Number);
    return new Date(Date.UTC(y, m - 1, d, h, min, 0, 0));
  };
  const startsAt = parse(input.startTime);
  let endsAt = parse(input.endTime);
  if (input.isOvernight || endsAt <= startsAt) {
    endsAt = new Date(endsAt.getTime() + 24 * 60 * 60 * 1000);
  }
  return { startsAt, endsAt };
}

const DAY_INDEX_TO_PATTERN = [
  "sun",
  "mon",
  "tue",
  "wed",
  "thu",
  "fri",
  "sat",
] as const;

export function staffingDayMatches(
  dateIso: string,
  pattern: string,
): boolean {
  if (pattern === "all") {
    return true;
  }
  const day = new Date(`${dateIso}T12:00:00.000Z`).getUTCDay();
  const label = DAY_INDEX_TO_PATTERN[day];
  if (pattern === "weekdays") {
    return day >= 1 && day <= 5;
  }
  if (pattern === "weekends") {
    return day === 0 || day === 6;
  }
  return pattern === label;
}