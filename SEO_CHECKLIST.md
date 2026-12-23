# SEO validation checklist — php777.pro

Use after each deploy to Cloudflare Pages. All commands assume repo root `php777pro/`.

## 1. Technical smoke tests (local or production)

```bash
npm run validate:seo          # no pgasiagames.com / wrong-domain leaks
npm run generate:sitemap        # rebuild sitemap.xml from indexable HTML
npm run audit:seo               # refresh SEO_AUDIT.md inventory (optional)
```

- Confirm `robots.txt` references `https://php777.pro/sitemap.xml`.
- Confirm legacy URLs (`philippines.html`, merge losers) return **301** or are **noindex** with canonical targets.

## 2. Google Search Console

1. **Property:** `https://php777.pro` (domain or URL-prefix).
2. **Sitemaps:** Submit `https://php777.pro/sitemap.xml` — expect ~230+ URLs (no legacy clones, no merge losers).
3. **URL Inspection** (spot-check):
   - `https://php777.pro/`
   - `https://php777.pro/blog/`
   - `https://php777.pro/slots.html`
   - `https://php777.pro/guides/php777-review/`
   - One recent blog post URL  
   Request indexing only after content changes; verify “URL is on Google” and canonical matches.

## 3. Rich results & schema

- [Google Rich Results Test](https://search.google.com/test/rich-results) on homepage (Organization, WebSite, FAQPage), one blog post (Article), `/help-center.html` (FAQPage if present).
- JSON-LD must match **visible** copy (titles, FAQ questions, author name).
- No `Review` / `AggregateRating` unless real on-page reviews exist.

## 4. Core Web Vitals & mobile

- [PageSpeed Insights](https://pagespeed.web.dev/) — mobile + desktop for `/` and `/blog/`.
- Check: LCP hero `fetchpriority="high"`, below-fold images `loading="lazy"`, `width`/`height` on key images, `viewport-fit=cover` + safe areas.
- `js/load-partials.js` should load with **`defer`** (non-blocking). GTM stays async in `<head>`.

## 5. Crawl & index coverage

- `site:php777.pro` in Google — spot orphan or wrong-domain URLs.
- Screaming Frog (or similar) crawl with **respect noindex**, follow internal links; compare URL count to `sitemap.xml`.
- Blog index: pagination + A–Z archive lists all indexable posts; homepage teaser loads 6 posts from `blogs.json`.

## 6. YMYL / trust (manual)

- Affiliate disclosure bar visible when header loads.
- Every `reffpa.com` link: `rel="sponsored nofollow noopener noreferrer"` + `target="_blank"`.
- Grep `[TODO:` and reconcile with `SEO_TODO.md`.
- Stats on hubs match `assets/data/site-stats.json`.

## 7. Affiliate / outbound performance

- Affiliate links are **direct outbound** (no meta-refresh on php777.pro). They should not block LCP or main-thread parsing.
- If adding new trackers, keep them async/deferred; do not chain redirects through HTML on this domain.

---

## 7-phase SEO program — completion summary

| Phase | Commit (approx.) | Outcome |
|-------|------------------|---------|
| 1 | `13090fc` | `SEO_AUDIT.md` inventory, clusters, flags |
| 2 | `1ea780e` | E-E-A-T, disclosure, author, affiliate `rel` |
| 3 | `1727c4a` | `site-stats.json`, hub meta/H1 consistency |
| 4 | `952fead` | Unified JSON-LD via `schema-jsonld.js` |
| 5 | `0008f01` | Content quality, merges, draft guides |
| 6 | `8fca54f` | Hub-spoke links, sitemap, blog crawlability |
| 7 | *(this commit)* | Perf pass, cache headers, `SEO_CHECKLIST.md` |

### Still blocked on owner input

- Legal entity, address, Leonard Du bio, PHP777 licence verification URLs.
- GCash/Maya limits, regional law summaries, welcome bonus multipliers (`SEO_TODO.md`).
- Tagalog alternates / `hreflang` strategy.
- Original screenshots for ~215 blog posts (hero-only today).

### Highest-impact next steps

1. Fill licence verification TODOs and publish on `/guides/php777-review/`.
2. Replace payment/bonus placeholders after cashier audit.
3. Consolidate or refresh thin posts flagged in `SEO_AUDIT.md` (optional noindex for `<600w` pillars after expansion).
4. Submit sitemap in GSC after deploy; inspect top 10 URLs.
5. Run PageSpeed on mobile homepage; compress any hero/product WebP >200KB if scores lag.