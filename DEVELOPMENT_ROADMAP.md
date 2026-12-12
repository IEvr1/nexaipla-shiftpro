# NexAIpla ShiftPro — Development Roadmap

## Phase 0 — Architecture and specification ✅ (2026-12-12)

**Deliverables:** Documentation suite, risks, acceptance criteria.  
**Exit:** Stakeholder acknowledgment of legal-rule drafts; repo scaffold started.

## Phase 1 — SaaS foundation (current)

**Goal:** Authenticated multi-tenant shell with org CRUD, departments, manager assignments, Drizzle schema, initial RLS SQL, authorization helpers.

| ID | Task | Acceptance |
|----|------|------------|
| 1.1 | Next.js + Tailwind + shadcn | Builds; lint clean |
| 1.2 | Clerk middleware | Protected `/org/*` routes |
| 1.3 | Drizzle + Neon | Migrations apply on dev DB |
| 1.4 | Core tables | organizations → manager_assignments |
| 1.5 | Org onboarding wizard stub | Steps persisted in JSONB |
| 1.6 | RBAC helpers | Unit tests for role matrix |
| 1.7 | RLS policies v1 | Cross-tenant query test fails |

## Phase 2 — Employee management

Invitations, import, contracts, qualifications, employee dashboard MVP.

## Phase 3 — Scheduling foundation

Shift types, staffing, rule builder UI, core rules, exceptions.

## Phase 4 — Scheduling engine

FastAPI + OR-Tools, async jobs, validation parity, stress tests recorded.

## Phase 5 — Scheduling interface

Manual editor, versioning, publish workflow.

## Phase 6 — Smart rescheduling

Sickness, repair, replacement options.

## Phase 7 — Commercial

Stripe test mode, landing page, notifications, exports, i18n complete.

## Phase 8 — Production readiness

Full regression, security review, deployment runbooks, pilot.

---

## Risks and blockers

| ID | Risk | Severity | Mitigation |
|----|------|----------|------------|
| R1 | Legal working-time templates | High | Draft only; legal sign-off |
| R2 | RLS + serverless pooling | High | Transaction-scoped SET LOCAL; tests |
| R3 | Solver scale 500×31 | Medium | Time limits, decomposition |
| R4 | Excel-like editor complexity | Medium | Phased features; virtualization |
| R5 | Missing Neon/Clerk credentials | Medium | Local dev; documented `.env` |
| R6 | Stripe live activation | Low | Test mode until authorized |

## Unresolved business rules

- Enterprise pricing workflow (manual sales).
- Leave entitlement balances (external vs built-in model).
- Exact Greece/Cyprus mandatory rule parameters (legal review).

## Technical dependencies

| Dependency | Required phase | Status |
|------------|----------------|--------|
| Neon project | 1 | User-provided |
| Clerk application | 1 | User-provided or `clerk init` |
| Vercel project | 1 | Optional for preview |
| GCP project + Cloud Run | 4 | Not started |
| Stripe test account | 7 | Not started |