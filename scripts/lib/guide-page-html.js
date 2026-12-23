'use strict';

const { SITE_ORIGIN } = require('./site-config.js');
const stats = require('../../assets/data/site-stats.json');

function guidePage({ slug, title, metaDescription, h1, subtitle, lang = 'en', sections, breadcrumbs }) {
  const url = `${SITE_ORIGIN}/guides/${slug}/`;
  const bc = breadcrumbs || [
    { name: 'Home', href: '/index.html' },
    { name: 'Guides', href: '/guides/php777-review/' },
    { name: title, href: null },
  ];
  const bcNav = bc
    .map((item, i) => {
      if (item.href) return `<a href="${item.href}">${item.name}</a>`;
      return `<span>${item.name}</span>`;
    })
    .join('<span class="breadcrumbs__sep">/</span>');

  const bodySections = sections
    .map((s) => {
      if (s.type === 'todo') {
        return `<h2>${s.heading}</h2><p class="editorial-todo"><strong>[TODO: ${s.todo}]</strong> ${s.body || ''}</p>`;
      }
      if (s.type === 'html') return s.html;
      return `<h2>${s.heading}</h2>${s.paragraphs.map((p) => `<p>${p}</p>`).join('\n')}`;
    })
    .join('\n');

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_ORIGIN}/#organization`,
        name: 'php777.pro',
        url: SITE_ORIGIN,
      },
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: title,
        description: metaDescription,
        isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
        publisher: { '@id': `${SITE_ORIGIN}/#organization` },
        inLanguage: lang,
        dateModified: '2026-12-23',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: bc.map((item, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: item.name,
          item: item.href ? `${SITE_ORIGIN}${item.href.replace(/index\.html$/, '').replace(/^\//, '/')}` : url,
        })),
      },
    ],
  };

  return `<!DOCTYPE html>
<html lang="${lang}">

<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <meta name="theme-color" content="#0a1628">
  <title>${title}</title>
  <meta name="description" content="${metaDescription.replace(/"/g, '&quot;')}">
  <link rel="canonical" href="${url}">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/css/style.css">
  <script type="application/ld+json">
${JSON.stringify(schema, null, 2)}
  </script>
</head>

<body data-page="guides">
  <a class="skip-link" href="#main-content">Skip to content</a>
  <div id="partial-header"></div>
  <main id="main-content">
    <section class="page-hero">
      <div class="container">
        <nav class="breadcrumbs" aria-label="Breadcrumb">${bcNav}</nav>
        <h1 class="page-hero__title">${h1}</h1>
        <p class="page-hero__subtitle">${subtitle}</p>
      </div>
    </section>
    <section class="section">
      <div class="container seo-content">
        <p class="editorial-draft-note"><strong>Draft guide (Phase 5):</strong> Outline and placeholders only — confirm operator facts in the PHP777 cashier before relying on any step below.</p>
        ${bodySections}
        <h2>Related reading</h2>
        <ul>
          <li><a href="/about-us.html">Editorial policy &amp; affiliate disclosure</a></li>
          <li><a href="/promotions.html">PHP777 promotions hub</a></li>
          <li><a href="/regions/philippines/">Philippines regional guide</a></li>
          <li><a href="/blog/">All PHP777 articles</a></li>
        </ul>
      </div>
    </section>
  </main>
  <div id="partial-footer"></div>
  <script src="/js/load-partials.js" defer></script>
</body>

</html>
`;
}

