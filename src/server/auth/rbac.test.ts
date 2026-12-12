import { describe, expect, it } from "vitest";
import {
  canManuallyManageSchedule,
  isActiveDepartmentManagerAssignment,
  isOrgAdmin,
} from "./rbac";

const baseAssignment = {
  departmentId: "dept-1",
  userId: "user-1",
  startsAt: new Date("2026-01-01T00:00:00Z"),
  expiresAt: null as Date | null,
  revokedAt: null as Date | null,
};

describe("isActiveDepartmentManagerAssignment", () => {
  it("accepts active primary manager", () => {
    expect(
      isActiveDepartmentManagerAssignment(
        baseAssignment,
        "dept-1",
        "user-1",
        new Date("2026-06-01"),
      ),
    ).toBe(true);
  });

  it("rejects expired acting manager", () => {
    expect(
      isActiveDepartmentManagerAssignment(
        {
          ...baseAssignment,
          expiresAt: new Date("2026-03-01T00:00:00Z"),
        },
        "dept-1",
        "user-1",
        new Date("2026-06-01"),
      ),
    ).toBe(false);
  });

  it("rejects revoked assignment", () => {
    expect(
      isActiveDepartmentManagerAssignment(
        {
          ...baseAssignment,
          revokedAt: new Date("2026-02-01T00:00:00Z"),
        },
        "dept-1",
        "user-1",
        new Date("2026-06-01"),
      ),
    ).toBe(false);
  });
});

describe("canManuallyManageSchedule", () => {
  it("denies org admin without manager assignment", () => {
    expect(
      canManuallyManageSchedule({
        membershipRole: "org_admin",
        managerAssignments: [],
        departmentId: "dept-1",
        userId: "user-1",
      }),
    ).toBe(false);
  });

  it("allows user with active assignment regardless of org_admin", () => {
    expect(
      canManuallyManageSchedule({
        membershipRole: "org_admin",
        managerAssignments: [baseAssignment],
        departmentId: "dept-1",
        userId: "user-1",
        at: new Date("2026-06-01"),
      }),
    ).toBe(true);
  });
});

describe("isOrgAdmin", () => {
  it("identifies org admin", () => {
    expect(isOrgAdmin("org_admin")).toBe(true);
    expect(isOrgAdmin("employee")).toBe(false);
  });
});