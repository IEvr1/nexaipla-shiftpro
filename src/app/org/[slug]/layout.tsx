import { auth } from "@clerk/nextjs/server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { AppShell } from "@/components/app/app-shell";
import { isClerkConfigured } from "@/lib/clerk-env";
import { filterNavItemsForUser } from "@/server/auth/app-nav";
import { isActiveDepartmentManagerAssignment } from "@/server/auth/rbac";
import { loadOrgWorkspaceContext } from "@/server/org/context";
import { ensureUserFromClerk } from "@/server/users/ensure-user";
import { isDatabaseConfigured } from "@/server/db/client";

export const instant = false;

type OrgLayoutProps = LayoutProps<"/org/[slug]">;

export default async function OrgLayout({ children, params }: OrgLayoutProps) {
  const { slug } = await params;

  if (!isClerkConfigured()) {
    return (
      <PreviewOrgLayout slug={slug}>
        <p
          role="status"
          className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100"
        >
          Authentication is not configured. Workspace preview only — not
          production-safe.
        </p>
        {children}
      </PreviewOrgLayout>
    );
  }

  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

  if (isDatabaseConfigured()) {
    await ensureUserFromClerk();
  }

  const loaded = await loadOrgWorkspaceContext(slug);

  if (loaded.mode === "not_found") {
    const { notFound } = await import("next/navigation");
    notFound();
  }

  if (loaded.mode === "forbidden") {
    const pathname = (await headers()).get("x-pathname") ?? "";
    if (!pathname.endsWith("/forbidden")) {
      redirect(`/org/${slug}/forbidden`);
    }
    return (
      <div className="flex min-h-full flex-1 items-center justify-center px-6 py-16">
        {children}
      </div>
    );
  }

  if (loaded.mode === "preview") {
    return (
      <PreviewOrgLayout slug={slug}>
        <p
          role="status"
          className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950"
        >
          Database not configured — membership checks skipped. Set DATABASE_URL
          and run migrations for tenant isolation.
        </p>
        {children}
      </PreviewOrgLayout>
    );
  }

  if (loaded.mode !== "loaded") {
    throw new Error("Unexpected org layout state");
  }
  const ctx = loaded.ctx;
  const isActiveManager = ctx.managerAssignments.some((a) =>
    isActiveDepartmentManagerAssignment(
      a,
      a.departmentId,
      ctx.user.id,
    ),
  );

  const navItems = filterNavItemsForUser({
    membershipRole: ctx.membership.role,
    isActiveManager,
  });

  return (
    <AppShell slug={slug} orgName={ctx.organization.name} navItems={navItems}>
      {children}
    </AppShell>
  );
}

function PreviewOrgLayout({
  slug,
  children,
}: {
  slug: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="border-b border-zinc-200 bg-white px-6 py-4 dark:border-zinc-800 dark:bg-zinc-950">
        <p className="text-xs uppercase tracking-wide text-zinc-500">Preview</p>
        <h1 className="text-lg font-semibold">{slug}</h1>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">{children}</main>
    </div>
  );
}