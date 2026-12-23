'use strict';

const data = require('../../assets/data/hub-spoke.json');

function linkList(items) {
  return items.map((i) => `<li><a href="${i.href}">${i.label}</a></li>`).join('\n          ');
}

function hubSpokeSection(key) {
  const block = data[key];
  if (!block) return '';
  return `
        <nav class="hub-spoke feature-card" aria-labelledby="hub-spoke-${key}">
          <h2 id="hub-spoke-${key}" class="section__title section__title--sm">${block.heading}</h2>
          <div class="hub-spoke__grid">
            <div>
              <h3 class="hub-spoke__sub">Editorial guides</h3>
              <ul class="hub-spoke__list">
          ${linkList(block.guides)}
              </ul>
            </div>
            <div>
              <h3 class="hub-spoke__sub">Related articles</h3>
              <ul class="hub-spoke__list">
          ${linkList(block.posts)}
              </ul>
            </div>
          </div>
          <p class="hub-spoke__back"><a href="${block.hubPath}">Back to this hub</a> · <a href="/blog/">Full blog archive</a></p>
        </nav>`;
}

function injectHubSpoke(html, markerId, key) {
  const marker = `id="hub-spoke-${markerId}"`;
  if (html.includes(marker)) return html;
  const section = hubSpokeSection(key);
  return html.replace(/(\s*<\/div>\s*\n\s*<\/section>\s*\n\s*<\/main>)/, `${section}\n      $1`);
}

module.exports = { hubSpokeSection, injectHubSpoke };