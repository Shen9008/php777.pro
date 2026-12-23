'use strict';

const fs = require('fs');
const path = require('path');
const actions = require('../assets/data/phase5-content-actions.json');
const { guidePage, buildAllGuides } = require('./lib/guide-page-html.js');
const { SITE_ORIGIN } = require('./lib/site-config.js');

const ROOT = path.resolve(__dirname, '..');
const REDIRECTS_PATH = path.join(ROOT, '_redirects');

const MERGE_NOTICE =
  '<p class="editorial-merge-notice"><strong>Updated:</strong> This article was merged into <a href="CANONICAL">the primary guide</a>. We keep this URL for bookmarks only; use the canonical page for the latest editorial version.</p>';

const BACARAT_HOUSE_ADVICE_OLD =
  /despite its small 5% house advantage due to the commission on winnings/gi;
const BACARAT_HOUSE_ADVICE_NEW =
  'pays 1:1 minus a typical 5% commission on winning Banker bets only (that commission is not the same as the table’s overall house edge; Banker still tends to show a lower edge than Player or Tie before commission)';

const MARTINGALE_DISCLAIMER =
  ' No Martingale, Paroli, or other progression can overcome the house edge—use strict loss limits and treat them as entertainment only.';

function blogPathFromUrl(urlPath) {
  const slug = urlPath.replace(/^\/blog\//, '').replace(/\/$/, '');
  return path.join(ROOT, 'blog', slug, 'index.html');
}

function setRobotsNoindex(html) {
  if (/name="robots"/i.test(html)) {
    return html.replace(
      /<meta\s+name="robots"\s+content="[^"]*"/i,
      '<meta name="robots" content="noindex, follow"',
    );
  }
  return html.replace(
    /<meta\s+charset="UTF-8">/i,
    '<meta charset="UTF-8">\n  <meta name="robots" content="noindex, follow"',
  );
}

function setCanonical(html, url) {
  if (/<link\s+rel="canonical"/i.test(html)) {
    return html.replace(/<link\s+rel="canonical"\s+href="[^"]+"/i, `<link rel="canonical" href="${url}"`);
  }
  return html;
}

function applyMergeLoser(filePath, canonicalUrl) {
  if (!fs.existsSync(filePath)) return false;
  let html = fs.readFileSync(filePath, 'utf8');
  html = setRobotsNoindex(html);
  html = setCanonical(html, canonicalUrl);
  const notice = MERGE_NOTICE.replace('CANONICAL', canonicalUrl);
  if (!html.includes('editorial-merge-notice')) {
    html = html.replace(/(<div class="article-prose blog-prose">)/, `$1\n            ${notice}`);
  }
  fs.writeFileSync(filePath, html, 'utf8');
  return true;
}

