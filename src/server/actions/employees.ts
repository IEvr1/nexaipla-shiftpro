"use server";

import { and, eq, ilike, isNull, or, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb, isDatabaseConfigured } from "@/server/db/client";
import { employees } from "@/server/db/schema";
import {
  requireOrgWorkspaceContext,
  type OrgWorkspaceContext,
} from "@/server/org/context";
import { isOrgAdmin } from "@/server/auth/rbac";

const employeeSchema = z.object({
  slug: z.string().min(1),
  employeeNumber: z.string().min(1).max(32),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email().optional().or(z.literal("")),
});

function assertOrgAdmin(ctx: OrgWorkspaceContext | null): OrgWorkspaceContext {
  if (!ctx || !isOrgAdmin(ctx.membership.role)) {
    throw new Error("Forbidden");
  }
  return ctx;
}

export async function listEmployees(slug: string, query?: string) {
  if (!isDatabaseConfigured()) {
    return { employees: [], demo: true };
  }
  const ctx = await requireOrgWorkspaceContext(slug);
  if (!ctx) {
    return { employees: [], demo: true };
  }

  const db = getDb();
  const q = query?.trim();
  const rows = await db
    .select()
    .from(employees)
    .where(
      and(
        eq(employees.organizationId, ctx.organization.id),
        isNull(employees.deletedAt),
        q
          ? or(
              ilike(employees.firstName, `%${q}%`),
              ilike(employees.lastName, `%${q}%`),
              ilike(employees.employeeNumber, `%${q}%`),
              ilike(employees.email, `%${q}%`),
            )
          : sql`true`,
      ),
    )
  return { employees: rows, demo: false };
}

export async function createEmployeeAction(formData: FormData): Promise<void> {
  const parsed = employeeSchema.safeParse({
    slug: formData.get("slug"),
    employeeNumber: formData.get("employeeNumber"),
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email") || "",
  });
  if (!parsed.success) {
    return;
  }
  if (!isDatabaseConfigured()) {
    return;
  }

  const ctx = assertOrgAdmin(
    await requireOrgWorkspaceContext(parsed.data.slug),
  );
  const db = getDb();
  try {
    await db.insert(employees).values({
      organizationId: ctx.organization.id,
      employeeNumber: parsed.data.employeeNumber,
      firstName: parsed.data.firstName,
      lastName: parsed.data.lastName,
      email: parsed.data.email || null,
      status: "active",
    });
  } catch {
    return;
  }

  revalidatePath(`/org/${parsed.data.slug}/employees`);
  redirect(`/org/${parsed.data.slug}/employees`);
}

export type CsvEmployeeRow = {
  employee_number: string;
  first_name: string;
  last_name: string;
  email?: string;
};

export async function importEmployeesCsv(
  slug: string,
  rows: CsvEmployeeRow[],
) {
  if (!isDatabaseConfigured()) {
    return { error: "Database not configured." };
  }
  const ctx = assertOrgAdmin(await requireOrgWorkspaceContext(slug));
  const db = getDb();
  const errors: string[] = [];
  let imported = 0;

  for (const [index, row] of rows.entries()) {
    if (!row.employee_number || !row.first_name || !row.last_name) {
      errors.push(`Row ${index + 2}: missing required columns.`);
      continue;
    }
    try {
      await db.insert(employees).values({
        organizationId: ctx.organization.id,
        employeeNumber: row.employee_number.trim(),
        firstName: row.first_name.trim(),
        lastName: row.last_name.trim(),
        email: row.email?.trim() || null,
        status: "active",
      });
      imported += 1;
    } catch {
      errors.push(`Row ${index + 2}: duplicate or invalid employee_number.`);
    }
  }

  revalidatePath(`/org/${slug}/employees`);
  return { imported, errors };
}