require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const db = require('../db/database');
const { runScrapeAll } = require('./scheduler');

async function main() {
  await db.ready();
  await runScrapeAll();
  console.log('Single scrape pass complete.');
  process.exit(0);
}

main().catch(err => {
  console.error('Scrape failed:', err);
  process.exit(1);
});
