const API = '';
const TODAY = new Date().toISOString().split('T')[0];

// ─── State ───────────────────────────────────────────────────────────
let currentPage = 'news';
let gameFilter = '';

// ─── Navigation ──────────────────────────────────────────────────────
function switchPage(page) {
  currentPage = page;
  document.querySelectorAll('.page').forEach(p => { p.classList.remove('active'); p.classList.add('hidden'); });
  const el = document.getElementById(`page-${page}`);
  if (el) { el.classList.remove('hidden'); el.classList.add('active'); }

  // Update mobile nav
  document.querySelectorAll('.mobile-nav-btn').forEach(b => b.classList.remove('active'));
  const mobileBtn = document.querySelector(`[data-mobile-nav="${page}"]`);
  if (mobileBtn) mobileBtn.classList.add('active');

  loadPage(page);
}

function setGameFilter(game) {
  gameFilter = game;
  // Update desktop tabs
  document.querySelectorAll('.game-tab').forEach(t => {
    t.classList.toggle('active', t.dataset.gameTab === game);
  });
  // Update mobile tabs
  document.querySelectorAll('.game-tab-m').forEach(t => {
    t.classList.toggle('active', t.dataset.gameTabM === game);
  });
  loadPage(currentPage);
}

// Mobile menu toggle
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', () => {
  document.getElementById('mobileMenu').classList.toggle('hidden');
});
function closeMobileMenu() {
  document.getElementById('mobileMenu').classList.add('hidden');
}

function showSourcesPanel() {
  switchPage('sources');
}

// ─── Scrape ──────────────────────────────────────────────────────────
function triggerScrape() {
  const btn = document.getElementById('scrapeBtn');
  btn.classList.add('scrape-spinning');
  btn.disabled = true;
  fetch(`${API}/api/scrape`, { method: 'POST' }).then(() => {
    setTimeout(() => {
      btn.classList.remove('scrape-spinning');
      btn.disabled = false;
      loadPage(currentPage);
    }, 10000);
  }).catch(() => {
    btn.classList.remove('scrape-spinning');
    btn.disabled = false;
  });
}

// ─── Helpers ─────────────────────────────────────────────────────────
async function api(path) {
  const res = await fetch(`${API}${path}`);
  return res.json();
}

function gameName(g) {
  return { onepiece: 'One Piece', riftbound: 'Rift Bound', all: 'All' }[g] || g;
}

function gameColor(g) {
  return g === 'onepiece' ? '#e74c3c' : g === 'riftbound' ? '#2ecc71' : '#fcc025';
}

function gameBgClass(g) {
  return g === 'onepiece' ? 'bg-onepiece' : g === 'riftbound' ? 'bg-riftbound' : 'bg-primary';
}

function formatDate(d) {
  if (!d) return '';
  try {
    const date = new Date(d + (d.length === 10 ? 'T00:00:00' : ''));
    if (isNaN(date)) return d;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch { return d; }
}

function relativeTime(d) {
  if (!d) return '';
  try {
    const date = new Date(d);
    if (isNaN(date)) return '';
    const now = new Date();
    const diffMs = now - date;
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHr = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHr / 24);
    const diffWeek = Math.floor(diffDay / 7);
    const diffMonth = Math.floor(diffDay / 30);

    if (diffSec < 60) return 'just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHr < 24) return `${diffHr}h ago`;
    if (diffDay === 1) return 'yesterday';
    if (diffDay < 7) return `${diffDay} days ago`;
    if (diffWeek < 5) return `${diffWeek} week${diffWeek > 1 ? 's' : ''} ago`;
    if (diffMonth < 12) return `${diffMonth} month${diffMonth > 1 ? 's' : ''} ago`;
    return formatDate(d);
  } catch { return ''; }
}

function daysUntil(d) {
  if (!d) return null;
  const diff = Math.ceil((new Date(d + 'T00:00:00') - new Date()) / 86400000);
  if (diff < 0) return null;
  if (diff === 0) return 'TODAY';
  if (diff === 1) return 'TOMORROW';
  return `${diff} days`;
}