function buildAllGuides() {
  const g = stats;
  return [
    {
      slug: 'php777-review',
      title: 'PHP777 Review Draft – Legit Check & Licence',
      metaDescription:
        'Independent PHP777 review outline: licence verification steps, payments, games, and safety checklist. Placeholders — not operator claims.',
      h1: 'PHP777 Review & “Is It Legit?” (Editorial Draft)',
      subtitle: 'How php777.pro tests PHP777 before we link readers to the brand — with verification steps you can repeat.',
      sections: [
        {
          heading: 'Summary (editorial positioning)',
          paragraphs: [
            `php777.pro is an affiliate review site, not PHP777’s operator. We cover the brand’s ${g.slotTitles} slots, ${g.liveDealerGames} live tables, and ${g.sportsCategories} sports categories as listed on our hubs — always cross-check live totals in the cashier.`,
            'Use this draft to structure a full review once operator licence and company details are confirmed.',
          ],
        },
        {
          heading: 'Operator public claims (myphp777.com)',
          paragraphs: [
            'About/support (Dec 2026): 1,000+ slots, GCash/Maya/banks, ₱100 typical min deposit (support FAQ), KYC with PAGCOR-cited standards, self-exclusion 7 days–permanent.',
            'PAGCOR <a href="https://www.pagcor.ph/regulatory/pdf/App%20Kits/List-of-Service-Providers-and-Registered-Domains.pdf" rel="nofollow noopener noreferrer" target="_blank">registered domains list (18 Mar 2025)</a>: Bloomberry/Solaire, Superpanalo.ph — php777.com &amp; superpanalo.ph/php777.',
            'Confirm any alternate URL (e.g. myphp777.com) with operator support against that list.',
          ],
        },
        {
          heading: 'What we look for in testing',
          paragraphs: [
            'Registration flow, deposit methods visible to your country, withdrawal verification steps, responsible-gambling controls, and whether bonus terms match marketing copy on <a href="/promotions.html">promotions</a>.',
            'See <a href="/guides/gcash-maya-payments/">GCash &amp; Maya payments draft</a> and <a href="/guides/bonus-wagering/">bonus wagering draft</a> for payment and turnover explainers.',
          ],
        },
        {
          heading: 'Pros & cons (template)',
          paragraphs: [
            '<strong>Pros (fill after testing):</strong> catalogue breadth, mobile lobby, regional payment routes.<br><strong>Cons (fill after testing):</strong> wagering complexity, verification delays, market restrictions.',
          ],
        },
      ],
    },
    {
      slug: 'gcash-maya-payments',
      title: 'GCash & Maya Deposits Draft – PHP777 Payments',
      metaDescription:
        'Outline for PHP777 GCash and Maya deposits and withdrawals. Confirm limits and fees in the cashier — php777.pro does not process payments.',
      h1: 'GCash & Maya Deposits on PHP777 (Draft Guide)',
      subtitle: 'Philippines-first payment explainer — steps, limits, and safety checks with owner-confirmed figures.',
      lang: 'en-PH',
      sections: [
        {
          heading: 'Before you send money',
          paragraphs: [
            'Confirm you are 18+ and that online play is permitted where you live. php777.pro never handles player funds; only the PHP777 cashier does.',
            'Cross-read our <a href="/blog/php777-deposit-methods-infographic/">deposit methods infographic article</a> and the <a href="/regions/philippines/">Philippines hub</a>.',
          ],
        },
        {
          type: 'todo',
          heading: 'GCash limits & timelines',
          todo: 'GCASH MIN/MAX DEPOSIT AND WITHDRAWAL LIMITS',
          body: 'Replace with numbers copied from the live PHP777 cashier or official help centre.',
        },
        {
          type: 'todo',
          heading: 'Maya (PayMaya) limits & timelines',
          todo: 'MAYA MIN/MAX DEPOSIT AND WITHDRAWAL LIMITS',
          body: 'Same rule: publish only verified operator limits.',
        },
        {
          heading: 'Withdrawal verification checklist',
          paragraphs: [
            'Typical steps include ID upload, matching account names, and first-time withdrawal reviews. Document actual PHP777 requirements after testing — do not guess turnaround times.',
          ],
        },
      ],
    },
    {
      slug: 'bonus-wagering',
      title: 'Bonus Wagering Explained – PHP777 Draft',
      metaDescription:
        'Generic bonus turnover maths and PHP777 wagering outline. Read live T&Cs before claiming any offer.',
      h1: 'Bonus Terms & Wagering (Worked Example Draft)',
      subtitle: 'Understand turnover requirements using generic maths — then match rules in the PHP777 promotions cashier.',
      sections: [
        {
          heading: 'Key terms',
          paragraphs: [
            '<strong>Wagering (turnover):</strong> how many times bonus funds (or bonus + deposit) must be bet before withdrawal.<br><strong>Contribution:</strong> slots may count 100% while live tables count less — always read the chart in the active offer.',
          ],
        },
        {
          heading: 'Generic worked example (not PHP777-specific)',
          paragraphs: [
            'If you receive a ₱1,000 bonus with 20× wagering on the bonus only, you must place ₱20,000 in qualifying bets before cashing out bonus winnings. Changing bet size, game type, or max-bet rules can void the offer — the operator terms win over any example here.',
          ],
        },
        {
          heading: 'PHP777 offer snapshot (operator pages)',
          paragraphs: [
            '<em>Check the live operator site before claiming; offers change.</em>',
            '<strong>Welcome:</strong> <a href="https://www.myphp777.com/bonus/" rel="nofollow noopener noreferrer" target="_blank">bonus guide</a> — 100% match up to ₱7,777, ₱200 min deposit, 20× wagering. <a href="https://www.myphp777.com/promotions/" rel="nofollow noopener noreferrer" target="_blank">Promotions</a> also lists 200% + 100 free spins (to 2026-12-31). Confirm active offer in cashier.',
            '<strong>Turnover:</strong> from 15× (promotions FAQ); slots 100% / live 10–20% (bonus T&amp;Cs); expiry typically 7–30 days after credit.',
            'Rules: <a href="https://www.myphp777.com/terms/" rel="nofollow noopener noreferrer" target="_blank">operator terms</a>.',
          ],
        },
        {
          heading: 'Responsible play',
          paragraphs: [
            'Bonuses extend playtime; they do not change the house edge. Use <a href="/guides/responsible-gambling-self-exclusion/">self-exclusion draft</a> and <a href="/responsible-gambling.html">on-site RG tools</a> if offers encourage chasing losses.',
          ],
        },
      ],
    },
    {
      slug: 'responsible-gambling-self-exclusion',
      title: 'Responsible Gambling & Self-Exclusion Draft',
      metaDescription:
        'Draft guide to limits, cooldowns, and self-exclusion on PHP777 and in your jurisdiction. 18+ only.',
      h1: 'Responsible Gambling & Self-Exclusion (Draft)',
      subtitle: 'Practical limits, cooldowns, and where to get help — aligned with links already on php777.pro.',
      sections: [
        {
          heading: 'Core habits',
          paragraphs: [
            'Set deposit and time limits before you open the lobby. Treat gambling as paid entertainment, not income. No progression system (Martingale, Paroli, etc.) removes the house edge.',
          ],
        },
        {
          heading: 'Tools to enable in-account',
          paragraphs: [
            'Look for session reminders, deposit caps, cooling-off periods, and self-exclusion in the PHP777 account settings. Document screenshots in <a href="/about-us.html">our review methodology</a> once tested.',
          ],
        },
        {
          type: 'todo',
          heading: 'Local regulator self-exclusion register',
          todo: 'LOCAL SELF-EXCLUSION REGISTER URL FOR PH/MY/SG',
          body: 'Link only official government or regulator programmes applicable to readers.',
        },
        {
          heading: 'External help (already linked site-wide)',
          paragraphs: [
            '<a href="https://www.begambleaware.org" rel="nofollow noopener noreferrer" target="_blank">BeGambleAware</a>, <a href="https://www.gamcare.org.uk" rel="nofollow noopener noreferrer" target="_blank">GamCare</a>, and <a href="https://www.pagcor.ph/regulatory" rel="nofollow noopener noreferrer" target="_blank">PAGCOR regulatory information</a>.',
          ],
        },
      ],
    },
  ];
}

module.exports = { guidePage, buildAllGuides };