# Component Catalog (planned + implemented)

## Marketing (`src/components/marketing/`)

| Component | Status | Notes |
|-----------|--------|--------|
| `SiteHeader` | ✅ | Sticky nav, mobile menu |
| `SiteFooter` | ✅ | i18n links |
| `ShiftProLogo` | ✅ | Light/dark SVG |
| `LanguageSelector` | ✅ | next-intl router |
| `MarketingHeaderAuthClient` | ✅ | Clerk `useAuth` |
| `HeroProductPreview` | ✅ | Hero: desktop grid + mobile frame |
| `ScheduleGridPreview` | ✅ | Demo page |
| `MobileSchedulePreview` | ✅ | Employee preview stub |
| `PricingGrid` | ✅ | Uses `PRICING_PLANS` |
| `AuthShell` | ✅ | Sign-in/up chrome |
| `MarketingPageShell` | ✅ | Intl provider for non-segment pages |

## UI (`src/components/ui/`)

| Component | Status |
|-----------|--------|
| `Button` | ✅ |

## Planned (UI-2–4)

- `AppShell`, `OrgSidebar`, `DeptSwitcher`
- `ScheduleGrid`, `ShiftCell`, `ValidationPanel`
- `RuleBuilderField` variants
- `EmployeeShiftCard`, `PublishBar`