import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/org/", "/sign-in", "/sign-up"],
    },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}