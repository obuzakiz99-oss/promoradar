import raw from "@/config/deal.json";
import type { Locale } from "./i18n";

/** «Акція дня» (owner 17.12): one promo a day, read by hand from the official rules — src/config/deal.json. */
export interface DealText {
  title: string; hook: string; why: string[]; calc: Array<[string, string]>; cost: string; realWhy: string;
  verdict: string; suits: string; notFor: string; risks: string[]; uaNote: string;
}
export interface Deal {
  date: string; checked: string; promoId: string; venue: string; rules: string; starts?: string; ends?: string;
  adMax: string; real: number; ua: "yes" | "conditions" | "unknown";
  uk: DealText; en: DealText; ru: DealText;
}
export const DEALS = (raw as unknown as { deals: Deal[] }).deals;
/** the newest deal, or undefined when none is running at `now` */
export const currentDeal = (now: number): Deal | undefined => {
  const d = DEALS[0];
  return d && (!d.ends || Date.parse(d.ends) > now) ? d : undefined;
};
// audit 18.12 (texts): /en/ read "Advertised maximum 2 130 USDT" — deal.json is written the uk way; en groups with a comma
export const adMaxIn = (d: Deal, lang: Locale) => (lang === "en" ? d.adMax.replace(/(\d)[\s\u00a0](?=\d{3}\b)/g, "$1,") : d.adMax);
export const dealEnded = (d: Deal, now: number) => !!d.ends && Date.parse(d.ends) <= now;

export const DL: Record<Locale, {
  kicker: string; ad: string; real: string; more: string; checked: string; ua: Record<Deal["ua"], string>; uaLabel: string;
  why: string; calc: string; cost: string; realHow: string; verdict: string; suits: string; notFor: string; risks: string;
  rules: string; card: string; ended: string; note: string; dates: string; title: string; sub: string; months: string[];
}> = {
  uk: {
    kicker: "Акція дня", ad: "Рекламний максимум", real: "Реальна оцінка", more: "Повний розрахунок", checked: "Правила звірено з офіційною сторінкою",
    ua: { yes: "доступна за правилами", conditions: "є умови — перевірте", unknown: "невідомо" }, uaLabel: "Україна",
    why: "Чому така різниця", calc: "Що дають за що", cost: "Скільки це коштує", realHow: "Звідки наша оцінка", verdict: "Вердикт PromoRadar",
    suits: "Кому підходить", notFor: "Кому ні", risks: "Ризики", rules: "Офіційні правила", card: "Картка акції на PromoRadar",
    ended: "Ця акція вже завершилась. Нову «Акцію дня» опублікуємо найближчим часом.",
    note: "Розбір зроблено за офіційною сторінкою правил. Якщо біржа змінить умови, діють її правила.", dates: "Терміни",
    title: "Акція дня", sub: "Одна акція, розібрана за офіційними правилами: скільки обіцяють, скільки реально і чи варто брати участь.",
    months: ["січня", "лютого", "березня", "квітня", "травня", "червня", "липня", "серпня", "вересня", "жовтня", "листопада", "грудня"],
  },
  en: {
    kicker: "Promo of the day", ad: "Advertised maximum", real: "Realistic estimate", more: "Full breakdown", checked: "Rules checked against the official page",
    ua: { yes: "available by the rules", conditions: "has conditions — check", unknown: "unknown" }, uaLabel: "Ukraine",
    why: "Why the gap", calc: "What you get for what", cost: "What it costs", realHow: "Where our estimate comes from", verdict: "PromoRadar verdict",
    suits: "Good for", notFor: "Not for", risks: "Risks", rules: "Official rules", card: "Promo card on PromoRadar",
    ended: "This promo has ended. A new promo of the day is coming soon.",
    note: "Broken down from the official rules page. If the exchange changes the terms, its rules apply.", dates: "Dates",
    title: "Promo of the day", sub: "One promo, broken down from the official rules: what is promised, what is realistic and whether it is worth it.",
    months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  },
  ru: {
    kicker: "Акция дня", ad: "Рекламный максимум", real: "Реальная оценка", more: "Полный расчёт", checked: "Правила сверены с официальной страницей",
    ua: { yes: "доступна по правилам", conditions: "есть условия — проверьте", unknown: "неизвестно" }, uaLabel: "Украина",
    why: "Почему такая разница", calc: "Что дают за что", cost: "Сколько это стоит", realHow: "Откуда наша оценка", verdict: "Вердикт PromoRadar",
    suits: "Кому подходит", notFor: "Кому нет", risks: "Риски", rules: "Официальные правила", card: "Карточка акции на PromoRadar",
    ended: "Эта акция уже завершилась. Новую «Акцию дня» опубликуем в ближайшее время.",
    note: "Разбор сделан по официальной странице правил. Если биржа изменит условия, действуют её правила.", dates: "Сроки",
    title: "Акция дня", sub: "Одна акция, разобранная по официальным правилам: сколько обещают, сколько реально и стоит ли участвовать.",
    months: ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"],
  },
};
export const dayLabel = (iso: string, lang: Locale) => {
  const d = new Date(iso), m = DL[lang].months[d.getUTCMonth()];
  return lang === "en" ? `${m} ${d.getUTCDate()}` : `${d.getUTCDate()} ${m}`;
};
