import { alt, withOg } from "@/lib/seo";
import { lpSlug } from "@/lib/lpslug";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDict, isLocale } from "@/lib/i18n";
import { LEARN } from "@/lib/i18n-learn";
import { getEarn } from "@/lib/earn";
import { getPools, isStable } from "@/lib/pools";
import { getPromos } from "@/lib/promos";
import { isTrulyEasy, poolLevel } from "@/lib/level";
import { geoAllowed } from "@/lib/geo";
import { listTitle } from "@/lib/titletpl";
import { noEmoji } from "@/lib/format";
import { venueOf } from "@/config/site";
import { slugOf } from "@/lib/slug";
import { withBase } from "@/lib/base";
import { Footer } from "@/components/Sections";
import { LearnHeader } from "@/components/LearnNav";
import { Quiz, type QuizItem } from "@/components/Quiz";
import { BestSection } from "@/components/BestSection";
import { TOOLS } from "@/lib/i18n-tools";

type Params = Promise<{ lang: string }>;

// beginners: only the plain dollar stablecoins; bonuses must really be sign-up / welcome offers on the exchange itself
const SAFE = /^(USDT|USDC)$/;
const WELCOME = /\b(new ?(user|comer)s?|newcomer|welcome|sign ?up|register|first (deposit|trade)|journey|start your)\b/i;
const DEFI = /\b(aave|on-?chain|defi|x ?layer|wallet|dex|futures|perp|vip|mena|cis|sea|latam|region|exclusive|exclucsive)\b/i;   // + region-/VIP-only offers
const STABLE_UNIT = /^(USDT|USDC|USD|FDUSD|USD1)$/i;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return withOg({ alternates: alt(lang, "/learn/quiz"), title: LEARN[lang].quiz.title, description: LEARN[lang].quiz.sub });
}

const TYPE: Record<string, Record<string, string>> = {
  uk: { flexible: "гнучкий", fixed: "фіксований", onchain: "on-chain" }, en: { flexible: "flexible", fixed: "fixed", onchain: "on-chain" }, ru: { flexible: "гибкий", fixed: "фиксированный", onchain: "on-chain" },
};

