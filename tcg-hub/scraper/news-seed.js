// Seeds actual recent news from researched sources
const db = require('../db/database');

async function seedNews() {
  await db.ready();

  // Clear old garbage news
  const { getDb, save } = require('../db/schema');
  getDb().run('DELETE FROM news');
  save();
  console.log('Cleared old news.\n');

  const news = [
    // === BREAKING / VERY RECENT (April 2026) ===
    {
      game: 'onepiece', title: 'OP15 Adventure on KAMI\'s Island Releases Today!',
      content: 'OP15-EB04 Adventure on KAMI\'s Island is now available. Sky Island theme featuring popular Leaders and Characters from Skypiea, Dressrosa, and East Blue.',
      source_platform: 'website', source_url: 'https://en.onepiece-cardgame.com/products/boosters/op15-eb04.php',
      author: 'One Piece TCG Official', tags: ['product', 'release'], published_at: '2026-04-03T00:00:00Z',
    },
    {
      game: 'onepiece', title: 'Ban List April 2026: Pudding BANNED, Six Cards Unbanned',
      content: 'Effective April 1, 2026 — Charlotte Pudding (OP06-047) is newly banned. Six cards unbanned: Jinbe, Kingdom Come, Ice Age, Great Eruption, Moby Dick, and Enies Lobby. Biggest ban list overhaul in over a year.',
      source_platform: 'website', source_url: 'https://ultimasupply.com/blogs/news/one-piece-tcg-ban-list-april-2026-pudding-banned-six-cards-unbanned',
      author: 'Ultima Supply', tags: ['update', 'banlist'], published_at: '2026-04-01T00:00:00Z',
    },
    {
      game: 'onepiece', title: 'First-Ever Block Rotation Now Active — Block 1 (OP01-OP04) Rotated Out',
      content: 'Starting April 1, 2026, One Piece Card Game introduces its first block rotation. Block 1 (OP01-OP04) is now Eternal only. Block 2 (OP05-OP08) is the oldest legal block. This keeps the meta fresh each year.',
      source_platform: 'website', source_url: 'https://deltiasgaming.com/one-piece-tcg-how-will-the-2026-rotation-affect-the-meta/',
      author: 'Deltia\'s Gaming', tags: ['update', 'meta'], published_at: '2026-04-01T00:00:00Z',
    },

    // === RECENT (Late March 2026) ===
    {
      game: 'onepiece', title: 'OP-16 The Time of Battle — New Card Reveals from Bandai Card Fest',
      content: 'New OP-16 English cards revealed at Bandai Card Fest: Doc Q, Tony Tony Chopper, Tsuru, Crocodile, Monkey D. Luffy, Thatch, Yamato, and Portgas D. Ace. Paramount War theme featuring Impel Down and Marineford.',
      image_url: 'https://onepiecetopdecks.com/wp-content/uploads/2026/03/op16-094.jpeg',
      source_platform: 'website', source_url: 'https://onepiecetopdecks.com/leaks-op-16-the-time-of-battle/',
      author: 'One Piece Top Decks', tags: ['card_reveal', 'spoiler'], published_at: '2026-03-21T00:00:00Z',
    },
    {
      game: 'onepiece', title: 'Premium Card Collection — Live Action Edition vol.2 Baroque Works Announced',
      content: 'New premium collection featuring the Baroque Works crew from the live action series.',
      source_platform: 'website', source_url: 'https://en.onepiece-cardgame.com/products/other/premium-card_collection_drama003.php',
      author: 'One Piece TCG Official', tags: ['product'], published_at: '2026-03-19T00:00:00Z',
    },
    {
      game: 'onepiece', title: 'Premium Card Collection — Live Action Edition vol.2 Straw Hat Crew Announced',
      content: 'New premium collection featuring the Straw Hat Crew from the live action series.',
      source_platform: 'website', source_url: 'https://en.onepiece-cardgame.com/products/other/premium-card_collection_drama002.php',
      author: 'One Piece TCG Official', tags: ['product'], published_at: '2026-03-19T00:00:00Z',
    },
    {
      game: 'onepiece', title: 'Netflix Chopper DON!! — New Promo Card Revealed',
      content: 'Special promotional DON!! card featuring Chopper from the Netflix One Piece live action series.',
      source_platform: 'website', source_url: 'https://en.onepiece-cardgame.com/topics/028.php',
      author: 'One Piece TCG Official', tags: ['promo', 'card_reveal'], published_at: '2026-03-16T00:00:00Z',
    },
    {
      game: 'onepiece', title: 'OP15 Adventure on KAMI\'s Island — Full Card List Published',
      content: 'Complete card list for OP15-EB04 is now available on the official site. Sky Island theme with popular Leaders and Characters from Skypiea.',
      source_platform: 'website', source_url: 'https://en.onepiece-cardgame.com/cardlist/?series=569115',
      author: 'One Piece TCG Official', tags: ['card_reveal'], published_at: '2026-03-13T00:00:00Z',
    },
    {
      game: 'onepiece', title: 'New Promotion Cards Added — Updated Promo Card List',
      content: 'New promotional cards added to the official card list. Check the official site for the latest promo cards.',
      source_platform: 'website', source_url: 'https://en.onepiece-cardgame.com/cardlist/?series=569901',
      author: 'One Piece TCG Official', tags: ['promo', 'card_reveal'], published_at: '2026-03-13T00:00:00Z',
    },
    {
      game: 'onepiece', title: 'Championship 26-27 Regionals Season 1 — Side Events Announced',
      content: 'Side events for the Championship 26-27 Regionals Season 1 have been announced. Check the official site for details.',
      source_platform: 'website', source_url: 'https://en.onepiece-cardgame.com/events/2026/championship/regional-season1-side.php',
      author: 'One Piece TCG Official', tags: ['event'], published_at: '2026-03-13T00:00:00Z',
    },
    {
      game: 'onepiece', title: 'Treasure Cup May 2026 Details Updated',
      content: 'Updated information for upcoming Treasure Cup events in May 2026.',
      source_platform: 'website', source_url: 'https://en.onepiece-cardgame.com/events/2026/treasure-cup-may/',
      author: 'One Piece TCG Official', tags: ['event'], published_at: '2026-03-13T00:00:00Z',
    },
    {
      game: 'onepiece', title: 'OP17 The World\'s Strongest Warriors — First Global Simultaneous Release!',
      content: '4th Anniversary Booster revealed! Elbaf Arc theme. This will be the FIRST set to begin global simultaneous release, unifying the game environment worldwide. August 2026.',
      source_platform: 'twitter', source_url: 'https://x.com/ONEPIECE_tcg_EN/status/2033137193620000932',
      author: '@ONEPIECE_tcg_EN', tags: ['product', 'announcement'], published_at: '2026-03-06T00:00:00Z',
    },
    {
      game: 'onepiece', title: 'OP-17 Leaks: The World\'s Strongest Warriors Cards',
      content: 'First leaked cards from OP-17 revealed. Set features the Elbaf Arc and introduces nostalgic Leaders as brand-new cards.',
      source_platform: 'website', source_url: 'https://onepiecetopdecks.com/leaks-op-17-the-worlds-strongest-warriors-aug-2026/',
      author: 'One Piece Top Decks', tags: ['card_reveal', 'spoiler'], published_at: '2026-03-05T00:00:00Z',
    },
    {
      game: 'onepiece', title: 'ST31-ST36: Six New Color Starter Decks Revealed',
      content: '6 new starter decks revealed for all colors. Simple Leader effects, ideal for newcomers. Each includes 1 pack of OP-16. JP: Jul 11 / US: Jul 31.',
      source_platform: 'website', source_url: 'https://onepiecetopdecks.com/leaks-st31-to-st36-6-new-starter-decks-to-be-released/',
      author: 'One Piece Top Decks', tags: ['product', 'card_reveal'], published_at: '2026-03-01T00:00:00Z',
    },

    // === RIFTBOUND NEWS ===
    {
      game: 'riftbound', title: 'Riftbound: Unleashed Set 3 — New Champions, Mechanics & Ultra-Rare Baron Nashor',
      content: 'Riot Games unveiled Unleashed (Set 3) with 220+ cards, 4 new champions (Master Yi, Diana, Vi, Pyke), and 3 new mechanics (Ambush, XP, Hunt). Features the first Ultimate Rarity card: Baron Nashor, appearing in less than 1% of packs.',
      image_url: 'https://static.invenglobal.com/upload/image/2026/03/16/i1773689572041217.png',
      source_platform: 'website', source_url: 'https://www.invenglobal.com/articles/20307/riftbound-league-of-legends-tcg-reveals-unleashed-set-with-new-champions-mechanics-and-ultra-rare-baron-nashor-card',
      author: 'Inven Global', tags: ['product', 'card_reveal'], published_at: '2026-03-16T00:00:00Z',
    },
    {
      game: 'riftbound', title: 'Riftbound Unleashed Launching in China April 10, English May 8',
      content: 'Set 3 Unleashed launches in China on April 10, 2026. English release follows on May 8. Pre-Rift events run May 1-7.',
      source_platform: 'website', source_url: 'https://www.tabletopgaming.co.uk/news/riftbound-unleashed-league-of-legends-tcg-set/',
      author: 'Tabletop Gaming', tags: ['product', 'release'], published_at: '2026-03-15T00:00:00Z',
    },
    {
      game: 'riftbound', title: 'Summoner Skirmish April Window Opens April 30',
      content: 'The second post-Spiritforged Summoner Skirmish event window opens April 30. Check your local game store for event details.',
      source_platform: 'website', source_url: 'https://riftbound.leagueoflegends.com/en-us/news/',
      author: 'Riftbound Official', tags: ['event'], published_at: '2026-03-20T00:00:00Z',
    },
    {
      game: 'riftbound', title: 'Regional Qualifier Atlanta — April 24-26 at Cobb Galleria Centre',
      content: 'Riftbound Regional Qualifier coming to Atlanta, GA. April 24-26 at Cobb Galleria Centre. Tickets available on Eventbrite.',
      source_platform: 'website', source_url: 'https://www.eventbrite.com/e/riftbound-regional-qualifier-atlanta-tickets-1983615219519',
      author: 'Riftbound Official', tags: ['event'], published_at: '2026-02-25T00:00:00Z',
    },
    {
      game: 'riftbound', title: 'Riftbound 2026 Roadmap — Unleashed, Vendetta, Radiance + Full OP Schedule',
      content: 'Full 2026 roadmap revealed: 4 sets (Spiritforged, Unleashed, Vendetta, Radiance), Showdown Decks, French language support, and 11 Regional Qualifiers across NA, EMEA, APAC.',
      source_platform: 'website', source_url: 'https://riftbound.leagueoflegends.com/en-us/news/announcements/2026-roadmap/',
      author: 'Riftbound Official', tags: ['product', 'schedule'], published_at: '2026-02-04T00:00:00Z',
    },
  ];

  for (const n of news) {
    db.insertNews(n);
  }

  console.log(`Seeded ${news.length} real, recent news items.`);
  console.log(`Total news: ${db.getNews().length}`);
}

seedNews().catch(console.error);
