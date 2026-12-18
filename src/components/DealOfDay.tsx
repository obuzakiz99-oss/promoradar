import type { Locale } from "@/lib/i18n";
import { withBase } from "@/lib/base";
import { DL, adMaxIn, currentDeal, dayLabel } from "@/lib/deal";
import { Icon } from "./Icon";

/** Home block «Акція дня» (owner 17.12): compact — the promise, the realistic number, Ukraine status, link to the breakdown. */
export function DealOfDay({ lang, now }: { lang: Locale; now: number }) {
  const d = currentDeal(now);
  if (!d) return null;
  const L = DL[lang], T = d[lang];
  return (
    <section aria-labelledby="deal-h" className="mx-auto max-w-7xl px-4 pb-14 sm:px-6">
      <a href={withBase(`/${lang}/deal/`)} className="group block rounded-3xl border border-lime/30 bg-lime/[0.04] p-5 transition-colors hover:border-lime/60 sm:p-7">
        <p className="text-xs font-bold uppercase tracking-wide text-lime">{L.kicker} · {dayLabel(d.date, lang)}</p>
        <div className="mt-3 grid gap-5 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <div>
            <h2 id="deal-h" className="text-xl font-bold leading-snug sm:text-2xl">{T.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-2 sm:text-base">{T.hook}</p>
            <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-3">
              <span className="inline-flex items-center gap-1.5"><Icon name="shield" className="size-4" /> {L.checked} {dayLabel(d.checked, lang)}</span>
              <span className="inline-flex items-center gap-1.5"><Icon name="globe" className="size-4" /> {L.uaLabel}: {L.ua[d.ua]}</span>
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-line bg-surface p-4">
              <p className="text-sm text-ink-3">{L.ad}</p>
              <p className="mt-1 font-mono text-xl font-bold text-ink-3 line-through decoration-ink-3/60 sm:text-2xl">{adMaxIn(d, lang)}</p>
            </div>
            <div className="rounded-2xl border border-lime/40 bg-surface p-4">
              <p className="text-sm text-ink-3">{L.real}</p>
              <p className="mt-1 font-mono text-xl font-bold text-lime sm:text-2xl">≈ ${d.real}</p>
            </div>
            <span className="col-span-2 inline-flex min-h-11 items-center justify-end text-sm font-bold text-ink group-hover:text-lime">{L.more} →</span>
          </div>
        </div>
      </a>
    </section>
  );
}
