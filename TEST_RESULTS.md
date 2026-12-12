# NexAIpla ShiftPro — Test Results

Record **actual** measured results only. Do not fabricate benchmarks.

## Last run

| Date | Suite | Environment | Result | Notes |
|------|-------|-------------|--------|-------|
| 2026-12-12 | `npm run build` | Local, no `.env` | Pass | Clerk keys not required for build |
| 2026-12-12 | `npm test` | Local | Pass | 6 RBAC tests |

## Scheduling stress tests

| Scenario | Employees | Days | Wall time | Memory | Solver status | Validator | Notes |
|----------|-----------|------|-----------|--------|---------------|-----------|-------|
| S1 | 10 | 31 | | | | | |
| S2 | 25 | 31 | | | | | |
| S3 | 50 | 31 | | | | | |
| S4 | 100 | 31 | | | | | |
| S5 | 150 | 31 | | | | | |
| S6 | 500 | 31 | | | | | |

## Phase 1 — RBAC unit tests

| Test | Date | Result |
|------|------|--------|
| `rbac.test.ts` (6 cases) | 2026-12-12 | Pass |