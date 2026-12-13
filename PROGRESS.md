# NexAIpla ShiftPro — Progress Log

Last updated: 2026-12-12

**Frontend:** Phase UI-1 marketing · Phase UI-2 app shell — see [UI_PROGRESS.md](./UI_PROGRESS.md).

**Deploy:** GitHub [nexaipla-shiftpro](https://github.com/IEvr1/nexaipla-shiftpro) · Vercel [shiftpro-pi.vercel.app](https://shiftpro-pi.vercel.app)

## Current phase

**Phase 0** — ✅ Complete  
**Phase 1** — ✅ Complete (code); ⏳ Neon migrate/RLS apply in target env  
**Phase 2** — ✅ MVP employees/invites/import (code)  
**Phase 3** — ✅ Scheduling foundation (code); ⏳ DB migrate when `DATABASE_URL` set  
**Phase 4** — ✅ Scheduling engine MVP (code); ⏳ Cloud Run deploy + env on Vercel  
**Phase 5** — ✅ MVP (grid edit drafts, validate, publish); advanced editor TBD

## Step 7 — Phase 4 scheduling engine MVP ✅

| Item | Status | Evidence |
|------|--------|----------|
| `solver_jobs` / `solver_runs` Drizzle + migration | ✅ | `drizzle/0003_massive_microchip.sql` |
| `schedules` / `schedule_versions` / `shift_assignments` | ✅ | `src/server/db/schema/scheduling.ts` |
| RLS (solver + schedules) | ✅ | `drizzle/rls/003_solver_schedule_policies.sql` |
| Python FastAPI + OR-Tools CP-SAT | ✅ | `services/solver/` |
| Next.js solver job API | ✅ | `/api/org/[slug]/solver/jobs` |
| Service JWT (`SOLVER_SERVICE_SECRET`) | ✅ | `src/server/solver/service-jwt.ts` |
| TS `validate-schedule.ts` + publish gate helper | ✅ | `src/server/scheduling/validate-schedule.ts` |
| Vitest | ✅ | +3 tests (`validate-schedule.test.ts`) |
| pytest (solver) | ✅ | 3 pass in `services/solver` |

## Step 8 — Phase 5 schedule UI ✅

| Item | Status | Evidence |
|------|--------|----------|
| Department month grid | ✅ | `/org/[slug]/departments/[deptId]/schedule` |
| Generate → solver job + draft version | ✅ | `department-schedule-panel.tsx` |
| Manual per-cell shift edit (draft / fork from published) | ✅ | `schedule-editor.ts`, `updateScheduleCellAction` |
| Validate + publish (blocking gate) | ✅ | `validateDepartmentScheduleAction`, `publishDepartmentDraft` |
| Departments nav link | ✅ | `departments/page.tsx` |

### Routes (AppShell)

| Path | Purpose |
|------|---------|
| `/org/[slug]/settings/shifts` | Org admin — shift type CRUD |
| `/org/[slug]/departments` | Staffing + schedule links |
| `/org/[slug]/departments/[deptId]/staffing` | Staffing requirements |
| `/org/[slug]/departments/[deptId]/schedule` | Month grid + Generate (managers) |
| `/org/[slug]/rules` | Rule builder MVP |
| `/org/[slug]/exceptions` | Exception list + create |

### Manual smoke (when DB + Clerk + solver configured)

1. Apply migrations: `npm run db:migrate`, then RLS `001`, `002`, `003`.
2. Configure `.env.local`: `DATABASE_URL`, `SOLVER_SERVICE_URL=http://localhost:8080`, `SOLVER_SERVICE_SECRET=dev-solver-secret`.
3. Start solver: `cd services/solver && uvicorn app.main:app --port 8080`.
4. As active dept manager → **Departments → Schedule → Generate**; grid fills after reload.
5. INFEASIBLE when staffing exceeds available employees (solver returns `solverStatus`).

## Blockers (unchanged for local dev)

| Blocker | Impact |
|---------|--------|
| Missing `DATABASE_URL` / `DATABASE_URL_DIRECT` | `db:migrate`, persistence, membership integration |
| Missing `CLERK_*` | Full auth on localhost; production has Vercel env |
| Missing `SOLVER_SERVICE_URL` | Generate fails until local Cloud Run substitute runs |

After `DATABASE_URL` is set: `npm run db:migrate`, then apply `drizzle/rls/001_tenant_policies.sql`, `002_scheduling_policies.sql`, and `003_solver_schedule_policies.sql`.

**This session:** `.env.local` present but `DATABASE_URL` not set — `db:migrate` skipped.

## Test results (actual)

| Date | Suite | Result |
|------|-------|--------|
| 2026-12-12 | Vitest | 33 pass, 1 skipped (`membership.integration.test.ts`) |
| 2026-12-12 | ESLint | Pass |
| 2026-12-12 | `next build` | Pass |
| 2026-12-12 | pytest (`services/solver`) | 3 pass |