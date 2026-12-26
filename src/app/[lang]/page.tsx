import { RadarNewBanner } from "@/components/RadarNewBanner";
import { ldJson } from "@/lib/ldjson";
import { friendlyRank } from "@/lib/rank";
import { notFound } from "next/navigation";
import { getDict, isLocale, type Locale } from "@/lib/i18n";
import { getPromos, isRunning, topVenues } from "@/lib/promos";
import { HeroArt, ProArt } from "@/components/HeroArt";
import { DealOfDay } from "@/components/DealOfDay";
import { VenueLogo } from "@/components/VenueLogo";
import { HAS_ADS, HAS_TG, SITE, VENUES } from "@/config/site";
import { todayPins } from "@/components/TodayTop";
import { withBase } from "@/lib/base";
import { geoAllowed } from "@/lib/geo";
import { availability } from "@/lib/countries";
import { slugOf } from "@/lib/slug";
import { PromoCard } from "@/components/PromoCard";
import { Icon, type IconName } from "@/components/Icon";
import { WhyTrust, AdsSection, Footer } from "@/components/Sections";
import { REFRESH_MIN } from "@/config/refresh";
import type { Promo } from "@/lib/types";

const CHECK: Record<"uk" | "en" | "ru", [string, string]> = {
  uk: ["Перевірте біржу перед депозитом", "Вставте посилання з чату чи реклами: скажемо, чи це офіційний сайт, чи підробка"],
  en: ["Check the exchange before you deposit", "Paste a link from a chat or an ad: we'll tell you if it's the official site or a fake"],
  ru: ["Проверьте биржу перед депозитом", "Вставьте ссылку из чата или рекламы: скажем, официальный ли это сайт или подделка"],
};
const SEARCH: Record<"uk" | "en" | "ru", { label: string; ph: string; go: string }> = {
  uk: { label: "Пошук акцій", ph: "Біржа, монета або тип: Bybit, USDT, airdrop…", go: "Знайти" },
  en: { label: "Search promos", ph: "Exchange, coin or type: Bybit, USDT, airdrop…", go: "Search" },
  ru: { label: "Поиск акций", ph: "Биржа, монета или тип: Bybit, USDT, airdrop…", go: "Найти" },
};
export const revalidate = 900; // used only by `next start`; the live site is a static export rebuilt every 30 min (pages.yml)

/**
 * Home page, redesigned 16.12–17.12 (owner: "it looks heavy"). FIVE blocks: hero → top 3 opportunities → «find your
 * opportunity» (categories + exchanges in one block) → why PromoRadar (3 promises + Trust Center) → PRO teaser → footer.
 * Everything else lives on its own page: the full finder /promos/, Earn rates /earn/, the exchange ranking /exchanges/,
 * Launchpool /launchpools/, the newest promos (sorted in /promos/).
 */
