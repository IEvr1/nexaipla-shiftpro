# ShiftPro UX Architecture

## Zones

| Zone | Routes | Auth |
|------|--------|------|
| Public marketing | `/`, `/features`, `/industries/*`, `/pricing`, `/demo`, `/faq`, `/contact`, `/privacy`, `/terms` | None |
| Clerk auth | `/sign-in`, `/sign-up` | Clerk hosted UI |
| Org workspace | `/org/{slug}/*` | Clerk + membership (DB) |
| Platform (future) | `/platform/*` | Platform owner |

Greek marketing: same paths prefixed with `/el` (next-intl `localePrefix: as-needed`).

## Navigation (public)

- Sticky header: Features, Industries, Pricing, Demo, FAQ, Contact
- Language: EN | EL (full page locale swap)
- Auth CTAs: Sign in / Start trial → Clerk
- Footer: product links + legal

## Navigation (authenticated — UI-2+)

| Role | Primary nav |
|------|-------------|
| Org admin | Dashboard, Structure, People, Billing, Settings |
| Dept manager | Schedule, Exceptions, Publish (assignment-gated) |
| Employee | My shifts, Profile |
| Platform owner | Orgs, metrics (no PII by default) |

## Principles

- One locale per screen (no mixed en/el)
- Manager-only actions never shown to employees
- Demo/stub labels when APIs not wired