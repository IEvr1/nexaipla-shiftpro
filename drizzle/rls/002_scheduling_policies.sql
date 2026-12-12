ALTER TABLE shift_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE shift_type_departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE staffing_requirements ENABLE ROW LEVEL SECURITY;
ALTER TABLE scheduling_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE scheduling_rule_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE rule_exceptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE absence_types ENABLE ROW LEVEL SECURITY;

CREATE POLICY org_isolation_shift_types ON shift_types
  USING (organization_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);

CREATE POLICY org_isolation_staffing ON staffing_requirements
  USING (organization_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);

CREATE POLICY org_isolation_scheduling_rules ON scheduling_rules
  USING (organization_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);

CREATE POLICY org_isolation_rule_exceptions ON rule_exceptions
  USING (organization_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);

CREATE POLICY org_isolation_absence_types ON absence_types
  USING (organization_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);

CREATE POLICY org_isolation_shift_type_dept ON shift_type_departments
  USING (
    EXISTS (
      SELECT 1 FROM shift_types st
      WHERE st.id = shift_type_departments.shift_type_id
        AND st.organization_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid
    )
  );

CREATE POLICY org_isolation_rule_versions ON scheduling_rule_versions
  USING (
    EXISTS (
      SELECT 1 FROM scheduling_rules r
      WHERE r.id = scheduling_rule_versions.scheduling_rule_id
        AND r.organization_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid
    )
  );