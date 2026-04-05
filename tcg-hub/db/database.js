const { init, getDb, save } = require('./schema');

// Must call before any DB operations
async function ready() {
  await init();
}

// Helper: run a query and return all rows as objects
function all(sql, params = []) {
  const db = getDb();
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
}

// Helper: run a query and return first row
function get(sql, params = []) {
  const rows = all(sql, params);
  return rows[0] || null;
}

// Helper: execute a statement
function run(sql, params = []) {
  const db = getDb();
  db.run(sql, params);
  save();
}

// ─── Products ────────────────────────────────────────────────────────

function upsertProduct(product) {
  run(`
    INSERT INTO products (game, name, product_type, release_date, preorder_date, preorder_url, buy_urls, image_url, description, source_url, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(game, name) DO UPDATE SET
      product_type = COALESCE(excluded.product_type, product_type),
      release_date = COALESCE(excluded.release_date, release_date),
      preorder_date = COALESCE(excluded.preorder_date, preorder_date),
      preorder_url = COALESCE(excluded.preorder_url, preorder_url),
      buy_urls = COALESCE(excluded.buy_urls, buy_urls),
      image_url = COALESCE(excluded.image_url, image_url),
      description = COALESCE(excluded.description, description),
      source_url = COALESCE(excluded.source_url, source_url),
      status = COALESCE(excluded.status, status),
      updated_at = datetime('now')
  `, [
    product.game, product.name, product.product_type || null,
    product.release_date || null, product.preorder_date || null,
    product.preorder_url || null,
    product.buy_urls ? JSON.stringify(product.buy_urls) : null,
    product.image_url || null, product.description || null,
    product.source_url || null, product.status || 'upcoming',
  ]);
}

function getProducts(game = null, status = null) {
  let sql = 'SELECT * FROM products WHERE 1=1';
  const params = [];
  if (game) { sql += ' AND game = ?'; params.push(game); }
  if (status) { sql += ' AND status = ?'; params.push(status); }
  sql += " ORDER BY COALESCE(release_date, '9999-12-31') ASC";
  return all(sql, params);
}

// ─── Events ──────────────────────────────────────────────────────────

function upsertEvent(event) {
  run(`
    INSERT INTO events (game, name, event_type, event_date, end_date, location, city, state, country, registration_url, registration_deadline, entry_fee, format, description, source_url, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(game, name, event_date) DO UPDATE SET
      event_type = COALESCE(excluded.event_type, event_type),
      location = COALESCE(excluded.location, location),
      city = COALESCE(excluded.city, city),
      state = COALESCE(excluded.state, state),
      country = COALESCE(excluded.country, country),
      registration_url = COALESCE(excluded.registration_url, registration_url),
      registration_deadline = COALESCE(excluded.registration_deadline, registration_deadline),
      entry_fee = COALESCE(excluded.entry_fee, entry_fee),
      format = COALESCE(excluded.format, format),
      description = COALESCE(excluded.description, description),
      source_url = COALESCE(excluded.source_url, source_url),
      status = COALESCE(excluded.status, status),
      updated_at = datetime('now')
  `, [
    event.game, event.name, event.event_type || null,
    event.event_date || null, event.end_date || null,
    event.location || null, event.city || null, event.state || null,
    event.country || null, event.registration_url || null,
    event.registration_deadline || null, event.entry_fee || null,
    event.format || null, event.description || null,
    event.source_url || null, event.status || 'upcoming',
  ]);
}

function getEvents(game = null, status = null) {
  let sql = 'SELECT * FROM events WHERE 1=1';
  const params = [];
  if (game) { sql += ' AND game = ?'; params.push(game); }
  if (status) { sql += ' AND status = ?'; params.push(status); }
  sql += " ORDER BY COALESCE(event_date, '9999-12-31') ASC";
  return all(sql, params);
}

// ─── News ────────────────────────────────────────────────────────────

