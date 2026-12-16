'use strict';

/** Crawlable product & trust hubs (root-relative). */
const SITE_HUBS = [
  { phrases: ['PHP777 slots', 'online slots', 'slot catalogue'], href: '/slots.html' },
  { phrases: ['live casino', 'live baccarat', 'live dealer tables'], href: '/live-casino.html' },
  { phrases: ['sportsbook', 'sports betting'], href: '/sportsbook.html' },
  { phrases: ['promotions', 'welcome bonus'], href: '/promotions.html' },
  { phrases: ['GCash', 'Maya', 'e-wallet deposit'], href: '/blog/php777-deposit-methods-infographic/' },
  { phrases: ['Philippines players', 'Philippines guide'], href: '/regions/philippines/' },
  { phrases: ['responsible gambling', 'responsible play', 'play responsibly'], href: '/responsible-gambling.html' },
  { phrases: ['help center', 'customer support'], href: '/help-center.html' },
  { phrases: ['about PHP777', 'editorial policy'], href: '/about-us.html' },
];

/** Authoritative external references for YMYL / E-E-A-T panels (nofollow). */
const EEAT_EXTERNAL = [
  { label: 'iTech Labs (RNG testing)', href: 'https://www.itechlabs.com' },
  { label: 'GLI', href: 'https://gaminglabs.com' },
  { label: 'BMM Testlabs', href: 'https://bmm.com' },
  { label: 'BeGambleAware', href: 'https://www.begambleaware.org' },
  { label: 'GamCare', href: 'https://www.gamcare.org.uk' },
  { label: 'PAGCOR (PH regulator info)', href: 'https://www.pagcor.ph/regulatory' },
];

module.exports = { SITE_HUBS, EEAT_EXTERNAL };