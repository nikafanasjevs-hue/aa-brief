# AA: tennis, Ethereum and stocks, twice a day

A phone app (installable web app) with 3 tabs. Each one shows the **top 10 stories, ranked** from most to least important:

| Tab | What's in it |
|---|---|
| 🎾 **ATP Tour** | Men's tennis: big results and finals, Grand Slams and Masters, rankings, injuries and withdrawals, top players |
| 💎 **Ethereum** | Only ETH news, plus a **"Why it moved"** box: the price change and the stories behind it |
| 📈 **Stock Market** | Only the biggest market news: S&P 500 / Nasdaq moves, the Fed, giant companies like Nvidia, Apple, Microsoft, Tesla |

Prices at the top: ETH, S&P 500, Nasdaq and Nvidia. Tap a story to read it inside the app.

It updates **twice a day** (about 07:15 and 17:45 Riga time) and can send a phone notification each time.

## How it works

```
GitHub Actions (twice a day) → scripts/build-brief.mjs
   ├─ reads Google News searches + publisher RSS feeds (scripts/sources.mjs)
   ├─ keeps only trusted publishers (ATP, BBC, ESPN, Reuters, Bloomberg, CNBC, CoinDesk…)
   ├─ ranks the top 10 per tab (or lets Claude do it, if an ANTHROPIC_API_KEY secret is set)
   ├─ writes data/news.json (+ 14-day archive)
   └─ sends a phone notification via ntfy
GitHub Pages serves the app → install it on your phone's home screen
```

## Setup

1. *Settings → Pages* → Source: *Deploy from a branch* → `main` / `/ (root)`.
2. *Settings → Secrets and variables → Actions → Variables* → add `NTFY_TOPIC` (a hard-to-guess name).
   Install the **ntfy** app and subscribe to that topic.
3. *Actions → AA news update → Run workflow* to get the first update.

## Install on a phone

- **iPhone:** open the link in Safari → Share → *Add to Home Screen*
- **Android:** open the link in Chrome → ⋮ → *Install app*

## Making changes

- **Topics and sources:** `scripts/sources.mjs`
- **Update times:** the `cron` lines in `.github/workflows/daily-brief.yml` (UTC)
- **Look:** `styles.css`, `app.js`
