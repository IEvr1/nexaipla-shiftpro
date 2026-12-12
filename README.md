# NexAIpla ShiftPro

Production-oriented, multi-tenant workforce scheduling and shift management SaaS.

## Stack

- **Web:** Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Data:** Neon PostgreSQL, Drizzle ORM, row-level security
- **Auth:** Clerk (identity only — orgs/roles in Postgres)
- **Solver:** Python, FastAPI, OR-Tools CP-SAT on Cloud Run (Phase 4+)
- **Billing:** Stripe (test mode until authorized)
- **Hosting:** Vercel

## Documentation

| Document | Purpose |
|----------|---------|
| [MASTER_SPECIFICATION.md](./MASTER_SPECIFICATION.md) | Product brief reference |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | System design |
| [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) | Tables and RLS |
| [AUTHORIZATION_MATRIX.md](./AUTHORIZATION_MATRIX.md) | RBAC |
| [RULE_CATALOG.md](./RULE_CATALOG.md) | 60+ rule types |
| [DEVELOPMENT_ROADMAP.md](./DEVELOPMENT_ROADMAP.md) | Backend phases |
| [FRONTEND_ROADMAP.md](./FRONTEND_ROADMAP.md) | UI phases UI-0–UI-5 |
| [UI_DESIGN_SYSTEM.md](./UI_DESIGN_SYSTEM.md) | Brand, tokens, components |
| [PROGRESS.md](./PROGRESS.md) | Backend progress |
| [UI_PROGRESS.md](./UI_PROGRESS.md) | Frontend progress |
| [UI_AUDIT_REPORT.md](./UI_AUDIT_REPORT.md) | UI scores + screenshot index |

## Local development

1. Copy environment variables:

   ```bash
   cp .env.example .env.local
   ```

2. Add [Clerk](https://clerk.com) keys and [Neon](https://neon.tech) `DATABASE_URL` / `DATABASE_URL_DIRECT`.

3. Install and run:

   ```bash
   npm install
   npm run db:generate
   npm run db:migrate
   npm run dev
   ```

4. Apply Drizzle migrations (`0000`–`0003`), then RLS `001`–`003` — see [scripts/apply-rls.md](./scripts/apply-rls.md).

   **Solver (local):** see [services/solver/README.md](./services/solver/README.md). Set `SOLVER_SERVICE_URL` and `SOLVER_SERVICE_SECRET` in `.env.local`.

5. Tests:

   ```bash
   npm test
   npm run lint
   npm run test:audit-screenshots   # optional; hits production URL
   ```

## Authenticated app (after Clerk + Neon)

| Route | Purpose |
|-------|---------|
| `/org/create` | Create workspace |
| `/org/{slug}/overview` | Org dashboard |
| `/org/{slug}/onboarding` | Setup wizard (steps 1–4) |
| `/org/{slug}/employees` | Directory, invites, CSV import |
| `/org/{slug}/me` | Employee mobile view |
| `/org/{slug}/settings/shifts` | Shift types (org admin) |
| `/org/{slug}/departments/{id}/staffing` | Staffing requirements |
| `/org/{slug}/rules` | Scheduling rules MVP |
| `/org/{slug}/exceptions` | Manual exceptions |
| `/org/{slug}/departments/{id}/schedule` | Month grid + Generate (dept manager) |

Without `DATABASE_URL` / Clerk keys, org features run in preview mode or fail auth — configure `.env.local` and Vercel env vars.

## Project status

**Phase 3** scheduling foundation (shift types, staffing, rules MVP) is on `master` — see [PROGRESS.md](./PROGRESS.md). **Production** still requires `npm run db:migrate` + RLS on Neon and Clerk env on Vercel: [shiftpro-pi.vercel.app](https://shiftpro-pi.vercel.app). Source: [github.com/IEvr1/nexaipla-shiftpro](https://github.com/IEvr1/nexaipla-shiftpro).

## Synthetic data

Use generated employees only in development. Do not copy production HR data into dev branches.