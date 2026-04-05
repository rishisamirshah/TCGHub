const cron = require('node-cron');
const { scrapeAllTwitter } = require('./twitter');
const { scrapeAllWebsites } = require('./websites');

let isRunning = false;

async function runScrapeAll() {
  if (isRunning) {
    console.log('[Scheduler] Scrape already in progress, skipping');
    return;
  }

  isRunning = true;
  const start = Date.now();
  console.log(`\n${'='.repeat(50)}`);
  console.log(`[Scheduler] Starting full scrape at ${new Date().toLocaleString()}`);

  try {
    const twitterItems = await scrapeAllTwitter();
    const webItems = await scrapeAllWebsites();
    const elapsed = ((Date.now() - start) / 1000).toFixed(1);
    console.log(`[Scheduler] Done in ${elapsed}s — Twitter: ${twitterItems}, Web: ${webItems}`);
  } catch (err) {
    console.error(`[Scheduler] Error: ${err.message}`);
  } finally {
    isRunning = false;
  }
}

function start() {
  // Scraper disabled — Claude Code scheduled agent handles news curation
  console.log('[Scheduler] Auto-scraper disabled. News managed by Claude Code agent.');
}

module.exports = { start, runScrapeAll, isRunning: () => isRunning };
