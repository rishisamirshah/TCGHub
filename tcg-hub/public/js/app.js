const API = '';
const TODAY = new Date().toISOString().split('T')[0];

// ─── State ───────────────────────────────────────────────────────────
let currentPage = 'dashboard';
let gameFilter = '';

// ─── Navigation ──────────────────────────────────────────────────────
document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    switchPage(link.dataset.page);
  });
});

function switchPage(page) {
  currentPage = page;
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(`page-${page}`).classList.add('active');
  document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
  document.querySelector(`[data-page="${page}"]`).classList.add('active');
  loadPage(page);
}

document.getElementById('gameFilter').addEventListener('change', e => {
  gameFilter = e.target.value;
  loadPage(currentPage);
});

document.getElementById('scrapeBtn').addEventListener('click', async () => {
  const btn = document.getElementById('scrapeBtn');
  btn.classList.add('spinning');
  btn.disabled = true;
  try {
    await fetch(`${API}/api/scrape`, { method: 'POST' });
    setTimeout(() => {
      btn.classList.remove('spinning');
      btn.disabled = false;
      loadPage(currentPage);
    }, 10000);
  } catch {
    btn.classList.remove('spinning');
    btn.disabled = false;
  }
});

// ─── Helpers ─────────────────────────────────────────────────────────
async function api(path) {
  const res = await fetch(`${API}${path}`);
  return res.json();
}

function gameName(g) {
  return { onepiece: 'One Piece', riftbound: 'Rift Bound', all: 'All' }[g] || g;
}

