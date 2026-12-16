'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const BLOG_DIR = path.join(ROOT, 'blog');

const REPLACEMENTS = [
  [/href="\/responsible-gambling\/"/g, 'href="/responsible-gambling.html"'],
  [
    /<a href="https:\/\/reffpa\.com[^"]*"[^>]*class="btn btn--primary"[^>]*>Claim bonus<\/a>/g,
    '<a href="/promotions.html" class="btn btn--primary">View promotions</a>',
  ],
];

function run() {
  const dirs = fs.readdirSync(BLOG_DIR, { withFileTypes: true }).filter((d) => d.isDirectory());
  let updated = 0;
  for (const d of dirs) {
    const file = path.join(BLOG_DIR, d.name, 'index.html');
    if (!fs.existsSync(file)) continue;
    let html = fs.readFileSync(file, 'utf8');
    const orig = html;
    for (const [re, rep] of REPLACEMENTS) {
      html = html.replace(re, rep);
    }
    if (html !== orig) {
      fs.writeFileSync(file, html, 'utf8');
      updated++;
    }
  }
  console.log(`patch-blog-inline-cta: updated ${updated} articles`);
}

run();