function countdownTimer(d) {
  if (!d) return '';
  const diff = Math.ceil((new Date(d + 'T00:00:00') - new Date()) / 86400000);
  if (diff < 0) return '';
  if (diff === 0) return '<span class="text-primary font-bold countdown-pulse">TODAY</span>';
  if (diff === 1) return '<span class="text-primary font-bold countdown-pulse">TOMORROW</span>';
  if (diff <= 7) return `<span class="text-primary font-bold countdown-pulse">${diff}d</span>`;
  return `<span class="text-on-surface-variant">${diff}d</span>`;
}

function isFuture(d) {
  if (!d) return true;
  return d >= TODAY;
}

function esc(s) {
  if (!s) return '';
  const div = document.createElement('div');
  div.textContent = s;
  return div.innerHTML;
}

function parseTags(json) {
  try { return JSON.parse(json || '[]'); } catch { return []; }
}

function parseBuyUrls(json) {
  try {
    const urls = typeof json === 'string' ? JSON.parse(json) : json;
    if (!Array.isArray(urls)) return [];
    return urls;
  } catch { return []; }
}

function tagColor(tag) {
  const map = {
    card_reveal: 'bg-purple-500/20 text-purple-300',
    spoiler: 'bg-purple-500/20 text-purple-300',
    product: 'bg-secondary/20 text-secondary',
    release: 'bg-secondary/20 text-secondary',
    update: 'bg-primary/20 text-primary',
    banlist: 'bg-error/20 text-error',
    event: 'bg-riftbound/20 text-riftbound',
    promo: 'bg-tertiary/20 text-tertiary',
    announcement: 'bg-secondary/20 text-secondary',
    schedule: 'bg-outline-variant/30 text-on-surface-variant',
    reference: 'bg-riftbound/20 text-riftbound',
    store: 'bg-outline-variant/30 text-on-surface-variant',
    treasure_cup: 'bg-primary/20 text-primary',
    meta: 'bg-primary/20 text-primary',
  };
  return map[tag] || 'bg-outline-variant/30 text-on-surface-variant';
}

function loadPage(page) {
  switch (page) {
    case 'news': return loadNews();
    case 'article': return; // handled separately
    case 'products': return loadProducts();
    case 'events': return loadEvents();
    case 'schedule': return loadSchedule();
    case 'sources': return loadSources();
  }
}

// ─── News Feed Page ──────────────────────────────────────────────────
async function loadNews() {
  const news = await api(`/api/news?limit=100${gameFilter ? '&game=' + gameFilter : ''}`);

  if (!news.length) {
    document.getElementById('newsHero').innerHTML = '';
    document.getElementById('newsFeed').innerHTML = '<div class="col-span-full empty-state-tw"><span class="material-symbols-outlined text-4xl mb-2 block">newspaper</span><p>No news yet. Hit Scrape to pull the latest.</p></div>';
    return;
  }

  // Hero: newest article
  const hero = news[0];
  const heroTags = parseTags(hero.tags);
  const heroTag = heroTags.find(t => t !== 'news') || '';

  document.getElementById('newsHero').innerHTML = `
    <div class="hero-card editorial-shadow" onclick="showArticle(${hero.id})">
      <img src="${esc(hero.image_url) || 'data:image/gif;base64,R0lGODlhAQABAIAAABQfOAAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw=='}"
           alt="" onerror="this.src='data:image/gif;base64,R0lGODlhAQABAIAAABQfOAAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw=='">
      <div class="hero-overlay"></div>
      <div class="hero-content">
        <div class="flex items-center gap-2 mb-3 flex-wrap">
          <span class="px-2.5 py-0.5 rounded-full text-xs font-label font-bold ${gameBgClass(hero.game)} text-background">${gameName(hero.game)}</span>
          ${heroTag ? `<span class="px-2.5 py-0.5 rounded-full text-xs font-label font-semibold ${tagColor(heroTag)}">${heroTag.replace('_', ' ')}</span>` : ''}
          <span class="text-on-surface-variant text-xs font-label">${relativeTime(hero.published_at || hero.created_at)}</span>
        </div>
        <h2 class="font-headline font-bold text-2xl md:text-3xl text-on-surface leading-tight">${esc(hero.title)}</h2>
        ${hero.summary ? `<p class="text-on-surface-variant text-sm mt-2 line-clamp-2 max-w-2xl">${esc(hero.summary)}</p>` : ''}
      </div>
    </div>
  `;

  // Feed cards
  const feedItems = news.slice(1);
  document.getElementById('newsFeed').innerHTML = feedItems.map(n => {
    const tags = parseTags(n.tags);
    const tag = tags.find(t => t !== 'news') || '';
    const preview = n.summary || (n.content ? n.content.substring(0, 120) : '');

    return `
    <div class="feed-card" onclick="showArticle(${n.id})">
      ${n.image_url ? `<img class="feed-card-img" src="${esc(n.image_url)}" alt="" onerror="this.style.display='none'">` : ''}
      <div class="feed-card-body">
        <div class="flex items-center gap-2 mb-2">
          <div class="feed-card-game-border h-4" style="background:${gameColor(n.game)}"></div>
          <span class="text-xs font-label font-bold" style="color:${gameColor(n.game)}">${gameName(n.game)}</span>
          ${tag ? `<span class="px-2 py-0.5 rounded text-[10px] font-label font-semibold ${tagColor(tag)}">${tag.replace('_', ' ')}</span>` : ''}
          <span class="text-on-surface-variant text-[11px] font-label ml-auto">${relativeTime(n.published_at || n.created_at)}</span>
        </div>
        <h3 class="font-headline font-semibold text-sm text-on-surface leading-snug mb-1.5">${esc(n.title)}</h3>
        ${preview ? `<p class="preview-text text-on-surface-variant text-xs leading-relaxed">${esc(preview)}</p>` : ''}
      </div>
    </div>`;
  }).join('');
}

