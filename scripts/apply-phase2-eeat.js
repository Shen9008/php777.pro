'use strict';

const fs = require('fs');
const path = require('path');
const { buildBylineHtml, buildAuthorJsonLd, DEFAULT_AUTHOR_SLUG, formatDateLongFromIso } = require('./lib/authors.js');

const ROOT = path.resolve(__dirname, '..');
const RG_NOTICE = fs.readFileSync(path.join(ROOT, 'partials/article-rg-notice.html'), 'utf8').trim();

const AFFILIATE_REL = 'sponsored nofollow noopener noreferrer';

function walkHtml(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const name of fs.readdirSync(dir)) {
    if (name === 'node_modules' || name === 'dist' || name === '.cursor') continue;
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) walkHtml(p, out);
    else if (name.endsWith('.html')) out.push(p);
  }
  return out;
}

function fixAffiliateRel(html) {
  return html.replace(/<a\s+([^>]*href="https:\/\/reffpa\.com[^"]*"[^>]*)>/gi, (match, attrs) => {
    let a = attrs.trim();
    if (/rel="/i.test(a)) a = a.replace(/rel="[^"]*"/i, `rel="${AFFILIATE_REL}"`);
    else a += ` rel="${AFFILIATE_REL}"`;
    if (!/target="/i.test(a)) a += ' target="_blank"';
    return `<a ${a}>`;
  });
}

function fixAuthorLinks(html) {
  return html
    .replace(/href="\/author\/leonard-du"/g, 'href="/authors/leonard-du/"')
    .replace(/href="\/about"/g, 'href="/about-us.html"');
}

function extractJsonLdDates(html) {
  const published = (html.match(/"datePublished"\s*:\s*"([^"]+)"/) || [])[1] || '';
  const updated = (html.match(/"dateModified"\s*:\s*"([^"]+)"/) || [])[1] || published;
  return { published, updated };
}

function extractPublishedLabel(html) {
  const m = html.match(/<p class="blog-published">([^<]+)<\/p>/);
  return m ? m[1].trim() : '';
}

function patchArticleAuthorSchema(html) {
  if (!/"@type"\s*:\s*"Article"/.test(html)) return html;
  const person = buildAuthorJsonLd(DEFAULT_AUTHOR_SLUG);
  const compact = JSON.stringify(person);
  let next = html.replace(
    /"author":\s*\{[^}]*"@type":\s*"Organization"[^}]*\}/g,
    `"author":${compact}`,
  );
  const personBlock = JSON.stringify(person, null, 4).replace(/\n/g, '\n    ');
  next = next.replace(
    /"author"\s*:\s*\{[\s\S]*?\n\s*\}/,
    `"author": ${personBlock}`,
  );
  return next;
}

function ensureBlogByline(html) {
  if (/class="blog-byline"/.test(html) || /Written by/i.test(html)) return html;
  const { published, updated } = extractJsonLdDates(html);
  const publishedLabel = extractPublishedLabel(html) || formatDateLongFromIso(published);
  const updatedLabel = formatDateLongFromIso(updated) || publishedLabel;
  const byline = buildBylineHtml({
    publishedLabel,
    updatedLabel,
    publishedIso: published,
    updatedIso: updated,
  });
  if (/<p class="blog-published">/.test(html)) {
    return html.replace(/<p class="blog-published">[^<]*<\/p>/, byline);
  }
  return html.replace(/(<h1[^>]*>[\s\S]*?<\/h1>\s*<p class="hero__subtitle">[\s\S]*?<\/p>)/, `$1\n        ${byline}`);
}

function ensureRgNotice(html) {
  if (/class="article-rg-notice"/.test(html)) return html;
  return html.replace(
    /(<section class="container section section--tight blog-featured-section">[\s\S]*?<\/section>)/,
    `$1\n\n    ${RG_NOTICE}`,
  );
}

function patchHubCopy(html) {
  let next = html;
  const replacements = [
    [/Join Now/g, 'Visit PHP777'],
    [/Claim Now/g, 'Visit PHP777'],
    [/Ready to play at PHP777\?/g, 'Considering PHP777?'],
    [/Play at PHP777/g, 'Visit PHP777'],
    [/href="\/author\/leonard-du"/g, 'href="/authors/leonard-du/"'],
  ];
  for (const [re, rep] of replacements) next = next.replace(re, rep);
  return next;
}

