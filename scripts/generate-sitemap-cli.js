'use strict';

const { writeCanonicalSitemap } = require('./lib/sitemap-canonical.js');

const { path: out, count } = writeCanonicalSitemap();
console.log(`sitemap: ${count} indexable URLs -> ${out}`);