function appendRedirects() {
  const lines = [];
  for (const m of actions.merges) {
    const from = m.redirectFrom.replace(/^\//, '').replace(/\/$/, '');
    const to = m.keep;
    lines.push(`/${from} ${to} 301`);
    lines.push(`/${from}/ ${to} 301`);
  }
  let existing = fs.readFileSync(REDIRECTS_PATH, 'utf8');
  for (const line of lines) {
    if (!existing.includes(line.split(' ')[0])) {
      existing = `${existing.trim()}\n${line}\n`;
    }
  }
  fs.writeFileSync(REDIRECTS_PATH, existing, 'utf8');
}

function applyLegacyNoindex(rel) {
  const filePath = path.join(ROOT, rel);
  if (!fs.existsSync(filePath)) return false;
  let html = fs.readFileSync(filePath, 'utf8');
  html = setRobotsNoindex(html);
  if (!html.includes('Legacy URL')) {
    html = html.replace(
      /<body[^>]*>/i,
      (m) =>
        `${m}\n  <p class="editorial-merge-notice" style="margin:0;padding:0.75rem 1rem;background:#1e293b;color:#e2e8f0;text-align:center;font-size:0.875rem;">Legacy URL — use <a href="/regions/philippines/">regional hubs</a> or the <a href="/">homepage</a>. This file is not indexed.</p>`,
    );
  }
  fs.writeFileSync(filePath, html, 'utf8');
  return true;
}

function patchMartingale(html) {
  if (!/Martingale|Paroli/i.test(html)) return html;
  if (/progression can overcome the house edge/i.test(html)) return html;
  return html.replace(
    /(Martingale[^<]{0,200})(<\/p>)/i,
    `$1.${MARTINGALE_DISCLAIMER}$2`,
  );
}

function patchUnsourcedRtp(html) {
  return html.replace(
    /The game features a fairly competitive RTP of (\d+(?:\.\d+)?)%/g,
    'The game lists an RTP of $1% in our notes — confirm the live figure in the in-game paytable (PAGCOR-authorized e-Games require a <strong>90% minimum RTP</strong>; many PHP777 slots are higher)',
  );
}

function injectBaccaratReviewScaffold(html) {
  if (html.includes('review-summary')) return html;
  const block = `
            <div class="review-summary feature-card" id="review-summary">
              <h2>At a glance</h2>
              <p>Editorial walk-through of live baccarat table layout and round flow on PHP777-style lobbies — not operator guarantees. Confirm limits, commissions, and rules on the live table before you bet.</p>
            </div>
            <table class="review-facts-table feature-card">
              <caption class="sr-only">Key facts (confirm in lobby)</caption>
              <tbody>
                <tr><th scope="row">Game type</th><td>Live punto banco baccarat</td></tr>
                <tr><th scope="row">Main bets</th><td>Player, Banker, Tie</td></tr>
                <tr><th scope="row">Banker commission</th><td>Typically 5% on winning Banker bets (not the same as overall house edge)</td></tr>
                <tr><th scope="row">PAGCOR listing</th><td>Bloomberry / Solaire (Superpanalo) — php777.com on <a href="https://www.pagcor.ph/regulatory/pdf/App%20Kits/List-of-Service-Providers-and-Registered-Domains.pdf">PAGCOR register (Mar 2025)</a></td></tr>
              </tbody>
            </table>
            <h2 id="pros-cons">Pros and cons</h2>
            <p><strong>Pros:</strong> clear live layout, fast round flow, social live-dealer feel.<br><strong>Cons:</strong> Tie bet carries a high house edge; progression systems cannot remove the edge.</p>
            <h2 id="what-we-tested">What we tested on php777.pro</h2>
            <p>We reviewed stream quality, betting layout readability, and published table rules — without placing real-money wagers for this outline. Add dated screenshots once owner supplies them.</p>
            <h2 id="review-faq">FAQ</h2>
            <h3>Is the 5% Banker commission the house edge?</h3>
            <p>No. The commission is charged on winning Banker bets only; the overall house edge is a separate statistical measure across all bets.</p>
            <h3>Can Martingale beat live baccarat?</h3>
            <p>No. No betting progression overcomes the house edge long term.</p>`;
  return html.replace(
    /(<nav class="blog-toc[^>]*>[\s\S]*?<\/nav>)/,
    `$1\n${block}`,
  );
}

function patchBaccaratReview(filePath) {
  let html = fs.readFileSync(filePath, 'utf8');
  html = html.replace(BACARAT_HOUSE_ADVICE_OLD, BACARAT_HOUSE_ADVICE_NEW);
  html = patchMartingale(html);
  html = injectBaccaratReviewScaffold(html);
  fs.writeFileSync(filePath, html, 'utf8');
}

function walkBlogHtml(cb) {
  const blogDir = path.join(ROOT, 'blog');
  for (const name of fs.readdirSync(blogDir)) {
    const p = path.join(blogDir, name, 'index.html');
    if (fs.existsSync(p)) cb(p);
  }
}

function expandPillarPost(filePath, insertHtml) {
  let html = fs.readFileSync(filePath, 'utf8');
  if (html.includes('phase5-pillar-expansion')) return;
  html = html.replace(
    /(<p class="hub-links-footer">)/,
    `<div class="phase5-pillar-expansion feature-card">${insertHtml}</div>\n            $1`,
  );
  fs.writeFileSync(filePath, html, 'utf8');
}

function writeGuides() {
  const guidesDir = path.join(ROOT, 'guides');
  if (!fs.existsSync(guidesDir)) fs.mkdirSync(guidesDir);
  let n = 0;
  for (const spec of buildAllGuides()) {
    const dir = path.join(guidesDir, spec.slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), guidePage(spec), 'utf8');
    n += 1;
  }
  return n;
}

function main() {
  let merged = 0;
  appendRedirects();
  for (const m of actions.merges) {
    const canonical = `${SITE_ORIGIN}${m.keep}`.replace(/([^:]\/)\/+/g, '$1');
    if (applyMergeLoser(blogPathFromUrl(m.redirectFrom), canonical)) merged += 1;
  }

  let legacy = 0;
  for (const rel of actions.legacyNoindex) {
    if (applyLegacyNoindex(rel)) legacy += 1;
  }

  const baccaratPath = path.join(
    ROOT,
    'blog/live-casino-baccarat-review-table-layout-and-game-flow/index.html',
  );
  patchBaccaratReview(baccaratPath);

  let compliancePatches = 0;
  walkBlogHtml((p) => {
    const html = fs.readFileSync(p, 'utf8');
    const next = patchUnsourcedRtp(patchMartingale(html));
    if (next !== html) {
      fs.writeFileSync(p, next, 'utf8');
      compliancePatches += 1;
    }
  });

  expandPillarPost(
    path.join(ROOT, 'blog/how-to-start-php777-asia/index.html'),
    '<h2>Next steps</h2><p>Continue with our <a href="/guides/php777-review/">PHP777 review draft</a>, <a href="/guides/gcash-maya-payments/">GCash &amp; Maya payments outline</a>, and <a href="/responsible-gambling.html">responsible gambling hub</a>.</p>',
  );
  expandPillarPost(
    path.join(ROOT, 'blog/php777-deposit-methods-infographic/index.html'),
    '<h2>Expanded guide</h2><p>We are building a full <a href="/guides/gcash-maya-payments/">GCash &amp; Maya deposits draft</a> — replace placeholders after you confirm live cashier limits.</p>',
  );
  expandPillarPost(
    path.join(ROOT, 'blog/casino-welcome-bonus-asia-compare-claim/index.html'),
    '<h2>Wagering maths</h2><p>Read the <a href="/guides/bonus-wagering/">bonus wagering worked-example draft</a> before you compare welcome offers on <a href="/promotions.html">promotions</a>.</p>',
  );

  const guides = writeGuides();

  console.log(
    `phase5-content: merges=${merged} legacy_noindex=${legacy} compliance_patches=${compliancePatches} guides=${guides}`,
  );
}

main();