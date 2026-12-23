'use strict';

const fs = require('fs');
const path = require('path');
const { SITE_ORIGIN } = require('./site-config.js');
const phase5 = require('../../assets/data/phase5-content-actions.json');

const ROOT = path.resolve(__dirname, '../..');
const SKIP_DIRS = new Set(['node_modules', 'dist', '.cursor', '.wrangler', 'partials', 'assets', 'scripts']);

function mergeLoserSlugs() {
  return new Set(
    (phase5.merges || []).map((m) =>
      m.redirectFrom.replace(/^\/blog\//, '').replace(/\/$/, ''),
    ),
  );
}

function legacyNoindexRel() {
  return new Set(phase5.legacyNoindex || []);
}

function walkHtml(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const name of fs.readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) walkHtml(p, out);
    else if (name.endsWith('.html')) out.push(p);
  }
  return out;
}

function fileToCanonicalUrl(rel) {
  const r = rel.replace(/\\/g, '/');
  if (r === 'index.html') return `${SITE_ORIGIN}/`;
  if (r === 'blog/index.html') return `${SITE_ORIGIN}/blog/`;
  if (r.startsWith('blog/') && r.endsWith('/index.html')) {
    const slug = r.slice('blog/'.length, -'/index.html'.length);
    return `${SITE_ORIGIN}/blog/${slug}/`;
  }
  if (r.startsWith('regions/') && r.endsWith('/index.html')) {
    const region = r.slice('regions/'.length, -'/index.html'.length);
    return `${SITE_ORIGIN}/regions/${region}/`;
  }
  if (r.startsWith('guides/') && r.endsWith('/index.html')) {
    const slug = r.slice('guides/'.length, -'/index.html'.length);
    return `${SITE_ORIGIN}/guides/${slug}/`;
  }
  if (r.startsWith('authors/') && r.endsWith('/index.html')) {
    const slug = r.slice('authors/'.length, -'/index.html'.length);
    return `${SITE_ORIGIN}/authors/${slug}/`;
  }
  if (r === 'editorial-team/index.html') return `${SITE_ORIGIN}/editorial-team/`;
  return `${SITE_ORIGIN}/${r}`;
}

function isNoindex(html) {
  const m = html.match(/<meta\s+name="robots"\s+content="([^"]+)"/i);
  if (!m) return false;
  return /noindex/i.test(m[1]);
}

function extractLastmod(html, filePath) {
  const mod = html.match(/"dateModified"\s*:\s*"([^"]+)"/);
  if (mod) return mod[1].slice(0, 10);
  const pub = html.match(/"datePublished"\s*:\s*"([^"]+)"/);
  if (pub) return pub[1].slice(0, 10);
  const st = fs.statSync(filePath);
  return st.mtime.toISOString().slice(0, 10);
}

function priorityFor(url) {
  if (url === `${SITE_ORIGIN}/`) return '1.0';
  if (url.includes('/regions/philippines/')) return '0.85';
  if (url.includes('/regions/')) return '0.75';
  if (/\.html$/.test(url) && !url.includes('/blog/')) {
    if (/slots|live-casino|sportsbook|promotions/.test(url)) return '0.9';
    if (/about|help|responsible/.test(url)) return '0.8';
    return '0.7';
  }
  if (url.includes('/guides/')) return '0.8';
  if (url.includes('/blog/') && !url.endsWith('/blog/')) return '0.7';
  if (url.endsWith('/blog/')) return '0.9';
  if (url.includes('/authors/') || url.includes('/editorial-team/')) return '0.6';
  return '0.6';
}

function changefreqFor(url) {
  if (url === `${SITE_ORIGIN}/` || url.endsWith('/blog/')) return 'weekly';
  if (url.includes('/blog/')) return 'monthly';
  return 'monthly';
}

function collectIndexableUrls() {
  const losers = mergeLoserSlugs();
  const legacy = legacyNoindexRel();
  const files = walkHtml(ROOT).filter((p) => {
    const rel = path.relative(ROOT, p).replace(/\\/g, '/');
    if (rel.startsWith('scripts/')) return false;
    if (legacy.has(rel)) return false;
    return true;
  });

  const entries = [];
  for (const filePath of files) {
    const rel = path.relative(ROOT, filePath).replace(/\\/g, '/');
    const html = fs.readFileSync(filePath, 'utf8');
    if (isNoindex(html)) continue;
    const url = extractCanonical(html) || fileToCanonicalUrl(rel);
    if (rel.startsWith('blog/') && rel !== 'blog/index.html') {
      const slug = rel.slice('blog/'.length, -'/index.html'.length);
      if (losers.has(slug)) continue;
    }
    entries.push({ url, lastmod: extractLastmod(html, filePath) });
  }

  const seen = new Set();
  const unique = [];
  for (const e of entries.sort((a, b) => a.url.localeCompare(b.url))) {
    if (seen.has(e.url)) continue;
    seen.add(e.url);
    unique.push(e);
  }
  return unique;
}

function extractCanonical(html) {
  const m = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
  return m ? m[1].trim() : '';
}

function buildSitemapXml(entries) {
  const body = entries
    .map(
      (e) => `  <url>
    <loc>${e.url}</loc>
    <lastmod>${e.lastmod}</lastmod>
    <changefreq>${changefreqFor(e.url)}</changefreq>
    <priority>${priorityFor(e.url)}</priority>
  </url>`,
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`;
}

function writeCanonicalSitemap(outPath) {
  const entries = collectIndexableUrls();
  const xml = buildSitemapXml(entries);
  fs.writeFileSync(outPath || path.join(ROOT, 'sitemap.xml'), xml, 'utf8');
  return { path: outPath || path.join(ROOT, 'sitemap.xml'), count: entries.length };
}

module.exports = {
  collectIndexableUrls,
  buildSitemapXml,
  writeCanonicalSitemap,
  mergeLoserSlugs,
};