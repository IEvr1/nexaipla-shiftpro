# UI Test Plan

## Automated (each UI milestone)

1. `npm run lint`
2. `npm run test` (Vitest — RBAC unit tests)
3. `npm run build` (Next.js production)

## Manual smoke (UI-1)

- [ ] `/` hero, pricing, FAQ render in EN
- [ ] `/el` full Greek home without English leakage on same page
- [ ] Language toggle preserves path
- [ ] `/demo` shows schedule previews + disclaimer
- [ ] `/sign-in` branded shell (or Clerk setup notice without keys)
- [ ] `/org/demo-hospital` still requires auth when Clerk configured

## Visual (UI-5)

- Playwright snapshots to `docs/screenshots/` per breakpoint