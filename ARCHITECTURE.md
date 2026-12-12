# NexAIpla ShiftPro — System Architecture

Version: 0.1.0 (Phase 0)  
Last updated: 2026-12-12

## 1. Purpose

NexAIpla ShiftPro is a **multi-tenant** workforce scheduling SaaS. One deployed application serves many subscribing organizations with strict tenant isolation, configurable scheduling rules, and a shared OR-Tools-based solver.

## 2. High-level topology

```mermaid
flowchart TB
  subgraph clients [Clients]
    Web[Next.js PWA - Vercel]
    Mgr[Department Manager Desktop]
    Emp[Employee Mobile Web]
  end

  subgraph vercel [Vercel]
    App[Next.js App Router]
    API[Route Handlers / Server Actions]
    Jobs[Vercel Cron / Queue - future]
  end

  subgraph data [Data - EU preferred]
    Neon[(Neon PostgreSQL + RLS)]
    Blob[Vercel Blob - exports optional]
  end

  subgraph auth [Auth]
    Clerk[Clerk - identity only]
  end

  subgraph solver [Scheduling]
    CR[Cloud Run - FastAPI]
    OR[OR-Tools CP-SAT]
  end

  subgraph billing [Billing]
    Stripe[Stripe Billing - test mode]
  end

  Web --> App
  Mgr --> App
  Emp --> App
  App --> Clerk
  App --> Neon
  API --> Neon
  API --> CR
  CR --> OR
  API --> Stripe
  Clerk -.->|webhooks sync users| API
  Stripe -.->|webhooks| API
```

## 3. Architectural principles

| Principle | Implementation |
|-----------|----------------|
| Single codebase, configurable engine | Rule catalog + JSONB configs; no per-customer forks |
| Clerk = authentication only | Organizations, roles, employees in Neon |
| Defense in depth | App RBAC + PostgreSQL RLS + service auth for solver |
| Never trust client tenant IDs | Resolve org from session + membership; validate every mutation |
| Immutable published schedules | Versioned `schedule_versions`; publish creates new version |
| Solver ≠ validator | Independent validation service/module before publish |
| Async heavy work | `solver_jobs` queue; idempotent job keys |

## 4. Multi-tenant model

**Hierarchy:** Platform → Organization → Location → Department → Employees

**URL patterns:**

- `shiftpro.nexaipla.com` — marketing + auth
- `shiftpro.nexaipla.com/org/{slug}` — org workspace (settings, admin)
- `shiftpro.nexaipla.com/org/{slug}/dept/{deptId}` — manager scheduling (authorized only)

**Tenant key:** `organizations.id` (UUID). Slug is unique globally for routing; all FKs use UUID.

**Tenant context propagation:**

1. Authenticate via Clerk (`userId`).
2. Load `users` row linked to Clerk ID.
3. Load `memberships` for requested org slug; reject if none.
4. Set PostgreSQL session variable `app.current_org_id` (and optionally `app.current_user_id`) on a **dedicated connection** per request for RLS.
5. Application layer enforces department-scoped actions via `department_manager_assignments`.

**Connection pooling note:** Use Neon pooled URL for serverless; set `SET LOCAL app.current_org_id = '...'` inside transactions. For RLS with PgBouncer transaction mode, prefer short transactions or Neon's guidance for session variables.

## 5. Application layers (Next.js)

| Layer | Responsibility |
|-------|----------------|
| `app/(marketing)` | Landing, pricing, legal, demo |
| `app/(auth)` | Clerk sign-in/up |
| `app/(platform)` | Platform owner console |
| `app/org/[slug]/*` | Tenant-scoped UI |
| `src/server/db` | Drizzle + migrations |
| `src/server/auth` | Clerk session + RBAC |
| `src/server/tenancy` | Org resolution, RLS context |
| `src/server/scheduling` | Rules, assignments, jobs client |
| `src/lib/validators` | Zod for API inputs |
| `src/i18n` | en / el messages |

