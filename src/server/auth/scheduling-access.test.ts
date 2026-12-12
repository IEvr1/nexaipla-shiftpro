import { describe, expect, it } from "vitest";
import {
  canConfigureDeptSchedulingRules,
  canConfigureOrgScheduling,
} from "./scheduling-access";

const managerAssignments = [
  {
    departmentId: "dept-1",
    userId: "user-1",
    startsAt: new Date("2026-01-01T00:00:00Z"),
    expiresAt: null,
    revokedAt: null,
  },
];

describe("scheduling access", () => {
  it("allows org admin to configure org shift types", () => {
    expect(canConfigureOrgScheduling("org_admin")).toBe(true);
    expect(canConfigureOrgScheduling("employee")).toBe(false);
  });

  it("allows dept manager dept rules without org admin role", () => {
    expect(
      canConfigureDeptSchedulingRules({
        membershipRole: "employee",
        managerAssignments,
        departmentId: "dept-1",
        userId: "user-1",
      }),
    ).toBe(true);
  });
});