import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  time,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import {
  organizations,
  departments,
  employees,
  users,
} from "./core";
import {
  assignmentSourceEnum,
  ruleClassificationEnum,
  ruleScopeTypeEnum,
  scheduleModeEnum,
  scheduleVersionStateEnum,
  solverJobStatusEnum,
  staffingDayPatternEnum,
} from "./enums";

export const shiftTypes = pgTable(
  "shift_types",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    code: text("code").notNull(),
    name: text("name").notNull(),
    color: text("color").notNull().default("#0d9488"),
    startTime: time("start_time").notNull(),
    endTime: time("end_time").notNull(),
    paidMinutes: integer("paid_minutes").notNull().default(480),
    breakMinutes: integer("break_minutes").notNull().default(0),
    isOvernight: boolean("is_overnight").notNull().default(false),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("shift_types_org_code_unique").on(t.organizationId, t.code),
    index("shift_types_org_idx").on(t.organizationId),
  ],
);

export const shiftTypeDepartments = pgTable(
  "shift_type_departments",
  {
    shiftTypeId: uuid("shift_type_id")
      .notNull()
      .references(() => shiftTypes.id, { onDelete: "cascade" }),
    departmentId: uuid("department_id")
      .notNull()
      .references(() => departments.id, { onDelete: "cascade" }),
  },
  (t) => [
    primaryKey({ columns: [t.shiftTypeId, t.departmentId] }),
    index("shift_type_dept_department_idx").on(t.departmentId),
  ],
);

export const staffingRequirements = pgTable(
  "staffing_requirements",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    departmentId: uuid("department_id")
      .notNull()
      .references(() => departments.id, { onDelete: "cascade" }),
    shiftTypeId: uuid("shift_type_id")
      .notNull()
      .references(() => shiftTypes.id, { onDelete: "cascade" }),
    dayPattern: staffingDayPatternEnum("day_pattern").notNull().default("all"),
    minStaff: integer("min_staff").notNull().default(1),
    maxStaff: integer("max_staff"),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("staffing_req_unique").on(
      t.departmentId,
      t.shiftTypeId,
      t.dayPattern,
    ),
    index("staffing_req_org_idx").on(t.organizationId),
  ],
);

export const schedulingRules = pgTable(
  "scheduling_rules",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    ruleType: text("rule_type").notNull(),
    scopeType: ruleScopeTypeEnum("scope_type").notNull(),
    scopeIds: jsonb("scope_ids").$type<string[]>().notNull().default([]),
    classification: ruleClassificationEnum("classification").notNull(),
    priority: integer("priority").notNull().default(0),
    parameters: jsonb("parameters").$type<Record<string, unknown>>().notNull(),
    schemaVersion: integer("schema_version").notNull().default(1),
    effectiveFrom: date("effective_from"),
    effectiveTo: date("effective_to"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("scheduling_rules_org_idx").on(t.organizationId),
    index("scheduling_rules_type_idx").on(t.organizationId, t.ruleType),
  ],
);

export const schedulingRuleVersions = pgTable(
  "scheduling_rule_versions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    schedulingRuleId: uuid("scheduling_rule_id")
      .notNull()
      .references(() => schedulingRules.id, { onDelete: "cascade" }),
    versionNumber: integer("version_number").notNull(),
    parameters: jsonb("parameters").$type<Record<string, unknown>>().notNull(),
    classification: ruleClassificationEnum("classification").notNull(),
    createdByUserId: uuid("created_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("scheduling_rule_version_unique").on(
      t.schedulingRuleId,
      t.versionNumber,
    ),
  ],
);

export const ruleExceptions = pgTable(
  "rule_exceptions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    departmentId: uuid("department_id").references(() => departments.id, {
      onDelete: "set null",
    }),
    schedulingRuleId: uuid("scheduling_rule_id").references(
      () => schedulingRules.id,
      { onDelete: "set null" },
    ),
    exceptionType: text("exception_type").notNull(),
    title: text("title").notNull(),
    reason: text("reason"),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
    parameters: jsonb("parameters").$type<Record<string, unknown>>(),
    approvedByUserId: uuid("approved_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("rule_exceptions_org_idx").on(t.organizationId)],
);

