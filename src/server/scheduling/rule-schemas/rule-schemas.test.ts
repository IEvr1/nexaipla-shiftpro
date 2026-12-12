import { describe, expect, it } from "vitest";
import { parseRuleParameters } from "./index";
import { validateMinRestBetweenShifts } from "./min-rest-between-shifts";
import { validateMinStaffPerShift } from "./min-staff-per-shift";
import { validateNoOverlapAssignments } from "./no-overlap-assignments";

describe("parseRuleParameters", () => {
  it("parses MVP rule parameter payloads", () => {
    expect(
      parseRuleParameters("min_rest_between_shifts", { minRestMinutes: 480 }),
    ).toEqual({ minRestMinutes: 480 });
  });

  it("rejects unknown rule types", () => {
    expect(() => parseRuleParameters("unknown_rule", {})).toThrow();
  });
});

describe("validateNoOverlapAssignments", () => {
  it("detects overlap for same employee", () => {
    const violations = validateNoOverlapAssignments(
      [
        {
          assignmentId: "a1",
          employeeId: "e1",
          startsAt: new Date("2026-01-01T08:00:00Z"),
          endsAt: new Date("2026-01-01T16:00:00Z"),
        },
        {
          assignmentId: "a2",
          employeeId: "e1",
          startsAt: new Date("2026-01-01T15:00:00Z"),
          endsAt: new Date("2026-01-01T23:00:00Z"),
        },
      ],
      { allowTouching: false },
    );
    expect(violations).toHaveLength(1);
    expect(violations[0].code).toBe("overlap");
  });
});

describe("validateMinRestBetweenShifts", () => {
  it("flags insufficient rest", () => {
    const violations = validateMinRestBetweenShifts(
      [
        {
          assignmentId: "a1",
          employeeId: "e1",
          startsAt: new Date("2026-01-01T08:00:00Z"),
          endsAt: new Date("2026-01-01T16:00:00Z"),
        },
        {
          assignmentId: "a2",
          employeeId: "e1",
          startsAt: new Date("2026-01-01T20:00:00Z"),
          endsAt: new Date("2026-01-02T04:00:00Z"),
        },
      ],
      { minRestMinutes: 660 },
    );
    expect(violations).toHaveLength(1);
    expect(violations[0].code).toBe("insufficient_rest");
  });
});

describe("validateMinStaffPerShift", () => {
  it("flags understaffed slots", () => {
    const start = new Date("2026-01-01T08:00:00Z");
    const violations = validateMinStaffPerShift(
      [
        {
          slotKey: "",
          departmentId: "d1",
          shiftTypeId: "s1",
          startsAt: start,
          endsAt: new Date("2026-01-01T16:00:00Z"),
          employeeId: "e1",
        },
      ],
      { minStaff: 2 },
    );
    expect(violations).toHaveLength(1);
    expect(violations[0].code).toBe("understaffed");
  });
});