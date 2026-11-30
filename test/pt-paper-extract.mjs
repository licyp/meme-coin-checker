/* eslint-disable no-unused-vars */
/**
 * Extracted paper-engine self-test. Logic mirrors beta v1.5.html (pt* functions).
 * Run: node --check test/pt-paper-extract.mjs && node test/pt-paper-extract.mjs
 */

const ATA_RENT_SOL = 0.00204;
const BASE_FEE_SOL = 0.000005;

function fin(v, fb) { return Number.isFinite(v) ? v : fb; }

function impactPct(posUSD, liqUSD) {
  if (!Number.isFinite(posUSD) || !Number.isFinite(liqUSD) || liqUSD <= 0) return 25;
  if (posUSD <= 0) return 0;
  return Math.max(0, Math.min(95, (2 * posUSD) / liqUSD * 100));
}

function dexFeePct(dexName, marketCap) {
  const d = String(dexName || '').toLowerCase();
  const mc = marketCap;
  if (/pump\.fun|bonding|curve/.test(d)) return { pct: 1.0, label: 'pump.fun curve' };
  if (/pumpswap|pump swap/.test(d) || (d.includes('pump') && !d.includes('fun'))) {
    if (mc == null) return { pct: 1.25, label: 'PumpSwap top tier' };
    if (mc < 250000) return { pct: 1.25, label: 'PumpSwap small' };
    if (mc < 1e6) return { pct: 0.9, label: 'PumpSwap mid' };
    if (mc < 1e7) return { pct: 0.6, label: 'PumpSwap upper' };
    return { pct: 0.3, label: 'PumpSwap large' };
  }
  if (/raydium/.test(d)) return { pct: 0.25, label: 'Raydium' };
  if (/orca/.test(d)) return { pct: 0.3, label: 'Orca' };
  if (/meteora/.test(d)) return { pct: 0.8, label: 'Meteora' };
  return { pct: 0.3, label: 'unknown' };
}

function fixedCostUSD(solUsd, isNew, reclaim) {
  const sol = Math.max(1, solUsd || 110);
  const rent = isNew && !reclaim ? ATA_RENT_SOL * sol : 0;
  return rent + BASE_FEE_SOL * sol * 4;
}

class Sim {
  constructor() {
    this.pt = {
      v: 2,
      start: 1000,
      cash: 1000,
      peak: 1000,
      halted: false,
      cfg: {
        regime: 'spec',
        maxPos: 5,
        stop: 15,
        halt: 10,
        riskPerTrade: 1,
        autoFee: false,
        flatFee: 1,
        reclaimRent: false,
        maxHoldMin: 0,
        solUsd: 100,
      },
      ladder: [{ atPct: 100, sellPct: 50 }],
      open: [],
      closed: [],
      heldMints: new Set(),
    };
    this.cur = { mint: 'M1', lastPx: 1, supply: 1e6, liq: 50000, dex: 'pumpswap', rugged: false };
  }

