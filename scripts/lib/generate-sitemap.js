'use strict';

const path = require('path');
const { writeCanonicalSitemap } = require('./sitemap-canonical.js');

const ROOT = path.resolve(__dirname, '../..');
const SITEMAP_PATH = path.join(ROOT, 'sitemap.xml');

/** Rebuilds sitemap.xml from indexable on-disk HTML (canonical URLs, noindex excluded). */
function generateSitemap(opts = {}) {
  const sitemapPath = opts.sitemapPath || SITEMAP_PATH;
  const { path: out, count } = writeCanonicalSitemap(sitemapPath);
  return { path: out, count };
}

module.exports = { generateSitemap };
