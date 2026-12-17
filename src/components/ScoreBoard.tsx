"use client";
import { compactUsd, num, plural } from "@/lib/format";
import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n";
import type { Country, ScoreRow } from "@/lib/scorecards";
import { VenueLogo } from "./VenueLogo";

type Key = "score" | "promos" | "poolUsd" | "perUserMedian" | "entryMedian" | "noDepositPct" | "launchpools" | "usdtEarn";

const TX: Record<Locale, {
  country: string; any: string; ua: string; eu: string; cols: Record<Key, string>; kyc: string; newUsers: string; hidden: (n: number) => string;
  none: string; promos: string; open: string; how: string;
}> = {
  uk: {
    country: "Країна", any: "Будь-яка", ua: "Україна", eu: "ЄС",
    cols: { score: "Бал", promos: "Акцій", poolUsd: "Фонди", perUserMedian: "Реально на 1 людину (медіана)", entryMedian: "Поріг (медіана)", noDepositPct: "Без вкладень", launchpools: "Launchpool", usdtEarn: "USDT Earn" },
    kyc: "KYC у правилах", newUsers: "лише для нових", hidden: (n) => `${n} ${plural(n, "uk", "promo")} не для цієї країни`, none: "—", promos: "акцій", open: "Акції біржі →",
    how: "Бал 0–100: кількість акцій (35%), скільки реально отримає одна людина за нашою оцінкою, а не рекламне «до» (30%), наскільки низький поріг (20%), частка акцій без вкладень (10%), Launchpool і ставка USDT Earn (5%). Медіани — лише якщо є щонайменше 3 акції з такими даними, інакше «—» і нейтральний бал. «Реально на 1 людину» — лише бонуси, конкурси й аірдропи: відсотки Earn рахуються окремо (колонка USDT Earn). «—» у фондах означає, що фонд не вказано. Період — акції, що діють зараз. Рахується автоматично з поточних акцій — без платних місць.",
  },
  en: {
    country: "Country", any: "Any", ua: "Ukraine", eu: "EU",
    cols: { score: "Score", promos: "Promos", poolUsd: "Pools", perUserMedian: "Realistic per person (median)", entryMedian: "Entry (median)", noDepositPct: "No deposit", launchpools: "Launchpool", usdtEarn: "USDT Earn" },
    kyc: "KYC in rules", newUsers: "new users only", hidden: (n) => `${n} promos not for this country`, none: "—", promos: "promos", open: "Exchange promos →",
    how: "Score 0–100: number of promos (35%), what one person realistically gets by our estimate, not the advertised \"up to\" (30%), how low the entry is (20%), share of no-deposit promos (10%), Launchpools and USDT Earn rate (5%). Medians need at least 3 promos with that data, otherwise \"—\" and a neutral score. \"Realistic per person\" covers bonuses, contests and airdrops only: Earn interest is counted separately (USDT Earn column). \"—\" under pools means no pool is stated. Period: promos running now. Calculated automatically from current promos — no paid placements.",
  },
  ru: {
    country: "Страна", any: "Любая", ua: "Украина", eu: "ЕС",
    cols: { score: "Балл", promos: "Акций", poolUsd: "Фонды", perUserMedian: "Реально на 1 человека (медиана)", entryMedian: "Порог (медиана)", noDepositPct: "Без вложений", launchpools: "Launchpool", usdtEarn: "USDT Earn" },
    kyc: "KYC в правилах", newUsers: "только для новых", hidden: (n) => `${n} ${plural(n, "ru", "promo")} не для этой страны`, none: "—", promos: "акций", open: "Акции биржи →",
    how: "Балл 0–100: количество акций (35%), сколько реально получит один человек по нашей оценке, а не рекламное «до» (30%), насколько низкий порог (20%), доля акций без вложений (10%), Launchpool и ставка USDT Earn (5%). Медианы — только если есть минимум 3 акции с такими данными, иначе «—» и нейтральный балл. «Реально на 1 человека» — только бонусы, конкурсы и аирдропы: проценты Earn считаются отдельно (колонка USDT Earn). «—» в фондах значит, что фонд не указан. Период — акции, которые действуют сейчас. Считается автоматически по текущим акциям — без платных мест.",
  },
};

// audit 11.12 (texts): /uk/exchanges/ printed "$8.0M", "$4.5K", "max $5.0K", "1.2%" — the shared locale formatters now
// ("$8 млн", "$4,5 тис.", "макс.", "1,2%")
const MAX = { uk: "макс.", en: "max", ru: "макс." } as const;