// tiles carry no counts: the catalog hides thin/low-value promos, so a raw count here would not match the list behind it
type Cat = { icon: IconName; label: string; href: string };
const TX: Record<Locale, {
  kicker: string; badge: string; h1: string; h1b: string; sub: string; details: string; whySub: string; catsSub: string; featuredMore: string; explore: string; how: string; quiz: string; beginner: string;
  featured: string; featuredSub: string; catsTitle: string; cats: Cat[]; byVenue: string; allVenues: string;
  proTitle: string; proSub: string; proSoon: string; proFeat: string[]; proCta: string;
  newbie: string; stActive: string; stReal: string; stVenues: string;
}> = {
  uk: {
    kicker: `Оновлюється кожні ${REFRESH_MIN} хвилин`,
    badge: "Криптобонуси, які варто брати", h1: "Найкращі бонуси криптобірж —", h1b: "і скільки вони реально варті", details: "Деталі", whySub: "Офіційні умови, доступність за країнами й реальна сума — на кожній акції.", catsSub: "Оберіть тип акції або біржу.", featuredMore: "Переглянути всі акції →",
    sub: "Акції бірж з офіційних джерел: порівнюйте реальну винагороду й бачте приховані умови до того, як почнете.",
    explore: "Переглянути акції", how: "Як це працює", quiz: "Підібрати акцію за 4 питання →", beginner: "Вперше в крипті? Почніть тут →",
    featured: "Топові можливості", featuredSub: "Доступні зараз, з реальною сумою на одну людину.", byVenue: "Найбільше акцій:", allVenues: "Усі біржі →",
    catsTitle: "Знайдіть свою можливість",
    cats: [
      { icon: "gift", label: "Бонуси бірж", href: "/promos/?cat=bonus" },
      { icon: "user", label: "Для нових користувачів", href: "/bonuses/" },
      { icon: "parachute", label: "Роздачі токенів", href: "/drops/" },
      { icon: "rocket", label: "Launchpool", href: "/launchpools/" },
      { icon: "coins", label: "Earn (відсотки)", href: "/earn/" },
      { icon: "trend", label: "Торгові змагання", href: "/promos/?cat=competition" },
    ],
    proTitle: "Не пропускайте вигідні акції", proSub: "Персональний радар бонусів: сповіщення, розширені фільтри й історія умов.", proSoon: "У розробці",
    proFeat: ["Розумні сповіщення", "Обране на всіх пристроях", "Розширені фільтри", "Персональний радар", "Калькулятор зі сценаріями"],
    proCta: "Детальніше про PRO",
    newbie: "Я новачок — з чого почати", stActive: "акцій зараз", stReal: "з реальною сумою на людину", stVenues: "бірж",
  },
  en: {
    kicker: `Updated every ${REFRESH_MIN} minutes`,
    badge: "Crypto bonuses worth taking", h1: "Find the best crypto bonuses.", h1b: "Know what they're really worth.", details: "Details", whySub: "Official terms, country availability and the real amount — on every promo.", catsSub: "Pick a promo type or an exchange.", featuredMore: "View all promotions →",
    sub: "Exchange promotions from official sources: compare real rewards and see hidden conditions before you start.",
    explore: "Explore promotions", how: "How it works", quiz: "Find a promo in 4 questions →", beginner: "New to crypto? Start here →",
    featured: "Top opportunities", featuredSub: "Open now, with a realistic amount per person.", byVenue: "Most promos:", allVenues: "All exchanges →",
    catsTitle: "Find your opportunity",
    cats: [
      { icon: "gift", label: "Exchange bonuses", href: "/promos/?cat=bonus" },
      { icon: "user", label: "Welcome bonuses", href: "/bonuses/" },
      { icon: "parachute", label: "Airdrops", href: "/drops/" },
      { icon: "rocket", label: "Launchpools", href: "/launchpools/" },
      { icon: "coins", label: "Earn", href: "/earn/" },
      { icon: "trend", label: "Trading competitions", href: "/promos/?cat=competition" },
    ],
    proTitle: "Never miss a good promo", proSub: "A personal bonus radar: alerts, advanced filters and terms history.", proSoon: "In development",
    proFeat: ["Smart alerts", "Watchlist on every device", "Advanced filters", "Personal bonus radar", "Calculator with scenarios"],
    proCta: "Explore PRO",
    newbie: "I'm new — where to start", stActive: "promos now", stReal: "with a realistic amount per person", stVenues: "exchanges",
  },
  ru: {
    kicker: `Обновляется каждые ${REFRESH_MIN} минут`,
    badge: "Криптобонусы, которые стоит брать", h1: "Лучшие бонусы криптобирж —", h1b: "и сколько они реально стоят", details: "Подробнее", whySub: "Официальные условия, доступность по странам и реальная сумма — у каждой акции.", catsSub: "Выберите тип акции или биржу.", featuredMore: "Смотреть все акции →",
    sub: "Акции бирж из официальных источников: сравнивайте реальную награду и видьте скрытые условия до того, как начнёте.",
    explore: "Смотреть акции", how: "Как это работает", quiz: "Подобрать акцию за 4 вопроса →", beginner: "Впервые в крипте? Начните здесь →",
    featured: "Топовые возможности", featuredSub: "Доступны сейчас, с реальной суммой на одного человека.", byVenue: "Больше всего акций:", allVenues: "Все биржи →",
    catsTitle: "Найдите свою возможность",
    cats: [
      { icon: "gift", label: "Бонусы бирж", href: "/promos/?cat=bonus" },
      { icon: "user", label: "Для новых пользователей", href: "/bonuses/" },
      { icon: "parachute", label: "Раздачи токенов", href: "/drops/" },
      { icon: "rocket", label: "Launchpool", href: "/launchpools/" },
      { icon: "coins", label: "Earn (проценты)", href: "/earn/" },
      { icon: "trend", label: "Торговые соревнования", href: "/promos/?cat=competition" },
    ],
    proTitle: "Не пропускайте выгодные акции", proSub: "Персональный радар бонусов: уведомления, расширенные фильтры и история условий.", proSoon: "В разработке",
    proFeat: ["Умные уведомления", "Избранное на всех устройствах", "Расширенные фильтры", "Персональный радар", "Калькулятор со сценариями"],
    proCta: "Подробнее о PRO",
    newbie: "Я новичок — с чего начать", stActive: "акций сейчас", stReal: "с реальной суммой на человека", stVenues: "бирж",
  },
};

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang), L = TX[lang];
  const { promos, fetchedAt } = await getPromos(lang);
  // the Ukrainian page shows what a reader in Ukraine can join (as the catalog does by default)
  const open = (p: Promo) => p.category !== "farming" && (lang !== "uk" || geoAllowed(p, "UA")) && !(p.endsAt && p.endsAt < fetchedAt) && !(p.startsAt && p.startsAt > fetchedAt);
  const live = promos.filter(open);
  // featured: today's pins first (reachable, not region-only, no huge entry), then the best-ranked — 3 cards
  const pins = todayPins(promos, lang, fetchedAt);
  // 17.12: no advertised "up to $200,000 per person" pool shares in the top — a big figure must come with our realistic
  // estimate (same test as the card's «≈ $X» line), otherwise the promo stays in the catalog but not on the first screen
  // audit 18.12 (sections): "Binance Earn: RLUSD → фонд 250 тис. RLUSD" had no $ value, counted as $0 and passed — an amount
  // we can't price is not "small"
  const usdOrBig = (x?: { usd?: number }) => (x ? x.usd ?? Infinity : 0);
  const honest = (p: Promo) => { const v = p.meta?.value; const real = !!v && v.net !== undefined && v.basis !== "chance" && v.basis !== "max" && !v.unsure; const big = Math.max(usdOrBig(p.reward), usdOrBig(p.meta?.perUser)); return (real || big <= 2000) && p.meta?.community === undefined; };   // 19.12: no someone-else's-referral-code promos in the top
  const pinned = live.filter((p) => pins.some((x) => x.id === p.id) && honest(p));
  // one promo per exchange in the top (17.12: two KuCoin cards side by side looked like a list, not a choice)
  const featured = [...pinned, ...live.filter((p) => !pinned.includes(p) && !p.meta?.thin && !p.sponsored && honest(p)).sort((a, b) => friendlyRank(b) - friendlyRank(a))].filter((p, i, a) => a.findIndex((x) => x.venue.id === p.venue.id) === i).slice(0, 3);
  const venues = topVenues(live, 6).filter((v) => VENUES[v.id]);
  // ChatGPT review 18.12 (owner: "давай"): live figures under the promise — counted from the same list the catalog shows
  const running = promos.filter((p) => isRunning(p, fetchedAt));
  const realN = running.filter((p) => { const v = p.meta?.value; return !!v && v.net !== undefined && v.net > 0 && v.basis !== "chance" && v.basis !== "max" && !v.unsure; }).length;
  const venueN = new Set(running.map((p) => p.venue.id)).size;
  const stats: Array<[number, string]> = [[running.length, L.stActive], [venueN, L.stVenues], [realN, L.stReal]];
  // owner 17.12: country status on the featured cards. uk → checked for Ukraine; en/ru don't know the reader's country,
  // so they say whether the rules list country limits at all. Never "available" unless the rules confirm it.
  const countryLine = (p: Promo) => {
    const g = p.meta?.geo;
    if (lang === "uk") {
      const a = availability(g, "UA", p.venue.id);
      return a === "yes" ? "Україна: доступна за правилами" : a === "check" ? "Україна: є умови, перевірте" : "Україна: правила не вказують країни";
    }
    const limited = !!(g && (g.ex?.length || g.inc?.length || g.only || g.noEU || g.other));
    return lang === "en" ? (limited ? "Some countries excluded — check yours" : "Countries not stated in the rules")
      : (limited ? "Есть ограничения по странам — проверьте свою" : "Страны в правилах не указаны");
  };
  const link = "inline-flex min-h-11 items-center text-sm font-bold text-ink-2 underline decoration-line-2 underline-offset-4 hover:text-ink";

  return (
    <>
      <main>
        {/* audit 23.11 (SEO): who publishes the site and what it is called; audit 28.11: one #org entity, same url + logo */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson({
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "Organization", "@id": `https://${SITE.domain}/#org`, name: "PromoRadar", url: `https://${SITE.domain}/`, logo: `https://${SITE.domain}/icon-512.png` },
            { "@type": "WebSite", name: "PromoRadar", url: `https://${SITE.domain}/${lang}/`, inLanguage: lang, publisher: { "@id": `https://${SITE.domain}/#org` } },
          ],
        }).replace(/</g, "\\u003c") }} />

        {/* 1. hero: badge, two-tone promise, two actions + the illustration from the owner's mockup (17.12) */}
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_70%_at_80%_40%,rgb(200_255_61/0.10),transparent_70%)]" />
          <div className="mx-auto grid max-w-7xl items-center gap-6 px-4 pb-6 pt-5 sm:px-6 sm:pb-10 sm:pt-16 lg:grid-cols-[1.15fr_1fr]">
            <div>
              <p className="hidden items-center gap-2 rounded-full border border-lime/40 sm:inline-flex bg-lime/10 px-3 py-1 text-xs font-bold uppercase tracking-wide text-lime"><Icon name="shield" className="size-4" /> {L.badge}</p>
              <h1 className="text-3xl font-bold leading-[1.08] tracking-tight sm:mt-5 sm:text-6xl">{L.h1} <span className="text-ink-3">{L.h1b}</span></h1>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-ink-2 sm:mt-5 sm:text-lg">{L.sub}</p>
              <div className="mt-5 flex flex-wrap items-center gap-3 sm:mt-7">
                <a href={withBase(`/${lang}/promos/`)} className="btn btn-primary h-12 px-6 text-base">{L.explore} →</a>
                <a href={withBase(`/${lang}/learn/start/`)} className="btn btn-ghost h-12 px-6 text-base"><Icon name="help" className="size-5" /> {L.newbie}</a>
              </div>
              {/* owner 19.12: GoatCounter — after the home page, the exchange check is what visitors open most; it sits on the
                  first screen instead of being two clicks away */}
              <a href={withBase(`/${lang}/check/`)} className="group mt-4 hidden max-w-xl sm:flex items-center gap-3 rounded-2xl border border-lime/30 bg-lime/[0.05] px-4 py-3 transition-colors hover:border-lime/60">
                <Icon name="shield" className="size-6 shrink-0 text-lime" />
                <span className="min-w-0 flex-1">
                  <span className="block font-bold text-ink">{CHECK[lang][0]}</span>
                  <span className="block text-sm leading-snug text-ink-3">{CHECK[lang][1]}</span>
                </span>
                <span className="text-sm font-bold text-ink-2 group-hover:text-lime">→</span>
              </a>
              {/* 19.12 (ChatGPT): search on the home page — a plain GET form to the catalog, which reads ?q= */}
              <form action={withBase(`/${lang}/promos/`)} method="get" role="search" className="mt-4 flex max-w-xl gap-2">
                <label className="sr-only" htmlFor="home-q">{SEARCH[lang].label}</label>
                <input id="home-q" name="q" type="search" maxLength={60} placeholder={SEARCH[lang].ph} className="h-12 min-w-0 flex-1 rounded-xl border border-line bg-white/[0.03] px-4 text-base text-ink placeholder:text-ink-3 focus:border-lime/50 focus:outline-none" />
                <button type="submit" className="btn btn-ghost h-12 px-5 text-base">{SEARCH[lang].go}</button>
              </form>
              {/* 24.12 (audit brief 1.7): on a phone the exchange check is one line, so the first promo is closer to the first screen */}
              <a href={withBase(`/${lang}/check/`)} className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-ink-2 sm:hidden"><Icon name="shield" className="size-5 text-lime" />{CHECK[lang][0]} →</a>
              <dl className="mt-5 hidden max-w-xl grid-cols-3 gap-3 sm:mt-7 sm:grid">
                {stats.map(([n, label]) => (
                  <div key={label} className="rounded-xl border border-line bg-white/[0.02] px-3 py-2">
                    <dt className="sr-only">{label}</dt>
                    <dd className="text-2xl font-bold tabular-nums text-ink sm:text-3xl">{n}</dd>
                    <dd className="text-sm leading-snug text-ink-3">{label}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-4 hidden flex-wrap gap-x-6 sm:flex">
                <a href={withBase(`/${lang}/learn/quiz/`)} className={link}>{L.quiz}</a>
                <a href={withBase(`/${lang}/learn/how/`)} className={link}>{L.how} →</a>
              </div>
              <p className="mt-2 hidden text-sm text-ink-3 sm:block">{L.kicker}</p>
            </div>
            <HeroArt className="mx-auto hidden aspect-[6/5] w-full max-w-lg sm:block" />
          </div>
        </section>

        <RadarNewBanner lang={lang} />

        {/* 17.12 (conversion brief §1): on a phone the first promos come right after the short hero, «Акція дня» after them;
            from sm up the order stays as designed (deal, then top promos) */}
        <div className="flex flex-col">
        <div className="order-2 sm:order-1">
        {/* 1b. «Акція дня» (owner 17.12): one promo read by hand from the official rules, shown while it runs */}
        <DealOfDay lang={lang} now={fetchedAt} />
        </div>
        <div className="order-1 sm:order-2">


        {/* 2. top opportunities: 3 cards, the same card as the catalog (realistic amount, who gets paid, country line);
            old #promos links land here (owner 17.12: five blocks — the latest list duplicated this one and left) */}
        {featured.length > 0 && (
          <section id="promos" className="mx-auto max-w-7xl scroll-mt-16 px-4 pb-14 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{L.featured}</h2>
                <p className="mt-1 text-sm text-ink-3">{L.featuredSub}</p>
              </div>
              <a href={withBase(`/${lang}/promos/`)} className="inline-flex min-h-11 items-center text-sm font-bold text-ink-2 hover:text-ink">{L.featuredMore}</a>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {featured.map((p, i) => (
                <div key={p.id} className="flex flex-col gap-2">
                  <div className="flex-1 [&>*]:h-full"><PromoCard p={p} t={t} lang={lang} now={fetchedAt} index={i} pin={pins.find((x) => x.id === p.id)} /></div>
                  {lang !== "uk" && <p className="flex items-center gap-2 px-1 text-sm text-ink-3"><Icon name="globe" className="size-4 shrink-0" /> {countryLine(p)}</p>}
                  <a href={withBase(`/${lang}/p/${slugOf(p)}/`)} className="btn h-11 w-full border border-line bg-white/[0.04] text-sm font-bold text-ink hover:bg-white/[0.08]">{L.details} →</a>
                </div>
              ))}
            </div>
          </section>
        )}
        </div>
        </div>

        {/* 3. «find your opportunity»: categories and exchanges in one compact block (owner 17.12; replaces the separate
            category tiles and the exchange-radar teaser — the full radar is /exchanges/, Earn rates are /earn/) */}
        <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{L.catsTitle}</h2>
          <p className="mt-1 text-sm text-ink-3">{L.catsSub}</p>
          <div className="mt-6 rounded-3xl border border-line bg-surface p-4 sm:p-6">
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {L.cats.map((c) => (
                <li key={c.href}>
                  <a href={withBase(`/${lang}${c.href}`)} className="flex h-full min-h-28 flex-col items-center justify-center gap-3 rounded-2xl border border-line bg-white/[0.02] p-4 text-center hover:border-line-2 hover:bg-white/[0.05]">
                    <Icon name={c.icon} className="size-9 text-ink-2" />
                    <span className="text-sm font-bold leading-snug text-ink">{c.label}</span>
                  </a>
                </li>
              ))}
            </ul>
            {venues.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-5">
                <span className="mr-1 text-sm font-bold text-ink-3">{L.byVenue}</span>
                {venues.map((v) => (
                  <a key={v.id} href={withBase(`/${lang}/v/${v.id}/`)} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line px-3 text-sm font-bold text-ink-2 hover:border-line-2 hover:text-ink">
                    <VenueLogo v={v} size={20} /> {v.name}
                  </a>
                ))}
                <a href={withBase(`/${lang}/exchanges/`)} className="inline-flex min-h-11 items-center px-2 text-sm font-bold text-ink-2 underline decoration-line-2 underline-offset-4 hover:text-ink">{L.allVenues}</a>
              </div>
            )}
          </div>
        </section>

        {/* 4. why PromoRadar (links to the Trust Center) */}
        <WhyTrust lang={lang} />

        {/* 5. PRO teaser — lime frame + checks (mockup 17.12); honest: in development, nothing to buy */}
        <section id="pro" className="mx-auto max-w-7xl scroll-mt-20 px-4 pb-14 sm:px-6">
          <div className="relative overflow-hidden rounded-3xl border border-line bg-[radial-gradient(70%_120%_at_100%_100%,rgb(200_255_61/0.07),transparent_60%)] bg-surface p-6 sm:p-8">
            <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr_0.8fr] lg:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-lime px-2 py-0.5 text-sm font-bold text-on-accent">PRO</span>
                  <span className="rounded-md bg-amber/10 px-2 py-0.5 text-sm font-bold text-amber">{L.proSoon}</span>
                </div>
                <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">{L.proTitle}</h2>
                <p className="mt-2 max-w-xl text-ink-2">{L.proSub}</p>
                <a href={withBase(`/${lang}/pro/`)} className="btn btn-primary mt-6 h-12 px-6 text-base">{L.proCta} →</a>
              </div>
              <ul className="grid grid-cols-1 gap-3">
                {L.proFeat.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm font-bold text-ink-2"><Icon name="checkCircle" className="size-5 shrink-0 text-ink-3" /> {f}</li>
                ))}
              </ul>
              <ProArt className="hidden w-full max-w-xs justify-self-end lg:block" />
            </div>
          </div>
        </section>

        {HAS_TG && HAS_ADS && <div className="adv"><AdsSection t={t} /></div>}
      </main>
      <Footer t={t} fetchedAt={fetchedAt} lang={lang} />
    </>
  );
}
