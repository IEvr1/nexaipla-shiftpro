# NexAIpla ShiftPro — Independent Validation Engine

The validator is **not** a wrapper around solver success. It re-evaluates assignments against the same rule catalog using deterministic logic implemented separately from OR-Tools compilation (shared **semantics**, separate **code paths** where practical).

## Location

- **Phase 3+:** TypeScript validator for interactive manual editor (low latency).
- **Phase 4+:** Python validator in solver service for batch parity checks.
- **Contract:** Shared golden fixtures in `tests/fixtures/validation/`.

## Inputs

- Published or draft `schedule_version_id`
- Snapshot: assignments, employees, contracts, qualifications
- Active rules (versioned) + approved exceptions + locks
- Org timezone for local date boundaries

## Checks (mandatory)

| Area | Examples |
|------|----------|
| Staffing | min/max/exact per shift instance |
| Qualifications | required skills present |
| Overlaps | no overlapping assignments per employee |
| Rest | min between shifts, weekly rest |
| Hours | daily/weekly/monthly/rolling caps |
| Contracts | part-time caps |
| Availability | approved windows |
| Absences | sickness/leave blocks |
| Locks | honored unless mandatory conflict |
| Cross-dept | no double-book across departments |
| Previous period | carry-over constraints if configured |
| Timezone | DST transitions, overnight shifts |

## Output shape

```json
{
  "valid": false,
  "blocking": [
    {
      "code": "MIN_REST_VIOLATION",
      "severity": "error",
      "ruleType": "min_rest_between_shifts",
      "employeeId": "uuid",
      "shiftAssignmentIds": ["uuid"],
      "message": "Human-readable explanation",
      "suggestion": "Optional resolution hint"
    }
  ],
  "warnings": [],
  "preferences": []
}
```

## Publication gate

`publishSchedule()` requires `blocking.length === 0`. Warnings allowed per org policy (default: allow with acknowledgment).

## Diagnostics for INFEASIBLE solver runs

Validator synthesizes **partial** explanations where possible (e.g., uncovered shifts, insufficient qualified count) without inventing a fake feasible schedule.

## Testing

- Fixture-driven expected violations (see TEST_PLAN.md)
- Property-based tests for overlap/rest where applicable
- Consistency checks: solver output must pass validator for implemented rules