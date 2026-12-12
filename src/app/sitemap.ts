import type { MetadataRoute } from "next";
import { INDUSTRY_SLUGS } from "@/config/industries";
import { siteConfig } from "@/lib/site";
import { routing } from "@/i18n/routing";

const marketingPaths = [
  "",
  "/features",
  "/industries",
  "/pricing",
  "/demo",
  "/faq",
  "/contact",
  "/privacy",
  "/terms",
];

function localizedUrl(locale: string, path: string) {
  const prefix = locale === routing.defaultLocale ? "" : `/${locale}`;
  return `${siteConfig.url}${prefix}${path}`;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of routing.locales) {
    for (const path of marketingPaths) {
      entries.push({
        url: localizedUrl(locale, path),
        changeFrequency: path === "" ? "weekly" : "monthly",
        priority: path === "" ? 1 : 0.7,
      });
    }

    for (const slug of INDUSTRY_SLUGS) {
      entries.push({
        url: localizedUrl(locale, `/industries/${slug}`),
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
  }

  return entries;
}