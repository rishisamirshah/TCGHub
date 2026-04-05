const cheerio = require('cheerio');
const db = require('../db/database');

async function fetchPage(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.text();
}

// ─── One Piece Official News (en.onepiece-cardgame.com/topics/) ─────
async function scrapeOnePieceOfficialNews(source) {
  try {
    const html = await fetchPage('https://en.onepiece-cardgame.com/topics/');
    const $ = cheerio.load(html);
    let items = 0;

    $('a[href*="/topics/"], a[href*="/products/"], a[href*="/events/"], a[href*="/cardlist/"]').each((_, el) => {
      const href = $(el).attr('href');
      const text = $(el).text().trim();
      if (!text || text.length < 10) return;

      // Find parent container for date
      const parent = $(el).closest('li, div, article, tr');
      const dateText = parent.find('time, .date, span').first().text().trim();
      const img = parent.find('img').first().attr('src');

      const fullUrl = href.startsWith('http') ? href : `https://en.onepiece-cardgame.com${href}`;

      // Classify
      const lower = text.toLowerCase();
      const tags = [];
      if (lower.includes('card list') || lower.includes('card reveal') || lower.includes('spoiler')) tags.push('card_reveal');
      if (lower.includes('ban') || lower.includes('restrict') || lower.includes('errata')) tags.push('update');
      if (lower.includes('championship') || lower.includes('regional') || lower.includes('treasure cup')) tags.push('event');
      if (lower.includes('booster') || lower.includes('starter') || lower.includes('premium') || lower.includes('announced')) tags.push('product');
      if (lower.includes('promo') || lower.includes('don!!')) tags.push('promo');
      if (tags.length === 0) tags.push('news');

      db.insertNews({
        game: 'onepiece',
        title: text,
        content: text,
        source_platform: 'website',
        source_url: fullUrl,
        author: 'One Piece TCG Official',
        image_url: img ? (img.startsWith('http') ? img : `https://en.onepiece-cardgame.com${img}`) : null,
        tags,
        published_at: dateText ? new Date(dateText).toISOString() : null,
      });
      items++;
    });

    db.updateSourceLastScraped(source.id);
    db.logScrape(source.id, 'success', items);
    console.log(`  [Web] One Piece Official News: ${items} items`);
    return items;
  } catch (err) {
    console.error(`  [Web] OP Official error: ${err.message}`);
    db.logScrape(source.id, 'error', 0, err.message);
    return 0;
  }
}

// ─── OnePiece.gg News ────────────────────────────────────────────────
async function scrapeOnePieceGG(source) {
  try {
    const html = await fetchPage('https://onepiece.gg/news/');
    const $ = cheerio.load(html);
    let items = 0;

    $('article, .post, [class*="entry"], [class*="article"]').each((_, el) => {
      const title = $(el).find('h2, h3, .title, a').first().text().trim();
      const link = $(el).find('a').first().attr('href');
      const img = $(el).find('img').first().attr('src') || $(el).find('img').first().attr('data-src');
      const date = $(el).find('time').attr('datetime') || $(el).find('.date, time').first().text().trim();

      if (!title || title.length < 5) return;

      db.insertNews({
        game: 'onepiece',
        title,
        content: title,
        source_platform: 'website',
        source_url: link || 'https://onepiece.gg/news/',
        author: 'OnePiece.gg',
        image_url: img || null,
        tags: ['news'],
        published_at: date ? new Date(date).toISOString() : null,
      });
      items++;
    });

    db.updateSourceLastScraped(source.id);
    db.logScrape(source.id, 'success', items);
    console.log(`  [Web] OnePiece.gg: ${items} items`);
    return items;
  } catch (err) {
    console.error(`  [Web] OnePiece.gg error: ${err.message}`);
    db.logScrape(source.id, 'error', 0, err.message);
    return 0;
  }
}

