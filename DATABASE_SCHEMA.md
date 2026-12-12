# NexAIpla ShiftPro — Database Schema

ORM: Drizzle ORM  
Database: Neon PostgreSQL  
RLS: Enabled on all tenant-owned tables

## Conventions

- Primary keys: `uuid` (`gen_random_uuid()`).
- Timestamps: `timestamptz` UTC storage; display in org timezone.
- Soft delete: `deleted_at` where noted.
- Tenant column: `organization_id` on all tenant-owned rows.
- Composite uniqueness includes `organization_id` where applicable.

## Entity relationship (core)

```mermaid
erDiagram
  organizations ||--o{ locations : has
  organizations ||--o{ departments : has
  locations ||--o{ departments : contains
  organizations ||--o{ memberships : has
  users ||--o{ memberships : has
  organizations ||--o{ employees : employs
  departments ||--o{ department_manager_assignments : manages
  users ||--o{ department_manager_assignments : assigned
  employees ||--o{ employee_department_assignments : works_in
  departments ||--o{ shift_types : defines
  departments ||--o{ schedules : plans
  schedules ||--o{ schedule_versions : versions
  schedule_versions ||--o{ shift_assignments : contains
```

---

## Table definitions

### organizations

| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| slug | text UNIQUE | URL-safe |
| name | text | |
| industry_template | text | nullable |
| logo_url | text | nullable |
| subscription_id | uuid FK | → subscriptions |
| status | enum | active, suspended, trial |
| created_at | timestamptz | |
| updated_at | timestamptz | |

### organization_settings

| Column | Type | Notes |
|--------|------|-------|
| organization_id | uuid PK FK | |
| timezone | text | IANA |
| default_locale | text | en, el |
| calendar_settings | jsonb | week start, holidays source |
| branding | jsonb | colors, logo variants |
| employee_dept_schedule_visible | boolean | |
| data_retention_days | int | nullable |
| onboarding_step | int | wizard progress |
| onboarding_state | jsonb | saved wizard data |

### locations

| organization_id | uuid FK |
| name | text |
| address | jsonb |
| timezone | text | override optional |
| deleted_at | timestamptz |

### departments

| organization_id, location_id | FK |
| name | text |
| code | text | short code |
| deleted_at | timestamptz |

UNIQUE (`organization_id`, `code`)

### users

Links Clerk identity to platform user (not org-specific).

| clerk_user_id | text UNIQUE |
| email | text |
| display_name | text |
| platform_role | enum | none, platform_owner |
| created_at | timestamptz |

### memberships

| organization_id, user_id | composite PK |
| role | enum | org_admin, employee, ... |
| status | enum | active, invited, revoked |
| employee_id | uuid FK nullable | when role is employee |

### department_manager_assignments

| department_id | FK |
| user_id | FK |
| assignment_type | enum | primary, deputy, acting |
| starts_at | timestamptz |
| expires_at | timestamptz nullable |
| revoked_at | timestamptz nullable |
| revoked_by_user_id | uuid nullable |
| created_at | timestamptz |

Index: active assignments per department.

### employees

| organization_id | FK |
| employee_number | text |
| first_name, last_name | text |
| email | text nullable |
| phone | text nullable |
| clerk_user_id | text nullable | after link |
| schedulable_without_account | boolean default true |
| status | enum | active, inactive, pending |
| deleted_at | timestamptz |

UNIQUE (`organization_id`, `employee_number`)

### employee_department_assignments

| employee_id, department_id | |
| is_primary | boolean |
| eligible_for_scheduling | boolean |
| effective_from, effective_to | date |

### employee_invitations

| token_hash | text UNIQUE |
| organization_id, employee_id | FK |
| expires_at | timestamptz |
| used_at | timestamptz nullable |
| revoked_at | timestamptz nullable |
| single_use | boolean default true |

### employee_registration_requests

Open org registration approval queue.

### employee_contracts

| employee_id | FK |
| contract_type | enum | full_time, part_time, ... |
| weekly_hours | numeric |
| valid_from, valid_to | date |
| metadata | jsonb |

