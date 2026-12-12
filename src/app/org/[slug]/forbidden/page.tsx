import Link from "next/link";

type ForbiddenProps = PageProps<"/org/[slug]/forbidden">;

export default async function OrgForbiddenPage({ params }: ForbiddenProps) {
  const { slug } = await params;

  return (
    <div className="max-w-md space-y-4 text-center">
      <h1 className="text-2xl font-semibold">Access denied</h1>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Your account is not an active member of{" "}
        <span className="font-mono">{slug}</span>. Ask an organization admin for
        an invitation.
      </p>
      <Link href="/" className="text-sm font-medium text-emerald-700 underline">
        Back to home
      </Link>
    </div>
  );
}