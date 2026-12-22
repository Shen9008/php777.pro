'use strict';

const fs = require('fs');
const path = require('path');
const { stats, statsSummaryShort } = require('./lib/site-stats.js');
const { SITE_ORIGIN } = require('./lib/site-config.js');

const ROOT = path.resolve(__dirname, '..');

const PAGE_META = {
  'index.html': {
    title: 'PHP777 Review 2026 – Slots, Live Casino & Sports',
    description: `Independent PHP777 review: ${stats.slotTitles} slots, ${stats.liveDealerGames} live tables, ${stats.sportsCategories} sports. GCash & Maya guide. 18+ only.`,
    ogTitle: 'PHP777 Review 2026 – Philippines Guide',
    ogDescription: `Editorial PHP777 guide — ${statsSummaryShort()}, ${stats.paymentMethods} payment methods. Not the operator.`,
    twitterDescription: `${statsSummaryShort()} — independent PHP777 review at php777.pro.`,
  },
  'slots.html': {
    title: 'PHP777 Slots Review – 920+ Games, 45+ Studios',
    description: `PHP777 slots review: ${stats.slotTitles} titles, ${stats.gameProviders} studios, ${stats.avgCatalogueRtp} avg RTP, ${stats.jackpotSlots} jackpots. Independent guide.`,
  },
  'live-casino.html': {
    title: 'PHP777 Live Casino Review – 200+ Tables',
    description: `Review ${stats.liveDealerGames} live dealer tables on PHP777 — baccarat, roulette, game shows. Independent php777.pro guide. 18+.`,
  },
  'sportsbook.html': {
    title: 'PHP777 Sportsbook Review – 35+ Sports',
    description: `PHP777 sportsbook review: ${stats.sportsCategories} sports, ${stats.sportsLeagues} leagues, in-play markets. Editorial guide — verify odds on site.`,
  },
  'promotions.html': {
    title: 'PHP777 Bonus Review – Welcome & Wagering',
    description: `Compare PHP777 promotions across ${stats.slotTitles} slots and ${stats.liveDealerGames} live tables. We explain wagering — read operator T&Cs before claiming.`,
  },
  'help-center.html': {
    title: 'Help & Contact – php777.pro Guide FAQ',
    description: `FAQ for php777.pro readers: payments, bonuses, RTP basics and how to email our editorial team. For PHP777 accounts, use operator live chat.`,
  },
  'privacy.html': {
    title: 'Privacy Policy – php777.pro',
    description: 'How php777.pro handles cookies, analytics and affiliate links on this independent PHP777 review site. Updated 2026.',
  },
  'responsible-gambling.html': {
    title: 'Responsible Gambling – php777.pro Guide',
    description: '18+ responsible play resources for readers of our PHP777 reviews: limits, warning signs, and links to BeGambleAware and GamCare.',
  },
  'about-us.html': {
    title: 'About php777.pro – Reviews & Affiliate Policy',
    description: 'Who runs php777.pro, how we review PHP777, affiliate disclosure, and contact email. Independent site — not the casino operator.',
  },
  'blog/index.html': {
    title: 'PHP777 Blog – Slot Reviews & Guides',
    description: `Expert PHP777 slot reviews, payment guides and sports betting explainers. ${stats.slotTitles} slots covered on our hubs — play responsibly.`,
  },
  'regions/philippines/index.html': {
    title: 'PHP777 Philippines Review 2026 – GCash Guide',
    description: 'PHP777 for Philippines players: GCash, Maya, slots and sportsbook tips from php777.pro. Independent review — confirm licence before deposit.',
    h1: 'PHP777 Philippines Review – GCash, Slots & Sports',
  },
  'regions/malaysia/index.html': {
    title: 'PHP777 Malaysia Review 2026 – Sports & Live',
    description: 'Malaysia-focused PHP777 review: football markets, live casino and slots. Editorial guide from php777.pro — 18+ only.',
    h1: 'PHP777 Malaysia Review – Sportsbook & Live Casino',
  },
  'regions/singapore/index.html': {
    title: 'PHP777 Singapore Review 2026 – Player Guide',
    description: 'Singapore hub for PHP777 reviews: payments, live tables and sportsbook basics. Independent php777.pro content — not operator support.',
    h1: 'PHP777 Singapore Review – Tables, Slots & Sports',
  },
  'editorial-team/index.html': {
    title: 'Editorial Team – php777.pro',
    description: 'Authors and reviewers behind php777.pro’s independent PHP777 guides. Affiliate disclosure and contact information.',
  },
};