// ─── Article View ────────────────────────────────────────────────────
let newsCache = [];

async function showArticle(id) {
  // Find article in cache or fetch
  if (!newsCache.length) {
    newsCache = await api(`/api/news?limit=200${gameFilter ? '&game=' + gameFilter : ''}`);
  }
  const article = newsCache.find(n => n.id === id);
  if (!article) return;

  const tags = parseTags(article.tags);
  const isCardReveal = tags.includes('card_reveal') || tags.includes('spoiler');
  const isBanlist = tags.includes('banlist') || tags.includes('update');
  const isProduct = tags.includes('product') || tags.includes('release');
  const isEvent = tags.includes('event');

  // Switch to article view
  document.querySelectorAll('.page').forEach(p => { p.classList.remove('active'); p.classList.add('hidden'); });
  const articlePage = document.getElementById('page-article');
  articlePage.classList.remove('hidden');
  articlePage.classList.add('active');

  let alertBanner = '';
  if (isBanlist) {
    alertBanner = `<div class="alert-banner mb-6">
      <span class="material-symbols-outlined text-error">warning</span>
      <span class="text-error font-label font-semibold text-sm">Ban List / Errata Update</span>
    </div>`;
  }

  let specialContent = '';
  if (isProduct) {
    specialContent = `<div class="flex flex-wrap gap-3 mb-6">
      ${article.source_url ? `<a href="${esc(article.source_url)}" target="_blank" class="px-5 py-2 bg-primary text-background rounded-full font-label font-bold text-sm hover:bg-primary/90 transition-all inline-flex items-center gap-1.5">
        <span class="material-symbols-outlined text-lg">shopping_cart</span> Pre-Order / Buy
      </a>` : ''}
    </div>`;
  }
  if (isEvent) {
    specialContent = `<div class="flex flex-wrap gap-3 mb-6">
      ${article.source_url ? `<a href="${esc(article.source_url)}" target="_blank" class="px-5 py-2 bg-riftbound text-background rounded-full font-label font-bold text-sm hover:bg-riftbound/90 transition-all inline-flex items-center gap-1.5">
        <span class="material-symbols-outlined text-lg">how_to_reg</span> Register
      </a>` : ''}
    </div>`;
  }

  let bodyHtml = '';
  if (article.content_html) {
    bodyHtml = article.content_html;
  } else if (article.content) {
    bodyHtml = `<p>${esc(article.content)}</p>`;
  } else {
    bodyHtml = '<p class="text-on-surface-variant italic">Full article content not yet fetched.</p>';
  }

  // Wrap images in gallery for card reveal
  if (isCardReveal) {
    bodyHtml = `<div class="card-gallery grid grid-cols-2 sm:grid-cols-3 gap-3">${bodyHtml}</div>`;
  }

  document.getElementById('articleView').innerHTML = `
    <div class="max-w-3xl mx-auto">
      <!-- Back button -->
      <button onclick="backToFeed()" class="flex items-center gap-1 text-on-surface-variant hover:text-on-surface text-sm font-label mb-4 transition-colors">
        <span class="material-symbols-outlined text-lg">arrow_back</span> Back to feed
      </button>

      ${alertBanner}

      <!-- Hero image -->
      ${article.image_url ? `<div class="rounded-xl overflow-hidden mb-6 editorial-shadow">
        <img src="${esc(article.image_url)}" alt="" class="w-full max-h-[400px] object-cover" onerror="this.parentElement.style.display='none'">
      </div>` : ''}

      <!-- Badges -->
      <div class="flex items-center gap-2 mb-4 flex-wrap">
        <span class="px-2.5 py-0.5 rounded-full text-xs font-label font-bold ${gameBgClass(article.game)} text-background">${gameName(article.game)}</span>
        ${tags.filter(t => t !== 'news').map(t => `<span class="px-2 py-0.5 rounded text-xs font-label font-semibold ${tagColor(t)}">${t.replace('_', ' ')}</span>`).join('')}
        <span class="text-on-surface-variant text-xs font-label">${relativeTime(article.published_at || article.created_at)}</span>
      </div>

      <!-- Title -->
      <h1 class="font-headline font-bold text-2xl md:text-3xl text-on-surface leading-tight mb-4">${esc(article.title)}</h1>

      <!-- Author -->
      ${article.author || article.source_platform ? `<div class="flex items-center gap-2 text-on-surface-variant text-sm font-label mb-6 pb-6 border-b border-outline-variant/30">
        <span class="material-symbols-outlined text-lg">person</span>
        ${article.author ? `<span>${esc(article.author)}</span>` : ''}
        ${article.source_platform ? `<span class="text-outline-variant">via ${esc(article.source_platform)}</span>` : ''}
      </div>` : ''}

      ${specialContent}

      <!-- Content -->
      <div class="article-content">
        ${bodyHtml}
      </div>

      <!-- Source link -->
      ${article.source_url ? `<div class="mt-8 pt-6 border-t border-outline-variant/30 flex items-center justify-between flex-wrap gap-3">
        <a href="${esc(article.source_url)}" target="_blank" class="px-5 py-2 bg-surface-bright hover:bg-surface-bright/80 text-on-surface rounded-full font-label font-semibold text-sm transition-all inline-flex items-center gap-1.5">
          <span class="material-symbols-outlined text-lg">open_in_new</span> Read on source
        </a>
        <div class="flex gap-2">
          <button onclick="navigator.clipboard.writeText('${esc(article.source_url)}')" class="p-2 rounded-full hover:bg-surface-bright/50 text-on-surface-variant transition-all" title="Copy link">
            <span class="material-symbols-outlined text-xl">link</span>
          </button>
          <button onclick="navigator.share?.({title:'${esc(article.title).replace(/'/g, "\\'")}',url:'${esc(article.source_url)}'})" class="p-2 rounded-full hover:bg-surface-bright/50 text-on-surface-variant transition-all" title="Share">
            <span class="material-symbols-outlined text-xl">share</span>
          </button>
        </div>
      </div>` : ''}
    </div>
  `;

  window.scrollTo(0, 0);
}

