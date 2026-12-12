import { describe, expect, it } from "vitest";
import {
  isReservedOrgSlug,
  normalizeOrgSlugInput,
  validateOrgSlug,
} from "./org-slug";

describe("normalizeOrgSlugInput", () => {
  it("lowercases and hyphenates", () => {
    expect(normalizeOrgSlugInput("  Acme Corp ")).toBe("acme-corp");
  });
});

describe("validateOrgSlug", () => {
  it("accepts valid slugs", () => {
    expect(validateOrgSlug("hospital-athens")).toEqual({
      ok: true,
      slug: "hospital-athens",
    });
  });

  it("rejects too short", () => {
    expect(validateOrgSlug("ab").ok).toBe(false);
  });

  it("rejects invalid characters after normalize", () => {
    expect(validateOrgSlug("---").ok).toBe(false);
  });
});

describe("isReservedOrgSlug", () => {
  it("flags reserved names", () => {
    expect(isReservedOrgSlug("api")).toBe(true);
    expect(isReservedOrgSlug("my-clinic")).toBe(false);
  });
});