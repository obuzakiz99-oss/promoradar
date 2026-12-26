import { promoScore } from "@/lib/promoscore";
import { LocalTime } from "@/components/LocalTime";
import { MyStatus } from "@/components/MyStatus";
import { CondChanged } from "@/components/CondChanged";
import { Updated } from "@/components/Updated";
import { VENUE_KYC } from "@/config/venue-facts";
/** 19.12: the promo rules do not say, the exchange requires KYC of every account */
const KYC_VENUE: Record<Locale, string> = { uk: "так (вимога біржі для всіх)", en: "yes (the exchange requires it of everyone)", ru: "да (требование биржи для всех)" };
import type { Promo } from "@/lib/types";
import { VerifiedFacts } from "@/components/VerifiedFacts";
import { WhyPromo } from "@/components/WhyPromo";
import { catLabel } from "@/lib/catlabel";
import { ldJson } from "@/lib/ldjson";
import { condChange, endedBySlug, endedPromos } from "@/lib/archive";
import { EndedPromo } from "./ended";
import { geoAllowed } from "@/lib/geo";
import { alt, withOg } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDict, isLocale, type Locale } from "@/lib/i18n";
import { getPromos } from "@/lib/promos";
import { findBySlug, slugOf, statusOf } from "@/lib/slug";
import { compactUsd, shortDate, dmyText, duration, fixWording, fmtLabel, localNums, money, nfLocale, noEmoji, num, sentenceCase } from "@/lib/format";
import { SITE, VENUES, HAS_TG } from "@/config/site";
import { VenueLogo } from "@/components/VenueLogo";
import { PromoTldr, headlineOf } from "@/components/PromoTldr";
import { promoTraits } from "@/lib/level";
import { AutoTerms } from "@/components/AutoTerms";
import { Icon, type IconName } from "@/components/Icon";
// fact labels get an SVG icon instead of the emoji that used to be part of the text
/** Key facts grouped under one label each (audit 12.11: "Who can join" twice in a row), list dashes dropped,
 *  near-duplicate lines merged (the longer one stays). */
function factGroups(facts: Array<{ k: FactKey; text: string }>): Array<[FactKey, string[]]> {
  const words = (x: string) => new Set(x.toLowerCase().replace(/[^\p{L}\p{N}%]+/gu, " ").split(" ").filter((w) => w.length > 2));
  const same = (a: string, b: string) => { const A = words(a), B = words(b); const n = [...A].filter((w) => B.has(w)).length; return n / Math.max(1, Math.min(A.size, B.size)) >= 0.7; };
  const out = new Map<FactKey, string[]>();
  for (const f of facts) {
    const text = f.text.replace(/^\s*[-–—•*]\s*/, "").trim();
    if (!text) continue;
    const list = out.get(f.k) ?? [];
    const dup = list.findIndex((x) => same(x, text));
    if (dup < 0) list.push(text); else if (text.length > list[dup].length) list[dup] = text;
    out.set(f.k, list);
  }
  return [...out];
}
const FACT_ICON: Record<FactKey, IconName> = { period: "clock", who: "user", min: "cash", how: "checkCircle", payout: "gift", kyc: "id", region: "globe" };
// audit 12.12 (pm): an OKX Telegram post filed as "farming" ("Share 100K USDC in rewards … provide liquidity") was drawn as a
// DefiLlama pool — «Винагорода —», «Дані DefiLlama», no rules; only the DefiLlama feed's own cards are pools
const isPool = (p: { id: string; category: string }) => p.category === "farming" && p.id.startsWith("llama:");
import { SaveButton } from "@/components/SaveButton";
import { CountryCheck } from "@/components/CountryCheck";
import { ReportIssue } from "@/components/ReportIssue";
import { HideButton } from "@/components/HideButton";
import { Share } from "@/components/Share";
import { PromoCard, honestLabel, honestTitle } from "@/components/PromoCard";
import { Footer } from "@/components/Sections";
import type { Block, FactKey } from "@/lib/details";
import { deadlineReminder, googleCalUrl, icsHref, type CalEvent } from "@/lib/ics";
import { HAS_ALERTS, botLink, reminderPayload } from "@/lib/tgalerts";
import { EarnCalc } from "@/components/EarnCalc";
import { SiteTour, TourButton } from "@/components/SiteTour";
import { PROMO_TOUR } from "@/lib/tours/promo";
import { tourOf } from "@/lib/tours/types";
import { realOf, titleOf } from "@/lib/titletpl";
import { combosFor, type ComboWhy } from "@/lib/combos";
import { FORM_BADGE, FORM_CLS, FORM_TEXT, timingChips } from "@/lib/payout-i18n";
import { withBase } from "@/lib/base";
import { regionName } from "@/lib/regions";
import { getTokens, isStableSym } from "@/lib/tokens";
import { prices } from "@/lib/pools";

export const revalidate = 900;
export const dynamicParams = false; // every page is pre-rendered at build (required by the static GitHub Pages export)
/** Pre-render every current promo (needed for the static GitHub Pages build). */
export async function generateStaticParams() {
  const { promos } = await getPromos();
  // + pages of promos that ended in the last 90 days ("Акція завершилась" instead of a 404)
  return [...promos.map((p) => ({ slug: slugOf(p) })), ...endedPromos(promos).map((e) => ({ slug: e.slug }))];
}

