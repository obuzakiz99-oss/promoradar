import { ldJson } from "@/lib/ldjson";
import { friendlyRank } from "@/lib/rank";
import { notFound } from "next/navigation";
import { getDict, isLocale, type Locale } from "@/lib/i18n";
import { getPromos } from "@/lib/promos";
import { getEarn } from "@/lib/earn";
import { HomeQuick } from "@/components/HomeQuick";
import { HeroArt, ProArt } from "@/components/HeroArt";
import { VenueLogo } from "@/components/VenueLogo";
import { honestTitle } from "@/components/PromoCard";
import { titleOf } from "@/lib/titletpl";
import { promoTraits } from "@/lib/level";
import { ago } from "@/lib/format";
import { HAS_ADS, HAS_TG, SITE } from "@/config/site";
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

export const revalidate = 900; // 15 min, same as SITE.revalidateSeconds

/**
 * Home page, redesigned 16.12 (owner: "it looks heavy"; brief "Homepage UI simplification"). Order: hero → 3 featured
 * promos → categories → why PromoRadar → PRO teaser → latest 6 → footer. The full finder with filters moved to /promos/
 * (same component, same URL filters); the exchange radar, «Можна почати сьогодні» and the Launchpool teaser left the
 * home page — their pages (/promos/, /earn/, /launchpools/) and the menu still lead to them.
 */
