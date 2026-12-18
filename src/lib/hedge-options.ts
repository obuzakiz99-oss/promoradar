import type { Hedge, PoolProject } from "./pools";

export interface HedgeOption { key: string; label: string; coin: string; price: number; apr: number; days: number; venue: string; fundingApr: number; feesPct: number; maxUsd?: number }

/** Calculator presets from live pools whose stake coin can be shorted (server-side). */
// audit 18.12 (texts): /uk/hedge/ read "(APR 1032%)" — the rate is grouped the page's way ("1 032%", en "1,032%")
export function hedgeOptions(pools: PoolProject[], hedge: Record<string, Hedge>, prices: Record<string, number>, now: number, lang = "en"): HedgeOption[] {
  const out: HedgeOption[] = [];
  for (const p of pools) for (const x of p.pools) {
    const h = hedge[x.stake]; const price = prices[x.stake];
    if (!h?.perps.length || !price || x.apr === undefined) continue;
    const best = h.perps.reduce((m, y) => (y.fundingApr > m.fundingApr ? y : m), h.perps[0]);
    const slip = h.spotDepthUsd ? 0.3 + 2 * (1000 / h.spotDepthUsd) : 1.5;
    out.push({
      key: `${p.id}:${x.stake}`, label: `${p.name} · ${x.stake} → ${p.token} (APR ${Math.round(x.apr).toLocaleString(lang === "en" ? "en-US" : "uk-UA")}%)`, coin: x.stake, price, apr: x.apr,
      days: Math.max(1, Math.round((p.end - now) / 86400_000)), venue: best.ex, fundingApr: +best.fundingApr.toFixed(1),
      feesPct: +(2 * Math.min(slip, 25) + 0.3).toFixed(2), maxUsd: x.maxStake ? x.maxStake * price : undefined,
    });
  }
  // best net result first (pool APR + short funding over the pool's days, minus entry/exit costs) — the page opens on a
  // preset that makes money, not on a high-APR pool whose hedge loses (audit 14.11: the first view was −47 %)
  const net = (o: HedgeOption) => ((o.apr + o.fundingApr) * o.days) / 365 - o.feesPct;
  return out.sort((a, b) => net(b) - net(a));
}
