# NexAIpla ShiftPro — Rule Catalog

**Catalog version:** 1.0.0  
**Implementation status:** Phase 0 — specifications for all types; solver/validator implementations are incremental per phase.

Each rule entry includes:

- `rule_type` — stable machine key
- **Class:** MH = non-overridable hard, CH = configurable hard, S = soft
- **Scopes:** supported scope types from product spec
- **Params:** JSON schema version reference (`rule-schema-v1`)
- **Impl:** `planned` | `stub` | `implemented` | `tested`

---

## Working time (8)

| # | rule_type | Title | Class | Impl |
|---|-----------|-------|-------|------|
| 1 | `min_contractual_hours` | Minimum contractual hours per period | CH | planned |
| 2 | `max_contractual_hours` | Maximum contractual hours per period | CH | planned |
| 3 | `max_weekly_hours` | Maximum weekly working hours | MH/CH | planned |
| 4 | `max_monthly_hours` | Maximum monthly working hours | MH/CH | planned |
| 5 | `max_daily_hours` | Maximum hours per calendar day | MH | planned |
| 6 | `max_overtime` | Maximum overtime per period | CH | planned |
| 7 | `part_time_cap` | Part-time hour restrictions | CH | planned |
| 8 | `rolling_hours_limit` | Rolling-period working-hour cap | MH/CH | planned |

## Rest and consecutive work (8)

| # | rule_type | Title | Class | Impl |
|---|-----------|-------|-------|------|
| 9 | `min_rest_between_shifts` | Minimum rest between shifts | MH | planned |
| 10 | `min_weekly_rest` | Minimum weekly rest period | MH | planned |
| 11 | `max_consecutive_work_days` | Maximum consecutive working days | CH | planned |
| 12 | `max_consecutive_nights` | Maximum consecutive night shifts | CH | planned |
| 13 | `min_rest_after_night` | Minimum rest after night block | MH | planned |
| 14 | `forbidden_shift_sequence` | Forbidden shift type sequences | CH | planned |
| 15 | `max_consecutive_weekends` | Maximum consecutive weekends worked | S/CH | planned |
| 16 | `mandatory_recovery_day` | Mandatory recovery days after pattern | CH | planned |

## Staffing and qualifications (12)

| # | rule_type | Title | Class | Impl |
|---|-----------|-------|-------|------|
| 17 | `min_staff_per_shift` | Minimum employees per shift | MH/CH | planned |
| 18 | `max_staff_per_shift` | Maximum employees per shift | CH | planned |
| 19 | `exact_staff_per_shift` | Exact staffing count | CH | planned |
| 20 | `min_qualified_staff` | Minimum qualified employees | MH | planned |
| 21 | `min_senior_staff` | Minimum senior staff | CH | planned |
| 22 | `supervisor_required` | Supervisor presence required | MH | planned |
| 23 | `required_skill_combo` | Required skill combinations | MH | planned |
| 24 | `dept_coverage` | Department-specific coverage | CH | planned |
| 25 | `weekend_staffing` | Weekend-specific staffing | CH | planned |
| 26 | `holiday_staffing` | Public holiday staffing | CH | planned |
| 27 | `date_staffing` | Date-specific staffing | CH | planned |
| 28 | `demand_based_staffing` | Demand-based staffing levels | CH | planned |

## Employee restrictions (9)

| # | rule_type | Title | Class | Impl |
|---|-----------|-------|-------|------|
| 29 | `allowed_shift_types` | Allowed shift types only | CH | planned |
| 30 | `forbidden_shift_types` | Forbidden shift types | CH | planned |
| 31 | `allowed_work_days` | Allowed working days | CH | planned |
| 32 | `forbidden_work_days` | Forbidden working days | CH | planned |
| 33 | `fixed_work_pattern` | Fixed working pattern | CH | planned |
| 34 | `individual_availability` | Approved availability windows | MH | planned |
| 35 | `temporary_restriction` | Temporary scheduling restriction | CH | planned |
| 36 | `cross_dept_eligibility` | Cross-department eligibility | CH | planned |
| 37 | `employee_hour_cap` | Employee-specific hour cap | CH | planned |

