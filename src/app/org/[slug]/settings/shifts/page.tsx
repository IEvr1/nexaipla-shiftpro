import { redirect } from "next/navigation";
import { ShiftTypesPanel } from "@/components/scheduling/shift-types-panel";
import {
  getSchedulingMessages,
  resolveOrgLocale,
} from "@/i18n/org-messages";
import {
  listDepartmentsForOrg,
  listShiftTypes,
  upsertShiftTypeAction,
} from "@/server/actions/shift-types";
import { isOrgAdmin } from "@/server/auth/rbac";
import { requireOrgWorkspaceContext } from "@/server/org/context";
import { getOrganizationSettings } from "@/server/org/repository";

type ShiftSettingsProps = PageProps<"/org/[slug]/settings/shifts">;

export default async function ShiftSettingsPage({ params }: ShiftSettingsProps) {
  const { slug } = await params;
  const ctx = await requireOrgWorkspaceContext(slug);
  if (ctx && !isOrgAdmin(ctx.membership.role)) {
    redirect(`/org/${slug}/overview`);
  }

  const settings = ctx
    ? await getOrganizationSettings(ctx.organization.id)
    : null;
  const m = getSchedulingMessages(resolveOrgLocale(settings?.defaultLocale));

  const { shiftTypes, demo } = await listShiftTypes(slug);
  const { departments } = await listDepartmentsForOrg(slug);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header>
        <h2 className="text-2xl font-semibold">{m.shiftTypes.title}</h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{m.shiftTypes.subtitle}</p>
      </header>
      <ShiftTypesPanel
        slug={slug}
        demo={demo}
        shiftTypes={shiftTypes.map((st) => ({
          ...st,
          startTime: String(st.startTime),
          endTime: String(st.endTime),
        }))}
        departments={[...departments]}
        upsertShiftTypeAction={upsertShiftTypeAction}
        messages={m}
      />
    </div>
  );
}