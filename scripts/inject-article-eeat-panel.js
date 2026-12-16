'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const BLOG_DIR = path.join(ROOT, 'blog');
const PANEL_PATH = path.join(ROOT, 'partials/article-eeat-panel.html');
const MARKER = 'article-eeat-panel';
const INSERT_BEFORE_RE =
  /<section class="section section--tight blog-inline-cta">/;
const LEGACY_INSERT_BEFORE_RE =
  /<\/div>\s*\n\s*<\/div>\s*\n\s*<div id="partial-sidebar">/;

function getArticlePaths() {
  return fs
    .readdirSync(BLOG_DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => path.join(BLOG_DIR, e.name, 'index.html'))
    .filter((p) => fs.existsSync(p));
}

function run() {
  const panel = fs.readFileSync(PANEL_PATH, 'utf8').trim();
  const paths = getArticlePaths();
  let updated = 0;
  let skipped = 0;

  for (const filePath of paths) {
    let content = fs.readFileSync(filePath, 'utf8');
    if (content.includes(MARKER)) {
      skipped++;
      continue;
    }
    if (INSERT_BEFORE_RE.test(content)) {
      content = content.replace(INSERT_BEFORE_RE, `${panel}\n\n          $&`);
    } else if (LEGACY_INSERT_BEFORE_RE.test(content)) {
      content = content.replace(LEGACY_INSERT_BEFORE_RE, `\n            ${panel}\n          $&`);
    } else {
      skipped++;
      continue;
    }
    fs.writeFileSync(filePath, content, 'utf8');
    updated++;
  }

  console.log(`article-eeat-panel: updated ${updated}, skipped ${skipped}, total ${paths.length}`);
}

run();