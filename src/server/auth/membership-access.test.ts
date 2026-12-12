import { describe, expect, it } from "vitest";
import {
  canAccessOrgWorkspace,
  isMembershipActive,
  membershipMeetsRole,
} from "./membership-access";

describe("membership access", () => {
  it("treats active as accessible", () => {
    expect(isMembershipActive("active")).toBe(true);
    expect(
      canAccessOrgWorkspace({ role: "employee", status: "active" }),
    ).toBe(true);
  });

  it("denies revoked", () => {
    expect(
      canAccessOrgWorkspace({ role: "org_admin", status: "revoked" }),
    ).toBe(false);
  });

  it("checks role allow-list", () => {
    expect(
      membershipMeetsRole(
        { role: "org_admin", status: "active" },
        ["org_admin"],
      ),
    ).toBe(true);
    expect(
      membershipMeetsRole(
        { role: "employee", status: "active" },
        ["org_admin"],
      ),
    ).toBe(false);
  });
});