# NexAIpla ShiftPro — Deployment

## Environments

| Env | Hosting | Database | Clerk | Stripe |
|-----|---------|----------|-------|--------|
| Local | `npm run dev` | Neon branch or Docker Postgres | Dev instance | Test keys |
| Preview | Vercel preview | Neon branch | Dev | Test |
| Production | Vercel | Neon main (EU) | Production | **Requires authorization** |

## Vercel

1. Import GitHub repo.
2. Set environment variables from `.env.example`.
3. Enable Vercel Analytics.
4. `DATABASE_URL` — pooled Neon URL.
5. `DATABASE_URL_DIRECT` — migrations in CI only.

## Migrations

```bash
npm run db:generate
npm run db:migrate
```

Use direct connection for `db:migrate`. Never run migrations with app runtime role if it lacks DDL.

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