export default async function LearnQuiz({ params }: { params: Params }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang), Q = LEARN[lang].quiz;
  const [earn, pools, { promos, fetchedAt }] = await Promise.all([getEarn(), getPools(), getPromos(lang)]);

  const items: QuizItem[] = [];
  // Earn on stablecoins: regular flexible / fixed (sane rates only) and new-user boosts
  const stableEarn = earn.offers.filter((o) => SAFE.test(o.coin) && o.apr > 0).sort((a, b) => b.apr - a.apr);
  for (const o of stableEarn) {
    const kind = o.newUsers ? "newEarn" : o.type === "fixed" ? "fixed" : o.type === "flexible" ? "earn" : null;
    // audit 23.11: the "safest" pick for $100 was Dolomite on Ethereum, where gas eats the deposit — the quiz recommends
    // exchange Earn only (on-chain products stay on the Earn / DEX pages)
    if (!kind || (!o.newUsers && o.apr > 30) || venueOf(o.exchange).kind !== "cex") continue;
    // audit 07.12: the minimum, the lock and the boosted tier travel with the item — the quiz filters and counts by the chosen amount
    items.push({ key: `e:${o.exchange}:${o.coin}:${o.type}:${o.apr}`, kind, venue: venueOf(o.exchange), title: `${o.coin} · ${venueOf(o.exchange).name} Earn (${TYPE[lang][o.type]}${o.days ? `, ${o.days} ${lang === "en" ? "d" : lang === "ru" ? "дн." : "дн."}` : ""})`, apr: o.apr, aprMax: o.aprMax, tierMax: o.tierMax, capUsd: o.maxAmount, minUsd: o.minAmount, locked: o.type === "fixed", days: o.type === "fixed" ? o.days : undefined, url: o.url, external: true });
  }
  // live Launchpools: stablecoin stake (easy) and big-coin stake (medium)
  const live = pools.projects.filter((p) => p.status === "live");
  const lp = live.flatMap((p) => p.pools.filter((x) => (x.apr ?? 0) > 0 && !x.newUsers).map((x) => ({ p, x, lvl: poolLevel(x.stake, p.token) })))
    .filter((r) => r.lvl !== "hard").sort((a, b) => (b.x.apr ?? 0) - (a.x.apr ?? 0));
  for (const { p, x, lvl } of lp) {
    const px = isStable(x.stake) ? 1 : pools.prices[x.stake];
    // audit 07.12: Gate USDT → XAUT (min 5 000 USDT) was the pick for "up to $100" — the minimum is checked against the amount;
    // a minimum we can't price counts as unknown-but-present, so beginners don't get it
    const minUsd = x.minStake ? (px ? x.minStake * px : Infinity) : undefined;
    items.push({ key: `lp:${p.id}:${x.stake}`, kind: lvl === "easy" ? "lp" : "lpMajor", venue: venueOf(p.exchange), title: `${x.stake} → ${p.token} · Launchpool`, apr: x.apr, capUsd: x.maxStake && px ? x.maxStake * px : undefined, minUsd, url: withBase(`/${lang}/lp/${lpSlug(p)}/`), external: false });
  }
  // new-user bonuses from the promo feed (biggest first)
  // audit 07.12: "for a chance to receive 100 USDT" (a draw), futures tasks and Ukraine-excluded offers came out as beginner picks,
  // and the untranslated English headline showed on /uk/ — the same rule as "Найпростіше для новачка" (isTrulyEasy: no futures,
  // Dual, copy trading, broker transfer, volume, draws, trading bonus or > $1 000 to start), title in the reader's language
  const head = (p: (typeof promos)[number]) => `${p.titleOrig ?? ""} ${p.title} ${p.meta?.rawTitle ?? ""}`;
  for (const p of promos.filter((p) => p.category === "bonus" && p.venue.kind === "cex" && WELCOME.test(head(p)) && !DEFI.test(head(p)) && isTrulyEasy(p) && !p.meta?.audience
    && (lang !== "uk" || geoAllowed(p, "ua")) && (!p.endsAt || p.endsAt > fetchedAt) && !(p.startsAt && p.startsAt > fetchedAt)).sort((a, b) => (b.reward?.usd ?? 0) - (a.reward?.usd ?? 0))) {
    const me = p.meta?.minEntry;
    items.push({ key: `b:${p.id}`, kind: "bonus", venue: p.venue, title: noEmoji(listTitle(p, lang)), minUsd: me && STABLE_UNIT.test(me.unit) ? me.amount : me ? Infinity : undefined, url: withBase(`/${lang}/p/${slugOf(p)}/`), external: false });
  }

  return (
    <>
      <main className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6">
        <LearnHeader lang={lang} active="quiz" title={Q.title} sub={Q.sub} />
        <Quiz lang={lang} items={items} startHref={withBase(`/${lang}/learn/start/`)} earnHref={withBase(`/${lang}/earn/`)} />
        {/* without the test: today's ready picks (formerly /best/, merged 14.11). audit 07.12: they open with DeFi sites
            (midas.app, kamino.com) and "stake + short" — on the beginners' page they stay folded under one "for experienced" line.
            /best/ redirects to #ready, so that link opens the fold */}
        <details id="ready" className="group mt-14 scroll-mt-20 rounded-2xl border border-line">
          <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 px-5 py-3 text-sm font-bold text-ink-2 hover:text-ink [&::-webkit-details-marker]:hidden">
            <span aria-hidden="true" className="transition-transform group-open:rotate-90">▸</span>
            {({ uk: "Для досвідчених: готові варіанти без тесту, зокрема DeFi і хедж", en: "For experienced users: ready picks without the quiz, including DeFi and hedging", ru: "Для опытных: готовые варианты без теста, в том числе DeFi и хедж" } as const)[lang]}
          </summary>
          <div className="px-5 pb-6">
            <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">{TOOLS[lang].bestTitle}</h2>
            <p className="mt-2 max-w-3xl text-ink-2">{({ uk: "Без тесту: готові варіанти на сьогодні — від найбезпечнішого до найдохіднішого.", en: "Without the quiz: today's ready picks — from safest to highest yield.", ru: "Без теста: готовые варианты на сегодня — от самого безопасного до самого доходного." } as const)[lang]}</p>
            <BestSection lang={lang} />
          </div>
        </details>
        <script dangerouslySetInnerHTML={{ __html: `if(location.hash==="#ready"){var d=document.getElementById("ready");if(d){d.open=true;d.scrollIntoView()}}` }} />
      </main>
      <Footer t={t} fetchedAt={fetchedAt} lang={lang} />
    </>
  );
}
