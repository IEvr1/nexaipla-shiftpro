import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb, isDatabaseConfigured } from "@/server/db/client";
import { solverJobs } from "@/server/db/schema";
import { canManuallyManageSchedule } from "@/server/auth/rbac";
import { loadOrgWorkspaceContext } from "@/server/org/context";

type RouteContext = { params: Promise<{ slug: string; jobId: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { slug, jobId } = await context.params;

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "DATABASE_URL not configured" },
      { status: 503 },
    );
  }

  const loaded = await loadOrgWorkspaceContext(slug);
  if (loaded.mode !== "loaded") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const db = getDb();
  const [job] = await db
    .select()
    .from(solverJobs)
    .where(
      and(
        eq(solverJobs.id, jobId),
        eq(solverJobs.organizationId, loaded.ctx.organization.id),
      ),
    )
    .limit(1);

  if (!job) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const canView = canManuallyManageSchedule({
    membershipRole: loaded.ctx.membership.role,
    managerAssignments: loaded.ctx.managerAssignments,
    departmentId: job.departmentId,
    userId: loaded.ctx.user.id,
  });

  if (!canView) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({
    jobId: job.id,
    status: job.status,
    solverStatus: job.solverStatus,
    errorMessage: job.errorMessage,
    result: job.resultPayload,
    createdAt: job.createdAt,
    updatedAt: job.updatedAt,
  });
}