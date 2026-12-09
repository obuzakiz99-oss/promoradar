import { alt, withOg } from "@/lib/seo";
import { lpSlug } from "@/lib/lpslug";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDict, isLocale, type Locale } from "@/lib/i18n";
import { trList } from "@/lib/translate";
import { getTokens, isStableSym, tokenRich } from "@/lib/tokens";
import { venueOf } from "@/config/site";
import { compactUsd, duration, nfLocale, num } from "@/lib/format";
import { withBase } from "@/lib/base";
import { VenueLogo } from "@/components/VenueLogo";
import { PromoCard } from "@/components/PromoCard";
import { Footer } from "@/components/Sections";
import { getUnlocks } from "@/lib/unlocks";
import { coinLogos, coinMonogram } from "@/lib/coinlogo";
import { SiteTour, TourButton } from "@/components/SiteTour";
import { TOKEN_TOUR } from "@/lib/tours/token";
import { tourOf } from "@/lib/tours/types";

export const revalidate = 900;
export const dynamicParams = false;
export async function generateStaticParams() {
  const { tokens } = await getTokens();
  return [...tokens.keys()].map((sym) => ({ sym }));
}

type Params = Promise<{ lang: string; sym: string }>;

const TOKEN_TX: Record<Locale, {
  title: (s: string) => string; desc: (s: string) => string; back: string; price: string; promos: (s: string) => string; lpReward: (s: string) => string; lpStake: (s: string) => string;
  earn: (s: string) => string; none: string; stake: string; apr: string; ends: string; starts: string; flexible: string; fixed: (d: number) => string; onchain: string; open: string;
  newUsers: string; cap: string; all: string; perPerson: string;
}> = {
  uk: {
    title: (s) => `${s}: акції, Launchpool і стейкінг`, desc: (s) => `Де зараз роздають ${s}, де його застейкати під найвищий відсоток і в яких Launchpool його можна отримати — з усіх бірж в одному місці.`,
    back: "Усі токени", price: "Ціна", promos: (s) => `Акції, де роздають ${s}`, lpReward: (s) => `Launchpool: застейкайте — отримайте ${s}`, lpStake: (s) => `Launchpool, де можна застейкати ${s}`,
    earn: (s) => `Найкращі ставки Earn на ${s}`, none: "Зараз немає.", stake: "Стейк", apr: "APR", ends: "кінець через", starts: "старт через", flexible: "гнучкий", fixed: (d) => `фікс. ${d} дн.`, onchain: "ончейн",
    open: "Відкрити", newUsers: "для нових", cap: "ліміт", all: "Усі токени", perPerson: "на 1 людину",
  },
  en: {
    title: (s) => `${s}: promos, Launchpools and staking`, desc: (s) => `Where ${s} is being given away right now, where to stake it at the best rate and which Launchpools pay it out — all exchanges in one place.`,
    back: "All tokens", price: "Price", promos: (s) => `Promos giving away ${s}`, lpReward: (s) => `Launchpools: stake and get ${s}`, lpStake: (s) => `Launchpools where you can stake ${s}`,
    earn: (s) => `Best Earn rates for ${s}`, none: "None right now.", stake: "Stake", apr: "APR", ends: "ends in", starts: "starts in", flexible: "flexible", fixed: (d) => `fixed ${d} d`, onchain: "on-chain",
    open: "Open", newUsers: "new users", cap: "cap", all: "All tokens", perPerson: "per person",
  },
  ru: {
    title: (s) => `${s}: акции, Launchpool и стейкинг`, desc: (s) => `Где сейчас раздают ${s}, где его застейкать под самый высокий процент и в каких Launchpool его можно получить — все биржи в одном месте.`,
    back: "Все токены", price: "Цена", promos: (s) => `Акции, где раздают ${s}`, lpReward: (s) => `Launchpool: застейкайте — получите ${s}`, lpStake: (s) => `Launchpool, где можно застейкать ${s}`,
    earn: (s) => `Лучшие ставки Earn на ${s}`, none: "Сейчас нет.", stake: "Стейк", apr: "APR", ends: "конец через", starts: "старт через", flexible: "гибкий", fixed: (d) => `фикс. ${d} дн.`, onchain: "ончейн",
    open: "Открыть", newUsers: "для новых", cap: "лимит", all: "Все токены", perPerson: "на 1 человека",
  },
};

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang, sym } = await params;
  if (!isLocale(lang)) return {};
  const T = TOKEN_TX[lang];
  const tk = (await getTokens(lang)).tokens.get(sym);
  return withOg({ title: T.title(sym), description: T.desc(sym), alternates: alt(lang, `/t/${sym}`), ...(tk && !tokenRich(tk) ? { robots: { index: false, follow: true } } : {}) });
}

