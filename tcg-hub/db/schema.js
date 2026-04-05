const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'tcg-hub.db');

let dbInstance = null;

async function init() {
  if (dbInstance) return dbInstance;

  const SQL = await initSqlJs();

  // Load existing DB or create new
  if (fs.existsSync(DB_PATH)) {
    const buffer = fs.readFileSync(DB_PATH);
    dbInstance = new SQL.Database(buffer);
  } else {
    dbInstance = new SQL.Database();
  }

  dbInstance.run(`
    CREATE TABLE IF NOT EXISTS sources (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      platform TEXT NOT NULL,
      url TEXT NOT NULL UNIQUE,
      game TEXT NOT NULL,
      category TEXT NOT NULL,
      active INTEGER DEFAULT 1,
      last_scraped TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      game TEXT NOT NULL,
      name TEXT NOT NULL,
      product_type TEXT,
      release_date TEXT,
      preorder_date TEXT,
      preorder_url TEXT,
      buy_urls TEXT,
      image_url TEXT,
      description TEXT,
      source_url TEXT,
      status TEXT DEFAULT 'upcoming',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      UNIQUE(game, name)
    );

    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      game TEXT NOT NULL,
      name TEXT NOT NULL,
      event_type TEXT,
      event_date TEXT,
      end_date TEXT,
      location TEXT,
      city TEXT,
      state TEXT,
      country TEXT,
      registration_url TEXT,
      registration_deadline TEXT,
      entry_fee TEXT,
      format TEXT,
      description TEXT,
      source_url TEXT,
      status TEXT DEFAULT 'upcoming',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      UNIQUE(game, name, event_date)
    );

    CREATE TABLE IF NOT EXISTS news (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      game TEXT NOT NULL,
      title TEXT NOT NULL,
      content TEXT,
      content_html TEXT,
      summary TEXT,
      source_platform TEXT,
      source_url TEXT UNIQUE,
      author TEXT,
      image_url TEXT,
      tags TEXT,
      published_at TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS schedule (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      game TEXT NOT NULL,
      title TEXT NOT NULL,
      schedule_type TEXT,
      scheduled_date TEXT NOT NULL,
      end_date TEXT,
      description TEXT,
      url TEXT,
      source_url TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      UNIQUE(game, title, scheduled_date)
    );

    CREATE TABLE IF NOT EXISTS scrape_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      source_id INTEGER,
      status TEXT,
      items_found INTEGER DEFAULT 0,
      error_message TEXT,
      scraped_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (source_id) REFERENCES sources(id)
    );
  `);

  // Create indexes (ignore if exist)
  const indexes = [
    'CREATE INDEX IF NOT EXISTS idx_products_game ON products(game)',
    'CREATE INDEX IF NOT EXISTS idx_products_status ON products(status)',
    'CREATE INDEX IF NOT EXISTS idx_events_game ON events(game)',
    'CREATE INDEX IF NOT EXISTS idx_events_date ON events(event_date)',
    'CREATE INDEX IF NOT EXISTS idx_news_game ON news(game)',
    'CREATE INDEX IF NOT EXISTS idx_news_published ON news(published_at)',
    'CREATE INDEX IF NOT EXISTS idx_schedule_date ON schedule(scheduled_date)',
  ];
  for (const idx of indexes) dbInstance.run(idx);

  save();
  return dbInstance;
}

function save() {
  if (!dbInstance) return;
  const data = dbInstance.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

function getDb() {
  if (!dbInstance) throw new Error('Database not initialized. Call init() first.');
  return dbInstance;
}

module.exports = { init, getDb, save, DB_PATH };
