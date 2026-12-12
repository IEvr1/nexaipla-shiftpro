# NexAIpla ShiftPro — Security

## Authentication

- **Clerk** for sign-in/sign-up, session tokens, OAuth.
- Application `users` table maps `clerk_user_id` → internal UUID.
- No organization tenancy in Clerk Organizations.

## Authorization

- Server-side RBAC per [AUTHORIZATION_MATRIX.md](./AUTHORIZATION_MATRIX.md).
- Department manager assignments enforced on every scheduling mutation.
- Platform owner routes separated under `/platform` with additional role check.

## Tenant isolation

- PostgreSQL **RLS** on tenant tables using `app.current_org_id`.
- Runtime DB user **cannot** bypass RLS.
- Migration role used only in CI/migration pipeline.

## Input validation

- Zod schemas on all API inputs.
- No arbitrary SQL or user code execution in rule engine.
- Rule parameters validated against versioned JSON schemas.

## API security

- Rate limiting on auth and invitation endpoints (Vercel Firewall / middleware — Phase 7 hardening).
- CSRF: Server Actions + SameSite cookies (Clerk defaults).
- Service-to-service: signed JWT for solver callbacks.

## Secrets

- Stored in Vercel environment variables.
- Never committed; `.env` gitignored; `.env.example` documents keys only.
- Separate `DATABASE_URL` (pooled) and `DATABASE_URL_DIRECT` (migrations).

## Invitation tokens

- Store **hash** only (SHA-256); single-use; expiry; constant-time comparison.
- Bind to `organization_id` + `employee_id`.

## Audit

- `audit_logs` for sensitive actions (manager assignment, publish, export, subscription).

## Data minimization

- Sickness flow: no medical diagnosis fields.
- Absence reasons restricted by role.

## Dependency hygiene

- `npm audit` in CI; pin major versions.

## Outstanding (not claimed as complete)

- Formal penetration test
- GDPR DPIA / legal sign-off (see PRIVACY_REQUIREMENTS.md)
- mTLS for solver (optional hardening)