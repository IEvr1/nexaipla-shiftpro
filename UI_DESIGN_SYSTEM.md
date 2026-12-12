# ShiftPro UI Design System (UI-0)

Version: 1.0.0 · Last updated: 2026-12-12

## Brand palette

| Token | Hex | Usage |
|-------|-----|--------|
| Navy | `#163B65` | Headers, footer bands, brand chrome |
| Blue | `#2563EB` | Primary actions, links, focus rings |
| Teal | `#0D9488` | Accents, success states, eyebrow labels |
| Slate | `#64748B` | Secondary text |
| Success | `#059669` | Validation pass |
| Warning | `#D97706` | Draft / caution |
| Danger | `#DC2626` | Errors, destructive |

CSS variables live in `src/app/globals.css` (`--brand-*`). TypeScript mirror: `src/lib/design-tokens.ts`.

## Typography

- **Latin:** Inter (`--font-sans`)
- **Greek:** Noto Sans Greek subset (`--font-greek`)
- Headings: semibold/bold, tight tracking (`-0.02em`)
- Body: 16px base, `text-muted-foreground` for secondary copy

## Semantic theme (shadcn)

- `--primary` → brand blue
- `--accent` → teal tint
- `--destructive` → danger
- Radii: base `--radius: 0.75rem`, scales via Tailwind `rounded-*`

## Spacing

- Section vertical: `--space-section` (4.5rem), `--space-section-lg` (6rem)
- Content max width: `max-w-6xl` marketing, `max-w-3xl` prose/legal

## Components

- shadcn/ui + `@base-ui/react` (Button implemented)
- Icons: `lucide-react`
- Marketing layout: sticky header, mobile drawer, language toggle, footer

## Assets

- Logos: `public/brand/` (full + icon, light/dark SVG)
- Favicon: `src/app/icon.svg`
- PWA manifest: `public/site.webmanifest`

## Marketing hero & schedule previews

| Variant | Style |
|---------|--------|
| Primary CTA | Navy fill (`#163B65`), white text, `rounded-full` |
| Secondary CTA | Outline, `rounded-full` |

- **Weekly grid:** employee column + Mon–Sun; shift blocks as rounded pills with **time**, **role**, and **status text** (never color-only).
- **Sidebar (preview chrome):** navy background, light icons + labels.
- **Mobile:** month calendar with dot indicators; card list for upcoming shifts.

Preview components (synthetic data in `src/lib/demo-preview-data.ts`):

- `ScheduleGridPreview` — desktop weekly grid.
- `MobileSchedulePreview` — phone frame + calendar + list.
- `HeroProductPreview` — hero composition (sidebar + grid + overlapping mobile).

Always label previews: `Synthetic demo preview — illustrative data only`.

## Visual references (inspiration)

Mood board: **Οπτική κατεύθυνση του website** (visual direction for the website).

Layout and hierarchy ideas from workforce-scheduling B2B references (e.g. **Parim**, **Agendrix**-style landings and schedule grids):

- Clean hero: bold headline, dual pill CTAs, product preview beside copy.
- Dark icon sidebar + weekly grid with color-coded shift blocks.
- Mobile calendar dots and shift list cards.

**Not copied:** third-party logos, trademarks, proprietary illustrations, review badges, or fabricated social-proof statistics. ShiftPro uses NexAIpla branding and clearly labeled synthetic preview data.

## Accessibility

- Shift colors supplement visible text labels on every block.
- Preview regions use descriptive titles; interactive marketing controls keep visible focus states (brand blue).