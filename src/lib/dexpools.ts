import { cached, getBigJson } from "./sources/util";
import { readStore, writeStore } from "./store";
import path from "node:path";

/** A DEX / DeFi yield pool (DefiLlama Yields open data). APYs in %. */
export interface DexPool {
  id: string;
  project: string;       // display name
  slug: string;
  logo?: string;
  url?: string;          // protocol app
  category: string;      // Dexs, Lending, Yield…
  chain: string;
  symbol: string;
  meta?: string;
  tvl: number;
  apy: number;
  apyBase?: number;
  apyReward?: number;
  apy30d?: number;
  stable: boolean;
  il: boolean;
}

export interface DexData { pools: DexPool[]; chains: string[]; categories: string[]; fetchedAt: number }

/** Raw DefiLlama data, shared with the promo "farming" source (cached 1 h in memory). */
export function llamaRaw() {
  return cached("llama-raw", 60 * 60_000, async () => {
    const [pools, protocols] = await Promise.all([
      getBigJson<{ data: any[] }>("https://yields.llama.fi/pools"),
      getBigJson<any[]>("https://api.llama.fi/protocols"),
    ]);
    return { pools: pools.data, protocols };
  });
}

const CATS = new Set(["Dexs", "Lending", "Yield", "Derivatives", "Liquid Staking", "CDP", "Yield Aggregator", "Liquidity manager", "Restaking", "Basis Trading", "RWA", "Farm"]);

/**
 * 18.12: DefiLlama's /pools started answering 404 and the whole site build stopped on /api/dex — so promos stopped
 * updating too. Now the last good copy (data branch, saved at most once a day to keep that branch small) stands in,
 * and with no copy the DEX board is simply empty for that build.
 */
const LAST = () => path.join(process.cwd(), "data", "dex-lastgood.json");
const EMPTY: DexData = { pools: [], chains: [], categories: [], fetchedAt: 0 };

export async function getDexPools(): Promise<DexData> {
  return cached("dex-pools", 30 * 60_000, async () => {
    try {
      const fresh = await readDexPools();
      const { data: old, ok } = readStore<DexData>(LAST(), EMPTY);
      if (Date.now() - old.fetchedAt > 24 * 3600_000) writeStore(LAST(), fresh, ok);
      return fresh;
    } catch (e) {
      console.warn(`[dex] DefiLlama failed (${e instanceof Error ? e.message : e}) — using the last good copy`);
      return readStore<DexData>(LAST(), EMPTY).data;
    }
  });
}

const MON3 = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
/** a pool's maturity date from DefiLlama's poolMeta has passed (end of that UTC day) */
export function matured(meta: string, now: number): boolean {
  const iso = meta.match(/\b(20\d\d)-(\d\d)-(\d\d)\b/);
  const pen = meta.match(/\b(\d{1,2})(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)(20\d\d)\b/i);
  const at = iso ? Date.UTC(+iso[1], +iso[2] - 1, +iso[3] + 1) : pen ? Date.UTC(+pen[3], MON3.indexOf(pen[2].toUpperCase()), +pen[1] + 1) : NaN;
  // (an ISO date only counts next to "mat / maturity / expiry"; Pendle's "PT-sUSDE-26DEC2026" date is always the maturity)
  return (!!pen || /\bmat|maturity|expir/i.test(meta)) && Number.isFinite(at) && at <= now;
}

async function readDexPools(): Promise<DexData> {
  {
    const { pools, protocols } = await llamaRaw();
    const proto = new Map<string, any>(protocols.map((p) => [p.slug, p]));
    const out: DexPool[] = [];
    for (const p of pools) {
      const pr = proto.get(p.project);
      if (!pr || !CATS.has(pr.category)) continue;
      // apy < 0.1% (idle collateral on lending markets) isn't a yield opportunity
      if (!(p.tvlUsd >= 500_000) || !(p.apy >= 0.1) || p.apy > 2000 || p.outlier) continue;
      // audit 18.12 (sections): Exactly "Fixed mat: 2026-12-17" (OP · USDC) stayed on /uk/dex/ a day after maturity — a fixed-rate /
      // Pendle market past its maturity ("Fixed mat: YYYY-MM-DD", "Maturity 26DEC2026") pays nothing new
      if (matured(String(p.poolMeta ?? ""), Date.now())) continue;
      out.push({
        id: p.pool, project: String(pr.name), slug: p.project, logo: pr.logo ? `${pr.logo}?w=48&h=48` : undefined, url: pr.url,
        category: pr.category === "Dexs" ? "DEX" : pr.category, chain: p.chain, symbol: p.symbol, meta: p.poolMeta || undefined,
        tvl: Math.round(p.tvlUsd), apy: +p.apy.toFixed(2), apyBase: p.apyBase ? +p.apyBase.toFixed(2) : undefined,
        apyReward: p.apyReward ? +p.apyReward.toFixed(2) : undefined, apy30d: p.apyMean30d ? +p.apyMean30d.toFixed(2) : undefined,
        stable: !!p.stablecoin, il: p.ilRisk === "yes" && pr.category !== "Lending",   // a lending deposit has no impermanent loss
      });
    }
    out.sort((a, b) => b.tvl - a.tvl);
    const top = out.slice(0, 1500);
    const count = (k: (x: DexPool) => string) => [...top.reduce((m, x) => m.set(k(x), (m.get(k(x)) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1]).map(([v]) => v);
    return { pools: top, chains: count((x) => x.chain), categories: count((x) => x.category), fetchedAt: Date.now() };
  }
}
