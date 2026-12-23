# SEO & editorial TODO — php777.pro

Owner action required. Every `[TODO: …]` placeholder in the codebase should appear here.

## Legal entity & contact

| Placeholder | Location | Action |
|-------------|----------|--------|
| ~~`[TODO: LEGAL ENTITY NAME]`~~ | **Done:** Spartasoft Private Limited (`site-stats.json` → `publisher`) |
| ~~`[TODO: REGISTERED ADDRESS]`~~ | **Done:** Harrison Plaza, Malate, Manila (`about-us`, `privacy`, schema) |
| ~~PHP777 operator entity & address~~ | `about-us`, guides, `site-stats.json` → `operatorPagcor` | **Done:** Bloomberry/Solaire, 1 Asean Ave, Parañaque (PAGCOR listing) |
| ~~`[TODO: EDITORIAL TEAM BIOS]`~~ | `about-us.html` | **Done (repo copy):** points to editorial-team; Leonard only named author |
| ~~`[TODO: LEONARD DU BIO AND CREDENTIALS]`~~ | `authors/leonard-du/` | **Done (repo copy):** on-site role scope only — no third-party résumé |

## PHP777 operator facts (do not invent)

| Placeholder | Action |
|-------------|--------|
| ~~`[TODO: PHP777 LICENCE NUMBER]`~~ | **Done (PAGCOR PDF, 18 Mar 2025):** Bloomberry/Solaire — php777.com, superpanalo.ph/php777 (no separate cert # in PDF) |
| ~~`[TODO: PHP777 LICENCE VERIFICATION URL]`~~ | **Done:** [PAGCOR registered domains PDF](https://www.pagcor.ph/regulatory/pdf/App%20Kits/List-of-Service-Providers-and-Registered-Domains.pdf) + `/guides/php777-review/` |
| ~~`[TODO: OPERATOR LICENCE VERIFICATION URL]`~~ | **Done:** phase-2 script + baccarat review table point to review guide + PDF |
| ~~`[TODO: PHILIPPINES ONLINE GAMBLING LAW SUMMARY]`~~ | **Done:** PAGCOR link + not-legal-advice framing (`regions/philippines/`) |
| ~~`[TODO: GCASH MIN/MAX DEPOSIT AND WITHDRAWAL LIMITS]`~~ | **Done:** cashier table — ₱100 / ₱50k / ₱200 min withdraw / 5–15m (`guides/gcash-maya-payments/`, `site-stats.json`) |
| ~~`[TODO: MAYA MIN/MAX DEPOSIT AND WITHDRAWAL LIMITS]`~~ | **Done:** same row as GCash in operator cashier |
| ~~`[TODO: MALAYSIA PAYMENT METHOD LIST FOR PHP777]`~~ | **Done:** consolidated from help center + deposit overview; MY-specific rails need cashier test |
| ~~`[TODO: MALAYSIA RESPONSIBLE GAMBLING RESOURCES]`~~ | **Done:** links from `responsible-gambling.html` |
| ~~`[TODO: SINGAPORE PAYMENT METHOD LIST FOR PHP777]`~~ | **Done:** consolidated from site copy; PayNow needs cashier confirmation |
| ~~`[TODO: SINGAPORE GAMBLING ADVISORY SUMMARY]`~~ | **Done:** NCPG + Remote Gambling Act framing, not legal advice |
| ~~`[TODO: PHP777 WELCOME BONUS WAGERING MULTIPLIER AND EXPIRY]`~~ | **Done:** sourced from myphp777.com `/bonus/` + `/promotions/` (Dec 2026); note conflicting welcome headlines |
| ~~`[TODO: LOCAL SELF-EXCLUSION REGISTER URL FOR PH/MY/SG]`~~ | **Done:** PAGCOR, NCPG (SG), operator account tools + intl helplines |
| ~~`[TODO: confirm RTP in the in-game paytable]`~~ | **Policy documented:** 90% minimum RTP on PAGCOR e-Games; per-title % still from in-game paytable |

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