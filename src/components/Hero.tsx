import type { Dict, Locale } from "@/lib/i18n";
import { LiveStatus } from "./LiveLine";
import type { Venue } from "@/lib/types";
import { RadarPicker, type RadarItem } from "./RadarPicker";

/**
 * audit 07.12 (wave 2): phone first — a newcomer from TikTok gets the promise (h1), one line, one button (the 4-question
 * quiz) and a quiet "Усі акції ↓"; the first «Можна почати сьогодні» card starts on the first screen. The 3 stat boxes, the
 * Telegram button and the tour link left the first screen (the tour link is under the promo list, Telegram in the footer),
 * the "every 30 min" badge and the freshness line are one line (LiveStatus). Desktop keeps the radar on the right.
 */
/* audit 07.12 (wave 3): h1 without lime/gradient words. */
export function Hero({ t, radar, radarVenues, venueBase, quiz, learn, live }: {
  t: Dict; radar: RadarItem[]; radarVenues: Record<string, Venue>; venueBase: string; quiz: string;
  learn?: { href: string; label: string }; live: { at: number; newDay: number; lang: Locale };
}) {
  return (
    <section className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 pb-2 pt-5 sm:px-6 md:pt-10 lg:grid-cols-[1.15fr_0.85fr] lg:pb-6">
      <div className="animate-fade-up">
        <LiveStatus at={live.at} newDay={live.newDay} lang={live.lang} text={t.hero.kicker} />
        {/* ≤ 4 lines at 390 px in uk/en/ru */}
        <h1 className="mt-3 font-display text-[1.625rem] font-semibold leading-[1.1] tracking-[-0.02em] min-[400px]:text-[1.75rem] sm:text-5xl md:mt-4 lg:text-[2.75rem]">
          {t.hero.title1}
          <br />
          <span>{t.hero.title2}</span>
        </h1>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-ink-2 sm:text-lg md:mt-4">{t.hero.sub}</p>
        <a href={quiz} className="btn btn-primary mt-4 h-12 px-5 text-base md:mt-6 md:px-6">
          {t.hero.cta}
          <svg className="size-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M3 10a.75.75 0 0 1 .75-.75h10.64l-3.22-3.22a.75.75 0 1 1 1.06-1.06l4.5 4.5a.75.75 0 0 1 0 1.06l-4.5 4.5a.75.75 0 1 1-1.06-1.06l3.22-3.22H3.75A.75.75 0 0 1 3 10Z" clipRule="evenodd" /></svg>
        </a>
        {/* two quiet links on one line under the one button */}
        <div className="mt-1 flex flex-wrap items-center gap-x-5 md:mt-2">
          <a href="#promos" className="inline-flex min-h-11 items-center text-sm font-bold text-ink-2 underline decoration-line-2 underline-offset-4 hover:text-ink">{t.hero.all}</a>
          {learn && <a href={learn.href} className="inline-flex min-h-11 items-center text-sm font-bold text-ink-2 hover:text-ink hover:underline">{learn.label}</a>}
        </div>
      </div>

      <div data-tour="radar" className="hidden animate-fade-up md:block">
        <RadarPicker items={radar} venues={radarVenues} labels={t.hero.radar} catLabels={t.cat} venueBase={venueBase} />
      </div>
    </section>
  );
}
