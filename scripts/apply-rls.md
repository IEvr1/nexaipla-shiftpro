# Apply RLS tenant policies (manual)

After `npm run db:migrate` against Neon:

```bash
psql "$DATABASE_URL_DIRECT" -f drizzle/rls/001_tenant_policies.sql
psql "$DATABASE_URL_DIRECT" -f drizzle/rls/002_scheduling_policies.sql
psql "$DATABASE_URL_DIRECT" -f drizzle/rls/003_solver_schedule_policies.sql
```

After Phase 3 scheduling tables (`0002_overjoyed_boomerang.sql`), apply **002** so shift types, rules, and exceptions are tenant-isolated.

Verify:

```sql
SELECT tablename, rowsecurity FROM pg_tables
WHERE schemaname = 'public' AND tablename IN (
  'organizations','employees','memberships',
  'shift_types','scheduling_rules','rule_exceptions'
);
```

Runtime queries must set session context (future middleware):

```sql
SET LOCAL app.current_org_id = '<organization-uuid>';
```