import { describe, expect, it } from "vitest";
import { validateSchedule, canPublishSchedule } from "./validate-schedule";

const baseDate = new Date("2026-01-06T08:00:00.000Z");

describe("validateSchedule", () => {
  it("passes non-overlapping assignments", () => {
    const result = validateSchedule({
      assignments: [
        {
          id: "a1",
          employeeId: "e1",
          departmentId: "d1",
          shiftTypeId: "s1",
          startsAt: baseDate,
          endsAt: new Date("2026-01-06T16:00:00.000Z"),
        },
        {
          id: "a2",
          employeeId: "e1",
          departmentId: "d1",
          shiftTypeId: "s1",
          startsAt: new Date("2026-01-07T08:00:00.000Z"),
          endsAt: new Date("2026-01-07T16:00:00.000Z"),
        },
      ],
      rules: [
        {
          ruleType: "no_overlap_assignments",
          classification: "mandatory_hard",
          parameters: { allowTouching: false },
          isActive: true,
        },
      ],
    });
    expect(result.valid).toBe(true);
    expect(canPublishSchedule(result)).toBe(true);
  });

  it("flags overlap as blocking", () => {
    const result = validateSchedule({
      assignments: [
        {
          id: "a1",
          employeeId: "e1",
          departmentId: "d1",
          shiftTypeId: "s1",
          startsAt: baseDate,
          endsAt: new Date("2026-01-06T16:00:00.000Z"),
        },
        {
          id: "a2",
          employeeId: "e1",
          departmentId: "d1",
          shiftTypeId: "s1",
          startsAt: new Date("2026-01-06T14:00:00.000Z"),
          endsAt: new Date("2026-01-06T22:00:00.000Z"),
        },
      ],
      rules: [
        {
          ruleType: "no_overlap_assignments",
          classification: "mandatory_hard",
          parameters: { allowTouching: false },
          isActive: true,
        },
      ],
    });
    expect(result.valid).toBe(false);
    expect(result.blocking.some((b) => b.code === "OVERLAP")).toBe(true);
  });

  it("flags insufficient rest", () => {
    const result = validateSchedule({
      assignments: [
        {
          id: "a1",
          employeeId: "e1",
          departmentId: "d1",
          shiftTypeId: "s1",
          startsAt: baseDate,
          endsAt: new Date("2026-01-06T16:00:00.000Z"),
        },
        {
          id: "a2",
          employeeId: "e1",
          departmentId: "d1",
          shiftTypeId: "s1",
          startsAt: new Date("2026-01-06T17:00:00.000Z"),
          endsAt: new Date("2026-01-07T01:00:00.000Z"),
        },
      ],
      rules: [
        {
          ruleType: "min_rest_between_shifts",
          classification: "mandatory_hard",
          parameters: { minRestMinutes: 480 },
          isActive: true,
        },
      ],
    });
    expect(result.blocking.some((b) => b.code === "MIN_REST_VIOLATION")).toBe(true);
  });
});