# NexAIpla ShiftPro — Progress Log

Last updated: 2026-12-12

**Frontend:** Phase UI-1 marketing · Phase UI-2 app shell — see [UI_PROGRESS.md](./UI_PROGRESS.md).

**Deploy:** GitHub [nexaipla-shiftpro](https://github.com/IEvr1/nexaipla-shiftpro) · Vercel [shiftpro-pi.vercel.app](https://shiftpro-pi.vercel.app)

## Current phase

**Phase 0** — ✅ Complete  
**Phase 1** — ✅ Complete (code); ⏳ Neon migrate/RLS apply in target env  
**Phase 2** — ✅ MVP employees/invites/import (code)

## Step 2 — Phase 1 backend foundation ✅

| Item | Status | Evidence |
|------|--------|----------|
| `.env.local` DATABASE_URL | ⏳ Blocker | Only `VERCEL_OIDC_TOKEN` present locally |
| `npm run db:migrate` | ⏳ Skipped | `drizzle-kit migrate` — empty `url` |
| RLS SQL | ✅ Documented | `scripts/apply-rls.md` + `drizzle/rls/001_tenant_policies.sql` |
| Org create + membership | ✅ | `createOrganizationAction`, `createOrganizationWithAdmin` |
| `ensureUserFromClerk()` | ✅ | `src/server/users/ensure-user.ts`, `POST /api/users/sync` |
| `/org/[slug]` layout guards | ✅ | slug → org, membership, `notFound` / forbidden |
| Slug + membership tests | ✅ | `org-slug.test.ts`, `membership-access.test.ts` |
| `npm run test` / lint / build | ✅ | 21 pass, 1 skipped integration; build pass |

## Step 5 — Phase 2 employees ✅ (MVP)

| Item | Status |
|------|--------|
| Employee directory + search | ✅ `/org/[slug]/employees` |
| Add employee | ✅ `/employees/new` |
| Invitations table + migration | ✅ `0001_employee_invitations.sql` |
| Invite link (hashed token) | ✅ `src/server/invitations/tokens.ts` + tests |
| CSV template + import UI | ✅ API template + client preview/commit |
| Employee mobile `/me` | ✅ Synthetic week stub, read-only |

## Blockers (unchanged for local dev)

| Blocker | Impact |
|---------|--------|
| Missing `DATABASE_URL` / `DATABASE_URL_DIRECT` | Migrate, membership, CRUD run in preview/demo mode |
| Missing `CLERK_*` | Full auth on localhost; production has Vercel env |

### SQL smoke (when DB available)

```sql
SELECT o.slug, m.role, m.status
FROM organizations o
JOIN memberships m ON m.organization_id = o.id
LIMIT 5;
```

## Test results (actual)

| Date | Suite | Result |
|------|-------|--------|
| 2026-12-12 | Vitest | 21 pass, 1 skipped (`membership.integration.test.ts`) |
| 2026-12-12 | ESLint | Pass |
| 2026-12-12 | `next build` | Pass |
| 2026-12-12 | Playwright audit | 12/12 screenshots |

## Recommended Step 6

Phase 3 scheduling foundation: shift types schema, staffing requirements UI stub, wire department-scoped schedule read model (no edit toolbar until manager assignment).