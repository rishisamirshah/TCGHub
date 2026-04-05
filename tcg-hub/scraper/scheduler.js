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
  const minutes = parseInt(process.env.SCRAPE_INTERVAL_MINUTES) || 30;
  console.log(`[Scheduler] Will scrape every ${minutes} minutes`);

  // Don't auto-run on startup — use "Scrape Now" button or manual trigger
  // setTimeout(() => runScrapeAll(), 5000);

  // Then on interval
  cron.schedule(`*/${minutes} * * * *`, () => {
    runScrapeAll();
  });
}

module.exports = { start, runScrapeAll, isRunning: () => isRunning };
