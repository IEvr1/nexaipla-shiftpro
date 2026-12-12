import type { Db } from "@/server/db/client";
import { absenceTypes } from "@/server/db/schema";

const DEFAULT_ABSENCE_TYPES = [
  { code: "sick", name: "Sickness", isPaid: true, countsAsWorking: false },
  { code: "vacation", name: "Vacation", isPaid: true, countsAsWorking: false },
  { code: "unpaid", name: "Unpaid leave", isPaid: false, countsAsWorking: false },
] as const;

export async function seedAbsenceTypesForOrg(db: Db, organizationId: string) {
  await db.insert(absenceTypes).values(
    DEFAULT_ABSENCE_TYPES.map((row, index) => ({
      organizationId,
      code: row.code,
      name: row.name,
      isPaid: row.isPaid,
      countsAsWorking: row.countsAsWorking,
      sortOrder: index,
    })),
  );
}