import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.length);
}

export function getDb() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Configure Neon connection in .env — see .env.example.",
    );
  }
  const sql = neon(url);
  return drizzle({ client: sql, schema });
}

export type Db = ReturnType<typeof getDb>;