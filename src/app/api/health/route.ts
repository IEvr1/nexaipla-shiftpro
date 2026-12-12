import { isDatabaseConfigured } from "@/server/db/client";

export async function GET() {
  return Response.json({
    status: "ok",
    service: "shiftpro",
    databaseConfigured: isDatabaseConfigured(),
    phase: "1-foundation",
  });
}