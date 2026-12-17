"use client";
import { Spark } from "./Spark";
import { Term } from "./Term";
import { useNovice } from "./NoviceToggle";
import { LEVEL_CLS, LEVEL_TXT, plainProfit, poolLevel } from "@/lib/level";
import { Fragment, useEffect, useMemo, useState } from "react";
import type { Dict, Locale } from "@/lib/i18n";
import type { Hedge, Pool, PoolProject } from "@/lib/pools";
import type { Venue } from "@/lib/types";
import { VenueLogo } from "./VenueLogo";
import { Chevron, OfferRow, RowTag } from "./OfferRow";
import { LEFT, leftText, ROW_LIST, ROW_NUM } from "./rowtext";
import { withBase } from "@/lib/base";
import { lpSlug } from "@/lib/lpslug";
import { HedgeVenues } from "./HedgeVenues";
import { ProsCons } from "./ProsCons";
import { aprText, compactUsd, dec, duration, fmtLabel, money, parseAmount, AMOUNT_CHARS } from "@/lib/format";
import { hedgeCalc, poolPC, pcWords, type HedgeCalc } from "@/lib/proscons";

// audit 03.12: the "$100 → ≈ +$10 за місяць" hint ignored the time left (KOR pool ending in 1 day) and the minimum stake
// ("Мін. 5 тис." USDT yet "$100 → +$0,08 за місяць") — the hint now counts the days left and is hidden below the minimum
function hint100(r: Row, lang: Locale, now: number): string | null {
  const { p, pool } = r;
  if (pool.apr === undefined) return null;
  if (r.price && pool.minStake && 100 / r.price < pool.minStake) return null;
  const d = ((p.status === "live" ? p.end - now : p.end - p.start) / 86400_000);
  const earning = r.price && pool.maxStake ? Math.min(100, pool.maxStake * r.price) : 100;   // audit 04.12: per-user cap
  return plainProfit(pool.apr, lang, 100, d > 0 && d < 30 ? d : undefined, earning);
}
type Sort = "easy" | "profit" | "apr" | "hedged" | "end";
const BELOW: Record<Locale, (min: string) => string> = { uk: (m) => `Сума менша за мінімум (від ${m})`, en: (m) => `Below the minimum (from ${m})`, ru: (m) => `Сумма меньше минимума (от ${m})` };
const BELOW_SHORT: Record<Locale, string> = { uk: "Нижче мінімуму", en: "Below minimum", ru: "Ниже минимума" };
const HEDGE_LOSS: Record<Locale, string> = { uk: "хедж коштує більше, ніж дає пул", en: "the hedge costs more than the pool pays", ru: "хедж стоит больше, чем даёт пул" };
const HEDGE_VIA: Record<Locale, (c: string, ex: string) => string> = { uk: (c, ex) => `шорт ${c} на ${ex}`, en: (c, ex) => `short ${c} on ${ex}`, ru: (c, ex) => `шорт ${c} на ${ex}` };
const OPEN: Record<Locale, string> ={ uk: "Умови та як взяти участь", en: "Rules & how to join", ru: "Условия и как участвовать" };
const PRESETS = [100, 1000, 10000];

function tokenVenue(name: string, logo?: string): Pick<Venue, "name" | "logo" | "color" | "ink" | "monogram"> {
  let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 360;
  return { name, logo, color: `hsl(${h} 70% 62%)`, ink: "#0b0d10", monogram: name.slice(0, 3) };
}
// tiny amounts keep 2 significant digits ("0.000031 XAUT"), never round down to a bare "0"
const fmtNum = (n: number) => (n >= 1e6 ? `${+(n / 1e6).toFixed(2)}M` : n >= 1e3 ? `${+(n / 1e3).toFixed(1)}K` : n >= 0.01 || n <= 0 ? `${+n.toFixed(n < 1 ? 4 : 2)}` : n < 1e-6 ? "<0.000001" : (+n.toPrecision(2)).toFixed(Math.min(8, 1 - Math.floor(Math.log10(n)))));
// audit 27.11 (texts): the board printed "Мін. 0.000030 · Макс. 500K" on uk/ru — reader's decimal comma and тис./млн
// audit 28.11 (texts): the sparkline tooltip read "APR · 7d" on uk/ru
const SPARK_T: Record<Locale, string> = { uk: "APR · 7 дн.", en: "APR · 7d", ru: "APR · 7 дн." };
const fmtN = (lang: string, n: number) => dec(fmtLabel(fmtNum(n), lang), lang);
const UNIT: Record<Locale, { label: string; hint: string }> = {
  uk: { label: "Одиниця суми", hint: "Оберіть монету для стейку — і суму можна буде ввести в ній (наприклад, 0,05 BTC)." },
  en: { label: "Amount unit", hint: "Pick a stake coin on the right — then you can enter the amount in it (e.g. 0.05 BTC)." },
  ru: { label: "Единица суммы", hint: "Выберите монету для стейка справа — и сумму можно будет ввести в ней (например, 0,05 BTC)." },
};
const PICK: Record<Locale, { off: string; on: string; mine: string }> = {
  uk: { off: "Рахувати для цього пулу", on: "Обрано", mine: "обраний пул" },
  en: { off: "Calculate for this pool", on: "Selected", mine: "selected pool" },
  ru: { off: "Считать для этого пула", on: "Выбрано", mine: "выбранный пул" },
};
const TH: Record<Locale, { pool: string; time: string; more: string; rules: string; hedged: string }> = {
  uk: { pool: "Пул", time: "Строк", more: "Плюси й ризики", rules: "Умови", hedged: "з хеджем" },
  en: { pool: "Pool", time: "Time", more: "Pros & risks", rules: "Rules", hedged: "hedged" },
  ru: { pool: "Пул", time: "Срок", more: "Плюсы и риски", rules: "Условия", hedged: "с хеджем" },
};
const BEST: Record<Locale, string> = { uk: "Найкращий", en: "Best", ru: "Лучший" };
const chgText = (x: number) => (x >= 0 ? "text-ink-2" : "text-rose");   // audit 07.12 (wave 3, rule 2): no green — red only for a fall
// audit 26.11: "Your profit $0.04 · $0.00 /day" — a positive amount under a cent reads "< $0.01"
const fmtUsd0 = (n: number, lang: string) => (n >= 1000 ? compactUsd(n, lang) : n > 0 && n < 0.005 ? dec("< $0.01", lang) : dec(`$${n.toFixed(n < 10 ? 2 : 0)}`, lang));