const UNLOCK_TX: Record<Locale, (d: string, left: string) => string> = { uk: (d, l) => `Наступний розлок: ${d} (через ${l})`, en: (d, l) => `Next unlock: ${d} (in ${l})`, ru: (d, l) => `Следующий разлок: ${d} (через ${l})` };
const UNLOCK_CAP: Record<Locale, string> = { uk: "капіталізації", en: "of market cap", ru: "капитализации" };
const fmtPrice = (x: number, lc = "uk-UA") => (x >= 1000 ? `$${x.toLocaleString(lc, { maximumFractionDigits: 0 })}` : x >= 1 ? `$${x.toFixed(2)}` : `$${x.toPrecision(3)}`);

export default async function TokenPage({ params }: { params: Params }) {
  const { lang, sym } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang), T = TOKEN_TX[lang];
  const { tokens, fetchedAt } = await getTokens(lang);
  const tk = tokens.get(sym);
  if (!tk) notFound();
  const now = fetchedAt;
  const coinV = { name: sym, logo: tk.logo, color: "#2a3140", ink: "#e8ecf1", monogram: coinMonogram(sym) };
  const stable = isStableSym(sym);
  const unlock = stable ? undefined : (await getUnlocks()).rows.find((u) => u.sym === sym && u.date > now);
  const trs = await trList(lang, unlock?.sale ? [unlock.sale] : []);
  const related = [...tokens.values()].filter((x) => x.sym !== sym).sort((a, b) => (b.promos.length + b.lpReward.length) - (a.promos.length + a.lpReward.length)).slice(0, 24);

  const Section = ({ title, children, n, tour }: { title: string; children: React.ReactNode; n: number; tour?: string }) => (
    // empty sections are not shown at all (owner 13.11)
    n ? (
      <section className="mt-10">
        <h2 data-tour={tour} className="text-2xl font-bold tracking-tight">{title} <span className="font-mono text-base text-ink-3">{n}</span></h2>
        {children}
      </section>
    ) : null
  );

  return (
    <>
      <main className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6">
        <nav aria-label={T.back} className="text-sm font-bold text-ink-3"><Link href={`/${lang}/t`} className="hover:text-ink">← {T.back}</Link></nav>
        <header data-tour="token-head" className="mt-6 flex flex-col gap-5 rounded-3xl border border-line bg-bg-2 p-6 sm:flex-row sm:items-center sm:p-10">
          <VenueLogo v={coinV} alts={coinLogos(tk.sym)} size={72} rounded="rounded-full" />
          <div className="flex-1">
            <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-5xl">{sym}</h1>
            <p className="mt-2 max-w-2xl text-sm text-ink-2">{T.desc(sym)}</p>
            <TourButton lang={lang} className="mt-1" />
          </div>
          {tk.price !== undefined && !stable && (
            <div className="text-right">
              {/* audit 07.12 (wave 3): 14px data, no caps labels; lime only on the APR numbers, gains in success green */}<div className="text-sm text-ink-3">{T.price}</div>
              <div className="font-mono text-2xl font-bold">{fmtPrice(tk.price, nfLocale(lang))}</div>
              {tk.change !== undefined && <div className={`font-mono text-sm font-bold ${tk.change >= 0 ? "text-success" : "text-rose"}`}>{tk.change >= 0 ? "+" : ""}{num(+tk.change.toFixed(1), lang, 1) /* audit 28.11: "-2.9%" on uk/ru */}% · {lang === "en" ? "24h" : lang === "ru" ? "24 ч" : "24 год"}</div>}
            </div>
          )}
        </header>
        {unlock && (
          <a data-tour="token-unlock" href={withBase(`/${lang}/unlocks/`)} className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border border-amber/30 bg-amber/[0.06] px-5 py-3.5 text-sm">
            <span className="font-bold text-amber">{UNLOCK_TX[lang](new Date(unlock.date).toLocaleDateString(nfLocale(lang), { day: "numeric", month: "long", timeZone: "UTC" }), duration(unlock.date - now, t.time))}</span>
            <span className="font-mono text-ink-2">{compactUsd(unlock.usd, lang)} · {num(unlock.pctCap, lang, 2)}% {UNLOCK_CAP[lang]}</span>
            <span className="text-ink-3">{trs(unlock.sale)}</span>
          </a>
        )}

        {!stable && (
          <Section title={T.promos(sym)} n={tk.promos.length} tour="token-promos">
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {tk.promos.slice(0, 30).map((p, i) => <PromoCard key={p.id} p={p} t={t} lang={lang} now={now} index={i} />)}
            </div>
          </Section>
        )}

        <Section title={T.lpReward(sym)} n={tk.lpReward.length}>
          <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
            {tk.lpReward.map((p, i) => (
              <a key={p.id} data-tour={i === 0 ? "token-lpreward" : undefined} href={withBase(`/${lang}/lp/${lpSlug(p)}/`)} className="card flex items-center gap-3 p-4">
                <VenueLogo v={venueOf(p.exchange)} size={32} rounded="rounded-lg" />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold">{venueOf(p.exchange).name} · {p.name}</div>
                  <div className="mt-0.5 flex flex-wrap gap-x-3 font-mono text-sm text-ink-3">
                    {p.pools.map((x) => <span key={x.stake}>{T.stake} {x.stake}{x.apr ? ` · ${num(x.apr, lang, 1)}%` : ""}{x.newUsers ? ` · ${T.newUsers}` : ""}</span>)}
                  </div>
                </div>
                <span className="shrink-0 font-mono text-sm font-bold text-ink-2">{p.start > now ? `${T.starts} ${duration(p.start - now, t.time)}` : `${T.ends} ${duration(p.end - now, t.time)}`}</span>
              </a>
            ))}
          </div>
        </Section>

        <Section title={T.lpStake(sym)} n={tk.lpStake.length}>
          <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
            {tk.lpStake.sort((a, b) => (b.pool.apr ?? 0) - (a.pool.apr ?? 0)).map(({ project: p, pool }, i) => (
              <a key={`${p.id}:${pool.stake}`} data-tour={i === 0 ? "token-lpstake" : undefined} href={withBase(`/${lang}/lp/${lpSlug(p)}/`)} className="card flex items-center gap-3 p-4">
                <VenueLogo v={venueOf(p.exchange)} size={32} rounded="rounded-lg" />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold">{T.stake} {pool.stake} → {p.token}</div>
                  <div className="mt-0.5 font-mono text-sm text-ink-3">{venueOf(p.exchange).name}{pool.maxStake ? ` · ${T.cap} ${pool.maxStake.toLocaleString(nfLocale(lang))} ${pool.stake}` : ""}{pool.newUsers ? ` · ${T.newUsers}` : ""} · {p.start > now ? `${T.starts} ${duration(p.start - now, t.time)}` : `${T.ends} ${duration(p.end - now, t.time)}`}</div>
                </div>
                {pool.apr !== undefined && <span className="shrink-0 font-mono text-lg font-bold text-lime">{num(pool.apr, lang, 1)}%</span>}
              </a>
            ))}
          </div>
        </Section>

        <Section title={T.earn(sym)} n={tk.earn.length}>
          <div className="mt-5 overflow-hidden rounded-2xl border border-line">
            {tk.earn.map((o, i) => (
              <a key={i} data-tour={i === 0 ? "token-earn" : undefined} href={o.url} target="_blank" rel="noopener" className="flex items-center gap-3 border-b border-line px-4 py-3 last:border-0 hover:bg-white/[0.03]">
                <VenueLogo v={venueOf(o.exchange)} size={28} rounded="rounded-lg" />
                <span className="text-sm font-bold">{venueOf(o.exchange).name}</span>
                <span className="text-sm text-ink-3">{o.type === "fixed" ? T.fixed(o.days ?? 0) : o.type === "onchain" ? T.onchain : T.flexible}{o.newUsers ? ` · ${T.newUsers}` : ""}{o.maxAmount ? ` · ${T.cap} ${o.maxAmount.toLocaleString(nfLocale(lang))}` : ""}</span>
                <span className="ml-auto font-mono text-lg font-bold text-lime">{num(o.apr, lang, 2)}%</span>
              </a>
            ))}
          </div>
        </Section>

        {related.length > 0 && (
          <section data-tour="token-related" className="mt-16">
            <h2 className="text-base font-bold text-ink">{T.all}</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {related.map((x) => (
                <Link key={x.sym} href={`/${lang}/t/${x.sym}`} className="flex h-9 items-center gap-2 rounded-xl border border-line bg-white/[0.02] pl-1.5 pr-3 text-sm font-bold text-ink-2 hover:border-line-2 hover:text-ink">
                  <VenueLogo v={{ name: x.sym, logo: x.logo, color: "#2a3140", ink: "#e8ecf1", monogram: x.sym.slice(0, 3) }} size={22} rounded="rounded-full" /> {x.sym}
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
      <Footer t={t} fetchedAt={fetchedAt} lang={lang} />
      <SiteTour lang={lang} {...tourOf(TOKEN_TOUR, lang)} />
    </>
  );
}
