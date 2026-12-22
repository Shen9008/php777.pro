# SEO & editorial TODO — php777.pro

Owner action required. Every `[TODO: …]` placeholder in the codebase should appear here.

## Legal entity & contact

| Placeholder | Location | Action |
|-------------|----------|--------|
| `[TODO: LEGAL ENTITY NAME]` | `about-us.html`, `editorial-team/` | Registered company or individual publisher name |
| `[TODO: REGISTERED ADDRESS]` | `about-us.html` | Mailing address for compliance / E-E-A-T |
| `[TODO: EDITORIAL TEAM BIOS]` | `about-us.html` | Short bios for any additional authors (names must exist on site first) |
| `[TODO: LEONARD DU BIO AND CREDENTIALS]` | `authors/leonard-du/` | Verifiable experience only — no invented résumé lines |

## PHP777 operator facts (do not invent)

| Placeholder | Action |
|-------------|--------|
| `[TODO: PHP777 LICENCE NUMBER]` | Official licence ID as shown in PHP777 cashier |
| `[TODO: PHP777 LICENCE VERIFICATION URL]` | Public regulator or licencee lookup link |
| `[TODO: OPERATOR LICENCE VERIFICATION URL]` | Used in softened blog licence claims |

## Stats single source of truth (Phase 3 — applied)

Canonical figures live in `assets/data/site-stats.json` (from existing hub copy: 1,200+ games & lines, 920+ slots, 45+ providers, 200+ live tables, 35+ sports / 520+ leagues, 12+ payments, **3** regional guides). Regenerate pages with `npm run apply:onpage-phase3` after editing that file.

## Noindex / merge candidates (Phase 1 audit — pending approval)

- Legacy duplicates on disk: `philippines.html`, `malaysia.html`, `singapore.html`, `regions.html` (already 301 redirected)
- Merge pairs: `wild-bandito-review-*` (×2), `why-multi-game-casino-platforms-*` (×2), `why-online-casinos-compete-with-streaming-apps` (×2)

## Original assets

- ~215 blog posts lack in-body images (hero only) — add screenshots or licensed art where reviews claim UI flows.

## Tagalog alternates

- Phase 5 draft: Tagalog versions of top pages only after owner confirms `hreflang` strategy.