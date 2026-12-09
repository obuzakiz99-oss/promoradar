import { earnYear } from "@/lib/earn-calc";
import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import type { EarnOffer } from "@/lib/earn";
import { VENUES, venueOf } from "@/config/site";
import { num } from "@/lib/format";
import { VenueLogo } from "./VenueLogo";
import { AutoTerms } from "./AutoTerms";
import { ROW_LIST, ROW_NUM } from "./rowtext";

/**
 * "Найпростіший спосіб — USDT у гнучкий Earn" (owner 27.11: the beginners' tab should show the easiest things to do):
 * the three best flexible USDT rates on big, known exchanges, no new-user-only or capped teaser rates, in plain words.
 */
const BIG = new Set(["binance", "bybit", "okx", "bitget", "kucoin", "gate", "mexc", "htx", "kraken", "bingx", "whitebit"]);
const TX: Record<Locale, { h: string; sub: string; per: (x: string) => string; all: string }> = {
  uk: { h: "Найпростіший спосіб: USDT у гнучкий Earn", sub: "Як депозит у банку: кладете USDT (≈ $1 за монету), відсотки капають щодня, забрати можна будь-коли. Ставка може змінюватися.", per: (x) => `$1 000 → ≈ +$${x} за місяць`, all: "Усі ставки Earn →" },
  en: { h: "The easiest way: USDT in flexible Earn", sub: "Like a bank deposit: put in USDT (≈ $1 per coin), interest every day, withdraw any time. The rate can change.", per: (x) => `$1,000 → ≈ +$${x} a month`, all: "All Earn rates →" },
  ru: { h: "Самый простой способ: USDT в гибкий Earn", sub: "Как депозит в банке: кладёте USDT (≈ $1 за монету), проценты капают каждый день, забрать можно в любой момент. Ставка может меняться.", per: (x) => `$1 000 → ≈ +$${x} в месяц`, all: "Все ставки Earn →" },
};

// audit 07.12: the card showed the base rate ("Bitget · 3,5 %") next to income from the boosted tier (5,5 % on the first
// 300K USDT → "+$4,6", while 3,5 % gives $2,9). Rate, income and the pick per exchange now all come from what $1 000 earns.
const SUM = 1000;
const rateOn = (o: EarnOffer) => (earnYear(o, SUM) / SUM) * 100;

/** The best flexible USDT rate per big exchange (no new-user-only or capped teaser rates), best first. */
// audit 07.12 (wave 2): shared with the home block «Можна почати сьогодні» (EasyStart), which fills its 3 cards from here
export function bestFlexUsdt(offers: EarnOffer[]): Array<EarnOffer & { rate: number; month: number }> {
  const best = new Map<string, EarnOffer>();
  for (const o of offers) {
    if (o.coin !== "USDT" || o.type !== "flexible" || !BIG.has(o.exchange) || !VENUES[o.exchange] || o.newUsers || !(o.apr > 0) || o.apr > 30) continue;
    if (o.minAmount && o.minAmount > 1000) continue;
    const prev = best.get(o.exchange);
    if (!prev || rateOn(o) > rateOn(prev)) best.set(o.exchange, o);
  }
  return [...best.values()].sort((a, b) => rateOn(b) - rateOn(a)).map((o) => ({ ...o, rate: rateOn(o), month: Math.round(earnYear(o, SUM) / 12 * 10) / 10 }));
}

export function EasyEarn({ offers, lang }: { offers: EarnOffer[]; lang: Locale }) {
  const top = bestFlexUsdt(offers).slice(0, 3);
  if (!top.length) return null;
  const T = TX[lang];
  // audit 07.12 (wave 3): rows, not boxes (rule 7); no emoji in the heading, no lime wash on the block (rule 1)
  return (
    <section className="mt-12 rounded-2xl border border-line bg-white/[0.02] p-5 sm:p-6">
      <h2 className="font-sans text-xl font-bold tracking-tight sm:text-2xl"><AutoTerms text={T.h} lang={lang} /></h2>
      <p className="mt-1 max-w-2xl text-sm text-ink-2"><AutoTerms text={T.sub} lang={lang} /></p>
      <ul className={`mt-4 ${ROW_LIST}`}>
        {top.map((o) => (
          <li key={o.exchange}>
            <Link href={`/${lang}/earn/?ex=${o.exchange}`} className="flex min-h-16 items-center gap-3 px-1 py-3 hover:bg-white/[0.025]">
              <VenueLogo v={venueOf(o.exchange)} size={40} />
              <span className="min-w-0 flex-1">
                <span className="block font-bold text-ink">{VENUES[o.exchange].name}</span>
                <span className="mt-0.5 block text-sm text-ink-3">{T.per(num(Math.round(earnYear(o, SUM) / 12 * 10) / 10, lang, 1)) /* audit 28.11: boosted tier counts */}</span>
              </span>
              <span className={`shrink-0 text-lime ${ROW_NUM}`}>{num(rateOn(o), lang)}%</span>
            </Link>
          </li>
        ))}
      </ul>
      <Link href={`/${lang}/earn/`} className="mt-4 inline-flex min-h-11 items-center text-sm font-bold text-ink underline underline-offset-4 hover:text-ink-2">{T.all}</Link>
    </section>
  );
}
