import type { Dict } from "./i18n";

export function compactUsd(n: number, lang = "en"): string {
  // audit 05.12: 999 600 rounded to "$1000K" / "$1000 тис." — a value that rounds up to 1000 of a unit moves to the next unit
  const up = (v: number, d: number) => +v.toFixed(d) >= 1000;
  const s = n >= 1e9 || up(n / 1e6, 1) ? `$${+(n / 1e9).toFixed(1)}B` : n >= 1e6 || up(n / 1e3, 0) ? `$${+(n / 1e6).toFixed(1)}M` : n >= 1e4 ? `$${Math.round(n / 1e3)}K` : n >= 1e3 || Math.round(n) >= 1000 ? `$${+(n / 1e3).toFixed(2)}K` : `$${Math.round(n)}`;
  if (lang === "en") return s;
  // audit 23.11 (uk/ru editors): "$1,4 млн", "$60 тис." instead of the English K/M
  const W = lang === "ru" ? { K: " тыс.", M: " млн", B: " млрд" } : { K: " тис.", M: " млн", B: " млрд" };
  return s.replace(".", ",").replace(/([KMB])$/, (k) => W[k as "K" | "M" | "B"]);
}

/** "2д 4год" / "3год 12хв" / "18хв" */
export function duration(ms: number, t: Dict["time"]): string {
  const m = Math.max(0, Math.floor(ms / 60000));
  const d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mm = m % 60;
  // audit 16.12: "кінець через 75д 0год" — a zero hour is left out
  if (d > 0) return h > 0 ? `${d}${t.d} ${h}${t.h}` : `${d}${t.d}`;
  if (h > 0) return `${h}${t.h} ${mm}${t.m}`;
  return `${mm}${t.m}`;
}

export function ago(ms: number, t: Dict["time"]): string {
  if (ms < 60_000) return t.justNow;
  return `${duration(ms, t)} ${t.ago}`;
}

