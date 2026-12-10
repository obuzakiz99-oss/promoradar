import { alt, withOg } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CalendarTabs } from "@/components/SectionTabs";
import { getDict, isLocale, type Locale } from "@/lib/i18n";
import { getSales, SALES_SRC, type Sale, type PreIpoVenue } from "@/lib/sales";
import { dec, duration, fmtLabel } from "@/lib/format";
import { VenueLogo } from "@/components/VenueLogo";
import { CalAdd } from "@/components/CalAdd";
import { Hint } from "@/components/Hint";
import { Icon } from "@/components/Icon";
import { Footer } from "@/components/Sections";
import { SiteTour, TourButton } from "@/components/SiteTour";
import { SALES_TOUR } from "@/lib/tours/sales";
import { tourOf } from "@/lib/tours/types";
import { coinMonogram } from "@/lib/coinlogo";
import { VENUES, SITE, venueOf } from "@/config/site";

// audit 03.12 (texts): ICO Drops rounds and categories were printed raw on uk/ru — "IDO on Kommunitas", "Public Sale",
// "· Blockchain Service", "· Meme"; common words are localized at render time, project and platform names stay as they are
const WHERE_L: Record<"uk" | "ru", Array<[RegExp, string]>> = {
  uk: [[/\bpublic sale\b/i, "публічний продаж"], [/\btoken sale\b/i, "продаж токенів"], [/\b(I[DCKE]O|ICM) on\b/g, "$1 на"]],
  ru: [[/\bpublic sale\b/i, "публичная продажа"], [/\btoken sale\b/i, "продажа токенов"], [/\b(I[DCKE]O|ICM) on\b/g, "$1 на"]],
};
const CAT_L: Record<"uk" | "ru", Record<string, string>> = {
  uk: { "blockchain service": "блокчейн-сервіс", blockchain: "блокчейн", meme: "мемкоїн", lending: "кредитування", "ai agents": "AI-агенти", "artificial intelligence": "штучний інтелект", game: "гра", gaming: "ігри", stablecoin: "стейблкоїн", infrastructure: "інфраструктура", defi: "DeFi", exchange: "біржа", wallet: "гаманець", social: "соцмережа", payments: "платежі" },
  ru: { "blockchain service": "блокчейн-сервис", blockchain: "блокчейн", meme: "мемкоин", lending: "кредитование", "ai agents": "AI-агенты", "artificial intelligence": "искусственный интеллект", game: "игра", gaming: "игры", stablecoin: "стейблкоин", infrastructure: "инфраструктура", defi: "DeFi", exchange: "биржа", wallet: "кошелёк", social: "соцсеть", payments: "платежи" },
};
const whereL = (s: string, lang: Locale) => (lang === "en" ? s : WHERE_L[lang].reduce((a, [re, to]) => a.replace(re, to), s));
// audit 10.12 (texts): ICO Drops cuts long names ("Artificial Intellig…") — a cut name is looked up by its start
const catOne = (c: string, lang: "uk" | "ru") => {
  const k = c.replace(/…$/, "").toLowerCase().trim();
  if (CAT_L[lang][k]) return CAT_L[lang][k];
  const pre = c.endsWith("…") && k.length >= 4 ? Object.keys(CAT_L[lang]).find((x) => x.startsWith(k)) : undefined;
  return pre ? CAT_L[lang][pre] : c;
};
const catL = (s: string, lang: Locale) => (lang === "en" ? s : s.split(/\s*,\s*/).map((c) => catOne(c, lang)).join(", "));

export const revalidate = 3600;
type Params = Promise<{ lang: string }>;

