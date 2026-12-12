import { describe, expect, it } from "vitest";
import {
  shiftTypeInputSchema,
  staffingRequirementInputSchema,
} from "./validators";

describe("scheduling validators", () => {
  it("accepts shift type input", () => {
    const parsed = shiftTypeInputSchema.safeParse({
      slug: "demo",
      code: "DAY",
      name: "Day shift",
      color: "#0d9488",
      startTime: "08:00",
      endTime: "16:00",
      paidMinutes: 480,
      breakMinutes: 30,
      isOvernight: false,
      departmentIds: [],
    });
    expect(parsed.success).toBe(true);
  });

  it("accepts staffing requirement input", () => {
    const parsed = staffingRequirementInputSchema.safeParse({
      slug: "demo",
      departmentId: "00000000-0000-4000-8000-000000000001",
      shiftTypeId: "00000000-0000-4000-8000-000000000002",
      dayPattern: "weekdays",
      minStaff: 2,
    });
    expect(parsed.success).toBe(true);
  });
});