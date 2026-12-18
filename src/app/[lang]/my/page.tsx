import { fmtLabel } from "@/lib/format";
import { alt, withOg } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDict, isLocale, type Locale } from "@/lib/i18n";
import { TOOLS } from "@/lib/i18n-tools";
import { getPromos } from "@/lib/promos";
import { slugOf } from "@/lib/slug";
import { withBase } from "@/lib/base";
import { MyBoard, type MyPromo } from "@/components/MyBoard";
import { MyRadar, type Need, type RadarPromo } from "@/components/MyRadar";
import type { Promo } from "@/lib/types";
import { endedPromos } from "@/lib/archive";
import { realOf } from "@/lib/titletpl";
import { VENUES } from "@/config/site";
import { VENUE_KYC } from "@/config/venue-facts";
import { PageHeader } from "@/components/PageHeader";
import { Footer } from "@/components/Sections";
import { SiteTour, TourButton } from "@/components/SiteTour";
import { MY_TOUR } from "@/lib/tours/my";
import { tourOf } from "@/lib/tours/types";

export const revalidate = 900;
type Params = Promise<{ lang: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return withOg({ alternates: alt(lang, "/my"), title: TOOLS[lang].myTitle, robots: { index: false } });
}

// what taking part needs (for «Мій радар»): the parsed entry rule first, then Claude's reading of the rules
const ARCH: Record<Locale, { title: (n: number) => string; sub: string }> = {
  uk: { title: (n) => `Архів завершених акцій (${n})`, sub: "Завершені за останні 90 днів — умови лишаються на сторінках акцій. Дата — коли акція востаннє була на сайті." },
  en: { title: (n) => `Archive of ended promos (${n})`, sub: "Ended in the last 90 days — the terms stay on their pages. The date is when the promo was last listed." },
  ru: { title: (n) => `Архив завершённых акций (${n})`, sub: "Завершились за последние 90 дней — условия остаются на страницах акций. Дата — когда акция последний раз была на сайте." },
};

function needOf(p: Promo): Need {
  const m = p.meta, act = m?.value?.act;
  if (m?.noDeposit) return "none";
  if (p.category === "competition" || m?.minEntry?.kind === "trade" || act === "trade" || act === "trade_spot" || act === "trade_futures") return "trade";
  if (m?.minEntry || act === "deposit" || act === "stake" || act === "hold" || act === "buy" || p.category === "earn") return "deposit";
  if (act === "none" || act === "register") return "none";
  return "unknown";
}

export default async function My({ params }: { params: Params }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang), T = TOOLS[lang];
  const { promos, fetchedAt } = await getPromos(lang);
  const light: MyPromo[] = promos.map((p) => ({
    id: p.id, title: p.title, venue: p.venue, url: p.url, href: withBase(`/${lang}/p/${slugOf(p)}/`), endsAt: p.endsAt, category: p.category, reward: p.reward?.label && fmtLabel(p.reward.label, lang),
  }));
  // 17.12 «Мій радар»: what is new for the reader's exchanges / types since the last visit (exchange promos only)
  const radar: RadarPromo[] = promos.filter((p) => !p.sponsored && p.category !== "farming").map((p) => ({
    id: p.id, title: p.title, venue: p.venue, href: withBase(`/${lang}/p/${slugOf(p)}/`), category: p.category, publishedAt: p.publishedAt,
    endsAt: p.endsAt, reward: p.reward?.label && fmtLabel(p.reward.label, lang), geo: p.meta?.geo, need: needOf(p), futures: !!p.meta?.futures || undefined, kyc: p.meta?.requires?.includes("kyc") || VENUE_KYC[p.venue.id] ? true : undefined, real: realOf(p),
  }));
  const ended = endedPromos(promos).sort((a, b) => b.lastSeen - a.lastSeen).slice(0, 60);
  const dmy = (ms: number) => new Date(ms).toLocaleDateString(lang === "en" ? "en-GB" : lang === "uk" ? "uk-UA" : "ru-RU", { day: "numeric", month: "short", timeZone: "UTC" });
  return (
    <>
      <main className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6">
        <PageHeader lang={lang} title={T.myTitle} sub={T.mySub} nav={<a href={withBase(`/${lang}/promos/`)} className="inline-flex min-h-11 items-center text-sm font-bold text-ink-3 hover:text-ink">← {({"uk":"Усі акції","en":"All promos","ru":"Все акции"} as Record<string, string>)[lang]}</a>} />
        <TourButton lang={lang} className="mt-2" />
        <MyRadar promos={radar} lang={lang} now={fetchedAt} />
        <div id="saved" className="scroll-mt-20"><MyBoard promos={light} lang={lang} /></div>
        {/* 17.12 (PRO module 05): ended promos keep their pages for 90 days — the list of them, newest first */}
        {ended.length > 0 && (
          <details id="archive" className="mt-10 scroll-mt-20 rounded-2xl border border-line bg-white/[0.02] p-4 sm:p-5">
            <summary className="min-h-10 cursor-pointer text-lg font-bold">{ARCH[lang].title(ended.length)}</summary>
            <p className="mt-1 text-sm text-ink-3">{ARCH[lang].sub}</p>
            <ul className="mt-3 divide-y divide-line">
              {ended.map((e) => (
                <li key={e.id} className="min-w-0">
                  <a href={withBase(`/${lang}/p/${e.slug}/`)} className="flex min-h-11 items-center gap-3 py-2 text-sm hover:underline">
                    <span className="min-w-0 flex-1 truncate text-ink">{(lang !== "en" && e.titles?.[lang]) || e.title}</span>
                    <span className="shrink-0 text-ink-3">{VENUES[e.venue]?.name ?? e.venue} · {dmy(e.lastSeen)}</span>
                  </a>
                </li>
              ))}
            </ul>
          </details>
        )}
      </main>
      <Footer t={t} fetchedAt={fetchedAt} lang={lang} />
      <SiteTour lang={lang} {...tourOf(MY_TOUR, lang)} />
    </>
  );
}
