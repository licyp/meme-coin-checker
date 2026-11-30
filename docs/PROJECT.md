# Project definition — Meme Coin Checker

This document is the long-form project definition for GitHub and contributors. **Cursor agents should start with [AGENTS.md](../AGENTS.md)** at the repo root; that file is the operational brief.

## Vision

Help people **learn** how Solana meme coins move by showing the same kinds of numbers traders see on **FOMO**, while reading as much as possible **directly from chain** with a user-owned Helius key. The app is a research sandbox: charts, rug heuristics, safety APIs, optional forecasts, and paper trading — not a wallet and not trade execution.

## Audience

- Owner and family testing on **phone and desktop**
- Future agents improving **FOMO parity** without bloating the single file

## Product surface

1. **Load mint** — discover pools, go live on Helius WebSocket.
2. **Headline dashboard** — Fomo-style market cap, liquidity, volume windows, rug gauge.
3. **Chart** — market-cap candles, pan/zoom, locked momentum forecasts.
4. **Safety** — on-chain mint/freeze/holders plus external checks where wired.
5. **Paper trade** — local USDC simulation tied to live price.

## Design principles

- **One file** ships to GitHub Pages; no CI required for deploy.
- **User brings RPC** — free Helius tier is the design constraint (`RPS=8`, `SEED_MAX=600` txs).
- **Match FOMO first** on displayed cap, then price, liquidity, volume, counts, candles — in that priority order unless the user says otherwise.
- **Show both** when "trader cap" and "on-chain circulating" diverge (burned supply coins).

## Technical summary

See [AGENTS.md](../AGENTS.md) for:

- Pool types and price mode (`lasttrade`)
- Dual supply model (`supplyFomo` vs `supplyOnChain`)
- Volume exact vs DexScreener fallback
- Open parity gaps

## History (high level)

| Version | Notes |
|---------|--------|
| beta v1.3 | Single-file Pages launch |
| beta v1.5 | Fomo-style market cap (Dex FDV + 1B pump/bonk fallback), on-chain secondary line |

## Disclaimer

Meme coins are extremely risky. Rug meter and safety checks are **heuristic**. Nothing here is investment advice.