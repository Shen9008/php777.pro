'use strict';

const HUB_FOOTER_MARKER = 'hub-links-footer';

function hubLinksFooterHtml() {
  return `<p class="${HUB_FOOTER_MARKER}">Explore <a href="/slots.html">PHP777 slots</a>, <a href="/live-casino.html">live casino</a>, <a href="/sportsbook.html">sportsbook</a>, and our <a href="/regions/philippines/">Philippines guide</a>. Read <a href="/blog/how-to-start-php777-asia/">how to get started</a>, <a href="/blog/php777-deposit-methods-infographic/">GCash &amp; Maya deposits</a>, and <a href="/responsible-gambling.html">responsible play</a> · <a href="/about-us.html">editorial policy</a>.</p>`;
}

function ensureHubLinksFooter(innerHtml) {
  if (!innerHtml || innerHtml.includes(HUB_FOOTER_MARKER)) return innerHtml;
  return `${innerHtml}\n\n            ${hubLinksFooterHtml()}`;
}

module.exports = { hubLinksFooterHtml, ensureHubLinksFooter, HUB_FOOTER_MARKER };