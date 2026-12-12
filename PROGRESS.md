# NexAIpla ShiftPro — Progress Log

Last updated: 2026-12-12

**Frontend:** Phase UI-1 marketing · Phase UI-2 app shell — see [UI_PROGRESS.md](./UI_PROGRESS.md).

**Deploy:** GitHub [nexaipla-shiftpro](https://github.com/IEvr1/nexaipla-shiftpro) · Vercel [shiftpro-pi.vercel.app](https://shiftpro-pi.vercel.app)

## Current phase

**Phase 0** — ✅ Complete  
**Phase 1** — ✅ Complete (code); ⏳ Neon migrate/RLS apply in target env  
**Phase 2** — ✅ MVP employees/invites/import (code)  
**Phase 3** — ✅ Scheduling foundation (code); ⏳ DB migrate when `DATABASE_URL` set

## Step 6 — Phase 3 scheduling foundation ✅

| Item | Status | Evidence |
|------|--------|----------|
| Drizzle scheduling tables | ✅ | `src/server/db/schema/scheduling.ts` |
| Migration SQL | ✅ | `drizzle/0002_overjoyed_boomerang.sql` |
| RLS policies (scheduling) | ✅ | `drizzle/rls/002_scheduling_policies.sql` |
| Zod validators | ✅ | `src/server/scheduling/validators.ts` |
| Rule parameter schemas + stubs | ✅ | `src/server/scheduling/rule-schemas/*` |
| Server actions | ✅ | `shift-types`, `staffing`, `scheduling-rules`, `rule-exceptions` |
| UI routes | ✅ | See manual smoke below |
| Vitest (scheduling) | ✅ | `rule-schemas.test.ts`, `validators.test.ts`, `scheduling-access.test.ts` |
| i18n en/el keys | ✅ | `scheduling.*` in `src/i18n/messages/` |
| `npm run test` / lint / build | ✅ | 30 pass, 1 skipped integration; build pass |

### Routes (AppShell)

| Path | Purpose |
|------|---------|
| `/org/[slug]/settings/shifts` | Org admin — shift type CRUD |
| `/org/[slug]/departments` | Links to per-dept staffing |
| `/org/[slug]/departments/[deptId]/staffing` | Staffing requirements |
| `/org/[slug]/rules` | Rule builder MVP (3 catalog types) |
| `/org/[slug]/exceptions` | Exception list + create |

### Manual smoke (when DB + Clerk configured)

1. Sign in → open org workspace with `org_admin` membership.
2. **Settings → Shift types** — create `DAY` shift (08:00–16:00), assign departments if present.
3. **Departments** — open **Staffing** for a department; add weekday min staff for `DAY`.
4. **Rules** — add `min_rest_between_shifts` (org scope); list shows saved row.
5. **Exceptions** — create dated exception; appears in list.
6. As employee (non-manager): Rules/Exceptions nav hidden or redirects to overview.

### Phase 4 (not in this step)

- OR-Tools solver · full validation pipeline · publish gate · schedule editor

## Blockers (unchanged for local dev)

| Blocker | Impact |
|---------|--------|
| Missing `DATABASE_URL` / `DATABASE_URL_DIRECT` | `db:migrate`, persistence, membership integration |
| Missing `CLERK_*` | Full auth on localhost; production has Vercel env |

After `DATABASE_URL` is set: `npm run db:migrate`, then apply `drizzle/rls/001_tenant_policies.sql` and `002_scheduling_policies.sql`.

## Test results (actual)

| Date | Suite | Result |
|------|-------|--------|
| 2026-12-12 | Vitest | 30 pass, 1 skipped (`membership.integration.test.ts`) |
| 2026-12-12 | ESLint | Pass |
| 2026-12-12 | `next build` | Pass |