import { alt, withOg } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { friendlyRank } from "@/lib/rank";
import { PromoTabs } from "@/components/SectionTabs";
import { getDict, isLocale, type Locale } from "@/lib/i18n";
import { getPromos, isRunning } from "@/lib/promos";
import { todayPins } from "@/components/TodayTop";
import { withBase } from "@/lib/base";
import { PromoExplorer } from "@/components/PromoExplorer";
import { PageHeader } from "@/components/PageHeader";
import { Footer } from "@/components/Sections";
import { SiteTour } from "@/components/SiteTour";
import { TOUR_LABEL, tourHref } from "@/lib/tour";
import { HOME_TOUR } from "@/lib/tours/home";
import { tourOf } from "@/lib/tours/types";

/**
 * The full promo finder (16.12, homepage redesign §8): it used to be the whole lower half of the home page. Same
 * component, same filters in the URL (?cat=, ?quick=, ?venue=…), same "how to use" tour; the home page now links here.
 */
export const revalidate = 900;

const T: Record<Locale, { title: string; sub: string }> = {
  uk: { title: "Усі акції криптобірж", sub: "Бонуси, роздачі, змагання й Earn — з реальною сумою на одну людину, умовами й доступністю у вашій країні." },
  en: { title: "All crypto exchange promos", sub: "Bonuses, airdrops, competitions and Earn — with the realistic amount per person, the conditions and availability in your country." },
  ru: { title: "Все акции криптобирж", sub: "Бонусы, раздачи, соревнования и Earn — с реальной суммой на одного человека, условиями и доступностью в вашей стране." },
};

type Params = Promise<{ lang: string }>;
const COUNT_LINE: Record<"uk" | "en" | "ru", (run: number, all: number) => string> = {
  uk: (r, a) => `${r} акцій йде зараз · ${a} у каталозі разом із майбутніми акціями й DeFi-пулами`,
  en: (r, a) => `${r} promos running now · ${a} in the catalog, including upcoming promos and DeFi pools`,
  ru: (r, a) => `${r} акций идёт сейчас · ${a} в каталоге вместе с будущими акциями и DeFi-пулами`,
};

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return withOg({ alternates: alt(lang, "/promos"), title: T[lang].title, description: T[lang].sub });
}

export default async function PromosPage({ params }: { params: Params }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang);
  const { promos, fetchedAt } = await getPromos(lang);
  // first screen of the feed (best value first, as the feed sorts by default); the rest is loaded from /api/promos.json
  const pins = todayPins(promos, lang, fetchedAt);
  const pinned = promos.filter((p) => pins.some((x) => x.id === p.id));
  const firstCards = [...pinned, ...[...promos].filter((p) => !pinned.includes(p)).sort((a, b) => Number(!!a.meta?.thin) - Number(!!b.meta?.thin) || Number(!!b.sponsored) - Number(!!a.sponsored) || friendlyRank(b) - friendlyRank(a) || b.publishedAt - a.publishedAt).slice(0, 24)];
  return (
    <>
      <main className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6">
        <PageHeader lang={lang} title={T[lang].title} sub={T[lang].sub} updated={fetchedAt} />
        <section id="promos" className="scroll-mt-16 pt-6">
          <div data-tour="sections" className="mb-5"><PromoTabs lang={lang} active="all" /></div>
          {/* 19.12 (ChatGPT): the home page says «71 акцій зараз» — the catalog says the same number and what else it holds */}
          <p className="mb-4 text-sm text-ink-3">{COUNT_LINE[lang](promos.filter((p) => isRunning(p, fetchedAt)).length, promos.length)}</p>
          <PromoExplorer promos={firstCards} t={t} lang={lang} serverNow={fetchedAt} src={withBase("/api/promos.json")} pinned={pins} />
          <p className="mt-8 text-sm"><a href={tourHref(withBase(""), lang)} className="inline-flex min-h-11 items-center font-bold text-ink-2 underline decoration-line-2 underline-offset-4 hover:text-ink md:min-h-6">{TOUR_LABEL[lang]}</a></p>
        </section>
      </main>
      <Footer t={t} fetchedAt={fetchedAt} lang={lang} />
      <SiteTour lang={lang} {...tourOf(HOME_TOUR, lang)} />
    </>
  );
}