type Params = Promise<{ lang: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const live = (await getPromos(lang)).promos;
  const p = findBySlug(live, slug);
  if (!p) {
    const e = endedBySlug(live, slug);
    if (!e) return { title: "404" };
    const tt = noEmoji(lang === "en" ? e.title : (e.titles[lang] ?? fixWording(e.title, lang))).replace(/\s{2,}/g, " ").trim();   // audit 27.11 (evening): "… 👉 Деталі" in <title>
    // audit 27.11 (evening): ended pages shared the home page's og:title/description in Telegram / X previews
    return withOg({ title: `${({ uk: "Завершилась", en: "Ended", ru: "Завершилась" } as const)[lang]}: ${tt}`, robots: { index: false, follow: true }, alternates: alt(lang, `/p/${slug}`) });
  }
  const t = getDict(lang);
  // a real sentence instead of "Bybit · Реферальна · 250 USDT" (audit 14.11): reward, what to do, deadline, what the page gives
  const D = ({
    uk: { per: (x: string) => `до ${x} на 1 людину`, pool: (x: string) => `фонд ${x}`, till: (d: string) => `до ${d}`, tail: "Умови українською, ризики і як забрати нагороду." },
    en: { per: (x: string) => `up to ${x} per person`, pool: (x: string) => `pool ${x}`, till: (d: string) => `until ${d}`, tail: "Plain-language terms, risks and how to claim." },
    ru: { per: (x: string) => `до ${x} на 1 человека`, pool: (x: string) => `фонд ${x}`, till: (d: string) => `до ${d}`, tail: "Условия по-русски, риски и как забрать награду." },
  } as const)[lang];
  const pm = p.meta;
  const amount = pm?.perUser ? D.per(money(pm.perUser.amount, pm.perUser.unit, lang)) : p.reward ? D.pool(fmtLabel(p.reward.label, lang)) : pm?.apr ? aprLabel(p, pm.apr, lang) : "";
  const till = p.endsAt ? D.till(new Date(p.endsAt).toLocaleDateString(lang === "uk" ? "uk-UA" : lang === "ru" ? "ru-RU" : "en-GB", { day: "numeric", month: "long", timeZone: "UTC" })) : "";
  // audit 03.12: "фонд $100 тис.. Умови українською" — no second full stop after an amount ending in "тис."/"тыс."
  const lead = `${p.venue.name} · ${catLabel(p, lang, t.cat)}${amount ? `: ${amount}` : ""}${till ? `, ${till}` : ""}`;
  const bits = `${lead}${lead.endsWith(".") ? "" : "."} ${D.tail}`;
  // browser tab / search / Telegram preview: no emoji, no SHOUTING, at most ~90 characters (audit 12.11)
  const head = sentenceCase(noEmoji(p.title)).replace(/\s{2,}/g, " ").trim();
  // audit 23.11 (SEO): titles ran 24–118 characters and Google cuts at ~60 — our structured title ("Earn: USDT → до 10% APR")
  // with the venue in front says the same in half the length; the raw headline stays the fallback
  // audit 12.12 (SEO): DeFi pool pages were titled by the bare pool symbol ("Lista: USDC · PromoRadar", 6 "title too short"
  // in the build log) — the tab / search title names the kind and the current reward rate ("Lista: DeFi-пул USDC → +4,2% APR")
  // (the symbol keeps its case — sentenceCase made "WETH.e-WAVAX" of "WETH.E-WAVAX"; "CL 0.26%" gets the decimal comma in uk/ru)
  const sym = noEmoji(p.title).replace(/\s{2,}/g, " ").trim().replace(/(\d)\.(\d+\s?%)/g, lang === "en" ? "$1.$2" : "$1,$2");
  const farm = isPool(p) && typeof p.meta?.apr === "number"
    ? `${({ uk: "DeFi-пул", en: "DeFi pool", ru: "DeFi-пул" } as const)[lang]} ${sym} → +${num(p.meta.apr, lang)}% APR` : undefined;
  const tpl = farm ?? titleOf(p, lang);
  const base = tpl ?? head;
  const named = base.toLowerCase().includes(p.venue.name.toLowerCase()) ? base : `${p.venue.name}: ${base}`;
  // audit 16.12 (texts): the cut treated the space in "4 000" as a word break — "KOL → до 4 000 USDC" became "KOL → до 4…" (a wrong
  // amount), "до 13 січня" → "до 13…", "→ фонд…", "«Що…" — a cut number/date goes whole, then dangling "до/фонд/up to/→" and an unclosed «
  const cap = (x: string, n: number) => {
    if (x.length <= n) return x;
    let s = x.slice(0, n - 2).replace(/[\s,.:;—–-]+(?:\d{1,3}(?:\s\d{1,3})*\S*|\S*)$/u, "")
      .replace(/(\s(?:до|з|від|по|by|until|till|from|to|on|с))\s\d{1,2}$/iu, "$1");   // a day without its month
    if ((s.match(/«/g) ?? []).length > (s.match(/»/g) ?? []).length) s = s.slice(0, s.lastIndexOf("«"));
    for (let prev = ""; prev !== s; ) {
      prev = s;
      s = s.replace(/[\s,.:;·—–→(-]+(?:до|від|з|на|за|по|фонд|пул|от|для|up to|up|to|until|till|by|from|for|on|of|per|pool|and|or|та|і|й|и|или|чи|in|у|в)?$/iu, "");
    }
    return `${s}…`;
  };
  // audit 2 (25.11): 243 titles ran past 60 characters with " · PromoRadar" (13) added by the layout template
  // audit 11.12: "MEXC: Daily Combo Prediction Challenge: отримайте частку з 100 000 USDT" was cut to the English event name only
  // ("MEXC: Daily Combo Prediction Challenge…") — on uk/ru a cut that drops every Cyrillic word gets more room (Google still shows ~60)
  const CYR = /[а-яіїєґё]/i;
  const short = cap(named, 47);
  const title = p.venue.kind === "airdrop" ? `${cap(head, 38)} Airdrop`
    : lang !== "en" && !CYR.test(short) && CYR.test(named) ? cap(named, 64) : short;
  // audit 23.11 (SEO): 9 Biconomy pages shared one description — the promo's own headline makes each unique
  // audit 05.12: an untranslated headline opened the uk/ru description in English ("SUI Trading Competition — Share 15,000 SUI!
  // Biconomy.com · Соревнование…") — without a translation it is left out whenever the amount / deadline make the text unique
  const foreign = lang !== "en" && !p.titleOrig;
  // audit 06.12 (texts): Toobit "Tuesday exclusive: Earn up to 60% APR on SOL. Toobit · Earn / Стейкінг…" — with no amount and no
  // deadline the English headline still opened the uk/ru text; an untranslated page leads with our own localized title instead
  const opener = foreign ? (tpl && tpl !== head ? tpl : "") : head;
  const desc = cap(`${opener && ((tpl && tpl !== head) || !(amount || till)) ? `${opener}${/[.!?…]$/.test(opener) ? "" : "."} ` : ""}${bits}`, 155);   // Google shows ~155 (audit 2)
  // share card made by scripts/og-cards.mjs after the build (amount, deadline, exchange)
  const image = `https://${SITE.domain}/og/${slug}.png`;
  return withOg({
    title, description: desc, alternates: alt(lang, `/p/${slug}`),
    openGraph: { title, description: desc, images: [{ url: image, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, description: desc, images: [image] },
  });
}

const RULES_TX: Record<Locale, {
  title: string; keyTitle: string; keySub: string; translate: string; original: (v: string) => string; note: (v: string) => string; partial: string;
  none: (v: string) => string; more: string; signup: (v: string) => string; fact: Record<FactKey, string>;
  noteTr: (v: string) => string; keySubTr: string; coinMore: string;
  calTitle: string; calIcs: string; calNote: string; geoTitle: string; geoOnly: (r: string) => string; geoNoUA: string; geoNoEU: string; geoAll: string; geoVague: string; geoOcc: string; geoNone: string; forNew: string;
  minTitle: string; from: string; kind: Record<"trade" | "deposit" | "stake" | "hold" | "buy", string>;
  perUser: string; upTo: string; noCap: string; published: string; noEnd: string; left: string; poolShared: string; noCapShort: string;
}> = {
  uk: {
    coinMore: "усі акції та стейкінг", calTitle: "Дедлайн акції", calIcs: "iPhone / Outlook", calNote: "нагадування за день до кінця",
    geoTitle: "Для кого", geoOnly: (r) => (r === "region" ? "Лише для окремих регіонів — перевірте свою країну в умовах" : `Лише для регіону: ${regionName(r, "uk")}`), geoNoUA: "В умовах Україна серед обмежених країн", geoNoEU: "В умовах ЄС/ЄЕЗ серед обмежених регіонів", geoAll: "У списку обмежених країн України немає", geoVague: "Є обмеження за країнами, але список не наведено — перевірте свою країну на сайті біржі", geoOcc: "крім окупованих територій", geoNone: "Країни в умовах не згадано — перевірте на сайті біржі", forNew: "Лише для нових користувачів",
    // audit 05.12: the label always named DeepL, though Azure / Gemini / hand translations fill in too — provider dropped
    noteTr: (v) => `Машинний переклад офіційних умов ${v}. Якщо щось незрозуміло або розходиться — діє оригінал на сайті біржі.`,
    keySubTr: "Ключові рядки з офіційних правил біржі (машинний переклад). Повний текст — нижче.",
    minTitle: "Щоб отримати хоч щось", from: "від", kind: { trade: "Торгівля", deposit: "Депозит", stake: "Стейк", hold: "Тримати", buy: "Купівля" },
    published: "опубліковано", noEnd: "Біржа не вказала дату завершення", left: "залишилось", poolShared: "Максимум на людину не вказано · спільний фонд", noCapShort: "Максимум на одну людину біржа не вказала — дивіться умови нижче",
    perUser: "Можна заробити (1 людина)", upTo: "до", noCap: "Біржа не вказує максимум на одну людину — нагорода ділиться між учасниками за правилами акції (див. нижче).",
    title: "Умови та правила", keyTitle: "Головне з правил", keySub: "Ключові рядки з офіційних правил біржі (мовою оригіналу). Повний текст — нижче.",
    translate: "Google-переклад оригіналу", original: (v) => `Оригінал на ${v}`,
    note: (v) => `Повний текст умов з офіційного оголошення ${v}, мовою оригіналу. Якщо щось розходиться — діють правила на сайті біржі.`,
    partial: "Біржа публікує тут лише короткий опис — повні правила за посиланням «Оригінал».",
    none: (v) => `Повний текст умов цієї акції опубліковано лише на сторінці ${v} — натисніть «Оригінал» або «Google-переклад оригіналу» вище.`,
    more: "Показати всі умови", signup: (v) => `Реєстрація на ${v}`,
    fact: { period: "Період", who: "Хто може брати участь", min: "Мінімальні вимоги", how: "Як взяти участь", payout: "Коли видадуть нагороди", kyc: "Верифікація (KYC)", region: "Обмеження за країнами" },
  },
  en: {
    coinMore: "all promos & staking", calTitle: "Promo deadline", calIcs: "iPhone / Outlook", calNote: "reminder a day before the end",
    geoTitle: "Who it's for", geoOnly: (r) => (r === "region" ? "Selected regions only — check your country in the rules" : `${r} region only`), geoNoUA: "The rules list Ukraine as restricted", geoNoEU: "The rules list the EU/EEA as restricted", geoAll: "Ukraine is not on the restricted-countries list", geoVague: "Country limits apply but are not listed — check your country on the exchange site", geoOcc: "except the occupied territories", geoNone: "The rules do not mention countries — check on the exchange site", forNew: "New users only",
    noteTr: (v) => `Full conditions from the official ${v} announcement. If anything differs, the rules on the exchange's site apply.`,
    keySubTr: "Key lines from the exchange's official rules. Full text below.",
    minTitle: "To get anything at all", from: "from", kind: { trade: "Trade", deposit: "Deposit", stake: "Stake", hold: "Hold", buy: "Buy" },
    published: "published", noEnd: "The exchange gave no end date", left: "left", poolShared: "No per-person maximum stated · shared pool", noCapShort: "The exchange states no per-person maximum — see the rules below",
    perUser: "One person can get", upTo: "up to", noCap: "The exchange doesn't state a per-person maximum — the reward is split between participants under the rules (see below).",
    title: "Conditions & rules", keyTitle: "Key points", keySub: "Key lines from the exchange's official rules. Full text below.",
    translate: "", original: (v) => `Original on ${v}`,
    note: (v) => `Full conditions from the official ${v} announcement. If anything differs, the rules on the exchange's site apply.`,
    partial: "The exchange only publishes a short summary here — full rules via “Original”.",
    none: (v) => `The full conditions of this promo are published only on ${v}'s page — tap “Original” above.`,
    more: "Show all conditions", signup: (v) => `Sign up on ${v}`,
    fact: { period: "Period", who: "Who can join", min: "Minimum requirements", how: "How to join", payout: "When rewards are paid", kyc: "Verification (KYC)", region: "Country restrictions" },
  },
  ru: {
    coinMore: "все акции и стейкинг", calTitle: "Дедлайн акции", calIcs: "iPhone / Outlook", calNote: "напоминание за день до конца",
    geoTitle: "Для кого", geoOnly: (r) => (r === "region" ? "Только для отдельных регионов — проверьте свою страну в условиях" : `Только для региона: ${regionName(r, "ru")}`), geoNoUA: "В условиях Украина среди ограниченных стран", geoNoEU: "В условиях ЕС/ЕЭЗ среди ограниченных регионов", geoAll: "Украины нет в списке ограниченных стран", geoVague: "Есть ограничения по странам, но список не приведён — проверьте свою страну на сайте биржи", geoOcc: "кроме оккупированных территорий", geoNone: "Страны в условиях не упомянуты — проверьте на сайте биржи", forNew: "Только для новых пользователей",
    noteTr: (v) => `Машинный перевод официальных условий ${v}. Если что-то непонятно или расходится — действует оригинал на сайте биржи.`,
    keySubTr: "Ключевые строки из официальных правил биржи (машинный перевод). Полный текст — ниже.",
    minTitle: "Чтобы получить хоть что-то", from: "от", kind: { trade: "Торговля", deposit: "Депозит", stake: "Стейк", hold: "Держать", buy: "Покупка" },
    published: "опубликовано", noEnd: "Биржа не указала дату окончания", left: "осталось", poolShared: "Максимум на человека не указан · общий фонд", noCapShort: "Максимум на одного человека биржа не указала — смотрите условия ниже",
    perUser: "Можно заработать (1 человек)", upTo: "до", noCap: "Биржа не указывает максимум на одного человека — награда делится между участниками по правилам акции (см. ниже).",
    title: "Условия и правила", keyTitle: "Главное из правил", keySub: "Ключевые строки из официальных правил биржи (на языке оригинала). Полный текст — ниже.",
    translate: "Google-перевод оригинала", original: (v) => `Оригинал на ${v}`,
    note: (v) => `Полный текст условий из официального объявления ${v}, на языке оригинала. Если что-то расходится — действуют правила на сайте биржи.`,
    partial: "Биржа публикует здесь только краткое описание — полные правила по ссылке «Оригинал».",
    none: (v) => `Полный текст условий этой акции опубликован только на странице ${v} — нажмите «Оригинал» или «Google-перевод оригинала» выше.`,
    more: "Показать все условия", signup: (v) => `Регистрация на ${v}`,
    fact: { period: "Период", who: "Кто может участвовать", min: "Минимальные требования", how: "Как участвовать", payout: "Когда выдадут награды", kyc: "Верификация (KYC)", region: "Ограничения по странам" },
  },
};

/** Google Translate view of the official page (the page itself is public). */
function translateUrl(url: string, lang: Locale): string | undefined {
  // OKX sends the translator (and EU visitors) to its OKX Europe home page instead of the campaign → no translate link
  if (lang === "en" || url.startsWith("https://t.me/") || /(^|\.)okx\.com$/.test(new URL(url).hostname)) return undefined;
  return `https://translate.google.com/translate?sl=auto&tl=${lang}&u=${encodeURIComponent(url)}`;
}

function BlockView({ b }: { b: Block }) {
  if (b.t === "h") return <h3 className="pt-3 text-base font-bold text-ink">{b.x}</h3>;
  if (b.t === "li") return <p className="flex gap-2 pl-1"><span className="text-ink-3">•</span><span>{b.x}</span></p>;
  return <p>{b.x}</p>;
}

/** Original rules: headings, paragraphs, bullet lines and tables (consecutive rows grouped); long texts fold after the first part. */
// audit 27.11 (texts): "🔗👉 Дізнатися більше", "🛒👉 Внести зараз", a lone "👉" or "👉 https://…" — dead calls to action
// from the post (no link here); rules cells kept "3,000 USDT" under "150 000 USDT"
const CTA_LINE = /^[\s\p{Extended_Pictographic}\u{FE0F}\u{200D}→➡]*[\p{Extended_Pictographic}→➡][\s\p{Extended_Pictographic}\u{FE0F}\u{200D}→➡]*(https?:\/\/\S+|[^\d\n]{0,45})$/u;
// …and a longer emoji line (up to 90, no digits) that is only a call to action, in any language
const CTA_VERB = /^[\s\p{Extended_Pictographic}\u{FE0F}\u{200D}→➡]*[\p{Extended_Pictographic}→➡][\s\p{Extended_Pictographic}\u{FE0F}\u{200D}→➡]*(дізнайтеся|дізнатися|переходьте|переходите|перейдіть|перейдите|приєднуйтесь|приєднуйтеся|присоединяйтесь|узнайте|зареєструйтеся|зарегистрируйтесь|join|learn more|find out|check out|sign up|register|head to|go to|explore)(?![\p{L}])[^\d\n]{0,90}$/iu;
// audit 17.12 (texts): decorative emoji at the edges of rules lines stayed — "Дайте своїм ATH час попрацювати! 🚀",
// "⚡ Як взяти участь:", "🚨 ДО 20% APR…"; keycap numbers (1️⃣) and ©®™ stay, table cells (✅/❌) are not touched
const EDGE_EMOJI = "(?:(?![©®™])\\p{Extended_Pictographic}|[\\u{FE0F}\\u{200D}\\u{1F3FB}-\\u{1F3FF}])";
const EMOJI_HEAD = new RegExp(`^(?:${EDGE_EMOJI}|\\s)+`, "u"), EMOJI_TAIL = new RegExp(`(?:\\s|${EDGE_EMOJI})+$`, "u");
const trimEmoji = (x: string) => x.replace(EMOJI_HEAD, "").replace(EMOJI_TAIL, "") || x;
const DUAL = /\bdual (investment|asset|currency)|двовалют|двухвалют/i;
function Rules({ blocks: all, more, lang }: { blocks: Block[]; more: string; lang: string }) {
  // audit 02.12 (texts): en rules (and untranslated uk/ru lines) kept "NOW LIVE on #BitrueFutures!", "with #MEXC Earn Plus" —
  // fixWording strips the sigil only from translations; here every shown line loses it (a "#4" campaign number stays)
  // audit 04.12 (texts): untranslated English rules on uk/ru read "Promotion period: 4 грудня 2026, 10:00 AM" — a line that is
  // still English keeps its own dates and numbers; Phemex heading "Community Sprint | Вікторина 1" kept the source's pipe
  const english = (x: string) => (x.match(/[A-Za-z]/g)?.length ?? 0) > 10 + 3 * (x.match(/[Ѐ-ӿ]/g)?.length ?? 0);
  const L = (x: string) => { const y = x.replace(/(^|[\s(«"])#(?=[A-Za-z][\w]{2,30}\b)/g, "$1"); return english(y) ? y : localNums(y, lang); };
  // audit 04.12 (texts): a Binance post showed a bare "**********" separator line
  // audit 10.12 (texts): the 45-character cap let "👉 Переходите на Hibt и продолжайте зарабатывать!" (46, ru) through while uk/en dropped
  // it, and a CTA ending with ":" stayed as the LAST line with nothing after it ("🔥 Приєднуйтесь до кампанії:")
  const cta = (x: string) => CTA_LINE.test(x) || CTA_VERB.test(x);
  // audit 17.12 (texts): a SHOUTED translated line ("🚨 ДО 20% APR У ГНУЧКОМУ EARN НА LBank") goes to sentence case like the
  // headlines; English lines stay (sentenceCase keeps short caps words as tickers: "HOW TO participate")
  const calm = (x: string) => { const y = trimEmoji(x); return english(y) ? y : sentenceCase(y); };
  const blocks = all.filter((b, i) => b.t === "tr" || ((!cta(b.x.trim()) || (/[:：]$/.test(b.x.trim()) && !!all[i + 1] && all[i + 1].t !== "h")) && !/^[\s*\-=_~•·.]{3,}$/.test(b.x)))
    .map((b) => ({ ...b, x: b.t === "h" ? L(calm(b.x)).replace(/\s+\|\s+/g, " — ") : L(calm(b.x)), cells: b.cells?.map(L) }));
  const groups: Array<Block | Block[]> = [];
  for (const b of blocks) {
    const last = groups[groups.length - 1];
    if (b.t === "tr" && Array.isArray(last)) last.push(b);
    else groups.push(b.t === "tr" ? [b] : b);
  }
  const render = (g: Block | Block[], i: number) => Array.isArray(g) ? (
    <div key={i} className="overflow-x-auto rounded-xl border border-line">
      <table className="w-full text-left text-sm">
        <tbody>
          {g.map((r, j) => (
            <tr key={j} className={j === 0 ? "bg-white/[0.04] font-bold text-ink" : "border-t border-line"}>
              {(r.cells ?? [r.x]).map((c, k) => <td key={k} className="px-3 py-2 align-top">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : <BlockView key={i} b={g} />;
  const cut = (() => { let n = 0; for (let i = 0; i < groups.length; i++) { n += Array.isArray(groups[i]) ? 4 : 1; if (n >= 28) return i + 1; } return groups.length; })();
  return (
    <div className="mt-4 space-y-2 text-sm leading-relaxed text-ink-2">
      {groups.slice(0, cut).map(render)}
      {cut < groups.length && (
        <details className="group">
          <summary className="inline-flex cursor-pointer list-none items-center gap-1 pt-2 text-sm font-bold text-ink-2 hover:text-ink group-open:hidden [&::-webkit-details-marker]:hidden"><Icon name="chevronDown" className="size-4" /> {more}</summary>
          <div className="space-y-2">{groups.slice(cut).map((g, i) => render(g, cut + i))}</div>
        </details>
      )}
    </div>
  );
}

const dateFull = (ts: number, lang: Locale) =>
  new Date(ts).toLocaleString(lang === "uk" ? "uk-UA" : lang === "ru" ? "ru-RU" : "en-GB", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }) + " UTC";

/** «Оцінка PromoRadar» labels (lib/promoscore.ts) */
const SCORE_TX: Record<Locale, { title: string; none: string; noneWhy: string; note: string; how: string; part: Record<import("@/lib/promoscore").PartKey, string> }> = {
  uk: { title: "Оцінка PromoRadar", none: "бракує даних", noneWhy: "Оцінку не ставимо: у правилах не знайшли, скільки реально отримає одна людина, або бракує інших ключових умов.", note: "Не гарантія прибутку: оцінка з відомих умов акції. Невідомі частини не рахуються.", how: "Як рахуємо", part: { benefit: "Вигода", entry: "Вхід", ease: "Шанс отримати", form: "Форма нагороди", data: "Надійність даних" } },
  en: { title: "PromoRadar score", none: "not enough data", noneWhy: "No score: the rules do not show what one person really gets, or other key terms are missing.", note: "Not a promise of profit: the score comes from the promo's known terms. Unknown parts are left out.", how: "How it works", part: { benefit: "Value", entry: "Entry", ease: "Chance to get it", form: "Reward form", data: "Data quality" } },
  ru: { title: "Оценка PromoRadar", none: "не хватает данных", noneWhy: "Оценку не ставим: в правилах не нашли, сколько реально получит один человек, или не хватает других ключевых условий.", note: "Не гарантия прибыли: оценка по известным условиям акции. Неизвестные части не учитываются.", how: "Как считаем", part: { benefit: "Выгода", entry: "Вход", ease: "Шанс получить", form: "Форма награды", data: "Надёжность данных" } },
};

const SUM: Record<Locale, { ad: string; real: string; entry: string; winners: string; check: string; checkYes: string; checkAuto: string; title: string; reward: string; kyc: string; end: string; who: string; checked: string; notStated: string; notConfirmed: string; kycYes: string; standing: string; newOnly: string; some: string; unknownLine: string; tgOnly: (v: string) => string; everyone: string; share: string; all: string; fee0: string }> = {
  uk: { ad: "Рекламують", real: "Реально (наша оцінка)", entry: "Мінімум для нагороди", winners: "Скільки отримають", check: "Звірено з правилами", checkYes: "так (Claude, AI)", checkAuto: "лише автоматично", title: "Коротко про умови", reward: "Тип нагороди", kyc: "Верифікація (KYC)", end: "Завершення", who: "Для кого", checked: "Правила перевірено", notStated: "не вказано", notConfirmed: "не підтверджено", kycYes: "потрібна", standing: "діє постійно", newOnly: "лише нові користувачі", some: "лише окремі користувачі", unknownLine: "Джерело не вказує", everyone: "усі, хто виконав умови", share: "усі, хто виконав умови (ділять пул)", all: "усі користувачі", fee0: "0% комісії", tgOnly: (v) => `Наше джерело — короткий пост ${v} у Telegram, а не сторінка правил: повні умови дивіться на сайті біржі.` },
  en: { ad: "Advertised", real: "Realistic (our estimate)", entry: "Minimum for a reward", winners: "How many get paid", check: "Checked against the rules", checkYes: "yes (Claude, AI)", checkAuto: "automatic only", title: "Key conditions at a glance", reward: "Reward type", kyc: "Verification (KYC)", end: "Ends", who: "Who can join", checked: "Rules checked", notStated: "not stated", notConfirmed: "not confirmed", kycYes: "required", standing: "ongoing", newOnly: "new users only", some: "selected users only", unknownLine: "The source does not state", everyone: "everyone who meets the terms", share: "everyone who meets the terms (shared pool)", all: "all users", fee0: "0% fees", tgOnly: (v) => `Our source is a short ${v} post on Telegram, not a rules page: see the full terms on the exchange site.` },
  ru: { ad: "Рекламируют", real: "Реально (наша оценка)", entry: "Минимум для награды", winners: "Сколько получат", check: "Сверено с правилами", checkYes: "да (Claude, AI)", checkAuto: "только автоматически", title: "Коротко об условиях", reward: "Тип награды", kyc: "Верификация (KYC)", end: "Окончание", who: "Для кого", checked: "Правила проверены", notStated: "не указано", notConfirmed: "не подтверждено", kycYes: "нужна", standing: "действует постоянно", newOnly: "только новые пользователи", some: "только отдельные пользователи", unknownLine: "Источник не указывает", everyone: "все, кто выполнил условия", share: "все, кто выполнил условия (делят пул)", all: "все пользователи", fee0: "0% комиссии", tgOnly: (v) => `Наш источник — короткий пост ${v} в Telegram, а не страница правил: полные условия смотрите на сайте биржи.` },
};
const PAY_TX: Record<Locale, { title: string; unknown: string; quote: string; more: string; remind: string; calTitle: string; calDesc: (claim?: number) => string }> = {
  uk: { title: "Що ви реально отримаєте", unknown: "Тип нагороди не вказано", quote: "Що сказано в правилах:", more: "Що таке ваучери, бонуси й бали →",
    remind: "Нагадати забрати нагороду:", calTitle: "🎁 Забрати нагороду", calDesc: (c) => `Перевірте Центр нагород на біржі й заберіть нагороду${c ? ` — на це є ${c} дн., потім вона згорає` : ""}.` },
  en: { title: "What you actually get", unknown: "Reward type not stated", quote: "What the rules say:", more: "Vouchers, bonuses and points explained →",
    remind: "Remind me to claim the reward:", calTitle: "🎁 Claim your reward", calDesc: (c) => `Check the exchange's rewards center and claim your reward${c ? ` — you have ${c} days before it expires` : ""}.` },
  ru: { title: "Что вы реально получите", unknown: "Тип награды не указан", quote: "Что сказано в правилах:", more: "Что такое ваучеры, бонусы и баллы →",
    remind: "Напомнить забрать награду:", calTitle: "🎁 Забрать награду", calDesc: (c) => `Проверьте Центр наград на бирже и заберите награду${c ? ` — на это есть ${c} дн., потом она сгорит` : ""}.` },
};

const COMBO_TX: Record<Locale, { title: string; sub: (v: string) => string; why: Record<ComboWhy, string>; upTo: string; sum: (x: string, n: number) => string; note: string }> = {
  uk: {
    title: "Можна поєднати", sub: (v) => `Ці акції ${v} йдуть одночасно й рахують ту саму дію — один обсяг або депозит може зарахуватися одразу в кілька.`,
    why: { "trade-futures": "той самий обсяг ф'ючерсів", "trade-spot": "той самий обсяг споту", deposit: "той самий депозит", stake: "той самий стейк", free: "теж без вкладень" },
    upTo: "до", sum: (x, n) => `Разом реально ≈${x} на людину з ${n} акцій`, note: "Деякі біржі не зараховують обсяг двічі або забороняють участь у кількох кампаніях — перевірте це в правилах кожної акції.",
  },
  en: {
    title: "Can be combined", sub: (v) => `These ${v} promos run at the same time and count the same action — one volume or deposit may count in several at once.`,
    why: { "trade-futures": "same futures volume", "trade-spot": "same spot volume", deposit: "same deposit", stake: "same stake", free: "also no deposit" },
    upTo: "up to", sum: (x, n) => `Realistically ≈${x} per person across ${n} promos`, note: "Some exchanges don't count volume twice or forbid joining several campaigns — check each promo's rules.",
  },
  ru: {
    title: "Можно совместить", sub: (v) => `Эти акции ${v} идут одновременно и считают одно и то же действие — один объём или депозит может засчитаться сразу в несколько.`,
    why: { "trade-futures": "тот же объём фьючерсов", "trade-spot": "тот же объём спота", deposit: "тот же депозит", stake: "тот же стейк", free: "тоже без вложений" },
    upTo: "до", sum: (x, n) => `Вместе реально ≈${x} на человека из ${n} акций`, note: "Некоторые биржи не засчитывают объём дважды или запрещают участие в нескольких кампаниях — проверьте это в правилах каждой акции.",
  },
};
const UI_TX: Record<Locale, {
  reward: string; action: string; time: string; who: string; allUsers: string; cat: Record<"competition" | "referral" | "airdrop" | "listing" | "bonus" | "earn" | "other", string>; fund: string; noAmount: string; noDeposit: string; tasks: string; seeRules: string;
  left: string; startsIn: string; noEnd: string; forAll: string; uaOk: string; notUA: string; onlyNew: string; kyc: string; region: (r: string) => string;
  stepsAll: (n: number) => string; todo: string; good: string; more: string; ex: string; exTasks: string; quote: string;
  s: { reg: (v: string, kyc: boolean, nw: boolean) => string; act: Record<"trade" | "deposit" | "stake" | "hold" | "buy", (a: string, fut: boolean) => string>; free: string; rank: string; join: string; auto: string; manual: string; unknown: string };
}> = {
  uk: {
    reward: "Нагорода", action: "Що зробити", time: "Час", who: "Хто може", allUsers: "Усі користувачі",
    cat: { competition: "Торгувати — рейтинг", referral: "Запросити друзів", airdrop: "Виконати завдання", listing: "Торгувати новим токеном", bonus: "Виконати умови бонусу", earn: "Покласти в Earn", other: "Виконати умови" }, fund: "фонд", noAmount: "не вказано", noDeposit: "Без вкладень", tasks: "Завдання", seeRules: "див. умови",
    left: "залишилось", startsIn: "старт через", noEnd: "без дати", forAll: "Обмежень не знайдено", uaOk: "Україна", notUA: "Не для України", onlyNew: "Лише нові", kyc: "KYC", region: (r) => (r === "region" ? "Окремі регіони" : `Лише ${regionName(r, "uk")}`),
    stepsAll: (n) => `Покроково: ${n} ${n === 1 ? "крок" : n < 5 ? "кроки" : "кроків"}`, todo: "Що зробити", good: "Що варто знати", more: "Показати умови повністю", ex: "Завдання на сторінці біржі", exTasks: "Кожне завдання — окрема нагорода", quote: "Як написано в правилах",
    s: {
      reg: (v, kyc, nw) => `Зареєструйтесь на ${v}${nw ? " (новий акаунт)" : ""}${kyc ? " і пройдіть KYC" : ""}`,
      act: { trade: (a, f) => `Торгуйте на суму від ${a}${f ? " на ф'ючерсах" : ""}`, deposit: (a) => `Внесіть депозит від ${a}`, stake: (a) => `Застейкайте від ${a}`, hold: (a) => `Тримайте на рахунку від ${a}`, buy: (a) => `Купіть на суму від ${a}` },
      free: "Виконайте завдання акції — без вкладень", rank: "Торгуйте: місце в рейтингу визначає нагороду", join: "Натисніть «Приєднатися» (Join / Register) на сторінці акції — обсяг до цього не рахується", auto: "Нагорода прийде на рахунок автоматично", manual: "Заберіть нагороду вручну після завершення", unknown: "Як отримати нагороду — дивіться в умовах (часто треба натиснути «Забрати»)",
    },
  },
  en: {
    reward: "Reward", action: "What to do", time: "Time", who: "Who can join", allUsers: "All users",
    cat: { competition: "Trade — leaderboard", referral: "Invite friends", airdrop: "Do the tasks", listing: "Trade the new token", bonus: "Meet the bonus conditions", earn: "Put in Earn", other: "Meet the conditions" }, fund: "pool", noAmount: "not stated", noDeposit: "No deposit", tasks: "Tasks", seeRules: "see the rules",
    left: "left", startsIn: "starts in", noEnd: "no end date", forAll: "No restrictions found", uaOk: "Ukraine", notUA: "Not for Ukraine", onlyNew: "New users only", kyc: "KYC", region: (r) => (r === "region" ? "Some regions" : `${r} only`),
    stepsAll: (n) => `Step by step: ${n} ${n === 1 ? "step" : "steps"}`, todo: "What to do", good: "Good to know", more: "Show the full conditions", ex: "Tasks on the exchange page", exTasks: "Each task is a separate reward", quote: "As written in the rules",
    s: {
      reg: (v, kyc, nw) => `Sign up on ${v}${nw ? " (new account)" : ""}${kyc ? " and pass KYC" : ""}`,
      act: { trade: (a, f) => `Trade from ${a}${f ? " in futures" : ""}`, deposit: (a) => `Deposit from ${a}`, stake: (a) => `Stake from ${a}`, hold: (a) => `Hold from ${a} on your account`, buy: (a) => `Buy for ${a} or more` },
      free: "Do the promo's tasks — no deposit", rank: "Trade: your leaderboard place decides the reward", join: "Press “Join / Register” on the promo page — volume before that does not count", auto: "The reward is credited automatically", manual: "Claim the reward by hand after the end", unknown: "How the reward is paid — see the rules (often you must press “Claim”)",
    },
  },
  ru: {
    reward: "Награда", action: "Что сделать", time: "Время", who: "Кто может", allUsers: "Все пользователи",
    cat: { competition: "Торговать — рейтинг", referral: "Пригласить друзей", airdrop: "Выполнить задания", listing: "Торговать новым токеном", bonus: "Выполнить условия бонуса", earn: "Положить в Earn", other: "Выполнить условия" }, fund: "фонд", noAmount: "не указано", noDeposit: "Без вложений", tasks: "Задания", seeRules: "см. условия",
    left: "осталось", startsIn: "старт через", noEnd: "без даты", forAll: "Ограничений не найдено", uaOk: "Украина", notUA: "Не для Украины", onlyNew: "Только новые", kyc: "KYC", region: (r) => (r === "region" ? "Отдельные регионы" : `Только ${regionName(r, "ru")}`),
    stepsAll: (n) => `Пошагово: ${n} ${n === 1 ? "шаг" : n < 5 ? "шага" : "шагов"}`, todo: "Что сделать", good: "Что стоит знать", more: "Показать условия полностью", ex: "Задания на странице биржи", exTasks: "Каждое задание — отдельная награда", quote: "Как написано в правилах",
    s: {
      reg: (v, kyc, nw) => `Зарегистрируйтесь на ${v}${nw ? " (новый аккаунт)" : ""}${kyc ? " и пройдите KYC" : ""}`,
      act: { trade: (a, f) => `Торгуйте на сумму от ${a}${f ? " на фьючерсах" : ""}`, deposit: (a) => `Внесите депозит от ${a}`, stake: (a) => `Застейкайте от ${a}`, hold: (a) => `Держите на счёте от ${a}`, buy: (a) => `Купите на сумму от ${a}` },
      free: "Выполните задания акции — без вложений", rank: "Торгуйте: место в рейтинге определяет награду", join: "Нажмите «Участвовать» (Join / Register) на странице акции — объём до этого не учитывается", auto: "Награда придёт на счёт автоматически", manual: "Заберите награду вручную после окончания", unknown: "Как получить награду — смотрите в условиях (часто нужно нажать «Забрать»)",
    },
  },
};

/** "Sign Up & Deposit, Get 40 USDT" + its one-line description from a campaign page (KuCoin-style task lists). */
function tasksOf(blocks: Array<{ t: string; x: string }>): Array<{ title: string; desc?: string }> {
  const out: Array<{ title: string; desc?: string }> = [];
  for (let i = 0; i < blocks.length && out.length < 6; i++) {
    const b = blocks[i], x = b.x.trim();
    if (b.t !== "h" || x.length > 90 || !/(\d[\d,.]*\s?(USDT|USDC|USD|BTC|ETH)\b|\$\s?\d)/.test(x)) continue;
    const next = blocks[i + 1];
    out.push({ title: x, desc: next && next.t !== "h" && next.x.length <= 220 ? next.x.trim() : undefined });
  }
  return out.length >= 2 ? out : [];
}

const FAQ_TX: Record<Locale, { how: string; steps: string; when: string; form: string; claim: string; watch: string; title: string; note: (venue: string) => string }> = {
  uk: { how: "Як це працює — простими словами", steps: "Що зробити", when: "Коли прийде нагорода", form: "У якій формі", claim: "Як отримати", watch: "На що звернути увагу", title: "Часті питання",
    note: (v) => `Пояснення склав ШІ тільки за офіційними правилами ${v}. Він може помилитися — перед участю звірте важливе з умовами нижче.` },
  en: { how: "How it works — in plain words", steps: "What to do", when: "When the reward arrives", form: "In what form", claim: "How to get it", watch: "Watch out for", title: "Common questions",
    note: (v) => `Explained by AI strictly from ${v}'s official rules. It can make mistakes — check anything important against the terms below.` },
  ru: { how: "Как это работает — простыми словами", steps: "Что сделать", when: "Когда придёт награда", form: "В какой форме", claim: "Как получить", watch: "На что обратить внимание", title: "Частые вопросы",
    note: (v) => `Пояснение составил ИИ только по официальным правилам ${v}. Он может ошибаться — перед участием сверьте важное с условиями ниже.` },
};

// referral promos: the steps and the reward say who gets what (owner 13.11)
const REF = {
  uk: { both: (x: string) => `${x} вам і стільки ж другу`, link: "Візьміть своє реферальне посилання або код у розділі «Запросити друзів»", friend: (c: string) => `Друг реєструється за вашим посиланням${c ? ` і ${c}` : " і виконує умову акції"}`, does: { trade: (a: string, f: boolean) => `торгує на суму від ${a}${f ? " на ф'ючерсах" : ""}`, deposit: (a: string) => `вносить депозит від ${a}`, stake: (a: string) => `стейкає від ${a}`, hold: (a: string) => `тримає від ${a}`, buy: (a: string) => `купує на суму від ${a}` }, paid: "Бонус нараховується вам після виконання умов другом", paidBoth: "Бонус отримуєте і ви, і друг — після виконання умов" },
  en: { both: (x: string) => `${x} for you and the same for your friend`, link: "Get your referral link or code in “Invite friends”", friend: (c: string) => `Your friend signs up with your link${c ? ` and ${c}` : " and meets the promo condition"}`, does: { trade: (a: string, f: boolean) => `trades ${a} or more${f ? " in futures" : ""}`, deposit: (a: string) => `deposits ${a} or more`, stake: (a: string) => `stakes ${a} or more`, hold: (a: string) => `holds ${a} or more`, buy: (a: string) => `buys ${a} or more` }, paid: "You get the bonus once your friend meets the conditions", paidBoth: "Both you and your friend get the bonus once the conditions are met" },
  ru: { both: (x: string) => `${x} вам и столько же другу`, link: "Возьмите свою реферальную ссылку или код в разделе «Пригласить друзей»", friend: (c: string) => `Друг регистрируется по вашей ссылке${c ? ` и ${c}` : " и выполняет условие акции"}`, does: { trade: (a: string, f: boolean) => `торгует на сумму от ${a}${f ? " на фьючерсах" : ""}`, deposit: (a: string) => `вносит депозит от ${a}`, stake: (a: string) => `стейкает от ${a}`, hold: (a: string) => `держит от ${a}`, buy: (a: string) => `покупает на сумму от ${a}` }, paid: "Бонус начисляется вам после выполнения условий другом", paidBoth: "Бонус получаете и вы, и друг — после выполнения условий" },
} as const;

// audit 28.11 (accuracy): HTX SmartEarn "Up to 12% APY", BingX "up to 4.9% APY" (the total rate) showed "+12% APR" like a boost —
// "+" only when the headline says the rate is extra, and the unit the exchange used
function aprLabel(p: Promo, apr: number, lang: string): string {
  const h = p.titleOrig ?? p.title;
  const plus = /\b(boost(ed)?|extra|bonus|additional)\b[^.]{0,20}\b(APR|APY)\b|\+\s?\d+(\.\d+)?\s?%/i.test(h) ? "+" : "";
  return `${plus}${num(apr, lang)}% ${/\bAPY\b/.test(h) && !/\bAPR\b/.test(h) ? "APY" : "APR"}`;
}

const ENTRY_K: Record<Locale, Record<"trade" | "deposit" | "stake" | "hold" | "buy", string>> = {
  uk: { trade: "обсяг торгівлі", deposit: "депозит", stake: "стейкінг", hold: "тримати", buy: "купівля" },
  en: { trade: "trading volume", deposit: "deposit", stake: "stake", hold: "hold", buy: "purchase" },
  ru: { trade: "объём торговли", deposit: "депозит", stake: "стейкинг", hold: "держать", buy: "покупка" },
};
const FREE_E: Record<Locale, string> = { uk: "без депозиту", en: "no deposit", ru: "без депозита" };
const ADV: Record<Locale, (x: string) => string> = {
  uk: (x) => `Рекламний максимум: до ${x} на 1 людину. Фактична винагорода залежить від умов і результату участі.`,
  en: (x) => `Advertised maximum: up to ${x} per person. Actual rewards depend on eligibility and how you take part.`,
  ru: (x) => `Рекламный максимум: до ${x} на 1 человека. Фактическая награда зависит от условий и результата участия.`,
};
const JUMP: Record<Locale, string> = { uk: "Умови зрозумілі — до кнопки участі", en: "Got it — go to the join button", ru: "Условия понятны — к кнопке участия" };

export default async function PromoPage({ params }: { params: Params }) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang);
  const { promos, fetchedAt, details, faq: faqs } = await getPromos(lang);
  const p = findBySlug(promos, slug);
  if (!p) {
    const e = endedBySlug(promos, slug);
    if (!e) notFound();
    return <EndedPromo e={e} lang={lang} t={t} live={promos} now={fetchedAt} />;
  }
  const now = fetchedAt;
  const m = p.meta ?? {};
  const st = statusOf(p, now);
  const isAggregator = p.venue.kind === "airdrop";
  const venueCfg = VENUES[p.venue.id];
  // straight to this promo on the exchange; a referral (when the owner sets one) is offered separately
  const joinUrl = isPool(p) ? p.joinUrl || p.url : p.url;
  const refUrl = !isPool(p) && venueCfg?.refUrl ? venueCfg.refUrl : undefined;
  const R = RULES_TX[lang];
  const det = details?.[p.id];
  const chg = condChange(p);
  // audit 07.12 (wave 0, truth): what the steps really ask for — a broker stock transfer is not titled "airdrop", a lucky draw
  // not "up to X per person" (the same rules as on the cards)
  const ex0 = faqs?.[p.id];
  const trait = promoTraits(p, [...(ex0?.en?.steps ?? []), ...(ex0?.[lang]?.steps ?? [])]);
  const own = honestTitle(titleOf(p, lang), trait, lang);
  // locked / fixed-term products and Dual Investment carry more than price risk (audit 14.11: "the only risk is the price")
  const ruleText = `${p.titleOrig ?? p.title} ${(det?.blocks ?? []).slice(0, 60).map((b) => b.x).join(" ")}`;
  const flexible = /\b(no|without|zero)[- ]lock(ed)?(-?up| period)?\b|\bflexible\b|без (блокування|періоду блокування|блокировки)/i.test(`${p.titleOrig ?? p.title} ${p.title}`);
  // audit 12.12 (accuracy): XT "Stablecoin Fixed Earn … 30-day and 60-day products … redemption at maturity" read «Гроші лишаються
  // вашими» — a fixed Earn / N-day product / redemption at maturity is locked too
  const lock: "lock" | "dual" | "futures" | undefined = m.futures || /\b(futures|perps?|perpetual|leverage)\b/i.test(p.titleOrig ?? p.title) ? "futures"
    // audit 17.12 (sections): Binance "Yield Arena" (35% APR on flexible USDT) listed Dual Investment among a dozen products and got
    // "Це не депозит: біржа може повернути іншу монету" — the rules decide only when they name no other Earn product
    : DUAL.test(`${p.titleOrig ?? p.title} ${p.title}`) || (DUAL.test(ruleText) && !/\b(flexible|simple earn|savings|fixed|locked|staking|launchpool|hodler)\b/i.test(ruleText)) ? "dual"
    : !flexible && /\b(locked|fixed[- ]term|fixed (?:earn|savings|deposits?|products?)|lock[- ]?up|lock period|\d+[- ]day (fixed|locked|term|products?)|redemption at maturity|redeem(?:ed|able)? (?:only )?at maturity|early redemption|redeem(ed)? early|достроков|заблоков)/i.test(ruleText) ? "lock" : undefined;
  const ex = ex0?.[lang];
  const kycNeeded = !!m.requires?.includes("kyc") || !!det?.facts.some((f) => f.k === "kyc");
  const faq = ex?.faq ?? [];
  const FQ = FAQ_TX[lang];
  // token pages this promo appears on (its reward coin and tickers in the headline)
  const { tokens } = await getTokens(lang);
  const coins = [...tokens.values()].filter((x) => !isStableSym(x.sym) && x.promos.some((q) => q.id === p.id)).slice(0, 4);
  const cal: CalEvent | undefined = p.endsAt && p.endsAt > fetchedAt && !p.meta?.standing ? {
    uid: p.id.replace(/[^a-z0-9]/gi, "-"), title: Array.from(`⏳ ${R.calTitle}: ${p.title}`).slice(0, 180).join(""), at: deadlineReminder(p.endsAt, fetchedAt),
    description: `${p.venue.name} · ${dateFull(p.endsAt, lang)}`, url: `https://${SITE.domain}/${lang}/p/${slug}/`,
  } : undefined;
  const tr = translateUrl(p.url, lang);
  // other promos on this exchange the same action counts toward (one volume / deposit → several rewards)
  const combos = combosFor(p, promos, now);
  const C = COMBO_TX[lang];
  // audit 2 (25.11): "Разом до ≈$150K на людину" added 1st-place prizes — the sum is of realistic estimates, contests' tops excluded
  const comboSum = [p, ...combos.map((c) => c.p)].reduce((s2, x) => s2 + (x.meta?.value && x.meta.value.mech !== "apr" && x.meta.value.mech !== "top_n" && x.meta.value.basis !== "chance" && x.meta.value.basis !== "max" && !x.meta.value.unsure ? Math.max(0, x.meta.value.net ?? 0) : 0), 0);
  // audit 23.11: on uk pages a Brazil-only promo showed under "Схожі акції" — the default country there is Ukraine
  // audit 23.11: also no promo the site itself marks as "no better than regular Earn" / "costs eat the bonus"
  const relOk = (x: (typeof promos)[number]) => (lang !== "uk" || geoAllowed(x, "ua")) && !(x.meta?.value?.net !== undefined && x.meta.value.net <= 0);
  const related = [
    ...promos.filter((x) => x.id !== p.id && x.venue.id === p.venue.id && relOk(x)),
    ...promos.filter((x) => x.id !== p.id && x.venue.id !== p.venue.id && x.category === p.category && relOk(x)),
  ].slice(0, 6);

  // dollar value of coin amounts: the exchange's own figure, else the current Gate price of the coin (audit 12.11)
  const { px } = await prices().catch(() => ({ px: {} as Record<string, number> }));
  const inUsd = (amount: number, unit: string, known?: number) => /^(USD|FDUSD|PYUSD|DAI|RLUSD)/i.test(unit) ? undefined : known ?? ( px[unit.toUpperCase()] ? amount * px[unit.toUpperCase()] : undefined);
  const rewardUsd = p.reward && p.reward.unit !== "USD" ? inUsd(p.reward.amount, p.reward.unit, p.reward.usd) : undefined;
  // coin tickers in our title link to their token page ("Аірдроп: WLFI → …"), audit 12.11
  const linkCoins = (text: string): React.ReactNode => {
    if (!coins.length) return text;
    const re = new RegExp(`\\b(${coins.map((c) => c.sym.replace(/[^A-Z0-9]/gi, "")).join("|")})\\b`, "g");
    return text.split(re).map((part, i) => (i % 2 ? <Link key={i} href={`/${lang}/t/${part}`} className="underline decoration-line-2 decoration-2 underline-offset-4 hover:decoration-ink">{part}</Link> : part));
  };
  const pu = m.perUser;
  // referral promos: is the bonus paid to both sides? (owner 13.11: Pump.fun pays the inviter too, the page didn't say so)
  const refBoth = p.category === "referral" && /\b(both of you|for both|you and your friend|you and the friend|both the referrer|both parties|referrer and (the )?referee|each of you)\b|for you\b.{0,40}\bfor (your|the) friends?|(вам|ви),? (і|й|та) (йому|другу|запрошеному)|і вам,? і (йому|другу)|обидва|вам и (ему|другу)|и вам,? и (ему|другу)/i.test(`${p.titleOrig ?? ""} ${p.title} ${JSON.stringify(det ?? "")}`);
  const puUsd = pu ? inUsd(pu.amount, pu.unit, pu.usd) : undefined;
  const perUserCell: React.ReactNode = pu ? (
    <span>
      <span className="font-bold text-ink">{R.upTo} {pu.amount.toLocaleString(nfLocale(lang))} {pu.unit}</span>
      {puUsd !== undefined && pu.unit !== "USD" && !/^USD/.test(pu.unit) && <span className="text-ink-3"> (≈{compactUsd(puUsd, lang)})</span>}
      {/* audit 18.12 (texts): "“🤝 Invite Friends: …”" — the quote keeps the words, not the emoji */}
      {noEmoji(pu.text).trim() && <span className="mt-1 block text-sm font-normal text-ink-3">“{noEmoji(pu.text).trim()}”</span>}
    </span>
  ) : <span className="font-normal text-ink-2">{(p.category === "earn" || m.aprPct !== undefined || m.apr !== undefined || /\b(APR|APY)\b/.test(p.titleOrig ?? p.title)) && p.reward
    // audit 04.12 (accuracy): Binance "share rewards from a grand prize pool of 600,000 XRP", OKX "100,000 USDT reward pool" said
    // «нічого не ділиться між учасниками» — an Earn promo with a reward pool splits it
    ? ({ uk: "Бонус ділиться з призового фонду між учасниками пропорційно вашій частці — що більше учасників, то менша ставка; ліміт суми дивіться в умовах.", en: "The bonus is shared from the prize pool among participants in proportion to your share — the more participants, the lower the rate; see the rules for the amount limit.", ru: "Бонус делится из призового фонда между участниками пропорционально вашей доле — чем больше участников, тем ниже ставка; лимит суммы смотрите в условиях." } as const)[lang]
    // audit 06.12 (accuracy): Binance "New Users Exclusive … 35% Bonus APR" (bonus, ≤ 200 USDT each, no pool) said «нагорода
    // ділиться між учасниками» — an APR headline is an interest rate on your own amount
    : p.category === "earn" || m.aprPct !== undefined || m.apr !== undefined || /\b(APR|APY)\b/.test(p.titleOrig ?? p.title) ? ({ uk: "Дохід залежить від суми й ставки (APR) — нічого не ділиться між учасниками; ліміт суми дивіться в умовах.", en: "Income depends on the amount and the rate (APR) — nothing is split between participants; see the rules for the amount limit.", ru: "Доход зависит от суммы и ставки (APR) — ничего не делится между участниками; лимит суммы смотрите в условиях." } as const)[lang]
    : p.category === "referral" ? ({ uk: "Нагорода — за кожного друга, який виконав умову.", en: "The reward is per friend who meets the condition.", ru: "Награда — за каждого друга, выполнившего условие." } as const)[lang]
    // …and "split between participants" is only true when there is a pool (audit 06.12)
    : p.reward ? R.noCap : R.noCapShort}</span>;
  const facts: Array<[string, React.ReactNode]> = [
    // audit 07.12: Binance Earn showed four different figures on one page ("≈ $1", "+$1,2 на $1 000", "не вказано", "1,34 USDT") —
    // this row repeats the one figure of "Коротко", the pool stays as a detail
    [t.detail.reward, isPool(p) ? (m.apr !== undefined ? <span className="text-success">{aprLabel(p, m.apr, lang)}</span> : t.detail.noData)
      : <>{(() => { const h = headlineOf(p, m, lang, trait); return h.charAt(0).toUpperCase() + h.slice(1); })()}{p.reward && !m.perUser ? null : p.reward ? <span className="block text-sm font-normal text-ink-3">{({ uk: "фонд на всіх", en: "pool for everyone", ru: "фонд на всех" } as const)[lang]}: {fmtLabel(p.reward.label, lang)}{rewardUsd ? ` ≈ ${compactUsd(rewardUsd, lang)}` : ""}</span> : null}</>],
      ...(!isPool(p) ? [[R.perUser, perUserCell] as [string, React.ReactNode]] : []),
    [t.detail.start, p.startsAt ? dateFull(p.startsAt, lang) : t.detail.noData],
    [t.detail.end, p.endsAt ? <>{dateFull(p.endsAt, lang)}<LocalTime at={p.endsAt} lang={lang} /> <span className="text-ink-3">· {duration(p.endsAt - now, t.time)}</span></> : p.evergreen ? t.card.ongoing : t.detail.noData],
    [t.detail.published, p.publishedAt ? dateFull(p.publishedAt, lang) : t.detail.noData],
  ];
  if (chg) facts.push([({ uk: "Зміни умов", en: "Rule changes", ru: "Изменения условий" } as const)[lang], <a href="#changed" className="font-bold text-amber underline">{dateFull(chg.at, lang)} ↓</a>]);
  if (m.chain) facts.push([t.detail.chain, m.chain]);
  if (m.tvlUsd) facts.push([t.card.tvl, compactUsd(m.tvlUsd, lang)]);
  facts.push([t.detail.source, m.source ? dmyText(m.source, lang) : `${p.venue.name} · ${new URL(p.url).hostname}`]);   // audit 11.12: en date format

  // join / ref / rules / save / hide — after the steps (audit 07.12: on a phone the button came before the steps and catches)
  const actions = (
        <>
        <div id="join" data-tour="promo-actions" className="mt-6 flex scroll-mt-20 flex-wrap items-center gap-3">
          <a href={joinUrl} target="_blank" rel="noopener" className="btn btn-primary h-12 px-6 text-base">{isPool(p) ? t.card.open : t.card.join} ↗</a>
          {refUrl && <a href={refUrl} target="_blank" rel="sponsored noopener" className="btn btn-ghost h-12 px-6 text-base">{R.signup(p.venue.name)} ↗<span className="ml-1.5 rounded bg-white/10 px-1 py-0.5 text-sm font-bold text-ink-2" title={({ uk: "Реферальне посилання: ми можемо отримати комісію від біржі. Для вас умови ті самі.", en: "Referral link: we may earn a commission from the exchange. Your terms are the same.", ru: "Реферальная ссылка: мы можем получить комиссию от биржи. Для вас условия те же." } as const)[lang]}>{({ uk: "реф.", en: "ref", ru: "реф." } as const)[lang]}</span></a>}
          {!isPool(p) && <a href="#rules" className="btn btn-ghost h-12 px-6 text-base">{R.title} ↓</a>}
          <SaveButton id={p.id} labelAdd={t.saved.add} labelRemove={t.saved.remove} size="lg" />
          <HideButton id={p.id} lang={lang} size="lg" />
        </div>
        {/* 24.12 (audit brief 2.2): the participation tracker where the reader decides to join */}
        <div className="mt-3"><MyStatus id={p.id} title={p.title} venue={p.venue.name} lang={lang} /></div>
        </>
  );

  return (
    <>
      <main className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6">
        {/* audit 23.11 (SEO): breadcrumbs for search results — Home › exchange › promo */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson({
          "@context": "https://schema.org", "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "PromoRadar", item: `https://${SITE.domain}/${lang}/` },
            ...(venueCfg ? [{ "@type": "ListItem", position: 2, name: p.venue.name, item: `https://${SITE.domain}/${lang}/v/${p.venue.id}/` }] : []),
            { "@type": "ListItem", position: venueCfg ? 3 : 2, name: own ?? p.title, item: `https://${SITE.domain}/${lang}/p/${slug}/` },
          ],
        }).replace(/</g, "\\u003c") }} />
        <nav aria-label={({ uk: "Навігація", en: "Breadcrumbs", ru: "Навигация" } as const)[lang]} className="flex flex-wrap items-center gap-2 text-sm font-bold text-ink-3">
          <Link href={`/${lang}/promos/`} className="inline-flex min-h-8 items-center hover:text-ink">← {t.detail.back}</Link>
          <span>/</span>
          {venueCfg ? <Link href={`/${lang}/v/${p.venue.id}`} className="hover:text-ink">{p.venue.name}</Link> : <span>{p.venue.name}</span>}
        </nav>

        <header data-tour="promo-head" className="mt-6 flex flex-col gap-6 md:flex-row md:items-start">
          <VenueLogo v={p.venue} size={56} />{/* audit 07.12 (wave 3): one logo shape — circle, 56px in the promo header */}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
              {/* audit 07.12 (wave 3): category is grey text without a coloured dot; status coloured only when ending (rose); icons and links neutral, lime stays on the join button */}
              <span className="inline-flex items-center gap-1.5 rounded-md bg-white/5 px-2 py-1 text-ink-2">
                {p.meta?.zeroFee && p.category === "other" ? ({ uk: "0% комісії", en: "0% fees", ru: "0% комиссии" } as const)[lang] : honestLabel(catLabel(p, lang, t.cat), trait, lang)}
              </span>
              <span className={`rounded-md px-2 py-1 ${st === "ending" ? "bg-rose/10 text-rose" : "bg-white/5 text-ink-2"}`}>{t.status[st]}</span>
              {m.confirmed && <span className="rounded-md bg-white/5 px-2 py-1 text-ink-2">✓ {t.card.confirmed}</span>}
              {(m.hot ?? 0) >= 60 && <span className="rounded-md bg-amber/10 px-2 py-1 text-amber"><Icon name="flame" /> {m.hot}°</span>}
            </div>
            {/* H1 = our short title; the exchange's own headline is in the rules below (audit 12.11: less text up top) */}
            {/* audit 07.12 (wave 3): one h1 style on every promo page (it was Unbounded 30 or Manrope 24 by title source) */}
            {/* audit 07.12 (wave 3): a promo title is a sentence (often 60–90 chars) — Unbounded ran it to 5 lines on phone; plain bold reads easier */}
            <h1 className="mt-3 break-words text-[1.5rem] font-bold leading-snug sm:text-3xl" title={own ? p.title : undefined}>
              {own ? linkCoins(own) : sentenceCase(noEmoji(isAggregator ? `${p.title} — Airdrop` : p.title))}
            </h1>
            {/* 17.12: the title leads with our realistic amount — the advertised figure stays visible right under it */}
            {own && realOf(p) !== undefined && m.perUser && (
              <p className="mt-2 text-sm leading-relaxed text-ink-2">{ADV[lang](money(m.perUser.amount, m.perUser.unit, lang))}</p>
            )}
            <div className="mt-2"><Updated at={fetchedAt} lang={lang} /></div>
            {coins.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {coins.map((c) => (
                  <Link key={c.sym} href={`/${lang}/t/${c.sym}`} className="flex h-8 items-center gap-1.5 rounded-lg border border-line bg-white/[0.03] pl-1 pr-2.5 text-sm font-bold text-ink-2 hover:border-line-2 hover:text-ink">
                    <VenueLogo v={{ name: c.sym, logo: c.logo, color: "#2a3140", ink: "#e8ecf1", monogram: c.sym.slice(0, 3) }} size={20} rounded="rounded-full" />
                    {c.sym} · {R.coinMore}
                  </Link>
                ))}
              </div>
            )}
            <TourButton lang={lang} className="mt-2" />
          </div>
        </header>

        {/* owner 27.11 (beginners): how much / what to do / how risky / until when, in four plain lines before everything else
            audit 07.12: the lines come from the AI steps; the tiles and "Реально отримаєте" that repeated them are gone */}
        {!isPool(p) && <PromoTldr p={p} m={m} lang={lang} now={now} lock={lock} steps={ex?.steps} stepsEn={lang === "en" ? undefined : ex0?.en?.steps}
          facts={(det?.facts ?? []).filter((f) => f.k === "how" || f.k === "min").map((f) => f.text)}
          rules={det && det.blocks.length > 0 && !det.partial ? "full" : det?.blocks.length ? "partial" : "none"}
          calendar={cal ? <>
            <a href={googleCalUrl(cal)} target="_blank" rel="noopener" className="inline-flex min-h-8 items-center gap-1 text-sm font-bold text-ink-2 hover:text-ink hover:underline"><Icon name="calendar" /> Google</a>
            <a href={icsHref([cal])} download={`promo-${slug.split("-")[0]}.ics`} className="inline-flex min-h-8 items-center gap-1 text-sm font-bold text-ink-2 hover:text-ink hover:underline"><Icon name="calendar" /> {R.calIcs}</a>
            {/* 18.12: a reminder from our Telegram bot a day before the end (server/alerts_bot.py) */}
            {HAS_ALERTS && <a href={botLink(reminderPayload(p.id, lang))} target="_blank" rel="noopener" className="inline-flex min-h-8 items-center gap-1 text-sm font-bold text-ink-2 hover:text-ink hover:underline"><Icon name="calendar" /> Telegram</a>}
          </> : undefined} />}
        {/* 17.12 (phase 3, user journey): on a phone the join button is ~3 screens down, after the steps (kept there on
            purpose, audit 07.12) — a quiet way to save the promo or jump to it, without a second "join" button up here */}
        {!isPool(p) && (
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            <SaveButton id={p.id} labelAdd={t.saved.add} labelRemove={t.saved.remove} />
            <a href="#join" className="inline-flex min-h-10 items-center text-sm font-bold text-ink-2 underline hover:text-ink">{JUMP[lang]} ↓</a>
          </div>
        )}


        {isPool(p) && actions}

        {/* DeFi pool pages had only "Open ↗" (audit 14.11): what it is, what can go wrong, how to join */}
        {isPool(p) && (() => {
          // audit 2 (25.11): MetaMask / Rabby don't work on Solana or Sui — the wallet hint follows the chain
          const ch = (m.chain ?? "").toLowerCase();
          const wallet = /solana/.test(ch) ? "Phantom, Solflare" : /sui/.test(ch) ? "Slush, Phantom" : /aptos/.test(ch) ? "Petra" : /ton/.test(ch) ? "Tonkeeper" : /tron/.test(ch) ? "TronLink" : /starknet/.test(ch) ? "Ready (Argent), Braavos" : /bitcoin|btc/.test(ch) ? "Xverse, Unisat" : "MetaMask, Rabby";
          const F = ({
            uk: { what: "Що це", whatT: `Пул ліквідності / депозит у протоколі ${p.venue.name}${m.chain ? ` (мережа ${m.chain})` : ""}. Ви вносите монети зі свого гаманця — протокол платить відсоток${m.apr !== undefined ? ` (зараз ≈ ${num(m.apr, lang)}% річних, ставка змінюється щодня)` : ""}.`,
              risk: "Ризики", risks: ["Ставка плаває: показаний APR — це «зараз», а не обіцянка.", "Ризик смарт-контракту: збій чи злам протоколу може коштувати вкладу.", "Якщо в пулі не лише стейблкоїни — можливі непостійні втрати (IL) через зміну ціни.", "Комісія мережі (газ) за вхід і вихід."],
              how: "Як взяти участь", hows: [`Потрібен гаманець (${wallet}) з монетами в потрібній мережі.`, `Відкрийте пул на сайті ${p.venue.name} кнопкою вище, підключіть гаманець і внесіть суму.`, "Почніть з невеликої суми й перевірте, що депозит видно в протоколі."], more: "Порівняти з іншими DeFi-пулами →" },
            en: { what: "What it is", whatT: `A liquidity pool / deposit in ${p.venue.name}${m.chain ? ` (${m.chain} chain)` : ""}. You deposit coins from your own wallet and the protocol pays interest${m.apr !== undefined ? ` (≈ ${num(m.apr, lang)}% a year right now; the rate changes daily)` : ""}.`,
              risk: "Risks", risks: ["The rate floats: the APR shown is “now”, not a promise.", "Smart-contract risk: a bug or hack can cost the deposit.", "If the pool holds more than stablecoins, price moves cause impermanent loss (IL).", "Network fees (gas) to enter and exit."],
              how: "How to join", hows: [`You need a wallet (${wallet}) with coins on the right chain.`, `Open the pool on ${p.venue.name} with the button above, connect the wallet and deposit.`, "Start small and check that the deposit shows up in the protocol."], more: "Compare with other DeFi pools →" },
            ru: { what: "Что это", whatT: `Пул ликвидности / депозит в протоколе ${p.venue.name}${m.chain ? ` (сеть ${m.chain})` : ""}. Вы вносите монеты со своего кошелька — протокол платит процент${m.apr !== undefined ? ` (сейчас ≈ ${num(m.apr, lang)}% годовых, ставка меняется ежедневно)` : ""}.`,
              risk: "Риски", risks: ["Ставка плавает: показанный APR — это «сейчас», а не обещание.", "Риск смарт-контракта: сбой или взлом протокола может стоить вклада.", "Если в пуле не только стейблкоины — возможны непостоянные потери (IL) из-за изменения цены.", "Комиссия сети (газ) за вход и выход."],
              how: "Как участвовать", hows: [`Нужен кошелёк (${wallet}) с монетами в нужной сети.`, `Откройте пул на сайте ${p.venue.name} кнопкой выше, подключите кошелёк и внесите сумму.`, "Начните с небольшой суммы и проверьте, что депозит виден в протоколе."], more: "Сравнить с другими DeFi-пулами →" },
          } as const)[lang];
          return (
            <section data-tour="promo-summary" className="card mt-6 grid gap-6 p-6 hover:transform-none md:grid-cols-3">
              <div><h2 className="font-bold">{F.what}</h2><p className="mt-2 text-sm leading-relaxed text-ink-2">{F.whatT}</p></div>
              <div><h2 className="font-bold">{F.risk}</h2><ul className="mt-2 space-y-1.5 text-sm text-ink-2">{F.risks.map((x) => <li key={x} className="flex gap-2"><span className="text-amber">•</span>{x}</li>)}</ul></div>
              <div><h2 className="font-bold">{F.how}</h2><ol className="mt-2 space-y-1.5 text-sm text-ink-2">{F.hows.map((x, i) => <li key={x} className="flex gap-2"><span className="shrink-0 whitespace-nowrap font-mono text-ink-3">{i + 1}.</span>{x}</li>)}</ol>
                <a href={withBase(`/${lang}/dex/`)} className="mt-3 inline-flex min-h-11 items-center text-sm font-bold text-ink underline decoration-line-2 underline-offset-4 hover:decoration-ink">{F.more}</a></div>
            </section>
          );
        })()}

        {/* what to do — steps, plus the exchange's own task list when its page has one (audit 12.11) */}
        {!isPool(p) && (() => {
          const U = UI_TX[lang];
          const kyc = !!m.requires?.includes("kyc") || !!det?.facts.some((f) => f.k === "kyc");
          const amt = m.minEntry ? money(m.minEntry.amount, m.minEntry.unit === "USD" ? "USD" : m.minEntry.unit, lang) : "";
          const needsJoin = p.category !== "earn" && (!!det?.facts.some((f) => f.k === "how" && /register|join|sign ?up|opt.?in|зареєстр|приєдна|натисн|зарегистр|нажмите/i.test(f.text))
            || !!det?.blocks.slice(0, 80).some((b) => /\b(after|once you)\b[^.]{0,40}\b(click|press|tap)(ing|ed)?\b[^.]{0,20}\[?(join|register|sign up)|\[(join|register)( now)?\]/i.test(b.x)));
          // a competition that is not about trading (creators, predictions, demo, chat guesses) gets a neutral step
          const notTrading = /\b(creator|prediction|predict|pick|demo|guess|quiz|meme contest|post|chat)\b/i.test(p.titleOrig ?? p.title);
          // audit 21.11: all the steps (up to 8), not the first 4 — 211 of 289 AI step lists are longer, and the cut
          // often dropped the step that matters ("trade futures via Glavior…")
          const steps: Array<[IconName, string]> = ex?.steps?.length ? ex.steps.slice(0, 8).map((x, i) => [(["user", "trend", "checkCircle", "gift"] as IconName[])[i] ?? "checkCircle", x]) : p.category === "referral" ? [
            ["user", U.s.reg(p.venue.name, kyc, false)],
            ["tag", REF[lang].link],
            ["user", REF[lang].friend(m.minEntry ? REF[lang].does[m.minEntry.kind](amt, !!m.futures) : "")],
            ["gift", refBoth ? REF[lang].paidBoth : REF[lang].paid],
          ] : [
            ["user", U.s.reg(p.venue.name, kyc, !!m.forNew)],
            // join before trading: volume before the "Join" press does not count (audit 14.11)
            ...(needsJoin ? [["target", U.s.join] as [IconName, string]] : []),
            ...(m.noDeposit ? [["checkCircle", U.s.free] as [IconName, string]] : m.minEntry ? [[m.minEntry.kind === "trade" ? "trend" : "cash", U.s.act[m.minEntry.kind](amt, !!m.futures)] as [IconName, string]] : p.category === "earn" && !/\b(loan|borrow|perp|futures|bot|grid|leverage|margin|copy)/i.test(p.titleOrig ?? p.title) ? [["bank", ({ uk: "Підпишіться на продукт у розділі Earn біржі (Subscribe) і вкажіть суму", en: "Subscribe to the product in the exchange's Earn section and enter the amount", ru: "Подпишитесь на продукт в разделе Earn биржи (Subscribe) и укажите сумму" } as const)[lang]] as [IconName, string]]
              // audit 07.12: "meet the conditions — they are below" sent people in a circle; say where the task list really is
              : p.category === "airdrop" || p.category === "bonus" || p.category === "other" || p.category === "listing" ? [["checkCircle", det && det.blocks.length > 0 && !det.partial
                ? ({ uk: "Виконайте завдання з правил біржі — повний текст у «Показати умови повністю» нижче", en: "Do the tasks from the exchange's rules — full text under “Show the full conditions” below", ru: "Выполните задания из правил биржи — полный текст в «Показать условия полностью» ниже" } as const)[lang]
                : ({ uk: `Виконайте завдання на сторінці акції ${p.venue.name} — список завдань біржа дає лише там`, en: `Do the tasks on ${p.venue.name}'s promo page — the exchange lists them only there`, ru: `Выполните задания на странице акции ${p.venue.name} — список заданий биржа даёт только там` } as const)[lang]] as [IconName, string]]
              : p.category === "competition" ? [["trend", notTrading ? ({ uk: "Виконуйте умови змагання — переможців визначає рейтинг", en: "Meet the contest's conditions — the ranking decides the winners", ru: "Выполняйте условия соревнования — победителей определяет рейтинг" } as const)[lang] : U.s.rank] as [IconName, string]] : []),
            ["gift", m.payout?.manual ? U.s.manual : m.payout?.auto ? U.s.auto : U.s.unknown],
          ];
          const tasks = det ? tasksOf(det.blocks) : [];
          const warn = (ex?.watch?.length ? ex.watch : (det?.facts ?? []).map((f) => f.text).filter((x) => /\b(first|only|exclusive|not eligible|excluded|cannot|limited)\b|перш|лише|виключно|не можуть|обмежен|только|первых/i.test(x)))
            .map((x) => x.replace(/^\s*[-–•]\s*/, "")).filter((x, i, a) => a.indexOf(x) === i).slice(0, 3);
          return (
            <>
              {/* owner 18.12 ("менше тексту, лише основне"): the short version of the steps is in «Коротко» above — the full
                  list folds into one line, the warnings stay in sight */}
              {warn.length > 0 && (
                <div className="mt-4 rounded-xl border border-amber/25 bg-amber/[0.05] p-3">
                  <h3 className="flex items-center gap-1.5 text-sm font-bold text-amber"><Icon name="alert" /> {U.good}</h3>
                  <ul className="mt-2 space-y-1.5 text-sm text-ink-2">{warn.map((x) => <li key={x} className="flex gap-2"><span className="text-amber">•</span><span className="min-w-0 [overflow-wrap:anywhere]">{x}</span></li>)}</ul>
                </div>
              )}
            <details data-tour="promo-steps" className="group card mt-4 p-5 hover:transform-none sm:p-6">
              <summary className="flex min-h-8 cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
                <h2 className="flex items-center gap-2 text-base font-bold tracking-tight"><Icon name="checkCircle" className="size-5 text-ink-3" /> {U.stepsAll(steps.length)}</h2>
                <Icon name="chevronDown" className="size-4 text-ink-3 transition-transform group-open:rotate-180" />
              </summary>
              <ol className={`mt-4 grid gap-3 sm:grid-cols-2 ${steps.length % 3 === 0 || steps.length === 5 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
                {steps.map(([ic, x], i) => (
                  <li key={i} className="flex gap-3 rounded-xl bg-white/[0.03] p-3">
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/5 font-mono text-sm font-bold text-ink-2">{i + 1}</span>
                    <span className="min-w-0 text-sm leading-snug text-ink [overflow-wrap:anywhere]"><Icon name={ic} className="mr-1 size-4 text-ink-3" /><AutoTerms text={x} lang={lang} /></span>
                  </li>
                ))}
              </ol>
              {tasks.length > 0 && (
                <div className="mt-5">
                  <h3 className="text-sm font-bold text-ink-3">{U.ex} · <span className="normal-case tracking-normal">{U.exTasks}</span></h3>
                  <ul className="mt-2 divide-y divide-line">
                    {tasks.map((x) => (
                      <li key={x.title} className="py-2.5 text-sm"><span className="font-bold text-ink">{x.title}</span>{x.desc ? <span className="block text-sm text-ink-3">{x.desc}</span> : null}</li>
                    ))}
                  </ul>
                </div>
              )}
            </details>
            </>
          );
        })()}

        {/* 16.12 (ChatGPT audit): the key conditions in one place — anything the rules don't state says so, instead of being
            buried in the full text */}
        {/* airdrop-list entries (airdrops.io) have their own task block; deposit / KYC / winners cells don't apply */}
        {!isPool(p) && p.venue.kind !== "airdrop" && (() => {
          const S = SUM[lang];
          const form = m.payout?.form;
          // 17.12 (PRO brief §7): one place for every key field; a missing one says "не вказано", never a guess
          const real = realOf(p), win = m.value?.winners, mech = m.value?.mech;
          // owner 18.12 ("щоб не було «не вказано»"): a field that does not apply to this kind of promo is left out, not listed
          // as unknown — an APR product or a 0% fee offer has no per-person prize or "how many get paid"
          const apr = m.aprPct ?? (mech === "apr" ? m.value?.apr : undefined);
          const rate = apr !== undefined || !!m.zeroFee;
          const all = mech === "fixed" || mech === "tiers" || mech === "apr" || (!mech && rate);
          const cells: Array<[string, string, boolean]> = [
            [S.ad, m.perUser ? `${lang === "en" ? "up to" : "до"} ${money(m.perUser.amount, m.perUser.unit, lang)}` : apr !== undefined ? `${lang === "en" ? "up to" : "до"} ${num(apr, lang)}% APR` : m.zeroFee ? S.fee0 : S.notStated, !!m.perUser || apr !== undefined || !!m.zeroFee],
            ...(real === undefined && rate ? [] : [[S.real, real !== undefined ? `≈ $${num(real, lang)}` : S.notStated, real !== undefined] as [string, string, boolean]]),
            [S.entry, m.minEntry ? `${money(Math.max(m.minEntry.amount, m.aprPct === undefined ? m.tiers?.[0]?.min ?? 0 : 0), m.minEntry.unit, lang)} · ${ENTRY_K[lang][m.minEntry.kind]}` : m.noDeposit ? FREE_E[lang] : S.notStated, !!(m.minEntry || m.noDeposit)],
            [S.winners, win ? num(win, lang) : all ? S.everyone : mech === "pool_share" ? S.share : S.notStated, !!win || all || mech === "pool_share"],
            [S.reward, form ? FORM_BADGE[lang][form] : S.notConfirmed, !!form],
            [S.kyc, kycNeeded ? S.kycYes : VENUE_KYC[p.venue.id] ? KYC_VENUE[lang] : S.notStated, kycNeeded || !!VENUE_KYC[p.venue.id]],
            [S.end, m.standing ? S.standing : p.endsAt ? shortDate(p.endsAt, lang) + ` ${new Date(p.endsAt).getUTCFullYear()}` : S.notStated, !!(m.standing || p.endsAt)],
            [S.who, m.forNew ? S.newOnly : m.audience ? S.some : m.forAll ? S.all : S.notStated, !!(m.forNew || m.audience || m.forAll)],
            [S.checked, det?.at ? shortDate(det.at, lang) + ` ${new Date(det.at).getUTCFullYear()}` : S.notStated, !!det?.at],
            [S.check, m.verified ? S.checkYes : S.checkAuto, true],   // "automatic only" is an answer, not a gap
          ];
          return (
            <section className="mt-4 rounded-2xl border border-line bg-white/[0.02] px-4 py-3">
              <h2 className="text-sm font-bold text-ink-3">{S.title}</h2>
              {/* owner 18.12 (Bybit Card: a wall of "? не вказано"): known terms only; the unknown ones in one quiet line */}
              <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-5">
                {cells.filter(([, , known]) => known).map(([k, v]) => (
                  <div key={k} className="min-w-0">
                    <dt className="text-ink-3">{k}</dt>
                    <dd className="font-bold text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
              {cells.some(([, , known]) => !known) && (
                <p className="mt-2 text-sm text-ink-3">{S.unknownLine}: {cells.filter(([, , known]) => !known).map(([k]) => k.charAt(0).toLowerCase() + k.slice(1)).join(", ")}.{/^https:\/\/t\.me\//.test(p.url) ? ` ${S.tgOnly(p.venue.name)}` : ""}</p>
              )}
            </section>
          );
        })()}

        {/* 18.12 (ChatGPT review, item 4): «Оцінка PromoRadar» — one number with its parts, or an honest "not enough data" */}
        {!isPool(p) && (() => {
          const sc = promoScore(p);
          const L = SCORE_TX[lang];
          return (
            <section className="mt-4 rounded-2xl border border-line bg-white/[0.02] px-4 py-3 text-sm">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h2 className="text-sm font-bold text-ink-3">{L.title}</h2>
                {sc ? <span className="font-mono text-xl font-bold text-ink">{sc.total}<span className="text-sm text-ink-3"> / 100</span></span> : <span className="font-bold text-ink-3">{L.none}</span>}
                <a href={withBase(`/${lang}/trust/#score`)} className="ml-auto inline-flex min-h-8 items-center font-bold text-ink-2 underline decoration-line-2 underline-offset-4 hover:text-ink">{L.how}</a>
              </div>
              {sc && (
                <ul className="mt-2 flex flex-wrap gap-2">
                  {sc.parts.map((x) => <li key={x.k} className="rounded-lg border border-line px-2 py-1"><span className="text-ink-3">{L.part[x.k]}</span> <b className="font-mono">{Math.round(x.v * 100)}</b></li>)}
                  {sc.missing.map((k) => <li key={k} className="rounded-lg border border-dashed border-line px-2 py-1 text-ink-3">{L.part[k]}: ?</li>)}
                </ul>
              )}
              <p className="mt-2 text-ink-3">{sc ? L.note : L.noneWhy}</p>
            </section>
          );
        })()}


        {/* who can join: region-exclusive / restricted countries / new users only — visible, not folded (audit 07.12: it replaced
            the "Хто може" tile) */}
        {!isPool(p) && (
          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-white/[0.02] px-4 py-3 text-sm">
            <span className="text-sm font-bold text-ink-3">{R.geoTitle}:</span>
            {m.forNew && <span className="rounded-md bg-white/5 px-2 py-0.5 font-bold text-ink-2">{R.forNew}</span>}
            {/* (from the removed "Хто може" tile, audit 07.12) */}
            {m.audience && <span className="rounded-md bg-amber/10 px-2 py-0.5 font-bold text-amber">{m.community !== undefined ? ({ uk: `Лише для спільноти${m.community ? ` ${m.community}` : ""}: потрібен їхній реферальний код`, en: `Only for the ${m.community ? `${m.community} ` : ""}community: needs their referral code`, ru: `Только для сообщества${m.community ? ` ${m.community}` : ""}: нужен их реферальный код` } as const)[lang] : ({ uk: "Лише окремі користувачі", en: "Only some users", ru: "Только отдельные пользователи" } as const)[lang]}</span>}
            {kycNeeded && <span className="rounded-md bg-white/5 px-2 py-0.5 font-bold text-ink-2"><AutoTerms text="KYC" lang={lang} /></span>}
            {/* 16.12 (country eligibility): the reader's country → Available / Not available / Restricted / Unknown */}
            <CountryCheck geo={m.geo} lang={lang} venue={p.venue.id} />
            {m.geo?.text && <span className="block w-full text-sm text-ink-3">“{m.geo.text}”</span>}
          </div>
        )}


        {!isPool(p) && actions}

        {/* 24.12 (audit brief 2.4): the rules' key points changed since an earlier read — up front, not in the folded detail */}
        {chg && <CondChanged c={chg} lang={lang} labels={R.fact} nowFacts={det?.facts ?? []} day={new Date(chg.at).toLocaleDateString(lang === "en" ? "en-GB" : lang === "uk" ? "uk-UA" : "ru-RU", { day: "numeric", month: "long", timeZone: "UTC" })} />}


        {/* "how much would I get" — only when the amount you put in changes the result (audit 14.11: a calculator on fixed
            vouchers and points airdrops said "✓ threshold passed" for any number) */}
        {!isPool(p) && p.category !== "competition" && p.category !== "referral" && !/\b(giveaway|lucky draw|raffle|spin|mystery box|jackpot|competition|contest|leaderboard|tournament|creator)\b/i.test(p.titleOrig ?? p.title) && !m.noDeposit && !/\bpoints?\b|\bXP\b/i.test(p.titleOrig ?? p.title) && (m.aprPct !== undefined || (m.tiers?.length ?? 0) > 1 || (m.minEntry?.amount ?? 0) > 0) && (
          <div data-tour="promo-calc"><EarnCalc lang={lang} m={m} startsAt={p.startsAt} endsAt={p.endsAt} now={now} lock={lock} /></div>
        )}

        {/* everything below is detail: folded by default (audit 12.11); #rules opens it (Chrome expands <details> on a fragment) */}
        <details data-tour="promo-more" className="group mt-6 rounded-2xl border border-line bg-white/[0.015]">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-5 py-3 text-sm font-bold text-ink-2 hover:text-ink [&::-webkit-details-marker]:hidden">
            <span className="flex items-center gap-2"><Icon name="scroll" className="size-5 text-ink-3" /> {UI_TX[lang].more}</span>
            <Icon name="chevronDown" className="size-4 transition-transform group-open:rotate-180" />
          </summary>
          <div className="px-1 pb-1 sm:px-2 sm:pb-2">
            <p className="px-4 pt-1 text-sm text-ink-2">{/* audit 23.11: "OKX: OKX: 0% комісії" */}{!p.title.toLowerCase().startsWith(p.venue.name.toLowerCase()) && <span className="text-ink-3">{p.venue.name}: </span>}{sentenceCase(p.title)}</p>
            {/* owner 18.12: moved here from the top — detail for those who want it */}
        {!isPool(p) && <WhyPromo p={p} lang={lang} now={now} lock={lock} kycNeeded={kycNeeded} />}

        {/* 17.12 (stage 2): the fields hand-checked against the official rules, each with its source, date and status */}
        <VerifiedFacts p={p} lang={lang} />
        {/* mix promos (audit 12.11): same exchange, same time, the same action counts in each */}
        {combos.length > 0 && (
          <section id="combo" data-tour="promo-combo" className="card mt-6 scroll-mt-24 p-5 hover:transform-none sm:p-6">
            <h2 className="flex items-center gap-2 text-xl font-bold tracking-tight"><Icon name="layers" className="size-5 text-ink-3" /> {C.title}</h2>
            <p className="mt-1.5 max-w-3xl text-sm text-ink-2">{C.sub(p.venue.name)}</p>
            <ul className="mt-4 divide-y divide-line">
              {combos.map(({ p: q, why }) => (
                <li key={q.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3">
                  <Link href={`/${lang}/p/${slugOf(q)}/`} className="min-w-0 basis-full font-bold hover:underline sm:flex-1 sm:basis-0">{/* audit 07.12: on a phone the title was squeezed to one letter per line */}{titleOf(q, lang) ?? q.title}</Link>
                  <span className="rounded-md border border-line px-2 py-0.5 text-sm font-bold text-ink-2">{C.why[why]}</span>
                  {q.meta?.perUser?.usd ? <span className="font-mono text-sm font-bold text-ink">{C.upTo} {compactUsd(q.meta.perUser.usd, lang)}</span> : null}
                  {q.endsAt ? <span className="font-mono text-sm text-ink-3">{duration(q.endsAt - now, t.time)}</span> : null}
                </li>
              ))}
            </ul>
            {comboSum > 0 && <p className="mt-3 text-sm font-bold">{C.sum(compactUsd(comboSum, lang), combos.length + 1)}</p>}
            <p className="mt-2 text-sm text-ink-3"><Icon name="alert" /> {C.note}</p>
          </section>
        )}
        {/* what the reward really is (cash / voucher / points) and how it is paid — read from the official rules */}
        {/* audit 2 (25.11): "type not stated — the exchange doesn't say if it is money" is noise for interest (APR / Earn)
            and referral rebates — they are paid in the coin; the block stays when the rules do say something */}
        {!isPool(p) && det && (m.payout?.form || !(p.category === "earn" || p.category === "referral" || m.value?.mech === "apr" || m.aprPct !== undefined)) && (() => {
          const po = m.payout;
          const chips = po ? timingChips(po, lang) : [];
          const PT = PAY_TX[lang];
          // when the reward should show up (promo end + review/payout days) — a calendar reminder to go and claim it
          const claimAt = po?.manual && p.endsAt ? p.endsAt + ((po.payDays ?? po.reviewDays ?? 1) * 86400_000) : undefined;
          const claimCal: CalEvent | undefined = claimAt && claimAt > fetchedAt ? {
            uid: `claim-${p.id.replace(/[^a-z0-9]/gi, "-")}`, title: Array.from(`${PT.calTitle}: ${p.title}`).slice(0, 180).join(""), at: claimAt,
            description: `${p.venue.name} · ${PT.calDesc(po?.claimDays)}`, url: `https://${SITE.domain}/${lang}/p/${slug}/`,
          } : undefined;
          return (
            <section id="payout" className="card mt-4 scroll-mt-20 p-6 hover:transform-none">
              <h2 className="text-xl font-bold tracking-tight"><Icon name="coins" className="size-5 text-ink-3" /> {PT.title}</h2>
              <div className="mt-3 flex flex-wrap gap-2 text-sm font-bold">
                {po?.form
                  ? <span className={`rounded-md px-2 py-1 ${FORM_CLS[po.form]}`}>{FORM_BADGE[lang][po.form]}</span>
                  : <span className="rounded-md bg-white/5 px-2 py-1 text-ink-2">{PT.unknown}</span>}
                {chips.map((c) => <span key={c} className="rounded-md bg-white/5 px-2 py-1 text-ink-2">{c}</span>)}
              </div>
              <p className="mt-3 text-sm leading-relaxed text-ink-2">{FORM_TEXT[lang][po?.form ?? "unknown"]}</p>
              {po && po.quotes.length > 0 && (
                <div className="mt-4 rounded-xl border border-line bg-white/[0.02] p-4">
                  <div className="text-sm font-bold text-ink-3">{PT.quote}</div>
                  <ul className="mt-2 space-y-1.5 text-sm text-ink-2">
                    {po.quotes.map((q, i) => <li key={i} className="[overflow-wrap:anywhere]">“{noEmoji(q).trim()}”</li>)}
                  </ul>
                </div>
              )}
              {claimCal && (
                <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-bold">
                  <span className="font-bold text-ink-2"><Icon name="clock" /> {PT.remind}</span>
                  <a href={googleCalUrl(claimCal)} target="_blank" rel="noopener" className="inline-flex min-h-8 items-center gap-1 font-bold text-ink-2 hover:text-ink hover:underline"><Icon name="calendar" /> Google</a>
                  <a href={icsHref([claimCal])} download={`claim-${slug.split("-")[0]}.ics`} className="inline-flex min-h-8 items-center gap-1 font-bold text-ink-2 hover:text-ink hover:underline"><Icon name="calendar" /> {R.calIcs}</a>
                </div>
              )}
              <a href={withBase(`/${lang}/learn/rewards/`)} className="mt-4 block text-sm font-bold text-ink underline decoration-line-2 underline-offset-4 hover:decoration-ink">{PT.more}</a>
            </section>
          );
        })()}

        {/* plain-language explainer — written by AI strictly from the official rules (src/lib/faq.ts) */}
        {ex && (
          <section id="how" className="card mt-4 scroll-mt-20 p-6 hover:transform-none">
            <h2 className="text-xl font-bold tracking-tight"><Icon name="bulb" className="size-5 text-ink-3" /> {FQ.how}</h2>
            <p className="mt-1 text-sm text-ink-3">{FQ.note(p.venue.name)}</p>
            <p className="mt-4 text-base leading-relaxed text-ink [overflow-wrap:anywhere]">{ex.summary}</p>
            <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-3 [&>*]:min-w-0">
              {([["clock", FQ.when, ex.payout.when], ["gift", FQ.form, ex.payout.form], ["inbox", FQ.claim, ex.payout.how]] as const).map(([ic, k, v]) => (
                <div key={k} className="rounded-xl border border-line bg-white/[0.02] p-4">
                  <div className="flex items-center gap-1.5 text-sm font-bold text-ink-3"><Icon name={ic} /> {k}</div>
                  <p className="mt-2 text-sm leading-relaxed text-ink [overflow-wrap:anywhere]">{v}</p>
                </div>
              ))}
            </div>
            {(() => {
              // audit 26.11: the first three are already in the "Що варто знати" box under the steps — not twice on one page
              const top = ex.watch.map((x) => x.replace(/^\s*[-–•]\s*/, "")).filter((x, i, a) => a.indexOf(x) === i).slice(0, 3);
              const rest = ex.watch.filter((x) => !top.includes(x.replace(/^\s*[-–•]\s*/, "")));
              return rest.length > 0 && (
              <>
                <h3 className="mt-6 text-sm font-bold text-ink-3"><Icon name="alert" /> {FQ.watch}</h3>
                <ul className="mt-3 space-y-2 text-sm text-ink-2">
                  {rest.map((x, i) => <li key={i} className="flex gap-2"><span className="text-amber">•</span><span className="min-w-0 [overflow-wrap:anywhere]">{x}</span></li>)}
                </ul>
              </>
              );
            })()}
          </section>
        )}

        {/* key points pulled from the official rules */}
        {det && det.facts.length > 0 && (
          // audit 23.11 (texts): with the plain explainer above, these rule lines repeated the same steps a third time —
          // they stay one tap away instead of filling the page
          <details open={!ex} className="card group mt-4 p-6 hover:transform-none">
            <summary className="cursor-pointer list-none">
              <h2 className="inline text-xl font-bold tracking-tight"><Icon name="pin" className="size-5 text-ink-3" /> {R.keyTitle}</h2>
              {ex && <span className="ml-2 text-sm font-bold text-ink-3 group-open:hidden">{({ uk: "показати", en: "show", ru: "показать" } as const)[lang]} ▾</span>}
            </summary>
            <p className="mt-1 text-xs text-ink-3">{(det.translated ?? 0) > 0 && det.facts.some((f) => /[Ѐ-ӿ]/.test(f.text)) /* audit 04.12: English facts were labelled "машинний переклад" */ ? R.keySubTr : R.keySub}</p>
            <dl className="mt-4 divide-y divide-line">
              {factGroups(det.facts).map(([k, lines]) => (
                <div key={k} className="grid grid-cols-1 gap-1 py-3 text-sm sm:grid-cols-[11rem_1fr] sm:gap-4">
                  <dt className="flex items-start gap-1.5 font-bold text-ink-3"><Icon name={FACT_ICON[k]} className="mt-0.5 size-[1.1em]" />{R.fact[k]}</dt>
                  <dd className="min-w-0 text-ink [overflow-wrap:anywhere]">
                    {lines.length === 1 ? lines[0] : <ul className="space-y-1.5">{lines.map((x) => <li key={x} className="flex gap-2"><span className="text-ink-3">•</span><span>{x}</span></li>)}</ul>}
                  </dd>
                </div>
              ))}
            </dl>
          </details>
        )}


        <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] [&>*]:min-w-0">
          <section className="card p-6 hover:transform-none">
            <h2 className="text-base font-bold text-ink">{t.detail.facts}</h2>
            <dl className="mt-4 divide-y divide-line">
              {facts.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[minmax(0,8rem)_minmax(0,1fr)] gap-3 py-3 text-sm sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-4">
                  <dt className="font-bold text-ink-3">{k}</dt>
                  <dd className="min-w-0 font-bold text-ink [overflow-wrap:anywhere]">{v}</dd>
                </div>
              ))}
            </dl>
            {m.actions && (
              <div className="mt-4 rounded-xl bg-white/[0.03] p-4 text-sm"><span className="font-bold text-ink-3">{t.card.actions}: </span>{m.actions}</div>
            )}
            {m.requires?.length ? (
              <div className="mt-3 flex flex-wrap gap-2 text-sm font-bold text-ink-2">
                <span className="text-ink-3">{t.card.requires}:</span>
                {m.requires.map((r) => <span key={r} className="rounded-md bg-white/5 px-2 py-1">{t.req[r] ?? r}</span>)}
              </div>
            ) : null}
          </section>

          <aside className="flex flex-col gap-4">
            <div className={`card p-6 hover:transform-none ${isAggregator ? "ring-1 ring-amber/30" : ""}`}>
              <div className={`text-sm font-bold ${isAggregator ? "text-amber" : "text-ink-2"}`}>{isAggregator ? <><Icon name="alert" /> {t.detail.aggregator}</> : <><Icon name="check" /> {t.detail.official}</>}</div>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">{isPool(p) ? ({ uk: "Дані DefiLlama — відкрита статистика пулів, не оголошення протоколу. Ставку й умови звіряйте на сайті протоколу.", en: "DefiLlama data — open pool statistics, not the protocol’s announcement. Check the rate and terms on the protocol’s site.", ru: "Данные DefiLlama — открытая статистика пулов, не объявление протокола. Ставку и условия сверяйте на сайте протокола." } as const)[lang] : isAggregator ? t.detail.aggregatorNote : t.detail.officialNote}</p>
            </div>
          </aside>
        </div>

        {/* full conditions & rules */}
        {!isPool(p) && <section id="rules" className="card mt-4 scroll-mt-20 p-6 hover:transform-none">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="text-xl font-bold tracking-tight"><Icon name="scroll" className="size-5 text-ink-3" /> {R.title}</h2>
            <div className="flex flex-wrap gap-3 text-sm font-bold">
              {tr && <a href={tr} target="_blank" rel="noopener" className="text-ink underline decoration-line-2 underline-offset-4 hover:decoration-ink">{R.translate} ↗</a>}
              <a href={p.url} target="_blank" rel="noopener" className="text-ink-2 hover:text-ink">{R.original(p.venue.name)} ↗</a>
            </div>
          </div>
          {det && det.blocks.length > 0 ? (
            <>
              <p className="mt-1 text-xs text-ink-3">{(det.translated ?? 0) > 0.5 ? R.noteTr(p.venue.name) : R.note(p.venue.name)}{det.partial ? ` ${R.partial}` : ""}</p>
              <Rules blocks={det.blocks} more={R.more} lang={lang} />
            </>
          ) : (
            <p className="mt-3 text-sm leading-relaxed text-ink-2">{R.none(p.venue.name)}</p>
          )}
        </section>}

          </div>
        </details>

        {/* more questions — same AI explainer */}
        {faq.length > 0 && (
          <section id="faq" data-tour="promo-faq" className="card mt-4 scroll-mt-20 p-6 hover:transform-none">
            <h2 className="text-xl font-bold tracking-tight"><Icon name="help" className="size-5 text-ink-3" /> {FQ.title}</h2>
            <div className="mt-4 divide-y divide-line">
              {faq.map((x, i) => (
                <details key={i} className="group py-3">
                  <summary className="cursor-pointer list-none text-sm font-bold text-ink [overflow-wrap:anywhere] marker:hidden">
                    <span className="mr-2 inline-block text-ink-3 transition-transform group-open:rotate-90">›</span>{x.q}
                  </summary>
                  <p className="mt-2 pl-5 text-sm leading-relaxed text-ink-2 [overflow-wrap:anywhere]">{x.a}</p>
                </details>
              ))}
            </div>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson({
              "@context": "https://schema.org", "@type": "FAQPage",
              mainEntity: faq.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })),
            }).replace(/</g, "\\u003c") }} />
          </section>
        )}

        <div data-tour="promo-share" className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          <Share href={`https://${SITE.domain}/${lang}/p/${slug}/`} title={p.title} label={t.detail.share} copyLabel={t.detail.copy} copiedLabel={t.detail.copied} />
          {/* audit 23.11: with no channel set the link opened Telegram's front page */}
          {/* 16.12: report with a reason → a ready Telegram message to the owner (was a bare link to the chat) */}
          {HAS_TG && <ReportIssue lang={lang} contact={SITE.contact} title={p.title} href={`https://${SITE.domain}/${lang}/p/${slug}/`} />}
        </div>

        {related.length > 0 && (
          <section className="mt-14">
            <h2 className="text-2xl font-bold tracking-tight">{t.detail.related}</h2>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r, i) => <PromoCard key={r.id} p={r} t={t} lang={lang} now={now} index={i} />)}
            </div>
          </section>
        )}
      </main>
      <Footer t={t} fetchedAt={fetchedAt} lang={lang} />
      <SiteTour lang={lang} {...tourOf(PROMO_TOUR, lang)} noAsk />
    </>
  );
}