const HUB_TITLE_H1 = {
  'index.html': {
    title: 'PHP777 Review 2026 – Slots, Live Casino & Sports (Guide)',
    h1: 'PHP777 Review – Independent Guide for Philippines Players',
    desc: 'Independent PHP777 review for Philippines players: slots library, live casino, sportsbook, GCash & Maya banking, and safety checks — not the operator site.',
  },
  'slots.html': {
    title: 'PHP777 Slots Review – Library, Providers & RTP Guide',
    h1: 'PHP777 Slots Review – Game Library for Asian Players',
    desc: 'Our PHP777 slots review covers catalogue size, studios, RTP and jackpots. Independent guide — verify offers on the operator cashier.',
  },
  'live-casino.html': {
    title: 'PHP777 Live Casino Review – Tables & Studios Guide',
    h1: 'PHP777 Live Casino Review',
    desc: 'Independent review of PHP777 live dealer tables, studios, and mobile play. 18+ only — confirm licensing before you deposit.',
  },
  'sportsbook.html': {
    title: 'PHP777 Sportsbook Review – Markets & In-Play Guide',
    h1: 'PHP777 Sportsbook Review',
    desc: 'PHP777 sportsbook review: football, basketball, esports markets and live betting basics from php777.pro — affiliate disclosure applies.',
  },
  'promotions.html': {
    title: 'PHP777 Promotions Review – Bonuses & Wagering Guide',
    h1: 'PHP777 Promotions & Bonus Terms (Review)',
    desc: 'Compare PHP777 welcome offers, free spins, and wagering rules. We explain terms; always read the operator T&Cs before claiming.',
  },
};

function patchHubMeta(filePath, html) {
  const base = path.basename(filePath);
  const spec = HUB_TITLE_H1[base];
  if (!spec) return html;
  let next = html;
  if (/<title>[^<]+<\/title>/.test(next)) {
    next = next.replace(/<title>[^<]*<\/title>/, `<title>${spec.title}</title>`);
  }
  if (spec.desc && /<meta name="description"\s+content="[^"]*"/.test(next)) {
    next = next.replace(
      /<meta name="description"\s+content="[^"]*"/,
      `<meta name="description"\n    content="${spec.desc}"`,
    );
  }
  if (/<h1 class="[^"]*hero__title"[^>]*>/.test(next)) {
    next = next.replace(
      /<h1 class="hero__title">[^<]*<\/h1>/,
      `<h1 class="hero__title">${spec.h1}</h1>`,
    );
  }
  if (/<h1 class="[^"]*page-hero__title"[^>]*>/.test(next)) {
    next = next.replace(
      /<h1 class="page-hero__title">[^<]*<\/h1>/,
      `<h1 class="page-hero__title">${spec.h1}</h1>`,
    );
  }
  return next;
}

function softenLicenseClaims(html) {
  return html
    .replace(
      /a licensed, trusted Asian casino/gi,
      'an operator you should verify — see the <a href="/guides/php777-review/">PHP777 review guide</a> and PAGCOR’s registered-domains PDF',
    )
    .replace(
      /We operate under (strict )?licensing and regulatory oversight/gi,
      'PHP777 domains are listed on PAGCOR’s service-provider register (see <a href="/guides/php777-review/">review guide</a>)',
    )
    .replace(
      /Is PHP777 licensed and how is fairness ensured\?/g,
      'How should I verify PHP777 licensing and game fairness?',
    )
    .replace(
      /We operate under applicable licensing and work with regulated game providers/g,
      'Game studios often publish RTP and lab reports; PHP777’s PAGCOR domain listing is summarised in our <a href="/guides/php777-review/">review guide</a>',
    );
}

function processFile(filePath) {
  const rel = path.relative(ROOT, filePath).replace(/\\/g, '/');
  if (rel.startsWith('partials/') || rel.startsWith('scripts/')) return false;
  let html = fs.readFileSync(filePath, 'utf8');
  const before = html;
  html = fixAffiliateRel(html);
  html = fixAuthorLinks(html);
  if (rel.startsWith('blog/') && rel.endsWith('/index.html')) {
    html = ensureBlogByline(html);
    html = ensureRgNotice(html);
    html = patchArticleAuthorSchema(html);
    html = patchHubCopy(html);
  } else if (!rel.startsWith('authors/') && !rel.startsWith('editorial-team/')) {
    html = patchHubCopy(html);
    html = patchHubMeta(filePath, html);
    if (['help-center.html', 'about-us.html'].includes(rel)) {
      html = softenLicenseClaims(html);
    }
  }
  if (html !== before) {
    fs.writeFileSync(filePath, html, 'utf8');
    return true;
  }
  return false;
}

function main() {
  const files = walkHtml(ROOT);
  let updated = 0;
  for (const f of files) {
    if (processFile(f)) updated += 1;
  }
  console.log(`phase2-eeat: updated ${updated} HTML files`);
}

main();