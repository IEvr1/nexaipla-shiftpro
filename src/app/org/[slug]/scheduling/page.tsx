import { PlaceholderModulePage } from "@/components/app/placeholder-module-page";
import { requireOrgWorkspaceContext } from "@/server/org/context";
import { canManuallyManageSchedule } from "@/server/auth/rbac";
import { redirect } from "next/navigation";

type Props = PageProps<"/org/[slug]/scheduling">;

export default async function SchedulingPage({ params }: Props) {
  const { slug } = await params;
  const ctx = await requireOrgWorkspaceContext(slug);
  if (ctx) {
    const canEdit = ctx.managerAssignments.some((a) =>
      canManuallyManageSchedule({
        membershipRole: ctx.membership.role,
        managerAssignments: ctx.managerAssignments,
        departmentId: a.departmentId,
        userId: ctx.user.id,
      }),
    );
    if (!canEdit) {
      redirect(`/org/${slug}/overview`);
    }
  }

  return (
    <PlaceholderModulePage
      title="Scheduling"
      description="Manual schedule editor and publish workflow arrive in Phase 5. No edit toolbar is shown for org admins without an active manager assignment."
    />
  );
}