# NexAIpla ShiftPro — Known Limitations

Last updated: 2026-12-12

## Product (by design / not yet built)

| Area | Limitation |
|------|------------|
| Rule catalog | 68 types specified; solver implements incrementally |
| Legal templates | EU jurisdiction templates are DRAFT |
| AI natural-language rules | Not implemented; future optional feature |
| Push / SMS notifications | In-app + email first |
| Leave balances | Only if entitlement model configured |
| Solver hosting | Cloud Run not deployed until Phase 4 |
| Billing | Live Stripe not enabled until authorized |
| PWA offline | Full offline scheduling not supported |

## Phase 1 technical

| Item | Status |
|------|--------|
| RLS policies | SQL provided; require Neon apply + integration test |
| Clerk without env | Auth routes degrade; build uses placeholder |
| shadcn components | Minimal set until UI phases |
| Playwright | Not wired in CI yet |

## Performance

No stress-test results yet — see [TEST_RESULTS.md](./TEST_RESULTS.md).