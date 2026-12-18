"use client";
import { useEffect, useMemo, useState } from "react";
import type { Locale } from "@/lib/i18n";
import { getDict } from "@/lib/i18n";
import type { Promo, Venue } from "@/lib/types";
import { geoAllowed, readCountry } from "@/lib/geo";
import { duration } from "@/lib/format";
import { VenueLogo } from "./VenueLogo";
import { HAS_ALERTS, MAX_ALERT_VENUES, botLink, radarPayload } from "@/lib/tgalerts";

/**
 * «Мій радар» (phase 3 brief, FREE retention, 17.12): the reader picks exchanges and promo types once; the page then
 * shows what is NEW for them since the last visit and what of theirs ends soon. Everything stays in this browser
 * (localStorage "pr:radar"), no account, nothing sent anywhere unless the reader taps «Отримувати в Telegram» (18.12). Country comes from the site-wide choice (pr:cc).
 */
export interface RadarPromo {
  id: string; title: string; venue: Venue; href: string; category: string; publishedAt: number; endsAt?: number;
  reward?: string; geo?: NonNullable<Promo["meta"]>["geo"];
  /** what taking part needs, from the parsed rules: nothing / a deposit or stake / trading; unknown when not stated */
  need: Need;
  /** futures / perpetuals in the rules */
  futures?: boolean;
  /** identity check: true / false only when the checked rules say so; undefined = unknown (almost always) */
  kyc?: boolean;
  /** our realistic estimate in $ (the card's «≈ $X»), only when reliable */
  real?: number;
}
export type Need = "none" | "deposit" | "trade" | "unknown";
type Part = "all" | "noDeposit" | "noTrade" | "deposit" | "trade";
type Aim = "exchange" | "hunter" | "trader";
interface Prefs { venues: string[]; cats: string[]; part: Part; aims: Aim[] }
const AIMS: Aim[] = ["exchange", "hunter", "trader"];
// PRO strategy brief (17.12): three ways people use the site — a promo fits if it fits ANY chosen interest
const WEEK = 7 * 86400_000;
const aimFits = (p: RadarPromo, a: Aim, now: number) =>
  a === "exchange" ? ["earn", "bonus", "referral", "airdrop"].includes(p.category)
  : a === "hunter" ? p.need === "none" || ["bonus", "airdrop", "referral"].includes(p.category) || (!!p.endsAt && p.endsAt - now < WEEK)
  : p.category === "competition" || !!p.futures || p.need === "trade";