function walkHtml(dir, out = []) {
  for (const name of fs.readdirSync(dir)) {
    if (['node_modules', 'dist', '.cursor', '.wrangler', 'partials'].includes(name)) continue;
    const p = path.join(dir, name);
    if (!fs.statSync(p).isDirectory()) {
      if (name.endsWith('.html')) out.push(p);
      continue;
    }
    if (name === 'scripts' && dir === ROOT) continue;
    walkHtml(p, out);
  }
  return out;
}

function shouldProcess(rel) {
  if (rel.startsWith('scripts/')) return false;
  return true;
}

function applyGlobalStats(html) {
  let next = html;
  next = next.replace(/<div class="stat-inline__num">7\+<\/div>/g, `<div class="stat-inline__num">${stats.regionalGuides}</div>`);
  next = next.replace(
    /Regions with tailored content, language-ready support, and payment paths\s+that\s+match everyday banking habits\./g,
    `${stats.regionalGuideLabels} regional guides with tailored payments and market notes.`,
  );
  next = next.replace(/We integrate dozens of certified studios/gi, `We integrate ${stats.gameProviders} certified studios`);
  next = next.replace(/integrate dozens of certified studios/gi, `integrate ${stats.gameProviders} certified studios`);
  next = next.replace(/\b1,200\+\s+slots\b/gi, `${stats.slotTitles} slots`);
  next = next.replace(/\bThousands of slot titles\b/gi, `${stats.slotTitles} slot titles`);
  next = next.replace(/\bthousands of slot titles\b/gi, `${stats.slotTitles} slot titles`);
  next = next.replace(/\b7\+\s+regions\b/gi, `${stats.regionalGuides} regional guides`);
  next = next.replace(
    /Thousands of monthly events across major and regional leagues/g,
    `${stats.sportsLeagues} leagues with events across major and regional competitions`,
  );
  return next;
}

