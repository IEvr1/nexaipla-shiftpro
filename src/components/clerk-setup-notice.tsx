import Link from "next/link";

export function ClerkSetupNotice({
  title = "Authentication not configured",
}: {
  title?: string;
}) {
  return (
    <div
      role="alert"
      className="mx-auto max-w-md rounded-xl border border-amber-200 bg-amber-50 p-6 text-center text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100"
    >
      <p className="font-semibold">{title}</p>
      <p className="mt-2 text-amber-900/90 dark:text-amber-200/90">
        Add <code className="text-xs">NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code>{" "}
        and <code className="text-xs">CLERK_SECRET_KEY</code> to{" "}
        <code className="text-xs">.env.local</code> (see{" "}
        <code className="text-xs">.env.example</code>). Sign-in and organization
        workspaces require Clerk.
      </p>
      <p className="mt-4">
        <Link href="/" className="font-medium underline">
          Return to home
        </Link>
      </p>
    </div>
  );
}