// tiles carry no counts: the catalog hides thin/low-value promos, so a raw count here would not match the list behind it
type Cat = { icon: IconName; label: string; href: string };
const TX: Record<Locale, {
  kicker: string; badge: string; h1: string; h1b: string; sub: string; details: string; whySub: string; catsSub: string; featuredMore: string; explore: string; how: string; quiz: string; beginner: string;
  featured: string; featuredSub: string; catsTitle: string; cats: Cat[];
  proTitle: string; proSub: string; proSoon: string; proFeat: string[]; proCta: string;
  latest: string; all: string;
}> = {
  uk: {
    kicker: `Оновлюється кожні ${REFRESH_MIN} хвилин`,
    badge: "Криптобонуси, які варто брати", h1: "Найкращі бонуси криптобірж —", h1b: "і скільки вони реально варті", details: "Деталі", whySub: "Офіційні умови, доступність за країнами й реальна сума — на кожній акції.", catsSub: "Знайдіть саме те, що вам потрібно.", featuredMore: "Переглянути всі акції →",
    sub: "Акції бірж з офіційних джерел: порівнюйте реальну винагороду й бачте приховані умови до того, як почнете.",
    explore: "Переглянути акції", how: "Як це працює", quiz: "Підібрати акцію за 4 питання →", beginner: "Вперше в крипті? Почніть тут →",
    featured: "Варто уваги зараз", featuredSub: "Доступні, з реальною сумою на одну людину.",
    catsTitle: "Категорії",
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
    latest: "Нові акції", all: "Усі акції →",
  },
  en: {
    kicker: `Updated every ${REFRESH_MIN} minutes`,
    badge: "Crypto bonuses worth taking", h1: "Find the best crypto bonuses.", h1b: "Know what they're really worth.", details: "Details", whySub: "Official terms, country availability and the real amount — on every promo.", catsSub: "Find exactly what you need.", featuredMore: "View all promotions →",
    sub: "Exchange promotions from official sources: compare real rewards and see hidden conditions before you start.",
    explore: "Explore promotions", how: "How it works", quiz: "Find a promo in 4 questions →", beginner: "New to crypto? Start here →",
    featured: "Featured promotions", featuredSub: "Open to join, with a realistic amount per person.",
    catsTitle: "Explore by category",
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
    latest: "Latest promotions", all: "All promotions →",
  },
  ru: {
    kicker: `Обновляется каждые ${REFRESH_MIN} минут`,
    badge: "Криптобонусы, которые стоит брать", h1: "Лучшие бонусы криптобирж —", h1b: "и сколько они реально стоят", details: "Подробнее", whySub: "Официальные условия, доступность по странам и реальная сумма — у каждой акции.", catsSub: "Найдите именно то, что вам нужно.", featuredMore: "Смотреть все акции →",
    sub: "Акции бирж из официальных источников: сравнивайте реальную награду и видьте скрытые условия до того, как начнёте.",
    explore: "Смотреть акции", how: "Как это работает", quiz: "Подобрать акцию за 4 вопроса →", beginner: "Впервые в крипте? Начните здесь →",
    featured: "Стоит внимания сейчас", featuredSub: "Доступные, с реальной суммой на одного человека.",
    catsTitle: "Категории",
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
    latest: "Новые акции", all: "Все акции →",
  },
};

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang), L = TX[lang];
  const [{ promos, fetchedAt }, earn] = await Promise.all([getPromos(lang), getEarn().catch(() => null)]);
  // the Ukrainian page shows what a reader in Ukraine can join (as the catalog does by default)
  const open = (p: Promo) => p.category !== "farming" && (lang !== "uk" || geoAllowed(p, "UA")) && !(p.endsAt && p.endsAt < fetchedAt) && !(p.startsAt && p.startsAt > fetchedAt);
  const live = promos.filter(open);
  // featured: today's pins first (reachable, not region-only, no huge entry), then the best-ranked — 3 cards
  const pins = todayPins(promos, lang, fetchedAt);
  const pinned = live.filter((p) => pins.some((x) => x.id === p.id));
  const featured = [...pinned, ...live.filter((p) => !pinned.includes(p) && !p.meta?.thin && !p.sponsored).sort((a, b) => friendlyRank(b) - friendlyRank(a))].slice(0, 3);
  const latest = live.filter((p) => !featured.includes(p) && !p.meta?.thin).sort((a, b) => b.publishedAt - a.publishedAt).slice(0, 5);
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
          <div className="mx-auto grid max-w-7xl items-center gap-6 px-4 pb-10 pt-10 sm:px-6 sm:pt-16 lg:grid-cols-[1.15fr_1fr]">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-lime/40 bg-lime/10 px-3 py-1 text-xs font-bold uppercase tracking-wide text-lime"><Icon name="shield" className="size-4" /> {L.badge}</p>
              <h1 className="mt-5 text-4xl font-bold leading-[1.08] tracking-tight sm:text-6xl">{L.h1} <span className="text-ink-3">{L.h1b}</span></h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-2 sm:text-lg">{L.sub}</p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a href={withBase(`/${lang}/promos/`)} className="btn btn-primary h-12 px-6 text-base">{L.explore} →</a>
                <a href={withBase(`/${lang}/learn/how/`)} className="btn btn-ghost h-12 px-6 text-base"><Icon name="help" className="size-5" /> {L.how}</a>
              </div>
              <div className="mt-4 flex flex-wrap gap-x-6">
                <a href={withBase(`/${lang}/learn/quiz/`)} className={link}>{L.quiz}</a>
                <a href={withBase(`/${lang}/learn/start/`)} className={link}>{L.beginner}</a>
              </div>
              <p className="mt-2 text-sm text-ink-3">{L.kicker}</p>
            </div>
            <HeroArt className="mx-auto hidden aspect-[6/5] w-full max-w-lg sm:block" />
          </div>
        </section>

        {/* 2. featured: 4 cards, the same card as the catalog (realistic amount, who gets paid, country badge) */}
        {featured.length > 0 && (
          <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">{L.featured}</h2>
                <p className="mt-1 text-sm text-ink-3">{L.featuredSub}</p>
              </div>
              <a href={withBase(`/${lang}/promos/`)} className="inline-flex min-h-11 items-center text-sm font-bold text-ink-2 hover:text-ink">{L.featuredMore}</a>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {featured.map((p, i) => (
                <div key={p.id} className="flex flex-col gap-2">
                  <div className="flex-1 [&>*]:h-full"><PromoCard p={p} t={t} lang={lang} now={fetchedAt} index={i} pin={pins.find((x) => x.id === p.id)} /></div>
                  <p className="flex items-center gap-2 px-1 text-sm text-ink-3"><Icon name="globe" className="size-4 shrink-0" /> {countryLine(p)}</p>
                  <a href={withBase(`/${lang}/p/${slugOf(p)}/`)} className="btn h-11 w-full border border-line bg-white/[0.04] text-sm font-bold text-ink hover:bg-white/[0.08]">{L.details} →</a>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 2b. two one-line teasers: the best plain Earn rate today + a mini exchange radar (owner 17.12) */}
        <HomeQuick promos={live} offers={earn?.offers} lang={lang} />

        {/* 3. categories: six equal tiles with big lime icons (owner's mockup 17.12) */}
        <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{L.catsTitle}</h2>
          <p className="mt-1 text-sm text-ink-3">{L.catsSub}</p>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {L.cats.map((c) => (
              <li key={c.href}>
                <a href={withBase(`/${lang}${c.href}`)} className="card flex h-full min-h-32 flex-col items-center justify-center gap-3 p-4 text-center">
                  <Icon name={c.icon} className="size-10 text-ink-2" />
                  <span className="text-sm font-bold leading-snug text-ink">{c.label}</span>
                </a>
              </li>
            ))}
          </ul>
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

        {/* 6. latest: a short preview; the full list with filters is /promos/ (old #promos links land here) */}
        {latest.length > 0 && (
          <section id="promos" className="mx-auto max-w-7xl scroll-mt-16 px-4 pb-16 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <h2 className="text-2xl font-bold tracking-tight">{L.latest}</h2>
              <a href={withBase(`/${lang}/promos/`)} className={link}>{L.all}</a>
            </div>
            {/* 17.12 (mockup): compact rows instead of six big cards — logo, title, exchange · when, arrow */}
            <ul className="mt-6 divide-y divide-line overflow-hidden rounded-2xl border border-line">
              {latest.map((p) => (
                <li key={p.id}>
                  <a href={withBase(`/${lang}/p/${slugOf(p)}/`)} className="flex min-h-16 items-center gap-4 px-4 py-3 hover:bg-white/[0.03] sm:px-5">
                    <VenueLogo v={p.venue} size={36} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold text-ink sm:text-base">{honestTitle(titleOf(p, lang), promoTraits(p), lang) ?? p.title}</span>
                      <span className="mt-0.5 block text-sm text-ink-3">{p.venue.name} · {ago(fetchedAt - p.publishedAt, t.time)}</span>
                    </span>
                    <svg viewBox="0 0 16 16" className="size-4 shrink-0 text-ink-3" aria-hidden="true"><path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex justify-center">
              <a href={withBase(`/${lang}/promos/`)} className="btn btn-primary h-12 px-6 text-base">{L.explore}</a>
            </div>
          </section>
        )}
        {HAS_TG && HAS_ADS && <div className="adv"><AdsSection t={t} /></div>}
      </main>
      <Footer t={t} fetchedAt={fetchedAt} lang={lang} />
    </>
  );
}
