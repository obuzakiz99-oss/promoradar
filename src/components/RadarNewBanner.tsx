"use client";
import type { Locale } from "@/lib/i18n";
import { withBase } from "@/lib/base";
import { useRadarNew } from "@/lib/radar-new";

const T: Record<Locale, { t: (n: number) => string; go: string }> = {
  uk: { t: (n) => `З вашого минулого візиту: ${n} ${n % 10 === 1 && n % 100 !== 11 ? "нова акція" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "нові акції" : "нових акцій"} за вашим радаром`, go: "Переглянути" },
  en: { t: (n) => `Since your last visit: ${n} new ${n === 1 ? "promo" : "promos"} matching your radar`, go: "See them" },
  ru: { t: (n) => `С вашего прошлого визита: ${n} ${n % 10 === 1 && n % 100 !== 11 ? "новая акция" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "новые акции" : "новых акций"} по вашему радару`, go: "Смотреть" },
};

/** 24.12 (owner's audit brief 2.3): the home page says what is new for this reader — only once they set up «Мій радар». */
export function RadarNewBanner({ lang }: { lang: Locale }) {
  const n = useRadarNew();
  if (!n) return null;
  return (
    <div className="mx-auto max-w-7xl px-4 pb-4 sm:px-6">
      <a href={withBase(`/${lang}/my/#radar`)} data-track="radar-new" className="flex min-h-12 items-center gap-3 rounded-2xl border border-lime/40 bg-lime/[0.06] px-4 py-2 hover:border-lime/70">
        <span className="grid min-w-7 place-items-center rounded-full bg-lime px-1.5 text-sm font-bold leading-7 text-on-accent">{n}</span>
        <span className="min-w-0 flex-1 text-sm font-bold text-ink">{T[lang].t(n)}</span>
        <span className="text-sm font-bold text-ink-2">{T[lang].go} →</span>
      </a>
    </div>
  );
}
