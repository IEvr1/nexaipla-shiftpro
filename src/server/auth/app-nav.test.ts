import { describe, expect, it } from "vitest";
import { filterNavItemsForUser } from "./app-nav";

describe("filterNavItemsForUser", () => {
  it("shows employee-safe nav for employees", () => {
    const keys = filterNavItemsForUser({
      membershipRole: "employee",
      isActiveManager: false,
    }).map((i) => i.key);
    expect(keys).toContain("overview");
    expect(keys).not.toContain("employees");
    expect(keys).not.toContain("scheduling");
  });

  it("hides scheduling for org admin without manager assignment", () => {
    const keys = filterNavItemsForUser({
      membershipRole: "org_admin",
      isActiveManager: false,
    }).map((i) => i.key);
    expect(keys).toContain("employees");
    expect(keys).toContain("rules");
    expect(keys).not.toContain("scheduling");
  });

  it("shows scheduling when user is active manager", () => {
    const keys = filterNavItemsForUser({
      membershipRole: "org_admin",
      isActiveManager: true,
    }).map((i) => i.key);
    expect(keys).toContain("scheduling");
  });
});