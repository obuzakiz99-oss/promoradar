import { fmtLabel } from "@/lib/format";
import { alt, withOg } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDict, isLocale } from "@/lib/i18n";
import { TOOLS } from "@/lib/i18n-tools";
import { getPromos } from "@/lib/promos";
import { slugOf } from "@/lib/slug";
import { withBase } from "@/lib/base";
import { MyBoard, type MyPromo } from "@/components/MyBoard";
import { MyRadar, type Need, type RadarPromo } from "@/components/MyRadar";
import type { Promo } from "@/lib/types";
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
    endsAt: p.endsAt, reward: p.reward?.label && fmtLabel(p.reward.label, lang), geo: p.meta?.geo, need: needOf(p), futures: !!p.meta?.futures || undefined, kyc: p.meta?.requires?.includes("kyc") ? true : undefined,
  }));
  return (
    <>
      <main className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6">
        <PageHeader lang={lang} title={T.myTitle} sub={T.mySub} nav={<a href={withBase(`/${lang}/promos/`)} className="inline-flex min-h-11 items-center text-sm font-bold text-ink-3 hover:text-ink">← {({"uk":"Усі акції","en":"All promos","ru":"Все акции"} as Record<string, string>)[lang]}</a>} />
        <TourButton lang={lang} className="mt-2" />
        <MyRadar promos={radar} lang={lang} now={fetchedAt} />
        <div id="saved" className="scroll-mt-20"><MyBoard promos={light} lang={lang} /></div>
      </main>
      <Footer t={t} fetchedAt={fetchedAt} lang={lang} />
      <SiteTour lang={lang} {...tourOf(MY_TOUR, lang)} />
    </>
  );
}
