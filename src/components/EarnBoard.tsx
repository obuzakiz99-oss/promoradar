"use client";
import { useUrlState } from "@/lib/useUrlState";
import { dec, fmtLabel, nfLocale, parseAmount, AMOUNT_CHARS } from "@/lib/format";
import { earnYear } from "@/lib/earn-calc";
import { useNovice } from "./NoviceToggle";
import { Term } from "./Term";
import { plainProfit } from "@/lib/level";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import type { Dict, Locale } from "@/lib/i18n";
import type { EarnOffer } from "@/lib/earn";
import type { Venue } from "@/lib/types";
import { VenueLogo } from "./VenueLogo";
import { OfferRow, RowTag } from "./OfferRow";
import { ROW_LIST } from "./rowtext";
import { HedgeVenues } from "./HedgeVenues";
import type { Hedge } from "@/lib/pools";
const HEDGED: Record<Locale, { title: string; how: (earn: string, f: string, ex: string) => string }> = {
  uk: { title: "APR з хеджем", how: (e, f, ex) => `Earn ${e} + фандинг шорту ${f} на ${ex} · у доларах, ціна майже не впливає (комісії входу/виходу ~0,2% окремо; різкий ріст може ліквідувати шорт)` },
  en: { title: "APR with hedge", how: (e, f, ex) => `Earn ${e} + short funding ${f} on ${ex} · in dollars, price barely matters (entry/exit fees ~0.2% extra; a sharp rise can liquidate the short)` },
  ru: { title: "APR с хеджем", how: (e, f, ex) => `Earn ${e} + фандинг шорта ${f} на ${ex} · в долларах, цена почти не влияет (комиссии входа/выхода ~0,2% отдельно; резкий рост может ликвидировать шорт)` },
};
import { ProsCons } from "./ProsCons";
import { earnPC, pcWords } from "@/lib/proscons";

const EXPLAIN: Record<Locale, string> = { uk: "Умови й ризики", en: "Terms & risks", ru: "Условия и риски" };
const COLS: Record<Locale, { ex: string; income: string; limits: string }> = {
  uk: { ex: "Біржа · тип", income: "Дохід з вашої суми", limits: "Ліміти" },
  en: { ex: "Exchange · type", income: "Income on your amount", limits: "Limits" },
  ru: { ex: "Биржа · тип", income: "Доход с вашей суммы", limits: "Лимиты" },
};
const DWMY: Record<Locale, string[]> = { uk: ["день", "тиждень", "місяць", "рік"], en: ["day", "week", "month", "year"], ru: ["день", "неделя", "месяц", "год"] };
const MO: Record<Locale, { mo: string; per: string; yr: string }> = { uk: { mo: "за місяць", per: "за", yr: "річних" }, en: { mo: "a month", per: "in", yr: "a year" }, ru: { mo: "в месяц", per: "за", yr: "годовых" } };
const BEST_SHORT: Record<Locale, string> = { uk: "Найкраща", en: "Best", ru: "Лучшая" };   // the phone row is narrow
const EX_ALL: Record<Locale, string> = { uk: "Усі біржі", en: "All exchanges", ru: "Все биржи" };
const pct0 = (x: number) => `${x >= 100 ? Math.round(x) : x >= 10 ? x.toFixed(1) : x.toFixed(2)}%`;

// audit 12.12 (pm): MEXC USDT 600% (new users only, 2 days, max 200) showed «+6,58 USDT / 2 дн.» next to «1 200 USDT /рік», and the
// detail panel's month cell +100 USDT — a one-time new-user term earns its own days once, so no figure may exceed that total
const onceCap = (o: { newUsers?: boolean; days?: number }, yr: number) => (o.newUsers && o.days && o.days < 365 ? (yr * o.days) / 365 : Infinity);
const CALC: Record<Locale, { amount: string; mo: string; yr: string; note: string }> = {
  uk: { amount: "Сума", mo: "/міс", yr: "/рік", note: "Дохід нараховується в тій самій монеті, яку ви вкладаєте; у доларах — за поточною ціною." },
  en: { amount: "Amount", mo: "/mo", yr: "/yr", note: "Income is paid in the same coin you deposit; dollar figures use the current price." },
  ru: { amount: "Сумма", mo: "/мес", yr: "/год", note: "Доход считается в той же монете, которую вы вкладываете; в долларах — по текущей цене." },
};
const STABLE = /^(USDT|USDC|FDUSD|USD1|DAI|USDS|USDE|PYUSD|TUSD)$/;
// audit 28.11 (sections): /en/earn/ showed "Max 20 000 000" — formatters take the reader's locale
const fmtCoin0 = (n: number, loc = "uk-UA") => (n >= 1000 ? Math.round(n).toLocaleString(loc) : n >= 1 ? +n.toFixed(2) + "" : +n.toPrecision(3) + "");
const fmtUsd0 = (n: number, loc = "uk-UA") => `$${n >= 1000 ? Math.round(n).toLocaleString(loc) : n >= 10 ? n.toFixed(0) : n.toFixed(2)}`;