export function ScoreBoard({ data, lang, venueBase }: { data: Record<Country, ScoreRow[]>; lang: Locale; venueBase: string }) {
  const T = TX[lang];
  const usd = (x?: number) => (x === undefined ? undefined : compactUsd(x, lang));
  // 17.12: a sum of 0 means "no pool stated", not "$0"; each median says how many promos it is taken from
  const pool = (x: number) => (x > 0 ? usd(x) : undefined);
  const ofN = (n: number) => <span className="block text-sm text-ink-3">{N_OF[lang](n)}</span>;
  const [c, setC] = useState<Country>(lang === "uk" ? "ua" : "any");
  const [sort, setSort] = useState<Key>("score");
  useEffect(() => { try { const s = localStorage.getItem("pr:country"); if (s === "any" || s === "ua" || s === "eu") setC(s); } catch { /* blocked */ } }, []);
  const pick = (x: Country) => { setC(x); try { localStorage.setItem("pr:country", x); } catch { /* blocked */ } };
  const val = (r: ScoreRow) => (sort === "entryMedian" ? -(r.entryMedian ?? 1e12) : (r[sort] as number | undefined) ?? -1);
  const rows = [...data[c]].sort((a, b) => val(b) - val(a));
  // Columns filled for fewer than a quarter of the exchanges are noise (mostly "—"): hide them until the data fills in.
  const filled = (k: "launchpools" | "usdtEarn") => rows.filter((r) => (r[k] ?? 0) > 0).length >= rows.length / 4;
  const show: Record<Key, boolean> = { score: true, promos: true, poolUsd: true, perUserMedian: true, entryMedian: true, noDepositPct: true, launchpools: filled("launchpools"), usdtEarn: filled("usdtEarn") };
  const keys = (Object.keys(T.cols) as Key[]).filter((k) => show[k]);
  const arrow = (k: Key) => (k === "entryMedian" ? " ↑" : " ↓"); // entry sorts low → high

  const Th = ({ k, className = "" }: { k: Key; className?: string }) => (
    <th className={`px-3 py-2 text-right ${className}`} aria-sort={sort === k ? (k === "entryMedian" ? "ascending" : "descending") : undefined}>
      <button type="button" onClick={() => setSort(k)} className={`inline-flex min-h-8 items-center text-sm font-bold ${sort === k ? "text-lime" : "text-ink-3 hover:text-ink"}`}>{T.cols[k]}{sort === k ? arrow(k) : ""}</button>
    </th>
  );

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-ink-3">{T.country}:</span>
        {(["any", "ua", "eu"] as Country[]).map((x) => (
          <button key={x} type="button" onClick={() => pick(x)} aria-pressed={c === x}
            className={`h-9 rounded-xl border px-3 text-sm font-bold ${c === x ? "border-lime/60 bg-white/5 text-ink" : "border-line bg-white/[0.02] text-ink-2 hover:text-ink"}`}>{T[x]}</button>
        ))}
      </div>

      {/* audit 07.12 (wave 3): sentence-case 14px headers and labels; score neutral; lime only marks the active sort / filter */}
      {/* desktop table */}
      <div className="mt-5 hidden overflow-x-auto rounded-2xl border border-line lg:block">
        <table className="w-full text-sm">
          <thead className="bg-white/[0.03]">
            <tr>
              <th className="px-3 py-2 text-left text-sm font-normal text-ink-3">#</th>
              <th className="px-3 py-2 text-left text-sm font-normal text-ink-3"></th>
              {keys.map((k) => <Th key={k} k={k} />)}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.venue.id} className="border-t border-line hover:bg-white/[0.02]">
                <td className="px-3 py-3 font-mono text-ink-3">{i + 1}</td>
                <td className="px-3 py-3">
                  <a href={`${venueBase}${r.venue.id}/`} className="flex items-center gap-2.5 font-bold hover:text-ink-2">
                    <VenueLogo v={r.venue} size={28} rounded="rounded-lg" /> {r.venue.name}
                  </a>
                  <div className="mt-1 flex flex-wrap gap-1.5 pl-[38px] text-sm">
                    {r.kycPct !== undefined && <span className="rounded bg-white/5 px-1.5 py-0.5 text-ink-3">{T.kyc} {r.kycPct}%</span>}
                    {r.newUsersPct > 0 && <span className="rounded bg-white/5 px-1.5 py-0.5 text-ink-2">{r.newUsersPct}% {T.newUsers}</span>}
                    {r.hidden > 0 && <span className="rounded bg-amber/10 px-1.5 py-0.5 text-amber">{T.hidden(r.hidden)}</span>}
                  </div>
                </td>
                <td className="px-3 py-3 text-right"><span className="rounded-lg bg-white/5 px-2 py-1 font-mono font-bold text-ink">{r.score}</span></td>
                <td className="px-3 py-3 text-right font-mono">{r.promos}</td>
                <td className="px-3 py-3 text-right font-mono">{pool(r.poolUsd) ?? T.none}</td>
                <td className="px-3 py-3 text-right font-mono">{usd(r.perUserMedian) ?? T.none}{r.perUserMedian !== undefined && ofN(r.perUserN)}{r.perUserMax ? <span className="block text-sm text-ink-3">{MAX[lang]} {usd(r.perUserMax)}</span> : null}</td>
                <td className="px-3 py-3 text-right font-mono">{r.entryMedian === undefined ? T.none : r.entryMedian === 0 ? "$0" : usd(r.entryMedian)}{r.entryMedian !== undefined && ofN(r.entryN)}</td>
                <td className="px-3 py-3 text-right font-mono">{r.noDepositPct}%</td>
                {show.launchpools && <td className="px-3 py-3 text-right font-mono">{r.launchpools || T.none}</td>}
                {show.usdtEarn && <td className="px-3 py-3 text-right font-mono">{r.usdtEarn ? `${num(r.usdtEarn, lang, 1)}%` : T.none}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* phone cards */}
      <div className="mt-5 grid gap-3 lg:hidden">
        <div className="scroll-x -mx-1 flex gap-1.5 px-1 md:flex-wrap">
          {keys.map((k) => (
            <button key={k} type="button" onClick={() => setSort(k)} aria-pressed={sort === k} className={`h-8 shrink-0 rounded-lg px-2.5 text-sm font-bold ${sort === k ? "bg-lime text-on-accent" : "bg-white/[0.05] text-ink-2"}`}>{T.cols[k]}</button>
          ))}
        </div>
        {rows.map((r, i) => (
          <a key={r.venue.id} href={`${venueBase}${r.venue.id}/`} className="card p-4">
            <div className="flex items-center gap-3">
              <span className="font-mono text-sm text-ink-3">{i + 1}</span>
              <VenueLogo v={r.venue} size={32} rounded="rounded-lg" />
              <span className="font-bold">{r.venue.name}</span>
              <span className="ml-auto rounded-lg bg-white/5 px-2 py-1 font-mono font-bold text-ink">{r.score}</span>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center font-mono text-sm">
              <div><div className="text-sm text-ink-3">{T.cols.promos}</div>{r.promos}</div>
              <div><div className="text-sm text-ink-3">{T.cols.perUserMedian}</div>{usd(r.perUserMedian) ?? T.none}</div>
              <div><div className="text-sm text-ink-3">{T.cols.entryMedian}</div>{r.entryMedian === undefined ? T.none : r.entryMedian === 0 ? "$0" : usd(r.entryMedian)}</div>
              <div><div className="text-sm text-ink-3">{T.cols.poolUsd}</div>{pool(r.poolUsd) ?? T.none}</div>
              <div><div className="text-sm text-ink-3">{T.cols.noDepositPct}</div>{r.noDepositPct}%</div>
              {show.usdtEarn && <div><div className="text-sm text-ink-3">{T.cols.usdtEarn}</div>{r.usdtEarn ? `${num(r.usdtEarn, lang, 1)}%` : T.none}</div>}
            </div>
            {(r.kycPct !== undefined || r.hidden > 0) && (
              <div className="mt-2 flex flex-wrap gap-1.5 text-sm">
                {r.kycPct !== undefined && <span className="rounded bg-white/5 px-1.5 py-0.5 text-ink-3">{T.kyc} {r.kycPct}%</span>}
                {r.hidden > 0 && <span className="rounded bg-amber/10 px-1.5 py-0.5 text-amber">{T.hidden(r.hidden)}</span>}
              </div>
            )}
          </a>
        ))}
      </div>
      <p className="mt-5 max-w-3xl text-xs leading-relaxed text-ink-3">{T.how}</p>
    </div>
  );
}// "з 1 акції / з 3 акцій / з 21 акції" — genitive after з / из: singular for …1 (not 11), plural otherwise
const gen1 = (n: number) => n % 10 === 1 && n % 100 !== 11;
const N_OF: Record<Locale, (n: number) => string> = {
  uk: (n) => `з ${n} ${gen1(n) ? "акції" : "акцій"}`,
  en: (n) => `of ${n} promo${n === 1 ? "" : "s"}`,
  ru: (n) => `из ${n} ${gen1(n) ? "акции" : "акций"}`,
};

