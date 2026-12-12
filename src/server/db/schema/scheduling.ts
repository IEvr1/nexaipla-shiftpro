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
  users,
} from "./core";
import {
  ruleClassificationEnum,
  ruleScopeTypeEnum,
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