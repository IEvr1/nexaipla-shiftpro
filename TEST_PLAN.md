# NexAIpla ShiftPro — Test Plan

## Tooling

| Layer | Tool |
|-------|------|
| Unit (TS) | Vitest |
| Component | Vitest + Testing Library (Phase 2+) |
| E2E | Playwright |
| Solver/validator | Pytest |
| API | Supertest or Playwright API (Phase 2+) |

## Suites

### 1. Authorization

- Employee cannot PATCH assignments.
- Org admin without manager assignment cannot publish.
- Manager cannot access other org slug (404/403).
- Expired acting manager rejected.
- Revoked membership rejected.
- Invitation single-use enforced.
- Export endpoints require same checks.

### 2. Validation

- Fixtures per mandatory rule (`tests/fixtures/validation/`).
- Deliberately invalid assignments → expected error codes.
- Property tests: no overlap, rest between shifts.

### 3. Scheduling engine stress

| Scenario | Employees | Days | Record |
|----------|-----------|------|--------|
| S1 | 10 | 31 | time, memory, status |
| S2 | 25 | 31 | |
| S3 | 50 | 31 | |
| S4 | 100 | 31 | |
| S5 | 150 | 31 | |
| S6 | 500 | 31 | |

Metrics in [TEST_RESULTS.md](./TEST_RESULTS.md) — **do not invent numbers**.

### 4. Edge cases

Sickness after publish, DST, leap year, concurrent editors, solver timeout, subscription expiry (read-only).

### 5. Security

- Cross-tenant IDOR fuzzing on UUIDs.
- RLS integration test with two org contexts.

## CI pipeline (target)

```text
lint → tsc → vitest → playwright (smoke) → pytest (solver, phase 4+)
```

## Phase 1 exit criteria

- Vitest: RBAC helper tests pass.
- Build succeeds without Clerk/Neon keys (graceful env checks).
- Playwright: landing page loads (optional when Clerk configured: sign-in redirect).