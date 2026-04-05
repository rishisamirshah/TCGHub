const puppeteer = require('puppeteer');
const db = require('../db/database');

const GAME_KEYWORDS = {
  onepiece: ['one piece', 'onepiece', 'optcg', 'op-', 'booster pack', 'starter deck', 'romance dawn', 'paramount war', 'pillars of strength', 'kingdoms of intrigue', 'awakening of the new era'],
  riftbound: ['rift bound', 'riftbound'],
};

const EVENT_KEYWORDS = ['regional', 'championship', 'tournament', 'locals', 'sign up', 'signup', 'register', 'registration'];
const PRODUCT_KEYWORDS = ['release', 'preorder', 'pre-order', 'launch', 'booster', 'starter deck', 'collection', 'premium', 'coming soon', 'available now', 'wave'];
const SCHEDULE_KEYWORDS = ['schedule', 'roadmap', 'release calendar', 'upcoming releases', 'timeline'];

function classifyTweet(text, sourceGame) {
  const lower = text.toLowerCase();

  // Determine game
  let game = sourceGame;
  if (sourceGame === 'all') {
    for (const [g, keywords] of Object.entries(GAME_KEYWORDS)) {
      if (keywords.some(k => lower.includes(k))) { game = g; break; }
    }
    if (game === 'all') return null; // not relevant to our games
  }

  // Determine type
  const tags = [];
  if (EVENT_KEYWORDS.some(k => lower.includes(k))) tags.push('event');
  if (PRODUCT_KEYWORDS.some(k => lower.includes(k))) tags.push('product');
  if (SCHEDULE_KEYWORDS.some(k => lower.includes(k))) tags.push('schedule');
  if (tags.length === 0) tags.push('news');

  return { game, tags };
}

function extractUrls(text) {
  const urlRegex = /https?:\/\/[^\s)]+/g;
  return text.match(urlRegex) || [];
}

function extractDates(text) {
  // Try to find dates like "April 25, 2026", "4/25/2026", "2026-04-25"
  const patterns = [
    /(\d{4}-\d{2}-\d{2})/,
    /(\w+ \d{1,2},?\s*\d{4})/,
    /(\d{1,2}\/\d{1,2}\/\d{4})/,
  ];
  for (const p of patterns) {
    const m = text.match(p);
    if (m) {
      const d = new Date(m[1]);
      if (!isNaN(d)) return d.toISOString().split('T')[0];
    }
  }
  return null;
}

