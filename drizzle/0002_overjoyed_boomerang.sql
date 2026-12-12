CREATE TYPE "public"."rule_classification" AS ENUM('mandatory_hard', 'configurable_hard', 'soft');--> statement-breakpoint
CREATE TYPE "public"."rule_scope_type" AS ENUM('organization', 'location', 'department', 'employee');--> statement-breakpoint
CREATE TYPE "public"."staffing_day_pattern" AS ENUM('all', 'weekdays', 'weekend', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun');--> statement-breakpoint
CREATE TABLE "absence_types" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"is_paid" boolean DEFAULT false NOT NULL,
	"counts_as_working" boolean DEFAULT false NOT NULL,
	"color" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rule_exceptions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"department_id" uuid,
	"scheduling_rule_id" uuid,
	"exception_type" text NOT NULL,
	"title" text NOT NULL,
	"reason" text,
	"starts_at" timestamp with time zone NOT NULL,
	"ends_at" timestamp with time zone NOT NULL,
	"parameters" jsonb,
	"approved_by_user_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "scheduling_rules" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"rule_type" text NOT NULL,
	"scope_type" "rule_scope_type" NOT NULL,
	"scope_ids" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"classification" "rule_classification" NOT NULL,
	"priority" integer DEFAULT 0 NOT NULL,
	"parameters" jsonb NOT NULL,
	"schema_version" integer DEFAULT 1 NOT NULL,
	"effective_from" date,
	"effective_to" date,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "scheduling_rule_versions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"scheduling_rule_id" uuid NOT NULL,
	"version_number" integer NOT NULL,
	"parameters" jsonb NOT NULL,
	"classification" "rule_classification" NOT NULL,
	"created_by_user_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "shift_types" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"color" text DEFAULT '#0d9488' NOT NULL,
	"start_time" time NOT NULL,
	"end_time" time NOT NULL,
	"paid_minutes" integer DEFAULT 480 NOT NULL,
	"break_minutes" integer DEFAULT 0 NOT NULL,
	"is_overnight" boolean DEFAULT false NOT NULL,
	"metadata" jsonb,
	"deleted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "shift_type_departments" (
	"shift_type_id" uuid NOT NULL,
	"department_id" uuid NOT NULL,
	CONSTRAINT "shift_type_departments_shift_type_id_department_id_pk" PRIMARY KEY("shift_type_id","department_id")
);
--> statement-breakpoint
CREATE TABLE "staffing_requirements" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"department_id" uuid NOT NULL,
	"shift_type_id" uuid NOT NULL,
	"day_pattern" "staffing_day_pattern" DEFAULT 'all' NOT NULL,
	"min_staff" integer DEFAULT 1 NOT NULL,
	"max_staff" integer,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "absence_types" ADD CONSTRAINT "absence_types_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rule_exceptions" ADD CONSTRAINT "rule_exceptions_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rule_exceptions" ADD CONSTRAINT "rule_exceptions_department_id_departments_id_fk" FOREIGN KEY ("department_id") REFERENCES "public"."departments"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rule_exceptions" ADD CONSTRAINT "rule_exceptions_scheduling_rule_id_scheduling_rules_id_fk" FOREIGN KEY ("scheduling_rule_id") REFERENCES "public"."scheduling_rules"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rule_exceptions" ADD CONSTRAINT "rule_exceptions_approved_by_user_id_users_id_fk" FOREIGN KEY ("approved_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scheduling_rules" ADD CONSTRAINT "scheduling_rules_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scheduling_rule_versions" ADD CONSTRAINT "scheduling_rule_versions_scheduling_rule_id_scheduling_rules_id_fk" FOREIGN KEY ("scheduling_rule_id") REFERENCES "public"."scheduling_rules"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scheduling_rule_versions" ADD CONSTRAINT "scheduling_rule_versions_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shift_types" ADD CONSTRAINT "shift_types_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shift_type_departments" ADD CONSTRAINT "shift_type_departments_shift_type_id_shift_types_id_fk" FOREIGN KEY ("shift_type_id") REFERENCES "public"."shift_types"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shift_type_departments" ADD CONSTRAINT "shift_type_departments_department_id_departments_id_fk" FOREIGN KEY ("department_id") REFERENCES "public"."departments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "staffing_requirements" ADD CONSTRAINT "staffing_requirements_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "staffing_requirements" ADD CONSTRAINT "staffing_requirements_department_id_departments_id_fk" FOREIGN KEY ("department_id") REFERENCES "public"."departments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "staffing_requirements" ADD CONSTRAINT "staffing_requirements_shift_type_id_shift_types_id_fk" FOREIGN KEY ("shift_type_id") REFERENCES "public"."shift_types"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "absence_types_org_code_unique" ON "absence_types" USING btree ("organization_id","code");--> statement-breakpoint
CREATE INDEX "absence_types_org_idx" ON "absence_types" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "rule_exceptions_org_idx" ON "rule_exceptions" USING btree ("organization_id");--> statement-breakpoint
CREATE UNIQUE INDEX "scheduling_rule_version_unique" ON "scheduling_rule_versions" USING btree ("scheduling_rule_id","version_number");--> statement-breakpoint
CREATE INDEX "scheduling_rules_org_idx" ON "scheduling_rules" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "scheduling_rules_type_idx" ON "scheduling_rules" USING btree ("organization_id","rule_type");--> statement-breakpoint
CREATE UNIQUE INDEX "shift_types_org_code_unique" ON "shift_types" USING btree ("organization_id","code");--> statement-breakpoint
CREATE INDEX "shift_types_org_idx" ON "shift_types" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "shift_type_dept_department_idx" ON "shift_type_departments" USING btree ("department_id");--> statement-breakpoint
CREATE UNIQUE INDEX "staffing_req_unique" ON "staffing_requirements" USING btree ("department_id","shift_type_id","day_pattern");--> statement-breakpoint
CREATE INDEX "staffing_req_org_idx" ON "staffing_requirements" USING btree ("organization_id");