# NexAIpla ShiftPro — Authorization Matrix

Enforcement: **API/server actions** (primary) + **PostgreSQL RLS** (tenant boundary) + **UI gating** (UX only).

Legend: ✅ allowed · ❌ denied · ⚠️ allowed only with extra condition · 🔒 read-only

## Roles

| Role | Scope | Identifier |
|------|-------|------------|
| Platform Owner | Platform | `users.platform_role = platform_owner` |
| Organization Admin | Organization | `memberships.role = org_admin` |
| Department Manager | Department(s) | Active `department_manager_assignments` |
| Employee | Self (+ policy) | `memberships.role = employee` linked to `employees` |

**Composite rule:** Organization Admin **does not** receive manager powers unless they have an active manager assignment for that department.

## Resource × action matrix

### Platform

| Action | Platform Owner | Org Admin | Dept Manager | Employee |
|--------|----------------|-----------|--------------|----------|
| List/suspend organizations | ✅ | ❌ | ❌ | ❌ |
| View aggregate metrics | ✅ | ❌ | ❌ | ❌ |
| View org employee PII | ❌ default | — | — | — |
| Edit customer schedules | ❌ | ❌ | ❌ | ❌ |
| Platform config | ✅ | ❌ | ❌ | ❌ |

### Organization structure

| Action | Platform Owner | Org Admin | Dept Manager | Employee |
|--------|----------------|-----------|--------------|----------|
| Edit org profile/branding | ⚠️ support | ✅ | ❌ | ❌ |
| Manage locations/departments | ❌ | ✅ | ❌ | ❌ |
| Assign managers | ❌ | ✅ | ❌ | ❌ |
| Revoke manager assignment | ❌ | ✅ | ❌ | ❌ |
| Import/register employees | ❌ | ✅ | ❌ | ❌ |
| Manage subscriptions | ❌ | ✅ | 🔒 view dept | ❌ |
| Org policies (non-schedule) | ❌ | ✅ | ⚠️ dept rules | ❌ |
| View audit logs (org) | ⚠️ | ✅ | ⚠️ dept-only | ❌ |

### Scheduling

| Action | Platform Owner | Org Admin | Dept Manager | Employee |
|--------|----------------|-----------|--------------|----------|
| View draft schedule | ❌ | ⚠️ if manager | ✅ authorized dept | ❌ |
| View published schedule | ❌ | ✅ org | ✅ dept | ✅ self; dept if policy |
| Manual edit assignments | ❌ | ⚠️ active manager | ✅ authorized dept | ❌ |
| Lock/unlock assignments | ❌ | ⚠️ active manager | ✅ | ❌ |
| Run solver / rescheduling | ❌ | ⚠️ active manager | ✅ | ❌ |
| Publish schedule | ❌ | ⚠️ active manager | ✅ | ❌ |
| Configure staffing rules | ❌ | ✅ | ⚠️ dept-level | ❌ |
| Apply manual exceptions | ❌ | ⚠️ active manager | ✅ | ❌ |

### Employee self-service

| Action | Platform Owner | Org Admin | Dept Manager | Employee |
|--------|----------------|-----------|--------------|----------|
| Submit leave | ❌ | ❌ | ❌ | ✅ self |
| Report sickness | ❌ | ❌ | ❌ | ✅ self |
| Request shift swap | ❌ | ❌ | ❌ | ✅ self |
| Approve leave/swap | ❌ | ⚠️ if manager | ✅ | ❌ |
| Update contact info | ❌ | ✅ others | ❌ | ✅ permitted fields |
| Set own role/dept | ❌ | ❌ | ❌ | ❌ |

### Exports

| Action | Platform Owner | Org Admin | Dept Manager | Employee |
|--------|----------------|-----------|--------------|----------|
| Org data export | ⚠️ | ✅ | ❌ | ❌ |
| Dept schedule export | ❌ | ✅ | ✅ dept | ⚠️ personal ICS |
| Employee bulk export | ❌ | ✅ | ❌ | ❌ |

### Subscription lapse

| State | Org Admin | Dept Manager | Employee |
|-------|-----------|--------------|----------|
| Grace period | ✅ limited | scheduling ✅ | self-service ✅ |
| Expired | 🔒 read-only + exports per policy | 🔒 | 🔒 view published |

## Manager assignment enforcement

Server function: `requireActiveDepartmentManager(userId, departmentId, at?: Date)`

Checks:

1. User membership active in org owning department.
2. Row in `department_manager_assignments` with matching `user_id` + `department_id`.
3. `starts_at <= now()`, `revoked_at IS NULL`, `expires_at` null or future.
4. Optional: assignment_type allows action (e.g., deputy may match org policy).

**If no active manager:** block publish, manual edits, exception approval; allow sickness notifications and org admin structural changes.

## API authorization pattern

```text
1. authenticate() → clerkUserId
2. resolveUser(clerkUserId) → user
3. resolveOrganization(slug) → org
4. assertMembership(user, org) → membership
5. assertPermission(membership, action, resource)
6. if resource.departmentId → requireActiveDepartmentManager(...)
7. withTenantContext(org.id, () => db operation)
```

## Cross-tenant threats

| Threat | Control |
|--------|---------|
| IDOR on `/api/...?orgId=` | Ignore client orgId; use slug from path + membership |
| Export with guessed UUID | Same + RLS |
| Background job wrong tenant | Job payload includes org; re-verify at execution |
| Clerk org conflation | Do not use Clerk Organizations for tenancy |

## Testing obligations

See [TEST_PLAN.md](./TEST_PLAN.md) — authorization test suite mandatory before Phase 1 sign-off.