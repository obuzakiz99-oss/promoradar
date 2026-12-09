import { alt, withOg } from "@/lib/seo";
import type { Metadata } from "next";
import { YieldTabs } from "@/components/SectionTabs";
import { notFound } from "next/navigation";
import { getDict, isLocale } from "@/lib/i18n";
import { PROX } from "@/lib/i18n-pro";
import { getFixed } from "@/lib/fixed";
import { shortDate, dec } from "@/lib/format";
import { Term } from "@/components/Term";
import { Footer } from "@/components/Sections";
import Link from "next/link";
import { TableTools } from "@/components/TableTools";
import { SiteTour, TourButton } from "@/components/SiteTour";
import { FIXED_TOUR } from "@/lib/tours/fixed";
import { tourOf } from "@/lib/tours/types";

export const revalidate = 900;
type Params = Promise<{ lang: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return withOg({ alternates: alt(lang, "/fixed"), title: PROX[lang].fixTitle, description: PROX[lang].fixSub });
}

// audit 27.11 (night): uk/ru showed "$21,8M" (Latin M) — "$21,8 млн" / "$1,2 млрд" like the pool cards
const usd = (x: number, lang = "en") => { const s = dec(String((x >= 1e9 ? `$${(x / 1e9).toFixed(1)}B` : `$${(x / 1e6).toFixed(1)}M`)), lang); return lang === "en" ? s : s.replace(/M$/, " млн").replace(/B$/, " млрд"); };

// sort + filter (owner 13.11)
const FT = {
  uk: { sLiq: "Більша ліквідність", sApy: "Вищий APY", sExp: "Раніше погашення", chain: "Мережа", allChains: "Усі мережі", term: "Строк", anyTerm: "Будь-який строк", terms: ["До 30 днів", "30–90 днів", "Понад 90 днів"] },
  en: { sLiq: "Most liquidity", sApy: "Highest APY", sExp: "Earliest maturity", chain: "Chain", allChains: "All chains", term: "Term", anyTerm: "Any term", terms: ["Under 30 days", "30–90 days", "Over 90 days"] },
  ru: { sLiq: "Больше ликвидность", sApy: "Выше APY", sExp: "Раньше погашение", chain: "Сеть", allChains: "Все сети", term: "Срок", anyTerm: "Любой срок", terms: ["До 30 дней", "30–90 дней", "Более 90 дней"] },
} as const;
const termOf = (days: number) => (days < 30 ? 0 : days <= 90 ? 1 : 2);

export default async function FixedPage({ params }: { params: Params }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang), P = PROX[lang];
  const { rows, fetchedAt } = await getFixed();
  // the tour points at the row the table opens with (default sort: most liquidity first)
  const top = rows.reduce<(typeof rows)[number] | undefined>((m, r) => (!m || r.liquidity > m.liquidity ? r : m), undefined);
  return (
    <>
      <main className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6">
        <div data-tour="fixed-tabs"><YieldTabs lang={lang} active="fixed" updated={fetchedAt} /></div>
        <h1 className="mt-8 font-display text-3xl font-semibold tracking-tight sm:text-5xl">{P.fixTitle}</h1>
        <p className="mt-3 max-w-3xl text-ink-2 sm:text-lg">{P.fixSub}</p>
        <div className="mt-3"><TourButton lang={lang} /></div>
        <Link data-tour="fixed-guide" href={`/${lang}/learn/guide/pendle-pt`} className="btn btn-primary mt-5 inline-flex h-auto min-h-11 max-w-full whitespace-normal px-5 py-2 text-left text-sm">{P.fixGuide}</Link>
        {rows.length === 0 ? <p className="mt-8 text-ink-3">{P.noData}</p> : (
          <div className="mt-8">
          <TableTools lang={lang} storeKey="fixed" sorts={[
            { key: "liq", label: FT[lang].sLiq, desc: true }, { key: "apy", label: FT[lang].sApy, desc: true }, { key: "exp", label: FT[lang].sExp },
          ]} filters={[
            { key: "chain", label: FT[lang].chain, all: FT[lang].allChains, options: [...new Set(rows.map((r) => r.chain))].sort() },
            { key: "term", label: FT[lang].term, all: FT[lang].anyTerm, options: [...FT[lang].terms] },
          ]}>
          <div className="overflow-x-auto rounded-2xl border border-line">
            <table className="rt w-full min-w-[640px] text-left text-sm">
              {/* audit 07.12 (wave 3): 14px table, no caps headers; lime only on APY */}<thead className="bg-white/[0.03] text-sm font-bold text-ink-3">
                <tr>{P.fixCols.map((c, i) => <th key={c} className={`px-4 py-3 ${i >= 2 ? "text-right" : ""}`}>{i === 2 ? <Term k="apy" lang={lang}>{c}</Term> : c}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((r) => (
                  <tr key={r.url} data-tour={r === top ? "fixed-row" : undefined} className="hover:bg-white/[0.02]" data-row="" data-s-liq={r.liquidity} data-s-apy={r.apy} data-s-exp={r.expiry}
                    data-f-chain={r.chain} data-f-term={FT[lang].terms[termOf((r.expiry - fetchedAt) / 86400_000)]} data-q={`pt-${r.name} ${r.chain}`}>
                    <td className="rt-wide px-4 py-3 font-bold"><a href={r.url} target="_blank" rel="noopener" className="hover:underline">PT-{r.name} ↗</a></td>
                    <td data-l={P.fixCols[1]} className="px-4 py-3 text-ink-2">{r.chain}</td>
                    <td data-l={P.fixCols[2]} className="px-4 py-3 text-right font-mono font-bold text-lime">{dec(r.apy.toFixed(2), lang)}%</td>
                    <td data-l={P.fixCols[3]} className="px-4 py-3 text-right font-mono text-sm text-ink-2">{shortDate(r.expiry, lang)} {new Date(r.expiry).getFullYear()} · {Math.round((r.expiry - fetchedAt) / 86400_000)} {P.days}</td>
                    <td data-l={P.fixCols[4]} className="px-4 py-3 text-right font-mono text-sm text-ink-3">{usd(r.liquidity, lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </TableTools>
          </div>
        )}
        <p data-tour="fixed-note" className="mt-4 max-w-3xl text-sm leading-relaxed text-ink-3">{P.fixNote}</p>
      </main>
      <Footer t={t} fetchedAt={fetchedAt} lang={lang} />
      <SiteTour lang={lang} {...tourOf(FIXED_TOUR, lang)} />
    </>
  );
}