function formatDate(d) {
  if (!d) return '';
  try {
    const date = new Date(d + (d.length === 10 ? 'T00:00:00' : ''));
    if (isNaN(date)) return d;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch { return d; }
}

function daysUntil(d) {
  if (!d) return null;
  const diff = Math.ceil((new Date(d + 'T00:00:00') - new Date()) / 86400000);
  if (diff < 0) return null;
  if (diff === 0) return 'TODAY';
  if (diff === 1) return 'TOMORROW';
  return `${diff} days`;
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

function parseBuyUrls(json) {
  try {
    const urls = typeof json === 'string' ? JSON.parse(json) : json;
    if (!Array.isArray(urls)) return '';
    return urls.map(u =>
      `<a href="${esc(u.url)}" target="_blank" class="buy-link">${esc(u.store)}${u.price ? ' $' + u.price : ''}</a>`
    ).join('');
  } catch { return ''; }
}

function loadPage(page) {
  switch (page) {
    case 'dashboard': return loadDashboard();
    case 'products': return loadProducts();
    case 'events': return loadEvents();
    case 'schedule': return loadSchedule();
    case 'news': return loadNews();
    case 'sources': return loadSources();
  }
}

// ─── Dashboard ───────────────────────────────────────────────────────
async function loadDashboard() {
  const [stats, products, events, news] = await Promise.all([
    api('/api/dashboard'),
    api(`/api/products?${gameFilter ? 'game=' + gameFilter : ''}`),
    api(`/api/events?${gameFilter ? 'game=' + gameFilter : ''}`),
    api(`/api/news?limit=10${gameFilter ? '&game=' + gameFilter : ''}`),
  ]);

  // Filter to future only
  const futureProducts = products.filter(p => isFuture(p.release_date));
  const futureEvents = events.filter(e => isFuture(e.event_date));

  document.getElementById('lastUpdated').textContent =
    stats.lastScrape ? `Last scraped: ${formatDate(stats.lastScrape)}` : 'No scrapes yet';

  document.getElementById('statsGrid').innerHTML = `
    <div class="stat-card">
      <div class="stat-label">Upcoming Products</div>
      <div class="stat-value">${futureProducts.length}</div>
      <div class="stat-sub">releases coming</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Upcoming Events</div>
      <div class="stat-value">${futureEvents.length}</div>
      <div class="stat-sub">regionals & tournaments</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">News Items</div>
      <div class="stat-value">${stats.totalNews}</div>
      <div class="stat-sub">from ${stats.totalSources} sources</div>
    </div>
  `;

  document.getElementById('dashProducts').innerHTML = futureProducts.length
    ? futureProducts.slice(0, 5).map(productListItem).join('')
    : '<div class="empty-state"><p>No upcoming products.</p></div>';

  document.getElementById('dashEvents').innerHTML = futureEvents.length
    ? futureEvents.slice(0, 5).map(eventListItem).join('')
    : '<div class="empty-state"><p>No upcoming events.</p></div>';

  document.getElementById('dashNews').innerHTML = news.length
    ? news.slice(0, 8).map(newsListItem).join('')
    : '<div class="empty-state"><p>No news yet. Hit "Scrape Now" to pull the latest.</p></div>';
}

function productListItem(p) {
  const countdown = daysUntil(p.release_date);
  const mainLink = p.preorder_url || p.source_url || '#';
  return `<div class="list-item">
    ${p.image_url ? `<img class="list-item-img" src="${esc(p.image_url)}" alt="${esc(p.name)}" onerror="this.style.display='none'">` : ''}
    <div class="list-item-body">
      <div class="list-item-title">
        <span class="badge badge-${p.game}">${gameName(p.game)}</span>
        <a href="${esc(mainLink)}" target="_blank">${esc(p.name)}</a>
      </div>
      <div class="list-item-meta">
        ${p.release_date ? `<span>${formatDate(p.release_date)}</span>` : ''}
        ${countdown ? `<span class="countdown">${countdown}</span>` : ''}
        <span class="badge badge-${p.status}">${p.status}</span>
      </div>
      ${p.preorder_url ? `<div class="list-item-actions"><a href="${esc(p.preorder_url)}" target="_blank" class="action-btn preorder-btn">Pre-Order Now</a></div>` : ''}
    </div>
  </div>`;
}

function eventListItem(e) {
  const countdown = daysUntil(e.event_date);
  const loc = [e.city, e.state, e.country].filter(Boolean).join(', ');
  return `<div class="list-item">
    <div class="list-item-body">
      <div class="list-item-title">
        <span class="badge badge-${e.game}">${gameName(e.game)}</span>
        ${e.registration_url ? `<a href="${esc(e.registration_url)}" target="_blank">${esc(e.name)}</a>` : esc(e.name)}
      </div>
      <div class="list-item-meta">
        ${e.event_date ? `<span>${formatDate(e.event_date)}${e.end_date ? ' - ' + formatDate(e.end_date) : ''}</span>` : ''}
        ${loc ? `<span>${loc}</span>` : ''}
        ${countdown ? `<span class="countdown">${countdown}</span>` : ''}
      </div>
      ${e.registration_url ? `<div class="list-item-actions"><a href="${esc(e.registration_url)}" target="_blank" class="action-btn register-btn">Register</a></div>` : ''}
    </div>
  </div>`;
}

function newsListItem(n) {
  return `<div class="list-item">
    ${n.image_url ? `<img class="list-item-img" src="${esc(n.image_url)}" alt="" onerror="this.style.display='none'">` : ''}
    <div class="list-item-body">
      <div class="list-item-title">
        <span class="badge badge-${n.game}">${gameName(n.game)}</span>
        ${n.source_url ? `<a href="${esc(n.source_url)}" target="_blank">${esc(n.title)}</a>` : esc(n.title)}
      </div>
      <div class="list-item-meta">
        ${n.author ? `<span>${esc(n.author)}</span>` : ''}
        ${n.published_at ? `<span>${formatDate(n.published_at)}</span>` : ''}
      </div>
    </div>
  </div>`;
}

// ─── Products Page ───────────────────────────────────────────────────
async function loadProducts() {
  const status = document.getElementById('productStatusFilter').value;
  let products = await api(`/api/products?${gameFilter ? 'game=' + gameFilter + '&' : ''}${status ? 'status=' + status : ''}`);

  // Default: show only future products unless filter says otherwise
  if (!status) products = products.filter(p => isFuture(p.release_date));

  document.getElementById('productsGrid').innerHTML = products.length
    ? products.map(p => {
      const countdown = daysUntil(p.release_date);
      const mainLink = p.preorder_url || p.source_url || '#';
      const buyLinks = parseBuyUrls(p.buy_urls);

      return `
      <div class="product-card">
        <a href="${esc(mainLink)}" target="_blank" class="product-card-link">
          ${p.image_url
            ? `<img class="product-card-img" src="${esc(p.image_url)}" alt="${esc(p.name)}" onerror="this.parentElement.querySelector('.product-card-img-placeholder').style.display='flex';this.style.display='none'"><div class="product-card-img-placeholder" style="display:none"><span>${gameName(p.game)}</span></div>`
            : `<div class="product-card-img-placeholder"><span>${esc(p.name)}</span></div>`}
        </a>
        <div class="product-card-body">
          <div class="product-card-badges">
            <span class="badge badge-${p.game}">${gameName(p.game)}</span>
            <span class="badge badge-${p.status}">${p.status}</span>
            ${countdown ? `<span class="countdown-badge">${countdown}</span>` : ''}
          </div>
          <h4><a href="${esc(mainLink)}" target="_blank">${esc(p.name)}</a></h4>
          <div class="product-card-meta">
            ${p.release_date ? `<span>Release: <strong>${formatDate(p.release_date)}</strong></span>` : ''}
            ${p.preorder_date ? `<span>Pre-order opens: ${formatDate(p.preorder_date)}</span>` : ''}
            ${p.product_type ? `<span>Type: ${p.product_type.replace('_', ' ')}</span>` : ''}
          </div>
          ${p.description ? `<p class="product-card-desc">${esc(p.description)}</p>` : ''}
          <div class="product-card-actions">
            ${p.preorder_url ? `<a href="${esc(p.preorder_url)}" target="_blank" class="action-btn preorder-btn">Pre-Order</a>` : ''}
            ${buyLinks}
            ${p.source_url && !p.preorder_url ? `<a href="${esc(p.source_url)}" target="_blank" class="action-btn">Details</a>` : ''}
          </div>
        </div>
      </div>`;
    }).join('')
    : '<div class="empty-state"><p>No products found.</p></div>';
}

document.getElementById('productStatusFilter').addEventListener('change', () => loadProducts());

// ─── Events Page ─────────────────────────────────────────────────────
async function loadEvents() {
  const status = document.getElementById('eventStatusFilter').value;
  let events = await api(`/api/events?${gameFilter ? 'game=' + gameFilter + '&' : ''}${status ? 'status=' + status : ''}`);

  // Default: only future events
  if (!status) events = events.filter(e => isFuture(e.event_date));

  document.getElementById('eventsGrid').innerHTML = events.length
    ? events.map(e => {
      const countdown = daysUntil(e.event_date);
      const loc = [e.city, e.state, e.country].filter(Boolean).join(', ');
      return `
      <div class="event-card">
        <div class="event-card-header">
          <span class="badge badge-${e.game}">${gameName(e.game)}</span>
          <span class="badge badge-${e.status}">${e.status.replace('_', ' ')}</span>
          ${countdown ? `<span class="countdown-badge">${countdown}</span>` : ''}
        </div>
        <h4>${e.registration_url ? `<a href="${esc(e.registration_url)}" target="_blank">${esc(e.name)}</a>` : esc(e.name)}</h4>
        <div class="event-card-meta">
          ${e.event_date ? `<div><strong>${formatDate(e.event_date)}${e.end_date ? ' - ' + formatDate(e.end_date) : ''}</strong></div>` : ''}
          ${loc ? `<div>${loc}</div>` : ''}
          ${e.location ? `<div>${esc(e.location)}</div>` : ''}
          ${e.event_type ? `<div>Type: ${e.event_type}</div>` : ''}
          ${e.entry_fee ? `<div>Entry: ${esc(e.entry_fee)}</div>` : ''}
          ${e.format ? `<div>Format: ${esc(e.format)}</div>` : ''}
          ${e.registration_deadline ? `<div>Reg deadline: ${formatDate(e.registration_deadline)}</div>` : ''}
          ${e.description ? `<div class="event-desc">${esc(e.description)}</div>` : ''}
        </div>
        <div class="event-card-actions">
          ${e.registration_url ? `<a href="${esc(e.registration_url)}" target="_blank" class="action-btn register-btn">Register / Sign Up</a>` : '<span class="no-reg">Registration link TBA</span>'}
          ${e.source_url ? `<a href="${esc(e.source_url)}" target="_blank" class="action-btn">Source</a>` : ''}
        </div>
      </div>`;
    }).join('')
    : '<div class="empty-state"><p>No upcoming events found.</p></div>';
}

document.getElementById('eventStatusFilter').addEventListener('change', () => loadEvents());

// ─── Schedule Page ───────────────────────────────────────────────────
async function loadSchedule() {
  const schedule = await api(`/api/schedule${gameFilter ? '?game=' + gameFilter : ''}`);
  const products = await api(`/api/products?${gameFilter ? 'game=' + gameFilter : ''}`);
  const events = await api(`/api/events?${gameFilter ? 'game=' + gameFilter : ''}`);

  const items = [];
  for (const s of schedule) {
    if (!isFuture(s.scheduled_date)) continue;
    items.push({ date: s.scheduled_date, title: s.title, type: s.schedule_type, game: s.game, url: s.url || s.source_url, desc: s.description });
  }
  for (const p of products) {
    if (p.release_date && isFuture(p.release_date)) {
      items.push({ date: p.release_date, title: p.name, type: 'release', game: p.game, url: p.preorder_url || p.source_url, desc: `Product release`, img: p.image_url });
    }
  }
  for (const e of events) {
    if (e.event_date && isFuture(e.event_date)) {
      items.push({ date: e.event_date, title: e.name, type: 'event', game: e.game, url: e.registration_url || e.source_url, desc: [e.city, e.state, e.country].filter(Boolean).join(', ') });
    }
  }

  // Dedupe by title+date and sort
  const seen = new Set();
  const unique = items.filter(i => {
    const key = i.title + i.date;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  unique.sort((a, b) => a.date.localeCompare(b.date));

  document.getElementById('scheduleTimeline').innerHTML = unique.length
    ? unique.map(i => {
      const countdown = daysUntil(i.date);
      const typeIcon = i.type === 'release' ? '&#128230;' : i.type === 'event' ? '&#127942;' : i.type === 'preorder' ? '&#128179;' : '&#128197;';
      return `
      <div class="timeline-item timeline-${i.type}">
        <div class="timeline-date">
          <span>${typeIcon} ${formatDate(i.date)}</span>
          <span class="badge badge-${i.game}">${gameName(i.game)}</span>
          ${countdown ? `<span class="countdown-badge">${countdown}</span>` : ''}
        </div>
        <div class="timeline-title">${i.url ? `<a href="${esc(i.url)}" target="_blank">${esc(i.title)}</a>` : esc(i.title)}</div>
        ${i.desc ? `<div class="timeline-desc">${esc(i.desc)}</div>` : ''}
      </div>`;
    }).join('')
    : '<div class="empty-state"><p>No scheduled items.</p></div>';
}

// ─── News Page ───────────────────────────────────────────────────────
async function loadNews() {
  const news = await api(`/api/news?limit=100${gameFilter ? '&game=' + gameFilter : ''}`);

  document.getElementById('newsFeed').innerHTML = news.length
    ? news.map(n => `
      <div class="news-item">
        ${n.image_url ? `<img class="news-item-img" src="${esc(n.image_url)}" alt="" onerror="this.style.display='none'">` : ''}
        <div class="news-item-body">
          <div class="news-item-title">
            <span class="badge badge-${n.game}">${gameName(n.game)}</span>
            ${n.source_url ? `<a href="${esc(n.source_url)}" target="_blank">${esc(n.title)}</a>` : esc(n.title)}
          </div>
          <div class="news-item-content">${esc(n.content || '')}</div>
          <div class="news-item-meta">
            ${n.author ? `<span>${esc(n.author)}</span>` : ''}
            <span>${n.source_platform || ''}</span>
            ${n.published_at ? `<span>${formatDate(n.published_at)}</span>` : ''}
          </div>
        </div>
      </div>
    `).join('')
    : '<div class="empty-state"><p>No news yet. Hit "Scrape Now" to pull in the latest.</p></div>';
}

// ─── Sources Page ────────────────────────────────────────────────────
async function loadSources() {
  const [sources, log] = await Promise.all([api('/api/sources'), api('/api/scrape-log')]);

  document.getElementById('sourcesList').innerHTML = sources.map(s => `
    <div class="source-card">
      <h4>${esc(s.name)}</h4>
      <div class="source-card-meta">
        <span>Platform: ${s.platform} | Game: ${gameName(s.game)} | ${s.category}</span>
        <span><a href="${esc(s.url)}" target="_blank">${esc(s.url)}</a></span>
        <span>Last scraped: ${s.last_scraped ? formatDate(s.last_scraped) : 'Never'}</span>
      </div>
    </div>
  `).join('');

  document.getElementById('scrapeLog').innerHTML = log.length
    ? `<table>
        <thead><tr><th>Source</th><th>Status</th><th>Items</th><th>Time</th></tr></thead>
        <tbody>${log.map(l => `
          <tr>
            <td>${esc(l.source_name || 'Unknown')}</td>
            <td class="status-${l.status}">${l.status}</td>
            <td>${l.items_found}</td>
            <td>${formatDate(l.scraped_at)}</td>
          </tr>
        `).join('')}</tbody>
      </table>`
    : '<p style="color:var(--text-muted)">No scrape history yet.</p>';
}

// ─── Modals ──────────────────────────────────────────────────────────
function showModal(html) {
  document.getElementById('modalBody').innerHTML = html;
  document.getElementById('modal').classList.remove('hidden');
}
function closeModal() { document.getElementById('modal').classList.add('hidden'); }
document.getElementById('modal').addEventListener('click', e => { if (e.target === e.currentTarget) closeModal(); });

function showAddProductModal() {
  showModal(`
    <h3>Add Product</h3>
    <form onsubmit="submitProduct(event)">
      <div class="form-group"><label>Game</label><select name="game" required><option value="onepiece">One Piece</option><option value="riftbound">Rift Bound</option></select></div>
      <div class="form-group"><label>Product Name</label><input name="name" required></div>
      <div class="form-group"><label>Type</label><select name="product_type"><option value="">--</option><option value="booster">Booster Pack</option><option value="starter_deck">Starter Deck</option><option value="collection">Collection</option><option value="premium">Premium</option><option value="promo">Promo</option></select></div>
      <div class="form-group"><label>Release Date</label><input name="release_date" type="date"></div>
      <div class="form-group"><label>Pre-Order Date</label><input name="preorder_date" type="date"></div>
      <div class="form-group"><label>Pre-Order URL</label><input name="preorder_url" type="url" placeholder="https://..."></div>
      <div class="form-group"><label>Image URL</label><input name="image_url" type="url" placeholder="https://..."></div>
      <div class="form-group"><label>Description</label><textarea name="description"></textarea></div>
      <div class="form-group"><label>Status</label><select name="status"><option value="upcoming">Upcoming</option><option value="preorder">Pre-Order</option><option value="released">Released</option></select></div>
      <button type="submit" class="btn-submit">Save Product</button>
    </form>
  `);
}

function showAddEventModal() {
  showModal(`
    <h3>Add Event</h3>
    <form onsubmit="submitEvent(event)">
      <div class="form-group"><label>Game</label><select name="game" required><option value="onepiece">One Piece</option><option value="riftbound">Rift Bound</option></select></div>
      <div class="form-group"><label>Event Name</label><input name="name" required></div>
      <div class="form-group"><label>Type</label><select name="event_type"><option value="">--</option><option value="regional">Regional</option><option value="championship">Championship</option><option value="locals">Locals</option><option value="online">Online</option></select></div>
      <div class="form-group"><label>Date</label><input name="event_date" type="date"></div>
      <div class="form-group"><label>Location</label><input name="location"></div>
      <div class="form-group"><label>City</label><input name="city"></div>
      <div class="form-group"><label>State</label><input name="state"></div>
      <div class="form-group"><label>Registration URL</label><input name="registration_url" type="url" placeholder="https://..."></div>
      <div class="form-group"><label>Status</label><select name="status"><option value="upcoming">Upcoming</option><option value="registration_open">Registration Open</option></select></div>
      <button type="submit" class="btn-submit">Save Event</button>
    </form>
  `);
}

function showAddSourceModal() {
  showModal(`
    <h3>Add Source</h3>
    <form onsubmit="submitSource(event)">
      <div class="form-group"><label>Name</label><input name="name" required></div>
      <div class="form-group"><label>Platform</label><select name="platform" required><option value="twitter">Twitter/X</option><option value="website">Website</option></select></div>
      <div class="form-group"><label>URL</label><input name="url" type="url" required></div>
      <div class="form-group"><label>Game</label><select name="game" required><option value="all">All Games</option><option value="onepiece">One Piece</option><option value="riftbound">Rift Bound</option></select></div>
      <div class="form-group"><label>Category</label><select name="category" required><option value="official">Official</option><option value="community">Community</option><option value="store">Store</option><option value="tournament">Tournament Org</option></select></div>
      <button type="submit" class="btn-submit">Save Source</button>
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
loadDashboard();