interface Row {
  p: PoolProject; pool: Pool; price?: number; stakeCoins?: number; usd?: number; perDay?: number; profit?: number; capped: boolean; belowMin: boolean;
  chgStake?: number; chgReward?: number;   // 24h price change, %
  adjusted?: number;                       // profit if prices move again like the last 24h
  danger: boolean;                         // big drop / adjusted loss → loud warning
  hc: HedgeCalc;                           // delta-neutral version of this pool
}

// audit 27.11 (night): the hedge box printed "≈-17.7%", "+3.4%/рік" on uk/ru (dot, hyphen) next to "Bitget +3,4%", "Gate −1,9%"
const fmtPct = (x: number, lang: string) => `${dec(`${x >= 100 || x <= -100 ? Math.round(x) : x.toFixed(1)}`, lang).replace(/^-/, "−")}%`;

/** "Hedged APR" panel: where to short, funding, entry/exit cost and the size up to which it still makes sense. */
function HedgeBox({ r, L, lang }: { r: Row; L: Dict["lp"]; lang: Locale }) {
  const fmtUsd = (n: number) => fmtUsd0(n, lang);
  const hc = r.hc;
  if (!hc.needed) return <div className="rounded-xl bg-white/[0.03] px-3.5 py-3 text-sm font-normal text-ink-2">{L.hedgeNotNeeded}</div>;
  // audit 27.11 (texts): "no perpetual" was said three times on one card — the venue list and the cons already say it
  if (!hc.possible) return null;
  const good = (hc.hedgedApr ?? 0) > 0;
  return (
    <div className="rounded-xl border border-line bg-white/[0.03] px-3.5 py-3" title={L.hedgeNote}>
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-sm font-normal text-ink-3">{L.hedgeApr}</span>
        <span className={`text-lg font-bold tabular-nums ${good ? "text-ink" : "text-ink-3"}`}>≈{fmtPct(hc.hedgedApr ?? 0, lang)}</span>
      </div>
      <ul className="mt-1.5 space-y-0.5 text-sm text-ink-2">
        <li>• {L.shortOn.replace("{c}", r.pool.stake).replace("{ex}", hc.venue ?? "")}</li>
        <li>• {L.funding.replace("{x}", `${(hc.fundingApr ?? 0) > 0 ? "+" : ""}${fmtPct(hc.fundingApr ?? 0, lang)}`)}</li>
        <li>• {L.hedgeCost.replace("{x}", fmtPct(hc.costPct ?? 0, lang))}</li>
        {hc.sensibleUsd !== undefined && (hc.sensibleUsd >= 50
          ? <li className="font-bold text-ink">• {L.sensible.replace("{x}", fmtUsd(hc.sensibleUsd))}</li>
          : <li className="font-bold text-ink-3">• {L.notWorth}</li>)}
      </ul>
    </div>
  );
}

// audit 28.11 (texts): "XAUT +0.1%" on uk/ru — decimal comma
const fmtChg = (c: number, lang = "en") => dec(`${c > 0 ? "+" : ""}${Math.abs(c) >= 10 ? c.toFixed(0) : c.toFixed(1)}%`, lang);

/** Launchpool-type campaigns known only from an exchange's official announcement (OKX, HTX, Bybit…): no API numbers. */
export interface AnnPool { id: string; href: string; venue: Venue; title: string; date?: number; reward?: string; endsAt?: number }

