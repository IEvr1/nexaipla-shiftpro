import { defineConfig, devices } from "@playwright/test";

const baseURL =
  process.env.AUDIT_BASE_URL ?? "https://shiftpro-pi.vercel.app";

export default defineConfig({
  testDir: "tests",
  timeout: 60_000,
  retries: 0,
  use: {
    baseURL,
    trace: "off",
  },
  projects: [
    {
      name: "desktop-audit",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: "mobile-audit",
      use: {
        ...devices["Pixel 5"],
        viewport: { width: 390, height: 844 },
      },
    },
  ],
});