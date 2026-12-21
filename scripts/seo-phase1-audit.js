'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'SEO_AUDIT.md');
const SITE = 'https://php777.pro';

const EXCLUDE_DIRS = new Set(['node_modules', 'dist', '.cursor', '.wrangler', 'partials', 'assets']);

function shouldAudit(filePath) {
  const rel = path.relative(ROOT, filePath).replace(/\\/g, '/');
  if (rel.startsWith('scripts/')) return false;
  if (rel.includes('/partials/')) return false;
  return rel.endsWith('.html');
}

function walkHtml(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const name of fs.readdirSync(dir)) {
    if (EXCLUDE_DIRS.has(name)) continue;
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) walkHtml(p, out);
    else if (shouldAudit(p)) out.push(p);
  }
  return out;
}

function collectPages() {
  const pages = walkHtml(ROOT);
  return pages.filter((p) => {
    const rel = path.relative(ROOT, p).replace(/\\/g, '/');
    if (rel === 'index.html') return true;
    if (rel.startsWith('blog/') && rel.endsWith('/index.html')) return true;
    if (rel.startsWith('regions/') && rel.endsWith('/index.html')) return true;
  if (/\.html$/i.test(rel) && !rel.startsWith('blog/')) return true;
    return false;
  });
}

function fileToCanonicalUrl(rel) {
  const r = rel.replace(/\\/g, '/');
  if (r === 'index.html') return `${SITE}/`;
  if (r === 'blog/index.html') return `${SITE}/blog/`;
  if (r.startsWith('blog/') && r.endsWith('/index.html')) {
    const slug = r.slice('blog/'.length, -'/index.html'.length);
    return `${SITE}/blog/${slug}/`;
  }
  if (r.startsWith('regions/') && r.endsWith('/index.html')) {
    const region = r.split('/')[1];
    return `${SITE}/regions/${region}/`;
  }
  return `${SITE}/${r}`;
}

function stripHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function firstMatch(re, html) {
  const m = html.match(re);
  return m ? m[1].trim().replace(/\s+/g, ' ') : '';
}

function countMatches(re, html) {
  return (html.match(re) || []).length;
}

function extractSchemaTypes(html) {
  const types = new Set();
  const blocks = html.match(/<script[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/gi) || [];
  for (const b of blocks) {
    const inner = b.replace(/<\/?script[^>]*>/gi, '');
    try {
      const j = JSON.parse(inner);
      const walk = (o) => {
        if (!o || typeof o !== 'object') return;
        if (Array.isArray(o)) return o.forEach(walk);
        if (o['@type']) {
          const t = o['@type'];
          if (Array.isArray(t)) t.forEach((x) => types.add(x));
          else types.add(t);
        }
        if (o['@graph']) walk(o['@graph']);
        Object.values(o).forEach((v) => {
          if (v && typeof v === 'object') walk(v);
        });
      };
      walk(j);
    } catch {
      const typeHits = inner.match(/"@type"\s*:\s*"([^"]+)"/g) || [];
      typeHits.forEach((h) => {
        const t = h.match(/"([^"]+)"$/);
        if (t) types.add(t[1]);
      });
    }
  }
  return [...types].sort();
}

function extractMainText(html) {
  const main = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  const article = html.match(/<div class="article-prose[^"]*">([\s\S]*?)<\/div>\s*\n\s*(?:<!-- article-eeat|<section class="article-eeat|<section class="section section--tight blog-inline)/i);
  if (article) return stripHtml(article[1]);
  if (main) return stripHtml(main[1]);
  return stripHtml(html);
}

function internalHrefs(html) {
  const hrefs = [];
  const re = /href="([^"#?]+)"/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const h = m[1];
    if (h.startsWith('http') && !h.includes('php777.pro')) continue;
    if (h.startsWith('mailto:') || h.startsWith('tel:')) continue;
    if (h.startsWith('https://reffpa.com') || h.includes('reffpa.com')) continue;
    hrefs.push(h);
  }
  return hrefs;
}

function normalizeInternalTarget(href) {
  if (href.startsWith('http')) {
    try {
      const u = new URL(href);
      if (u.hostname !== 'php777.pro') return null;
      return u.pathname + (u.pathname.endsWith('/') ? '' : '');
    } catch {
      return null;
    }
  }
  let p = href;
  if (p.startsWith('/')) p = p.slice(1);
  return p;
}

function hasByline(html) {
  return /page-byline|Written by|Reviewed by|blog-published|article:author|data-author/i.test(html);
}

