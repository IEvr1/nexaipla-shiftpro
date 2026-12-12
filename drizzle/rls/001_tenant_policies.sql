-- Apply after initial schema migration. Runtime role: shiftpro_app (no BYPASSRLS).

ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE organization_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_department_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE department_manager_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Tenant isolation: organization_id must match session context.
CREATE POLICY org_isolation_employees ON employees
  USING (organization_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);

CREATE POLICY org_isolation_departments ON departments
  USING (organization_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);

CREATE POLICY org_isolation_locations ON locations
  USING (organization_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);

CREATE POLICY org_isolation_memberships ON memberships
  USING (organization_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);

CREATE POLICY org_isolation_dept_managers ON department_manager_assignments
  USING (organization_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);

CREATE POLICY org_isolation_emp_dept ON employee_department_assignments
  USING (
    EXISTS (
      SELECT 1 FROM employees e
      WHERE e.id = employee_department_assignments.employee_id
        AND e.organization_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid
    )
  );

CREATE POLICY org_isolation_settings ON organization_settings
  USING (organization_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);

CREATE POLICY org_isolation_audit ON audit_logs
  USING (
    organization_id IS NULL
    OR organization_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid
  );

-- organizations: members can read their org row via app layer; restrict direct select by id match.
CREATE POLICY org_isolation_organizations ON organizations
  USING (id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);