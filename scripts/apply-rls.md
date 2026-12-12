# Apply RLS tenant policies (manual)

After `npm run db:migrate` against Neon:

```bash
psql "$DATABASE_URL_DIRECT" -f drizzle/rls/001_tenant_policies.sql
```

Verify:

```sql
SELECT tablename, rowsecurity FROM pg_tables
WHERE schemaname = 'public' AND tablename IN ('organizations','employees','memberships');
```

Runtime queries must set session context (future middleware):

```sql
SET LOCAL app.current_org_id = '<organization-uuid>';
```