const KEY = "pr:radar", SEEN = "pr:radar:seen";
const PARTS: Part[] = ["all", "noDeposit", "noTrade", "deposit", "trade"];
// a strict choice never shows promos whose rules don't say what they need ("unknown")
const EMPTY: Prefs = { venues: [], cats: [], part: "all", aims: [] };
const fits = (n: Need, part: Part) => part === "all" || (part === "noDeposit" ? n === "none" : part === "noTrade" ? n === "none" || n === "deposit" : part === "deposit" ? n === "deposit" : n === "trade");
const CATS = ["bonus", "competition", "airdrop", "earn", "referral", "listing", "other"];
const L: Record<Locale, {
  title: string; sub: string; ex: string; types: string; allEx: string; allTypes: string; country: (c: string) => string; anyCountry: string;
  part: string; parts: Record<Part, string>; aimT: string; aimSub: string; aims: Record<Aim, [string, string]>; kyc: string; saved: (n: number) => string; emptyAll: string; bestT: string; bestSub: string; newT: (n: number) => string; none: string; soonT: string; first: string; since: (s: string) => string; more: (n: number) => string; reset: string; endsIn: string;
}> = {
  uk: {
    title: "Мій радар", sub: "Оберіть біржі й типи акцій — тут з'являтиметься нове саме для вас. Налаштування зберігаються лише в цьому браузері.",
    ex: "Біржі з акціями зараз", types: "Типи акцій", allEx: "усі біржі", allTypes: "усі типи", part: "Як готові брати участь", parts: { all: "Усі пропозиції", noDeposit: "Без депозиту", noTrade: "Без торгівлі", deposit: "З депозитом", trade: "З торговим обсягом" }, country: (c) => `Країна: ${c}`, anyCountry: "будь-яка",
    aimT: "Мої інтереси", aimSub: "можна кілька",
    aims: { exchange: ["Користуюся біржами", "Earn, бонуси новачкам, лаунчпули, реферали"], hunter: ["Шукаю бонуси", "без депозиту, роздачі, реферали, ті, що скоро закінчуються"], trader: ["Торгую", "змагання, ф'ючерси, бонуси за обсяг"] },
    kyc: "Перевірка особи (KYC): у правилах акцій її майже ніколи не вказують — у списку стоїть «KYC: невідомо», доки ми не перевіримо загальні правила біржі.",
    saved: (n) => `Збережені акції: ${n} — список нижче`, bestT: "Найкраще для вас зараз", bestSub: "найбільша реальна оцінка серед акцій за вашими налаштуваннями; акції без оцінки сюди не потрапляють", emptyAll: "За цими налаштуваннями зараз немає жодної акції. Приберіть частину фільтрів.",
    newT: (n) => `Нове для вас: ${n}`, none: "Нових акцій за вашими налаштуваннями з минулого візиту немає.", soonT: "Скоро закінчуються",
    first: "Перший візит — показуємо нове за 3 дні.", since: (s) => `з ${s}`, more: (n) => `і ще ${n} у каталозі`, reset: "Скинути", endsIn: "залишилось",
  },
  en: {
    title: "My radar", sub: "Pick exchanges and promo types — new promos for you will show up here. Settings stay in this browser only.",
    ex: "Exchanges with promos now", types: "Promo types", allEx: "all exchanges", allTypes: "all types", part: "How you want to take part", parts: { all: "All offers", noDeposit: "No deposit", noTrade: "No trading", deposit: "Deposit required", trade: "Trading volume required" }, country: (c) => `Country: ${c}`, anyCountry: "any",
    aimT: "My interests", aimSub: "pick any",
    aims: { exchange: ["I use exchanges", "Earn, welcome bonuses, launchpools, referrals"], hunter: ["I hunt bonuses", "no deposit, airdrops, referrals, ending soon"], trader: ["I trade", "contests, futures, volume rewards"] },
    kyc: "Identity check (KYC): promo rules almost never state it — the list says \"KYC: unknown\" until we check the exchange's general terms.",
    saved: (n) => `Saved promos: ${n} — list below`, bestT: "Best for you right now", bestSub: "the highest realistic estimate among promos matching your settings; promos without an estimate are left out", emptyAll: "No promo matches these settings right now. Remove some filters.",
    newT: (n) => `New for you: ${n}`, none: "No new promos matching your settings since your last visit.", soonT: "Ending soon",
    first: "First visit — showing the last 3 days.", since: (s) => `since ${s}`, more: (n) => `and ${n} more in the catalog`, reset: "Reset", endsIn: "left",
  },
  ru: {
    title: "Мой радар", sub: "Выберите биржи и типы акций — здесь будет появляться новое именно для вас. Настройки хранятся только в этом браузере.",
    ex: "Биржи с акциями сейчас", types: "Типы акций", allEx: "все биржи", allTypes: "все типы", part: "Как готовы участвовать", parts: { all: "Все предложения", noDeposit: "Без депозита", noTrade: "Без торговли", deposit: "С депозитом", trade: "С торговым объёмом" }, country: (c) => `Страна: ${c}`, anyCountry: "любая",
    aimT: "Мои интересы", aimSub: "можно несколько",
    aims: { exchange: ["Пользуюсь биржами", "Earn, бонусы новичкам, лаунчпулы, рефералы"], hunter: ["Ищу бонусы", "без депозита, раздачи, рефералы, скоро заканчивающиеся"], trader: ["Торгую", "соревнования, фьючерсы, бонусы за объём"] },
    kyc: "Проверка личности (KYC): в правилах акций её почти никогда не указывают — в списке стоит «KYC: неизвестно», пока мы не проверим общие правила биржи.",
    saved: (n) => `Сохранённые акции: ${n} — список ниже`, bestT: "Лучшее для вас сейчас", bestSub: "самая большая реальная оценка среди акций по вашим настройкам; акции без оценки сюда не попадают", emptyAll: "По этим настройкам сейчас нет ни одной акции. Уберите часть фильтров.",
    newT: (n) => `Новое для вас: ${n}`, none: "Новых акций по вашим настройкам с прошлого визита нет.", soonT: "Скоро заканчиваются",
    first: "Первый визит — показываем новое за 3 дня.", since: (s) => `с ${s}`, more: (n) => `и ещё ${n} в каталоге`, reset: "Сбросить", endsIn: "осталось",
  },
};

