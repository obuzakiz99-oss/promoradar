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
import { withBase } from "@/lib/base";
import { lpSlug } from "@/lib/lpslug";
import { HedgeVenues } from "./HedgeVenues";
import { ProsCons } from "./ProsCons";
import { aprText, compactUsd, dec, duration, fmtLabel, money, parseAmount, AMOUNT_CHARS } from "@/lib/format";
import { hedgeCalc, poolPC, pcWords, type HedgeCalc } from "@/lib/proscons";
import { Icon } from "./Icon";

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
const HEDGE_LOSS: Record<Locale, string> = { uk: "хедж коштує більше, ніж дає пул", en: "the hedge costs more than the pool pays", ru: "хедж стоит больше, чем даёт пул" };
const HEDGE_VIA: Record<Locale, (c: string, ex: string) => string> = { uk: (c, ex) => `шорт ${c} на ${ex}`, en: (c, ex) => `short ${c} on ${ex}`, ru: (c, ex) => `шорт ${c} на ${ex}` };
const OPEN: Record<Locale, string> ={ uk: "Умови та як взяти участь", en: "Rules & how to join", ru: "Условия и как участвовать" };
const MORE: Record<Locale, string> ={ uk: "Детальніше: плюси, мінуси, хедж", en: "More: pros, cons, hedge", ru: "Подробнее: плюсы, минусы, хедж" };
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
const chgText = (x: number) => (x >= 0 ? "text-success" : "text-rose");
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
  if (!hc.needed) return <div className="rounded-xl bg-white/[0.03] px-3.5 py-3 text-[12.5px] font-semibold text-ink-2">{L.hedgeNotNeeded}</div>;
  // audit 27.11 (texts): "no perpetual" was said three times on one card — the venue list and the cons already say it
  if (!hc.possible) return null;
  const good = (hc.hedgedApr ?? 0) > 0;
  return (
    <div className={`rounded-xl border px-3.5 py-3 ${good ? "border-teal/25 bg-teal/[0.06]" : "border-line bg-white/[0.03]"}`} title={L.hedgeNote}>
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-xs font-semibold text-ink-3">{L.hedgeApr}</span>
        <span className={`font-mono text-lg font-bold ${good ? "text-teal" : "text-ink-3"}`}>≈{fmtPct(hc.hedgedApr ?? 0, lang)}</span>
      </div>
      <ul className="mt-1.5 space-y-0.5 text-xs text-ink-2">
        <li>• {L.shortOn.replace("{c}", r.pool.stake).replace("{ex}", hc.venue ?? "")}</li>
        <li>• {L.funding.replace("{x}", `${(hc.fundingApr ?? 0) > 0 ? "+" : ""}${fmtPct(hc.fundingApr ?? 0, lang)}`)}</li>
        <li>• {L.hedgeCost.replace("{x}", fmtPct(hc.costPct ?? 0, lang))}</li>
        {hc.sensibleUsd !== undefined && (hc.sensibleUsd >= 50
          ? <li className="font-semibold text-ink">• {L.sensible.replace("{x}", fmtUsd(hc.sensibleUsd))}</li>
          : <li className="font-semibold text-ink-3">• {L.notWorth}</li>)}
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

  const rowsRaw = useMemo(() => {
    const out: Row[] = [];
    for (const p of projects) for (const pool of p.pools) {
      if (coin !== "all" && pool.stake !== coin) continue;
      if (novice && poolLevel(pool.stake, p.token) === "hard") continue;   // beginners: no new-token / small-cap stakes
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
        row.perDay = row.belowMin ? 0 : (row.usd * pool.apr) / 100 / 365;
        row.profit = row.perDay * days;
        // stress test: rewards are paid in the new token and the stake keeps its own price risk —
        // what's left if both move once more like they did in the last 24h?
        if (!row.belowMin && (chgReward !== undefined || chgStake !== undefined)) {
          row.adjusted = row.profit * (1 + (chgReward ?? 0) / 100) + row.usd * ((chgStake ?? 0) / 100);
        }
      }
      row.danger = (chgStake ?? 0) <= -20 || (chgReward ?? 0) <= -30 || (row.adjusted !== undefined && row.profit !== undefined && row.adjusted < 0 && row.profit > 0);
      out.push(row);
    }
    return out;
  }, [projects, prices, changes, hedge, amount, coin, now, novice]);

  // The order must not jump while the amount is being typed (profit depends on the amount through pool caps):
  // it is recomputed ~1 s after typing stops, and a pool the visitor picked stays on top.
  const rowKey = (r: Row) => `${r.p.exchange}:${r.p.id}:${r.pool.stake}`;
  const [orderAmount, setOrderAmount] = useState(amount);
  useEffect(() => { const id = setTimeout(() => setOrderAmount(amount), 900); return () => clearTimeout(id); }, [amount]);
  const [picked, setPicked] = useState<string | null>(null);
  const [openRow, setOpenRow] = useState<string | null>(null);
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
      <div data-tour="launchpools-calc" className="card relative overflow-hidden p-5 hover:transform-none sm:p-7" style={{ background: "linear-gradient(135deg, rgb(200 255 61 / 0.07), transparent 55%), var(--color-surface)" }}>
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-lime">
          <svg className="size-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M5 2h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm1 3v3h8V5H6Zm0 5v2h2v-2H6Zm3 0v2h2v-2H9Zm3 0v5h2v-5h-2Zm-6 3v2h2v-2H6Zm3 0v2h2v-2H9Z" /></svg>
          {L.calc}
        </div>
        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <div>
            <label htmlFor="lp-amount" className="text-sm font-semibold text-ink-2">{L.amount}</label>
            <div className="mt-2 flex items-center gap-2">
              <div className="relative flex-1">
                {inCoin
                  ? <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 font-display text-xl text-ink-3">{coin}</span>
                  : <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-display text-2xl text-ink-3">$</span>}
                <input
                  id="lp-amount"
                  inputMode="decimal"
                  autoComplete="off"
                  value={text}
                  onChange={(e) => setText(e.target.value.replace(AMOUNT_CHARS, "").slice(0, 13)) /* audit 28.11: "0,05 BTC" from the hint read as 5 BTC */}
                  onWheel={(e) => (e.target as HTMLInputElement).blur()}
                  className={`h-16 w-full rounded-2xl border border-line-2 bg-bg/60 font-display text-3xl font-semibold tracking-tight text-ink focus:border-lime/60 focus:outline-none ${inCoin ? "pl-4 pr-24" : "pl-10 pr-4"}`}
                />
              </div>
              {/* $ ⇄ coin: shown once a stake coin is picked */}
              {coinPrice ? (
                <div className="flex h-16 shrink-0 flex-col justify-center gap-1 rounded-2xl border border-line-2 bg-bg/60 p-1" role="group" aria-label={UNIT[lang].label}>
                  {(["usd", "coin"] as const).map((u) => (
                    <button key={u} type="button" onClick={() => toggleUnit(u)} aria-pressed={unit === u}
                      className={`h-7 rounded-lg px-3 text-xs font-bold ${unit === u ? "bg-white/15 text-ink" : "text-ink-3 hover:text-ink"}`}>{u === "usd" ? "USD" : coin}</button>
                  ))}
                </div>
              ) : null}
            </div>
            {coinPrice ? (
              <div className="mt-1.5 font-mono text-xs text-ink-3">
                {inCoin ? `≈ ${fmtUsd(amount)}` : `≈ ${fmtN(lang, amount / coinPrice)} ${coin}`} · 1 {coin} = {fmtUsd(coinPrice)}
              </div>
            ) : coin === "all" ? <div className="mt-1.5 text-xs text-ink-3">{UNIT[lang].hint}</div> : null}
            <div className="mt-2 flex gap-2">
              {PRESETS.map((v) => (
                <button key={v} onClick={() => setAmount(v)} aria-pressed={amount === v} className={`h-8 rounded-lg px-3 font-mono text-xs font-bold transition-colors ${amount === v ? "bg-lime text-on-accent" : "bg-white/5 text-ink-2 hover:text-ink"}`}>{money(v, "USD", lang)}</button>
              ))}
            </div>
          </div>
          <div>
            <div className="text-sm font-semibold text-ink-2">{L.coin}</div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {["all", ...coins].map((c) => (
                <button key={c} onClick={() => setCoin(c)} aria-pressed={coin === c} className={`h-10 rounded-lg px-3 text-sm font-bold transition-colors ${coin === c ? "bg-white/15 text-ink ring-1 ring-white/20" : "bg-white/[0.04] text-ink-3 hover:text-ink"}`}>{c === "all" ? L.any : c}</button>
              ))}
            </div>
          </div>
        </div>
        {best?.profit ? (
          <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border border-lime/25 bg-lime/[0.06] px-4 py-3 text-sm">
            <span className="font-bold text-lime">★ {L.yourProfit}{pickedRow ? ` · ${PICK[lang].mine}` : ""}:</span>
            <span className="font-mono text-lg font-bold text-ink">{fmtUsd(best.profit)}</span>
            {prices[best.p.token] ? <span className="font-mono text-sm font-bold text-lime">≈ {fmtN(lang, best.profit / prices[best.p.token])} {best.p.token}</span> : null}
            <span className="text-ink-2">{L.total} · {best.p.name} · {L.stake} {best.pool.stake} · {exchanges[best.p.exchange]?.name}</span>
            {best.adjusted !== undefined && best.danger && (
              <span className="basis-full text-xs font-semibold text-ink-3">{L.ifPrice}: <span className={best.adjusted < 0 ? "text-rose" : "text-lime"}>{best.adjusted < 0 ? "−" : "+"}{fmtUsd(Math.abs(best.adjusted))}</span></span>
            )}
          </div>
        ) : null}
      </div>

      {/* sort */}
      {/* audit 07.12: on a 390px phone the five sort buttons ran 20px past the screen — the count wraps above and the
          switch scrolls sideways inside its own box (min-w-0), never the page; no fixed height, so 40px touch
          buttons don't make it scroll up and down */}
      <div data-tour="launchpools-sort" className="mt-6 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <div className="font-mono text-xs text-ink-3">{rows.length} {L.statLive}</div>
        <div className="scroll-x flex min-w-0 max-w-full items-center rounded-xl border border-line bg-white/[0.02] p-1" role="group">
          {(["easy", "profit", "hedged", "apr", "end"] as Sort[]).map((s) => (
            <button key={s} onClick={() => setSort(s)} aria-pressed={sort === s} className={`${s === "hedged" ? "adv " : ""}h-8 shrink-0 whitespace-nowrap rounded-lg px-2.5 text-xs font-bold sm:px-3 ${sort === s ? "bg-white/10 text-ink" : "text-ink-3 hover:text-ink"}`}>
              {s === "easy" ? ({ uk: "Для новачків", en: "Beginner-first", ru: "Для новичков" } as const)[lang] : s === "profit" ? L.sortProfit : s === "apr" ? L.sortApr : s === "hedged" ? L.hedgeApr : L.sortEnd}
            </button>
          ))}
        </div>
      </div>

      {/* rows: cards on phones */}
      <div className="mt-3 space-y-3 sm:hidden">
        {rows.map((r, i) => {
          const { p, pool } = r;
          const ex = exchanges[p.exchange];
          const live = p.status === "live";
          const span = p.end - p.start;
          const pct = live ? Math.min(100, Math.max(0, ((now - p.start) / span) * 100)) : 0;
          const isBest = r === top;
          const isPicked = rowKey(r) === picked;
          const lvl = poolLevel(pool.stake, p.token);
          return (
            <article
              data-tour={i === 0 ? "launchpools-cols" : undefined}
              key={`${p.id}:${pool.stake}`}
              id={`lp-${p.id}-${pool.stake}`}
              className={`card relative scroll-mt-24 grid gap-4 p-4 sm:p-5 lg:grid-cols-[1.4fr_0.8fr_0.9fr_1fr_auto] lg:items-center ${isPicked ? "ring-2 ring-lime" : isBest ? "ring-1 ring-lime/50" : ""} ${lvl === "hard" ? "adv" : ""}`}
              style={{ ["--tint" as string]: ex?.color, animationDelay: `${Math.min(i, 10) * 30}ms` }}
            >
              {/* project */}
              <div className="flex min-w-0 items-center gap-3">
                <div className="relative">
                  <VenueLogo v={tokenVenue(p.token, p.logo)} size={46} rounded="rounded-2xl" />
                  {ex && <span className="absolute -bottom-1.5 -right-1.5 rounded-lg ring-2 ring-surface"><VenueLogo v={ex} size={22} rounded="rounded-lg" /></span>}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <a href={withBase(`/${lang}/lp/${lpSlug(p)}/`)} className="break-words font-bold after:absolute after:inset-0 after:rounded-2xl after:content-['']">{p.name}</a>
                    {r.chgReward !== undefined && (
                      <span className={`font-mono text-xs font-bold ${chgText(r.chgReward)}`} title={`${p.token} ${L.chg24}`}>
                        {p.token} {fmtChg(r.chgReward, lang)} <span className="font-sans font-semibold opacity-75">{L.chg24}</span>
                      </span>
                    )}
                    {isBest && <span className="rounded-md border border-lime/40 px-1.5 py-0.5 text-xs font-semibold text-lime">{BEST[lang]}</span>}
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs font-semibold text-ink-3">
                    <span>{ex?.name}</span>
                    <span>·</span>
                    <span className={live ? "text-lime" : "text-sky"}>{live ? L.live : L.upcoming}</span>
                    <span className={`nov rounded px-1.5 ${LEVEL_CLS[lvl]}`} title={LEVEL_TXT[lang][lvl][1]}>{LEVEL_TXT[lang][lvl][0]}</span>
                    {/* at most two badges per row: best (above) + one of these */}
                    {pool.stake === p.token ? <span className="rounded-md border border-rose/30 px-1.5 text-rose" title={L.priceRiskNote}>{L.priceRisk}</span>
                      : pool.newUsers && !isBest ? <span className="rounded-md border border-amber/30 px-1.5 text-amber">{L.newUsers}</span> : null}
                  </div>
                  <div className="mt-2 h-1.5 w-full max-w-[14rem] overflow-hidden rounded-full bg-white/5" title={`${pct.toFixed(0)}%`}>
                    <div className="h-full rounded-full bg-gradient-to-r from-lime to-teal" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </div>

              {/* stake → earn */}
              <div className="flex items-center gap-2 text-sm">
                <div>
                  <div className="text-xs font-semibold text-ink-3"><Term k="stake" lang={lang}>{L.stake}</Term></div>
                  <div className="mt-0.5 flex items-center gap-1.5 font-bold"><VenueLogo v={tokenVenue(pool.stake, pool.stakeLogo)} size={20} rounded="rounded-full" />{pool.stake}</div>
                </div>
                <span className="mt-4 text-ink-3">→</span>
                <div>
                  <div className="text-xs font-semibold text-ink-3">{L.earn}</div>
                  <div className="mt-0.5 font-bold">{p.token}</div>
                </div>
              </div>

              {/* apr + limits */}
              <div>
                <div className="text-xs font-semibold text-ink-3"><Term k="apr" lang={lang}>{L.apr}</Term></div>
                <div className={`font-mono text-2xl font-bold tracking-tight ${(pool.apr ?? 0) >= 50 ? "text-lime" : "text-ink"}`}>{pool.apr !== undefined ? aprText(pool.apr, lang, 2) : "—"}</div>
                {hint100(r, lang, now) && <div className="nov text-xs font-semibold text-lime">{hint100(r, lang, now)}</div>}
                {sparks[`${p.exchange}:${p.id}:${pool.stake}`] && <Spark points={sparks[`${p.exchange}:${p.id}:${pool.stake}`]} title={SPARK_T[lang]} />}
                <div className="font-mono text-xs text-ink-3">
                  {pool.minStake ? `${L.min} ${fmtN(lang, pool.minStake)}` : ""}{pool.minStake && pool.maxStake ? " · " : ""}{pool.maxStake ? `${L.max} ${fmtN(lang, pool.maxStake)}` : ""}
                  {(() => { const d = Math.min(r.chgStake ?? 0, r.chgReward ?? 0); const c = (r.chgStake ?? 0) <= (r.chgReward ?? 0) ? pool.stake : p.token;
                    // beginner walkthrough 27.11: INFI 194% APR while the coin was −36% in 24 h — say it in red, in words
                    return d <= -20 ? <div className="mt-1 font-sans text-xs font-bold text-rose">⚠ {({ uk: `${c} впав на ${Math.round(-d)}% за добу — можна втратити більше, ніж дасть пул`, en: `${c} fell ${Math.round(-d)}% in 24 h — you can lose more than the pool pays`, ru: `${c} упал на ${Math.round(-d)}% за сутки — можно потерять больше, чем даст пул` } as const)[lang]}</div> : null; })()}
                </div>
              </div>

              {/* profit */}
              <div>
                <div className="text-xs font-semibold text-ink-3">{L.yourProfit}</div>
                {r.profit !== undefined ? (
                  <>
                    {r.belowMin ? (
                      // below the pool's minimum stake there is nothing to earn — say so instead of a crossed-out $0.00
                      <div className="text-sm font-bold text-amber">{BELOW[lang](`${fmtN(lang, pool.minStake ?? 0)} ${pool.stake}`)}</div>
                    ) : (
                      <>
                        <div className="font-mono text-xl font-bold text-ink">{fmtUsd(r.profit)}</div>
                        {/* the same income in the reward token — what actually lands in the account */}
                        {prices[p.token] ? <div className="font-mono text-xs font-semibold text-lime">≈ {fmtN(lang, r.profit / prices[p.token])} {p.token}</div> : null}
                        <div className="font-mono text-xs text-ink-3">{fmtUsd(r.perDay ?? 0)}{L.perDay}{r.capped ? ` · ${L.capped}` : ""}</div>
                      </>
                    )}
                  </>
                ) : <div className="font-mono text-xl font-bold text-ink-3">—</div>}
                <div className="mt-1 text-xs font-semibold text-ink-3">
                  {live ? `${L.endsIn} ${duration(p.end - now, t.time)}` : `${L.startsIn} ${duration(p.start - now, t.time)}`}
                </div>
                {/* pick this pool: the summary above follows it and it stays on top while the amount changes */}
                {r.profit !== undefined && (
                  <button type="button" onClick={() => setPicked(isPicked ? null : rowKey(r))} aria-pressed={isPicked}
                    className={`relative z-10 mt-1 inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-xs font-bold ${isPicked ? "bg-lime/10 text-lime" : "text-ink-3 hover:text-ink"}`}>
                    <span aria-hidden="true" className={`grid size-4 place-items-center rounded border ${isPicked ? "border-lime bg-lime text-on-accent" : "border-line-2"}`}>{isPicked ? "✓" : ""}</span>{PICK[lang].off}
                  </button>
                )}
              </div>

              {/* one action: the rules page (the whole card links there too) */}
              {/* one lime button per view: only the best / picked pool gets the filled style, the rest are outlined */}
              <a href={withBase(`/${lang}/lp/${lpSlug(p)}/`)} className={`btn relative z-10 h-11 px-4 text-sm ${isBest || isPicked ? "btn-primary" : "btn-ghost"}`}>{OPEN[lang]}</a>


              {/* hedge box + pros & cons — folded under "More" to keep the card light */}
              <details data-tour={i === 0 ? "launchpools-actions" : undefined} className="group relative z-10 border-t border-line pt-3 lg:col-span-5">
                <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-xs font-bold text-ink-3 hover:text-ink [&::-webkit-details-marker]:hidden">
                  <Icon name="chevronDown" className="size-4 -rotate-90 transition-transform group-open:rotate-0" />{MORE[lang]}
                </summary>
                {/* card = APR, profit, one button (audit 14.11: ~15 figures per card lost the main action);
                    price scenario, hedge APR and where to short live here */}
                <div className="mt-3 space-y-2">
                  {r.adjusted !== undefined && pool.stake !== "USDT" && Math.abs((r.chgReward ?? 0)) + Math.abs(r.chgStake ?? 0) >= 1 && (
                      <div className="mt-1 text-xs font-semibold text-ink-3" title={L.ifPriceNote}>
                        {L.ifPrice}: <span className={`font-mono font-bold ${r.adjusted < 0 ? "text-rose" : "text-lime"}`}>{r.adjusted < 0 ? "−" : "+"}{fmtUsd(Math.abs(r.adjusted))}</span>
                      </div>
                    )}
              {(hedge[pool.stake] || (pool.stake !== p.token && hedge[p.token])) && (
                <div className="flex flex-col gap-1.5">
                  <HedgeVenues coin={pool.stake} hedge={hedge[pool.stake]} lang={lang} />
                  {pool.stake !== p.token && <HedgeVenues coin={p.token} hedge={hedge[p.token]} lang={lang} />}
                </div>
              )}
                </div>
                <div className="nov-1col mt-3 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,2fr)]">
                  <div className="adv"><HedgeBox r={r} L={L} lang={lang} /></div>
                  <ProsCons lang={lang} pc={poolPC(lang, p, pool, { now, chgStake: r.chgStake, chgReward: r.chgReward, price: r.price, hedge, amountUsd: r.usd ?? amount })} more="+" />
                </div>
              </details>
            </article>
          );
        })}
        {/* the same list continues with exchanges that publish Launchpools only as announcements (OKX, HTX, Bybit…) */}
        {coin === "all" && extra.filter((a) => !a.endsAt || a.endsAt > now).map((a) => (
          <a key={a.id} href={a.href} className="card grid gap-3 p-4 sm:p-5 lg:grid-cols-[1.4fr_1fr_auto] lg:items-center">
            <span className="flex min-w-0 items-center gap-3">
              <VenueLogo v={a.venue} size={40} rounded="rounded-xl" />
              <span className="min-w-0">
                <span className="flex flex-wrap items-center gap-2 text-xs font-bold text-ink-3">{a.venue.name}<span className="rounded-md bg-white/5 px-1.5 py-0.5 font-semibold">{L.annNews}</span></span>
                <span className="mt-0.5 block break-words font-semibold leading-snug">{a.title}</span>
              </span>
            </span>
            <span className="text-sm text-ink-2">
              {a.reward && <span className="block font-mono font-bold text-lime">{a.reward}</span>}
              {a.endsAt ? <span className="block text-xs text-ink-3">{duration(Math.max(0, a.endsAt - now), t.time)}</span> : a.date ? <span className="block text-xs text-ink-3">{new Date(a.date).toLocaleDateString(lang === "uk" ? "uk-UA" : lang === "ru" ? "ru-RU" : "en-GB", { day: "numeric", month: "short", timeZone: "UTC" })}</span> : null}
            </span>
            <span className="btn btn-ghost h-10 px-4 text-sm">{t.card.details} →</span>
          </a>
        ))}
      </div>

      {/* table — the same look as the DeFi-pools table (owner 14.11); phones keep the cards above */}
      <div className="mt-3 overflow-x-auto rounded-2xl border border-line max-sm:hidden">
        <table className="w-full min-w-[980px] text-left text-sm">
          <thead data-tour="launchpools-cols" className="bg-white/[0.03] text-xs font-bold uppercase tracking-wider text-ink-3">
            <tr>
              <th className="px-4 py-3">{TH[lang].pool}</th>
              <th className="px-4 py-3"><Term k="stake" lang={lang}>{L.stake}</Term> → {L.earn}</th>
              <th className="px-4 py-3 text-right"><Term k="apr" lang={lang} align="right">{L.apr}</Term></th>
              <th className="px-4 py-3 text-right text-lime">{L.yourProfit}</th>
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
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative shrink-0">
                          <VenueLogo v={tokenVenue(p.token, p.logo)} size={32} rounded="rounded-lg" />
                          {ex && <span className="absolute -bottom-1 -right-1 rounded-md ring-2 ring-surface"><VenueLogo v={ex} size={16} rounded="rounded-md" /></span>}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <a href={href} className="break-words font-bold hover:text-lime">{p.name}</a>
                            {isBest && <span className="rounded bg-lime/15 px-1 text-xs font-bold text-lime">{BEST[lang]}</span>}
                            {pool.stake === p.token ? <span className="rounded bg-rose/10 px-1 text-xs font-bold text-rose" title={L.priceRiskNote}>{L.priceRisk}</span>
                              : pool.newUsers ? <span className="rounded bg-amber/10 px-1 text-xs font-bold text-amber">{L.newUsers}</span> : null}
                          </div>
                          <div className="flex flex-wrap items-center gap-x-1.5 text-xs font-semibold text-ink-3">
                            <span>{ex?.name}</span>·<span className={live ? "text-lime" : "text-sky"}>{live ? L.live : L.upcoming}</span>
                            <span className={`nov rounded px-1.5 ${LEVEL_CLS[lvl]}`} title={LEVEL_TXT[lang][lvl][1]}>{LEVEL_TXT[lang][lvl][0]}</span>
                            {r.chgReward !== undefined && <span className={`font-mono ${chgText(r.chgReward)}`} title={`${p.token} ${L.chg24}`}>{p.token} {fmtChg(r.chgReward, lang)}</span>}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5 font-mono text-[13px] font-bold">
                        <VenueLogo v={tokenVenue(pool.stake, pool.stakeLogo)} size={18} rounded="rounded-full" />{pool.stake}<span className="text-ink-3">→</span>{p.token}
                      </div>
                      <div className="font-mono text-xs text-ink-3">
                        {pool.minStake ? `${L.min} ${fmtN(lang, pool.minStake)}` : ""}{pool.minStake && pool.maxStake ? " · " : ""}{pool.maxStake ? `${L.max} ${fmtN(lang, pool.maxStake)}` : ""}
                        {(() => { const d = Math.min(r.chgStake ?? 0, r.chgReward ?? 0); const c = (r.chgStake ?? 0) <= (r.chgReward ?? 0) ? pool.stake : p.token;
                    // beginner walkthrough 27.11: INFI 194% APR while the coin was −36% in 24 h — say it in red, in words
                    return d <= -20 ? <div className="mt-1 font-sans text-xs font-bold text-rose">⚠ {({ uk: `${c} впав на ${Math.round(-d)}% за добу — можна втратити більше, ніж дасть пул`, en: `${c} fell ${Math.round(-d)}% in 24 h — you can lose more than the pool pays`, ru: `${c} упал на ${Math.round(-d)}% за сутки — можно потерять больше, чем даст пул` } as const)[lang]}</div> : null; })()}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className={`font-mono text-base font-bold ${(pool.apr ?? 0) >= 50 ? "text-lime" : "text-ink"}`}>{pool.apr !== undefined ? aprText(pool.apr, lang, 2) : "—"}</div>
                      {r.hc.needed && r.hc.possible && r.hc.hedgedApr !== undefined && <div className={`adv text-xs font-semibold ${r.hc.hedgedApr > 0 ? "text-teal" : "text-amber"}`} title={L.hedgeNote}>{TH[lang].hedged} {fmtPct(r.hc.hedgedApr, lang)}</div>}
                      {hint100(r, lang, now) && <div className="nov text-xs font-semibold text-lime">{hint100(r, lang, now)}</div>}
                      {spark && <div className="flex justify-end"><Spark points={spark} title={SPARK_T[lang]} /></div>}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-mono">
                      {r.profit === undefined ? <span className="text-ink-3">—</span>
                        : r.belowMin ? <span className="font-sans text-xs font-bold text-amber">{BELOW[lang](`${fmtN(lang, pool.minStake ?? 0)} ${pool.stake}`)}</span>
                        : <>
                          <div className="font-bold text-lime">{fmtUsd(r.profit)}</div>
                          <div className="text-xs text-ink-3">{prices[p.token] ? `≈ ${fmtN(lang, r.profit / prices[p.token])} ${p.token} · ` : ""}{fmtUsd(r.perDay ?? 0)}{L.perDay}{r.capped ? ` · ${L.capped}` : ""}</div>
                          {r.adjusted !== undefined && r.danger && <div className="text-xs font-semibold text-ink-3" title={L.ifPriceNote}>{L.ifPrice}: <span className={r.adjusted < 0 ? "text-rose" : "text-lime"}>{r.adjusted < 0 ? "−" : "+"}{fmtUsd(Math.abs(r.adjusted))}</span></div>}
                        </>}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="whitespace-nowrap text-xs font-semibold text-ink-2">{live ? `${L.endsIn} ${duration(p.end - now, t.time)}` : `${L.startsIn} ${duration(p.start - now, t.time)}`}</div>
                      <div className="ml-auto mt-1.5 h-1.5 w-20 overflow-hidden rounded-full bg-white/5" title={`${prog.toFixed(0)}%`}><div className="h-full rounded-full bg-gradient-to-r from-lime to-teal" style={{ width: `${prog}%` }} /></div>
                    </td>
                    <td data-tour={ri === 0 ? "launchpools-actions" : undefined} className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setOpenRow(open ? null : k)} aria-expanded={open} className={`btn btn-ghost h-10 gap-2 whitespace-nowrap px-3 text-xs ${open ? "border-lime/50 text-ink" : ""}`}>
                          {TH[lang].more}
                          <span>{pc.pros.length ? <span className="text-lime">{pcWords(lang, pc.pros.length, pc.cons.length).pros}</span> : null}{pc.pros.length && pc.cons.length ? " · " : null}{pc.cons.length ? <span className="text-rose">{pcWords(lang, pc.pros.length, pc.cons.length).cons}</span> : null}</span>
                        </button>
                        <a href={href} className={`btn h-9 whitespace-nowrap px-3 text-xs ${isBest || isPicked ? "btn-primary" : "btn-ghost"}`}>{TH[lang].rules}</a>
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
                              <a href={href} className="btn btn-primary h-10 px-4 text-sm">{OPEN[lang]}</a>
                              {r.profit !== undefined && (
                                <button type="button" onClick={() => setPicked(isPicked ? null : k)} aria-pressed={isPicked} className={`btn h-10 px-4 text-sm ${isPicked ? "btn-ghost border-lime/50 text-lime" : "btn-ghost"}`}>{isPicked ? `✓ ${PICK[lang].on}` : PICK[lang].off}</button>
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
                    <VenueLogo v={a.venue} size={32} rounded="rounded-lg" />
                    <div className="min-w-0">
                      <a href={a.href} className="break-words font-semibold leading-snug hover:text-lime">{a.title}</a>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-ink-3">{a.venue.name}<span className="rounded bg-white/5 px-1">{L.annNews}</span></div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-right font-mono font-bold text-lime">{a.reward ?? <span className="text-ink-3">—</span>}</td>
                <td className="px-4 py-3 text-right text-xs font-semibold text-ink-2">
                  {a.endsAt ? duration(Math.max(0, a.endsAt - now), t.time) : a.date ? new Date(a.date).toLocaleDateString(lang === "uk" ? "uk-UA" : lang === "ru" ? "ru-RU" : "en-GB", { day: "numeric", month: "short", timeZone: "UTC" }) : "—"}
                </td>
                <td className="px-4 py-3 text-right"><a href={a.href} className="btn btn-ghost h-9 whitespace-nowrap px-3 text-xs">{t.card.details} →</a></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