function hasLastUpdated(html) {
  return /dateModified|Last reviewed|Last updated|blog-published|UPDATED_DATE|datePublished/i.test(html);
}

function bodyImages(html) {
  const main = html.match(/<main[\s\S]*?<\/main>/i);
  const chunk = main ? main[0] : html;
  const imgs = chunk.match(/<img\b[^>]*>/gi) || [];
  const decorative = imgs.filter((i) => /aria-hidden|hero__bg|page-hero__bg/.test(i));
  const content = imgs.length - decorative.length;
  const missingAlt = imgs.filter((i) => !/\balt="[^"]+"/i.test(i) || /\balt=""/.test(i)).length;
  return { total: imgs.length, content, missingAlt };
}

function clusterPost(slug, title) {
  const s = `${slug} ${title}`.toLowerCase();
  if (/review|slot|pg-soft|pragmatic|rtp|megaways|jackpot|fortune-|gates-of|sweet-bonanza|mahjong|dragon-|jewels|roulette-review|coin-flip|fish|fishing|mines|crash/.test(s)) {
    return 'slot-game-reviews';
  }
  if (/live-casino|live-baccarat|baccarat-review|live-poker|live-football-studio|live-double|caribbean-stud|immersive-roulette|auto-roulette|dragon-tiger|sic-bo|dealer/.test(s)) {
    return 'live-casino';
  }
  if (/nba|nfl|epl|fifa|world-cup|football|champions-league|betting|odds|parlay|handicap|overunder|sportsbook|tip-off|match-/.test(s)) {
    return 'sports-betting';
  }
  if (/php777pro|platform|uiux|mobile-casino|deposit|withdraw|welcome-bonus|responsible|guide|how-to|steps-|tips-|asia-guide|licensing|ewallet/.test(s)) {
    return 'general-guides';
  }
  if (/why-|understanding-|growth-of-|difference-between/.test(s)) {
    return 'editorial-thought-leadership';
  }
  return 'other';
}

function auditPage(filePath) {
  const rel = path.relative(ROOT, filePath).replace(/\\/g, '/');
  const html = fs.readFileSync(filePath, 'utf8');
  const url = fileToCanonicalUrl(rel);
  const title = firstMatch(/<title>([^<]*)<\/title>/i, html);
  const metaDesc = firstMatch(/<meta\s+name="description"\s+content="([^"]*)"/i, html);
  const h1 = firstMatch(/<h1[^>]*>([\s\S]*?)<\/h1>/i, html).replace(/<[^>]+>/g, '');
  const h2Count = countMatches(/<h2\b/gi, html);
  const words = extractMainText(html).split(/\s+/).filter(Boolean).length;
  const canonical = firstMatch(/<link\s+rel="canonical"\s+href="([^"]*)"/i, html);
  const robots = firstMatch(/<meta\s+name="robots"\s+content="([^"]*)"/i, html);
  const schema = extractSchemaTypes(html);
  const outLinks = internalHrefs(html).length;
  const imgs = bodyImages(html);
  return {
    rel,
    url,
    title,
    metaDesc,
    h1,
    h2Count,
    words,
    canonical,
    robots,
    schema: schema.join(', ') || '—',
    outLinks,
    byline: hasByline(html) ? 'y' : 'n',
    lastUpdated: hasLastUpdated(html) ? 'y' : 'n',
    inBodyImages: imgs.content,
    missingAlt: imgs.missingAlt,
    slug: rel.startsWith('blog/') ? rel.replace(/^blog\//, '').replace(/\/index\.html$/, '') : '',
  };
}

function findDuplicates(rows) {
  const dup = { titles: {}, descs: {}, h1s: {} };
  for (const r of rows) {
    const tk = r.title.toLowerCase();
    const dk = r.metaDesc.toLowerCase();
    const hk = r.h1.toLowerCase();
    if (tk) (dup.titles[tk] ||= []).push(r.url);
    if (dk) (dup.descs[dk] ||= []).push(r.url);
    if (hk) (dup.h1s[hk] ||= []).push(r.url);
  }
  const onlyDups = (map) => Object.entries(map).filter(([, v]) => v.length > 1);
  return {
    titles: onlyDups(dup.titles),
    descs: onlyDups(dup.descs),
    h1s: onlyDups(dup.h1s),
  };
}