export function LaunchpoolBoard({ projects: built, prices, changes = {}, hedge = {}, exchanges, t, lang, serverNow, sparks = {}, extra = [] }: {
  projects: PoolProject[]; prices: Record<string, number>; changes?: Record<string, number>; hedge?: Record<string, Hedge>;
  exchanges: Record<string, Venue>; t: Dict; lang: Locale; serverNow: number; sparks?: Record<string, number[]>; extra?: AnnPool[];
}) {
  const fmtUsd = (n: number) => fmtUsd0(n, lang);
  const L = t.lp;
  const [now, setNow] = useState(serverNow);
  const [text, setText] = useState("1000");
  const [coin, setCoinS] = useState("all");
  // the amount can be typed in dollars or in the chosen stake coin (0.05 BTC, 500 KOR); everything below works in dollars
  const [unit, setUnit] = useState<"usd" | "coin">("usd");
  const typed = Math.min(1e12, parseAmount(text) || 0);
  const coinPrice = coin !== "all" ? prices[coin] : undefined;
  const inCoin = unit === "coin" && !!coinPrice;
  const amount = Math.min(1e9, inCoin ? typed * coinPrice! : typed);
  const setAmount = (v: number) => { setUnit("usd"); setText(String(v)); };
  const setCoin = (c: string) => {
    // keep the same money when switching coins: re-express a coin amount in the new coin (or in dollars)
    if (inCoin) {
      const p = c !== "all" ? prices[c] : undefined;
      if (p) setText(String(+(amount / p).toPrecision(6))); else { setUnit("usd"); setText(String(Math.round(amount))); }
    }
    setCoinS(c);
  };
  const toggleUnit = (u: "usd" | "coin") => {
    if (u === unit || !coinPrice) return;
    setText(String(u === "coin" ? +(amount / coinPrice).toPrecision(6) : Math.round(amount)));
    setUnit(u);
  };
  const [sort, setSort] = useState<Sort>("easy");   // owner 27.11 (beginners): simple pools first by default
  const novice = useNovice();
  useEffect(() => { setNow(Date.now()); const i = setInterval(() => setNow(Date.now()), 30_000); return () => clearInterval(i); }, []);
  // audit 05.12: the status was fixed at build time — Gate KOR (ended 04.12 14:00) kept "Триває · До кінця 0хв" and a
  // "$100 → … за місяць" hint; re-check start/end against the reader's clock, drop ended pools, let upcoming ones go live
  const projects = useMemo(() => built
    .map((p) => (p.status === "ended" || now > p.end ? { ...p, status: "ended" as const } : now >= p.start && p.status === "upcoming" ? { ...p, status: "live" as const } : p))
    .filter((p) => p.status !== "ended"), [built, now]);

  const coins = useMemo(() => [...new Set(projects.flatMap((p) => p.pools.map((x) => x.stake)))].sort(), [projects]);

  const [picked, setPicked] = useState<string | null>(null);
  const [openRow, setOpenRow] = useState<string | null>(null);
  const rowsRaw = useMemo(() => {
    const out: Row[] = [];
    for (const p of projects) for (const pool of p.pools) {
      if (coin !== "all" && pool.stake !== coin) continue;
      if (novice && poolLevel(pool.stake, p.token) === "hard" && `${p.exchange}:${p.id}:${pool.stake}` !== picked) continue;   // beginners: no new-token / small-cap stakes (except the pool opened from a link)
      const price = prices[pool.stake];
      const chgStake = changes[pool.stake], chgReward = changes[p.token];
      const maxUsd = pool.maxStake && price ? pool.maxStake * price : undefined;
      const row: Row = {
        p, pool, price, capped: false, belowMin: false, chgStake, chgReward, danger: false,
        hc: hedgeCalc(pool, p, hedge, Math.min(amount, maxUsd ?? Infinity), now, maxUsd),
      };
      if (price && pool.apr !== undefined) {
        let coins = amount / price;
        if (pool.maxStake && coins > pool.maxStake) { coins = pool.maxStake; row.capped = true; }
        row.belowMin = !!pool.minStake && coins < pool.minStake;
        const days = Math.max(0, ((p.status === "live" ? p.end - now : p.end - p.start) / 86400_000));
        row.stakeCoins = coins; row.usd = coins * price;
        // audit 17.12 (sections): the pool is shared pro rata, so your own stake dilutes it — KuCoin GEN→GEN (1,32 млн GEN for all,
        // 2,58 млн staked) showed "$1 000 000 → +$489 тис. ≈ 16 млн GEN", twelve times the whole pool; the rate is scaled by
        // staked ÷ (staked + yours), which also keeps the profit under your share of the pool
        const dilute = pool.staked && pool.staked > 0 ? pool.staked / (pool.staked + coins) : 1;
        row.perDay = row.belowMin ? 0 : (row.usd * pool.apr * dilute) / 100 / 365;
        row.profit = row.perDay * days;
        // stress test: rewards are paid in the new token and the stake keeps its own price risk —
        // what's left if both move once more like they did in the last 24h?
        if (!row.belowMin && (chgReward !== undefined || chgStake !== undefined)) {
          row.adjusted = row.profit * (1 + (chgReward ?? 0) / 100) + row.usd * ((chgStake ?? 0) / 100);
        }
      }
      // audit 11.12 (sections): every XAUT / ETH pool was "danger" after a −3 % day (8,32 % Gate XAUT lost the «Найкращий» badge
      // to a 0,28 % USDT pool) — holding a coin you already own carries its price risk staked or not; the stake's own move
      // counts only when the stake IS the new token (INFI→INFI), a crash (≤ −20 %) still flags any pool
      const ownStake = row.adjusted !== undefined && row.profit !== undefined && pool.stake.toUpperCase() !== p.token.toUpperCase()
        ? row.profit * (1 + (chgReward ?? 0) / 100) : row.adjusted;
      row.danger = (chgStake ?? 0) <= -20 || (chgReward ?? 0) <= -30 || (ownStake !== undefined && row.profit !== undefined && ownStake < 0 && row.profit > 0);
      out.push(row);
    }
    return out;
  }, [projects, prices, changes, hedge, amount, coin, now, novice, picked]);

  // The order must not jump while the amount is being typed (profit depends on the amount through pool caps):
  // it is recomputed ~1 s after typing stops, and a pool the visitor picked stays on top.
  const rowKey = (r: Row) => `${r.p.exchange}:${r.p.id}:${r.pool.stake}`;
  const [orderAmount, setOrderAmount] = useState(amount);
  useEffect(() => { const id = setTimeout(() => setOrderAmount(amount), 900); return () => clearTimeout(id); }, [amount]);
  // owner 12.12: the home teaser showed "USDT 40,5%" but its link opened the board with that pool 9th of 10 (beginner sort,
  // no rSPCX price) — the teaser now links ?pool=<exchange:id:stake>; that pool goes on top and opens
  useEffect(() => {
    const k = new URLSearchParams(window.location.search).get("pool");
    if (!k) return;
    setPicked(k); setOpenRow(k);
    requestAnimationFrame(() => document.querySelector('[data-tour="launchpools-sort"]')?.scrollIntoView({ block: "start" }));
  }, []);
  const rank = useMemo(() => {
    const out = [...rowsRaw];
    if (sort === "profit") out.sort((a, b) => (b.profit ?? -1) - (a.profit ?? -1) || (b.pool.apr ?? -1) - (a.pool.apr ?? -1));   // audit 27.11 (evening): no prices → rSPY 20% above rNVDA 44%
    const lv = (r: Row) => ({ easy: 0, medium: 1, hard: 2 } as const)[poolLevel(r.pool.stake, r.p.token)] + (r.danger ? 3 : 0);
    if (sort === "easy") out.sort((a, b) => lv(a) - lv(b) || (b.profit ?? -1) - (a.profit ?? -1) || (b.pool.apr ?? -1) - (a.pool.apr ?? -1));
    if (sort === "apr") out.sort((a, b) => (b.pool.apr ?? -1) - (a.pool.apr ?? -1));
    // "hedged": real dollar yield — stable stakes use plain APR, volatile ones their hedged APR (or −∞ if not hedgeable)
    const realApr = (r: Row) => (!r.hc.needed ? r.pool.apr ?? -1 : r.hc.possible ? r.hc.hedgedApr ?? -1 : -1e9);
    if (sort === "hedged") out.sort((a, b) => realApr(b) - realApr(a));
    if (sort === "end") out.sort((a, b) => a.p.end - b.p.end);
    return new Map(out.map((r, i) => [rowKey(r), i]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderAmount, sort, coin, projects, novice]);
  const rows = useMemo(() => {
    const at = (r: Row) => (rowKey(r) === picked ? -1 : rank.get(rowKey(r)) ?? 1e6);
    return [...rowsRaw].sort((a, b) => at(a) - at(b));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rowsRaw, rank, picked]);

  const pickedRow = picked ? rows.find((r) => rowKey(r) === picked) : undefined;
  // "best" = the most profitable pool (its badge); the summary line shows the picked pool when there is one
  // audit 23.11: INFI→INFI (271%) was "Best" at +$114 while its own line said "−$141 if prices move like the last 24h" —
  // a pool flagged dangerous is never the badge; among the rest the worse of profit and price-adjusted profit counts
  const safe = (r: Row) => Math.min(r.profit ?? 0, r.adjusted ?? Infinity);
  const top = rows.filter((r) => !r.danger).reduce<Row | undefined>((m, r) => (safe(r) > (m ? safe(m) : 0) ? r : m), undefined);
  const best = pickedRow ?? top;

  return (
    <div>
      {/* calculator */}
      <div data-tour="launchpools-calc" className="card relative overflow-hidden p-5 hover:transform-none sm:p-7">
        <div className="flex items-center gap-2 text-sm font-bold text-ink-2">
          <svg className="size-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M5 2h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm1 3v3h8V5H6Zm0 5v2h2v-2H6Zm3 0v2h2v-2H9Zm3 0v5h2v-5h-2Zm-6 3v2h2v-2H6Zm3 0v2h2v-2H9Z" /></svg>
          {L.calc}
        </div>
        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <div>
            <label htmlFor="lp-amount" className="text-sm font-bold text-ink-2">{L.amount}</label>
            <div className="mt-2 flex items-center gap-2">
              <div className="relative flex-1">
                {inCoin
                  ? <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 font-sans text-xl font-bold text-ink-3">{coin}</span>
                  : <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-sans text-2xl font-bold text-ink-3">$</span>}
                <input
                  id="lp-amount"
                  inputMode="decimal"
                  autoComplete="off"
                  value={text}
                  onChange={(e) => setText(e.target.value.replace(AMOUNT_CHARS, "").slice(0, 13)) /* audit 28.11: "0,05 BTC" from the hint read as 5 BTC */}
                  onWheel={(e) => (e.target as HTMLInputElement).blur()}
                  className={`h-16 w-full rounded-2xl border border-line-2 bg-bg/60 font-sans text-3xl font-bold tabular-nums tracking-tight text-ink focus:border-lime/60 focus:outline-none ${inCoin ? "pl-4 pr-24" : "pl-10 pr-4"}`}
                />
              </div>
              {/* $ ⇄ coin: shown once a stake coin is picked */}
              {coinPrice ? (
                <div className="flex h-16 shrink-0 gap-1 rounded-2xl border border-line-2 bg-bg/60 p-1" role="group" aria-label={UNIT[lang].label}>
                  {(["usd", "coin"] as const).map((u) => (
                    <button key={u} type="button" onClick={() => toggleUnit(u)} aria-pressed={unit === u}
                      className={`h-full min-w-11 rounded-xl px-2 text-sm font-bold ${unit === u ? "bg-white/15 text-ink" : "text-ink-3 hover:text-ink"}`}>{u === "usd" ? "USD" : coin}</button>
                  ))}
                </div>
              ) : null}
            </div>
            {coinPrice ? (
              <div className="mt-1.5 text-sm tabular-nums text-ink-3">
                {inCoin ? `≈ ${fmtUsd(amount)}` : `≈ ${fmtN(lang, amount / coinPrice)} ${coin}`} · 1 {coin} = {fmtUsd(coinPrice)}
              </div>
            ) : coin === "all" ? <div className="mt-1.5 text-sm text-ink-3">{UNIT[lang].hint}</div> : null}
            <div className="mt-2 flex gap-2">
              {PRESETS.map((v) => (
                <button key={v} onClick={() => setAmount(v)} aria-pressed={amount === v} className={`h-11 rounded-lg px-3 text-sm font-bold tabular-nums transition-colors ${amount === v ? "bg-lime text-on-accent" : "bg-white/5 text-ink-2 hover:text-ink"}`}>{money(v, "USD", lang)}</button>
              ))}
            </div>
          </div>
          <div>
            <div className="text-sm font-bold text-ink-2">{L.coin}</div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {["all", ...coins].map((c) => (
                <button key={c} onClick={() => setCoin(c)} aria-pressed={coin === c} className={`h-11 rounded-lg px-3 text-sm font-bold transition-colors ${coin === c ? "bg-white/15 text-ink ring-1 ring-white/20" : "bg-white/[0.04] text-ink-3 hover:text-ink"}`}>{c === "all" ? L.any : c}</button>
              ))}
            </div>
          </div>
        </div>
        {best?.profit ? (
          <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border border-line bg-white/[0.03] px-4 py-3 text-sm">
            <span className="font-bold text-ink-2">{L.yourProfit}{pickedRow ? ` · ${PICK[lang].mine}` : ""}:</span>
            <span className="text-lg font-bold tabular-nums text-lime">{fmtUsd(best.profit)}</span>
            {prices[best.p.token] ? <span className="text-sm font-bold tabular-nums text-ink-2">≈ {fmtN(lang, best.profit / prices[best.p.token])} {best.p.token}</span> : null}
            <span className="text-ink-2">{L.total} · {best.p.name} · {L.stake} {best.pool.stake} · {exchanges[best.p.exchange]?.name}</span>
            {best.adjusted !== undefined && best.danger && (
              <span className="basis-full text-sm font-normal text-ink-3">{L.ifPrice}: <span className={best.adjusted < 0 ? "text-rose" : "text-ink"}>{best.adjusted < 0 ? "−" : "+"}{fmtUsd(Math.abs(best.adjusted))}</span></span>
            )}
          </div>
        ) : null}
      </div>

      {/* sort */}
      {/* audit 07.12: on a 390px phone the five sort buttons ran 20px past the screen — the count wraps above and the
          switch scrolls sideways inside its own box (min-w-0), never the page; no fixed height, so 40px touch
          buttons don't make it scroll up and down */}
      <div data-tour="launchpools-sort" className="mt-6 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <div className="text-sm tabular-nums text-ink-3">{rows.length} {L.statLive}</div>
        <div className="scroll-x flex min-w-0 max-w-full items-center rounded-xl border border-line bg-white/[0.02] p-1" role="group">
          {(["easy", "profit", "hedged", "apr", "end"] as Sort[]).map((s) => (
            <button key={s} onClick={() => setSort(s)} aria-pressed={sort === s} className={`${s === "hedged" ? "adv " : ""}h-11 shrink-0 whitespace-nowrap rounded-lg px-3 text-sm font-bold ${sort === s ? "bg-white/10 text-ink" : "text-ink-3 hover:text-ink"}`}>
              {s === "easy" ? ({ uk: "Для новачків", en: "Beginner-first", ru: "Для новичков" } as const)[lang] : s === "profit" ? L.sortProfit : s === "apr" ? L.sortApr : s === "hedged" ? L.hedgeApr : L.sortEnd}
            </button>
          ))}
        </div>
      </div>

      {/* phone: rows (audit 07.12, wave 3) — token logo · pool + one grey line · your profit; tap for APR, limits, risks, hedge */}
      <ul className={`mt-3 sm:hidden ${ROW_LIST}`}>
        {rows.map((r, i) => {
          const { p, pool } = r;
          const ex = exchanges[p.exchange];
          const live = p.status === "live";
          const isBest = r === top;
          const k = rowKey(r);
          const isPicked = k === picked;
          const open = openRow === k;
          const href = withBase(`/${lang}/lp/${lpSlug(p)}/`);
          const drop = Math.min(r.chgStake ?? 0, r.chgReward ?? 0);
          const dropCoin = (r.chgStake ?? 0) <= (r.chgReward ?? 0) ? pool.stake : p.token;
          const spark = sparks[`${p.exchange}:${p.id}:${pool.stake}`];
          return (
            <OfferRow key={k} id={`lp-${p.id}-${pool.stake}`} tour={i === 0 ? "launchpools-cols" : undefined} actTour={i === 0 ? "launchpools-actions" : undefined}
              open={open} onToggle={() => setOpenRow(open ? null : k)}
              logo={<VenueLogo v={tokenVenue(p.token, p.logo)} size={40} />} name={p.name}
              badge={drop <= -20 ? <RowTag tone="rose">{dropCoin} {fmtChg(drop, lang)}</RowTag>
                : pool.stake === p.token ? <RowTag tone="rose">{L.priceRisk}</RowTag>
                : pool.newUsers ? <RowTag tone="amber">{L.newUsers}</RowTag>
                : isPicked ? <RowTag>{PICK[lang].on}</RowTag> : isBest ? <RowTag>{BEST[lang]}</RowTag> : undefined}
              line={`${ex?.name ?? ""} · ${pool.stake} → ${p.token} · ${live ? LEFT[lang](leftText(p.end - now, t.time)) : `${L.startsIn} ${leftText(p.start - now, t.time)}`}`}
              value={r.profit === undefined ? "—" : r.belowMin ? <span className="text-sm font-bold text-amber">{BELOW_SHORT[lang]}</span> : fmtUsd(r.profit)}
              tone={r.profit === undefined ? "text-ink-3" : "text-lime"}
              valueSub={r.belowMin ? `${L.min} ${fmtN(lang, pool.minStake ?? 0)} ${pool.stake}` : pool.apr !== undefined ? `APR ${aprText(pool.apr, lang, 2)}` : undefined}>
              <div className="space-y-3">
                {/* beginner walkthrough 27.11: INFI 194% APR while the coin was −36% in 24 h — say it in red, in words */}
                {drop <= -20 && <p className="text-sm font-bold text-rose">⚠ {({ uk: `${dropCoin} впав на ${Math.round(-drop)}% за добу — можна втратити більше, ніж дасть пул`, en: `${dropCoin} fell ${Math.round(-drop)}% in 24 h — you can lose more than the pool pays`, ru: `${dropCoin} упал на ${Math.round(-drop)}% за сутки — можно потерять больше, чем даст пул` } as const)[lang]}</p>}
                <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                  <div><dt className="text-ink-3"><Term k="apr" lang={lang}>{L.apr}</Term></dt><dd className="font-bold tabular-nums">{pool.apr !== undefined ? aprText(pool.apr, lang, 2) : "—"}</dd></div>
                  <div><dt className="text-ink-3">{TH[lang].time}</dt><dd className="font-bold tabular-nums">{live ? `${L.endsIn} ${duration(p.end - now, t.time)}` : `${L.startsIn} ${duration(p.start - now, t.time)}`}</dd></div>
                  {(pool.minStake || pool.maxStake) ? <div className="col-span-2"><dt className="text-ink-3"><Term k="stake" lang={lang}>{L.stake}</Term> {pool.stake}</dt><dd className="tabular-nums">{pool.minStake ? `${L.min} ${fmtN(lang, pool.minStake)}` : ""}{pool.minStake && pool.maxStake ? " · " : ""}{pool.maxStake ? `${L.max} ${fmtN(lang, pool.maxStake)}` : ""}</dd></div> : null}
                  {r.profit !== undefined && !r.belowMin && <div className="col-span-2"><dt className="text-ink-3">{L.yourProfit}</dt><dd className="tabular-nums">{prices[p.token] ? `≈ ${fmtN(lang, r.profit / prices[p.token])} ${p.token} · ` : ""}{fmtUsd(r.perDay ?? 0)}{L.perDay}{r.capped ? ` · ${L.capped}` : ""}</dd></div>}
                  {r.adjusted !== undefined && pool.stake !== "USDT" && Math.abs(r.chgReward ?? 0) + Math.abs(r.chgStake ?? 0) >= 1 && <div className="col-span-2" title={L.ifPriceNote}><dt className="text-ink-3">{L.ifPrice}</dt><dd className={`font-bold tabular-nums ${r.adjusted < 0 ? "text-rose" : "text-ink"}`}>{r.adjusted < 0 ? "−" : "+"}{fmtUsd(Math.abs(r.adjusted))}</dd></div>}
                </dl>
                {hint100(r, lang, now) && <p className="nov text-sm text-ink-2">{hint100(r, lang, now)}</p>}
                {spark && <Spark points={spark} title={SPARK_T[lang]} />}
                {(hedge[pool.stake] || (pool.stake !== p.token && hedge[p.token])) && (
                  <div className="flex flex-col gap-1.5">
                    <HedgeVenues coin={pool.stake} hedge={hedge[pool.stake]} lang={lang} />
                    {pool.stake !== p.token && <HedgeVenues coin={p.token} hedge={hedge[p.token]} lang={lang} />}
                  </div>
                )}
                <div className="adv"><HedgeBox r={r} L={L} lang={lang} /></div>
                <ProsCons lang={lang} pc={poolPC(lang, p, pool, { now, chgStake: r.chgStake, chgReward: r.chgReward, price: r.price, hedge, amountUsd: r.usd ?? amount })} more="+" />
                <div className="flex flex-wrap gap-2">
                  {/* the one action: the pool page with the steps to join */}
                  <a href={href} className="btn btn-primary h-11 px-4 text-sm">{OPEN[lang]}</a>
                  {r.profit !== undefined && (
                    <button type="button" onClick={() => setPicked(isPicked ? null : k)} aria-pressed={isPicked} className="btn btn-ghost h-11 px-4 text-sm">{isPicked ? `✓ ${PICK[lang].on}` : PICK[lang].off}</button>
                  )}
                </div>
              </div>
            </OfferRow>
          );
        })}
        {/* the same list continues with exchanges that publish Launchpools only as announcements (OKX, HTX, Bybit…) */}
        {coin === "all" && extra.filter((a) => !a.endsAt || a.endsAt > now).map((a) => (
          <li key={a.id}>
            <a href={a.href} className="flex min-h-16 items-center gap-3 px-1 py-3 hover:bg-white/[0.025]">
              <VenueLogo v={a.venue} size={40} />
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 break-words font-bold leading-snug text-ink">{a.title}</span>
                <span className="mt-0.5 block text-sm font-normal text-ink-3">{a.venue.name} · {L.annNews}{a.endsAt ? ` · ${LEFT[lang](leftText(Math.max(0, a.endsAt - now), t.time))}` : a.date ? ` · ${new Date(a.date).toLocaleDateString(lang === "uk" ? "uk-UA" : lang === "ru" ? "ru-RU" : "en-GB", { day: "numeric", month: "short", timeZone: "UTC" })}` : ""}</span>
              </span>
              {a.reward && <span className={`shrink-0 text-right text-ink ${ROW_NUM}`}>{a.reward}</span>}
              <span className="-rotate-90"><Chevron /></span>
            </a>
          </li>
        ))}
      </ul>

      {/* table — the same look as the DeFi-pools table (owner 14.11); phones keep the cards above */}
      <div className="mt-3 overflow-x-auto rounded-2xl border border-line max-sm:hidden">
        <table className="w-full min-w-[980px] text-left text-sm">
          <thead data-tour="launchpools-cols" className="bg-white/[0.03] text-sm font-bold text-ink-3">
            <tr>
              <th className="px-4 py-3">{TH[lang].pool}</th>
              <th className="px-4 py-3"><Term k="stake" lang={lang}>{L.stake}</Term> → {L.earn}</th>
              <th className="px-4 py-3 text-right"><Term k="apr" lang={lang} align="right">{L.apr}</Term></th>
              <th className="px-4 py-3 text-right">{L.yourProfit}</th>
              <th className="px-4 py-3 text-right">{TH[lang].time}</th>
              <th className="px-4 py-3"><span className="sr-only">{({ uk: "Посилання", en: "Link", ru: "Ссылка" } as const)[lang]}</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r, ri) => {
              const { p, pool } = r;
              const ex = exchanges[p.exchange];
              const live = p.status === "live";
              const prog = live ? Math.min(100, Math.max(0, ((now - p.start) / (p.end - p.start)) * 100)) : 0;
              const isBest = r === top;
              const k = rowKey(r);
              const isPicked = k === picked;
              const open = openRow === k;
              const lvl = poolLevel(pool.stake, p.token);
              const pc = poolPC(lang, p, pool, { now, chgStake: r.chgStake, chgReward: r.chgReward, price: r.price, hedge, amountUsd: r.usd ?? amount });
              const spark = sparks[`${p.exchange}:${p.id}:${pool.stake}`];
              const href = withBase(`/${lang}/lp/${lpSlug(p)}/`);
              return (
                <Fragment key={k}>
                  <tr id={`lpt-${p.id}-${pool.stake}`} className={`hover:bg-white/[0.025] ${open || isPicked ? "bg-white/[0.025]" : ""} ${lvl === "hard" ? "adv" : ""}`}>
                    <td className="min-w-52 px-4 py-3">
                      <div className="flex items-center gap-3">
                        <VenueLogo v={tokenVenue(p.token, p.logo)} size={40} />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <a href={href} className="break-words font-bold hover:underline">{p.name}</a>
                            {/* one badge (rule 3): risk first */}
                            {pool.stake === p.token ? <span title={L.priceRiskNote}><RowTag tone="rose">{L.priceRisk}</RowTag></span>
                              : pool.newUsers ? <RowTag tone="amber">{L.newUsers}</RowTag> : isBest ? <RowTag>{BEST[lang]}</RowTag> : null}
                          </div>
                          <div className="flex flex-wrap items-center gap-x-1.5 text-sm font-normal text-ink-3">
                            <span>{ex?.name}</span>·<span>{live ? L.live : L.upcoming}</span>
                            <span className={`nov rounded px-1.5 ${LEVEL_CLS[lvl]}`} title={LEVEL_TXT[lang][lvl][1]}>{LEVEL_TXT[lang][lvl][0]}</span>
                            {r.chgReward !== undefined && <span className={`tabular-nums ${chgText(r.chgReward)}`} title={`${p.token} ${L.chg24}`}>{p.token} {fmtChg(r.chgReward, lang)}</span>}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5 text-sm font-bold">
                        <VenueLogo v={tokenVenue(pool.stake, pool.stakeLogo)} size={20} />{pool.stake}<span className="text-ink-3">→</span>{p.token}
                      </div>
                      <div className="text-sm tabular-nums text-ink-3">
                        {pool.minStake ? `${L.min} ${fmtN(lang, pool.minStake)}` : ""}{pool.minStake && pool.maxStake ? " · " : ""}{pool.maxStake ? `${L.max} ${fmtN(lang, pool.maxStake)}` : ""}
                        {(() => { const d = Math.min(r.chgStake ?? 0, r.chgReward ?? 0); const c = (r.chgStake ?? 0) <= (r.chgReward ?? 0) ? pool.stake : p.token;
                    // beginner walkthrough 27.11: INFI 194% APR while the coin was −36% in 24 h — say it in red, in words
                    return d <= -20 ? <div className="mt-1 font-sans text-xs font-bold text-rose">⚠ {({ uk: `${c} впав на ${Math.round(-d)}% за добу — можна втратити більше, ніж дасть пул`, en: `${c} fell ${Math.round(-d)}% in 24 h — you can lose more than the pool pays`, ru: `${c} упал на ${Math.round(-d)}% за сутки — можно потерять больше, чем даст пул` } as const)[lang]}</div> : null; })()}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="text-base font-bold tabular-nums text-ink">{pool.apr !== undefined ? aprText(pool.apr, lang, 2) : "—"}</div>
                      {r.hc.needed && r.hc.possible && r.hc.hedgedApr !== undefined && <div className={`adv text-sm font-normal ${r.hc.hedgedApr > 0 ? "text-ink-3" : "text-amber"}`} title={L.hedgeNote}>{TH[lang].hedged} {fmtPct(r.hc.hedgedApr, lang)}</div>}
                      {hint100(r, lang, now) && <div className="nov text-sm font-normal text-ink-3">{hint100(r, lang, now)}</div>}
                      {spark && <div className="flex justify-end"><Spark points={spark} title={SPARK_T[lang]} /></div>}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">
                      {r.profit === undefined ? <span className="text-ink-3">—</span>
                        : r.belowMin ? <span className="inline-block max-w-48 whitespace-normal text-sm font-bold text-amber">{BELOW[lang](`${fmtN(lang, pool.minStake ?? 0)} ${pool.stake}`)}</span>
                        : <>
                          <div className="text-base font-bold text-lime">{fmtUsd(r.profit)}</div>
                          <div className="text-sm text-ink-3">{prices[p.token] ? `≈ ${fmtN(lang, r.profit / prices[p.token])} ${p.token} · ` : ""}{fmtUsd(r.perDay ?? 0)}{L.perDay}{r.capped ? ` · ${L.capped}` : ""}</div>
                          {r.adjusted !== undefined && r.danger && <div className="text-sm font-normal text-ink-3" title={L.ifPriceNote}>{L.ifPrice}: <span className={r.adjusted < 0 ? "text-rose" : "text-ink"}>{r.adjusted < 0 ? "−" : "+"}{fmtUsd(Math.abs(r.adjusted))}</span></div>}
                        </>}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="whitespace-nowrap text-sm font-normal text-ink-2">{live ? LEFT[lang](leftText(p.end - now, t.time)) : `${L.startsIn} ${leftText(p.start - now, t.time)}`}</div>
                      <div className="ml-auto mt-1.5 h-1.5 w-20 overflow-hidden rounded-full bg-white/5" title={`${prog.toFixed(0)}%`}><div className="h-full rounded-full bg-ink-3" style={{ width: `${prog}%` }} /></div>
                    </td>
                    <td data-tour={ri === 0 ? "launchpools-actions" : undefined} className="px-4 py-3 text-right">
                      {/* audit 07.12 (wave 3): 44px buttons stacked, so the table fits a 1440px screen without scrolling */}
                      <div className="flex flex-col items-end gap-2">
                        <button type="button" onClick={() => setOpenRow(open ? null : k)} aria-expanded={open} className={`btn btn-ghost h-11 gap-2 whitespace-nowrap px-3 text-sm ${open ? "border-line-2 text-ink" : ""}`}>
                          {TH[lang].more}
                          <span>{pc.pros.length ? <span className="text-ink-2">{pcWords(lang, pc.pros.length, pc.cons.length).pros}</span> : null}{pc.pros.length && pc.cons.length ? " · " : null}{pc.cons.length ? <span className="text-rose">{pcWords(lang, pc.pros.length, pc.cons.length).cons}</span> : null}</span>
                        </button>
                        <a href={href} className={`btn h-11 whitespace-nowrap px-3 text-sm ${isBest || isPicked ? "btn-primary" : "btn-ghost"}`}>{TH[lang].rules}</a>
                      </div>
                    </td>
                  </tr>
                  {open && (
                    <tr className="bg-white/[0.025]">
                      <td colSpan={6} className="px-4 pb-4 pt-1">
                        <div className="grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,2fr)]">
                          <div className="space-y-3">
                            <div className="adv"><HedgeBox r={r} L={L} lang={lang} /></div>
                            {(hedge[pool.stake] || (pool.stake !== p.token && hedge[p.token])) && (
                              <div className="flex flex-col gap-1.5">
                                <HedgeVenues coin={pool.stake} hedge={hedge[pool.stake]} lang={lang} />
                                {pool.stake !== p.token && <HedgeVenues coin={p.token} hedge={hedge[p.token]} lang={lang} />}
                              </div>
                            )}
                          </div>
                          <div className="flex flex-col gap-4 rounded-xl border border-line bg-white/[0.02] p-4">
                            <ProsCons lang={lang} pc={pc} max={10} />
                            <div className="mt-auto flex flex-wrap gap-2">
                              <a href={href} className="btn btn-primary h-11 px-4 text-sm">{OPEN[lang]}</a>
                              {r.profit !== undefined && (
                                <button type="button" onClick={() => setPicked(isPicked ? null : k)} aria-pressed={isPicked} className={`btn h-11 px-4 text-sm ${isPicked ? "btn-ghost border-line-2 text-ink" : "btn-ghost"}`}>{isPicked ? `✓ ${PICK[lang].on}` : PICK[lang].off}</button>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
            {/* exchanges that publish Launchpools only as announcements (OKX, HTX, Bybit…) */}
            {coin === "all" && extra.filter((a) => !a.endsAt || a.endsAt > now).map((a) => (
              <tr key={a.id} className="hover:bg-white/[0.025]">
                <td className="px-4 py-3" colSpan={3}>
                  <div className="flex items-center gap-3">
                    <VenueLogo v={a.venue} size={40} />
                    <div className="min-w-0">
                      <a href={a.href} className="break-words font-bold leading-snug hover:underline">{a.title}</a>
                      <div className="flex flex-wrap items-center gap-1.5 text-sm font-normal text-ink-3">{a.venue.name}<RowTag>{L.annNews}</RowTag></div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-right font-bold tabular-nums text-ink">{a.reward ?? <span className="text-ink-3">—</span>}</td>
                <td className="px-4 py-3 text-right text-sm font-normal text-ink-2">
                  {a.endsAt ? duration(Math.max(0, a.endsAt - now), t.time) : a.date ? new Date(a.date).toLocaleDateString(lang === "uk" ? "uk-UA" : lang === "ru" ? "ru-RU" : "en-GB", { day: "numeric", month: "short", timeZone: "UTC" }) : "—"}
                </td>
                <td className="px-4 py-3 text-right"><a href={a.href} className="btn btn-ghost h-11 whitespace-nowrap px-3 text-sm">{t.card.details} →</a></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
