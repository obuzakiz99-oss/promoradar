import { alt, withOg } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDict, isLocale } from "@/lib/i18n";
import { PageHeader } from "@/components/PageHeader";
import { withBase } from "@/lib/base";
import { Footer } from "@/components/Sections";
import { Icon } from "@/components/Icon";
import { getPromos } from "@/lib/promos";
import { slugOf } from "@/lib/slug";
import { DEALS, DL, adMaxIn, dayLabel, dealEnded } from "@/lib/deal";

/**
 * «Акція дня» — full breakdown (owner 17.12). Everything here comes from src/config/deal.json, written by hand from the
 * exchange's official rules page; nothing is filled in automatically. An ended deal stays readable with a notice.
 */
type Params = Promise<{ lang: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const d = DEALS[0], L = DL[lang];
  return withOg({ alternates: alt(lang, "/deal"), title: d ? `${L.title}: ${d[lang].title}` : L.title, description: d ? d[lang].hook : L.sub });
}

export default async function DealPage({ params }: { params: Params }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang), L = DL[lang], d = DEALS[0];
  const { promos, fetchedAt } = await getPromos(lang);
  if (!d) notFound();
  const T = d[lang], p = promos.find((x) => x.id === d.promoId), ended = dealEnded(d, fetchedAt);
  const h2 = "text-xl font-bold tracking-tight";
  return (
    <>
      <main className="mx-auto max-w-4xl px-4 pb-20 pt-10 sm:px-6">
        <PageHeader lang={lang} title={L.title} sub={L.sub} />
        {ended && <p className="mt-6 rounded-2xl border border-amber/30 bg-amber/[0.06] px-4 py-3 text-sm font-bold text-amber">{L.ended}</p>}

        <article className="mt-8">
          <p className="text-xs font-bold uppercase tracking-wide text-lime">{L.kicker} · {dayLabel(d.date, lang)}</p>
          <h2 className="mt-2 text-2xl font-bold leading-snug sm:text-3xl">{T.title}</h2>
          <p className="mt-3 text-base leading-relaxed text-ink-2">{T.hook}</p>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-line bg-surface p-5">
              <p className="text-sm text-ink-3">{L.ad}</p>
              <p className="mt-1 font-mono text-3xl font-bold text-ink-3 line-through decoration-ink-3/60">{adMaxIn(d, lang)}</p>
            </div>
            <div className="rounded-2xl border border-lime/40 bg-surface p-5">
              <p className="text-sm text-ink-3">{L.real}</p>
              <p className="mt-1 font-mono text-3xl font-bold text-lime">≈ ${d.real}</p>
            </div>
          </div>

          <ul className="mt-5 space-y-2 text-sm text-ink-2">
            <li className="flex items-start gap-2"><Icon name="shield" className="mt-0.5 size-4 shrink-0 text-ink-3" /> <span>{L.checked}: {dayLabel(d.checked, lang)}</span></li>
            <li className="flex items-start gap-2"><Icon name="globe" className="mt-0.5 size-4 shrink-0 text-ink-3" /> <span>{L.uaLabel}: <b className="text-ink">{L.ua[d.ua]}</b>. {T.uaNote}</span></li>
            {(d.starts || d.ends) && <li className="flex items-start gap-2"><Icon name="clock" className="mt-0.5 size-4 shrink-0 text-ink-3" /> <span>{L.dates}: {d.starts ? dayLabel(d.starts, lang) : ""} — {d.ends ? dayLabel(d.ends, lang) : ""} (UTC)</span></li>}
          </ul>

          <section className="mt-10">
            <h2 className={h2}>{L.why}</h2>
            <ol className="mt-4 space-y-3">
              {T.why.map((w, i) => (
                <li key={i} className="flex gap-3 text-base leading-relaxed text-ink-2">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-line text-xs font-bold text-ink">{i + 1}</span>
                  <span>{w}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mt-10">
            <h2 className={h2}>{L.calc}</h2>
            <div className="mt-4 overflow-x-auto rounded-2xl border border-line">
              <table className="w-full text-left text-sm">
                <tbody>
                  {T.calc.map(([a, b]) => (
                    <tr key={a} className="border-b border-line last:border-0">
                      <td className="px-4 py-3 text-ink-2">{a}</td>
                      <td className="px-4 py-3 text-right font-bold text-ink">{b}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mt-10">
            <h2 className={h2}>{L.cost}</h2>
            <p className="mt-3 text-base leading-relaxed text-ink-2">{T.cost}</p>
            <h2 className={`${h2} mt-8`}>{L.realHow}</h2>
            <p className="mt-3 text-base leading-relaxed text-ink-2">{T.realWhy}</p>
          </section>

          <section className="mt-10 rounded-3xl border border-lime/30 bg-lime/[0.04] p-5 sm:p-7">
            <h2 className={h2}>{L.verdict}</h2>
            <p className="mt-3 text-base leading-relaxed text-ink">{T.verdict}</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div><p className="text-sm font-bold text-lime">{L.suits}</p><p className="mt-1 text-sm text-ink-2">{T.suits}</p></div>
              <div><p className="text-sm font-bold text-amber">{L.notFor}</p><p className="mt-1 text-sm text-ink-2">{T.notFor}</p></div>
            </div>
          </section>

          <section className="mt-10">
            <h2 className={h2}>{L.risks}</h2>
            <ul className="mt-3 space-y-2">
              {T.risks.map((r) => <li key={r} className="flex gap-2 text-base text-ink-2"><span className="text-amber">•</span> {r}</li>)}
            </ul>
          </section>

          <div className="mt-10 flex flex-wrap gap-3">
            <a href={d.rules} target="_blank" rel="noopener noreferrer" className="btn btn-primary h-12 px-6 text-base">{L.rules} ({d.venue}) ↗</a>
            {p && <a href={withBase(`/${lang}/p/${slugOf(p)}/`)} className="btn btn-ghost h-12 px-6 text-base">{L.card} →</a>}
          </div>
          <p className="mt-6 text-sm text-ink-3">{L.note}</p>
        </article>
      </main>
      <Footer t={t} fetchedAt={fetchedAt} lang={lang} />
    </>
  );
}
