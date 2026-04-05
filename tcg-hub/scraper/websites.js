const cheerio = require('cheerio');
const db = require('../db/database');
const { fetchArticle } = require('./article-fetcher');

async function fetchPage(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

// ─── One Piece Official Topics ──────────────────────────────────────
async function scrapeOnePieceOfficial(source) {
  try {
    const html = await fetchPage('https://en.onepiece-cardgame.com/topics/');
    const $ = cheerio.load(html);
    let items = 0;

    // Find all topic links with dates
    const seen = new Set();
    $('li, div, a').each((_, el) => {
      const $el = $(el);
      const link = $el.find('a').attr('href') || $el.attr('href');
      const text = $el.text().trim();

      if (!link || !text || text.length < 15 || text.length > 200) return;
      if (!link.includes('/topics/') && !link.includes('/products/') && !link.includes('/events/') && !link.includes('/cardlist/')) return;

      const fullUrl = link.startsWith('http') ? link : `https://en.onepiece-cardgame.com${link}`;
      if (seen.has(fullUrl)) return;
      seen.add(fullUrl);

      // Extract clean title (remove date prefix if present)
      let title = text.replace(/^\d{4}[.\-/]\d{2}[.\-/]\d{2}\s*/, '').trim();
      if (title.length < 10) return;

      // Try to find date
      const dateMatch = text.match(/(\d{4})[.\-/](\d{2})[.\-/](\d{2})/);
      const pubDate = dateMatch ? `${dateMatch[1]}-${dateMatch[2]}-${dateMatch[3]}T00:00:00Z` : null;

      // Classify
      const lower = title.toLowerCase();
      const tags = [];
      if (lower.includes('card list') || lower.includes('card reveal')) tags.push('card_reveal');
      if (lower.includes('ban') || lower.includes('restrict') || lower.includes('errata')) tags.push('update');
      if (lower.includes('treasure cup') || lower.includes('regional') || lower.includes('championship')) tags.push('event');
      if (lower.includes('booster') || lower.includes('starter') || lower.includes('premium') || lower.includes('announced')) tags.push('product');
      if (lower.includes('promo') || lower.includes('don!!')) tags.push('promo');
      if (tags.length === 0) tags.push('news');

      db.insertNews({
        game: 'onepiece', title, source_platform: 'website',
        source_url: fullUrl, author: 'One Piece TCG Official',
        tags, published_at: pubDate,
      });
      items++;
    });

    // Now fetch full content for recent items that don't have content_html yet
    const recentNews = db.getNews('onepiece', 10);
    for (const n of recentNews) {
      if (n.content_html || !n.source_url) continue;
      try {
        const article = await fetchArticle(n.source_url);
        if (article) {
          db.updateNewsContent(n.id, article.content, article.contentHtml, article.mainImage);
          console.log(`    Fetched article: ${n.title.slice(0, 50)}`);
        }
      } catch (err) {
        // Skip failures silently
      }
      await new Promise(r => setTimeout(r, 500));
    }

    db.updateSourceLastScraped(source.id);
    db.logScrape(source.id, 'success', items);
    console.log(`  [Web] OP Official: ${items} items`);
    return items;
  } catch (err) {
    console.error(`  [Web] OP Official error: ${err.message}`);
    db.logScrape(source.id, 'error', 0, err.message);
    return 0;
  }
}

// ─── OnePiece.gg News ────────────────────────────────────────────────
async function scrapeOnePieceGGNews(source) {
  try {
    const html = await fetchPage('https://onepiece.gg/news/');
    const $ = cheerio.load(html);
    let items = 0;
    const seen = new Set();

    $('article a, .post a, a[href*="/news/"], a[href*="/one-piece-"]').each((_, el) => {
      const href = $(el).attr('href');
      if (!href || !href.startsWith('http') || seen.has(href)) return;
      if (href === 'https://onepiece.gg/news/' || href === 'https://onepiece.gg/') return;
      seen.add(href);

      const title = $(el).text().trim() || $(el).attr('title') || '';
      if (!title || title.length < 10 || title.length > 200) return;
      // Skip navigation-like items
      if (['Home', 'News', 'Spoilers', 'Cards', 'Sets'].includes(title)) return;

      const img = $(el).find('img').attr('src') || $(el).closest('article').find('img').attr('src');

      db.insertNews({
        game: 'onepiece', title, source_platform: 'website',
        source_url: href, author: 'OnePiece.gg',
        image_url: img || null, tags: ['news'],
      });
      items++;
    });

    // Fetch full content for items without it
    const recent = db.getNews('onepiece', 10);
    for (const n of recent) {
      if (n.content_html || !n.source_url || !n.source_url.includes('onepiece.gg')) continue;
      try {
        const article = await fetchArticle(n.source_url);
        if (article) {
          db.updateNewsContent(n.id, article.content, article.contentHtml, article.mainImage);
          console.log(`    Fetched article: ${n.title.slice(0, 50)}`);
        }
      } catch {}
      await new Promise(r => setTimeout(r, 500));
    }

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

// ─── OnePiece.gg Spoilers ────────────────────────────────────────────
async function scrapeOnePieceGGSpoilers(source) {
  try {
    const html = await fetchPage('https://onepiece.gg/spoilers/');
    const $ = cheerio.load(html);
    let items = 0;
    const seen = new Set();

    $('a[href*="onepiece.gg"]').each((_, el) => {
      const href = $(el).attr('href');
      if (!href || seen.has(href)) return;
      if (href === 'https://onepiece.gg/spoilers/') return;
      // Only card-related pages
      if (!href.includes('card') && !href.includes('spoiler') && !href.includes('op') && !href.includes('prb') && !href.includes('eb')) return;
      seen.add(href);

      const title = $(el).text().trim();
      if (!title || title.length < 8 || title.length > 200) return;
      if (['Home', 'News', 'Spoilers', 'Cards'].includes(title)) return;

      const img = $(el).find('img').attr('src');

      db.insertNews({
        game: 'onepiece', title, source_platform: 'website',
        source_url: href, author: 'OnePiece.gg',
        image_url: img || null, tags: ['card_reveal'],
      });
      items++;
    });

    db.updateSourceLastScraped(source.id);
    db.logScrape(source.id, 'success', items);
    console.log(`  [Web] OP Spoilers: ${items} items`);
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
    const seen = new Set();

    $('a[href*="/news/"]').each((_, el) => {
      const href = $(el).attr('href');
      if (!href || seen.has(href)) return;
      const fullUrl = href.startsWith('http') ? href : `https://riftbound.leagueoflegends.com${href}`;
      if (fullUrl === source.url || seen.has(fullUrl)) return;
      seen.add(fullUrl);

      const title = $(el).text().trim() || $(el).attr('title') || '';
      if (!title || title.length < 8 || title.length > 200) return;
      if (['News', 'Back'].includes(title)) return;

      const img = $(el).find('img').attr('src');

      db.insertNews({
        game: 'riftbound', title, source_platform: 'website',
        source_url: fullUrl, author: 'Riftbound Official',
        image_url: img || null, tags: ['news'],
      });
      items++;
    });

    // Fetch full content
    const recent = db.getNews('riftbound', 10);
    for (const n of recent) {
      if (n.content_html || !n.source_url || !n.source_url.includes('riftbound')) continue;
      try {
        const article = await fetchArticle(n.source_url);
        if (article) {
          db.updateNewsContent(n.id, article.content, article.contentHtml, article.mainImage);
          console.log(`    Fetched article: ${n.title.slice(0, 50)}`);
        }
      } catch {}
      await new Promise(r => setTimeout(r, 500));
    }

    db.updateSourceLastScraped(source.id);
    db.logScrape(source.id, 'success', items);
    console.log(`  [Web] Riftbound News: ${items} items`);
    return items;
  } catch (err) {
    console.error(`  [Web] Riftbound error: ${err.message}`);
    db.logScrape(source.id, 'error', 0, err.message);
    return 0;
  }
}

// ─── Dispatcher ──────────────────────────────────────────────────────
const SCRAPER_MAP = {
  'https://en.onepiece-cardgame.com/topics/': scrapeOnePieceOfficial,
  'https://onepiece.gg/news/': scrapeOnePieceGGNews,
  'https://onepiece.gg/spoilers/': scrapeOnePieceGGSpoilers,
  'https://riftbound.leagueoflegends.com/en-us/news/': scrapeRiftboundNews,
};

async function scrapeAllWebsites() {
  const sources = db.getSources().filter(s => s.platform === 'website');
  console.log(`\nScraping ${sources.length} website sources...`);

  let total = 0;
  for (const source of sources) {
    const scraper = SCRAPER_MAP[source.url];
    if (scraper) {
      total += await scraper(source);
    }
    await new Promise(r => setTimeout(r, 1000));
  }
  return total;
}

module.exports = { scrapeAllWebsites };
