import { alt, withOg } from "@/lib/seo";
import type { Metadata } from "next";
import { YieldTabs } from "@/components/SectionTabs";
import { notFound } from "next/navigation";
import { getDict, isLocale } from "@/lib/i18n";
import { getDexPools } from "@/lib/dexpools";
import { getHedges } from "@/lib/pools";
import { exposure } from "@/lib/dexhedge";
import { compactUsd, nfLocale, plural } from "@/lib/format";
import { withBase } from "@/lib/base";
import { DexBoard } from "@/components/DexBoard";
import { Footer } from "@/components/Sections";
import { SiteTour, TourButton } from "@/components/SiteTour";
import { DEX_TOUR } from "@/lib/tours/dex";
import { tourOf } from "@/lib/tours/types";

export const revalidate = 1800;
type Params = Promise<{ lang: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDict(lang);
  return withOg({ title: t.aprHub.dexTitle, description: t.aprHub.dexSub, alternates: alt(lang, "/dex") });
}

export default async function DexPage({ params }: { params: Params }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang);
  const { pools, chains, categories, fetchedAt } = await getDexPools();
  const tvl = pools.reduce((s, p) => s + p.tvl, 0);
  const protocols = new Set(pools.map((p) => p.slug)).size;
  // futures + funding for the volatile coins of the highest-yield pools (the API call takes up to 40 coins)
  const coins: string[] = [];
  for (const p of [...pools].sort((a, b) => b.apy - a.apy)) {
    for (const e of exposure(p.symbol)) if (!coins.includes(e.coin)) coins.push(e.coin);
    if (coins.length >= 40) break;
  }
  const hedge = await getHedges(coins.slice(0, 40));
  // the rows the table opens with (APY order, TVL ≥ $1M = DexBoard's default filter), so nothing re-sorts once the full list loads
  const shipped = pools.filter((p) => p.tvl >= 1_000_000).sort((a, b) => b.apy - a.apy).slice(0, 300);
  return (
    <>
      <main className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6">
        <div data-tour="dex-tabs"><YieldTabs lang={lang} active="dex" updated={fetchedAt} /></div>
        <header className="mt-8">
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-5xl">{t.aprHub.dexTitle}</h1>
          <p className="mt-3 max-w-2xl text-ink-2 sm:text-lg">{t.aprHub.dexSub}</p>
          <div className="mt-3"><TourButton lang={lang} /></div>
          <dl data-tour="dex-stats" className="mt-6 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
            {[[pools.length.toLocaleString(nfLocale(lang)), plural(pools.length, lang, "pool")], [String(protocols), plural(protocols, lang, "protocol")], [String(chains.length), plural(chains.length, lang, "chain")], [compactUsd(tvl, lang), t.aprHub.colTvl]].map(([v, l]) => (
              <div key={l} className="rounded-2xl border border-line bg-white/[0.02] px-4 py-3">
                <dd className="text-2xl font-bold tracking-tight">{v}</dd>
                <dt className="mt-0.5 text-sm text-ink-3">{/* audit 07.12 (wave 3): number labels 14px */}{l}</dt>
              </div>
            ))}
          </dl>
        </header>
        <div className="mt-8">
          <DexBoard hedge={hedge} pools={shipped} fullUrl={withBase("/api/dex.json")} chains={chains} categories={categories} t={t} lang={lang} />
        </div>
        <p className="mt-8 text-xs text-ink-3">{t.aprHub.dexNote} · DefiLlama</p>
      </main>
      <Footer t={t} fetchedAt={fetchedAt} lang={lang} />
      <SiteTour lang={lang} {...tourOf(DEX_TOUR, lang)} />
    </>
  );
}