async function scrapeTwitterAccount(source) {
  let browser;
  try {
    browser = await puppeteer.launch({
      headless: process.env.PUPPETEER_HEADLESS !== 'false',
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
    });

    const page = await browser.newPage();
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36');

    // Use nitter instance as Twitter alternative (more scrapable)
    const username = source.url.split('/').pop();
    const nitterUrl = `https://nitter.privacydev.net/${username}`;

    await page.goto(nitterUrl, { waitUntil: 'networkidle2', timeout: 30000 });
    await page.waitForSelector('.timeline-item', { timeout: 10000 }).catch(() => null);

    const tweets = await page.evaluate(() => {
      const items = document.querySelectorAll('.timeline-item');
      return Array.from(items).slice(0, 20).map(item => {
        const content = item.querySelector('.tweet-content')?.textContent?.trim() || '';
        const date = item.querySelector('.tweet-date a')?.getAttribute('title') || '';
        const link = item.querySelector('.tweet-date a')?.getAttribute('href') || '';
        const images = Array.from(item.querySelectorAll('.still-image')).map(img => img.getAttribute('href') || img.getAttribute('src'));
        return { content, date, link, images };
      });
    });

    let itemsFound = 0;

    for (const tweet of tweets) {
      const classification = classifyTweet(tweet.content, source.game);
      if (!classification) continue;

      const tweetUrl = tweet.link.startsWith('http') ? tweet.link : `https://x.com${tweet.link}`;

      // Save as news
      db.insertNews({
        game: classification.game,
        title: tweet.content.slice(0, 120) + (tweet.content.length > 120 ? '...' : ''),
        content: tweet.content,
        summary: tweet.content.slice(0, 200),
        source_platform: 'twitter',
        source_url: tweetUrl,
        author: source.name,
        image_url: tweet.images[0] || null,
        tags: classification.tags,
        published_at: tweet.date ? new Date(tweet.date).toISOString() : null,
      });

      // If it mentions a product, try to create a product entry
      if (classification.tags.includes('product')) {
        const urls = extractUrls(tweet.content);
        const date = extractDates(tweet.content);
        db.upsertProduct({
          game: classification.game,
          name: tweet.content.slice(0, 80),
          product_type: null,
          release_date: date,
          preorder_url: urls[0] || null,
          source_url: tweetUrl,
          status: tweet.content.toLowerCase().includes('preorder') || tweet.content.toLowerCase().includes('pre-order') ? 'preorder' : 'upcoming',
        });
      }

      // If it mentions an event, create event entry
      if (classification.tags.includes('event')) {
        const urls = extractUrls(tweet.content);
        const date = extractDates(tweet.content);
        db.upsertEvent({
          game: classification.game,
          name: tweet.content.slice(0, 80),
          event_type: tweet.content.toLowerCase().includes('regional') ? 'regional' : 'tournament',
          event_date: date,
          registration_url: urls[0] || null,
          source_url: tweetUrl,
          status: 'upcoming',
        });
      }

      // If it mentions a schedule
      if (classification.tags.includes('schedule')) {
        const date = extractDates(tweet.content);
        if (date) {
          db.upsertSchedule({
            game: classification.game,
            title: tweet.content.slice(0, 80),
            schedule_type: 'announcement',
            scheduled_date: date,
            source_url: tweetUrl,
          });
        }
      }

      itemsFound++;
    }

    db.updateSourceLastScraped(source.id);
    db.logScrape(source.id, 'success', itemsFound);
    console.log(`  [Twitter] ${source.name}: ${itemsFound} items`);
    return itemsFound;

  } catch (err) {
    console.error(`  [Twitter] ${source.name} error: ${err.message}`);
    db.logScrape(source.id, 'error', 0, err.message);
    return 0;
  } finally {
    if (browser) await browser.close();
  }
}

// Fallback: use X API if bearer token is available
async function scrapeTwitterAPI(source) {
  const token = process.env.TWITTER_BEARER_TOKEN;
  if (!token) return scrapeTwitterAccount(source);

  const username = source.url.split('/').pop();

  try {
    // Get user ID
    const userRes = await fetch(`https://api.x.com/2/users/by/username/${username}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const userData = await userRes.json();
    if (!userData.data?.id) throw new Error('User not found');

    // Get recent tweets
    const tweetsRes = await fetch(
      `https://api.x.com/2/users/${userData.data.id}/tweets?max_results=20&tweet.fields=created_at,text,entities`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const tweetsData = await tweetsRes.json();
    if (!tweetsData.data) throw new Error('No tweets found');

    let itemsFound = 0;
    for (const tweet of tweetsData.data) {
      const classification = classifyTweet(tweet.text, source.game);
      if (!classification) continue;

      const tweetUrl = `https://x.com/${username}/status/${tweet.id}`;

      db.insertNews({
        game: classification.game,
        title: tweet.text.slice(0, 120),
        content: tweet.text,
        source_platform: 'twitter',
        source_url: tweetUrl,
        author: source.name,
        tags: classification.tags,
        published_at: tweet.created_at,
      });

      itemsFound++;
    }

    db.updateSourceLastScraped(source.id);
    db.logScrape(source.id, 'success', itemsFound);
    console.log(`  [Twitter API] ${source.name}: ${itemsFound} items`);
    return itemsFound;

  } catch (err) {
    console.error(`  [Twitter API] ${source.name} error: ${err.message}, falling back to scraping`);
    return scrapeTwitterAccount(source);
  }
}

async function scrapeAllTwitter() {
  const sources = db.getSources().filter(s => s.platform === 'twitter');
  console.log(`\nScraping ${sources.length} Twitter sources...`);

  let total = 0;
  for (const source of sources) {
    total += await scrapeTwitterAPI(source);
    // Small delay between accounts to be polite
    await new Promise(r => setTimeout(r, 2000));
  }
  return total;
}

module.exports = { scrapeAllTwitter, scrapeTwitterAccount, scrapeTwitterAPI };
