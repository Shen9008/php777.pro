'use strict';

const fs = require('fs');
const path = require('path');
const { hubSpokeSection } = require('./lib/hub-spoke-html.js');
const { writeCanonicalSitemap, mergeLoserSlugs } = require('./lib/sitemap-canonical.js');

const ROOT = path.resolve(__dirname, '..');
const BLOG_INDEX = path.join(ROOT, 'blog/index.html');
const BLOGS_JSON = path.join(ROOT, 'assets/data/blogs.json');

const HUB_FILES = [
  { file: 'slots.html', key: 'slots', marker: 'slots' },
  { file: 'live-casino.html', key: 'liveCasino', marker: 'live-casino' },
  { file: 'sportsbook.html', key: 'sportsbook', marker: 'sportsbook' },
  { file: 'promotions.html', key: 'promotions', marker: 'promotions' },
];

const REGION_FILES = [
  { file: 'regions/philippines/index.html', key: 'regionsPhilippines', marker: 'philippines' },
];

function injectHubOnPage(rel, key, marker) {
  const filePath = path.join(ROOT, rel);
  if (!fs.existsSync(filePath)) return false;
  let html = fs.readFileSync(filePath, 'utf8');
  if (html.includes(`id="hub-spoke-${marker}"`)) return false;
  const section = hubSpokeSection(key).trim();
  const next = html.replace(
    /(\s*<\/div>\s*\n\s*<\/section>\s*\n\s*<\/main>)/,
    `\n${section}\n$1`,
  );
  if (next === html) return false;
  fs.writeFileSync(filePath, next, 'utf8');
  return true;
}

function stripDuplicateHubFooters() {
  const blogDir = path.join(ROOT, 'blog');
  const re = /\s*<p class="hub-links-footer">[\s\S]*?<\/p>/g;
  let n = 0;
  for (const name of fs.readdirSync(blogDir)) {
    const p = path.join(blogDir, name, 'index.html');
    if (!fs.existsSync(p)) continue;
    let html = fs.readFileSync(p, 'utf8');
    if (!html.includes('hub-links-footer')) continue;
    const next = html.replace(re, '');
    if (next !== html) {
      fs.writeFileSync(p, next, 'utf8');
      n += 1;
    }
  }
  return n;
}

function buildBlogArchiveNav(posts, excluded) {
  const items = posts
    .filter((p) => p.slug && !excluded.has(p.slug))
    .sort((a, b) => String(a.title || a.slug).localeCompare(String(b.title || b.slug)))
    .map(
      (p) =>
        `            <li><a href="/blog/${p.slug}/">${p.title || p.slug}</a></li>`,
    )
    .join('\n');
  return `        <details class="blog-archive-details feature-card">
          <summary class="blog-archive-details__summary">Browse all ${posts.filter((p) => !excluded.has(p.slug)).length} articles (A–Z)</summary>
          <ul class="blog-archive-details__list">
${items}
          </ul>
        </details>`;
}

function injectBlogArchive() {
  let html = fs.readFileSync(BLOG_INDEX, 'utf8');
  const posts = JSON.parse(fs.readFileSync(BLOGS_JSON, 'utf8'));
  const excluded = mergeLoserSlugs();
  const nav = buildBlogArchiveNav(posts, excluded);
  const start = '<!-- BLOG_ARCHIVE_START -->';
  const end = '<!-- BLOG_ARCHIVE_END -->';
  if (!html.includes(start)) {
    html = html.replace(
      /(<nav class="blog-pagination"[^>]*>)/,
      `${start}\n${nav}\n        ${end}\n        $1`,
    );
  } else {
    html = html.replace(new RegExp(`${start}[\\s\\S]*?${end}`), `${start}\n${nav}\n        ${end}`);
  }
  fs.writeFileSync(BLOG_INDEX, html, 'utf8');
}

function patchGuidePages() {
  const guides = [
    ['guides/php777-review/index.html', '/slots.html', 'slots'],
    ['guides/gcash-maya-payments/index.html', '/regions/philippines/', 'Philippines hub'],
    ['guides/bonus-wagering/index.html', '/promotions.html', 'promotions hub'],
    ['guides/responsible-gambling-self-exclusion/index.html', '/responsible-gambling.html', 'responsible gambling hub'],
  ];
  let n = 0;
  for (const [rel, hubHref, hubLabel] of guides) {
    const p = path.join(ROOT, rel);
    if (!fs.existsSync(p)) continue;
    let html = fs.readFileSync(p, 'utf8');
    const block = `<p class="hub-spoke__back"><a href="${hubHref}">${hubLabel}</a> · <a href="/blog/">Related articles</a></p>`;
    if (html.includes('hub-spoke__back')) continue;
    html = html.replace(
      /(<h2>Related reading<\/h2>)/,
      `${block}\n        $1`,
    );
    fs.writeFileSync(p, html, 'utf8');
    n += 1;
  }
  return n;
}

function main() {
  let hubs = 0;
  for (const h of HUB_FILES) {
    if (injectHubOnPage(h.file, h.key, h.marker)) hubs += 1;
  }
  for (const r of REGION_FILES) {
    if (injectHubOnPage(r.file, r.key, r.marker)) hubs += 1;
  }

  const stripped = stripDuplicateHubFooters();
  injectBlogArchive();
  const guides = patchGuidePages();
  const { path: sitemapPath, count } = writeCanonicalSitemap();

  console.log(
    `phase6-linking: hubs=${hubs} hub-footers-removed=${stripped} guides=${guides} sitemap_urls=${count} -> ${path.relative(ROOT, sitemapPath)}`,
  );
}

main();