## Fairness (8)

| # | rule_type | Title | Class | Impl |
|---|-----------|-------|-------|------|
| 38 | `fair_nights` | Fair distribution of night shifts | S | planned |
| 39 | `fair_weekends` | Fair distribution of weekends | S | planned |
| 40 | `fair_holidays` | Fair distribution of public holidays | S | planned |
| 41 | `fair_overtime` | Fair distribution of overtime | S | planned |
| 42 | `fair_undesirable` | Fair undesirable shifts | S | planned |
| 43 | `fair_rest_days` | Fair rest day distribution | S | planned |
| 44 | `fair_contract_adjusted` | Contract-adjusted workload fairness | S | planned |
| 45 | `historical_balance` | Historical workload balancing | S | planned |

## Preferences and optimization (15)

| # | rule_type | Title | Class | Impl |
|---|-----------|-------|-------|------|
| 46 | `prefer_shift_types` | Preferred shift types | S | planned |
| 47 | `prefer_work_days` | Preferred working days | S | planned |
| 48 | `prefer_days_off` | Preferred days off | S | planned |
| 49 | `prefer_shift_sequence` | Preferred shift sequences | S | planned |
| 50 | `minimize_overtime` | Minimize overtime | S | planned |
| 51 | `minimize_cost` | Minimize staffing cost | S | planned |
| 52 | `minimize_split_shifts` | Minimize split shifts | S | planned |
| 53 | `minimize_dept_transfers` | Minimize department transfers | S | planned |
| 54 | `minimize_schedule_changes` | Minimize changes vs previous publish | S | planned |
| 55 | `preserve_assignments` | Preserve existing assignments | S | planned |
| 56 | `rotation_continuity` | Maintain rotation continuity | S | planned |
| 57 | `minimize_isolated_days` | Minimize isolated working days | S | planned |
| 58 | `balance_workload` | Balance workload across period | S | planned |
| 59 | `no_overlap_assignments` | No overlapping assignments | MH | planned |
| 60 | `mandatory_min_safe_staff` | Mandatory minimum safe staffing | MH | planned |

## Extension rules (61–68) — catalog reserve

| # | rule_type | Title | Class | Impl |
|---|-----------|-------|-------|------|
| 61 | `custom_if_then` | Structured IF→THEN custom rule | CH | planned |
| 62 | `locked_assignment_respect` | Locked assignments (semi-auto) | CH | planned |
| 63 | `approved_absence_block` | Approved absence blocks work | MH | planned |
| 64 | `qualification_expiry` | Qualification must be valid on date | MH | planned |
| 65 | `max_on_call_blocks` | Max on-call assignments | CH | planned |
| 66 | `training_day_protection` | Training assignment rules | CH | planned |
| 67 | `eu_wtr_template_gr` | Greece working time template (DRAFT) | MH | planned |
| 68 | `eu_wtr_template_cy` | Cyprus working time template (DRAFT) | MH | planned |

> **Legal templates (67–68):** DRAFT — require legal review before production advertisement.

---

## Parameter schema pattern

```json
{
  "schemaVersion": 1,
  "ruleType": "min_rest_between_shifts",
  "parameters": {
    "minHours": 11,
    "countPaidBreaks": false
  },
  "scope": {
    "type": "department",
    "ids": ["uuid"]
  },
  "effective": { "from": "2026-01-01", "to": null },
  "overridePolicy": "none"
}
```

## Custom rule builder mapping

IF → CONDITION → TARGET → REQUIREMENT → PRIORITY → EFFECTIVE PERIOD compiles to `custom_if_then` with validated primitive references only.

## Contradiction detection

Validator pass compares hard rules for numeric conflicts (e.g., min staff > max staff) before activation.

## Definition of done (per rule)

- [ ] JSON schema in `packages/rule-schemas`
- [ ] Python `compile_constraint(rule, ctx)`
- [ ] Python `validate_assignment(rule, ctx)` independent of solver
- [ ] Vitest schema tests
- [ ] Pytest fixture test