export function shortDate(ts: number, locale: string): string {
  return new Date(ts).toLocaleDateString(locale === "uk" ? "uk-UA" : locale === "ru" ? "ru-RU" : "en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
}

/** Word forms after a number: uk/ru [1, 2–4, 5+], en [1, many]. */
export const WORDS = {
  promo: { uk: ["акція", "акції", "акцій"], ru: ["акция", "акции", "акций"], en: ["promo", "promos", "promos"] },
  participant: { uk: ["учасник", "учасники", "учасників"], ru: ["участник", "участника", "участников"], en: ["participant", "participants", "participants"] },
  pool: { uk: ["пул", "пули", "пулів"], ru: ["пул", "пула", "пулов"], en: ["pool", "pools", "pools"] },
  protocol: { uk: ["протокол", "протоколи", "протоколів"], ru: ["протокол", "протокола", "протоколов"], en: ["protocol", "protocols", "protocols"] },
  chain: { uk: ["мережа", "мережі", "мереж"], ru: ["сеть", "сети", "сетей"], en: ["chain", "chains", "chains"] },
  venue: { uk: ["біржа", "біржі", "бірж"], ru: ["биржа", "биржи", "бирж"], en: ["exchange", "exchanges", "exchanges"] },
  product: { uk: ["продукт", "продукти", "продуктів"], ru: ["продукт", "продукта", "продуктов"], en: ["product", "products", "products"] },
} as const;
/** "2 акції", "5 акцій", "21 акція"; non-integers (3.5K) take the "many"/"few" form like Ukrainian grammar does. */
export function plural(n: number, lang: string, w: keyof typeof WORDS): string {
  const f = (WORDS[w] as Record<string, readonly string[]>)[lang] ?? WORDS[w].en;
  if (lang === "en") return n === 1 ? f[0] : f[1];
  if (!Number.isInteger(n)) return f[1];
  const a = Math.abs(n) % 100, b = a % 10;
  return a >= 11 && a <= 14 ? f[2] : b === 1 ? f[0] : b >= 2 && b <= 4 ? f[1] : f[2];
}
/** Language of a translated label ("акцій" → uk, "акций" → ru, else en) — for components that only receive labels. */
export const langOf = (label: string) => (/[іїєґ]/i.test(label) ? "uk" : /[ыэъё]|ий(\s|$)/i.test(label) ? "ru" : /[а-я]/i.test(label) ? "uk" : "en");

/** Intl locale for the site language (uk/ru: "50 000", en: "50,000"). */
export const nfLocale = (lang: string) => (lang === "en" ? "en-US" : lang === "ru" ? "ru-RU" : "uk-UA");
/** One number format for the whole site (audit 08.11): uk/ru — space between thousands ("50 000"), en — comma. */
export function num(n: number, lang: string, digits = 2): string {
  return new Intl.NumberFormat(lang === "en" ? "en-US" : lang === "ru" ? "ru-RU" : "uk-UA", { maximumFractionDigits: digits }).format(n);
}
/** APR for display: "45.2%", "1 250%"; a pool that has just opened shows Bitget-style 3 928 866% — capped at ">10 000%". */
export function aprText(x: number, lang: string, digits = 1): string {
  if (x >= 10_000) return `>${num(10_000, lang)}%`;
  return `${num(x >= 100 ? Math.round(x) : x, lang, x >= 100 ? 0 : digits)}%`;
}
/** Decimal comma for uk/ru in an already formatted string ("7.05%" → "7,05%"); audit 23.11: boards mixed "7.05%" with
 *  translated "4,25%". */
export const dec = (s: string, lang: string) => (lang === "en" ? s : s.replace(/(\d)\.(\d)/g, "$1,$2"));
// audit 27.11 (texts): DefiLlama pool notes stayed English on uk/ru — "For LP | Maturity 17DEC2026", "Expert Mode",
// "Concentrated - 0.1%"; the common ones are translated, the rest keep the decimal comma.
// audit 02.12 (texts): moved here from DexBoard — farming promo titles showed the raw note on uk/ru ("Ekubo: WBTC-strkbtc ·
// 0.01% fee | CL range 0.13%"), and /uk/dex/ kept "Mezzanine · Junior Hastra, 2-epoch withdrawal"
const MON3 = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const META_TX: Record<"uk" | "ru", Array<[RegExp, string]>> = {
  uk: [[/\bFor LP\b/gi, "для LP"], [/\bFor buying (PT)-\S+/gi, "купівля $1"], [/\bMaturity\b/gi, "погашення"], [/\bExpert Mode\b/gi, "експертний режим"], [/\bConcentrated\b/gi, "концентрована ліквідність"], [/\bStable\b/g, "стабільний"], [/\bVolatile\b/g, "волатильний"],
    [/\bCL range\b/gi, "діапазон CL"], [/(\d%) fee\b/gi, "$1 комісія"], [/\bfee (\d)/gi, "комісія $1"], [/\b(\d+)-epoch withdrawal\b/gi, "виведення: $1 еп."], [/\bJunior\b/g, "молодший транш"], [/\bSenior\b/g, "старший транш"], [/\bMezzanine\b/g, "мезонін"],
    // audit 06.12 (texts): /uk/p/…-sky-… <title> "SKY Staking Engine (USDS rewards)" (the product name stays)
    [/\(([A-Z0-9]{2,10}) rewards\)/g, "(нагороди в $1)"],
    // audit 17.12 (texts): similar-pools cards on /uk/p/ read "USDC-USDT · CL1 · dynamic fee"
    [/\bdynamic fee\b/gi, "динамічна комісія"]],
  ru: [[/\bFor LP\b/gi, "для LP"], [/\bFor buying (PT)-\S+/gi, "покупка $1"], [/\bMaturity\b/gi, "погашение"], [/\bExpert Mode\b/gi, "экспертный режим"], [/\bConcentrated\b/gi, "концентрированная ликвидность"], [/\bStable\b/g, "стабильный"], [/\bVolatile\b/g, "волатильный"],
    [/\bCL range\b/gi, "диапазон CL"], [/(\d%) fee\b/gi, "$1 комиссия"], [/\bfee (\d)/gi, "комиссия $1"], [/\b(\d+)-epoch withdrawal\b/gi, "вывод: $1 эп."], [/\bJunior\b/g, "младший транш"], [/\bSenior\b/g, "старший транш"], [/\bMezzanine\b/g, "мезонин"],
    [/\(([A-Z0-9]{2,10}) rewards\)/g, "(награды в $1)"], [/\bdynamic fee\b/gi, "динамическая комиссия"]],
};
export function poolMetaText(m: string, lang: string): string {
  let s = m.replace(/\s*\|\s*/g, " · ").replace(/\s+-\s+/g, " · ");
  if (lang !== "uk" && lang !== "ru") return s;
  for (const [re, to] of META_TX[lang]) s = s.replace(re, to);
  // audit 04.12 (texts): the decimal comma ran after the date was built — /uk/dex/ showed "погашення 17,12,2026"
  s = dec(s, lang);
  return s.replace(/\b(\d{1,2})(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)(20\d\d)\b/g, (_, d: string, mo: string, y: string) => d.padStart(2, "0") + "." + String(MON3.indexOf(mo) + 1).padStart(2, "0") + "." + y);
}
// audit 27.11 (texts): AI texts kept source dates — "з 2026-11-25 00:00", "Nov 13, 18:00 – Nov 30" — next to "24 листопада"
const MON_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MON_GEN: Record<string, string[]> = {
  uk: ["січня", "лютого", "березня", "квітня", "травня", "червня", "липня", "серпня", "вересня", "жовтня", "листопада", "грудня"],
  ru: ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"],
};
function isoDates(s: string, lang: string): string {
  const G = MON_GEN[lang];
  if (!G) return s;
  return s
    // audit 18.12 (texts): Biconomy STRN "З 2026/12/19 00:00 UTC до 2026/12/25 23:59 UTC" — the slash ISO order too
    .replace(/\b(20\d\d)([-/])(0[1-9]|1[0-2])\2([0-2]\d|3[01])(?:[ T](\d\d:\d\d)(?::\d\d)?)?\b/g, (_, y: string, _s: string, m: string, d: string, t?: string) => `${d}.${m}.${y}${t ? ` ${t}` : ""}`)
    // audit 18.12 (texts): /ru/p/…bitget…cash-plu/ "16 декабря 2026, 12:00 AM – 29 декабря 2026, 11:59 PM (UTC+8)" —
    // 12-hour times become 24-hour ones (00:00 … 23:59) like the uk twin
    .replace(/\b(1[0-2]|0?[1-9]):([0-5]\d)\s?(AM|PM|a\.m\.|p\.m\.)(?![A-Za-z])/gi, (_, h: string, mi: string, ap: string) => {
      const pm = /^p/i.test(ap);
      const H = (+h % 12) + (pm ? 12 : 0);
      return `${String(H).padStart(2, "0")}:${mi}`;
    })
    // audit 11.12 (pm): Biconomy table cells kept "12/12/2026 00:00" on uk/ru pages — a slash date whose order is certain
    // (day > 12, or day = month) becomes 12.12.2026; an ambiguous 05/06/2026 keeps the source text
    .replace(/\b(\d{1,2})\/(\d{1,2})\/(20\d\d)\b/g, (m: string, a: string, b: string, y: string) => {
      const [d, mo] = +a > 12 || a === b ? [a, b] : +b > 12 ? [b, a] : ["", ""];
      return d && +mo >= 1 && +mo <= 12 && +d <= 31 ? `${d.padStart(2, "0")}.${mo.padStart(2, "0")}.${y}` : m;
    })
    .replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.? ([1-9]|[12]\d|3[01])\b(?:,? (20\d\d))?/g, (_, mo: string, d: string, y?: string) => `${d} ${G[MON_EN.indexOf(mo)]}${y ? ` ${y}` : ""}`);
}
/** AI texts in uk/ru: "$2,500" -> "$2 500", "1.5%" -> "1,5%" (dates like 16.11.2026 stay). */
export const localNums = (s: string, lang: string) => (lang === "en" ? s : isoDates(s, lang)
  .replace(/\b([1-9]\d{0,2})((?:,\d{3})+)(?!\d|,\d|\s?%)/g, (_, a: string, b: string) => a + b.replace(/,/g, "\u00a0"))
  // audit 28.11 (texts): translated titles kept "Розділіть $10M" — dollar K/M/B become тис./млн/млрд like fmtLabel
  .replace(/\$(\d+(?:\.\d+)?)([KMB])(?![A-Za-z\d])/g, (_, n: string, u: string) => `$${n} ${KMB[lang]?.[u] ?? u}`)
  // audit 06.12 (texts): bare amounts stayed English in HTX SmartEarn steps — "Net 10K + Daily 200K", "Daily 1M"
  .replace(/(?<![\w$.,])(\d+(?:\.\d+)?)([KM])(?![A-Za-z\d])/g, (_, n: string, u: string) => `${n}\u00a0${KMB[lang]?.[u] ?? u}`)
  // audit 2: a day.month date (19.11, 05.12) not followed by a unit stays a date ("коригування 19,11 і 29.11")
  .replace(/(?<![.\d])(\d+)\.(\d+)(?![.\d])/g, (m: string, a: string, b: string, i: number, all: string) =>
    +a >= 1 && +a <= 31 && /^(0[1-9]|1[0-2])$/.test(b) && !/^\s?(%|[A-Z$€]|x\b|тис|млн)/.test(all.slice(i + m.length)) ? m : `${a},${b}`));