const X: Record<Locale, {
  title: string; sub: string; how: string[]; risk: string; active: string; undated: string; upcoming: string; none: string; noIco: string;
  kind: Record<Sale["kind"], string>; starts: string; ends: string; noDate: string; raised: string; val: string; open: string; src: string; cal: (n: string) => string;
}> = {
  uk: {
    title: "Токен-сейли: де і коли", sub: "Публічні продажі нових токенів — Launchpad бірж, Binance Wallet, IDO на лаунчпадах. Що йде зараз і що стартує найближчим часом.",
    how: ["Відкрийте сейл і перевірте умови: хто може брати участь, KYC, мінімальна і максимальна сума, як рахують розподіл.", "Підготуйте гроші заздалегідь: на біржі — USDT або токен біржі на спот-рахунку; для IDO — гаманець і стейблкоїни в потрібній мережі.", "Подайте заявку у вікно підписки, потім отримайте токени й дочекайтеся лістингу."],
    risk: "Сейл — це не гарантований дохід: після лістингу ціна може впасти нижче ціни сейлу. Приватні раунди та «пресейли» ми не показуємо — серед них багато скаму.",
    active: "Ідуть зараз", undated: "Оголошені, дата ще не відома", upcoming: "Скоро", none: "Зараз немає публічних сейлів.", noIco: "Список з ICO Drops зараз не завантажився — показані лише анонси бірж.",
    kind: { exchange: "Біржа", wallet: "Гаманець", launchpad: "Лаунчпад" }, starts: "старт через", ends: "кінець через", noDate: "дату ще не оголосили",
    raised: "Збирають", val: "Оцінка проєкту (FDV)", open: "Деталі", src: "Список IDO / IEO: ICO Drops", cal: (n) => `Сейл ${n}`,
  },
  en: {
    title: "Token sales: where and when", sub: "Public sales of new tokens — exchange launchpads, Binance Wallet, IDOs on launchpads. What is live now and what starts soon.",
    how: ["Open the sale and check the rules: who can join, KYC, minimum and maximum amount, how the allocation works.", "Prepare the money in advance: on an exchange — USDT or the exchange token on spot; for an IDO — a wallet and stablecoins on the right chain.", "Subscribe in the window, then receive the tokens and wait for the listing."],
    risk: "A sale is not guaranteed profit: after the listing the price can fall below the sale price. We leave out private rounds and \"presales\" — many of them are scams.",
    active: "Live now", undated: "Announced, date not known yet", upcoming: "Coming up", none: "No public sales right now.", noIco: "The ICO Drops list did not load — only exchange announcements are shown.",
    kind: { exchange: "Exchange", wallet: "Wallet", launchpad: "Launchpad" }, starts: "starts in", ends: "ends in", noDate: "date not announced yet",
    raised: "Raising", val: "Project valuation (FDV)", open: "Details", src: "IDO / IEO list: ICO Drops", cal: (n) => `${n} sale`,
  },
  ru: {
    title: "Токен-сейлы: где и когда", sub: "Публичные продажи новых токенов — Launchpad бирж, Binance Wallet, IDO на лаунчпадах. Что идёт сейчас и что стартует в ближайшее время.",
    how: ["Откройте сейл и проверьте условия: кто может участвовать, KYC, минимальная и максимальная сумма, как считают распределение.", "Подготовьте деньги заранее: на бирже — USDT или токен биржи на спот-счёте; для IDO — кошелёк и стейблкоины в нужной сети.", "Подайте заявку в окно подписки, затем получите токены и дождитесь листинга."],
    risk: "Сейл — не гарантированный доход: после листинга цена может упасть ниже цены сейла. Приватные раунды и «пресейлы» мы не показываем — среди них много скама.",
    active: "Идут сейчас", undated: "Объявлены, дата ещё не известна", upcoming: "Скоро", none: "Сейчас нет публичных сейлов.", noIco: "Список с ICO Drops сейчас не загрузился — показаны только анонсы бирж.",
    kind: { exchange: "Биржа", wallet: "Кошелёк", launchpad: "Лаунчпад" }, starts: "старт через", ends: "конец через", noDate: "дату ещё не объявили",
    raised: "Собирают", val: "Оценка проекта (FDV)", open: "Детали", src: "Список IDO / IEO: ICO Drops", cal: (n) => `Сейл ${n}`,
  },
};
// audit 07.12 (wave 3): colour = meaning — only wallet sales (attention) are tinted; 14px data; neutral steps and panels
const KIND_CLS: Record<Sale["kind"], string> = { exchange: "bg-white/[0.06] text-ink", wallet: "bg-amber/10 text-amber", launchpad: "bg-white/[0.06] text-ink-2" };

