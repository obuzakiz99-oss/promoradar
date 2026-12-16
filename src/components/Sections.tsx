import { langOf, plural } from "@/lib/format";
import type { Dict } from "@/lib/i18n";
import type { SourceStatus } from "@/lib/sources";
import { HAS_ADS, HAS_TG, PRO, SITE, VENUES } from "@/config/site";
import { TgIcon } from "./Header";
import { LogoMark } from "./Logo";
import { Icon } from "./Icon";
import { withBase } from "@/lib/base";
import { AFF } from "@/lib/disclosure";
import { TOUR_LABEL, tourHref } from "@/lib/tour";

export function HowItWorks({ t }: { t: Dict }) {
  return (
    <section id="how" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-20 sm:px-6">
      <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{t.how.title}</h2>
      <ol className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
        {t.how.steps.map(([title, body], i) => (
          <li key={title} className="card relative overflow-hidden p-6">
            <span className="grid size-10 place-items-center rounded-xl bg-white/5 font-mono text-sm font-bold text-ink-2">{i + 1}</span>
            <h3 className="mt-5 text-lg font-bold">{title}</h3>
            <p className="mt-2 leading-relaxed text-ink-2">{body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** 16.12 "Why PromoRadar": four promises that are true today + the Trust Center link; the affiliate line comes from lib/disclosure. */
const TRUST: Record<"uk" | "en" | "ru", { title: string; more: string; items: Array<[string, string]> }> = {
  uk: { title: "Чому PromoRadar", more: "Як ми перевіряємо акції →", items: [
    ["Офіційні джерела", "Акції беремо з API, оголошень і офіційних каналів бірж. Біля кожної — посилання на правила."],
    ["Прозорі умови", "Поріг входу, KYC, дедлайн і скільки людей отримають нагороду. Чого правила не кажуть — пишемо «невідомо»."],
    ["Доступність у вашій країні", "Оберіть країну — бачите, де акція недоступна за правилами акції чи загальними умовами біржі."],
    ["Реальна вигода", "Показуємо, скільки ймовірно отримає одна людина, а не рекламне «до», і відрізняємо гроші від ваучерів."],
  ] },
  en: { title: "Why PromoRadar", more: "How we check promos →", items: [
    ["Official sources", "Promos come from exchange APIs, announcements and official channels. Each one links to its rules."],
    ["Transparent reward conditions", "Entry threshold, KYC, deadline and how many people get rewarded. What the rules don't say, we mark \"unknown\"."],
    ["Country eligibility", "Pick your country to see where a promo is closed by its own rules or by the exchange's general terms."],
    ["Real reward value", "We show what one person is likely to get, not the advertised \"up to\", and tell cash apart from vouchers."],
  ] },
  ru: { title: "Почему PromoRadar", more: "Как мы проверяем акции →", items: [
    ["Официальные источники", "Акции берём из API, объявлений и официальных каналов бирж. У каждой — ссылка на правила."],
    ["Прозрачные условия", "Порог входа, KYC, дедлайн и сколько людей получат награду. Чего правила не говорят — пишем «неизвестно»."],
    ["Доступность в вашей стране", "Выберите страну — видите, где акция недоступна по правилам акции или общим условиям биржи."],
    ["Реальная выгода", "Показываем, сколько вероятно получит один человек, а не рекламное «до», и отличаем деньги от ваучеров."],
  ] },
};
const TRUST_ICONS = ["shield", "scroll", "globe", "chart"] as const;
export function WhyTrust({ lang }: { lang: string }) {
  const L = (["uk", "en", "ru"].includes(lang) ? lang : "en") as "uk" | "en" | "ru";
  const T = TRUST[L];
  // 17.12 (owner's mockup): one row of four promises with big lime icons, no boxes; divided by thin lines on desktop
  return (
    <section id="trust" className="mx-auto max-w-7xl scroll-mt-20 px-4 pb-14 sm:px-6">
      <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{T.title}</h2>
      <ul className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-line">
        {T.items.map(([title, body], i) => (
          <li key={title} className="flex gap-4 lg:px-6 lg:first:pl-0 lg:last:pr-0">
            <Icon name={TRUST_ICONS[i] ?? "check"} className="size-10 shrink-0 text-lime" />
            <div>
              <h3 className="text-base font-bold">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink-3">{body}</p>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
        <p className="text-sm text-ink-3">{AFF[L].short}</p>
        <a href={withBase(`/${lang}/trust/`)} className="inline-flex min-h-11 items-center text-sm font-bold text-lime hover:underline">{T.more}</a>
      </div>
    </section>
  );
}

const KIND_ORDER = ["cex", "dex", "defi", "airdrop"] as const;

export function SourcesSection({ t, status }: { t: Dict; status: Record<string, SourceStatus> }) {
  const rows = Object.entries(status);
  return (
    <section id="sources" className="mx-auto max-w-7xl scroll-mt-20 px-4 pb-20 sm:px-6">
      <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{t.sources.title}</h2>
      <p className="mt-3 max-w-2xl text-ink-2">{t.sources.sub}</p>
      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {KIND_ORDER.map((k) => {
          const items = rows.filter(([, s]) => s.kind === k).sort((a, b) => b[1].count - a[1].count);
          if (!items.length) return null;
          return (
            <div key={k} className="card p-5 hover:transform-none">
              <div className="text-sm font-bold text-ink-2">{t.kinds[k]}</div>
              <ul className="mt-3 space-y-2">
                {items.map(([id, s]) => (
                  <li key={id} className="flex items-center gap-2.5 text-sm">
                    <span className={`size-2 rounded-full ${s.ok ? "bg-ink-3" : "bg-rose"}`} title={s.ok ? t.sources.ok : `${t.sources.fail}: ${s.error ?? ""}`} />
                    <span className="font-bold text-ink">{s.name}</span>
                    <span className="rounded border border-line px-1 text-sm text-ink-3">{s.via}</span>
                    <span className="ml-auto font-mono text-sm text-ink-3">{s.ok ? `${s.count} ${plural(s.count, langOf(t.sources.items), "promo")}` : t.sources.fail}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function AdsSection({ t }: { t: Dict }) {
  return (
    <section id="advertise" className="mx-auto max-w-7xl scroll-mt-20 px-4 pb-20 sm:px-6">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{t.ads.title}</h2>
          <p className="mt-3 max-w-md text-ink-2">{t.ads.sub}</p>
          <a href={SITE.contact} target="_blank" rel="noopener" className="btn btn-primary mt-6 h-12 px-6"><TgIcon /> {t.ads.cta}</a>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {t.ads.plans.map(([name, desc, price]) => (
            <div key={name} className="card flex flex-col p-5 hover:transform-none">
              <div className="font-bold">{name}</div>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-3">{desc}</p>
              <div className="mt-4 font-mono text-lg font-bold text-ink">{price}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const Check = () => (
  <svg className="mt-0.5 size-4 shrink-0 text-ink-3" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0Z" clipRule="evenodd" /></svg>
);

export function ProSection({ t }: { t: Dict }) {
  const href = PRO.checkoutUrl || SITE.telegram;
  return (
    <section id="pro" className="mx-auto max-w-7xl scroll-mt-20 px-4 pb-24 sm:px-6">
      <div className="relative overflow-hidden rounded-3xl border border-line bg-bg-2 px-6 py-14 sm:px-12">
        {/* audit 07.12 (wave 3): no lime glow or tinted Pro card — lime stays on the buttons; labels 14px, footnotes 12px */}
        <div className="relative mx-auto max-w-2xl text-center">
          <div className="mx-auto w-fit"><LogoMark size={44} /></div>
          <h2 className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl">{t.pro.title}</h2>
          <p className="mt-3 text-lg text-ink-2">{t.pro.sub}</p>
        </div>
        <div className="relative mx-auto mt-12 grid grid-cols-1 max-w-4xl gap-4 md:grid-cols-2">
          <div className="card p-7 hover:transform-none">
            <div className="text-sm font-bold text-ink-2">Free</div>
            <div className="mt-2 text-3xl font-bold">{t.pro.free}</div>
            <ul className="mt-6 space-y-3 text-ink-2">
              {t.pro.freeFeatures.map((f) => <li key={f} className="flex gap-2.5"><Check />{f}</li>)}
            </ul>
          </div>
          <div className="card relative p-7 ring-1 ring-line-2 hover:transform-none">
            <span className="absolute right-5 top-5 rounded-full bg-white/10 px-2.5 py-1 text-sm font-bold text-ink">{t.pro.popular}</span>
            <div className="text-sm font-bold text-ink-2">Pro</div>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-3xl font-bold">${PRO.priceMonthUsd}</span>
              <span className="text-ink-3">{t.pro.month}</span>
              <span className="ml-3 text-sm text-ink-3">· ${PRO.priceYearUsd}{t.pro.year}</span>
            </div>
            <ul className="mt-6 space-y-3">
              {t.pro.proFeatures.map((f) => <li key={f} className="flex gap-2.5"><Check />{f}</li>)}
            </ul>
            <a href={href} target="_blank" rel="noopener" className="btn btn-primary mt-8 h-12 w-full text-base">
              {PRO.checkoutUrl ? null : <TgIcon />} {t.pro.cta}
            </a>
            {!PRO.checkoutUrl && <p className="mt-3 text-center text-sm text-ink-3">{t.pro.soon}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}

// audit 07.12: the same names as the menus (NAMES); "Інструменти" went (/tools/ only redirected to the home page)
/** 17.12 footer grouped by purpose (owner's brief): every old link is kept (SEO, audit 24.11), only arranged in columns. */
type FootLink = [href: string, label: Record<"uk" | "en" | "ru", string>];
const FL = (uk: string, en: string, ru: string) => ({ uk, en, ru });
const FOOT_GROUPS: Array<[Record<"uk" | "en" | "ru", string>, FootLink[]]> = [
  [FL("Акції", "Promotions", "Акции"), [
    ["/promos/", FL("Усі акції", "All promotions", "Все акции")], ["/bonuses/", FL("Бонуси новачкам", "Welcome bonuses", "Бонусы новичкам")],
    ["/drops/", FL("Роздачі токенів", "Airdrops", "Раздачи токенов")], ["/zero-fees/", FL("0% комісії", "0% fees", "0% комиссии")],
    ["/calendar/", FL("Календар акцій", "Promo calendar", "Календарь акций")], ["/exchanges/", FL("Рейтинг бірж", "Exchange ranking", "Рейтинг бирж")],
  ]],
  [FL("Дохід", "Earn", "Доход"), [
    ["/earn/", FL("Відсотки на біржі (Earn)", "Exchange interest (Earn)", "Проценты на бирже (Earn)")], ["/launchpools/", FL("Launchpool", "Launchpools", "Launchpool")],
    ["/dex/", FL("DeFi-пули", "DeFi pools", "DeFi-пулы")], ["/unlocks/", FL("Розблокування токенів", "Token unlocks", "Разблокировки токенов")],
    ["/calc/", FL("Калькулятор", "Calculator", "Калькулятор")],
  ]],
  [FL("Навчання", "Learn", "Обучение"), [
    ["/learn/", FL("Новачкам", "Beginners", "Новичкам")], ["/learn/how/", FL("Як це працює", "How it works", "Как это работает")],
    ["/blog/", FL("Блог", "Blog", "Блог")], ["/check/", FL("Перевірка посилань", "Link checker", "Проверка ссылок")], ["/more/", FL("Ще", "More", "Ещё")],
  ]],
  [FL("PromoRadar", "PromoRadar", "PromoRadar"), [
    ["/about/", FL("Про нас", "About", "О нас")], ["/trust/", FL("Центр довіри", "Trust Center", "Центр доверия")], ["/pro/", FL("PRO", "PRO", "PRO")],
    ["/privacy/", FL("Конфіденційність", "Privacy", "Конфиденциальность")], ["/terms/", FL("Умови використання", "Terms of use", "Условия использования")], ["/api/", FL("API", "API", "API")],
  ]],
];
const FOOT_VENUES = ["binance", "bybit", "okx", "bitget", "kucoin", "gate", "mexc", "htx", "bingx", "bitrue", "lbank", "toobit", "whitebit", "kraken", "biconomy", "phemex", "xt", "coinstore", "btse", "hyperliquid", "lighter", "aster", "paradex"];

export function Footer({ t, fetchedAt, lang }: { t: Dict; fetchedAt: number; lang: string }) {
  const L = (["uk", "en", "ru"].includes(lang) ? lang : "en") as "uk" | "en" | "ru";
  const a = "inline-flex min-h-11 items-center text-ink-3 hover:text-ink md:min-h-8";
  return (
    <footer className="border-t border-line">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-4 lg:grid-cols-6">
          <div className="col-span-2">
            <div className="flex items-center gap-2.5 font-display font-semibold"><LogoMark /> {SITE.name}</div>
            <p className="mt-4 text-sm leading-relaxed text-ink-3">{t.footer.disclaimer}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {HAS_TG && <a href={SITE.telegram} target="_blank" rel="noopener" className="btn btn-ghost h-10"><TgIcon /> Telegram</a>}
              <a href={withBase(`/rss-${lang}.xml`)} className="btn btn-ghost h-10">RSS</a>
              {HAS_TG && HAS_ADS && <a href={withBase(`/${lang}#advertise`)} className="btn btn-ghost h-10">{t.ads.title}</a>}
            </div>
          </div>
          {/* audit 24.11 (SEO): plain links to every section; audit 07.12: each nav has its own name, links ≥ 44px on touch */}
          {FOOT_GROUPS.map(([h, links]) => (
            <nav key={h.en} aria-label={h[L]} className="text-sm">
              <h2 className="font-bold text-ink">{h[L]}</h2>
              <ul className="mt-2">
                {links.map(([href, label]) => <li key={href}><a href={withBase(`/${lang}${href}`)} className={a}>{label[L]}</a></li>)}
                {h.en === "Learn" && <li><a href={tourHref(withBase(""), lang)} className={a}>{TOUR_LABEL[L]}</a></li>}
              </ul>
            </nav>
          ))}
        </div>
        <nav aria-label={({ uk: "Біржі", en: "Exchanges", ru: "Биржи" } as const)[L]} className="mt-8 border-t border-line pt-6 text-sm">
          <h2 className="font-bold text-ink">{({ uk: "Біржі", en: "Exchanges", ru: "Биржи" } as const)[L]}</h2>
          <ul className="mt-2 flex flex-wrap gap-x-4">
            {FOOT_VENUES.filter((id) => VENUES[id]).map((id) => <li key={id}><a href={withBase(`/${lang}/v/${id}/`)} className={`${a} min-w-6 justify-center`}>{VENUES[id].name}</a></li>)}
          </ul>
        </nav>
        <div className="mt-6 flex flex-wrap justify-between gap-2 text-xs text-ink-3">
          <p>© {new Date(fetchedAt).getFullYear()} {SITE.name}. {t.footer.rights}</p>
          <p className="font-mono">
            {t.footer.updated}: {new Date(fetchedAt).toLocaleString(lang === "uk" ? "uk-UA" : lang === "ru" ? "ru-RU" : "en-GB", { hour: "2-digit", minute: "2-digit", day: "numeric", month: "short", timeZone: "UTC" })} UTC
          </p>
        </div>
      </div>
    </footer>
  );
}