// 18.12 personal Telegram alerts: the same settings, sent to the bot inside the link (no account, nothing stored here)
const TG: Record<Locale, { t: string; sub: string; btn: string; many: (n: number) => string }> = {
  uk: { t: "Сповіщення в Telegram", sub: "Бот надішле нову акцію за цими налаштуваннями (і країною), щойно вона з'явиться на сайті. Змінили налаштування — натисніть кнопку ще раз.", btn: "Отримувати в Telegram", many: (n) => `У Telegram підуть перші ${n} обраних бірж.` },
  en: { t: "Telegram alerts", sub: "The bot sends a new promo matching these settings (and country) as soon as it appears on the site. Changed the settings? Tap the button again.", btn: "Get them in Telegram", many: (n) => `Telegram gets the first ${n} exchanges you picked.` },
  ru: { t: "Уведомления в Telegram", sub: "Бот пришлёт новую акцию по этим настройкам (и стране), как только она появится на сайте. Изменили настройки — нажмите кнопку ещё раз.", btn: "Получать в Telegram", many: (n) => `В Telegram уйдут первые ${n} выбранных бирж.` },
};

const KU: Record<Locale, string> = { uk: "невідомо", en: "unknown", ru: "неизвестно" };
const KY: Record<Locale, [string, string]> = { uk: ["так", "ні"], en: ["yes", "no"], ru: ["да", "нет"] };

