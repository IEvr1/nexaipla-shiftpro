# NexAIpla ShiftPro — Scheduling Engine

Runtime: **Python 3.11+**, **FastAPI**, **Google OR-Tools CP-SAT**  
Hosting target: **Google Cloud Run** (Phase 4)  
Development: `services/solver/` local Uvicorn

## Responsibilities

1. Accept immutable scheduling snapshots (employees, shifts, rules, locks, absences).
2. Run feasibility pre-checks (quick logical contradictions).
3. Compile supported rules from catalog into CP-SAT constraints.
4. Optimize soft constraints with weighted objectives.
5. Return solver status, assignments, diagnostics, objective breakdown.
6. Never claim OPTIMAL unless proven; map timeouts to UNKNOWN.

## API (draft)

| Method | Path | Auth |
|--------|------|------|
| POST | `/v1/jobs` | Service JWT |
| GET | `/v1/jobs/{id}` | Service JWT |
| DELETE | `/v1/jobs/{id}` | Cancel |
| POST | `/v1/validate` | Service JWT (optional shared validator) |

### POST `/v1/jobs` body

```json
{
  "idempotencyKey": "uuid",
  "organizationId": "uuid",
  "departmentId": "uuid",
  "period": { "start": "2026-01-01", "end": "2026-01-31" },
  "mode": "automatic|semi_automatic|manual",
  "lockedAssignments": [],
  "rules": [],
  "employees": [],
  "shiftTypes": [],
  "requirements": [],
  "timeLimitSeconds": 120
}
```

### Response statuses

| Status | Meaning |
|--------|---------|
| OPTIMAL | Proven optimal within model |
| FEASIBLE | Solution found, optimality not proven |
| INFEASIBLE | No solution exists (within model) |
| UNKNOWN | Timeout or interrupted |
| INVALID_INPUT | Schema/validation failure |
| SYSTEM_ERROR | Internal failure |

## Constraint compilation

Registry: `rule_type` → `ConstraintBuilder` + `WeightConfig` for soft rules.

**Precedence** applied at compile time:

1. Mandatory hard (non-overridable)
2. Contractual / absence hard
3. Configurable hard + permitted exceptions
4. Locks (unless conflict with 1–3 → INFEASIBLE with explanation)
5. Soft objectives

## Modes

| Mode | Behavior |
|------|----------|
| Fully automatic | All assignable slots are decision variables |
| Semi-automatic | Locked cells fixed; solver fills remainder |
| Fully manual | No solver; validator-only endpoint from app |

## Async jobs

1. Next.js inserts `solver_jobs` → calls Cloud Run.
2. Solver runs in worker thread/process; updates progress via callback or polled state in Redis/DB (DB MVP).
3. Idempotency: same `idempotencyKey` returns existing job result.

## Service authentication

- JWT signed with `SOLVER_SERVICE_SECRET`
- Claims: `iss=shiftpro-app`, `aud=solver`, short TTL
- mTLS optional hardening (production)

## Performance

Stress scenarios documented in [TEST_PLAN.md](./TEST_PLAN.md). Record actual time/memory in [TEST_RESULTS.md](./TEST_RESULTS.md).

## Phase 4 deliverables

- [x] `services/solver` package layout (FastAPI + OR-Tools MVP)
- [x] Dockerfile for Cloud Run
- [x] Core constraints: no overlap, min rest, min staff per slot (MVP subset)
- [x] Job persistence contract with Next.js (`solver_jobs` + API routes)

**Not in MVP:** async worker queue, full five mandatory rules, Cloud Run deployment.