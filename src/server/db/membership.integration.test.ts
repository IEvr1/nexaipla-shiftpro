import { describe, it, expect } from "vitest";
import { isDatabaseConfigured } from "./client";

describe("database integration", () => {
  it.skipIf(!isDatabaseConfigured())(
    "connects and lists organizations",
    async () => {
      const { getDb } = await import("./client");
      const { organizations } = await import("./schema");
      const db = getDb();
      const rows = await db.select().from(organizations).limit(1);
      expect(rows).toBeDefined();
    },
  );

  it("documents skip reason when DATABASE_URL missing", () => {
    if (isDatabaseConfigured()) {
      expect(true).toBe(true);
      return;
    }
    expect(process.env.DATABASE_URL).toBeFalsy();
  });
});