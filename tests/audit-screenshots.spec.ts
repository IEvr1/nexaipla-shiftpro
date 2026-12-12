import { test } from "@playwright/test";
import path from "node:path";

const pages = [
  { name: "home-en", path: "/en" },
  { name: "home-el", path: "/el" },
  { name: "pricing", path: "/en/pricing" },
  { name: "demo", path: "/en/demo" },
  { name: "features", path: "/en/features" },
  { name: "sign-in", path: "/sign-in" },
];

test.describe("marketing audit screenshots", () => {
  for (const page of pages) {
    test(`capture ${page.name}`, async ({ page: browserPage }, testInfo) => {
      const bucket =
        testInfo.project.name === "mobile-audit" ? "mobile" : "desktop";
      const outDir = path.join(
        "docs",
        "screenshots",
        "audit-2026-12-12",
        bucket,
      );
      await browserPage.goto(page.path, { waitUntil: "networkidle" });
      await browserPage.screenshot({
        path: path.join(outDir, `${page.name}.png`),
        fullPage: true,
      });
    });
  }
});