function setTitle(html, title) {
  return html.replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`);
}

function setMetaDescription(html, description) {
  if (/<meta name="description"\s+content="/.test(html)) {
    return html.replace(
      /<meta name="description"\s+content="[^"]*"/,
      `<meta name="description"\n    content="${description}"`,
    );
  }
  return html.replace(
    /<meta charset="UTF-8">/,
    `<meta charset="UTF-8">\n  <meta name="description" content="${description}"`,
  );
}

function setH1PageHero(html, h1) {
  return html.replace(/<h1 class="page-hero__title">[^<]*<\/h1>/, `<h1 class="page-hero__title">${h1}</h1>`);
}

function applyPageMeta(html, rel) {
  const meta = PAGE_META[rel];
  if (!meta) return html;
  let next = html;
  if (meta.title) next = setTitle(next, meta.title);
  if (meta.description) next = setMetaDescription(next, meta.description);
  if (meta.h1) next = setH1PageHero(next, meta.h1);
  if (meta.ogTitle) {
    next = next.replace(/<meta property="og:title" content="[^"]*"/, `<meta property="og:title" content="${meta.ogTitle}"`);
  }
  if (meta.ogDescription) {
    next = next.replace(
      /<meta property="og:description"\s+content="[^"]*"/,
      `<meta property="og:description"\n    content="${meta.ogDescription}"`,
    );
  }
  if (meta.twitterDescription) {
    next = next.replace(
      /<meta name="twitter:description"\s+content="[^"]*"/,
      `<meta name="twitter:description"\n    content="${meta.twitterDescription}"`,
    );
  }
  return next;
}

function patchIndexFaqAndSchema(html) {
  if (!html.includes('id="faq-heading"')) return html;
  let next = html;
  const gamesAnswer = `${stats.slotTitles} slot titles from ${stats.gameProviders} studios, ${stats.liveDealerGames} live dealer tables, and a sportsbook across ${stats.sportsCategories} sports (${stats.sportsLeagues} leagues).`;
  next = next.replace(
    /<p>Thousands of slot titles from leading studios[\s\S]*?popular across Asia\.<\/p>/,
    `<p>${gamesAnswer} See our <a href="slots.html">slots review</a>, <a href="live-casino.html">live casino guide</a>, and <a href="sportsbook.html">sportsbook review</a>.</p>`,
  );
  next = next.replace(
    /"text":"Thousands of slot titles from leading studios, a broad live casino floor, and a sportsbook covering global and regional competitions, with odds in multiple formats popular across Asia\."}/,
    `"text":"${gamesAnswer}"}`,
  );
  next = next.replace(/Official-style PHP777 guide/g, 'Independent PHP777 review guide');
  next = next.replace(
    /"name":"PHP777 Official Guide[^"]*"/,
    `"name":"PHP777 Review – Independent Guide for Philippines Players"`,
  );
  next = next.replace(
    /<meta name="twitter:title" content="[^"]*"/,
    '<meta name="twitter:title" content="PHP777 Review 2026 – Philippines Guide"',
  );
  return next;
}

function ensureCanonical(html, rel) {
  const canonical = fileToCanonical(rel);
  if (!canonical) return html;
  if (/<link rel="canonical"/.test(html)) {
    return html.replace(/<link rel="canonical" href="[^"]*"/, `<link rel="canonical" href="${canonical}"`);
  }
  return html.replace(
    /<meta name="robots"/,
    `<link rel="canonical" href="${canonical}">\n  <meta name="robots"`,
  );
}

function fileToCanonical(rel) {
  if (rel === 'index.html') return `${SITE_ORIGIN}/`;
  if (rel === 'blog/index.html') return `${SITE_ORIGIN}/blog/`;
  if (rel.startsWith('blog/') && rel.endsWith('/index.html')) {
    const slug = rel.slice('blog/'.length, -'/index.html'.length);
    return `${SITE_ORIGIN}/blog/${slug}/`;
  }
  if (rel.startsWith('regions/') && rel.endsWith('/index.html')) {
    const region = rel.split('/')[1];
    return `${SITE_ORIGIN}/regions/${region}/`;
  }
  if (rel.startsWith('authors/') && rel.endsWith('/index.html')) {
    const slug = rel.slice('authors/'.length, -'/index.html'.length);
    return `${SITE_ORIGIN}/authors/${slug}/`;
  }
  if (rel === 'editorial-team/index.html') return `${SITE_ORIGIN}/editorial-team/`;
  if (rel.endsWith('.html')) return `${SITE_ORIGIN}/${rel}`;
  return null;
}

function processFile(filePath) {
  const rel = path.relative(ROOT, filePath).replace(/\\/g, '/');
  if (!shouldProcess(rel)) return false;
  let html = fs.readFileSync(filePath, 'utf8');
  const before = html;
  html = applyGlobalStats(html);
  html = applyPageMeta(html, rel);
  if (rel === 'index.html') html = patchIndexFaqAndSchema(html);
  html = ensureCanonical(html, rel);
  if (html !== before) {
    fs.writeFileSync(filePath, html, 'utf8');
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
  console.log(`phase3-onpage: updated ${n} HTML files (stats from assets/data/site-stats.json)`);
}

main();