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

4. Apply RLS SQL manually after migrations:

   `drizzle/rls/001_tenant_policies.sql`

5. Tests:

   ```bash
   npm test
   npm run lint
   ```

## Project status

**Phase 0** documentation complete. **Phase 1** foundation in progress (see [PROGRESS.md](./PROGRESS.md)). **Marketing (UI-1)** is deployed at [shiftpro-pi.vercel.app](https://shiftpro-pi.vercel.app). Source: [github.com/IEvr1/nexaipla-shiftpro](https://github.com/IEvr1/nexaipla-shiftpro). Features are not production-ready until acceptance criteria in the master specification are met.

## Synthetic data

Use generated employees only in development. Do not copy production HR data into dev branches.