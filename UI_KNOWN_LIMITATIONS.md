# UI Known Limitations

## Demo / stub surfaces

- **Hero & demo previews** use synthetic employees/shifts (`HeroProductPreview`, `ScheduleGridPreview`, `MobileSchedulePreview` from `demo-preview-data.ts`). Not loaded from Neon.
- **Org workspace** (`/org/[slug]`) shows slug only; membership and schedule APIs pending Phase 1 DB wiring.
- **Demo workspace link** (`/org/demo-hospital`) requires Clerk; may 404 until org exists in database.
- **Pricing** displays configured EUR amounts; Stripe checkout not connected in UI.
- **Employee/mobile preview** on home uses `MobileSchedulePreview` (synthetic); not a live employee portal.

## i18n

- Root `<html lang>` stays `en`; localized content sets `lang` on locale wrapper div. Auth pages use default catalogue locale until cookie is set.
- Legal pages are placeholder copy in both locales (same structure, localized wrapper text).

## Auth

- Without `CLERK_*` keys, sign-in/up show `ClerkSetupNotice`; middleware skips Clerk enforcement but org routes remain open in dev (see `clerk-env`).

## Not in UI-1

- Authenticated app shell (UI-2)
- Playwright screenshot pipeline (UI-5)