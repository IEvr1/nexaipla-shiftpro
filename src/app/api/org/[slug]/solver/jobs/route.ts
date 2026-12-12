import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb, isDatabaseConfigured } from "@/server/db/client";
import { solverJobs } from "@/server/db/schema";
import { canManuallyManageSchedule } from "@/server/auth/rbac";
import { loadOrgWorkspaceContext } from "@/server/org/context";
import { buildSolverSnapshot } from "@/server/solver/snapshot";
import { executeSolverJob } from "@/server/solver/run-job";
import { applySolverAssignmentsToSchedule } from "@/server/scheduling/schedule-persistence";

const createJobSchema = z.object({
  departmentId: z.string().uuid(),
  periodStart: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  periodEnd: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  idempotencyKey: z.string().min(8).max(128).optional(),
  timeLimitSeconds: z.coerce.number().int().min(5).max(600).optional(),
});

type RouteContext = { params: Promise<{ slug: string }> };

export async function POST(request: Request, context: RouteContext) {
  const { slug } = await context.params;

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

  const body = await request.json().catch(() => null);
  const parsed = createJobSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const { departmentId, periodStart, periodEnd, timeLimitSeconds } = parsed.data;
  const canRun = canManuallyManageSchedule({
    membershipRole: loaded.ctx.membership.role,
    managerAssignments: loaded.ctx.managerAssignments,
    departmentId,
    userId: loaded.ctx.user.id,
  });

  if (!canRun) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const idempotencyKey =
    parsed.data.idempotencyKey ??
    `job-${departmentId}-${periodStart}-${periodEnd}-${Date.now()}`;

  const db = getDb();
  const [existing] = await db
    .select()
    .from(solverJobs)
    .where(
      and(
        eq(solverJobs.organizationId, loaded.ctx.organization.id),
        eq(solverJobs.idempotencyKey, idempotencyKey),
      ),
    )
    .limit(1);

  if (existing?.status === "completed" && existing.resultPayload) {
    return NextResponse.json({
      jobId: existing.id,
      status: existing.status,
      solverStatus: existing.solverStatus,
      result: existing.resultPayload,
    });
  }

  const snapshot = await buildSolverSnapshot({
    organizationId: loaded.ctx.organization.id,
    departmentId,
    periodStart,
    periodEnd,
    timeLimitSeconds,
  });

  let jobId = existing?.id;
  if (!jobId) {
    const [inserted] = await db
      .insert(solverJobs)
      .values({
        idempotencyKey,
        organizationId: loaded.ctx.organization.id,
        departmentId,
        status: "queued",
        inputSnapshot: snapshot,
        timeLimitSeconds: timeLimitSeconds ?? 120,
        createdByUserId: loaded.ctx.user.id,
      })
      .returning();
    jobId = inserted.id;
  }

  await executeSolverJob(jobId);

  const [job] = await db
    .select()
    .from(solverJobs)
    .where(eq(solverJobs.id, jobId))
    .limit(1);

  const assignments =
    (job?.resultPayload as { assignments?: unknown[] } | null)?.assignments ??
    [];

  if (
    job?.status === "completed" &&
    Array.isArray(assignments) &&
    assignments.length > 0
  ) {
    await applySolverAssignmentsToSchedule({
      organizationId: loaded.ctx.organization.id,
      departmentId,
      periodStart,
      periodEnd,
      userId: loaded.ctx.user.id,
      assignments: assignments as Array<{
        employeeId: string;
        shiftTypeId: string;
        departmentId: string;
        startsAt: string;
        endsAt: string;
      }>,
    });
  }

  return NextResponse.json({
    jobId,
    status: job?.status ?? "failed",
    solverStatus: job?.solverStatus ?? "SYSTEM_ERROR",
    errorMessage: job?.errorMessage,
    result: job?.resultPayload,
  });
}