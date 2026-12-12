import { z } from "zod";

const timeString = z
  .string()
  .regex(/^\d{2}:\d{2}(:\d{2})?$/, "Expected HH:MM or HH:MM:SS");

const hexColor = z
  .string()
  .regex(/^#[0-9A-Fa-f]{6}$/, "Expected #RRGGBB");

export const shiftTypeInputSchema = z.object({
  slug: z.string().min(1),
  code: z.string().min(1).max(32),
  name: z.string().min(1).max(120),
  color: hexColor,
  startTime: timeString,
  endTime: timeString,
  paidMinutes: z.coerce.number().int().min(0).max(24 * 60),
  breakMinutes: z.coerce.number().int().min(0).max(8 * 60),
  isOvernight: z.coerce.boolean().optional().default(false),
  departmentIds: z.array(z.string().uuid()).optional().default([]),
});

export const staffingRequirementInputSchema = z.object({
  slug: z.string().min(1),
  departmentId: z.string().uuid(),
  shiftTypeId: z.string().uuid(),
  dayPattern: z.enum([
    "all",
    "weekdays",
    "weekend",
    "mon",
    "tue",
    "wed",
    "thu",
    "fri",
    "sat",
    "sun",
  ]),
  minStaff: z.coerce.number().int().min(1).max(500),
  maxStaff: z.coerce.number().int().min(1).max(500).optional(),
  notes: z.string().max(500).optional(),
});

export const schedulingRuleInputSchema = z.object({
  slug: z.string().min(1),
  ruleType: z.string().min(1),
  scopeType: z.enum(["organization", "location", "department", "employee"]),
  scopeIds: z.array(z.string().uuid()).default([]),
  classification: z.enum([
    "mandatory_hard",
    "configurable_hard",
    "soft",
  ]),
  priority: z.coerce.number().int().min(0).max(1000).default(0),
  parameters: z.record(z.string(), z.unknown()),
  effectiveFrom: z.string().optional(),
  effectiveTo: z.string().optional(),
});

export const ruleExceptionInputSchema = z.object({
  slug: z.string().min(1),
  departmentId: z.string().uuid().optional(),
  schedulingRuleId: z.string().uuid().optional(),
  exceptionType: z.string().min(1).max(64),
  title: z.string().min(1).max(200),
  reason: z.string().max(1000).optional(),
  startsAt: z.string().min(1),
  endsAt: z.string().min(1),
});