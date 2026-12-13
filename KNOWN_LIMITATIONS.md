# NexAIpla ShiftPro — Known Limitations

Last updated: 2026-12-12 (Phase 4/5 MVP)

## Product (by design / not yet built)

| Area | Limitation |
|------|------------|
| Rule catalog | 68 types specified; solver implements incrementally |
| Legal templates | EU jurisdiction templates are DRAFT |
| AI natural-language rules | Not implemented; future optional feature |
| Push / SMS notifications | In-app + email first |
| Leave balances | Only if entitlement model configured |
| Solver hosting | Local/dev only; Cloud Run not deployed |
| Billing | Live Stripe not enabled until authorized |
| PWA offline | Full offline scheduling not supported |

## Phase 1–2 technical

| Item | Status |
|------|--------|
| RLS policies | SQL provided; manual apply — see `scripts/apply-rls.md` |
| Clerk without env | Auth routes degrade; build uses placeholder |
| shadcn components | Minimal set until UI phases |
| Playwright | Audit screenshot script only (`npm run test:audit-screenshots`) |
| Employee invite accept flow | Link generated; `/invite/employee` acceptance UI not built |
| XLSX import | CSV only for MVP |
| Schedule editor | Draft cell edits + publish; drag/copy and multi-shift per day not built |
| Solver | In-memory job store in Python MVP; DB tracks jobs in Postgres |

## Performance

No stress-test results yet — see [TEST_RESULTS.md](./TEST_RESULTS.md).