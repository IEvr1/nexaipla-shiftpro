# Frontend Roadmap (UI phases)

| Phase | Focus | Status |
|-------|--------|--------|
| **UI-0** | Design tokens, docs, brand, i18n shell | ✅ |
| **UI-1** | Public marketing site + SEO | 🔄 ~done |
| **UI-2** | Authenticated app shell (org layout, nav, role menus) | ⏳ |
| **UI-3** | Manager scheduling UI (grid, manual editor stubs) | ⏳ |
| **UI-4** | Employee portal, notifications | ⏳ |
| **UI-5** | Playwright visual suite, screenshots | ⏳ |

## UI-1 deliverables

- [x] Localized routes `en` / `el`
- [x] Marketing pages + shared layout
- [x] Central `src/config/pricing.ts`
- [x] Hero product preview (real React + synthetic data)
- [x] Clerk branded auth pages
- [x] `sitemap.ts`, `robots.ts`

## UI-2 next

- Org sidebar/top nav from AUTHORIZATION_MATRIX
- Breadcrumbs `org / dept`
- Empty states wired to real APIs when Neon ready