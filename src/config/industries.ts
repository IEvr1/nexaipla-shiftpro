export const INDUSTRY_SLUGS = [
  "healthcare",
  "hospitality",
  "elderly-care",
  "security",
] as const;

export type IndustrySlug = (typeof INDUSTRY_SLUGS)[number];

export const INDUSTRY_META: Record<
  IndustrySlug,
  { messageKey: string; href: `/industries/${IndustrySlug}` }
> = {
  healthcare: { messageKey: "healthcare", href: "/industries/healthcare" },
  hospitality: { messageKey: "hospitality", href: "/industries/hospitality" },
  "elderly-care": {
    messageKey: "elderlyCare",
    href: "/industries/elderly-care",
  },
  security: { messageKey: "security", href: "/industries/security" },
};