function backToFeed() {
  switchPage('news');
}

// ─── Products Page ───────────────────────────────────────────────────
async function loadProducts() {
  const status = document.getElementById('productStatusFilter').value;
  let products = await api(`/api/products?${gameFilter ? 'game=' + gameFilter + '&' : ''}${status ? 'status=' + status : ''}`);

  if (!status) products = products.filter(p => isFuture(p.release_date));

  document.getElementById('productsGrid').innerHTML = products.length
    ? products.map(p => {
      const countdown = countdownTimer(p.release_date);
      const mainLink = p.preorder_url || p.source_url || '#';
      const buyUrls = parseBuyUrls(p.buy_urls);

      return `
      <div class="product-card-tw">
        <a href="${esc(mainLink)}" target="_blank">
          ${p.image_url
            ? `<img src="${esc(p.image_url)}" alt="${esc(p.name)}" onerror="this.style.display='none'">`
            : `<div class="w-full h-[200px] bg-surface-container-low flex items-center justify-center text-on-surface-variant text-sm">${esc(p.name)}</div>`}
        </a>
        <div class="p-4">
          <div class="flex items-center gap-1.5 flex-wrap mb-2">
            <span class="px-2 py-0.5 rounded-full text-[10px] font-label font-bold ${gameBgClass(p.game)} text-background">${gameName(p.game)}</span>
            <span class="px-2 py-0.5 rounded text-[10px] font-label font-semibold bg-surface-bright text-on-surface-variant">${p.status}</span>
            ${countdown ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-label font-bold bg-primary/15">${countdown}</span>` : ''}
          </div>
          <h4 class="font-headline font-semibold text-sm text-on-surface mb-2 leading-snug">
            <a href="${esc(mainLink)}" target="_blank" class="hover:text-primary transition-colors">${esc(p.name)}</a>
          </h4>
          <div class="text-xs text-on-surface-variant space-y-0.5 mb-2 font-label">
            ${p.release_date ? `<div>Release: <span class="text-on-surface font-semibold">${formatDate(p.release_date)}</span></div>` : ''}
            ${p.preorder_date ? `<div>Pre-order: ${formatDate(p.preorder_date)}</div>` : ''}
            ${p.product_type ? `<div>Type: ${p.product_type.replace('_', ' ')}</div>` : ''}
          </div>
          ${p.description ? `<p class="text-xs text-on-surface-variant leading-relaxed mb-3 line-clamp-3">${esc(p.description)}</p>` : ''}
          <div class="flex flex-wrap gap-2 mt-auto">
            ${p.preorder_url ? `<a href="${esc(p.preorder_url)}" target="_blank" class="px-3 py-1.5 bg-secondary text-background rounded-full text-xs font-label font-bold hover:bg-secondary/90 transition-all">Pre-Order</a>` : ''}
            ${buyUrls.map(u => `<a href="${esc(u.url)}" target="_blank" class="px-3 py-1.5 bg-surface-bright hover:bg-surface-bright/80 text-on-surface rounded-full text-xs font-label font-semibold transition-all">${esc(u.store)}${u.price ? ' $' + u.price : ''}</a>`).join('')}
            ${p.source_url && !p.preorder_url ? `<a href="${esc(p.source_url)}" target="_blank" class="px-3 py-1.5 bg-surface-bright hover:bg-surface-bright/80 text-on-surface rounded-full text-xs font-label font-semibold transition-all">Details</a>` : ''}
          </div>
        </div>
      </div>`;
    }).join('')
    : '<div class="col-span-full empty-state-tw"><span class="material-symbols-outlined text-4xl mb-2 block">inventory_2</span><p>No products found.</p></div>';
}

document.getElementById('productStatusFilter').addEventListener('change', () => loadProducts());

// ─── Events Page ─────────────────────────────────────────────────────
async function loadEvents() {
  const status = document.getElementById('eventStatusFilter').value;
  let events = await api(`/api/events?${gameFilter ? 'game=' + gameFilter + '&' : ''}${status ? 'status=' + status : ''}`);

  if (!status) events = events.filter(e => isFuture(e.event_date));

  document.getElementById('eventsGrid').innerHTML = events.length
    ? events.map(e => {
      const countdown = countdownTimer(e.event_date);
      const loc = [e.city, e.state, e.country].filter(Boolean).join(', ');
      return `
      <div class="event-card-tw">
        <div class="flex items-center gap-1.5 flex-wrap mb-3">
          <span class="px-2 py-0.5 rounded-full text-[10px] font-label font-bold ${gameBgClass(e.game)} text-background">${gameName(e.game)}</span>
          <span class="px-2 py-0.5 rounded text-[10px] font-label font-semibold bg-surface-bright text-on-surface-variant">${e.status.replace('_', ' ')}</span>
          ${countdown ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-label font-bold bg-primary/15">${countdown}</span>` : ''}
        </div>
        <h4 class="font-headline font-semibold text-base text-on-surface mb-2">
          ${e.registration_url ? `<a href="${esc(e.registration_url)}" target="_blank" class="hover:text-primary transition-colors">${esc(e.name)}</a>` : esc(e.name)}
        </h4>
        <div class="text-xs text-on-surface-variant space-y-1 mb-3 font-label">
          ${e.event_date ? `<div class="flex items-center gap-1.5"><span class="material-symbols-outlined text-sm">calendar_today</span><span class="text-on-surface font-semibold">${formatDate(e.event_date)}${e.end_date ? ' - ' + formatDate(e.end_date) : ''}</span></div>` : ''}
          ${loc ? `<div class="flex items-center gap-1.5"><span class="material-symbols-outlined text-sm">location_on</span>${loc}</div>` : ''}
          ${e.location ? `<div class="flex items-center gap-1.5"><span class="material-symbols-outlined text-sm">place</span>${esc(e.location)}</div>` : ''}
          ${e.event_type ? `<div>Type: ${e.event_type}</div>` : ''}
          ${e.entry_fee ? `<div>Entry: ${esc(e.entry_fee)}</div>` : ''}
          ${e.format ? `<div>Format: ${esc(e.format)}</div>` : ''}
          ${e.registration_deadline ? `<div>Reg deadline: ${formatDate(e.registration_deadline)}</div>` : ''}
          ${e.description ? `<div class="italic text-on-surface-variant/70 mt-1">${esc(e.description)}</div>` : ''}
        </div>
        <div class="flex flex-wrap gap-2">
          ${e.registration_url
            ? `<a href="${esc(e.registration_url)}" target="_blank" class="px-4 py-1.5 bg-riftbound text-background rounded-full text-xs font-label font-bold hover:bg-riftbound/90 transition-all inline-flex items-center gap-1">
                <span class="material-symbols-outlined text-sm">how_to_reg</span> Register
              </a>`
            : '<span class="text-xs text-on-surface-variant italic font-label">Registration link TBA</span>'}
          ${e.source_url ? `<a href="${esc(e.source_url)}" target="_blank" class="px-3 py-1.5 bg-surface-bright hover:bg-surface-bright/80 text-on-surface rounded-full text-xs font-label font-semibold transition-all">Source</a>` : ''}
        </div>
      </div>`;
    }).join('')
    : '<div class="col-span-full empty-state-tw"><span class="material-symbols-outlined text-4xl mb-2 block">event</span><p>No upcoming events found.</p></div>';
}

document.getElementById('eventStatusFilter').addEventListener('change', () => loadEvents());

// ─── Schedule Page ───────────────────────────────────────────────────
async function loadSchedule() {
  const [schedule, products, events] = await Promise.all([
    api(`/api/schedule${gameFilter ? '?game=' + gameFilter : ''}`),
    api(`/api/products?${gameFilter ? 'game=' + gameFilter : ''}`),
    api(`/api/events?${gameFilter ? 'game=' + gameFilter : ''}`),
  ]);

  const items = [];
  for (const s of schedule) {
    if (!isFuture(s.scheduled_date)) continue;
    items.push({ date: s.scheduled_date, title: s.title, type: s.schedule_type, game: s.game, url: s.url || s.source_url, desc: s.description });
  }
  for (const p of products) {
    if (p.release_date && isFuture(p.release_date)) {
      items.push({ date: p.release_date, title: p.name, type: 'release', game: p.game, url: p.preorder_url || p.source_url, desc: 'Product release', img: p.image_url });
    }
  }
  for (const e of events) {
    if (e.event_date && isFuture(e.event_date)) {
      items.push({ date: e.event_date, title: e.name, type: 'event', game: e.game, url: e.registration_url || e.source_url, desc: [e.city, e.state, e.country].filter(Boolean).join(', ') });
    }
  }

  const seen = new Set();
  const unique = items.filter(i => {
    const key = i.title + i.date;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  unique.sort((a, b) => a.date.localeCompare(b.date));

  const typeIcon = t => {
    switch (t) {
      case 'release': return 'inventory_2';
      case 'event': return 'emoji_events';
      case 'preorder': return 'shopping_cart';
      default: return 'calendar_month';
    }
  };

  document.getElementById('scheduleTimeline').innerHTML = unique.length
    ? unique.map(i => {
      const countdown = countdownTimer(i.date);
      return `
      <div class="relative mb-4 p-4 bg-surface-container-high border border-outline-variant/30 rounded-xl ml-2">
        <div class="timeline-dot"></div>
        <div class="flex items-center gap-2 mb-1 flex-wrap">
          <span class="material-symbols-outlined text-primary text-lg">${typeIcon(i.type)}</span>
          <span class="text-xs font-label font-semibold text-primary">${formatDate(i.date)}</span>
          <span class="px-2 py-0.5 rounded-full text-[10px] font-label font-bold ${gameBgClass(i.game)} text-background">${gameName(i.game)}</span>
          ${countdown ? `<span class="text-xs font-label">${countdown}</span>` : ''}
        </div>
        <div class="font-headline font-semibold text-sm text-on-surface">
          ${i.url ? `<a href="${esc(i.url)}" target="_blank" class="hover:text-primary transition-colors">${esc(i.title)}</a>` : esc(i.title)}
        </div>
        ${i.desc ? `<div class="text-xs text-on-surface-variant mt-0.5 font-label">${esc(i.desc)}</div>` : ''}
      </div>`;
    }).join('')
    : '<div class="empty-state-tw"><span class="material-symbols-outlined text-4xl mb-2 block">calendar_month</span><p>No scheduled items.</p></div>';
}

// ─── Sources Page ────────────────────────────────────────────────────
async function loadSources() {
  const [sources, log] = await Promise.all([api('/api/sources'), api('/api/scrape-log')]);

  document.getElementById('sourcesList').innerHTML = sources.map(s => `
    <div class="source-card-tw">
      <h4 class="font-headline font-semibold text-sm text-on-surface mb-1">${esc(s.name)}</h4>
      <div class="text-xs text-on-surface-variant space-y-0.5 font-label">
        <div>Platform: ${esc(s.platform)} | Game: ${gameName(s.game)} | ${esc(s.category)}</div>
        <div><a href="${esc(s.url)}" target="_blank" class="text-secondary hover:underline truncate block">${esc(s.url)}</a></div>
        <div>Last scraped: ${s.last_scraped ? formatDate(s.last_scraped) : 'Never'}</div>
      </div>
    </div>
  `).join('');

  document.getElementById('scrapeLog').innerHTML = log.length
    ? `<table class="w-full scrape-table">
        <thead><tr><th>Source</th><th>Status</th><th>Items</th><th>Time</th></tr></thead>
        <tbody>${log.map(l => `
          <tr>
            <td class="text-on-surface">${esc(l.source_name || 'Unknown')}</td>
            <td class="${l.status === 'success' ? 'text-riftbound' : 'text-error'} font-semibold">${l.status}</td>
            <td>${l.items_found}</td>
            <td>${formatDate(l.scraped_at)}</td>
          </tr>
        `).join('')}</tbody>
      </table>`
    : '<p class="text-on-surface-variant text-sm font-label">No scrape history yet.</p>';
}

// ─── Modals ──────────────────────────────────────────────────────────
function showModal(html) {
  document.getElementById('modalBody').innerHTML = html;
  const modal = document.getElementById('modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}
function closeModal() {
  const modal = document.getElementById('modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}
document.getElementById('modal').addEventListener('click', e => { if (e.target === e.currentTarget) closeModal(); });

function showAddProductModal() {
  showModal(`
    <h3 class="font-headline font-bold text-lg mb-4">Add Product</h3>
    <form onsubmit="submitProduct(event)">
      <div class="form-group-tw"><label>Game</label><select name="game" required><option value="onepiece">One Piece</option><option value="riftbound">Rift Bound</option></select></div>
      <div class="form-group-tw"><label>Product Name</label><input name="name" required></div>
      <div class="form-group-tw"><label>Type</label><select name="product_type"><option value="">--</option><option value="booster">Booster Pack</option><option value="starter_deck">Starter Deck</option><option value="collection">Collection</option><option value="premium">Premium</option><option value="promo">Promo</option></select></div>
      <div class="form-group-tw"><label>Release Date</label><input name="release_date" type="date"></div>
      <div class="form-group-tw"><label>Pre-Order Date</label><input name="preorder_date" type="date"></div>
      <div class="form-group-tw"><label>Pre-Order URL</label><input name="preorder_url" type="url" placeholder="https://..."></div>
      <div class="form-group-tw"><label>Image URL</label><input name="image_url" type="url" placeholder="https://..."></div>
      <div class="form-group-tw"><label>Description</label><textarea name="description"></textarea></div>
      <div class="form-group-tw"><label>Status</label><select name="status"><option value="upcoming">Upcoming</option><option value="preorder">Pre-Order</option><option value="released">Released</option></select></div>
      <button type="submit" class="w-full mt-2 px-4 py-2 bg-primary text-background rounded-full font-label font-bold hover:bg-primary/90 transition-all">Save Product</button>
    </form>
  `);
}

function showAddEventModal() {
  showModal(`
    <h3 class="font-headline font-bold text-lg mb-4">Add Event</h3>
    <form onsubmit="submitEvent(event)">
      <div class="form-group-tw"><label>Game</label><select name="game" required><option value="onepiece">One Piece</option><option value="riftbound">Rift Bound</option></select></div>
      <div class="form-group-tw"><label>Event Name</label><input name="name" required></div>
      <div class="form-group-tw"><label>Type</label><select name="event_type"><option value="">--</option><option value="regional">Regional</option><option value="championship">Championship</option><option value="locals">Locals</option><option value="online">Online</option></select></div>
      <div class="form-group-tw"><label>Date</label><input name="event_date" type="date"></div>
      <div class="form-group-tw"><label>Location</label><input name="location"></div>
      <div class="form-group-tw"><label>City</label><input name="city"></div>
      <div class="form-group-tw"><label>State</label><input name="state"></div>
      <div class="form-group-tw"><label>Registration URL</label><input name="registration_url" type="url" placeholder="https://..."></div>
      <div class="form-group-tw"><label>Status</label><select name="status"><option value="upcoming">Upcoming</option><option value="registration_open">Registration Open</option></select></div>
      <button type="submit" class="w-full mt-2 px-4 py-2 bg-primary text-background rounded-full font-label font-bold hover:bg-primary/90 transition-all">Save Event</button>
    </form>
  `);
}

function showAddSourceModal() {
  showModal(`
    <h3 class="font-headline font-bold text-lg mb-4">Add Source</h3>
    <form onsubmit="submitSource(event)">
      <div class="form-group-tw"><label>Name</label><input name="name" required></div>
      <div class="form-group-tw"><label>Platform</label><select name="platform" required><option value="twitter">Twitter/X</option><option value="website">Website</option></select></div>
      <div class="form-group-tw"><label>URL</label><input name="url" type="url" required></div>
      <div class="form-group-tw"><label>Game</label><select name="game" required><option value="all">All Games</option><option value="onepiece">One Piece</option><option value="riftbound">Rift Bound</option></select></div>
      <div class="form-group-tw"><label>Category</label><select name="category" required><option value="official">Official</option><option value="community">Community</option><option value="store">Store</option><option value="tournament">Tournament Org</option></select></div>
      <button type="submit" class="w-full mt-2 px-4 py-2 bg-primary text-background rounded-full font-label font-bold hover:bg-primary/90 transition-all">Save Source</button>
    </form>
  `);
}

async function submitProduct(e) {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target));
  await fetch(`${API}/api/products`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  closeModal();
  loadPage(currentPage);
}

async function submitEvent(e) {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target));
  await fetch(`${API}/api/events`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  closeModal();
  loadPage(currentPage);
}

async function submitSource(e) {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target));
  await fetch(`${API}/api/sources`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  closeModal();
  loadPage(currentPage);
}

// ─── Init ────────────────────────────────────────────────────────────
// Cache news on load for article view
api(`/api/news?limit=200`).then(data => { newsCache = data; }).catch(e => console.error('Cache fetch failed:', e));
loadNews().catch(e => console.error('loadNews failed:', e));
