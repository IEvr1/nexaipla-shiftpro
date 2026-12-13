# UI Known Limitations

## Demo / stub surfaces

- **Hero & demo previews** use synthetic employees/shifts (`HeroProductPreview`, `ScheduleGridPreview`, `MobileSchedulePreview` from `demo-preview-data.ts`). Not loaded from Neon.
- **Org workspace** without `DATABASE_URL` shows demo banners on scheduling pages; forms do not persist.
- **Demo workspace link** (`/org/demo-hospital`) requires Clerk; may 404 until org exists in database.
- **Pricing** displays configured EUR amounts; Stripe checkout not connected in UI.
- **Employee/mobile preview** on home uses `MobileSchedulePreview` (synthetic); not a live employee portal.

## Scheduling (Phase 3)

- **Rule builder Advanced mode** is a stub; Basic mode implements three catalog rules with typed parameters only.
- **Solver** requires local/Cloud Run service (`SOLVER_SERVICE_URL`); Vercel does not run OR-Tools inline.
- **Advanced editor** (drag-fill, multi-shift per day) not shipped — per-cell dropdown + publish MVP only.
- **Validation** covers three MVP rule types in TS; full catalog still incremental.
- **Org app i18n** loads `scheduling.*` strings from `en.json`/`el.json` via org `default_locale`; full org UI localization is incremental.
- **Shift type color** uses native color input; stored as `#RRGGBB`.

## i18n

- Root `<html lang>` stays `en`; localized content sets `lang` on locale wrapper div. Auth pages use default catalogue locale until cookie is set.
- Legal pages are placeholder copy in both locales (same structure, localized wrapper text).

## Auth

- Without `CLERK_*` keys, sign-in/up show `ClerkSetupNotice`; middleware skips Clerk enforcement but org routes remain open in dev (see `clerk-env`).

## Not in UI-1

- Playwright screenshot pipeline refresh for new org routes (UI-5)