// ─── OnePiece.gg Spoilers / Card Reveals ─────────────────────────────
async function scrapeOnePieceGGSpoilers(source) {
  try {
    const html = await fetchPage('https://onepiece.gg/spoilers/');
    const $ = cheerio.load(html);
    let items = 0;

    $('article, .post, [class*="entry"], a[href*="spoiler"], a[href*="card-list"]').each((_, el) => {
      const title = $(el).find('h2, h3').first().text().trim() || $(el).text().trim();
      const link = $(el).attr('href') || $(el).find('a').first().attr('href');
      const img = $(el).find('img').first().attr('src');

      if (!title || title.length < 5) return;

      db.insertNews({
        game: 'onepiece',
        title,
        content: title,
        source_platform: 'website',
        source_url: link || 'https://onepiece.gg/spoilers/',
        author: 'OnePiece.gg',
        image_url: img || null,
        tags: ['card_reveal'],
      });
      items++;
    });

    db.updateSourceLastScraped(source.id);
    db.logScrape(source.id, 'success', items);
    console.log(`  [Web] OnePiece.gg Spoilers: ${items} items`);
    return items;
  } catch (err) {
    console.error(`  [Web] OP Spoilers error: ${err.message}`);
    db.logScrape(source.id, 'error', 0, err.message);
    return 0;
  }
}

// ─── Riftbound Official News ─────────────────────────────────────────
async function scrapeRiftboundNews(source) {
  try {
    const html = await fetchPage('https://riftbound.leagueoflegends.com/en-us/news/');
    const $ = cheerio.load(html);
    let items = 0;

    $('article, a[href*="/news/"], [class*="card"], [class*="article"]').each((_, el) => {
      const title = $(el).find('h2, h3, .title').first().text().trim() || $(el).attr('title') || '';
      const link = $(el).attr('href') || $(el).find('a').first().attr('href');
      const img = $(el).find('img').first().attr('src') || $(el).find('img').first().attr('data-src');
      const date = $(el).find('time').attr('datetime') || $(el).find('.date').first().text().trim();

      if (!title || title.length < 5) return;

      const fullUrl = link?.startsWith('http') ? link : link ? `https://riftbound.leagueoflegends.com${link}` : source.url;

      db.insertNews({
        game: 'riftbound',
        title,
        content: title,
        source_platform: 'website',
        source_url: fullUrl,
        author: 'Riftbound Official',
        image_url: img || null,
        tags: ['news'],
        published_at: date ? new Date(date).toISOString() : null,
      });
      items++;
    });

    db.updateSourceLastScraped(source.id);
    db.logScrape(source.id, 'success', items);
    console.log(`  [Web] Riftbound News: ${items} items`);
    return items;
  } catch (err) {
    console.error(`  [Web] Riftbound News error: ${err.message}`);
    db.logScrape(source.id, 'error', 0, err.message);
    return 0;
  }
}

// ─── Riftbound Store Events (locator API) ────────────────────────────
async function scrapeRiftboundEvents(source) {
  try {
    // The locator has a JSON API
    const res = await fetch('https://locator.riftbound.uvsgames.com/api/events?lat=32.7767&lng=-96.7970&distance=150&limit=50', {
      headers: { 'User-Agent': 'Mozilla/5.0', 'Accept': 'application/json' },
    });

    if (res.ok) {
      const data = await res.json();
      let items = 0;
      const events = Array.isArray(data) ? data : (data.events || data.data || []);

      for (const e of events) {
        db.upsertEvent({
          game: 'riftbound',
          name: e.name || e.title || 'Riftbound Event',
          event_type: 'locals',
          event_date: e.date || e.start_date || e.starts_at || null,
          location: e.store_name || e.venue || e.location || null,
          city: e.city || null,
          state: e.state || e.region || null,
          country: e.country || 'USA',
          registration_url: e.url || e.registration_url || null,
          source_url: `https://locator.riftbound.uvsgames.com/events/${e.id || ''}`,
          status: 'upcoming',
        });
        items++;
      }

      db.updateSourceLastScraped(source.id);
      db.logScrape(source.id, 'success', items);
      console.log(`  [API] Riftbound Store Events: ${items} events`);
      return items;
    }

    // Fallback: scrape the HTML page
    const html = await fetchPage('https://locator.riftbound.uvsgames.com/events');
    const $ = cheerio.load(html);
    let items = 0;

    $('[class*="event"], [class*="card"]').each((_, el) => {
      const name = $(el).find('h3, h4, .title').first().text().trim();
      const date = $(el).find('.date, time').first().text().trim();
      const location = $(el).find('.location, .address, .store').first().text().trim();
      const link = $(el).find('a').first().attr('href');

      if (!name) return;

      db.upsertEvent({
        game: 'riftbound',
        name,
        event_type: 'locals',
        event_date: date ? new Date(date).toISOString().split('T')[0] : null,
        location,
        source_url: link ? `https://locator.riftbound.uvsgames.com${link}` : source.url,
        status: 'upcoming',
      });
      items++;
    });

    db.updateSourceLastScraped(source.id);
    db.logScrape(source.id, 'success', items);
    console.log(`  [Web] Riftbound Store Events: ${items} events`);
    return items;
  } catch (err) {
    console.error(`  [Web] Riftbound Events error: ${err.message}`);
    db.logScrape(source.id, 'error', 0, err.message);
    return 0;
  }
}

