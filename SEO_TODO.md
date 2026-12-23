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
| `[TODO: PHILIPPINES ONLINE GAMBLING LAW SUMMARY]` | `regions/philippines/`, guides |
| `[TODO: GCASH MIN/MAX DEPOSIT AND WITHDRAWAL LIMITS]` | `guides/gcash-maya-payments/`, Philippines hub |
| `[TODO: MAYA MIN/MAX DEPOSIT AND WITHDRAWAL LIMITS]` | `guides/gcash-maya-payments/` |
| `[TODO: MALAYSIA PAYMENT METHOD LIST FOR PHP777]` | `regions/malaysia/` |
| `[TODO: MALAYSIA RESPONSIBLE GAMBLING RESOURCES]` | `regions/malaysia/` |
| `[TODO: SINGAPORE PAYMENT METHOD LIST FOR PHP777]` | `regions/singapore/` |
| `[TODO: SINGAPORE GAMBLING ADVISORY SUMMARY]` | `regions/singapore/` |
| `[TODO: PHP777 WELCOME BONUS WAGERING MULTIPLIER AND EXPIRY]` | `guides/bonus-wagering/` |
| `[TODO: LOCAL SELF-EXCLUSION REGISTER URL FOR PH/MY/SG]` | `guides/responsible-gambling-self-exclusion/` |
| `[TODO: confirm RTP in the in-game paytable]` | Slot reviews where RTP was softened in Phase 5 |

## Stats single source of truth (Phase 3 — applied)

Canonical figures live in `assets/data/site-stats.json` (from existing hub copy: 1,200+ games & lines, 920+ slots, 45+ providers, 200+ live tables, 35+ sports / 520+ leagues, 12+ payments, **3** regional guides). Regenerate pages with `npm run apply:onpage-phase3` after editing that file.

## Phase 7 performance (applied)

- `_headers`: long-cache for `/css/`, `/js/`, `/images/` on Cloudflare Pages.
- `npm run apply:perf-phase7` — defers `load-partials.js` / `blog-index.js` on root + blog listing; canonical `/blog/` nav links in `partials/header.html`.
- Post-deploy validation steps: **`SEO_CHECKLIST.md`**.

## Phase 6 linking & sitemap (applied)

- Hub-and-spoke blocks on `slots.html`, `live-casino.html`, `sportsbook.html`, `promotions.html`, `regions/philippines/` (`assets/data/hub-spoke.json`).
- Duplicate `hub-links-footer` removed from blog posts (single E-E-A-T panel remains).
- Blog index: paginates **12** posts/page, A–Z `<details>` archive for crawlers, merged slugs excluded from JSON feed.
- Homepage: **6** latest articles via `blog-home-teaser.js`.
- `npm run generate:sitemap` / `apply:linking-phase6` rebuilds `sitemap.xml` from indexable HTML only (no legacy clones, no `noindex`, no merge losers).

## Phase 5 content actions (applied)

| Item | Status |
|------|--------|
| Merge losers → 301 + `noindex` | `wild-bandito-review-one-of-*` → `wild-bandito-review-pg-softs-high-volatility-slot-experience`; `why-multi-game-*-longer-than-single-*` → `…-engaged-longer`; `why-online-casinos-now-compete-*` → `why-online-casinos-compete-with-streaming-apps` |
| Legacy clones | `philippines.html`, `malaysia.html`, `singapore.html`, `regions.html` — `noindex` (301s unchanged) |
| Live baccarat review | Banker commission vs house edge corrected; review scaffold + FAQ added |
| Martingale / Paroli posts | Disclaimer injected on first mention where missing |
| New draft guides | `/guides/php777-review/`, `/guides/gcash-maya-payments/`, `/guides/bonus-wagering/`, `/guides/responsible-gambling-self-exclusion/` |

## Noindex / merge candidates (remaining)

- Tagalog alternates — **blocked** until owner confirms `hreflang` strategy (see below).

## Original assets

- ~215 blog posts lack in-body images (hero only) — add screenshots or licensed art where reviews claim UI flows.

## Tagalog alternates

- Phase 5 draft: Tagalog versions of top pages only after owner confirms `hreflang` strategy.