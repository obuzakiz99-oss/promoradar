import type { Locale } from "@/lib/i18n";
import type { Promo } from "@/lib/types";
import type { EarnOffer } from "@/lib/earn";
import { VENUES } from "@/config/site";
import { topVenues } from "@/lib/promos";
import { withBase } from "@/lib/base";
import { num } from "@/lib/format";
import { bestFlexUsdt } from "./EasyEarn";
import { VenueLogo } from "./VenueLogo";

/**
 * 17.12 (owner's second redesign brief): two small teasers under the featured promos instead of the old big blocks —
 * «Можна почати сьогодні» as ONE line (the best plain USDT Earn rate, real exchange data) and a mini exchange radar
 * (6 exchanges with the most open promos) that leads to the full ranking. No numbers that the linked pages don't show.
 */
const TX: Record<Locale, { today: string; earn: (ex: string, rate: string, mo: string) => string; earnMore: string; radar: string; radarMore: string}> = {
  uk: { today: "Можна почати сьогодні", earn: (ex, r, m) => `${ex}: ${r}% річних на USDT без блокування — це ≈ $${m} на місяць з $1 000`, earnMore: "Усі ставки Earn →", radar: "Радар бірж", radarMore: "Повний рейтинг бірж →" },
  en: { today: "Start today", earn: (ex, r, m) => `${ex}: ${r}% a year on USDT, no lock-up — about $${m} a month on $1,000`, earnMore: "All Earn rates →", radar: "Exchange radar", radarMore: "Full exchange ranking →" },
  ru: { today: "Можно начать сегодня", earn: (ex, r, m) => `${ex}: ${r}% годовых на USDT без блокировки — это ≈ $${m} в месяц с $1 000`, earnMore: "Все ставки Earn →", radar: "Радар бирж", radarMore: "Полный рейтинг бирж →" },
};

export function HomeQuick({ promos, offers, lang }: { promos: Promo[]; offers?: EarnOffer[]; lang: Locale }) {
  const T = TX[lang];
  const best = offers ? bestFlexUsdt(offers)[0] : undefined;
  const venues = topVenues(promos, 6).filter((v) => VENUES[v.id]);
  const link = "inline-flex min-h-11 items-center text-sm font-bold text-ink-2 underline decoration-line-2 underline-offset-4 hover:text-ink";
  if (!best && !venues.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6">
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {best && (
          <div className="rounded-2xl border border-line p-5">
            <h2 className="text-sm font-bold text-ink-3">{T.today}</h2>
            <p className="mt-2 flex items-center gap-3 text-base font-bold text-ink">
              <VenueLogo v={VENUES[best.exchange]} size={28} />
              <span>{T.earn(VENUES[best.exchange].name, num(Math.round(best.rate * 10) / 10, lang), num(best.month, lang))}</span>
            </p>
            <a href={withBase(`/${lang}/earn/`)} className={`${link} mt-1`}>{T.earnMore}</a>
          </div>
        )}
        {venues.length > 0 && (
          <div className="rounded-2xl border border-line p-5">
            <h2 className="text-sm font-bold text-ink-3">{T.radar}</h2>
            <ul className="mt-2 flex flex-wrap gap-2">
              {venues.map((v) => (
                <li key={v.id}>
                  <a href={withBase(`/${lang}/v/${v.id}/`)} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line px-3 text-sm font-bold text-ink-2 hover:border-line-2 hover:text-ink">
                    <VenueLogo v={v} size={20} /> {v.name}
                  </a>
                </li>
              ))}
            </ul>
            <a href={withBase(`/${lang}/exchanges/`)} className={`${link} mt-1`}>{T.radarMore}</a>
          </div>
        )}
      </div>
    </section>
  );
}