const PRE: Record<Locale, { title: (c: string, t: string) => string; sub: string; risk: string; kind: Record<PreIpoVenue["kind"], string> }> = {
  uk: { title: (c, t) => `Pre-IPO ${c} (${t}): де взяти`, sub: "Токени, прив'язані до акцій компанії до її виходу на біржу. Усі біржі, де вони є зараз: підписка за ціною розміщення, торгівля або промоакції з нагородою в цьому токені.", risk: "Це не самі акції компанії, а токен біржі, що відстежує їхню ціну: правила, ліміти й доступність для України залежать від біржі.", kind: { subscribe: "Підписка", trade: "Торгівля", promo: "Акція" } },
  en: { title: (c, t) => `Pre-IPO ${c} (${t}): where to get it`, sub: "Tokens tied to the company's shares before it goes public. Every exchange that has one now: subscription at the offer price, trading, or promos paid in this token.", risk: "These are not the company's shares but an exchange token tracking their price: rules, limits and availability depend on the exchange.", kind: { subscribe: "Subscription", trade: "Trading", promo: "Promo" } },
  ru: { title: (c, t) => `Pre-IPO ${c} (${t}): где взять`, sub: "Токены, привязанные к акциям компании до её выхода на биржу. Все биржи, где они есть сейчас: подписка по цене размещения, торговля или промоакции с наградой в этом токене.", risk: "Это не сами акции компании, а токен биржи, отслеживающий их цену: правила, лимиты и доступность зависят от биржи.", kind: { subscribe: "Подписка", trade: "Торговля", promo: "Акция" } },
};
const PI_CLS: Record<PreIpoVenue["kind"], string> = { subscribe: "bg-white/[0.06] text-ink", trade: "bg-white/[0.06] text-ink-2", promo: "bg-white/5 text-ink-2" };

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return withOg({ alternates: alt(lang, "/sales"), title: X[lang].title, description: X[lang].sub });
}

