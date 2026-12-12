# NexAIpla ShiftPro — Test Results

## Last run — 2026-12-12

| Suite | Environment | Result | Notes |
|-------|-------------|--------|-------|
| `npm run test` | Local, no `DATABASE_URL` | **21 pass, 1 skip** | `membership.integration.test.ts` skipped |
| `npm run lint` | Local | Pass | |
| `npm run build` | Local, `.env.local` partial | Pass | |
| `npm run db:migrate` | Local | **Blocked** | Empty Drizzle URL |
| Playwright `audit-screenshots` | vs production URL | 12/12 pass | |

### Vitest files

| File | Tests |
|------|-------|
| `rbac.test.ts` | 6 |
| `org-slug.test.ts` | 5 |
| `membership-access.test.ts` | 3 |
| `app-nav.test.ts` | 3 |
| `tokens.test.ts` | 3 |
| `membership.integration.test.ts` | 1 skip + 1 pass |

## Scheduling stress tests

| 2026-12-12 | pytest solver | local Windows | 3 pass | `services/solver` MVP |