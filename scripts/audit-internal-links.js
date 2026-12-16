'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const BLOG_DIR = path.join(ROOT, 'blog');

const { extractArticleProse } = require('./lib/extract-article-prose.js');
const INTERNAL_LINK_RE = /href="\/blog\/([^/"]+)\//g;
const HUB_LINK_RE = /href="\/(slots\.html|live-casino\.html|sportsbook\.html|regions\/philippines\/|responsible-gambling\.html)"/g;

function getArticlePaths() {
  const entries = fs.readdirSync(BLOG_DIR, { withFileTypes: true });
  const paths = [];
  for (const e of entries) {
    if (e.isDirectory()) {
      const indexPath = path.join(BLOG_DIR, e.name, 'index.html');
      if (fs.existsSync(indexPath)) {
        paths.push(indexPath);
      }
    }
  }
  return paths;
}

function auditFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const slug = path.basename(path.dirname(filePath));

  const extracted = extractArticleProse(content);
  if (!extracted) {
    return { slug, count: 0, linkedSlugs: [], error: 'could not find article-prose block' };
  }

  const proseHtml = extracted.innerHtml;
  const linkedSlugs = [];
  let m;
  while ((m = INTERNAL_LINK_RE.exec(proseHtml)) !== null) {
    linkedSlugs.push(m[1]);
  }
  let hubCount = 0;
  while (HUB_LINK_RE.exec(proseHtml) !== null) hubCount += 1;

  const count = linkedSlugs.length;
  return { slug, count, hubCount, linkedSlugs };
}

function run() {
  const paths = getArticlePaths();
  const results = paths.map((p) => auditFile(p));

  results.sort((a, b) => a.count - b.count);

  console.log(`Audit report: ${results.length} articles\n`);

  let zeroCount = 0;
  for (const r of results) {
    const total = r.count + (r.hubCount || 0);
    const status = total < 3 ? '  <-- needs attention' : '';
    console.log(
      `  ${r.slug.padEnd(55)} ${String(r.count).padStart(2)} blog + ${String(r.hubCount || 0).padStart(2)} hub${status}`,
    );
    if (total < 3) zeroCount++;
  }

  console.log(`\nSummary: ${zeroCount} article(s) with fewer than 3 combined blog/hub links.`);
}

run();