export default async function SalesPage({ params }: { params: Params }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang), T = X[lang];
  // countdowns from the same moment the ICO Drops "N days left" were read
  const { sales, preIpo, fetchedAt, icoOk, now } = await getSales(lang);
  const PI = PRE[lang];
  const logoOf = (s: Sale) => (s.venueId && VENUES[s.venueId] ? venueOf(s.venueId) : { name: s.name, logo: s.logo, color: "#2a313b", ink: "#eef2f6", monogram: coinMonogram(s.ticker ?? s.name) });

  const Row = ({ s }: { s: Sale }) => {
    const at = s.status === "upcoming" ? s.startsAt : s.endsAt;
    return (
      <li data-tour="sales-row" className="card flex flex-wrap items-center gap-x-4 gap-y-3 p-4 hover:transform-none">
        <VenueLogo v={logoOf(s)} size={40} rounded="rounded-xl" />
        <div className="min-w-0 flex-1 basis-56">
          <div className="flex flex-wrap items-center gap-2">
            <span className="break-words font-bold">{s.name}</span>
            <span className={`rounded-md px-2 py-0.5 text-sm font-bold ${KIND_CLS[s.kind]}`}>{T.kind[s.kind]}</span>
          </div>
          <div className="mt-0.5 text-sm text-ink-2">{whereL(s.where, lang)}{s.category ? <span className="text-ink-3"> · {catL(s.category, lang)}</span> : null}</div>
        </div>
        <div data-tour="sales-time" className="min-w-32 text-sm">
          <div className={`font-mono font-bold ${at && at - now < 2 * 86400_000 ? "text-amber" : "text-ink"}`}>
            {at ? `${s.status === "upcoming" ? T.starts : T.ends} ${duration(at - now, t.time)}` : <span className="font-sans font-normal text-ink-3">{T.noDate}</span>}
          </div>
          {(s.raised || s.valuation) && (
            <div className="mt-0.5 font-mono text-sm text-ink-3">{/* audit 28.11 (texts): scraped "$21.5 M" printed raw on uk/ru */}{s.raised ? `${T.raised} ${dec(fmtLabel(s.raised, lang), lang)}` : ""}{s.raised && s.valuation ? " · " : ""}{s.valuation ? `${T.val} ${dec(fmtLabel(s.valuation, lang), lang)}` : ""}</div>
          )}
        </div>
        <div data-tour="sales-actions" className="flex items-center gap-2">
          {at && at > now && <CalAdd lang={lang} file={`sale-${s.ticker ?? s.name}`} ev={{
            uid: s.id.replace(/[^a-z0-9]/gi, "-"), at: s.status === "upcoming" ? at - 3600_000 : at - 6 * 3600_000,
            title: T.cal(s.ticker ?? s.name), description: `${s.where}${s.raised ? ` · ${s.raised}` : ""}`,
            url: s.external ? s.source : `https://${SITE.domain.split("/")[0]}${s.href}`,
          }} />}
          <a href={s.href} {...(s.external ? { target: "_blank", rel: "noopener" } : {})} className="btn btn-ghost h-9 px-3.5 text-sm">{T.open}{s.external ? " ↗" : " →"}</a>
        </div>
      </li>
    );
  };

  // audit 14.11: "Live now 7" held 6 rows without any date — those are announcements, listed separately
  const groups: Array<[string, Sale[]]> = [
    [T.active, sales.filter((s) => s.status === "active" && s.endsAt)],
    [T.upcoming, sales.filter((s) => s.status === "upcoming")],
    [T.undated, sales.filter((s) => s.status === "active" && !s.endsAt)],
  ];
  return (
    <>
      <main className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6">
        <div data-tour="sales-tabs"><CalendarTabs lang={lang} active="sales" updated={fetchedAt} /></div>
        <h1 className="mt-8 font-display text-3xl font-semibold tracking-tight sm:text-5xl">{T.title}</h1>
        <p className="mt-3 max-w-3xl text-ink-2 sm:text-lg">{T.sub}</p>
        <TourButton lang={lang} className="mt-3" />

        <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <ol data-tour="sales-how" className="card space-y-2.5 p-5 text-sm hover:transform-none">
            {T.how.map((h, i) => (
              <li key={i} className="flex gap-3"><span className="grid size-6 shrink-0 place-items-center rounded-md bg-white/5 font-mono text-sm font-bold text-ink-2">{i + 1}</span><span className="text-ink-2">{h}</span></li>
            ))}
          </ol>
          <p data-tour="sales-risk" className="rounded-2xl border border-amber/30 bg-amber/[0.05] p-5 text-sm leading-relaxed text-ink-2"><Icon name="alert" className="text-amber" /> {T.risk}</p>
        </div>

        {/* pre-IPO tokens: one block per company, every exchange that has it (owner 13.11) */}
        {preIpo.map((g) => (
          <section key={g.company} data-tour="sales-preipo" className="mt-10 rounded-2xl border border-line bg-white/[0.02] p-5">
            <h2 className="text-2xl font-bold tracking-tight">{PI.title(g.company, g.ticker)} <span className="font-mono text-base text-ink-3">· {g.venues.length} {({ uk: g.venues.length === 1 ? "біржа" : g.venues.length < 5 ? "біржі" : "бірж", en: g.venues.length === 1 ? "exchange" : "exchanges", ru: g.venues.length === 1 ? "биржа" : g.venues.length < 5 ? "биржи" : "бирж" } as const)[lang]}</span></h2>
            <p className="mt-1 max-w-3xl text-sm text-ink-2">{PI.sub}</p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {g.venues.map((v) => (
                <li key={v.venueId}>
                  <a href={v.href} className="card flex h-full items-center gap-3 p-3.5">
                    <VenueLogo v={venueOf(v.venueId)} size={34} rounded="rounded-lg" />
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2"><span className="font-bold">{v.venue}</span><span className={`rounded-md px-1.5 py-0.5 text-sm font-bold ${PI_CLS[v.kind]}`}>{PI.kind[v.kind]}</span></span>
                      <span className="mt-0.5 line-clamp-2 block break-words text-sm text-ink-3">{v.title}</span>
                    </span>
                    {v.n > 1 && <span className="shrink-0 font-mono text-sm text-ink-3">+{v.n - 1}</span>}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-ink-3"><Icon name="alert" className="text-amber" /> {PI.risk}</p>
          </section>
        ))}

        {!icoOk && <p className="mt-6 text-sm text-ink-3">{T.noIco}</p>}
        {sales.length === 0 ? <p className="mt-10 rounded-2xl border border-dashed border-line-2 p-8 text-center text-ink-2">{T.none}</p> : groups.filter(([, l]) => l.length).map(([h, l]) => (
          <section key={h} className="mt-10">
            <h2 data-tour="sales-group" className="text-2xl font-bold tracking-tight">{h} <span className="font-mono text-base text-ink-3">{l.length}</span></h2>
            <ul className="mt-4 space-y-2">{l.map((s) => <Row key={s.id} s={s} />)}</ul>
          </section>
        ))}

        <div className="mt-6 text-xs text-ink-3"><a href={SALES_SRC} target="_blank" rel="noopener" className="font-bold text-ink-2 hover:text-ink">{T.src} ↗</a> <Hint lang={lang}>{T.risk}</Hint></div>
      </main>
      <Footer t={t} fetchedAt={fetchedAt} lang={lang} />
      <SiteTour lang={lang} {...tourOf(SALES_TOUR, lang)} />
    </>
  );
}