### employee_skills / employee_qualifications

Normalized skill catalog per org + assignments.

### employee_preferences / employee_availability

JSONB or normalized slots; availability uses `tstzrange` or slot table.

### shift_types

| organization_id | FK |
| code, name, color | |
| start_time, end_time | time | local reference |
| paid_minutes, break_minutes | int |
| is_overnight | boolean |
| departments | uuid[] or junction |
| metadata | jsonb |

### shift_requirements / staffing_requirements

Demand curves: by shift type, department, date pattern.

### scheduling_rules

| organization_id | FK |
| rule_type | text | catalog key |
| scope_type | enum | org, location, dept, employee, ... |
| scope_ids | jsonb | |
| classification | enum | mandatory_hard, configurable_hard, soft |
| priority | int |
| parameters | jsonb | validated by schema version |
| schema_version | int |
| effective_from, effective_to | date |
| is_active | boolean |

### scheduling_rule_versions

Immutable snapshots when rules change.

### rule_exceptions / recurring_exceptions

Manager-approved overrides linked to rule references.

### absence_types

Org-configurable catalog.

### employee_absences / leave_requests / shift_swap_requests

Workflow states + audit fields; sickness separate from discretionary leave.

### schedules

| department_id | FK |
| period_start, period_end | date |
| mode | enum | automatic, semi_automatic, manual |
| current_version_id | uuid nullable |

### schedule_versions

| schedule_id | FK |
| version_number | int |
| state | enum | draft, generating, ... published, superseded |
| created_by_user_id | FK |
| change_reason | text |
| snapshot_config_hash | text |
| published_at | timestamptz nullable |

### shift_assignments

| schedule_version_id | FK |
| employee_id | FK |
| shift_type_id | FK |
| starts_at, ends_at | timestamptz |
| department_id | FK |
| source | enum | solver, manual, import |

### locked_assignments

Prevents solver from moving assignment unless mandatory constraint violated.

### manual_overrides / override_approvals

Audit trail for permitted policy overrides.

### solver_jobs / solver_runs

| idempotency_key | text UNIQUE |
| status | enum | queued, running, completed, failed, cancelled |
| input_snapshot_id | uuid |
| result_payload | jsonb |
| solver_status | text | OPTIMAL, FEASIBLE, ... |

### validation_results

| schedule_version_id | FK |
| severity | enum | error, warning, preference |
| code | text |
| rule_type | text nullable |
| references | jsonb |
| message | text |

### replacement_requests

Smart rescheduling workflow.

### notifications

Idempotency key; user_id; payload minimal.

### subscriptions / billing_events

Stripe IDs; plan key; employee limit; grace period end.

### audit_logs

| organization_id nullable | platform events null org |
| actor_user_id | |
| action | text |
| resource_type, resource_id | |
| metadata | jsonb |
| ip_hash | text nullable |

---

## Row-Level Security (outline)

**Roles:**

- `shiftpro_migrate` — BYPASSRLS for migrations only (not used at runtime).
- `shiftpro_app` — RLS enforced.

**Policy pattern (example `employees`):**

```sql
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;

CREATE POLICY employees_tenant_isolation ON employees
  USING (organization_id = current_setting('app.current_org_id', true)::uuid);
```

**Platform owner:** separate connection policy or `app.is_platform_owner = true` for org list only — not employee PII by default.

**Department scope:** RLS ensures org isolation; department filtering remains in application layer for manager routes.

---

## Indexes (representative)

- `memberships (user_id, organization_id)`
- `department_manager_assignments (department_id) WHERE revoked_at IS NULL`
- `shift_assignments (schedule_version_id, starts_at)`
- `solver_jobs (organization_id, status, created_at)`

---

## Migration strategy

1. Drizzle SQL migrations in `drizzle/`.
2. RLS policies in dedicated migration files (raw SQL).
3. Seed: demo org + synthetic employees (dev only).

See implementation in `src/server/db/schema/` (Phase 1).