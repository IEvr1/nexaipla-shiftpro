# UI Progress

Last updated: 2026-12-12

## Phase UI-2 — App shell ✅

| Item | Status |
|------|--------|
| `AppShell` + sidebar + top bar | ✅ |
| Role-based nav (`app-nav.ts` + tests) | ✅ |
| Mobile collapsible nav | ✅ |
| Onboarding wizard steps 1–4 (DB-backed) | ✅ `/org/[slug]/onboarding` |
| Overview dashboard + metrics | ✅ `/org/[slug]/overview` |
| Module placeholders (scheduling editor, reports, …) | ✅ Labeled incomplete |
| Phase 3 scheduling config UI (shift types, staffing, rules, exceptions) | ✅ See PROGRESS Step 6 |
| Scheduling hidden for org admin w/o manager assignment | ✅ |

### Manual checklist (local / preview)

- [ ] Sign in with Clerk → visit `/org/create` (requires DATABASE_URL)
- [ ] Complete onboarding: industry, location, department, manager
- [ ] Overview shows counts when DB connected else demo labels
- [ ] Org admin sees Employees; employee role sees Overview/Requests/Me only
- [ ] `/org/[slug]/me` shows synthetic shifts, no edit controls
- [ ] Employees: add, invite link copy, CSV import errors surfaced

## Phase UI-3 audit loop ✅

See [UI_AUDIT_REPORT.md](./UI_AUDIT_REPORT.md) and `docs/screenshots/audit-2026-12-12/`.

## Quality gates

| Command | Result (2026-12-12) |
|---------|---------------------|
| `npm run lint` | Pass |
| `npm run test` | 30 pass, 1 skipped |
| `npm run build` | Pass |
| `npm run test:audit-screenshots` | 12/12 |