export function MyRadar({ promos, lang, now }: { promos: RadarPromo[]; lang: Locale; now: number }) {
  const T = L[lang], t = getDict(lang);
  const [prefs, setPrefs] = useState<Prefs>(EMPTY);
  const [since, setSince] = useState<number | null>(null);
  const [first, setFirst] = useState(false);
  const [cc, setCc] = useState("any");
  const [saved, setSaved] = useState(0);
  useEffect(() => {
    try { const p = JSON.parse(localStorage.getItem(KEY) || "null"); if (p) setPrefs({ venues: p.venues ?? [], cats: p.cats ?? [], part: PARTS.includes(p.part) ? p.part : "all", aims: (p.aims ?? []).filter((a: Aim) => AIMS.includes(a)) }); } catch { /* blocked */ }
    // "since last visit": frozen for this tab session, so reloading the page doesn't empty the list
    try {
      let s = sessionStorage.getItem(SEEN);
      if (s === null) { s = localStorage.getItem(SEEN) ?? ""; sessionStorage.setItem(SEEN, s); localStorage.setItem(SEEN, String(Date.now())); }
      if (s) setSince(Number(s)); else { setFirst(true); setSince(Date.now() - 3 * 86400_000); }
    } catch { setFirst(true); setSince(Date.now() - 3 * 86400_000); }
    setCc(readCountry("any"));
    const sv = () => { try { setSaved(JSON.parse(localStorage.getItem("pr:saved") || "[]").length); } catch { /* blocked */ } };
    sv(); window.addEventListener("pr:saved-change", sv);
    const on = (e: Event) => setCc((e as CustomEvent<string>).detail);
    window.addEventListener("pr:cc", on);
    return () => { window.removeEventListener("pr:cc", on); window.removeEventListener("pr:saved-change", sv); };
  }, []);
  const save = (p: Prefs) => { setPrefs(p); try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* blocked */ } };
  const flip = <K extends "venues" | "cats" | "aims">(k: K, v: Prefs[K][number]) => save({ ...prefs, [k]: (prefs[k] as string[]).includes(v) ? (prefs[k] as string[]).filter((x) => x !== v) : [...prefs[k], v] });

  // exchanges with the most live promos first (the chips would be too many otherwise)
  const venues = useMemo(() => {
    const n = new Map<string, { v: Venue; n: number }>();
    for (const p of promos) if (p.venue.kind === "cex") n.set(p.venue.id, { v: p.venue, n: (n.get(p.venue.id)?.n ?? 0) + 1 });
    return [...n.values()].sort((a, b) => b.n - a.n).slice(0, 16).map((x) => x.v);
  }, [promos]);
  const mine = useMemo(() => promos.filter((p) =>
    (!prefs.venues.length || prefs.venues.includes(p.venue.id))
    && (!prefs.cats.length || prefs.cats.includes(p.category))
    && fits(p.need, prefs.part)
    && (!prefs.aims.length || prefs.aims.some((a) => aimFits(p, a, now)))
    && geoAllowed({ venue: p.venue, meta: { geo: p.geo } } as unknown as Promo, cc)
    && (!p.endsAt || p.endsAt > now)), [promos, prefs, cc, now]);
  const fresh = since === null ? [] : mine.filter((p) => p.publishedAt > since).sort((a, b) => b.publishedAt - a.publishedAt);
  // 17.12 (PRO brief, personal recommendations): ranked only by our realistic estimate — never by partner links
  const tuned = prefs.venues.length > 0 || prefs.cats.length > 0 || prefs.part !== "all" || prefs.aims.length > 0;
  const best = tuned ? mine.filter((p) => p.real !== undefined).sort((a, b) => b.real! - a.real!).slice(0, 3) : [];
  const soon = mine.filter((p) => p.endsAt && p.endsAt - now < 3 * 86400_000).sort((a, b) => a.endsAt! - b.endsAt!).slice(0, 5);
  const day = (ms: number) => new Date(ms).toLocaleDateString(lang === "en" ? "en-GB" : lang === "uk" ? "uk-UA" : "ru-RU", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const chip = (on: boolean) => `inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3 text-sm font-bold ${on ? "border-lime bg-lime/10 text-ink" : "border-line text-ink-3 hover:text-ink"}`;

  const Row = ({ p, right }: { p: RadarPromo; right?: string }) => (
    <li>
      <a href={p.href} className="flex min-h-12 items-center gap-3 rounded-xl px-2 py-2 hover:bg-white/[0.04]">
        <VenueLogo v={p.venue} size={28} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold text-ink">{p.title}</span>
          <span className="block text-sm text-ink-3">{p.venue.name} · {t.cat[p.category as keyof typeof t.cat] ?? p.category}{p.reward ? ` · ${p.reward}` : ""} · KYC: {p.kyc === true ? KY[lang][0] : p.kyc === false ? KY[lang][1] : KU[lang]}</span>
        </span>
        {right && <span className="shrink-0 text-sm text-ink-3">{right}</span>}
      </a>
    </li>
  );

  return (
    <section id="radar" className="mt-6 rounded-2xl border border-line bg-white/[0.02] p-4 sm:p-5" aria-labelledby="radar-h">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="radar-h" className="text-lg font-bold">{T.title}</h2>
        <span className="text-sm text-ink-3">{T.country(cc === "any" ? T.anyCountry : cc)}</span>
      </div>
      <p className="mt-1 text-sm text-ink-3">{T.sub}</p>

      <div className="mt-4 text-sm font-bold text-ink-3">{T.aimT} <span className="font-normal">· {T.aimSub}</span></div>
      <div className="mt-2 grid gap-2 sm:grid-cols-3">
        {AIMS.map((a) => (
          <button key={a} type="button" aria-pressed={prefs.aims.includes(a)} onClick={() => flip("aims", a)}
            className={`min-h-12 rounded-xl border px-3 py-2 text-left ${prefs.aims.includes(a) ? "border-lime bg-lime/10" : "border-line hover:bg-white/[0.04]"}`}>
            <span className="block text-sm font-bold text-ink">{T.aims[a][0]}</span>
            <span className="block text-sm text-ink-3">{T.aims[a][1]}</span>
          </button>
        ))}
      </div>

      <div className="mt-4 text-sm font-bold text-ink-3">{T.ex}{!prefs.venues.length && <span className="font-normal"> · {T.allEx}</span>}</div>
      <div className="mt-2 flex flex-wrap gap-2">
        {venues.map((v) => (
          <button key={v.id} type="button" aria-pressed={prefs.venues.includes(v.id)} onClick={() => flip("venues", v.id)} className={chip(prefs.venues.includes(v.id))}>
            <VenueLogo v={v} size={18} /> {v.name}
          </button>
        ))}
      </div>
      <div className="mt-4 text-sm font-bold text-ink-3">{T.types}{!prefs.cats.length && <span className="font-normal"> · {T.allTypes}</span>}</div>
      <div className="mt-2 flex flex-wrap gap-2">
        {CATS.map((c) => (
          <button key={c} type="button" aria-pressed={prefs.cats.includes(c)} onClick={() => flip("cats", c)} className={chip(prefs.cats.includes(c))}>
            {t.cat[c as keyof typeof t.cat]}
          </button>
        ))}
        {(prefs.venues.length > 0 || prefs.cats.length > 0 || prefs.part !== "all" || prefs.aims.length > 0) && <button type="button" onClick={() => save(EMPTY)} className="min-h-10 px-2 text-sm text-ink-3 underline">{T.reset}</button>}
      </div>

      <div className="mt-4 text-sm font-bold text-ink-3">{T.part}</div>
      <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label={T.part}>
        {PARTS.map((x) => (
          <button key={x} type="button" role="radio" aria-checked={prefs.part === x} onClick={() => save({ ...prefs, part: x })} className={chip(prefs.part === x)}>{T.parts[x]}</button>
        ))}
      </div>
      <p className="mt-2 text-sm text-ink-3">{T.kyc}</p>
      {HAS_ALERTS && (
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-line bg-white/[0.02] p-3">
          <div className="min-w-0 flex-1 basis-64">
            <div className="text-sm font-bold text-ink">{TG[lang].t}</div>
            <p className="text-sm text-ink-3">{TG[lang].sub}{prefs.venues.length > MAX_ALERT_VENUES && ` ${TG[lang].many(MAX_ALERT_VENUES)}`}</p>
          </div>
          <a href={botLink(radarPayload(prefs, cc, lang))} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center rounded-xl bg-lime px-4 text-sm font-bold text-on-accent hover:opacity-90">{TG[lang].btn}</a>
        </div>
      )}
      {saved > 0 && <a href="#saved" className="mt-3 inline-flex min-h-10 items-center text-sm font-bold text-ink-2 underline hover:text-ink">{T.saved(saved)} ↓</a>}
      {mine.length === 0 && <p role="status" className="mt-4 rounded-xl border border-amber/30 bg-amber/[0.06] px-3 py-2 text-sm text-amber">{T.emptyAll}</p>}

      {best.length > 0 && (
        <div className="mt-5 min-w-0 rounded-xl border border-lime/30 bg-lime/[0.04] p-3">
          <h3 className="text-base font-bold">{T.bestT}</h3>
          <p className="text-sm text-ink-3">{T.bestSub}</p>
          <ul className="mt-2">{best.map((p) => <Row key={p.id} p={p} right={`≈ $${p.real}`} />)}</ul>
        </div>
      )}

      <div className="mt-5 grid gap-5 lg:grid-cols-2 [&>*]:min-w-0">
        <div>
          <h3 className="text-base font-bold">{T.newT(fresh.length)} {since !== null && !first && <span className="text-sm font-normal text-ink-3">{T.since(day(since))}</span>}</h3>
          {first && <p className="text-sm text-ink-3">{T.first}</p>}
          {fresh.length ? (
            <ul className="mt-2">{fresh.slice(0, 8).map((p) => <Row key={p.id} p={p} />)}</ul>
          ) : <p className="mt-2 text-sm text-ink-3">{T.none}</p>}
          {fresh.length > 8 && <p className="mt-1 text-sm text-ink-3">{T.more(fresh.length - 8)}</p>}
        </div>
        {soon.length > 0 && (
          <div>
            <h3 className="text-base font-bold">{T.soonT}</h3>
            <ul className="mt-2">{soon.map((p) => <Row key={p.id} p={p} right={`${T.endsIn} ${duration(p.endsAt! - now, t.time)}`} />)}</ul>
          </div>
        )}
      </div>
    </section>
  );
}
