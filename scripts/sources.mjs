// Where the news comes from. Edit this file to add or remove topics/sources.
//
// type "gnews": a Google News search (aggregates many publishers). Only items whose
//               publisher is on TRUSTED_DOMAINS are kept, unless trustedOnly is false.
//               These links can't be read inside the app, so they open the original.
// type "rss":   a publisher's own RSS feed. These articles can be read inside the app.
// mustMatch:    keep only items whose title/description matches this pattern.

const gnews = (q, { days = 1 } = {}) =>
  `https://news.google.com/rss/search?q=${encodeURIComponent(`${q} when:${days}d`)}&hl=en-US&gl=US&ceid=US:en`;

// Publishers we consider reliable. Matched against the end of the publisher's domain.
export const TRUSTED_DOMAINS = [
  // Global news & business
  "reuters.com", "bloomberg.com", "ft.com", "wsj.com", "apnews.com", "bbc.com", "bbc.co.uk",
  "cnbc.com", "economist.com", "nytimes.com", "theguardian.com", "barrons.com", "marketwatch.com",
  "forbes.com", "fortune.com", "axios.com", "investopedia.com", "finance.yahoo.com", "yahoo.com",
  "businessinsider.com", "morningstar.com", "fool.com", "theverge.com", "techcrunch.com",
  // Tennis
  "atptour.com", "espn.com", "tennis.com", "tennismajors.com", "skysports.com", "eurosport.com",
  "theathletic.com", "usopen.org", "wimbledon.com", "ausopen.com", "rolandgarros.com", "itftennis.com",
  "tennisworldusa.org", "ubitennis.net", "si.com", "telegraph.co.uk", "independent.co.uk",
  // Crypto
  "coindesk.com", "theblock.co", "decrypt.co", "blockworks.co", "cointelegraph.com", "dlnews.com",
];

// Publishers that count extra when ranking (big, well-sourced newsrooms).
export const TOP_TIER = ["reuters.com", "bloomberg.com", "ft.com", "wsj.com", "apnews.com", "cnbc.com",
  "atptour.com", "bbc.co.uk", "bbc.com", "espn.com", "coindesk.com", "theblock.co"];

const ATP_PLAYERS = "sinner|alcaraz|djokovic|zverev|medvedev|fritz|draper|de minaur|rune|ruud|shelton|musetti|tsitsipas|rublev|paul|tiafoe|mensik|fonseca|lehecka|berrettini|hurkacz|dimitrov|khachanov|auger-aliassime|humbert|cerundolo|machac|thompson|nakashima|kyrgios|nadal|federer|murray|wawrinka|monfils";