export const schedules = pgTable(
  "schedules",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    departmentId: uuid("department_id")
      .notNull()
      .references(() => departments.id, { onDelete: "cascade" }),
    periodStart: date("period_start").notNull(),
    periodEnd: date("period_end").notNull(),
    mode: scheduleModeEnum("mode").notNull().default("automatic"),
    currentVersionId: uuid("current_version_id"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("schedules_dept_period_unique").on(
      t.departmentId,
      t.periodStart,
      t.periodEnd,
    ),
    index("schedules_org_idx").on(t.organizationId),
  ],
);

export const scheduleVersions = pgTable(
  "schedule_versions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    scheduleId: uuid("schedule_id")
      .notNull()
      .references(() => schedules.id, { onDelete: "cascade" }),
    versionNumber: integer("version_number").notNull(),
    state: scheduleVersionStateEnum("state").notNull().default("draft"),
    createdByUserId: uuid("created_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    changeReason: text("change_reason"),
    snapshotConfigHash: text("snapshot_config_hash"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("schedule_version_unique").on(t.scheduleId, t.versionNumber),
    index("schedule_versions_schedule_idx").on(t.scheduleId),
  ],
);

export const shiftAssignments = pgTable(
  "shift_assignments",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    scheduleVersionId: uuid("schedule_version_id")
      .notNull()
      .references(() => scheduleVersions.id, { onDelete: "cascade" }),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    employeeId: uuid("employee_id")
      .notNull()
      .references(() => employees.id, { onDelete: "cascade" }),
    shiftTypeId: uuid("shift_type_id")
      .notNull()
      .references(() => shiftTypes.id, { onDelete: "cascade" }),
    departmentId: uuid("department_id")
      .notNull()
      .references(() => departments.id, { onDelete: "cascade" }),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
    source: assignmentSourceEnum("source").notNull().default("manual"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("shift_assignments_version_idx").on(t.scheduleVersionId),
    index("shift_assignments_org_idx").on(t.organizationId),
    index("shift_assignments_employee_time_idx").on(
      t.employeeId,
      t.startsAt,
    ),
  ],
);

export const solverJobs = pgTable(
  "solver_jobs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    idempotencyKey: text("idempotency_key").notNull(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    departmentId: uuid("department_id")
      .notNull()
      .references(() => departments.id, { onDelete: "cascade" }),
    status: solverJobStatusEnum("status").notNull().default("queued"),
    solverStatus: text("solver_status"),
    inputSnapshot: jsonb("input_snapshot")
      .$type<Record<string, unknown>>()
      .notNull(),
    resultPayload: jsonb("result_payload").$type<Record<string, unknown>>(),
    timeLimitSeconds: integer("time_limit_seconds").notNull().default(120),
    errorMessage: text("error_message"),
    createdByUserId: uuid("created_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("solver_jobs_idempotency_unique").on(
      t.organizationId,
      t.idempotencyKey,
    ),
    index("solver_jobs_org_status_idx").on(
      t.organizationId,
      t.status,
      t.createdAt,
    ),
  ],
);

export const solverRuns = pgTable(
  "solver_runs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    solverJobId: uuid("solver_job_id")
      .notNull()
      .references(() => solverJobs.id, { onDelete: "cascade" }),
    solverStatus: text("solver_status").notNull(),
    resultPayload: jsonb("result_payload").$type<Record<string, unknown>>(),
    diagnostics: jsonb("diagnostics").$type<Record<string, unknown>>(),
    startedAt: timestamp("started_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
  },
  (t) => [index("solver_runs_job_idx").on(t.solverJobId)],
);

export const absenceTypes = pgTable(
  "absence_types",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    code: text("code").notNull(),
    name: text("name").notNull(),
    isPaid: boolean("is_paid").notNull().default(false),
    countsAsWorking: boolean("counts_as_working").notNull().default(false),
    color: text("color"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("absence_types_org_code_unique").on(t.organizationId, t.code),
    index("absence_types_org_idx").on(t.organizationId),
  ],
);