/**
 * audit 28.11 (sections): amount inputs dropped the comma — the uk hint says "0,05 BTC", the field read "005" = 5 BTC (100×).
 * A typed amount in any format: "0,05" / "0.05" → 0.05, "1 000,5" → 1000.5, "1,000" / "1,000.5" (en grouping) → 1000 / 1000.5.
 */
export const AMOUNT_CHARS = /[^\d.,\s]/g;
export function parseAmount(s: string): number {
  let x = s.replace(/[^\d.,]/g, "");
  // audit 11.12 (sections): /uk/calc/ read a volume of "1.000.000" as 1 000 (fee $0,2 instead of $200) — dot grouping
  // ("1.000.000", "1.000,5") is common in uk/ru; whichever of "." / "," comes last is the decimal mark
  if (x.includes(".") && x.includes(",")) x = x.lastIndexOf(",") > x.lastIndexOf(".") ? x.replace(/\./g, "").replace(",", ".") : x.replace(/,/g, "");   // "1.000,5" / en "1,000.5"
  else if (/^[1-9]\d{0,2}(\.\d{3}){2,}$/.test(x)) x = x.replace(/\./g, "");  // "1.000.000"
  else if (/^[1-9]\d{0,2}(,\d{3})+$/.test(x)) x = x.replace(/,/g, "");       // en "1,000", "25,000"
  else x = x.replace(/,/g, ".");                                              // uk/ru decimal comma
  const n = Number(x.replace(/\.(?=.*\.)/g, ""));                             // a stray second dot is dropped
  return Number.isFinite(n) ? n : 0;
}
/**
 * audit 11.12 (texts): en pages said "checked 08.11.2026", "Binance · 02.12.2026" — a US reader takes 08.11 for Aug 11.
 * "DD.MM.YYYY" inside a text becomes "8 Nov 2026" in en; uk/ru keep it.
 */