/**
 * `offers` may be only the popular coins (the page ships those in its HTML, audit 14.11: all ~2,100 offers made /earn/
 * 550 KB); `allCoins` lists every coin for the search box and `src` is the full list, loaded right after the page appears.
 */
export function EarnBoard({ offers: initial, popular, exchanges, t, lang, hedge = {}, prices = {}, allCoins, src }: { offers: EarnOffer[]; popular: string[]; exchanges: Record<string, Venue>; t: Dict; lang: Locale; hedge?: Record<string, Hedge>; prices?: Record<string, number>; allCoins?: string[]; src?: string }) {
  // audit 23.11: decimal comma on uk/ru
  const pct = (...a: Parameters<typeof pct0>) => dec(pct0(...a), lang);
  const fmtCoin = (n: number) => dec(fmtCoin0(n, nfLocale(lang)), lang);
  const fmtUsd = (n: number) => dec(fmtUsd0(n, nfLocale(lang)), lang);
  const [offers, setOffers] = useState(initial);
  useEffect(() => {
    if (!src) return;
    let live = true;
    fetch(src).then((r) => (r.ok ? r.json() : Promise.reject(r.status))).then((j: { offers?: EarnOffer[] }) => { if (live && j.offers?.length) setOffers(j.offers); }).catch(() => {});
    return () => { live = false; };
  }, [src]);
  const A = t.aprHub;
  const [coinPick, setCoin] = useState("USDT");
  const novice = useNovice();
  const coin = novice && !/^(USDT|USDC)$/.test(coinPick) ? "USDT" : coinPick;   // beginners: dollar stablecoins only
  // calculator: the amount is typed in the coin itself or in dollars; APR is applied to the coin amount
  const price = STABLE.test(coin) ? 1 : prices[coin];
  const [amtText, setAmt] = useState("1000");
  const [unit, setUnit] = useState<"coin" | "usd">("usd");
  const typed = parseAmount(amtText) || 0;
  const qty = unit === "usd" ? (price ? typed / price : 0) : typed;
  const C = CALC[lang];
  const [q, setQ] = useState("");
  const [hi, setHi] = useState(0);
  useEffect(() => { document.getElementById(`earn-coin-${hi}`)?.scrollIntoView({ block: "nearest" }); }, [hi]);
  // the list closes on a click outside, not on blur (blur fired before a keyboard/mouse pick could land)
  const searchBox = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!q) return;
    const off = (e: PointerEvent) => { if (!searchBox.current?.contains(e.target as Node)) setQ(""); };
    document.addEventListener("pointerdown", off);
    return () => document.removeEventListener("pointerdown", off);
  }, [q]);
  const [type, setType] = useState<"all" | EarnOffer["type"]>("all");
  const [exPick, setEx] = useState("all");
  useUrlState({ coin: coinPick, type, ex: exPick, q: q.trim() }, { coin: "USDT", type: "all", ex: "all", q: "" },
    (u) => { if (u.coin) setCoin(u.coin.toUpperCase()); if (u.type) setType(u.type as typeof type); if (u.ex) setEx(u.ex); if (u.q) setQ(u.q); });
  const [openId, setOpenId] = useState<string | null>(null);   // exchange filter (chips + clickable exchange names)

  const byCoin = useMemo(() => {
    const m = new Map<string, EarnOffer[]>();
    for (const o of offers) m.set(o.coin, [...(m.get(o.coin) ?? []), o]);
    return m;
  }, [offers]);
  const coins = useMemo(() => [...new Set([...(allCoins ?? []), ...byCoin.keys()])].sort(), [byCoin, allCoins]);
  const matches = q ? coins.filter((c) => c.toLowerCase().startsWith(q.toLowerCase())).slice(0, 12) : [];

  // regular offers ranked by base APR; new-user promos listed after them (they're capped and not for everyone)
  const coinExchanges = useMemo(() => [...new Set((byCoin.get(coin) ?? []).map((o) => o.exchange))].filter((id) => exchanges[id]), [byCoin, coin, exchanges]);
  const ex: string = (coinExchanges as string[]).includes(exPick) ? exPick : "all";
  const yrOf = (o: EarnOffer) => (o.apr > 0 && qty > 0 && !(o.minAmount && qty < o.minAmount) ? earnYear(o, o.maxAmount ? Math.min(qty, o.maxAmount) : qty) : 0);
  const list = useMemo(() => (byCoin.get(coin) ?? []).filter((o) => (type === "all" || o.type === type) && (ex === "all" || o.exchange === ex))
    // audit 05.12: ranked by base APR while the income column uses the boosted tier — "Bitget 5,00% → +4,17/міс" sat above
    // "Bitget 3,50% до 5,50% → +4,58/міс" for 1 000 USDT; rank by what the typed amount actually earns (same maths as the column)
    .sort((a, b) => Number(!!a.newUsers) - Number(!!b.newUsers) || yrOf(b) - yrOf(a) || b.apr - a.apr || (b.aprMax ?? 0) - (a.aprMax ?? 0)), [byCoin, coin, type, ex, qty]);

  const avg = useMemo(() => {
    const regular = (byCoin.get(coin) ?? []).filter((o) => !o.newUsers);
    return regular.length ? regular.reduce((s, o) => s + o.apr, 0) / regular.length : 0;
  }, [byCoin, coin]);

  const grid = useMemo(() => popular.filter((c) => byCoin.get(c)?.some((o) => !o.newUsers)).map((c) => {
    const os = byCoin.get(c)!.filter((o) => !o.newUsers);
    const best = os.reduce((m, o) => (o.apr > m.apr ? o : m), os[0]);
    const boosted = os.reduce((m, o) => ((o.aprMax ?? o.apr) > (m.aprMax ?? m.apr) ? o : m), os[0]);
    return { c, best, boosted, n: new Set(os.map((o) => o.exchange)).size };
  }), [popular, byCoin]);

  return (
    <div>
      {/* coin picker */}
      <div data-tour="earn-coin" className="card p-5 hover:transform-none sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <div className="flex flex-wrap gap-1.5">
            {popular.filter((c) => byCoin.has(c)).map((c) => (
              <button key={c} onClick={() => setCoin(c)} aria-pressed={coin === c} className={`${/^(USDT|USDC)$/.test(c) ? "" : "adv "}h-11 rounded-lg px-3 text-sm font-bold transition-colors ${coin === c ? "bg-lime text-on-accent" : "bg-white/[0.05] text-ink-2 hover:text-ink"}`}>{c}</button>
            ))}
          </div>
          <div ref={searchBox} className="adv relative lg:ml-auto lg:w-56" onBlur={(e) => { if (!searchBox.current?.contains(e.relatedTarget as Node | null)) setQ(""); }}>
            <input value={q} onChange={(e) => { setQ(e.target.value.toUpperCase()); setHi(0); }} placeholder={A.search} aria-label={A.search}
              role="combobox" aria-expanded={matches.length > 0} aria-controls="earn-coins" aria-autocomplete="list" aria-activedescendant={matches.length ? `earn-coin-${hi}` : undefined}
              onKeyDown={(e) => {
                if (e.key === "Escape") setQ("");
                else if (e.key === "ArrowDown" && matches.length) { e.preventDefault(); setHi((i) => Math.min(matches.length - 1, i + 1)); }
                else if (e.key === "ArrowUp" && matches.length) { e.preventDefault(); setHi((i) => Math.max(0, i - 1)); }
                else if (e.key === "Enter" && matches[hi]) { e.preventDefault(); setCoin(matches[hi]); setQ(""); }
              }}
              className="h-11 w-full rounded-xl border border-line bg-white/[0.03] px-3 text-sm font-bold text-ink placeholder:text-ink-3 focus:border-lime/50 focus:outline-none" />
            {q.length >= 2 && matches.length === 0 && (
              <div className="absolute left-0 right-0 top-12 z-20 rounded-xl border border-line-2 bg-surface p-3 text-sm text-ink-3 shadow-2xl">{({ uk: `Для ${q} зараз немає продуктів Earn`, en: `No Earn products for ${q} right now`, ru: `Для ${q} сейчас нет продуктов Earn` } as const)[lang]}</div>
            )}
            {matches.length > 0 && (
              <div id="earn-coins" role="listbox" tabIndex={-1} className="absolute left-0 right-0 top-12 z-20 max-h-64 overflow-auto rounded-xl border border-line-2 bg-surface p-1 shadow-2xl">
                {matches.map((c, i) => (
                  <button key={c} id={`earn-coin-${i}`} role="option" aria-selected={i === hi} tabIndex={-1} onMouseDown={(e) => e.preventDefault()} onClick={() => { setCoin(c); setQ(""); }} className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-bold hover:bg-white/5 ${i === hi ? "bg-white/[0.07]" : ""}`}>
                    {c}<span className="text-sm tabular-nums text-ink-3">{byCoin.get(c)?.length ?? ""}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* offers for the coin */}
      <div data-tour="earn-type" className="mt-6 flex flex-wrap items-end justify-between gap-3">
        <h2 className="font-sans text-2xl font-bold tracking-tight">{coin} <span className="text-ink-3">· {list.length} {A.offers}</span></h2>
        <div className="flex h-12 items-center gap-1 rounded-xl border border-line bg-white/[0.02] p-0.5">
          {(["all", "flexible", "fixed", "onchain"] as const).map((x) => (
            <button key={x} onClick={() => setType(x)} aria-pressed={type === x} className={`h-full rounded-lg px-3 text-sm font-bold ${type === x ? "bg-white/10 text-ink" : "text-ink-3 hover:text-ink"}`}>{x === "all" ? A.all : A.type[x]}</button>
          ))}
        </div>
      </div>
      {/* exchange chips — tap to see only that exchange */}
      {coinExchanges.length > 1 && (
        <div data-tour="earn-ex" className="scroll-x mt-3 flex gap-1.5 md:flex-wrap">
          <button onClick={() => setEx("all")} aria-pressed={ex === "all"} className={`h-11 shrink-0 rounded-lg px-3 text-sm font-bold ${ex === "all" ? "bg-lime text-on-accent" : "bg-white/[0.05] text-ink-2 hover:text-ink"}`}>{EX_ALL[lang]}</button>
          {coinExchanges.map((id) => (
            <button key={id} onClick={() => setEx(ex === id ? "all" : id)} aria-pressed={ex === id}
              className={`flex h-11 shrink-0 items-center gap-1.5 rounded-lg pl-1 pr-3 text-sm font-bold ${ex === id ? "bg-lime text-on-accent" : "bg-white/[0.05] text-ink-2 hover:text-ink"}`}>
              <VenueLogo v={exchanges[id]} size={32} />{exchanges[id].name}
            </button>
          ))}
        </div>
      )}
      {/* calculator: amount in the coin or in dollars → income per offer in the coin (+ dollars) */}
      <div data-tour="earn-calc" className="mt-3 flex flex-wrap items-center gap-2">
        <label className="flex h-12 items-center gap-2 rounded-xl border border-line-2 bg-white/[0.03] pl-3 pr-1 text-sm font-bold text-ink">
          {C.amount}
          <input value={amtText} onChange={(e) => setAmt(e.target.value.replace(AMOUNT_CHARS, "").slice(0, 12)) /* audit 28.11: decimal comma kept */} inputMode="decimal"
            className="h-10 w-28 rounded-lg border border-line bg-surface px-2 font-sans text-base tabular-nums text-ink focus:border-lime/50 focus:outline-none" />
        </label>
        {!STABLE.test(coin) && (
          <div className="flex h-12 items-center rounded-xl border border-line bg-white/[0.02] p-0.5" role="group">
            {(["coin", "usd"] as const).map((u) => (
              <button key={u} type="button" disabled={u === "usd" && !price} aria-pressed={unit === u}
                onClick={() => { if (u === unit) return; if (price) setAmt(String(u === "coin" ? +(typed / price).toPrecision(6) : Math.round(typed * price))); setUnit(u); }}
                className={`h-full rounded-lg px-3 text-sm font-bold ${unit === u ? "bg-white/10 text-ink" : "text-ink-3 hover:text-ink"}`}>{u === "coin" ? coin : "USD"}</button>
            ))}
          </div>
        )}
        {!STABLE.test(coin) && price ? <span className="text-sm tabular-nums text-ink-3">{unit === "usd" ? `≈ ${fmtCoin(qty)} ${coin}` : `≈ ${fmtUsd(qty * price)}`} · 1 {coin} = {fmtUsd(price)}</span> : null}
        <span className="basis-full text-sm text-ink-3">{C.note}</span>
      </div>
      {hedge[coin] && <HedgeVenues coin={coin} hedge={hedge[coin]} lang={lang} className="mt-2 text-sm" />}
      {(() => {
        // Earn in the coin + a short of the same size = income in dollars without the price risk
        const perps = hedge[coin]?.perps ?? [];
        const best = list.filter((o) => !o.newUsers).reduce((m, o) => Math.max(m, o.apr), 0);
        if (!perps.length || !best) return null;
        const f = perps.reduce((m, x) => (x.fundingApr > m.fundingApr ? x : m), perps[0]);
        const total = best + f.fundingApr;
        return (
          <div className="mt-2 inline-flex flex-wrap items-baseline gap-x-2 rounded-lg border border-line px-3 py-1.5 text-sm font-bold text-ink-2">
            <span>{HEDGED[lang].title}:</span>
            <span className="text-base font-bold tabular-nums text-ink">≈ {pct(total)}</span>
            <span className="text-ink-3">{HEDGED[lang].how(pct(best), `${f.fundingApr >= 0 ? "+" : "−"}${pct(Math.abs(f.fundingApr))}`, f.ex)}</span>
          </div>
        );
      })()}
      {list.length === 0 && <div className="mt-3 rounded-2xl border border-dashed border-line-2 p-8 text-center text-ink-2">{A.none}</div>}
      {(() => {
        // the same look as the DeFi-pools table (owner 14.11): rows + "Terms & risks" unfolding under the row; cards on phones
        const rows = list.map((o, i) => {
          const v = exchanges[o.exchange];
          // audit 16.12: flexible offers have no days — ids read "row-earn-bitgetflexibleundefined1"
          const key = `${o.exchange}${o.type}${o.days ?? ""}${i}`;
          const top = i === 0 && !o.newUsers;
          const base = o.maxAmount ? Math.min(qty, o.maxAmount) : qty;   // capped offers earn only up to the cap
          // audit 27.11 (evening): Bybit on-chain "Мін. 5 000" still showed "+3,96 USDT/міс" for the default 1 000 — below the minimum it earns nothing
          // audit 28.11 (sections): the boosted tier was ignored — the first tierMax coins earn aprMax, the rest the base rate
          const yr = o.apr > 0 && qty > 0 && !(o.minAmount && qty < o.minAmount) ? earnYear(o, base) : 0;
          return { o, v, key, top, yr, pc: earnPC(lang, o, avg) };
        });
        type R = (typeof rows)[number];
        // audit 27.11: a fixed product shorter than a month earns only for its term ("2 дн. 600%" showed "+100 USDT/міс")
        // beginner walkthrough 27.11: "+0 USDT/міс" next to 4,75% looked like a bug — below the minimum say so
        const under = (r: R) => (r.o.minAmount && qty > 0 && qty < r.o.minAmount ? ({ uk: `менше мінімуму (${fmtCoin(r.o.minAmount)})`, en: `below the minimum (${fmtCoin(r.o.minAmount)})`, ru: `меньше минимума (${fmtCoin(r.o.minAmount)})` } as const)[lang] : undefined);
        const termInc = (r: R) => (r.o.days && r.o.days < 30 ? { v: (r.yr * r.o.days) / 365, s: ` / ${r.o.days} ${A.days}` } : { v: r.yr / 12, s: C.mo });
        const usdOf = (x: number) => (price && !STABLE.test(coin) ? ` ≈ ${fmtUsd(x * price)}` : "");
        const nameCell = ({ o, v, top }: R) => (
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setEx(o.exchange)} title={v.name} className="shrink-0"><VenueLogo v={v} size={40} /></button>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                {/* audit 19.11 (WCAG 2.5.8): the 20px name button sat flush on the 16px term tip — 24px tall + 4px gap */}
                <button type="button" onClick={() => setEx(o.exchange)} className="inline-flex min-h-11 items-center font-bold hover:underline">{v.name}</button>
                {o.newUsers ? <RowTag tone="amber">{A.newUsers}</RowTag> : top ? <RowTag>{A.best}</RowTag> : null}
              </div>
              <div className="mt-1 text-sm font-normal text-ink-3">
                <Term k={o.type === "fixed" ? "fixed" : o.type === "onchain" ? "onchain" : "flexible"} lang={lang} up>{A.type[o.type]}</Term>{o.days ? ` · ${o.days} ${A.days}` : ""}
              </div>
            </div>
          </div>
        );
        // audit 28.11 (sections): the "$100 →" hint passed 100 coins to earnYear, but tierMax is in coins — Bitget BTC
        // (0,12% up to 1,88% ≤ 0,003 BTC) showed "+$0,01 a month" instead of ≈ $0,16; $100 is converted to coins first
        const apr100 = (o: EarnOffer) => { const pr = STABLE.test(o.coin) ? 1 : prices[o.coin]; if (!pr) return o.apr; const q = 100 / pr; return (earnYear(o, q) / q) * 100; };
        const below100 = (o: EarnOffer) => { const pr = STABLE.test(o.coin) ? 1 : prices[o.coin]; return !!(o.minAmount && pr && 100 / pr < o.minAmount); };
        const aprCell = (o: EarnOffer) => (
          <>
            <div className="text-base font-bold tabular-nums text-ink">{pct(o.apr)}</div>
            {o.aprMax ? <div className="text-sm font-normal tabular-nums text-ink-3">{A.upTo} {pct(o.aprMax)}{o.tierNote ? ` · ${fmtLabel(o.tierNote, lang) /* audit 28.11: "≤ 300K USDT" on uk/ru */}` : ""}</div> : null}
            {/* audit 03.12 (sections): Bybit on-chain "Мін. 5 000" showed "$100 → ≈ +$0,40 за місяць" — $100 below the minimum earns nothing */}
            {o.apr > 0 && !below100(o) && <div className="nov text-sm font-normal text-ink-3">{plainProfit(apr100(o), lang, 100, o.days)}</div>}
          </>
        );
        const limits = (o: EarnOffer) => [o.minAmount ? `${A.min} ${fmtCoin(o.minAmount)}` : "", o.maxAmount ? `${A.max} ${fmtCoin(o.maxAmount)}` : ""].filter(Boolean).join(" · ") || "—";
        const pcButton = ({ key, pc }: R, cls = "") => {
          const open = openId === key;
          return (
            <button type="button" onClick={() => setOpenId(open ? null : key)} aria-expanded={open} className={`btn btn-ghost h-11 gap-2 px-3 text-sm ${open ? "border-line-2 text-ink" : ""} ${cls}`}>
              {EXPLAIN[lang]}
              <span>{pc.pros.length ? <span className="text-ink-2">{pcWords(lang, pc.pros.length, pc.cons.length).pros}</span> : null}{pc.pros.length && pc.cons.length ? " · " : null}{pc.cons.length ? <span className="text-rose">{pcWords(lang, pc.pros.length, pc.cons.length).cons}</span> : null}</span>
            </button>
          );
        };
        const detail = ({ o, v, yr, pc }: R) => (
          <div className="grid gap-4 lg:grid-cols-2 [&>*]:min-w-0">
            <div className="rounded-xl border border-line bg-white/[0.02] p-4">
              <div className="text-sm font-bold">{v.name} · {o.coin} · {pct(o.apr)}</div>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {([[DWMY[lang][0], 365], [DWMY[lang][1], 52], [DWMY[lang][2], 12], [DWMY[lang][3], 1]] as const).map(([k, n]) => (
                  <div key={k} className="rounded-lg bg-white/[0.04] px-3 py-2"><div className="text-sm font-normal text-ink-3">{k}</div>
                    <div className="text-base font-bold tabular-nums text-ink">+{fmtCoin(Math.min(yr / n, onceCap(o, yr)))} {o.coin}</div>
                    {price && !STABLE.test(o.coin) ? <div className="text-sm tabular-nums text-ink-3">≈ {fmtUsd(Math.min(yr / n, onceCap(o, yr)) * price)}</div> : null}</div>
                ))}
              </div>
              <div className="mt-2 text-sm tabular-nums text-ink-3">{COLS[lang].limits}: {limits(o)}</div>
            </div>
            <div className="flex flex-col gap-4 rounded-xl border border-line bg-white/[0.02] p-4">
              <ProsCons lang={lang} pc={pc} max={10} />
              <div className="mt-auto flex flex-wrap gap-2"><a href={o.url} target="_blank" rel="noopener" className="btn btn-primary h-11 px-4 text-sm">{A.open} {v.name} ↗</a></div>
            </div>
          </div>
        );
        if (!rows.length) return null;
        return (
          <>
            {/* phone: rows (audit 07.12, wave 3) — logo · exchange + one grey line · income on the typed amount; tap for details */}
            <ul className={`mt-3 sm:hidden ${ROW_LIST}`}>
              {rows.map((r, ri) => (
                <OfferRow key={r.key} id={`earn-${r.key}`} tour={ri === 0 ? "earn-cols" : undefined} actTour={ri === 0 ? "earn-actions" : undefined}
                  open={openId === r.key} onToggle={() => setOpenId(openId === r.key ? null : r.key)}
                  logo={<VenueLogo v={r.v} size={40} />} name={r.v.name}
                  badge={r.o.newUsers ? <RowTag tone="amber">{A.newUsers}</RowTag> : r.top ? <RowTag>{BEST_SHORT[lang]}</RowTag> : undefined}
                  line={<>{pct(r.o.apr)}{r.o.aprMax ? ` (${A.upTo} ${pct(r.o.aprMax)})` : ""} · {A.type[r.o.type]}{r.o.days ? ` · ${r.o.days} ${A.days}` : ""}</>}
                  value={under(r) ? <span className="text-sm font-bold text-amber">{under(r)}</span> : r.yr > 0 ? `+${fmtCoin(termInc(r).v)}` : "—"}
                  tone={r.yr > 0 ? "text-lime" : "text-ink-3"}
                  valueSub={r.yr > 0 && !under(r) ? `${r.o.coin} ${r.o.days && r.o.days < 30 ? `${MO[lang].per} ${r.o.days} ${A.days}` : MO[lang].mo}` : undefined}>
                  {detail(r)}
                </OfferRow>
              ))}
            </ul>
            {/* table */}
            <div className="mt-3 overflow-x-auto rounded-2xl border border-line max-sm:hidden">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead data-tour="earn-cols" className="bg-white/[0.03] text-sm font-bold text-ink-3">
                  <tr>
                    <th className="px-4 py-3">{COLS[lang].ex}</th>
                    <th className="px-4 py-3 text-right"><Term k="apr" lang={lang} align="right">APR</Term></th>
                    <th className="px-4 py-3 text-right">{COLS[lang].income}</th>
                    <th className="px-4 py-3 text-right">{COLS[lang].limits}</th>
                    <th className="px-4 py-3"><span className="sr-only">{({ uk: "Посилання", en: "Link", ru: "Ссылка" } as const)[lang]}</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rows.map((r, ri) => {
                    const open = openId === r.key;
                    return (
                      <Fragment key={r.key}>
                        <tr className={`hover:bg-white/[0.025] ${open ? "bg-white/[0.025]" : ""}`}>
                          <td className="px-4 py-3">{nameCell(r)}</td>
                          <td className="px-4 py-3 text-right">{aprCell(r.o)}</td>
                          <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">
                            {r.yr > 0 ? <>
                              <div className="text-base font-bold text-lime">+{fmtCoin(termInc(r).v)} {r.o.coin}<span className="text-sm font-normal text-ink-3">{termInc(r).s}</span></div>
                              {onceCap(r.o, r.yr) === Infinity ? <div className="text-sm text-ink-3">{fmtCoin(r.yr)} {r.o.coin}{C.yr}{usdOf(r.yr)}</div> : null}
                            </> : under(r) ? <span className="text-sm font-bold text-amber">{under(r)}</span> : <span className="text-ink-3">—</span>}
                          </td>
                          <td className="px-4 py-3 text-right text-sm tabular-nums text-ink-2">{limits(r.o)}</td>
                          <td data-tour={ri === 0 ? "earn-actions" : undefined} className="px-4 py-3 text-right"><div className="flex justify-end gap-2">
                            {pcButton(r, "whitespace-nowrap")}
                            <a href={r.o.url} target="_blank" rel="noopener" className="btn btn-ghost h-11 px-3 text-sm">{A.open} ↗</a>
                          </div></td>
                        </tr>
                        {open && <tr className="bg-white/[0.025]"><td colSpan={5} className="px-4 pb-4 pt-1">{detail(r)}</td></tr>}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        );
      })()}

    </div>
  );
}