## 6. Authorization overview

Four primary roles (see [AUTHORIZATION_MATRIX.md](./AUTHORIZATION_MATRIX.md)):

- **Platform owner** — org lifecycle, metrics; no default PII/schedule edit
- **Organization admin** — structure, employees, billing; **not** schedule edit unless active dept manager
- **Department manager** — scheduling, exceptions, publish (active assignment only)
- **Employee** — self-service; no schedule mutations

**Manager assignment gate:** All manual schedule operations require a row in `department_manager_assignments` where `revoked_at IS NULL`, `starts_at <= now()`, and (`expires_at IS NULL` OR `expires_at > now()`).

## 7. Scheduling pipeline

```mermaid
sequenceDiagram
  participant M as Manager UI
  participant API as Next.js API
  participant DB as Neon
  participant S as Solver FastAPI
  participant V as Validator

  M->>API: Start generation (mode auto/semi/manual)
  API->>API: AuthZ + entitlement check
  API->>DB: Insert solver_job + snapshot config
  API->>S: POST /solve (service JWT)
  S->>S: Compile rules → CP-SAT
  S->>API: Callback / poll: candidate assignments
  API->>V: Validate independently
  V->>API: Structured results
  API->>DB: schedule_version draft + validation_results
  M->>API: Approve publish
  API->>V: Re-validate blocking errors
  API->>DB: Immutable published version
```

## 8. Rule system

- **Storage:** `scheduling_rules` + `scheduling_rule_versions` (JSONB + schema version).
- **UI:** Dynamic rule builder (typed components per rule type).
- **Execution:** Python registry maps `rule_type` → constraint builder + validator check.
- **Classification:** Non-overridable hard, configurable hard, soft (see RULE_CATALOG.md).

## 9. External services

| Service | Phase | Notes |
|---------|-------|-------|
| Clerk | 1 | Sessions, OAuth; webhooks for user lifecycle |
| Neon | 1 | Primary datastore; RLS |
| Vercel | 1 | Hosting, Analytics |
| Cloud Run | 4 | Solver API; min instances configurable |
| Stripe | 7 | Test mode; configurable price IDs via env/config table |
| Email | 7 | Resend/Postmark TBD; in-app first |

## 10. Security boundaries

- **Public:** marketing, Clerk routes
- **Authenticated:** all org routes
- **Service:** solver ↔ app via signed JWT + allowlisted issuer
- **Secrets:** Vercel env only; separate migration DB role

## 11. Localization

- `next-intl` or equivalent for en/el
- Org-level default language in `organization_settings`
- Timezone-aware scheduling via `timestamptz` + org timezone IANA string

## 12. PWA

- Web app manifest + service worker (Phase 7)
- Mobile-first employee dashboard

## 13. Repository layout

```
shiftpro/
  apps/web/          # Next.js (initially at repo root)
  services/solver/   # FastAPI + OR-Tools (Phase 4)
  packages/shared/   # Shared types, rule schemas (optional monorepo later)
  docs/              # Architecture copies / ADRs
```

**Phase 1 note:** Monorepo split deferred; solver added under `services/solver` when started.

## 14. Risks and mitigations

| Risk | Mitigation |
|------|------------|
| RLS bypass via wrong DB role | Separate `shiftpro_migrate` vs `shiftpro_app` roles; integration tests |
| Manager expiry not enforced | DB trigger + API middleware double-check |
| Solver timeout vs infeasible | Distinct statuses; never conflate |
| Legal rule claims | Templates marked draft; jurisdiction metadata |
| Large instances (500×31) | Time limits, decomposition by department, documented benchmarks |
| Cross-tenant IDOR | Central `authorizeOrgResource()` helper; fuzz tests |

## 15. Acceptance criteria (Phase 0)

- [x] Architecture documented
- [x] Schema and auth matrix defined
- [x] Rule catalog ≥ 60 types specified
- [x] Roadmap and test plan published
- [ ] Stakeholder review of legal-rule assumptions (open)