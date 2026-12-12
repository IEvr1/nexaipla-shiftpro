ALTER TABLE schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE schedule_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE shift_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE solver_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE solver_runs ENABLE ROW LEVEL SECURITY;

CREATE POLICY org_isolation_schedules ON schedules
  USING (organization_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);

CREATE POLICY org_isolation_schedule_versions ON schedule_versions
  USING (
    EXISTS (
      SELECT 1 FROM schedules s
      WHERE s.id = schedule_versions.schedule_id
        AND s.organization_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid
    )
  );

CREATE POLICY org_isolation_shift_assignments ON shift_assignments
  USING (organization_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);

CREATE POLICY org_isolation_solver_jobs ON solver_jobs
  USING (organization_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid);

CREATE POLICY org_isolation_solver_runs ON solver_runs
  USING (
    EXISTS (
      SELECT 1 FROM solver_jobs j
      WHERE j.id = solver_runs.solver_job_id
        AND j.organization_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid
    )
  );