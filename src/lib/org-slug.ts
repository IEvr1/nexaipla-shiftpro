const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MIN_SLUG_LENGTH = 3;
const MAX_SLUG_LENGTH = 48;

export type SlugValidationResult =
  | { ok: true; slug: string }
  | { ok: false; error: string };

/** Normalize user input into a URL-safe org slug segment. */
export function normalizeOrgSlugInput(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function validateOrgSlug(raw: string): SlugValidationResult {
  const slug = normalizeOrgSlugInput(raw);
  if (slug.length < MIN_SLUG_LENGTH) {
    return {
      ok: false,
      error: `Slug must be at least ${MIN_SLUG_LENGTH} characters.`,
    };
  }
  if (slug.length > MAX_SLUG_LENGTH) {
    return {
      ok: false,
      error: `Slug must be at most ${MAX_SLUG_LENGTH} characters.`,
    };
  }
  if (!SLUG_PATTERN.test(slug)) {
    return {
      ok: false,
      error: "Use lowercase letters, numbers, and single hyphens only.",
    };
  }
  return { ok: true, slug };
}

export function isReservedOrgSlug(slug: string): boolean {
  const reserved = new Set([
    "api",
    "admin",
    "app",
    "create",
    "new",
    "settings",
    "sign-in",
    "sign-up",
    "www",
  ]);
  return reserved.has(slug);
}