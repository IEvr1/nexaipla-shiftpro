# UI Test Results

Last run: 2026-12-12

| Command | Result |
|---------|--------|
| `npm run lint` | ✅ Pass |
| `npm run test` | ✅ 21/22 (1 DB integration skipped) |
| `npm run build` | ✅ Pass — org workspace routes + marketing |
| `npm run test:audit-screenshots` | ✅ 12/12 Playwright captures |

## Screenshots

- `docs/screenshots/audit-2026-12-12/desktop/*.png`
- `docs/screenshots/audit-2026-12-12/mobile/*.png`

Base URL: `https://shiftpro-pi.vercel.app` (override with `AUDIT_BASE_URL`).

## Post-step notes

- Auth shell skip link fix is in repo; redeploy Vercel to reflect on production captures.
- App shell / employees UI require Clerk + Neon for full E2E (not Playwright-automated yet).