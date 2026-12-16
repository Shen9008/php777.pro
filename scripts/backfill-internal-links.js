'use strict';

const fs = require('fs');
const path = require('path');
const { injectInternalLinks } = require('./lib/inject-internal-links.js');
const { extractArticleProse } = require('./lib/extract-article-prose.js');
const { ensureHubLinksFooter } = require('./lib/hub-links-footer.js');

const ROOT = path.resolve(__dirname, '..');
const BLOG_DIR = path.join(ROOT, 'blog');
const BLOGS_JSON_PATH = path.join(ROOT, 'assets/data/blogs.json');

const STRIP_INTERNAL_LINKS_RE = /<a href="\/blog\/[^"]+\/"[^>]*>([^<]+)<\/a>/g;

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

function loadBlogs() {
  const raw = fs.readFileSync(BLOGS_JSON_PATH, 'utf8');
  const data = JSON.parse(raw);
  return Array.isArray(data) ? data : [];
}

function backfillFile(filePath, blogs, force) {
  let content = fs.readFileSync(filePath, 'utf8');
  const slug = path.basename(path.dirname(filePath));

  const extracted = extractArticleProse(content);
  if (!extracted) {
    return { status: 'skip', reason: 'could not find article-prose block' };
  }

  const originalInnerHtml = extracted.innerHtml;
  let innerHtml = originalInnerHtml;
  if (force) {
    innerHtml = innerHtml.replace(STRIP_INTERNAL_LINKS_RE, '$1');
  }

  const blogEntry = blogs.find((b) => b.slug === slug);
  const relatedSlugs = new Set(blogEntry?.related_posts || []);
  let injected = injectInternalLinks(innerHtml, blogs, slug, { relatedSlugs });
  injected = ensureHubLinksFooter(injected);

  if (injected === originalInnerHtml) {
    return { status: 'skip', reason: 'no links added' };
  }

  const openTagEnd = content.indexOf('>', extracted.outerStart) + 1;
  const closeTagStart = extracted.outerEnd - '</div>'.length;
  const newContent =
    content.slice(0, openTagEnd) +
    '\n            ' +
    injected +
    '\n          ' +
    content.slice(closeTagStart);

  fs.writeFileSync(filePath, newContent, 'utf8');
  return { status: 'updated' };
}

function run() {
  const force = process.argv.includes('--force');
  const blogs = loadBlogs();
  const paths = getArticlePaths();

  console.log(
    `Found ${paths.length} article(s), ${blogs.length} posts in blogs.json.${force ? ' (--force: re-injecting all)' : ''}`,
  );

  let updated = 0;
  let skipped = 0;

  for (const p of paths) {
    const r = backfillFile(p, blogs, force);
    if (r.status === 'updated') {
      updated++;
    } else {
      skipped++;
    }
  }

  console.log(`\nDone. Updated: ${updated}, Skipped: ${skipped}`);
}

run();