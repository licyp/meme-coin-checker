# Meme Coin Checker

Solana meme-token lookup for learning: market cap, liquidity, safety checks, charts, and short forecasts. **Not financial advice.**

| | |
|---|---|
| **Live app** | https://licyp.github.io/meme-coin-checker/ |
| **GitHub** | https://github.com/licyp/meme-coin-checker |
| **Version** | beta v1.5 (single file: `index.html`; prior export: `beta v1.5.html`) |
| **Helius** | Free API key required ([how to get one](#get-a-helius-api-key)) |

**Agents & contributors:** [AGENTS.md](AGENTS.md) (shared project definition). Longer notes: [docs/PROJECT.md](docs/PROJECT.md), [docs/VISION.md](docs/VISION.md).

---

## Quick start

1. Open **https://licyp.github.io/meme-coin-checker/** on a phone or computer.
2. Paste a **Helius API key** in the **Helius** box (see below). The app saves it in **this browser only** (`localStorage`). It is never stored in this Git repo.
3. Paste a token **mint address** and tap **Load**.
4. Try **BONK** first: `DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263`

---

## Use on mobile

The hosted site is HTTPS, so it works like a normal web app on a phone.

1. Open **https://licyp.github.io/meme-coin-checker/** in Safari (iPhone) or Chrome (Android).
2. Enter the Helius key once; it stays on that device until site data is cleared.
3. **Add to Home Screen** so it is easy to reopen:
   - **iPhone (Safari):** Share -> **Add to Home Screen**
   - **Android (Chrome):** Menu -> **Add to Home screen** or **Install app**

No app store or build step. Updates appear after we push a new `index.html` to `main` (GitHub Pages usually updates within a couple of minutes).

---

## Get a Helius API key

Helius keys are created on **your** account at [helius.dev](https://www.helius.dev). Nobody can generate one for you outside that signup flow.

1. Go to [https://www.helius.dev](https://www.helius.dev) and **Sign up** (email or Google).
2. Create a project (for example `meme-coin-checker`).
3. Choose **Solana** and **Mainnet**.
4. Copy the **API key** from the dashboard.
5. Paste it into the **Helius** box in the app.

**Tips**

- Free tier is enough for trying coins and learning.
- Treat the key like a password: do not commit it to GitHub or post it in screenshots.
- If it leaks, **rotate** it in the Helius dashboard and paste the new key in the app.

If you already have a Helius dev key for another project, you can paste that same key here for family testing. Do not hard-code keys into `index.html`.

---

## Test mint addresses

Paste any of these into the search box (Solana **mainnet**):

| Token | Mint address | Good for |
|-------|----------------|----------|
| **BONK** | `DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263` | First test: lots of liquidity and data |
| **WIF** (dogwifhat) | `EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm` | Another large meme coin |
| **USDC** | `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v` | Stablecoin baseline (not a meme) |

For **small / pump.fun-style** tokens, pick a mint from [Dexscreener Solana](https://dexscreener.com/solana) (open a pair and copy the token contract). Those are better for edge cases than for a first demo.

Without a Helius key, chain reads fail with: *"Paste your Helius API key in the Helius box first."*

---

## What the app does (short)

- Pulls **price, liquidity, and volume** from the chain (Helius) where possible; also uses Dexscreener, RugCheck, and Jupiter for checks.
- Shows a **verdict / score**, **safety checklist**, **holders**, **entry rules**, and optional **forecasts** and **local AI** hints (stored on the device only).
- Footer reminder: meme coins are high risk; the rug meter is an **estimate**, not a guarantee.

Details and design goals: [docs/VISION.md](docs/VISION.md).

---

## For developers (this repo)

### Layout

```
index.html           # Entire app (HTML + CSS + JS), beta v1.5
beta v1.5.html       # Versioned export
AGENTS.md            # Project definition for Cursor agents (read first)
docs/PROJECT.md      # Extended project definition
docs/VISION.md       # Vision summary
.nojekyll            # Serves static HTML on GitHub Pages without Jekyll
```

### Run locally

Clone the repo, then open `index.html` in a browser. Same Helius key step as the live site.

### Deploy (GitHub Pages)

Hosting is **GitHub Pages** from the **`main`** branch, **root** (`/`). The live URL is:

**https://licyp.github.io/meme-coin-checker/**

To publish a new version:

1. Edit `index.html` (or replace it from a new export, for example `beta v1.4.html` renamed to `index.html`).
2. Commit and push to `main`.
3. Wait for Pages to rebuild (Settings -> Pages in the repo if you need to confirm source).

### History of this repo

- GitHub repo created for a learning project.
- `beta v1.3.html` shipped as `index.html` and pushed to GitHub.
- GitHub Pages enabled so the app opens on mobile via the link above.

---

## Disclaimer

Learning and research only. Meme coins can go to zero quickly. Nothing here is buy, sell, or hold advice. Use at your own risk.