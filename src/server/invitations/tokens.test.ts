import { describe, expect, it } from "vitest";
import {
  generateInvitationToken,
  hashInvitationToken,
  isInvitationExpired,
  safeCompareTokenHash,
} from "./tokens";

describe("invitation tokens", () => {
  it("hashes consistently", () => {
    const t = "test-token-value";
    expect(hashInvitationToken(t)).toBe(hashInvitationToken(t));
  });

  it("compares hashes safely", () => {
    const raw = generateInvitationToken();
    const hash = hashInvitationToken(raw);
    expect(safeCompareTokenHash(raw, hash)).toBe(true);
    expect(safeCompareTokenHash("wrong", hash)).toBe(false);
  });

  it("detects expiry", () => {
    expect(
      isInvitationExpired(
        new Date("2020-01-01"),
        new Date("2026-01-01"),
      ),
    ).toBe(true);
  });
});