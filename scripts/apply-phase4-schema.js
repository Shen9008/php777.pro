'use strict';

const fs = require('fs');
const path = require('path');
const {
  organization,
  website,
  webPage,
  breadcrumbList,
  article,
  blogListing,
  faqPage,
  personPage,
  graphDocument,
  scriptTags,
} = require('./lib/schema-jsonld.js');
const { SITE_ORIGIN } = require('./lib/site-config.js');

const ROOT = path.resolve(__dirname, '..');
const SKIP_DIRS = new Set(['node_modules', 'dist', '.cursor', '.wrangler', 'partials']);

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

function stripHtml(s) {
  return s
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTitle(html) {
  const m = html.match(/<title>([^<]*)<\/title>/i);
  return m ? m[1].replace(/&amp;/g, '&').trim() : '';
}

function extractMetaDescription(html) {
  const m = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  return m ? m[1].trim() : '';
}

function extractCanonical(html) {
  const m = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
  return m ? m[1].trim() : '';
}

function extractH1(html) {
  const m = html.match(/<h1[^>]*class="[^"]*(?:page-hero__title|hero__title)[^"]*"[^>]*>([^<]*)<\/h1>/i);
  return m ? stripHtml(m[1]) : '';
}

function extractDatesFromArticleJson(html) {
  const block = html.match(/"@type"\s*:\s*"Article"[\s\S]*?datePublished":"([^"]+)"[\s\S]*?dateModified":"([^"]+)"/);
  if (block) return { datePublished: block[1], dateModified: block[2] };
  const pub = html.match(/"datePublished"\s*:\s*"([^"]+)"/);
  const mod = html.match(/"dateModified"\s*:\s*"([^"]+)"/);
  return { datePublished: pub?.[1] || '', dateModified: mod?.[1] || pub?.[1] || '' };
}

function extractTwitterImage(html) {
  const m = html.match(/<meta\s+name="twitter:image"\s+content="([^"]+)"/i);
  return m ? m[1].trim() : '';
}

function removeLdJsonScripts(html) {
  return html.replace(/\s*<script[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/gi, '');
}

function injectScripts(html, tags) {
  const cleaned = removeLdJsonScripts(html);
  return cleaned.replace('</head>', `\n${tags}\n</head>`);
}

function parseIndexFaq(html) {
  const items = [];
  const re = /<summary class="faq__summary">([^<]*)<\/summary>\s*<div class="faq__body">\s*<p>([\s\S]*?)<\/p>/gi;
  let m;
  while ((m = re.exec(html))) {
    items.push({ question: stripHtml(m[1]), answer: stripHtml(m[2]) });
  }
  return items;
}

function parseHelpCenterFaq(html) {
  const items = [];
  const re =
    /<h3 class="listicle-item__title">([\s\S]*?)<\/h3>\s*<p class="listicle-item__text">([\s\S]*?)<\/p>/gi;
  let m;
  while ((m = re.exec(html))) {
    items.push({ question: stripHtml(m[1]), answer: stripHtml(m[2]) });
  }
  return items;
}

function hubBreadcrumb(url, title) {
  if (url === `${SITE_ORIGIN}/`) return null;
  return breadcrumbList([
    { name: 'Home', item: `${SITE_ORIGIN}/` },
    { name: title, item: url },
  ]);
}

function regionBreadcrumb(regionName, url) {
  return breadcrumbList([
    { name: 'Home', item: `${SITE_ORIGIN}/` },
    { name: regionName, item: url },
  ]);
}

function processIndex(html) {
  const url = `${SITE_ORIGIN}/`;
  const name = extractH1(html) || extractTitle(html);
  const description = extractMetaDescription(html);
  const faqItems = parseIndexFaq(html);
  const nodes = [
    organization(),
    website({ description }),
    webPage({ url, name, description, inLanguage: 'en-PH' }),
  ];
  if (faqItems.length) {
    nodes.push(
      faqPage({
        url,
        name: 'PHP777 review FAQ',
        description,
        mainEntity: faqItems,
      }),
    );
  }
  return injectScripts(html, scriptTags([graphDocument(nodes)]));
}

function processHelpCenter(html) {
  const url = extractCanonical(html) || `${SITE_ORIGIN}/help-center.html`;
  const name = extractTitle(html);
  const description = extractMetaDescription(html);
  const faqItems = parseHelpCenterFaq(html);
  const nodes = [
    organization(),
    webPage({ url, name, description }),
    hubBreadcrumb(url, 'Help Center') || breadcrumbList([{ name: 'Home', item: `${SITE_ORIGIN}/` }]),
  ];
  if (faqItems.length) {
    nodes.push(faqPage({ url, name, description, mainEntity: faqItems }));
  }
  return injectScripts(html, scriptTags([graphDocument(nodes)]));
}

function processHubPage(html, breadcrumbTitle) {
  const url = extractCanonical(html);
  if (!url) return html;
  const name = extractH1(html) || extractTitle(html);
  const description = extractMetaDescription(html);
  const crumbs = hubBreadcrumb(url, breadcrumbTitle || name);
  const nodes = [organization(), webPage({ url, name, description }), crumbs];
  return injectScripts(html, scriptTags([graphDocument(nodes)]));
}

function processBlogIndex(html) {
  const url = extractCanonical(html) || `${SITE_ORIGIN}/blog/`;
  const name = extractTitle(html);
  const description = extractMetaDescription(html);
  const nodes = [
    organization(),
    blogListing({ name, description, url }),
    breadcrumbList([
      { name: 'Home', item: `${SITE_ORIGIN}/` },
      { name: 'Blog', item: url },
    ]),
  ];
  return injectScripts(html, scriptTags([graphDocument(nodes)]));
}

function processBlogPost(html, rel) {
  const slug = rel.replace(/^blog\//, '').replace(/\/index\.html$/, '');
  const url = extractCanonical(html) || `${SITE_ORIGIN}/blog/${slug}/`;
  const headline = extractH1(html) || extractTitle(html);
  const description = extractMetaDescription(html);
  const { datePublished, dateModified } = extractDatesFromArticleJson(html);
  const image = extractTwitterImage(html);
  const articleNode = article({
    headline,
    description,
    url,
    datePublished,
    dateModified,
    image: image || undefined,
  });
  const crumbs = breadcrumbList([
    { name: 'Home', item: `${SITE_ORIGIN}/` },
    { name: 'Blog', item: `${SITE_ORIGIN}/blog/` },
    { name: headline, item: url },
  ]);
  return injectScripts(html, scriptTags([articleNode, crumbs]));
}

function processAuthorPage(html) {
  const url = extractCanonical(html) || `${SITE_ORIGIN}/authors/leonard-du/`;
  const doc = personPage({
    name: 'Leonard Du',
    url,
    jobTitle: 'Senior Casino Specialist',
    description: extractMetaDescription(html),
  });
  return injectScripts(html, scriptTags([doc]));
}

function processEditorialTeam(html) {
  const url = extractCanonical(html) || `${SITE_ORIGIN}/editorial-team/`;
  const name = extractTitle(html);
  const description = extractMetaDescription(html);
  const nodes = [
    organization(),
    {
      '@type': 'CollectionPage',
      url,
      name,
      description,
      isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
    },
    breadcrumbList([
      { name: 'Home', item: `${SITE_ORIGIN}/` },
      { name: 'Editorial team', item: url },
    ]),
  ];
  return injectScripts(html, scriptTags([graphDocument(nodes)]));
}

function processRegion(html, regionLabel) {
  const url = extractCanonical(html);
  const name = extractH1(html) || extractTitle(html);
  const description = extractMetaDescription(html);
  const lang = html.includes('lang="en-MY"') ? 'en-MY' : html.includes('lang="en-SG"') ? 'en-SG' : 'en-PH';
  const nodes = [
    organization(),
    webPage({ url, name, description, inLanguage: lang }),
    regionBreadcrumb(regionLabel, url),
  ];
  return injectScripts(html, scriptTags([graphDocument(nodes)]));
}

function processFile(filePath) {
  const rel = path.relative(ROOT, filePath).replace(/\\/g, '/');
  if (rel.startsWith('scripts/')) return false;
  const html = fs.readFileSync(filePath, 'utf8');
  let next = html;

  if (rel === 'index.html') next = processIndex(html);
  else if (rel === 'help-center.html') next = processHelpCenter(html);
  else if (rel === 'blog/index.html') next = processBlogIndex(html);
  else if (rel.startsWith('blog/') && rel.endsWith('/index.html')) next = processBlogPost(html, rel);
  else if (rel === 'authors/leonard-du/index.html') next = processAuthorPage(html);
  else if (rel === 'editorial-team/index.html') next = processEditorialTeam(html);
  else if (rel === 'regions/philippines/index.html') next = processRegion(html, 'Philippines');
  else if (rel === 'regions/malaysia/index.html') next = processRegion(html, 'Malaysia');
  else if (rel === 'regions/singapore/index.html') next = processRegion(html, 'Singapore');
  else if (rel.startsWith('guides/') && rel.endsWith('/index.html')) {
    next = processHubPage(html, extractH1(html) || extractTitle(html));
  } else if (rel.endsWith('.html') && !rel.startsWith('blog/')) {
    const crumb =
      rel === 'about-us.html'
        ? 'About'
        : rel === 'privacy.html'
          ? 'Privacy Policy'
          : rel === 'terms-conditions.html'
            ? 'Terms & Conditions'
            : rel === 'responsible-gambling.html'
              ? 'Responsible Gambling'
              : extractH1(html) || extractTitle(html);
    next = processHubPage(html, crumb);
  } else return false;

  if (next !== html) {
    fs.writeFileSync(filePath, next, 'utf8');
    return true;
  }
  return false;
}

function main() {
  const files = walkHtml(ROOT);
  let n = 0;
  for (const f of files) {
    if (processFile(f)) n += 1;
  }
  console.log(`phase4-schema: refreshed JSON-LD on ${n} HTML files`);
}

main();