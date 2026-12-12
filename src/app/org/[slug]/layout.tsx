import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isClerkConfigured } from "@/lib/clerk-env";

export const instant = false;

type OrgLayoutProps = LayoutProps<"/org/[slug]">;

export default async function OrgLayout({ children, params }: OrgLayoutProps) {
  const { slug } = await params;

  if (!isClerkConfigured()) {
    return (
      <div className="flex min-h-full flex-1 flex-col">
        <OrgChrome slug={slug} />
        <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">
          <p
            role="status"
            className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100"
          >
            Authentication is not configured. Workspace preview is shown for
            layout and onboarding copy only — not production-safe.
          </p>
          {children}
        </main>
      </div>
    );
  }

  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  // Phase 1: DB membership resolution lands with Neon wired.
  // Tenant isolation will reject unknown slugs once organizations are loaded.

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <OrgChrome slug={slug} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">{children}</main>
    </div>
  );
}

function OrgChrome({ slug }: { slug: string }) {
  return (
    <header className="border-b border-zinc-200 bg-white px-6 py-4 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wide text-zinc-500">
            Organization workspace
          </p>
          <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            {slug}
          </h1>
        </div>
        <nav className="flex items-center gap-4 text-sm">
          <Link
            href={`/org/${slug}/settings`}
            className="font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400"
          >
            Settings
          </Link>
          <Link
            href="/"
            className="font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            Back to home
          </Link>
        </nav>
      </div>
    </header>
  );
}