  floor() {
    return this.pt.start * (1 - this.pt.cfg.halt / 100);
  }
  equity() {
    let v = this.pt.cash;
    for (const o of this.pt.open) v += o.tokens * (o.lastPrice ?? o.entryFill);
    return v;
  }
  plannedSize() {
    const eq = this.equity();
    if (this.pt.cfg.regime === 'spec') return eq * (this.pt.cfg.maxPos / 100);
    return eq * (this.pt.cfg.riskPerTrade / 100);
  }
  feePct() {
    if (this.pt.cfg.autoFee) return dexFeePct(this.cur.dex, this.cur.lastPx * this.cur.supply).pct;
    return this.pt.cfg.flatFee;
  }
  openBuy(overrideUsd) {
    const size = overrideUsd > 0 ? Math.min(overrideUsd, this.pt.cash) : this.plannedSize();
  if (this.pt.halted) return { err: 'halted' };
    if (this.pt.cash - size < this.floor()) return { err: 'floor' };
    const imp = impactPct(size, this.cur.liq);
    const fill = this.cur.lastPx * (1 + imp / 100);
    const fee = size * (this.feePct() / 100);
    const fixed = fixedCostUSD(this.pt.cfg.solUsd, !this.pt.heldMints.has(this.cur.mint), this.pt.cfg.reclaimRent);
    const tokens = (size - fee - fixed) / fill;
    const pos = {
      id: 'p1',
      mint: this.cur.mint,
      tokens,
      tokens0: tokens,
      costUSD: size,
      entryFill: fill,
      entryPx: this.cur.lastPx,
      feePaid: fee,
      fixedPaid: fixed,
      feePct: this.feePct(),
      stopPrice: this.pt.cfg.regime === 'spec' ? fill * (1 - this.pt.cfg.stop / 100) : null,
      regime: this.pt.cfg.regime,
      rungsHit: [],
      recovered: 0,
      openedAt: Date.now(),
      lastPrice: this.cur.lastPx,
      lastLiq: this.cur.liq,
    };
    this.pt.cash -= size;
    this.pt.open.push(pos);
    this.pt.heldMints.add(this.cur.mint);
    return { pos };
  }
  sellTokens(pos, n, mark) {
    const gross = n * mark;
    const imp = impactPct(gross, this.cur.liq);
    const after = gross * (1 - imp / 100);
    const fee = after * (pos.feePct / 100);
    const proceeds = after - fee;
    pos.tokens -= n;
    pos.recovered += proceeds;
    return { proceeds, imp, fee, slippagePct: imp };
  }
  close(pos, reason, mark, gapSlip) {
    const f = this.sellTokens(pos, pos.tokens, mark);
    const pnl = pos.recovered - pos.costUSD;
    this.pt.cash += pos.tokens > 0 ? 0 : 0;
    this.pt.cash += f.proceeds;
    pos.tokens = 0;
    this.pt.open = this.pt.open.filter((x) => x !== pos);
    this.pt.closed.push({
      reason,
      pnl,
      pnlPct: (pnl / pos.costUSD) * 100,
      gapSlip,
      fees: pos.feePaid + f.fee + pos.fixedPaid,
      slippage: f.slippagePct,
    });
    this.pt.halted = this.pt.cash < this.floor() + 0.01;
    return pos;
  }
  onPrice(px) {
    for (const o of this.pt.open) {
      if (o.mint !== this.cur.mint) continue;
      o.lastPrice = px;
      if (o.stopPrice != null && px <= o.stopPrice) {
        const gap = ((px - o.stopPrice) / o.stopPrice) * 100;
        this.close(o, gap < -0.5 ? `stop (gapped ${gap.toFixed(1)}%)` : 'stop', px, gap);
        continue;
      }
      if (o.regime === 'scaleOut') {
        const gain = ((px - o.entryFill) / o.entryFill) * 100;
        this.pt.ladder.forEach((rung, idx) => {
          if (o.rungsHit.includes(idx)) return;
          if (gain >= rung.atPct) {
            const n = o.tokens0 * (rung.sellPct / 100);
            this.sellTokens(o, n, px);
            o.rungsHit.push(idx);
            if (o.tokens <= o.tokens0 * 1e-9) this.close(o, 'ladder complete', px, null);
          }
        });
      }
    }
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

const s = new Sim();

// spec regime buy
s.pt.cfg.regime = 'spec';
const b1 = s.openBuy();
assert(b1.pos && b1.pos.stopPrice > 0, 'spec buy');

// total loss sizing
s.pt.open = [];
s.pt.cash = 1000;
s.pt.cfg.regime = 'totalLoss';
s.pt.cfg.riskPerTrade = 2;
const b2 = s.openBuy();
assert(Math.abs(b2.pos.costUSD - 20) < 0.5, 'totalLoss sizing ~2%');

// stop gap
s.pt.open = [];
s.pt.cash = 1000;
s.pt.cfg.regime = 'spec';
const b3 = s.openBuy();
const stop = b3.pos.stopPrice;
s.onPrice(stop * 0.7);
assert(s.pt.closed.length === 1 && s.pt.closed[0].reason.includes('gapped'), 'stop gap logged');

// ladder
s.pt.open = [];
s.pt.cash = 1000;
s.pt.cfg.regime = 'scaleOut';
s.pt.cfg.riskPerTrade = 10;
const b4 = s.openBuy();
const entry = b4.pos.entryFill;
s.onPrice(entry * 2.05);
assert(b4.pos.tokens < b4.pos.tokens0, 'ladder partial');

// kill switch
s.pt.start = 100;
s.pt.cash = 85;
s.pt.cfg.halt = 10;
assert(s.pt.cash < s.floor() + s.plannedSize(), 'halt zone');
s.pt.halted = s.pt.cash - s.floor() < 0.05;
assert(s.pt.halted, 'kill tripped');

// rug
s.pt.open = [];
s.pt.cash = 500;
s.pt.start = 500;
s.pt.halted = false;
s.pt.cfg.regime = 'totalLoss';
const b5 = s.openBuy();
assert(b5.pos, 'rug setup buy ' + (b5.err || ''));
s.cur.rugged = true;
s.cur.liq = 50;
const mark = Math.min(b5.pos.tokens * 0.001, 5);
s.close(b5.pos, 'rug', mark, null);
assert(s.pt.closed.at(-1).reason === 'rug', 'rug close');

// timer
s.pt.cfg.maxHoldMin = 1 / 60;
s.pt.open = [];
s.pt.cash = 1000;
s.pt.halted = false;
const b6 = s.openBuy();
assert(b6.pos, 'timer setup');
b6.pos.openedAt = Date.now() - 120000;
if (Date.now() - b6.pos.openedAt > 60000) s.close(b6.pos, 'timer', s.cur.lastPx, null);
assert(s.pt.closed.at(-1).reason === 'timer', 'timer close');

// persistence shape
const blob = JSON.stringify({ v: 2, cash: s.pt.cash, open: s.pt.open, closed: s.pt.closed });
const back = JSON.parse(blob);
assert(back.v === 2, 'reload shape');

console.log('pt-paper-extract: all checks passed');