// ─── Bandai TCG+ Store Events (One Piece) ────────────────────────────
async function scrapeBandaiEvents(source) {
  try {
    // Try the Bandai TCG+ API for events near Dallas
    const res = await fetch('https://api.bandai-tcg-plus.com/api/v1/events?game=onepiece&lat=32.7767&lng=-96.7970&radius=150&limit=50', {
      headers: { 'User-Agent': 'Mozilla/5.0', 'Accept': 'application/json' },
    });

    if (res.ok) {
      const data = await res.json();
      let items = 0;
      const events = Array.isArray(data) ? data : (data.events || data.data || []);

      for (const e of events) {
        db.upsertEvent({
          game: 'onepiece',
          name: e.name || e.title || 'One Piece Store Event',
          event_type: e.type || 'locals',
          event_date: e.date || e.start_date || null,
          location: e.store_name || e.venue || null,
          city: e.city || null,
          state: e.state || null,
          country: e.country || 'USA',
          registration_url: e.url || null,
          status: 'upcoming',
        });
        items++;
      }

      db.updateSourceLastScraped(source.id);
      db.logScrape(source.id, 'success', items);
      console.log(`  [API] Bandai TCG+ Events: ${items} events`);
      return items;
    }

    console.log('  [API] Bandai TCG+ API not accessible, skipping');
    db.logScrape(source.id, 'error', 0, 'API not accessible');
    return 0;
  } catch (err) {
    console.error(`  [API] Bandai TCG+ error: ${err.message}`);
    db.logScrape(source.id, 'error', 0, err.message);
    return 0;
  }
}

// ─── Dispatcher ──────────────────────────────────────────────────────
const SCRAPER_MAP = {
  'https://en.onepiece-cardgame.com/topics/': scrapeOnePieceOfficialNews,
  'https://onepiece.gg/news/': scrapeOnePieceGG,
  'https://onepiece.gg/spoilers/': scrapeOnePieceGGSpoilers,
  'https://riftbound.leagueoflegends.com/en-us/news/': scrapeRiftboundNews,
  'https://locator.riftbound.uvsgames.com/events': scrapeRiftboundEvents,
  'https://lp.bandai-tcg-plus.com/en/': scrapeBandaiEvents,
};

async function scrapeAllWebsites() {
  const sources = db.getSources().filter(s => s.platform === 'website');
  console.log(`\nScraping ${sources.length} website sources...`);

  let total = 0;
  for (const source of sources) {
    const scraper = SCRAPER_MAP[source.url];
    if (scraper) {
      total += await scraper(source);
    } else {
      console.log(`  [Web] No scraper for ${source.url}, skipping`);
    }
    await new Promise(r => setTimeout(r, 1000));
  }
  return total;
}

module.exports = { scrapeAllWebsites };
