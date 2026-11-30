# CHANGES

## beta v1.5 — Paper trade (part 1 of 3)

- Merged HD Crypto V20-style paper trading into the **Paper trade** tab while keeping live Helius on-chain prices (no DexScreener polling for marks).
- **Risk regimes:** Spec (5% position, 15% stop), total-loss sizing, and scale-out with an editable ladder (default: sell 50% at +100%).
- **Sizing:** Risk per trade % of balance; manual **Buy amount** overrides when filled in.
- **Honest stop:** Evaluated on every live price tick; gaps through the stop fill at the traded price minus exit costs; slippage/gap logged on the closed trade.
- **Costs:** Per-venue swap fee estimates (PumpSwap tiers, Raydium, Orca, Meteora) or flat % per side; Solana network fee and ~0.00204 SOL token-account rent; optional **I reclaim rent**.
- **Exit reality:** Jupiter lite quote (cached ~60s) shown next to marked position value when a coin is loaded.
- **Portfolio safety:** Marked vs worst-case equity; kill switch at configurable loss % (default 10%) blocks new buys only; **Re-base to current equity**; optional auto-close timer (minutes).
- **Tables:** Open positions and closed trades on-device; Export CSV includes both.
- **Persistence:** `localStorage` key `mcc_paper` v2 (migrates old single-position format).
- **Tests:** `node --check test/pt-paper-extract.mjs`, `node test/pt-paper-extract.mjs`, `node scripts/check-beta-html.mjs "beta v1.5.html"`.
## beta v1.6
- Steps 8-9 (built in Cursor): Scanner tab and Session monitor added on top of beta v1.5 paper trading.
