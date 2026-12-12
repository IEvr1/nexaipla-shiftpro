# NexAIpla ShiftPro — Master Specification (Reference)

**Version:** 1.0.0  
**Source:** Product development command (2026-12-12)

This file summarizes the authoritative product brief. Detailed engineering artifacts live in companion docs.

## Product

**NexAIpla ShiftPro** — multi-tenant workforce scheduling SaaS for hospitals, clinics, nursing homes, hotels, security, restaurants, retail, and other shift-based organizations.

One shared application and configurable scheduling engine (no per-customer forks).

## Mandatory stack

Next.js · Tailwind · shadcn/ui · Neon PostgreSQL · Drizzle · Clerk · app RBAC + RLS · Vercel · Python/FastAPI/OR-Tools on Cloud Run · Stripe · Vercel Analytics · PWA-responsive · en/el · Vitest · Playwright · Pytest.

**Not** Supabase. Clerk is authentication only.

## Tenancy

`Platform → Organization → Location → Department → Employees`

URLs: `shiftpro.nexaipla.com/org/{slug}`

## Roles

Platform owner · Organization admin · Department manager (assignment-gated) · Employee.

## Core capabilities (phased)

1. Foundation — tenancy, managers, security  
2. Employees — onboarding, import, invitations  
3. Rules — shift types, rule builder, exceptions  
4. Solver — async jobs, validation  
5. UI — manual editor, versioning, publish  
6. Rescheduling — sickness, repair  
7. Commercial — Stripe test, exports, i18n  
8. Production — stress tests, pilot  

## Rule system

68 catalogued rule types (see [RULE_CATALOG.md](./RULE_CATALOG.md)); three classifications (mandatory hard, configurable hard, soft); deterministic precedence; independent validator.

## Definition of done

Tenant isolation verified · manager gating · versioning · invalid schedules cannot publish · subscription enforcement (test) · documented stress results · pilot workflows validated.

## Execution

Incremental phases with tests and documentation updates. No live billing or production deploy without explicit authorization.

Full narrative requirements were provided in the initial development command; keep [PROGRESS.md](./PROGRESS.md) synchronized with implementation.