# Meme Coin Checker — agent project definition

Read this file first on every new agent run. It is the shared project memory for humans and Cursor Cloud Agents.

## What this is

A **single-file** web app (`index.html`: plain HTML, CSS, JavaScript). No build step, no npm, no frameworks. Hosted on **GitHub Pages** from `main`.

| | |
|---|---|
| Live site | https://licyp.github.io/meme-coin-checker/ |
| Repository | https://github.com/licyp/meme-coin-checker |
| Current app version | **beta v1.5** (`index.html`; snapshot export: `beta v1.5.html`) |

**Purpose:** Solana meme-coin **analytics and paper trading** for learning. User pastes their own **Helius** API key (saved in `localStorage` only, never in the repo). The app streams live data and runs safety checks. **Not financial advice.**

**North star:** Displayed numbers should match **[FOMO](https://fomo.family)** (fomo.family) as closely as possible for the **same mint at the same moment**: market cap, price, liquidity, volume (5m / 1h / 24h), buy/sell counts, and chart candles. FOMO largely follows **DexScreener / GeckoTerminal**-style indexing; treat those as the reference when FOMO docs are vague.

Extended product notes: [docs/PROJECT.md](docs/PROJECT.md).

---

## Hard rules (do not break)

1. **No secrets in git** — Helius keys are user-entered in the browser only.
2. **No libraries / no bundler** — keep everything in one HTML file (or versioned copies like `beta v1.5.html`).
3. **Mobile-first** — UI and chart must stay usable on a phone.
4. **Lean changes** — do not rewrite working subsystems; smallest correct diff.
5. **Versioned edits** — for a material release: copy `index.html` to `beta vX.Y.html`, edit the new file, test, then promote to `index.html`.
6. **Honesty** — if exact FOMO parity is impossible (missing pools, indexer history, free-tier tx caps), say why.
7. **Git push** — confirm with the user if they have asked not to push; otherwise commit and push to a feature branch and open/update a PR (do not assume `main` should move without merge).

---

## How the app works (architecture)

### Tabs

- **Analytics** — headline stats, market-cap chart, locked price forecasts, beta v1.4 on-device AI, rug meter, safety checklist, holders, links.
- **Paper trade** — simulated USDC buys/sells using live price; log in `localStorage`.

### Data sources

| Source | Role |
|--------|------|
| **Helius** RPC + WebSocket (`processed` commitment) | Pool state, vaults, swap tx fetch, token supply, Pyth SOL/USD |
| **DexScreener** public API | Find pairs, **FDV supply** for Fomo-style cap, volume fallback until on-chain window is complete |
| **RugCheck / Jupiter / GoPlus** (as implemented in `index.html`) | Safety panels, not headline price |

### Pools decoded on-chain

pump.fun bonding curve, PumpSwap (post-graduation), Raydium (v4, CPMM, CLMM), Orca Whirlpool, Meteora DLMM and DAMM v2. Quote tokens: SOL, USDC, USDT. Unsupported pool types are listed as "not counted", not guessed.

### Live pipeline

1. **Discover** pools via largest token accounts + DexScreener pair list.
2. **Subscribe** on one WebSocket: pool accounts, vaults, `logsSubscribe` per pool, Pyth SOL price, slot heartbeat.
3. **Price** — per-pool mid from reserves/curve; CP pools use calibration factor `k` from recent swaps so live price tracks trade prints.
4. **Headline price** — `PRICE_MODE = 'lasttrade'`: USD price from the pool that last changed (FOMO-like trade pool).
5. **Volume / buys / sells** — parse each swap tx: quote-vault delta in USD; backfill up to 600 recent signatures per pool on free tier (`SEED_MAX`).
6. **Candles** — OHLC from price ticks; Y-axis uses **Fomo-style market cap**; only seconds with trade or price change get candles (quiet seconds skipped).

---

## How each headline number is calculated (beta v1.5)

### Price

Last traded pool's USD price (`lasttrade`), with SOL/USDC/USDT quote via Pyth or $1 stable.

### Market cap (Fomo-style — primary headline)

`lastPrice × supplyFomo`

| `supplyFomo` source | When |
|---------------------|------|
| DexScreener | `fdv / priceUsd` (or `marketCap / priceUsd`) on highest-liquidity pair for the mint |
| **1,000,000,000** | Mint address ends with `pump` or `bonk` and Dex has no pair |
| On-chain RPC supply | Fallback only |

**On-chain supply** (`supplyOnChain`, refreshed ~60s) is still used for **holder %, dev %, rug checks**. When it differs from Fomo-style supply, UI shows a smaller **On-chain** cap line.

**Why this exists:** FOMO/DexScreener FDV often behaves like **launch / total mint cap** (e.g. 1B on pump.fun), not post-burn RPC circulating supply. Example mint: `EmNzY6ATCsNqFNWFu1RikcARsece1HR8iEbvpQY8bonk` (Aleutian Quake).

Key functions: `resolveFomoSupply`, `mcSupply`, `pickDexPair`, `supplyOf`.

### Liquidity

**Main pool:** PumpSwap if graduated, else pool with largest quote-side USD reserves. USD liquidity from pool reserves at mid price (curve: real SOL only, not virtual tokens). Other pools noted in subtitle.

### Volume (5m / 1h / 24h) and buys / sells

Sum of tracked-pool swap USD in the window; **exact** when backfill covered the full window. Otherwise **approximate from DexScreener** across pairs (refreshed ~60s) with on-chain partial count in subtitle.

### Chart

Market-cap candles (`price × supplyFomo`), configurable interval (1s–1m). Volume bars from trade ticks.

---

## FOMO parity: done vs still open

**Largely aligned (v1.5)**

- Fomo-style market cap supply and chart axis
- Trade-based headline price with pool `k` calibration
- Main-pool liquidity definition
- On-chain volume when window is exact

**Known gaps (future work — discuss before large refactors)**

- Pick **same primary pair** as DexScreener when `lasttrade` picks a different pool
- Volume / buys-sells may miss **untracked** or unsupported pools FOMO indexes
- **Historical candles** before page load limited by Helius backfill cap
- **Mayhem 2B** and other non-1B launches need detection beyond `bonk`/`pump` suffix
- Candle bucketing may differ slightly from FOMO's backend

---

## Development workflow

```bash
# Syntax-check embedded JS
sed -n '/^<script>/,/^<\/script>/p' index.html | sed '1d;$d' > /tmp/mcc-check.js
node --check /tmp/mcc-check.js
```

Open `index.html` locally or use GitHub Pages after merge to `main`.

**Deploy:** Push `index.html` to `main`; Pages serves root within a few minutes (`.nojekyll` present).

**Branch naming (Cloud Agent):** `cursor/<descriptive-name>-f787`.

---

## Test mints

| Token | Mint | Use |
|-------|------|-----|
| BONK | `DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263` | Smoke test, deep liquidity |
| WIF | `EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm` | Large meme |
| USDC | `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v` | Stable baseline |
| Aleutian Quake (burned supply) | `EmNzY6ATCsNqFNWFu1RikcARsece1HR8iEbvpQY8bonk` | Fomo-style cap vs on-chain cap |

User must paste a **Helius mainnet** key in the app.

---

## Repo layout

```
index.html           # Production app (GitHub Pages)
beta v1.5.html       # Versioned export (keep when bumping)
AGENTS.md            # This file — agent shared memory
docs/PROJECT.md      # Extended definition and references
README.md            # User-facing quick start
.nojekyll            # Disable Jekyll on Pages
```

---

## References

- FOMO help: [Exploring tokens](https://help.fomo.family/en/articles/14436535-exploring-tokens-on-fomo) (token page cap = fully diluted style)
- FOMO blog: [Decoding token stats](https://fomo.family/blog/guide/decoding-token-stats)
- DexScreener: [FDV formula](https://docs.dexscreener.com/token-listing) — `FDV = (total supply - burned supply) × price`