'use strict';

const { SITE_ORIGIN } = require('./site-config.js');
const { buildAuthorJsonLd, DEFAULT_AUTHOR_SLUG } = require('./authors.js');

const ORG_ID = `${SITE_ORIGIN}/#organization`;
const WEBSITE_ID = `${SITE_ORIGIN}/#website`;

const LOGO = {
  '@type': 'ImageObject',
  url: `${SITE_ORIGIN}/images/og-default.webp`,
  width: 1200,
  height: 630,
};

const ORG_DESCRIPTION =
  'Independent affiliate review site covering the PHP777 brand for Philippines and Asian players.';

function organization() {
  return {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: 'php777.pro',
    legalName: 'Spartasoft Private Limited',
    alternateName: 'PHP777 Guide',
    url: SITE_ORIGIN,
    email: 'sparta4444@protonmail.com',
    description: ORG_DESCRIPTION,
    address: {
      '@type': 'PostalAddress',
      streetAddress: "2nd Floor Harrison Plaza Comm'l Center, A. Mabini and Adriatico St",
      addressLocality: 'Malate, Manila',
      addressRegion: 'Metro Manila',
      addressCountry: 'PH',
    },
    logo: LOGO,
  };
}

function website(opts = {}) {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: 'php777.pro',
    url: `${SITE_ORIGIN}/`,
    inLanguage: opts.inLanguage || 'en-PH',
    publisher: { '@id': ORG_ID },
    description:
      opts.description ||
      'Independent PHP777 review guide: slots, live casino, sportsbook, and payment explainers.',
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_ORIGIN}/blog/?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

function webPage({ url, name, description, inLanguage = 'en', dateModified = '2026-12-22', idSuffix = '#webpage' }) {
  const pageId = url.endsWith('/') ? `${url.slice(0, -1)}${idSuffix}` : `${url}${idSuffix}`;
  return {
    '@type': 'WebPage',
    '@id': pageId,
    url,
    name,
    description,
    isPartOf: { '@id': WEBSITE_ID },
    publisher: { '@id': ORG_ID },
    inLanguage,
    dateModified,
  };
}

function breadcrumbList(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: item.item,
    })),
  };
}

function article({
  headline,
  description,
  url,
  datePublished,
  dateModified,
  image,
  authorSlug = DEFAULT_AUTHOR_SLUG,
}) {
  const node = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline,
    description,
    datePublished,
    dateModified: dateModified || datePublished,
    author: buildAuthorJsonLd(authorSlug),
    publisher: {
      '@type': 'Organization',
      name: 'php777.pro',
      url: SITE_ORIGIN,
      logo: LOGO,
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
  };
  if (image) node.image = image;
  return node;
}

function blogListing({ name, description, url, dateModified = '2026-12-22' }) {
  return {
    '@type': 'Blog',
    '@id': `${url.replace(/\/$/, '')}#blog`,
    url,
    name,
    description,
    isPartOf: { '@id': WEBSITE_ID },
    publisher: { '@id': ORG_ID },
    inLanguage: 'en',
    dateModified,
  };
}

function faqPage({ url, name, description, mainEntity, dateModified = '2026-12-22' }) {
  return {
    '@type': 'FAQPage',
    '@id': `${url.replace(/\/$/, '')}#faqpage`,
    url,
    name,
    description,
    isPartOf: { '@id': WEBSITE_ID },
    publisher: { '@id': ORG_ID },
    inLanguage: 'en',
    dateModified,
    mainEntity: mainEntity.map((q) => ({
      '@type': 'Question',
      name: q.question,
      acceptedAnswer: { '@type': 'Answer', text: q.answer },
    })),
  };
}

function personPage({ name, url, jobTitle, description }) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${url}#person`,
        name,
        jobTitle,
        url,
        description,
        worksFor: { '@id': ORG_ID },
      },
      organization(),
      breadcrumbList([
        { name: 'Home', item: `${SITE_ORIGIN}/` },
        { name: 'Editorial team', item: `${SITE_ORIGIN}/editorial-team/` },
        { name, item: url },
      ]),
    ],
  };
}

function graphDocument(nodes) {
  return { '@context': 'https://schema.org', '@graph': nodes };
}

function scriptTag(obj) {
  const json = JSON.stringify(obj, null, 2);
  return `  <script type="application/ld+json">\n${json}\n  </script>`;
}

function scriptTags(objects) {
  return objects.map((o) => scriptTag(o)).join('\n');
}

module.exports = {
  ORG_ID,
  WEBSITE_ID,
  LOGO,
  organization,
  website,
  webPage,
  breadcrumbList,
  article,
  blogListing,
  faqPage,
  personPage,
  graphDocument,
  scriptTag,
  scriptTags,
};