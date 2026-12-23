'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SKIP_DIRS = new Set(['node_modules', 'dist', '.cursor', '.wrangler', 'partials', 'assets']);

function walkHtml(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const name of fs.readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) {
      if (dir === ROOT && name === 'scripts') continue;
      walkHtml(p, out);
    } else if (name.endsWith('.html')) out.push(p);
  }
  return out;
}

function deferLoadPartials(html) {
  let next = html;
  next = next.replace(
    /<script src="(\.\.\/)*js\/load-partials\.js"><\/script>/g,
    (m) => m.replace('<script src=', '<script defer src='),
  );
  return next;
}

function deferBlogIndexScript(html) {
  return html.replace(
    /<script src="\.\.\/js\/blog-index\.js"><\/script>/,
    '<script src="../js/blog-index.js" defer></script>',
  );
}

function fixBlogNavLinks(html) {
  return html
    .replace(/href="\/blog\/index\/"/g, 'href="/blog/"')
    .replace(/href="\{\{base\}\}blog\/index\.html"/g, 'href="{{base}}blog/"');
}

function auditAffiliateLinks(html) {
  const bad = [];
  const re = /<a\s+[^>]*href="https:\/\/reffpa\.com[^"]*"[^>]*>/gi;
  let m;
  while ((m = re.exec(html))) {
    if (!/rel="[^"]*sponsored/i.test(m[0])) bad.push(m[0].slice(0, 80));
  }
  return bad;
}

function main() {
  const files = walkHtml(ROOT);
  let deferCount = 0;
  let blogIndex = 0;
  let linkFixes = 0;
  const affiliateIssues = [];

  for (const filePath of files) {
    let html = fs.readFileSync(filePath, 'utf8');
    const before = html;
    html = deferLoadPartials(html);
    html = fixBlogNavLinks(html);
    if (filePath.endsWith(`${path.sep}blog${path.sep}index.html`)) {
      html = deferBlogIndexScript(html);
      html = html.replace(
        /<img src="\.\.\/images\/hero\/blog\.webp"([^>]*)alt=""/,
        '<img src="../images/hero/blog.webp"$1alt="PHP777 blog guides and slot reviews"',
      );
    }
    if (html !== before) {
      fs.writeFileSync(filePath, html, 'utf8');
      if (deferLoadPartials(before) !== before) deferCount += 1;
      if (fixBlogNavLinks(before) !== before) linkFixes += 1;
      if (filePath.endsWith(`${path.sep}blog${path.sep}index.html`)) blogIndex += 1;
    }
    affiliateIssues.push(...auditAffiliateLinks(html));
  }

  const headerPath = path.join(ROOT, 'partials/header.html');
  let header = fs.readFileSync(headerPath, 'utf8');
  const headerNext = fixBlogNavLinks(header);
  if (headerNext !== header) {
    fs.writeFileSync(headerPath, headerNext, 'utf8');
  }

  console.log(
    `phase7-perf: defer_patched=${deferCount} blog_index=${blogIndex} blog_link_fixes=${linkFixes} affiliate_rel_issues=${affiliateIssues.length}`,
  );
  if (affiliateIssues.length) {
    console.warn('phase7-perf: sample affiliate without sponsored rel:', affiliateIssues[0]);
  }
}

main();