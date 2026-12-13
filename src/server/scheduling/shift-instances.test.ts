import { describe, expect, it } from "vitest";
import { shiftIntervalForDate } from "./shift-instances";

describe("shiftIntervalForDate", () => {
  it("extends end past midnight for overnight shifts", () => {
    const { startsAt, endsAt } = shiftIntervalForDate({
      dateIso: "2026-06-01",
      startTime: "22:00",
      endTime: "06:00",
      isOvernight: true,
    });
    expect(endsAt.getTime() - startsAt.getTime()).toBe(8 * 60 * 60 * 1000);
  });
});