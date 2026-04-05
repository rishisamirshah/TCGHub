require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db/database');
const scheduler = require('./scraper/scheduler');

const app = express();
const PORT = process.env.PORT || 3333;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ─── API Routes ──────────────────────────────────────────────────────

app.get('/api/dashboard', (req, res) => {
  res.json(db.getDashboardStats());
});

app.get('/api/products', (req, res) => {
  const { game, status } = req.query;
  res.json(db.getProducts(game || null, status || null));
});

app.post('/api/products', (req, res) => {
  db.upsertProduct(req.body);
  res.json({ ok: true });
});

app.get('/api/events', (req, res) => {
  const { game, status } = req.query;
  res.json(db.getEvents(game || null, status || null));
});

app.post('/api/events', (req, res) => {
  db.upsertEvent(req.body);
  res.json({ ok: true });
});

app.get('/api/news', (req, res) => {
  const { game, limit } = req.query;
  res.json(db.getNews(game || null, parseInt(limit) || 50));
});

app.get('/api/schedule', (req, res) => {
  const { game } = req.query;
  res.json(db.getSchedule(game || null));
});

app.get('/api/sources', (req, res) => {
  res.json(db.getSources(false));
});

app.post('/api/sources', (req, res) => {
  db.upsertSource(req.body);
  res.json({ ok: true });
});

app.get('/api/scrape-log', (req, res) => {
  res.json(db.getRecentScrapes());
});

// Deploy webhook — GitHub calls this on push, server pulls and restarts
app.post('/api/deploy', (req, res) => {
  res.json({ ok: true, message: 'Deploying...' });
  const { execSync } = require('child_process');
  try {
    execSync('git pull', { cwd: path.join(__dirname, '..'), timeout: 30000 });
    console.log('[Deploy] Git pull complete, restarting...');
    // If running under PM2, this restarts gracefully
    process.exit(0);
  } catch (err) {
    console.error('[Deploy] Failed:', err.message);
  }
});

app.post('/api/scrape', async (req, res) => {
  if (scheduler.isRunning()) {
    return res.json({ ok: false, message: 'Scrape already running' });
  }
  res.json({ ok: true, message: 'Scrape started' });
  scheduler.runScrapeAll();
});

// ─── Start ───────────────────────────────────────────────────────────

async function start() {
  await db.ready();

  // Seed default sources if DB is empty
  const sources = db.getSources();
  if (sources.length === 0) {
    console.log('No sources found, running seed...');
    const seed = require('./db/seed');
  }

  app.listen(PORT, () => {
    console.log(`
  ╔══════════════════════════════════════╗
  ║      TCG Hub — Trading Card Hub      ║
  ║                                      ║
  ║   http://localhost:${PORT}              ║
  ║                                      ║
  ║   Games: One Piece · Rift Bound      ║
  ╚══════════════════════════════════════╝
    `);

    // Start scrape scheduler
    scheduler.start();
  });
}

start().catch(err => {
  console.error('Failed to start:', err);
  process.exit(1);
});