export function dmyText(s: string, lang: string): string {
  if (lang !== "en") return s;
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return s.replace(/\b(\d{2})\.(\d{2})\.(20\d\d)\b/g, (m, d: string, mo: string, y: string) => (+mo >= 1 && +mo <= 12 ? `${+d} ${MON[+mo - 1]} ${y}` : m));
}
/** Money: "$50 000" for dollars, "50 000 USDT" for coins. */
export function money(n: number, unit: string, lang: string): string {
  return unit === "USD" ? `$${num(n, lang)}` : `${num(n, lang)} ${unit}`;
}

/** Exchange headlines without emoji (audit 12.11): lists show the text, the icons come from our own set. */
// audit 10.12: keycap numbers "1️⃣" left "1 ⃣" — the whole keycap goes
export const noEmoji = (s: string) => s.replace(/[0-9#*]️?⃣/gu, "").replace(/⃣/gu, "").replace(/[\u{1F000}-\u{1FAFF}☀-➿⭐️‍]/gu, "").replace(/\s{2,}/g, " ").trim();

/** "ВАША ХВИЛЯ АІРДРОПІВ ПОЧИНАЄТЬСЯ ЗАРАЗ!" → "Ваша хвиля аірдропів починається зараз!" (any script); short Latin
 *  all-caps words stay as they are, they are tickers (USDT, BTC, KCS). Normal headlines are returned unchanged. */
export function sentenceCase(s: string): string {
  // a shouting part next to a calm one ("ЗНАЙДИ KCEX І ВИГРАЙ! — Час трохи пограти") is calmed on its own
  const parts = s.split(/(\s[—|]\s)/);
  if (parts.length > 1) return parts.map((x, i) => (i % 2 ? x : sentenceCase1(x, 8))).join("");
  return sentenceCase1(s, 12);
}
function sentenceCase1(s: string, min: number): string {
  const letters = s.match(/\p{L}/gu) ?? [];
  if (letters.length < min) return s;
  const upper = letters.filter((c) => c !== c.toLowerCase() && c === c.toUpperCase()).length;
  if (upper / letters.length < 0.7) return s;
  // audit 17.12 (texts): a mixed-case brand inside a shouted line (LBank, KuCoin) keeps its spelling
  const low = s.replace(/\p{L}+/gu, (w) => (/^[A-Z0-9]{2,5}$/.test(w) || /[a-z][A-Z]|^[A-Z]{2,}[a-z]/.test(w) ? w : w.toLowerCase()));
  // audit 23.11: "ПРИЗОВИЙ ФОНД 500 000 USDT. ТРЕЙДЕРИ, ВАШ ХІД." — a new sentence starts with a capital too
  return low.replace(/\p{L}/u, (c) => c.toUpperCase()).replace(/([.!?]\s+)(\p{Ll})/gu, (_, a: string, c: string) => a + c.toUpperCase());
}

/** A source label in the reader's number format: "5,000 USDT" → "5 000 USDT" on uk/ru (audit 14.11: mixed formats). */
// audit 27.11 (texts): pools read "40K USDT", "6.25M USD1" next to "$215 тис." — K/M/B become тис./млн/млрд too
const KMB: Record<string, Record<string, string>> = { uk: { K: "тис.", M: "млн", B: "млрд" }, ru: { K: "тыс.", M: "млн", B: "млрд" } };
export const fmtLabel = (s: string, lang: string) => (lang === "en" ? s : s
  .replace(/\d{1,3}(?:,\d{3})+(?:\.\d+)?/g, (m) => Number(m.replace(/,/g, "")).toLocaleString(nfLocale(lang)))
  .replace(/(?<![\w.,])(\d+(?:\.\d+)?)\s?([KMB])(?![A-Za-z\d])/g, (_, n: string, u: string) => `${n.replace(".", ",")} ${KMB[lang]?.[u] ?? u}`));

/**
 * audit 28.11 (texts): pages kept their own K/M helpers — /uk/lp/ "Фонд 30K USDT", "1,8K", sales "$21.5 M" — one compact
 * coin-amount format for the whole site: "30K" en, "30 тис." uk, "1,8 тис." / "2,5 млн" uk/ru. fmtLabel also takes "21.5 M".
 */
export function compactNum(n: number, lang: string): string {
  const up = (v: number, d: number) => +v.toFixed(d) >= 1000;   // audit 05.12: 999 960 → "1000K"
  const s = n >= 1e9 || up(n / 1e6, 2) ? `${+(n / 1e9).toFixed(2)}B` : n >= 1e6 || up(n / 1e3, 1) ? `${+(n / 1e6).toFixed(2)}M` : n >= 1e3 || up(n, 2) ? `${+(n / 1e3).toFixed(1)}K` : `${+n.toFixed(2)}`;
  return dec(fmtLabel(s, lang), lang);
}

/**
 * audit 23.11 (round 5): machine-translation slips that came back in new translations / AI texts — fixed at render time so
 * every new text gets them too. Cashtags ($BTC), hashtags and @handles lose their sigils ("$BTC" next to "$1 000" read as money).
 */
const WORDING: Record<string, Array<[RegExp, string]>> = {
  uk: [
    [/(^|[^а-яіїєґ'])Підпишіть(?=[^а-яіїєґ'])/g, "$1Внесіть"], [/(^|[^а-яіїєґ'])підпишіть(?=[^а-яіїєґ'])/g, "$1внесіть"],
    // audit 2: "допущених" read like bureaucratese
    [/відповідних (нових )?користувачів/g, "$1користувачів, які відповідають умовам"], [/відповідні (нові )?користувачі/g, "$1користувачі, які відповідають умовам"],
    [/Відповідні (нові )?користувачі/g, "Користувачі, які відповідають умовам"], [/допущених (нових )?користувачів/g, "$1користувачів, які відповідають умовам"], // audit 28.11 [/вносячи відповідну криптовалюту/g, "вносячи підтримувану криптовалюту"],
    [/відповідних активів/g, "зарахованих активів"], [/(^|\s)Season (\d+)/g, "$1Сезон $2"], [/передплат(и|у|а)(?= Kraken)/g, "підписк$1"],
    // audit 04.12 (texts): "отримайте частку з призовий фонд 50 000 CLAUDIA" — a noun after the swap needs the genitive
    [/(розділіть|щоб розділити) призовий фонд/g, "отримайте частку призового фонду"], [/(розділіть|щоб розділити) загальний призовий фонд/g, "отримайте частку загального призового фонду"],
    [/(^|[^а-яіїєґ'])Розділіть призовий фонд/g, "$1Отримайте частку призового фонду"],
    [/(розділіть|щоб розділити) /g, "отримайте частку з "],
    // audit 28.11 (texts): a title starts with a capital — "Розділіть $10M — виграйте…" was missed
    [/(^|[^а-яіїєґ'])Розділіть /g, "$1Отримайте частку з "],
    // final audit 24.11: "Subscribe to Simple Earn" is a deposit, not a newsletter — only before product words (channels keep "підпишіться")
    [/(^|[^а-яіїєґ'])Підпишіться на (?=(гнучк|строков|фіксован|продукт))/g, "$1Вкладіть кошти в "],
    [/(^|[^а-яіїєґ'])підпишіться на (?=(гнучк|строков|фіксован|продукт))/g, "$1вкладіть кошти в "],
    // audit 03.12 (texts): "ф'ючерсну airdrop-позицію на 100 USDT" — an English half inside a Ukrainian compound word
    [/(^|[^A-Za-z])[Aa]irdrop-(?=[а-яіїєґ])/g, "$1аірдроп-"],
    // audit 10.12 (texts): "ф'ючерсний airdrop на 100 USDT", "• Airdrop для нових користувачів" — a bare English word in a
    // Ukrainian sentence; names ("BTC Airdrop", «Airdrop+») stay
    [/([а-яіїєґ'ʼ] )airdrop(?![A-Za-z+\-])/g, "$1аірдроп"], [/(^|[^A-Za-z0-9+] ?)airdrop(?= [а-яіїєґ])/gm, "$1аірдроп"],
    [/(^|[•.!?:]\s*)Airdrop(?= [а-яіїєґ])/gm, "$1Аірдроп"],
    // audit 10.12 (texts): "Ваша щоденна торгівля у Futures може…" — names ("Futures Arena") stay
    [/(торгівл[яіюе]|торгівлею) (у|в|на) Futures\b(?! ?[A-Z+])/g, "$1 ф'ючерсами"], [/ (у|в) Futures\b(?! ?[A-Z+])/g, " на ф'ючерсах"],
    // audit 18.12 (texts): Bitget Cash Plus "цілей за обсягом торгівлі futures" (5× on the page), Biconomy "протягом
    // 7 business days" — a lowercase English word inside a Ukrainian sentence (product names are capitalised and stay)
    [/(обсяг[уомиі]*|торгівл[яіюеі]|торгівлею) (торгівлі )?futures\b/g, "$1 $2ф'ючерсами"], [/ business days?\b/g, " робочих днів"],
  ],
  ru: [
    [/(^|[^а-яё])Подпишите(?=[^а-яё])/g, "$1Внесите"], [/(^|[^а-яё])подпишите(?=[^а-яё])/g, "$1внесите"],
    [/соответствующих (новых )?пользователей/g, "допущенных $1пользователей"], [/соответствующие (новые )?пользователи/g, "допущенные $1пользователи"],
    [/(^|\s)Season (\d+)/g, "$1Сезон $2"],
    [/(^|[^а-яё])Подпишитесь на (?=(гибк|срочн|фиксирован|продукт))/g, "$1Вложите средства в "],
    [/(^|[^а-яё])подпишитесь на (?=(гибк|срочн|фиксирован|продукт))/g, "$1вложите средства в "],
    [/(^|[^A-Za-z])[Aa]irdrop-(?=[а-яё])/g, "$1аирдроп-"],   // audit 03.12 (texts): "airdrop-позицию"
    // audit 10.12 (texts): "фьючерсный airdrop на 100 USDT", "получить airdrop на фьючерсы" — names ("BTC Airdrop", «Airdrop+») stay
    [/([а-яё] )airdrop(?![A-Za-z+\-])/g, "$1аирдроп"], [/(^|[^A-Za-z0-9+] ?)airdrop(?= [а-яё])/gm, "$1аирдроп"],
    [/(^|[•.!?:]\s*)Airdrop(?= [а-яё])/gm, "$1Аирдроп"],
    // audit 10.12 (texts): "first come, first served" came out as slang "кто первый — того и тапки"
    [/того и тапки/g, "тот и получит"],
    // audit 18.12 (texts): "в течение 7 business days"; MEXC "Daily Renewal Initiative" came out as "Ежегодная инициатива"
    [/ business days?\b/g, " рабочих дней"], [/(^|[^а-яё])Ежегодная инициатива MEXC/g, "$1Ежедневная инициатива MEXC"],
    [/(объ[её]м[аоу]?м?|торговл[яиеюй]|торговлей) (торговли )?futures\b/g, "$1 $2фьючерсами"],
  ],
};
export function fixWording(s: string, lang: string): string {
  if (lang === "en") return s;
  let x = s.replace(/(^|[\s(«"])\$([A-Z][A-Z0-9]{1,9})\b/g, "$1$2").replace(/(^|\s)#([A-Za-z][\w]{2,30})\b/g, "$1$2").replace(/(^|\s)@([A-Za-z][\w]{2,30})\b/g, "$1$2");
  for (const [re, to] of WORDING[lang] ?? []) x = x.replace(re, to);
  return quoteUi(x);
}
/**
 * audit 26.11: uk/ru texts named the exchange's English buttons bare ("натисніть Join Now", "[Join Now]", "участь у PROOF
 * Lucky Draw") — a beginner reads that as an untranslated leftover. The button keeps its English name (that is what the
 * app shows) but goes in «» like the hand translations do; an event name takes the capitalised words before it along.
 * Text already inside «…» is left alone.
 */
// weekly audit 26.11 (2): "Deposit Now", "Campaign Link" left bare too
const UI_NAME = /\[?\b((?:Join|Register|Sign up|Claim|Subscribe|Learn more|Participate|Deposit|Trade|Buy|Stake|Enroll|Apply|Campaign Link)(?: [Nn]ow)?|(?:[A-Z][\w-]*\s){0,3}Lucky Draw(?: #\d+)?)\b\]?/g;
function quoteUi(s: string): string {
  if (!/Join|Register|Sign up|Claim|Subscribe|Learn more|Participate|Deposit|Trade|Buy|Stake|Enroll|Apply|Campaign Link|Lucky Draw/.test(s)) return s;
  return s.replace(/«[^«»]*»|[^«]+/g, (seg) => seg.startsWith("«") ? seg : seg.replace(UI_NAME, (m, name: string) =>
    // a lone verb ("Claim", "Subscribe") is only a button when bracketed or followed by "Now"; "Lucky Draw" always is a name
    /Lucky Draw|\s[Nn]ow$/.test(name) || m.startsWith("[") || /^(Learn more|Sign up|Campaign Link)$/.test(name) ? `«${name}»` : m));
}