function insertNews(item) {
  try {
    run(`
      INSERT INTO news (game, title, content, content_html, summary, source_platform, source_url, author, image_url, tags, published_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      item.game, item.title, item.content || null,
      item.content_html || null,
      item.summary || null, item.source_platform || null,
      item.source_url || null, item.author || null,
      item.image_url || null,
      item.tags ? JSON.stringify(item.tags) : null,
      item.published_at || null,
    ]);
  } catch (e) {
    if (e.message && e.message.includes('UNIQUE')) return null;
    throw e;
  }
}

function updateNewsContent(id, content, contentHtml, imageUrl) {
  run(`UPDATE news SET content = ?, content_html = ?, image_url = COALESCE(?, image_url) WHERE id = ?`,
    [content, contentHtml, imageUrl, id]);
}

function getNews(game = null, limit = 50) {
  let sql = 'SELECT * FROM news WHERE 1=1';
  const params = [];
  if (game) { sql += ' AND game = ?'; params.push(game); }
  sql += ' ORDER BY COALESCE(published_at, created_at) DESC LIMIT ' + Math.min(limit, 200);
  return all(sql, params);
}

// ─── Schedule ────────────────────────────────────────────────────────

function upsertSchedule(item) {
  try {
    run(`
      INSERT INTO schedule (game, title, schedule_type, scheduled_date, end_date, description, url, source_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(game, title, scheduled_date) DO UPDATE SET
        schedule_type = COALESCE(excluded.schedule_type, schedule_type),
        end_date = COALESCE(excluded.end_date, end_date),
        description = COALESCE(excluded.description, description),
        url = COALESCE(excluded.url, url),
        source_url = COALESCE(excluded.source_url, source_url)
    `, [
      item.game, item.title, item.schedule_type || null,
      item.scheduled_date, item.end_date || null,
      item.description || null, item.url || null,
      item.source_url || null,
    ]);
  } catch (e) {
    if (e.message && e.message.includes('UNIQUE')) return null;
    throw e;
  }
}

function getSchedule(game = null) {
  let sql = "SELECT * FROM schedule WHERE scheduled_date >= date('now')";
  const params = [];
  if (game) { sql += ' AND game = ?'; params.push(game); }
  sql += ' ORDER BY scheduled_date ASC';
  return all(sql, params);
}

// ─── Sources ─────────────────────────────────────────────────────────

function upsertSource(source) {
  try {
    run(`
      INSERT INTO sources (name, platform, url, game, category, active)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(url) DO UPDATE SET
        name = excluded.name,
        active = excluded.active
    `, [
      source.name, source.platform, source.url,
      source.game, source.category,
      source.active !== undefined ? source.active : 1,
    ]);
  } catch (e) {
    if (e.message && e.message.includes('UNIQUE')) return null;
    throw e;
  }
}

function getSources(active = true) {
  if (active) return all('SELECT * FROM sources WHERE active = 1');
  return all('SELECT * FROM sources');
}

function updateSourceLastScraped(id) {
  run("UPDATE sources SET last_scraped = datetime('now') WHERE id = ?", [id]);
}

// ─── Scrape Log ──────────────────────────────────────────────────────

function logScrape(sourceId, status, itemsFound = 0, errorMessage = null) {
  run(`INSERT INTO scrape_log (source_id, status, items_found, error_message) VALUES (?, ?, ?, ?)`,
    [sourceId, status, itemsFound, errorMessage]);
}

function getRecentScrapes(limit = 20) {
  return all(`
    SELECT sl.*, s.name as source_name, s.platform
    FROM scrape_log sl
    LEFT JOIN sources s ON sl.source_id = s.id
    ORDER BY sl.scraped_at DESC
    LIMIT ?
  `, [limit]);
}

// ─── Dashboard Stats ─────────────────────────────────────────────────

function getDashboardStats() {
  return {
    totalProducts: get('SELECT COUNT(*) as count FROM products')?.count || 0,
    upcomingProducts: get("SELECT COUNT(*) as count FROM products WHERE status IN ('upcoming', 'preorder')")?.count || 0,
    totalEvents: get('SELECT COUNT(*) as count FROM events')?.count || 0,
    upcomingEvents: get("SELECT COUNT(*) as count FROM events WHERE status IN ('upcoming', 'registration_open')")?.count || 0,
    totalNews: get('SELECT COUNT(*) as count FROM news')?.count || 0,
    totalSources: get('SELECT COUNT(*) as count FROM sources WHERE active = 1')?.count || 0,
    lastScrape: get('SELECT MAX(scraped_at) as last FROM scrape_log')?.last || null,
  };
}

module.exports = {
  ready,
  upsertProduct, getProducts,
  upsertEvent, getEvents,
  insertNews, getNews, updateNewsContent,
  upsertSchedule, getSchedule,
  upsertSource, getSources, updateSourceLastScraped,
  logScrape, getRecentScrapes,
  getDashboardStats,
};
