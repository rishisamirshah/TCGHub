const db = require('./database');

async function seed() {
  await db.ready();
  console.log('Seeding TCG Hub with real data...\n');

  // ─── Sources ────────────────────────────────────────────────────
  const sources = [
    // Twitter (need bearer token for API, otherwise manual)
    { name: 'One Piece TCG Official (EN)', platform: 'twitter', url: 'https://x.com/ONEPIECE_tcg_EN', game: 'onepiece', category: 'official' },
    { name: 'One Piece TCG Official (JP)', platform: 'twitter', url: 'https://x.com/ONEPIECE_tcg', game: 'onepiece', category: 'official' },
    { name: 'One Piece Merch News', platform: 'twitter', url: 'https://x.com/OPMerchandise', game: 'onepiece', category: 'community' },
    { name: 'One Piece TCG Deals & News', platform: 'twitter', url: 'https://x.com/onepiecetcgdeal', game: 'onepiece', category: 'community' },
    { name: 'Riftbound Official', platform: 'twitter', url: 'https://x.com/playriftbound', game: 'riftbound', category: 'official' },

    // Websites that ACTUALLY WORK for scraping
    { name: 'One Piece TCG Official Topics', platform: 'website', url: 'https://en.onepiece-cardgame.com/topics/', game: 'onepiece', category: 'official' },
    { name: 'OnePiece.gg News', platform: 'website', url: 'https://onepiece.gg/news/', game: 'onepiece', category: 'community' },
    { name: 'OnePiece.gg Spoilers & Card Reveals', platform: 'website', url: 'https://onepiece.gg/spoilers/', game: 'onepiece', category: 'community' },
    { name: 'Riftbound Official News', platform: 'website', url: 'https://riftbound.leagueoflegends.com/en-us/news/', game: 'riftbound', category: 'official' },
    { name: 'Riftbound Store Events (Locator)', platform: 'website', url: 'https://locator.riftbound.uvsgames.com/events', game: 'riftbound', category: 'tournament' },
    { name: 'Bandai TCG+ Events', platform: 'website', url: 'https://lp.bandai-tcg-plus.com/en/', game: 'onepiece', category: 'tournament' },
  ];

  for (const s of sources) db.upsertSource(s);
  console.log(`Sources: ${sources.length}`);

  // ─── One Piece Products (upcoming only, with images + buy links) ──
  const opProducts = [
    {
      game: 'onepiece', name: 'OP15 Adventure on KAMI\'s Island [OP15-EB04]',
      product_type: 'booster', release_date: '2026-04-03', status: 'upcoming',
      image_url: '/img/op15.jpg',
      description: 'Sky Island theme! Popular Leaders & Characters from Skypiea, Dressrosa, and East Blue. 24 packs per box, 6 cards per pack.',
      preorder_url: 'https://www.tcgplayer.com/product/682057/one-piece-card-game-adventure-on-kamis-island-adventure-on-kamis-island-booster-box',
      buy_urls: [
        { store: 'TCGPlayer', url: 'https://www.tcgplayer.com/product/682057/one-piece-card-game-adventure-on-kamis-island-adventure-on-kamis-island-booster-box', price: null },
        { store: 'Miniature Market', url: 'https://www.miniaturemarket.com/One-Piece-TCG-Adventure-on-Kami-s-Island-OP-15-EB04-Booster-Box-24-Preorder/BAN2835213-BOX', price: null },
        { store: 'Anime TCG', url: 'https://animetcg.net/products/one-piece-op15-adventure-on-kami-s-island', price: null },
      ],
      source_url: 'https://en.onepiece-cardgame.com/products/boosters/op15-eb04.php',
    },
    {
      game: 'onepiece', name: 'DP-10 Double Pack Set Vol.10',
      product_type: 'promo', release_date: '2026-04-03', status: 'upcoming',
      description: 'Double Pack Set releasing alongside OP15.',
      source_url: 'https://en.onepiece-cardgame.com/products/',
    },
    {
      game: 'onepiece', name: 'ST-30 Starter Deck EX Luffy & Ace',
      product_type: 'starter_deck', release_date: '2026-06-12', status: 'upcoming',
      image_url: '/img/st30.webp',
      description: 'Bond between brothers! 51 foil cards, Red & Green Midrange. JP: Apr 11 / US: Jun 12, 2026.',
      preorder_url: 'https://www.miniaturemarket.com/One-Piece-TCG-ST-30-Starter-Deck-Preorder/BAN2846609',
      buy_urls: [
        { store: 'Miniature Market', url: 'https://www.miniaturemarket.com/One-Piece-TCG-ST-30-Starter-Deck-Preorder/BAN2846609', price: null },
        { store: 'ToyWiz', url: 'https://toywiz.com/one-piece-trading-card-game-ace-luffy-starter-deck-st-30-english-51-cards/', price: null },
        { store: 'Spieda Games', url: 'https://spiedagames.com/products/one-piece-tcg-title-tba-starter-deck-st-30', price: null },
      ],
      source_url: 'https://asia-en.onepiece-cardgame.com/products/decks/st30.php',
    },
    {
      game: 'onepiece', name: 'OP16 The Time of Battle',
      product_type: 'booster', release_date: '2026-06-12', status: 'preorder',
      image_url: '/img/op16.jpg',
      description: 'Paramount War theme! Impel Down & Marineford characters. JP: May 30 / US: Jun 12, 2026. 24 packs per box.',
      preorder_url: 'https://www.miniaturemarket.com/One-Piece-TCG-OP-16-Booster-Box-24-Preorder/BAN2850164-BOX',
      buy_urls: [
        { store: 'Miniature Market', url: 'https://www.miniaturemarket.com/One-Piece-TCG-OP-16-Booster-Box-24-Preorder/BAN2850164-BOX', price: null },
        { store: 'Anime TCG', url: 'https://animetcg.net/products/one-piece-op16-booster-box', price: null },
        { store: 'Hobbiesville', url: 'https://hobbiesville.com/products/one-piece-cg-op-16-booster-box-pre-order', price: null },
        { store: 'Miraj Trading', url: 'https://www.mirajtrading.com/en-us/products/one-piece-op-16-booster-box-pre-order', price: null },
      ],
      source_url: 'https://en.onepiece-cardgame.com/products/op16.html',
    },
    {
      game: 'onepiece', name: 'ST31-ST36 6-Color Starter Decks',
      product_type: 'starter_deck', release_date: '2026-07-31', status: 'preorder',
      image_url: '/img/st31.png',
      description: '6 color Starter Decks with simple Leader effects. Ideal for newcomers. Each includes 1 pack of OP-16. JP: Jul 11 / US: Jul 31.',
      preorder_url: 'https://hobbiesville.com/products/one-piece-cg-st-31-starter-deck-pre-order',
      buy_urls: [
        { store: 'Hobbiesville', url: 'https://hobbiesville.com/products/one-piece-cg-st-31-starter-deck-pre-order', price: null },
        { store: 'Cool Stuff Inc', url: 'https://www.coolstuffinc.com/p/429310', price: null },
        { store: 'Miraj Trading', url: 'https://www.mirajtrading.com/en-us/products/one-piece-st31-starter-deck-pre-order', price: null },
      ],
      source_url: 'https://en.onepiece-cardgame.com/products/',
    },
    {
      game: 'onepiece', name: 'Premium Card Collection Best Selection Vol.6',
      product_type: 'premium', release_date: '2026-08-01', status: 'upcoming',
      description: 'Premium Bandai exclusive.',
      source_url: 'https://en.onepiece-cardgame.com/products/',
    },
    {
      game: 'onepiece', name: 'English 3rd Anniversary Set',
      product_type: 'premium', release_date: '2026-08-01', status: 'upcoming',
      description: 'Premium Bandai exclusive.',
      source_url: 'https://en.onepiece-cardgame.com/products/',
    },
    {
      game: 'onepiece', name: 'OP17 The World\'s Strongest Warriors',
      product_type: 'booster', release_date: '2026-08-28', status: 'preorder',
      description: '4th Anniversary Booster! Elbaf Arc theme. FIRST global simultaneous release! 24 packs per box.',
      preorder_url: 'https://www.miniaturemarket.com/One-Piece-TCG-Set-17-OP-17-Booster-Box-24-Preorder/BAN2863367-BOX',
      buy_urls: [
        { store: 'Miniature Market', url: 'https://www.miniaturemarket.com/One-Piece-TCG-Set-17-OP-17-Booster-Box-24-Preorder/BAN2863367-BOX', price: null },
        { store: 'Gamers Guild AZ', url: 'https://gamersguildaz.com/collections/one-piece-tcg-pre-orders', price: null },
        { store: 'TCG Viert', url: 'https://tcgviert.com/products/one-piece-tcg-op-17-display-en-preorder-28-08-2026-limit-1-person', price: null },
      ],
      source_url: 'https://x.com/ONEPIECE_tcg_EN/status/2033137193620000932',
    },
    {
      game: 'onepiece', name: 'EB05 Extra Booster',
      product_type: 'booster', release_date: '2026-10-01', status: 'upcoming',
      description: 'Details TBA.',
    },
    {
      game: 'onepiece', name: 'OP18',
      product_type: 'booster', release_date: '2026-11-01', status: 'upcoming',
      description: 'Details TBA.',
    },
  ];

  for (const p of opProducts) db.upsertProduct(p);
  console.log(`One Piece Products: ${opProducts.length}`);

  // ─── Riftbound Products ─────────────────────────────────────────
  const rbProducts = [
    {
      game: 'riftbound', name: 'Riftbound: Unleashed (Set 3)',
      product_type: 'booster', release_date: '2026-05-08', status: 'preorder',
      image_url: '/img/unleashed.jpg',
      description: 'Introduces XP progression, Hunt, and Ambush. Champions: Rengar, Vi, Poppy, LeBlanc. Pre-Rift: May 1-7. MSRP $120/box.',
      preorder_url: 'https://geekerygames.com/products/riftbound-unleashed-booster-box-preorder',
      preorder_date: '2026-05-01',
      buy_urls: [
        { store: 'Geekery Games', url: 'https://geekerygames.com/products/riftbound-unleashed-booster-box-preorder', price: null },
        { store: 'Lazarus Games', url: 'https://lazarus-games.com/products/riftbound-tcg-set-3-unleashed-the-unleashed-vault', price: null },
        { store: 'Miniature Market', url: 'https://www.miniaturemarket.com/Riftbound-League-of-Legends-TCG-Unleashed-Booster-Box-24-Preorder/UVSRB03BD01-BOX', price: null },
      ],
      source_url: 'https://riftbound.leagueoflegends.com/en-us/news/announcements/the-unleashed-overview/',
    },
    {
      game: 'riftbound', name: 'Riftbound: Vendetta (Set 4)',
      product_type: 'booster', release_date: '2026-07-31', status: 'preorder',
      image_url: '/img/vendetta.png',
      description: 'Features Akali, Mel & Ambessa. Pre-Rift: Jul 24-30. English + Chinese simultaneous release. Pre-orders due Jun 19.',
      preorder_url: 'https://hobbiesville.com/products/league-of-legends-riftbound-tcg-vendetta-booster-box-pre-order',
      preorder_date: '2026-07-24',
      buy_urls: [
        { store: 'Hobbiesville', url: 'https://hobbiesville.com/products/league-of-legends-riftbound-tcg-vendetta-booster-box-pre-order', price: null },
        { store: 'GameRoom Plaza', url: 'https://gameroomplaza.com/products/uvs-games-riftbound-tcg-league-of-legends-set-4-vendetta-art-sleeves-4-100ct-uvsrb04as04en', price: null },
      ],
      source_url: 'https://riftbound.gg/vendetta/',
    },
    {
      game: 'riftbound', name: 'Showdown Deck: Zed vs Shen',
      product_type: 'starter_deck', release_date: '2026-07-31', status: 'upcoming',
      description: 'Starter-friendly product with everything needed to play. Releases alongside Vendetta.',
      source_url: 'https://riftbound.leagueoflegends.com/en-us/news/announcements/2026-roadmap/',
    },
    {
      game: 'riftbound', name: 'Riftbound: Radiance (Set 5)',
      product_type: 'booster', release_date: '2026-10-23', status: 'upcoming',
      description: 'Features Ekko & Seraphine. Pre-Rift: Oct 16-22. Preview season starts Sep 21.',
      preorder_date: '2026-10-16',
      source_url: 'https://riftbound.gg/radiance/',
    },
    {
      game: 'riftbound', name: 'Showdown Deck: Evelynn vs Seraphine',
      product_type: 'starter_deck', release_date: '2026-10-23', status: 'upcoming',
      description: 'Second Showdown Deck. Releases alongside Radiance (Set 5).',
      source_url: 'https://riftbound.leagueoflegends.com/en-us/news/announcements/2026-roadmap/',
    },
  ];

  for (const p of rbProducts) db.upsertProduct(p);
  console.log(`Riftbound Products: ${rbProducts.length}`);

  // ─── Events (FUTURE ONLY — after April 4, 2026) ────────────────
  const opEvents = [
    { game: 'onepiece', name: 'Lille Regional', event_type: 'regional', event_date: '2026-04-11', end_date: '2026-04-12', city: 'Lille', country: 'France', registration_url: 'https://pecoccitania.fr/one-piece-lille-26', status: 'registration_open' },
    { game: 'onepiece', name: 'Warsaw Regional', event_type: 'regional', event_date: '2026-05-02', end_date: '2026-05-03', city: 'Warsaw', country: 'Poland', registration_url: 'https://weeztix.shop/q5ngws8q', status: 'registration_open', format: 'OP15' },
    { game: 'onepiece', name: 'Barcelona Regional', event_type: 'regional', event_date: '2026-05-09', end_date: '2026-05-10', city: 'Barcelona', country: 'Spain', registration_url: 'https://tcg.victoryroad.pro/one-piece-barcelona-regionals-2026/', status: 'registration_open', format: 'OP15' },
    { game: 'onepiece', name: 'Brisbane Regional', event_type: 'regional', event_date: '2026-05-09', end_date: '2026-05-10', city: 'Brisbane', country: 'Australia', registration_url: 'https://events.humanitix.com/one-piece-card-game-championship-2026-brisbane-regional-oceania', status: 'registration_open', format: 'OP15' },
    { game: 'onepiece', name: 'Toronto May Regional', event_type: 'regional', event_date: '2026-05-16', end_date: '2026-05-17', city: 'Toronto', country: 'Canada', registration_url: 'https://www.eventbrite.ca/e/401-games-one-piece-card-game-regional-championship-toronto-canada-tickets-1983387110238', status: 'registration_open', format: 'OP15' },
    { game: 'onepiece', name: 'Mérida Regional', event_type: 'regional', event_date: '2026-05-16', city: 'Mérida', country: 'Mexico', registration_url: 'https://sangsang.games/event/e4RsuRGLtlelwdPT3EGp', status: 'registration_open', format: 'OP15' },
    { game: 'onepiece', name: 'Orlando Regional', event_type: 'regional', event_date: '2026-05-23', end_date: '2026-05-24', city: 'Orlando', state: 'FL', country: 'USA', registration_url: 'https://www.tixr.com/e/175736', status: 'registration_open', format: 'OP15' },
    { game: 'onepiece', name: 'Venice Regional', event_type: 'regional', event_date: '2026-05-23', end_date: '2026-05-24', city: 'Venice', country: 'Italy', registration_url: 'https://www.onepiece-cardgame.it/tornei/236/May_One_Piece_Regional_2025_-_Venezia', status: 'registration_open', format: 'OP15' },
    { game: 'onepiece', name: 'Sydney Regional', event_type: 'regional', event_date: '2026-05-23', end_date: '2026-05-24', city: 'Sydney', country: 'Australia', registration_url: 'https://events.humanitix.com/one-piece-regional-championships-may-sydney', status: 'registration_open', format: 'OP15' },
    { game: 'onepiece', name: 'Lucca Regional', event_type: 'regional', event_date: '2026-06-06', end_date: '2026-06-07', city: 'Lucca', country: 'Italy', status: 'upcoming' },
    { game: 'onepiece', name: 'Santiago Regional', event_type: 'regional', event_date: '2026-06-06', end_date: '2026-06-07', city: 'Santiago', country: 'Chile', registration_url: 'https://playlatam.net/tournaments/EQauHL', status: 'upcoming' },
    { game: 'onepiece', name: 'Toronto June Regional', event_type: 'regional', event_date: '2026-06-13', end_date: '2026-06-14', city: 'Toronto', country: 'Canada', registration_url: 'https://www.eventbrite.com/e/401-games-one-piece-card-game-june-regional-championship-toronto-canada-tickets-1984343052487', status: 'upcoming' },
    { game: 'onepiece', name: 'Peoria Regional', event_type: 'regional', event_date: '2026-06-20', end_date: '2026-06-21', city: 'Peoria', state: 'IL', country: 'USA', registration_url: 'https://rk9.gg/tournament/hbxSTxgQeCepliXMMAvV', status: 'upcoming' },
    { game: 'onepiece', name: 'Mexico City Regional', event_type: 'regional', event_date: '2026-06-20', end_date: '2026-06-21', city: 'Mexico City', country: 'Mexico', registration_url: 'https://sangsang.games/login', status: 'upcoming' },
    { game: 'onepiece', name: 'Perth Regional', event_type: 'regional', event_date: '2026-06-06', city: 'Perth', country: 'Australia', registration_url: 'https://events.humanitix.com/one-piece-card-game-championship-2026-perth-regional-oceania', status: 'upcoming' },
    { game: 'onepiece', name: 'Toulouse Regional', event_type: 'regional', event_date: '2026-06-27', end_date: '2026-06-28', city: 'Toulouse', country: 'France', registration_url: 'https://pecoccitania.fr/', status: 'upcoming' },

    // Treasure Cups (future only)
    { game: 'onepiece', name: 'Lille Treasure Cup', event_type: 'tournament', event_date: '2026-04-12', city: 'Lille', country: 'France', registration_url: 'https://pecoccitania.fr/one-piece-lille-26', status: 'registration_open' },
    { game: 'onepiece', name: 'Orlando Treasure Cup (Day 1)', event_type: 'tournament', event_date: '2026-05-22', city: 'Orlando', state: 'FL', country: 'USA', registration_url: 'https://www.tixr.com/e/177543', status: 'registration_open', format: 'OP15' },
    { game: 'onepiece', name: 'Orlando Treasure Cup (Day 2)', event_type: 'tournament', event_date: '2026-05-23', city: 'Orlando', state: 'FL', country: 'USA', registration_url: 'https://www.tixr.com/e/177553', status: 'registration_open', format: 'OP15' },
  ];

  const rbEvents = [
    { game: 'riftbound', name: 'Regional Qualifier: Lille', event_type: 'regional', event_date: '2026-04-17', end_date: '2026-04-19', location: 'Lille Grand Palais', city: 'Lille', country: 'France', description: 'Tickets on sale Feb 18', status: 'registration_open' },
    { game: 'riftbound', name: 'Regional Qualifier: Atlanta', event_type: 'regional', event_date: '2026-04-24', end_date: '2026-04-26', location: 'Cobb Galleria Centre', city: 'Atlanta', state: 'GA', country: 'USA', registration_url: 'https://www.eventbrite.com/e/riftbound-regional-qualifier-atlanta-tickets-1983615219519', status: 'registration_open' },
    { game: 'riftbound', name: 'Regional Qualifier: Sydney', event_type: 'regional', event_date: '2026-05-15', end_date: '2026-05-17', location: 'Sydney Showground', city: 'Sydney', country: 'Australia', description: 'Tickets on sale Apr 1', status: 'upcoming' },
    { game: 'riftbound', name: 'Regional Qualifier: Vancouver', event_type: 'regional', event_date: '2026-05-29', end_date: '2026-05-31', location: 'Vancouver Convention Centre', city: 'Vancouver', country: 'Canada', description: 'Tickets on sale Apr 1', status: 'upcoming' },
    { game: 'riftbound', name: 'Regional Qualifier: Utrecht', event_type: 'regional', event_date: '2026-06-12', end_date: '2026-06-14', location: 'Jaarbeurs Utrecht', city: 'Utrecht', country: 'Netherlands', description: 'Tickets on sale Apr 15', status: 'upcoming' },
    { game: 'riftbound', name: 'Regional Qualifier: Hartford', event_type: 'regional', event_date: '2026-06-19', end_date: '2026-06-21', location: 'Connecticut Convention Center', city: 'Hartford', state: 'CT', country: 'USA', description: 'Tickets on sale Apr 22', status: 'upcoming' },
    { game: 'riftbound', name: 'Regional Qualifier: Barcelona', event_type: 'regional', event_date: '2026-08-21', end_date: '2026-08-23', location: 'Fira Barcelona', city: 'Barcelona', country: 'Spain', description: 'Tickets on sale Jul 8', status: 'upcoming' },
    { game: 'riftbound', name: 'Regional Qualifier: Singapore', event_type: 'regional', event_date: '2026-09-04', end_date: '2026-09-06', location: 'Singapore Expo', city: 'Singapore', country: 'Singapore', description: 'Tickets on sale Jul 8', status: 'upcoming' },
    { game: 'riftbound', name: 'Regional Qualifier: Los Angeles', event_type: 'regional', event_date: '2026-09-25', end_date: '2026-09-27', location: 'LA Convention Center', city: 'Los Angeles', state: 'CA', country: 'USA', description: 'Tickets on sale Jul 22', status: 'upcoming' },
  ];

  for (const e of [...opEvents, ...rbEvents]) db.upsertEvent(e);
  console.log(`Events: ${opEvents.length + rbEvents.length} (all future)`);

  // ─── Schedule ───────────────────────────────────────────────────
  const schedule = [
    { game: 'onepiece', title: 'OP15 Adventure on KAMI\'s Island Release', schedule_type: 'release', scheduled_date: '2026-04-03', url: 'https://en.onepiece-cardgame.com/products/boosters/op15-eb04.php' },
    { game: 'riftbound', title: 'Unleashed Preview Season Starts', schedule_type: 'announcement', scheduled_date: '2026-05-01' },
    { game: 'riftbound', title: 'Unleashed (Set 3) Release', schedule_type: 'release', scheduled_date: '2026-05-08' },
    { game: 'onepiece', title: 'OP16 The Time of Battle (JP)', schedule_type: 'release', scheduled_date: '2026-05-30' },
    { game: 'onepiece', title: 'ST-30 Luffy & Ace + OP16 (US)', schedule_type: 'release', scheduled_date: '2026-06-12' },
    { game: 'riftbound', title: 'Vendetta Preview Season Starts', schedule_type: 'announcement', scheduled_date: '2026-06-22' },
    { game: 'onepiece', title: '6-Color Starter Decks ST31-36 (US)', schedule_type: 'release', scheduled_date: '2026-07-31' },
    { game: 'riftbound', title: 'Vendetta (Set 4) + Zed vs Shen Release', schedule_type: 'release', scheduled_date: '2026-07-31' },
    { game: 'onepiece', title: 'OP17 World\'s Strongest Warriors (Global)', schedule_type: 'release', scheduled_date: '2026-08-28' },
    { game: 'riftbound', title: 'Radiance Preview Season Starts', schedule_type: 'announcement', scheduled_date: '2026-09-21' },
    { game: 'onepiece', title: 'EB05 Extra Booster', schedule_type: 'release', scheduled_date: '2026-10-01' },
    { game: 'riftbound', title: 'Radiance (Set 5) + Evelynn vs Seraphine Release', schedule_type: 'release', scheduled_date: '2026-10-23' },
    { game: 'onepiece', title: 'OP18', schedule_type: 'release', scheduled_date: '2026-11-01' },
  ];

  for (const s of schedule) db.upsertSchedule(s);
  console.log(`Schedule: ${schedule.length}`);

  // ─── Seed real news items ─────────────────────────────────────
  const newsItems = [
    { game: 'onepiece', title: 'Premium Card Collection - Live Action Edition vol.2 Baroque Works announced', source_platform: 'website', source_url: 'https://en.onepiece-cardgame.com/products/other/premium-card_collection_drama003.php', author: 'One Piece TCG Official', tags: ['product'], published_at: '2026-03-19T00:00:00Z' },
    { game: 'onepiece', title: 'Premium Card Collection - Live Action Edition vol.2 Straw Hat Crew announced', source_platform: 'website', source_url: 'https://en.onepiece-cardgame.com/products/other/premium-card_collection_drama002.php', author: 'One Piece TCG Official', tags: ['product'], published_at: '2026-03-19T00:00:00Z' },
    { game: 'onepiece', title: 'Banned/Restricted Card Addition Notice - March 2026', source_platform: 'website', source_url: 'https://en.onepiece-cardgame.com/topics/029.php', author: 'One Piece TCG Official', tags: ['update'], published_at: '2026-03-16T00:00:00Z' },
    { game: 'onepiece', title: 'Netflix Chopper DON!! Card - New Promo Revealed', source_platform: 'website', source_url: 'https://en.onepiece-cardgame.com/topics/028.php', author: 'One Piece TCG Official', tags: ['promo'], published_at: '2026-03-16T00:00:00Z' },
    { game: 'onepiece', title: 'FULL CARD LIST: OP15 Adventure on KAMI\'s Island [OP15-EB04]', source_platform: 'website', source_url: 'https://en.onepiece-cardgame.com/cardlist/?series=569115', author: 'One Piece TCG Official', tags: ['card_reveal'], published_at: '2026-03-13T00:00:00Z' },
    { game: 'onepiece', title: 'New Promotion Cards Added to Card List', source_platform: 'website', source_url: 'https://en.onepiece-cardgame.com/cardlist/?series=569901', author: 'One Piece TCG Official', tags: ['promo', 'card_reveal'], published_at: '2026-03-13T00:00:00Z' },
    { game: 'onepiece', title: 'Championship 26-27 Regionals Season 1 Side Events Announced', source_platform: 'website', source_url: 'https://en.onepiece-cardgame.com/events/2026/championship/regional-season1-side.php', author: 'One Piece TCG Official', tags: ['event'], published_at: '2026-03-13T00:00:00Z' },
    { game: 'onepiece', title: 'Treasure Cup May 2026 Details Updated', source_platform: 'website', source_url: 'https://en.onepiece-cardgame.com/events/2026/treasure-cup-may/', author: 'One Piece TCG Official', tags: ['event'], published_at: '2026-03-13T00:00:00Z' },
    { game: 'onepiece', title: 'OP17 The World\'s Strongest Warriors Revealed! First Global Simultaneous Release - Elbaf Arc Theme', source_platform: 'twitter', source_url: 'https://x.com/ONEPIECE_tcg_EN/status/2033137193620000932', author: '@ONEPIECE_tcg_EN', tags: ['product'], published_at: '2026-03-06T00:00:00Z' },
    { game: 'onepiece', title: '2026 Product Release Schedule Announced - OP15 through 6-Color Starter Decks', source_platform: 'twitter', source_url: 'https://x.com/OPMerchandise/status/2033196554279092478', author: '@OPMerchandise', tags: ['product', 'schedule'], published_at: '2026-03-06T00:00:00Z' },
    { game: 'riftbound', title: 'Riftbound 2026 Roadmap - Unleashed, Vendetta, Radiance + Organized Play Schedule', source_platform: 'website', source_url: 'https://riftbound.leagueoflegends.com/en-us/news/announcements/2026-roadmap/', author: 'Riftbound Official', tags: ['product', 'schedule'], published_at: '2026-02-04T00:00:00Z' },
    { game: 'riftbound', title: 'Regional Qualifier: Atlanta - April 24-26 at Cobb Galleria Centre', source_platform: 'website', source_url: 'https://www.eventbrite.com/e/riftbound-regional-qualifier-atlanta-tickets-1983615219519', author: 'Riftbound Official', tags: ['event'], published_at: '2026-02-25T00:00:00Z' },
    { game: 'riftbound', title: 'The Unleashed Overview - New Champions, Mechanics & Set Details', source_platform: 'website', source_url: 'https://riftbound.leagueoflegends.com/en-us/news/announcements/the-unleashed-overview/', author: 'Riftbound Official', tags: ['product', 'card_reveal'], published_at: '2026-03-16T00:00:00Z' },
  ];

  for (const n of newsItems) db.insertNews(n);
  console.log(`News: ${newsItems.length}`);

  // ─── Local Dallas events ────────────────────────────────────────
  const localEvents = [
    { game: 'onepiece', name: 'Common Ground Games - Weekly OP Locals', event_type: 'locals', event_date: '2026-04-09', location: 'Common Ground Games', city: 'Dallas', state: 'TX', country: 'USA', description: 'Wednesdays 7:15pm & Sundays 3pm', registration_url: 'https://www.boardgamesdallas.com/pages/one-piece-tcg', status: 'registration_open' },
    { game: 'onepiece', name: 'Play!TCG DFW Treasure Cup', event_type: 'tournament', event_date: '2026-04-12', location: 'DFW Area', city: 'Mesquite', state: 'TX', country: 'USA', registration_url: 'https://playinteractive.gg/opcg-treasure-cup-dfw', status: 'registration_open' },
  ];

  for (const e of localEvents) db.upsertEvent(e);
  console.log(`Local Events: ${localEvents.length}`);

  const stats = db.getDashboardStats();
  console.log(`\nDone! ${stats.totalProducts} products, ${stats.totalEvents} events, ${stats.totalNews} news, ${stats.totalSources} sources`);
}

seed().catch(console.error);
