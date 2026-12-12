"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb, isDatabaseConfigured } from "@/server/db/client";
import {
  departments,
  departmentManagerAssignments,
  locations,
  organizations,
} from "@/server/db/schema";
import {
  requireOrgWorkspaceContext,
  type OrgWorkspaceContext,
} from "@/server/org/context";
import { updateOnboardingState } from "@/server/org/repository";
import { isOrgAdmin } from "@/server/auth/rbac";

const industrySchema = z.object({
  slug: z.string().min(1),
  industryTemplate: z.string().min(1),
});

const locationSchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  timezone: z.string().optional(),
});

const departmentSchema = z.object({
  slug: z.string().min(1),
  locationId: z.string().uuid(),
  name: z.string().min(1),
  code: z.string().min(1).max(12),
});

const managerSchema = z.object({
  slug: z.string().min(1),
  departmentId: z.string().uuid(),
  managerUserId: z.string().uuid(),
});

function assertOrgAdmin(ctx: OrgWorkspaceContext | null): OrgWorkspaceContext {
  if (!ctx || !isOrgAdmin(ctx.membership.role)) {
    throw new Error("Forbidden");
  }
  return ctx;
}

export async function saveOnboardingIndustry(formData: FormData): Promise<void> {
  const parsed = industrySchema.safeParse({
    slug: formData.get("slug"),
    industryTemplate: formData.get("industryTemplate"),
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
  const state = {
    ...(ctx.settings.onboardingState ?? {}),
    industryTemplate: parsed.data.industryTemplate,
  };
  await updateOnboardingState(ctx.organization.id, 2, state);
  const db = getDb();
  await db
    .update(organizations)
    .set({ industryTemplate: parsed.data.industryTemplate })
    .where(eq(organizations.id, ctx.organization.id));
  revalidatePath(`/org/${parsed.data.slug}/onboarding`);
}

export async function saveOnboardingLocation(formData: FormData): Promise<void> {
  const parsed = locationSchema.safeParse({
    slug: formData.get("slug"),
    name: formData.get("name"),
    timezone: formData.get("timezone") || undefined,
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
  await db.insert(locations).values({
    organizationId: ctx.organization.id,
    name: parsed.data.name,
    timezone: parsed.data.timezone ?? "Europe/Athens",
  });
  const state = {
    ...(ctx.settings.onboardingState ?? {}),
    lastLocation: parsed.data.name,
  };
  await updateOnboardingState(ctx.organization.id, 3, state);
  revalidatePath(`/org/${parsed.data.slug}/onboarding`);
}

export async function saveOnboardingDepartment(formData: FormData): Promise<void> {
  const parsed = departmentSchema.safeParse({
    slug: formData.get("slug"),
    locationId: formData.get("locationId"),
    name: formData.get("name"),
    code: formData.get("code"),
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
  await db.insert(departments).values({
    organizationId: ctx.organization.id,
    locationId: parsed.data.locationId,
    name: parsed.data.name,
    code: parsed.data.code.toUpperCase(),
  });
  revalidatePath(`/org/${parsed.data.slug}/onboarding`);
}

export async function saveOnboardingManager(formData: FormData): Promise<void> {
  const parsed = managerSchema.safeParse({
    slug: formData.get("slug"),
    departmentId: formData.get("departmentId"),
    managerUserId: formData.get("managerUserId"),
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
  await db.insert(departmentManagerAssignments).values({
    organizationId: ctx.organization.id,
    departmentId: parsed.data.departmentId,
    userId: parsed.data.managerUserId,
    assignmentType: "primary",
    startsAt: new Date(),
  });
  await updateOnboardingState(ctx.organization.id, 4, {
    ...(ctx.settings.onboardingState ?? {}),
    managersConfigured: true,
  });
  revalidatePath(`/org/${parsed.data.slug}/onboarding`);
  revalidatePath(`/org/${parsed.data.slug}/overview`);
}

export async function continueOnboardingFromStep1(formData: FormData): Promise<void> {
  const slug = String(formData.get("slug") ?? "");
  if (!slug) {
    return;
  }
  await advanceOnboardingStep(slug, 2);
}

export async function continueOnboardingFromStep3(formData: FormData): Promise<void> {
  const slug = String(formData.get("slug") ?? "");
  if (!slug) {
    return;
  }
  await advanceOnboardingStep(slug, 4);
}

export async function advanceOnboardingStep(slug: string, step: number): Promise<void> {
  if (!isDatabaseConfigured()) {
    return;
  }
  const ctx = assertOrgAdmin(await requireOrgWorkspaceContext(slug));
  await updateOnboardingState(
    ctx.organization.id,
    step,
    ctx.settings.onboardingState ?? {},
  );
  revalidatePath(`/org/${slug}/onboarding`);
}