export const SECTIONS = [
  {
    id: "atp",
    title: "ATP Tour",
    short: "ATP",
    emoji: "🎾",
    focus: "Men's professional tennis (ATP Tour): results of big matches and finals, Grand Slams and Masters, " +
      "rankings and No. 1 race, injuries and withdrawals, top players, coaching changes, bans and big rule changes.",
    important: new RegExp(`grand slam|australian open|roland|french open|wimbledon|us open|masters|atp finals|davis cup|final|title|champion|wins|beats|stuns|upset|no\\. ?1|world number|ranking|injur|withdraw|retire|suspend|ban\\b|doping|record|${ATP_PLAYERS}`, "i"),
    // only men's tennis (the tennis feeds also carry women's tennis and other sports)
    relevant: new RegExp(`\\batp\\b|men's|davis cup|${ATP_PLAYERS}`, "i"),
    feeds: [
      { type: "gnews", url: gnews(`("ATP Tour" OR ATP) tennis`, { days: 2 }) },
      { type: "gnews", url: gnews(`tennis (Sinner OR Alcaraz OR Djokovic OR Zverev OR Fritz OR Draper OR Medvedev)`, { days: 2 }) },
      { type: "gnews", url: gnews(`("Australian Open" OR Wimbledon OR "US Open" OR "Roland Garros" OR "ATP Finals" OR "Davis Cup") men's`, { days: 2 }) },
      { type: "rss", url: "https://feeds.bbci.co.uk/sport/tennis/rss.xml", maxAgeDays: 3, mustMatch: new RegExp(`\\batp\\b|men's|davis cup|${ATP_PLAYERS}`, "i") },
      { type: "rss", url: "https://www.espn.com/espn/rss/tennis/news", maxAgeDays: 3, mustMatch: new RegExp(`\\batp\\b|men's|davis cup|${ATP_PLAYERS}`, "i") },
    ],
  },
  {
    id: "eth",
    title: "Ethereum",
    short: "Ethereum",
    emoji: "💎",
    focus: "Only Ethereum (ETH) news that moves the price, and why ETH went up or down today: ETF flows, " +
      "big investors buying or selling, upgrades, hacks, regulation, liquidations, staking.",
    important: /etf|inflow|outflow|liquidat|whale|blackrock|sec\b|hack|exploit|upgrade|fork|staking|price|rall|surge|soar|jump|fall|drop|plunge|slump|crash|record|all-time|support|resistance/i,
    relevant: /ether|\beth\b|vitalik|ethereum/i,
    // stories that may explain today's price move (shown in the "Why ETH moved" box)
    mover: /price|rall(y|ies)|surge|soar|jump|climb|plunge|slump|crash|slide|sell-?off|tumble|rebound|outperform|underperform|languish|etf (in|out)flows?|inflows?|outflows?|liquidat|whales?\b|falls?\b|drops?\b|rises?\b|gains?\b/i,
    feeds: [
      { type: "gnews", url: gnews(`(Ethereum OR ether OR ETH) price`, { days: 1 }) },
      { type: "gnews", url: gnews(`(Ethereum OR ether) (ETF OR whales OR upgrade OR SEC OR hack OR staking)`, { days: 1 }) },
      { type: "rss", url: "https://www.coindesk.com/arc/outboundfeeds/rss/", maxAgeDays: 1.5, mustMatch: /ether|\beth\b|ethereum/i },
      { type: "rss", url: "https://www.theblock.co/rss.xml", maxAgeDays: 1.5, mustMatch: /ether|\beth\b|ethereum/i },
      { type: "rss", url: "https://decrypt.co/feed", maxAgeDays: 1.5, mustMatch: /ether|\beth\b|ethereum/i },
    ],
  },
  {
    id: "stocks",
    title: "Stock Market",
    short: "Stocks",
    emoji: "📈",
    focus: "Only the biggest stock-market news: big moves in the S&P 500 / Nasdaq / Dow and why, the Fed and " +
      "interest rates, earnings and news from giant companies (Nvidia, Apple, Microsoft, Amazon, Alphabet, Meta, " +
      "Tesla, Broadcom), big deals, AI chips, and record highs or big sell-offs.",
    important: /nvidia|apple|microsoft|amazon|alphabet|google|meta\b|tesla|broadcom|s&p|nasdaq|dow\b|fed\b|federal reserve|powell|rate cut|rate hike|inflation|cpi|jobs report|earnings|record|all-time high|sell-?off|plunge|soar|surge|tumble|rally|billion|trillion|merger|acqui|ipo|tariff/i,
    relevant: /stock|shares|s&p|nasdaq|dow\b|wall street|market|nvidia|apple|microsoft|amazon|alphabet|google|meta\b|tesla|broadcom|fed\b|federal reserve|earnings|ipo|investor/i,
    feeds: [
      { type: "gnews", url: gnews(`("stock market" OR "Wall Street" OR "S&P 500" OR Nasdaq) stocks`, { days: 1 }) },
      { type: "gnews", url: gnews(`(Nvidia OR Apple OR Microsoft OR Tesla OR Amazon OR Alphabet OR Meta OR Broadcom) shares`, { days: 1 }) },
      { type: "gnews", url: gnews(`("Federal Reserve" OR Powell OR inflation OR "jobs report") stocks`, { days: 1 }), limit: 6 },
    ],
  },
];

// Prices shown at the top of the app (Yahoo Finance symbols)
export const TICKERS = [
  { key: "spx", sym: "^GSPC", name: "S&P 500" },
  { key: "ndx", sym: "^IXIC", name: "Nasdaq" },
  { key: "nvda", sym: "NVDA", name: "Nvidia" },
];
