'use strict';

/** Editorial authors named in this repository only. */
const AUTHORS = {
  'leonard-du': {
    slug: 'leonard-du',
    name: 'Leonard Du',
    role: 'Senior Casino Specialist',
    urlPath: '/authors/leonard-du/',
  },
};

const DEFAULT_AUTHOR_SLUG = 'leonard-du';

function getAuthor(slug) {
  return AUTHORS[slug] || AUTHORS[DEFAULT_AUTHOR_SLUG];
}

function buildBylineHtml(opts = {}) {
  const author = getAuthor(opts.authorSlug || DEFAULT_AUTHOR_SLUG);
  const published = opts.publishedLabel || '';
  const updated = opts.updatedLabel || published;
  const pubPart = published
    ? `<time class="blog-byline__date" datetime="${opts.publishedIso || ''}">Published ${published}</time>`
    : '';
  const updPart = updated
    ? `<time class="blog-byline__updated" datetime="${opts.updatedIso || ''}">Last updated ${updated}</time>`
    : '';
  const sep = pubPart && updPart ? ' · ' : '';
  return `<p class="blog-byline page-byline">Written by <a href="${author.urlPath}">${author.name}</a>, ${author.role}.${pubPart || updPart ? ` ${pubPart}${sep}${updPart}` : ''}</p>`;
}

function buildAuthorJsonLd(authorSlug) {
  const author = getAuthor(authorSlug);
  return {
    '@type': 'Person',
    name: author.name,
    url: `https://php777.pro${author.urlPath}`,
    jobTitle: author.role,
  };
}

function formatDateLongFromIso(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

module.exports = {
  AUTHORS,
  DEFAULT_AUTHOR_SLUG,
  getAuthor,
  buildBylineHtml,
  buildAuthorJsonLd,
  formatDateLongFromIso,
};