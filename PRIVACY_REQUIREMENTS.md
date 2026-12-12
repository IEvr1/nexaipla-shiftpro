# NexAIpla ShiftPro — Privacy Requirements

> Technical controls alone do **not** constitute GDPR compliance. This document lists product requirements and operational gaps.

## Data categories

| Category | Examples | Minimization |
|----------|----------|--------------|
| Identity | Name, email, phone | Employee-controlled fields where allowed |
| Employment | Contracts, skills | Required for scheduling |
| Scheduling | Shifts, absences | Sickness without diagnosis |
| Audit | IP hash, actor | Retention configurable |

## Roles and access

- Employees: own data; coworkers' absence **types** only, not discretionary reasons (configurable).
- Managers: department operational data.
- Org admins: HR administration; not platform-wide.
- Platform owner: no default employee PII access.

## Retention

- `organization_settings.data_retention_days` drives archival jobs (Phase 8).
- Export and deletion workflows for org offboarding.

## Regions

- Prefer **EU** regions for Neon and Vercel where available.

## Development data

- Synthetic fixtures only; no production employee copies on dev branches.

## User rights (product support)

- Data export (org admin)
- Account deletion request workflow via support + Clerk user deletion API

## Legal documentation (external)

- Privacy Policy and Terms on marketing site
- DPA with subprocessors (Clerk, Neon, Vercel, Stripe, GCP)

## Open items

- [ ] DPO appointment (customer/org responsibility)
- [ ] Cookie consent for analytics
- [ ] Records of processing activities template