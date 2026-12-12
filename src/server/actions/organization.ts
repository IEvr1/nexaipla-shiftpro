"use server";

import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import {
  isReservedOrgSlug,
  validateOrgSlug,
} from "@/lib/org-slug";
import { isDatabaseConfigured } from "@/server/db/client";
import {
  createOrganizationWithAdmin,
  slugExists,
} from "@/server/org/repository";
import { ensureUserFromClerk } from "@/server/users/ensure-user";

export async function createOrganizationAction(formData: FormData): Promise<void> {
  if (!isDatabaseConfigured()) {
    throw new Error(
      "Database is not configured. Add DATABASE_URL to .env.local and run migrations.",
    );
  }

  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

  const name = String(formData.get("name") ?? "").trim();
  const slugInput = String(formData.get("slug") ?? "").trim();

  if (name.length < 2) {
    throw new Error("Organization name is required.");
  }

  const slugResult = validateOrgSlug(slugInput || name);
  if (!slugResult.ok) {
    throw new Error(slugResult.error);
  }
  if (isReservedOrgSlug(slugResult.slug)) {
    throw new Error("This workspace URL is reserved. Choose another slug.");
  }

  if (await slugExists(slugResult.slug)) {
    throw new Error("This workspace URL is already taken.");
  }

  const ensured = await ensureUserFromClerk();
  if (!ensured.ok) {
    throw new Error("Could not sync your user profile. Try signing in again.");
  }

  const org = await createOrganizationWithAdmin({
    slug: slugResult.slug,
    name,
    adminUserId: ensured.userId,
  });

  redirect(`/org/${org.slug}/onboarding`);
}