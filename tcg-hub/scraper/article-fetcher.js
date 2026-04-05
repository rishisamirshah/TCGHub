// Fetches a URL and extracts the main article content as clean text
const cheerio = require('cheerio');

async function fetchArticle(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const html = await res.text();
  return extractArticle(html, url);
}

function extractArticle(html, baseUrl) {
  const $ = cheerio.load(html);

  // Remove noise
  $('script, style, nav, footer, header, .sidebar, .ad, .advertisement, .comment, .comments, .related, .share, .social, form, iframe, .cookie, .popup').remove();

  // Try to find the main article content in priority order
  const selectors = [
    'article .entry-content', 'article .post-content', 'article .article-body',
    '.entry-content', '.post-content', '.article-body', '.article-content',
    '.blog-content', '.blog-post-content', '.post-body',
    'article', 'main', '.content', '#content',
  ];

  let contentEl = null;
  for (const sel of selectors) {
    const el = $(sel).first();
    if (el.length && el.text().trim().length > 100) {
      contentEl = el;
      break;
    }
  }

  if (!contentEl) {
    // Fallback: find the largest text block
    let maxLen = 0;
    $('div, section').each((_, el) => {
      const text = $(el).text().trim();
      if (text.length > maxLen) {
        maxLen = text.length;
        contentEl = $(el);
      }
    });
  }

  if (!contentEl) return null;

  // Extract structured content
  const blocks = [];
  const images = [];

  contentEl.children().each((_, el) => {
    const tag = el.tagName?.toLowerCase();
    const $el = $(el);

    if (['h1', 'h2', 'h3', 'h4'].includes(tag)) {
      const text = $el.text().trim();
      if (text) blocks.push({ type: 'heading', text });
    } else if (tag === 'img' || $el.find('img').length) {
      const img = tag === 'img' ? $el : $el.find('img').first();
      let src = img.attr('src') || img.attr('data-src') || img.attr('data-lazy-src');
      if (src && !src.startsWith('data:')) {
        if (!src.startsWith('http')) src = new URL(src, baseUrl).href;
        images.push(src);
        blocks.push({ type: 'image', src, alt: img.attr('alt') || '' });
      }
    } else if (['p', 'div', 'span', 'li'].includes(tag)) {
      const text = $el.text().trim();
      if (text && text.length > 20) blocks.push({ type: 'text', text });
    } else if (tag === 'ul' || tag === 'ol') {
      const items = [];
      $el.find('li').each((_, li) => {
        const t = $(li).text().trim();
        if (t) items.push(t);
      });
      if (items.length) blocks.push({ type: 'list', items });
    } else if (tag === 'table') {
      const rows = [];
      $el.find('tr').each((_, tr) => {
        const cells = [];
        $(tr).find('td, th').each((_, td) => cells.push($(td).text().trim()));
        if (cells.length) rows.push(cells);
      });
      if (rows.length) blocks.push({ type: 'table', rows });
    }
  });

  // If we got very little structured content, fall back to plain text
  const textBlocks = blocks.filter(b => b.type === 'text' || b.type === 'heading');
  if (textBlocks.length < 2) {
    const plainText = contentEl.text().trim().replace(/\s+/g, ' ').slice(0, 3000);
    if (plainText.length > 100) {
      return {
        content: plainText,
        contentHtml: `<p>${plainText}</p>`,
        images,
        mainImage: images[0] || null,
      };
    }
    return null;
  }

  // Build clean HTML for display
  let contentHtml = '';
  let plainContent = '';
  for (const block of blocks) {
    switch (block.type) {
      case 'heading':
        contentHtml += `<h3>${escHtml(block.text)}</h3>`;
        plainContent += block.text + '\n\n';
        break;
      case 'text':
        contentHtml += `<p>${escHtml(block.text)}</p>`;
        plainContent += block.text + '\n\n';
        break;
      case 'image':
        contentHtml += `<img src="${escHtml(block.src)}" alt="${escHtml(block.alt)}" loading="lazy">`;
        break;
      case 'list':
        contentHtml += '<ul>' + block.items.map(i => `<li>${escHtml(i)}</li>`).join('') + '</ul>';
        plainContent += block.items.map(i => '- ' + i).join('\n') + '\n\n';
        break;
      case 'table':
        contentHtml += '<table>' + block.rows.map(r => '<tr>' + r.map(c => `<td>${escHtml(c)}</td>`).join('') + '</tr>').join('') + '</table>';
        break;
    }
  }

  return {
    content: plainContent.trim().slice(0, 5000),
    contentHtml: contentHtml.slice(0, 10000),
    images,
    mainImage: images[0] || null,
  };
}

function escHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

module.exports = { fetchArticle, extractArticle };
