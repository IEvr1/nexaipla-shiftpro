import Link from "next/link";
import {
  getSchedulingMessages,
  resolveOrgLocale,
} from "@/i18n/org-messages";
import { requireOrgWorkspaceContext } from "@/server/org/context";
import { getOrganizationSettings } from "@/server/org/repository";

type OrgSettingsProps = PageProps<"/org/[slug]/settings">;

export default async function OrgSettingsPage({ params }: OrgSettingsProps) {
  const { slug } = await params;
  const ctx = await requireOrgWorkspaceContext(slug);
  const settings = ctx
    ? await getOrganizationSettings(ctx.organization.id)
    : null;
  const m = getSchedulingMessages(resolveOrgLocale(settings?.defaultLocale));

  return (
    <div className="space-y-6">
      <section>
        <h2 className="text-2xl font-semibold tracking-tight">Organization settings</h2>
        <p className="mt-2 max-w-2xl text-sm text-zinc-600 dark:text-zinc-400">
          Billing, locations, and member management will live here. Phase 1
          profile and billing placeholders — onboarding persists core setup.
        </p>
        <p className="mt-4">
          <Link
            href={`/org/${slug}/settings/shifts`}
            className="font-medium text-emerald-700 underline dark:text-emerald-400"
          >
            {m.shiftTypes.title}
          </Link>
        </p>
      </section>

      <div className="rounded-xl border border-dashed border-zinc-300 p-6 text-sm text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">
        <p className="font-medium text-zinc-900 dark:text-zinc-100">
          Coming in Phase 1–2
        </p>
        <ul className="mt-3 list-inside list-disc space-y-1">
          <li>Organization profile and industry template</li>
          <li>Stripe subscription (test mode)</li>
          <li>Invite admins and audit log</li>
        </ul>
        <p className="mt-4">
          <Link
            href={`/org/${slug}/onboarding`}
            className="font-medium text-emerald-700 underline dark:text-emerald-400"
          >
            Onboarding wizard
          </Link>
        </p>
      </div>
    </div>
  );
}