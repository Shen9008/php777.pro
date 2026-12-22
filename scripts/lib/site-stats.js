'use strict';

const path = require('path');
const fs = require('fs');

const STATS_PATH = path.join(__dirname, '../../assets/data/site-stats.json');

const stats = JSON.parse(fs.readFileSync(STATS_PATH, 'utf8'));

/** Human-readable bundle for meta descriptions */
function statsSummaryShort() {
  const s = stats;
  return `${s.slotTitles} slots, ${s.liveDealerGames} live tables, ${s.totalGamesAndLines} games & lines`;
}

module.exports = { stats, statsSummaryShort, STATS_PATH };