function statConflicts(rows) {
  const patterns = [
    { name: 'Total games 1,200+', re: /1,200\+/g },
    { name: 'Slots 920+', re: /920\+/g },
    { name: 'Providers 45+', re: /45\+/g },
    { name: 'Regions 7+', re: /7\+/g },
    { name: 'Dozens of (providers/studios)', re: /dozens of/i },
  ];
  const hits = {};
  for (const r of rows) {
    const html = fs.readFileSync(path.join(ROOT, r.rel.replace(/\//g, path.sep)), 'utf8');
    for (const p of patterns) {
      if (p.re.test(html)) {
        hits[p.name] ||= [];
        hits[p.name].push(r.url);
      }
      p.re.lastIndex = 0;
    }
  }
  return hits;
}

function urlPatternIssues(rows) {
  const issues = [];
  const canonicals = new Map();
  for (const r of rows) {
    if (r.canonical && canonicals.has(r.canonical)) {
      issues.push(`Duplicate canonical ${r.canonical}: ${canonicals.get(r.canonical)} vs ${r.url}`);
    } else if (r.canonical) canonicals.set(r.canonical, r.url);
    if (r.canonical && r.canonical !== r.url) {
      issues.push(`Canonical mismatch: file ${r.url} → canonical ${r.canonical}`);
    }
    if (r.url.includes('.html') && r.canonical && !r.canonical.includes('.html') && !r.canonical.endsWith('/')) {
      // mixed convention note
    }
  }
  const htmlPages = rows.filter((r) => r.url.match(/\.html($|\?)/));
  const slashPages = rows.filter((r) => r.url.endsWith('/') && !r.url.includes('.html'));
  return { issues, htmlCount: htmlPages.length, slashCount: slashPages.length, redirectsNote: '_redirects maps legacy paths' };
}

function buildInlinks(rows) {
  const pathToUrl = new Map(rows.map((r) => [r.rel.replace(/\\/g, '/'), r.url]));
  const urlIn = Object.fromEntries(rows.map((r) => [r.url, 0]));
  for (const r of rows) {
    const html = fs.readFileSync(path.join(ROOT, r.rel.replace(/\//g, path.sep)), 'utf8');
    for (const href of internalHrefs(html)) {
      const norm = normalizeInternalTarget(href);
      if (!norm) continue;
      let targetUrl = null;
      if (norm === '' || norm === 'index.html') targetUrl = `${SITE}/`;
      else if (norm.endsWith('.html')) targetUrl = `${SITE}/${norm}`;
      else if (norm.startsWith('blog/') && !norm.endsWith('/')) targetUrl = `${SITE}/${norm}/`;
      else if (norm.startsWith('regions/')) targetUrl = `${SITE}/${norm.replace(/\/?$/, '/')}`;
      else targetUrl = `${SITE}/${norm}`;
      if (urlIn[targetUrl] !== undefined) urlIn[targetUrl] += 1;
    }
  }
  return urlIn;
}

function templatedCandidates(rows) {
  const blog = rows.filter((r) => r.slug);
  const byPrefix = {};
  for (const r of blog) {
    if (r.slug.startsWith('why-')) (byPrefix['why-*'] ||= []).push(r);
    if (/review/i.test(r.slug)) (byPrefix['*-review'] ||= []).push(r);
    if (/wild-bandito/.test(r.slug)) (byPrefix['wild-bandito-dup'] ||= []).push(r);
    if (/why-multi-game-casino-platforms/.test(r.slug)) (byPrefix['multi-game-dup'] ||= []).push(r);
    if (/why-online-casinos-compete/.test(r.slug)) (byPrefix['streaming-dup'] ||= []).push(r);
  }
  return byPrefix;
}

function main() {
  const files = collectPages();
  const rows = files.map(auditPage).sort((a, b) => a.url.localeCompare(b.url));
  const inlinks = buildInlinks(rows);
  for (const r of rows) r.inLinks = inlinks[r.url] || 0;

  const dups = findDuplicates(rows);
  const stats = statConflicts(rows);
  const urlIssues = urlPatternIssues(rows);
  const clusters = {};
  for (const r of rows.filter((x) => x.slug)) {
    const c = clusterPost(r.slug, r.title);
    clusters[c] ||= [];
    clusters[c].push({ slug: r.slug, title: r.title, words: r.words });
  }

  const thin = rows.filter((r) => r.words < 600);
  const noByline = rows.filter((r) => r.slug && r.byline === 'n');
  const noImg = rows.filter((r) => r.slug && r.inBodyImages < 1);

  let md = `# SEO Audit — php777.pro (Phase 1)\n\n`;
  md += `Generated: ${new Date().toISOString().slice(0, 10)} · **${rows.length}** indexable HTML routes audited (excludes \`partials/\`, \`dist/\`, \`scripts/templates/\`).\n\n`;

  md += `## Stack snapshot (inspection)\n\n`;
  md += `| Item | Finding |\n|------|--------|\n`;
  md += `| Stack | Static HTML + Cloudflare Pages (\`wrangler pages deploy\`) |\n`;
  md += `| Content | Strapi sync → \`scripts/content-sync.js\` + \`blog/<slug>/index.html\` |\n`;
  md += `| Shared chrome | \`partials/*.html\` via \`js/load-partials.js\` (header/footer/EEAT not in raw HTML until JS) |\n`;
  md += `| Hub pages | Root \`*.html\` + \`regions/<market>/index.html\` |\n`;
  md += `| Blog URLs | \`https://php777.pro/blog/<slug>/\` (trailing slash) |\n`;
  md += `| Hub URLs | Mostly \`/*.html\` canonicals; regions use trailing slash |\n`;
  md += `| Redirects | \`_redirects\` (legacy regional duplicates → \`/regions/...\`) |\n`;
  md += `| Sitemap | Static \`sitemap.xml\` (+ blog section from \`blogs.json\`) |\n`;
  md += `| Robots | \`robots.txt\` allow-all + sitemap URL |\n\n`;

  md += `## Page inventory\n\n`;
  md += `| URL | Title (truncated) | Meta desc (len) | H1 (truncated) | H2 | Words | Canonical | Robots | Schema | Out links | In links | Byline | Updated |\n`;
  md += `|-----|-------------------|-----------------|----------------|----:|------:|-----------|--------|--------|----------:|---------:|:------:|:-------:|\n`;
  for (const r of rows) {
    const t = r.title.length > 48 ? `${r.title.slice(0, 45)}…` : r.title;
    const h = r.h1.length > 40 ? `${r.h1.slice(0, 37)}…` : r.h1;
    const cd = r.canonical === r.url ? 'ok' : '≠';
    md += `| ${r.url} | ${t.replace(/\|/g, '/')} | ${r.metaDesc.length} | ${h.replace(/\|/g, '/')} | ${r.h2Count} | ${r.words} | ${cd} | ${r.robots || '—'} | ${r.schema.replace(/\|/g, '/')} | ${r.outLinks} | ${r.inLinks} | ${r.byline} | ${r.lastUpdated} |\n`;
  }

  md += `\n## Flags\n\n### Duplicate / near-duplicate metadata\n\n`;
  const printDup = (label, arr) => {
    md += `**${label}** (${arr.length} groups)\n\n`;
    for (const [k, urls] of arr.slice(0, 25)) {
      md += `- \`${k.slice(0, 80)}${k.length > 80 ? '…' : ''}\` → ${urls.length} URLs: ${urls.slice(0, 3).join(', ')}${urls.length > 3 ? '…' : ''}\n`;
    }
    if (arr.length > 25) md += `- … and ${arr.length - 25} more groups\n`;
    md += `\n`;
  };
  printDup('Duplicate titles', dups.titles);
  printDup('Duplicate meta descriptions', dups.descs);
  printDup('Duplicate H1s', dups.h1s);

  md += `### Thin content (< 600 words in main/article prose)\n\n`;
  md += `${thin.length} pages. `;
  md += thin.slice(0, 15).map((r) => `[${r.words}] ${r.url}`).join(' · ');
  if (thin.length > 15) md += ` · … +${thin.length - 15} more`;
  md += `\n\n`;

  md += `### Blog posts without visible byline\n\n`;
  md += `${noByline.length} of ${rows.filter((r) => r.slug).length} posts. `;
  md += noByline.length ? `Most use Organization \`author\` in JSON-LD only — no HTML "Written by" line.\n\n` : '\n\n';

  md += `### Blog posts with no in-body images (approx.)\n\n`;
  md += `${noImg.length} posts (hero/background excluded). Examples: `;
  md += noImg.slice(0, 10).map((r) => r.slug).join(', ');
  if (noImg.length > 10) md += `, +${noImg.length - 10} more`;
  md += `\n\n`;

  md += `### Conflicting numeric / marketing claims (grep-based)\n\n`;
  md += `| Claim pattern | Pages mentioning (count) |\n|---------------|---------------------------|\n`;
  for (const [name, urls] of Object.entries(stats)) {
    md += `| ${name} | ${urls.length} |\n`;
  }
  md += `\n**Note:** Homepage/hero uses **1,200+** games; \`slots.html\` uses **920+** slots; \`about-us.html\` uses both in one paragraph. Legacy root \`philippines.html\` / \`malaysia.html\` still in repo but redirect to \`/regions/...\`.\n\n`;

  md += `### URL pattern inconsistencies\n\n`;
  md += `- Canonical \`.html\` hub pages: **${urlIssues.htmlCount}** · Trailing-slash routes: **${urlIssues.slashCount}** (blog + regions).\n`;
  md += `- \`_redirects\` consolidates \`/philippines\`, \`/malaysia\`, \`/singapore\`, \`regions.html\` → regional hubs.\n`;
  md += `- Broken/stale internal targets spotted in hub pages (pre-fix backlog): \`/author/leonard-du\`, \`/about\`, \`/assets/img/banners/*\` on some templates — verify in crawl.\n`;
  if (urlIssues.issues.length) {
    md += `- Canonical mismatches (sample, max 20):\n`;
    for (const line of urlIssues.issues.slice(0, 20)) md += `  - ${line}\n`;
  }
  md += `\n`;

  md += `### Named reviewer in repo\n\n`;
  md += `- **Leonard Du** — \`page-byline\` on \`slots.html\`, \`promotions.html\`, \`terms-conditions.html\`; links to \`/author/leonard-du\` (page may not exist yet).\n\n`;

  md += `## Blog clusters (for Phase 5 planning)\n\n`;
  for (const [name, posts] of Object.entries(clusters).sort((a, b) => b[1].length - a[1].length)) {
    md += `### ${name} (${posts.length})\n\n`;
    md += posts
      .sort((a, b) => a.slug.localeCompare(b.slug))
      .slice(0, 12)
      .map((p) => `- \`${p.slug}\` (${p.words}w) — ${p.title.slice(0, 60)}\n`)
      .join('');
    if (posts.length > 12) md += `- … +${posts.length - 12} more slugs\n`;
    md += `\n`;
  }

  md += `## Near-duplicate / templated post candidates (do not act yet)\n\n`;
  const templ = templatedCandidates(rows);
  for (const [k, list] of Object.entries(templ)) {
    md += `**${k}** (${list.length}): `;
    md += list.map((r) => r.slug).join(', ');
    md += `\n\n`;
  }
  md += `| Suggested action | Slugs |\n|------------------|-------|\n`;
  md += `| **merge or noindex** | \`wild-bandito-review-one-of-pg-softs-highest-volatility-games\` vs \`wild-bandito-review-pg-softs-high-volatility-slot-experience\` |\n`;
  md += `| **merge or noindex** | \`why-multi-game-casino-platforms-keep-players-engaged-longer\` vs \`...-longer-than-single-category-sites\` |\n`;
  md += `| **merge or noindex** | \`why-online-casinos-compete-with-streaming-apps\` vs \`...-for-user-attention\` |\n`;
  md += `| **rewrite cluster** | Many \`why-*\` thought-leadership posts share similar structure (EEAT panel + hub footer) |\n`;
  md += `| **noindex candidate** | Legacy duplicate home clones: \`philippines.html\`, \`malaysia.html\`, \`singapore.html\`, \`regions.html\` (already 301'd; files still on disk) |\n`;

  md += `\n## Sitemap cross-check\n\n`;
  const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const auditedUrls = new Set(rows.map((r) => r.url));
  const inSitemapNotAudited = locs.filter((u) => !auditedUrls.has(u) && u.startsWith(SITE));
  const auditedNotInSitemap = [...auditedUrls].filter((u) => !locs.includes(u) && !u.includes('philippines.html'));
  md += `- Sitemap URLs: **${locs.length}** · Audited routes: **${rows.length}**\n`;
  md += `- In sitemap but not in file inventory: ${inSitemapNotAudited.length}\n`;
  if (inSitemapNotAudited.slice(0, 5).length) md += `  - e.g. ${inSitemapNotAudited.slice(0, 5).join(', ')}\n`;
  md += `- On disk but missing from sitemap (sample): ${auditedNotInSitemap.slice(0, 8).join(', ') || 'none'}\n`;

  fs.writeFileSync(OUT, md, 'utf8');
  console.log(`Wrote ${OUT} (${rows.length} pages)`);
}

main();