import { getSolverServiceUrl } from "@/lib/solver/config";
import {
  createSolverServiceJwt,
  getSolverServiceSecret,
} from "@/server/solver/service-jwt";
import type { SolverSnapshot } from "./snapshot";

export type SolverInvokeResult = {
  jobId: string;
  solverStatus: string;
  assignments: unknown[];
  diagnostics: Record<string, unknown>;
};

function bearerHeaders(): HeadersInit {
  const secret = getSolverServiceSecret();
  if (!secret) {
    throw new Error("SOLVER_SERVICE_SECRET is not configured");
  }
  const token = createSolverServiceJwt(secret);
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

export async function invokeSolverService(
  snapshot: SolverSnapshot,
  idempotencyKey: string,
): Promise<SolverInvokeResult> {
  const base = getSolverServiceUrl();
  if (!base) {
    throw new Error("SOLVER_SERVICE_URL is not configured");
  }

  const body = {
    idempotencyKey,
    organizationId: snapshot.organizationId,
    departmentId: snapshot.departmentId,
    period: snapshot.period,
    mode: snapshot.mode,
    lockedAssignments: snapshot.lockedAssignments,
    employees: snapshot.employees,
    shiftTypes: snapshot.shiftTypes,
    requirements: snapshot.requirements,
    rules: snapshot.rules,
    timeLimitSeconds: snapshot.timeLimitSeconds,
  };

  const res = await fetch(`${base}/v1/jobs`, {
    method: "POST",
    headers: bearerHeaders(),
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Solver request failed (${res.status}): ${text}`);
  }

  const remote = (await res.json()) as {
    jobId: string;
    solverStatus: string;
    assignments?: unknown[];
    diagnostics?: Record<string, unknown>;
  };

  return {
    jobId: remote.jobId,
    solverStatus: remote.solverStatus ?? "UNKNOWN",
    assignments: Array.isArray(remote.assignments) ? remote.assignments : [],
    diagnostics: remote.diagnostics ?? {},
  };
}