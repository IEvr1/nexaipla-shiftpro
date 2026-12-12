import { eq } from "drizzle-orm";
import { getDb } from "@/server/db/client";
import { solverJobs, solverRuns } from "@/server/db/schema";
import { invokeSolverService } from "./client";
import type { SolverSnapshot } from "./snapshot";

export async function executeSolverJob(jobId: string): Promise<void> {
  const db = getDb();
  const [job] = await db
    .select()
    .from(solverJobs)
    .where(eq(solverJobs.id, jobId))
    .limit(1);

  if (!job || job.status === "completed" || job.status === "cancelled") {
    return;
  }

  await db
    .update(solverJobs)
    .set({ status: "running", updatedAt: new Date() })
    .where(eq(solverJobs.id, jobId));

  const snapshot = job.inputSnapshot as SolverSnapshot;
  const runStarted = new Date();

  try {
    const result = await invokeSolverService(snapshot, job.idempotencyKey);
    const completedAt = new Date();

    await db.insert(solverRuns).values({
      solverJobId: jobId,
      solverStatus: result.solverStatus,
      resultPayload: {
        assignments: result.assignments,
        diagnostics: result.diagnostics,
      },
      diagnostics: result.diagnostics ?? {},
      startedAt: runStarted,
      completedAt,
    });

    await db
      .update(solverJobs)
      .set({
        status: "completed",
        solverStatus: result.solverStatus,
        resultPayload: {
          assignments: result.assignments,
          diagnostics: result.diagnostics,
          remoteJobId: result.jobId,
        },
        updatedAt: completedAt,
      })
      .where(eq(solverJobs.id, jobId));
  } catch (err) {
    const message = err instanceof Error ? err.message : "Solver failed";
    await db
      .update(solverJobs)
      .set({
        status: "failed",
        solverStatus: "SYSTEM_ERROR",
        errorMessage: message,
        updatedAt: new Date(),
      })
      .where(eq(solverJobs.id, jobId));
  }
}