# NexAIpla ShiftPro — Deployment

## Environments

| Env | Hosting | Database | Clerk | Stripe |
|-----|---------|----------|-------|--------|
| Local | `npm run dev` | Neon branch or Docker Postgres | Dev instance | Test keys |
| Preview | Vercel preview | Neon branch | Dev | Test |
| Production | Vercel | Neon main (EU) | Production | **Requires authorization** |

## Live references (2026-12-12)

| Resource | URL |
|----------|-----|
| GitHub | https://github.com/IEvr1/nexaipla-shiftpro |
| Vercel project | https://vercel.com/evri-s-projects/shiftpro |
| Production | https://shiftpro-pi.vercel.app |

Set `NEXT_PUBLIC_APP_URL` to the production alias. In **Clerk** → configure allowed redirect URLs and sign-in origins for `shiftpro-pi.vercel.app` (and preview `*.vercel.app` if using previews).

**Deployment Protection:** Vercel may require authentication to view some deployment URLs; the public alias is intended for end users once Clerk/env are set.

## Vercel

1. Repo is connected: pushes to `master` trigger builds.
2. Set environment variables from `.env.example` (Production + Preview).
3. Vercel Analytics is included via `@vercel/analytics` in the app.
4. `DATABASE_URL` — pooled Neon URL.
5. `DATABASE_URL_DIRECT` — migrations (CI or local direct host).

## Migrations

From a machine with secrets (local `.env.local` or CI), using **`DATABASE_URL_DIRECT`**:

```bash
npm run db:migrate
```

Includes through `0003_massive_microchip.sql` (solver + schedule tables). Then apply RLS `001`–`003`: [scripts/apply-rls.md](./scripts/apply-rls.md).

Use direct connection for `db:migrate`. Never run migrations with app runtime role if it lacks DDL.

**Vercel:** set `DATABASE_URL` (pooled) and `DATABASE_URL_DIRECT` in project env, run migrate locally against the same Neon branch, or use a protected GitHub Action — do not embed direct URL in client builds.

## Post-deploy smoke (steps 2–5)

1. Sign in at production URL.
2. `/org/create` → new workspace.
3. `/org/{slug}/onboarding` → complete steps 1–4.
4. `/org/{slug}/employees` → add employee or CSV import.
5. `/org/{slug}/me` → employee view (membership required).
6. Phase 3: `/org/{slug}/settings/shifts`, `.../rules`, `.../exceptions`, `.../departments/{id}/staffing`.
7. Phase 4/5: `/org/{slug}/departments/{id}/schedule` → **Generate** (requires `SOLVER_SERVICE_*` pointing at a running solver).

## Solver (Phase 4)

1. Build container from `services/solver/Dockerfile`.
2. Deploy to Cloud Run with min instances ≥ 0 (configurable).
3. Set `SOLVER_SERVICE_URL` and `SOLVER_SERVICE_SECRET` on Vercel.

## RLS

Apply `drizzle/rls/*.sql` after schema migrations.

## Pre-production checklist

- [ ] Cross-tenant tests pass
- [ ] Secrets rotated
- [ ] Stripe webhooks verified (test)
- [ ] Backup/restore tested on Neon
- [ ] Legal pages published