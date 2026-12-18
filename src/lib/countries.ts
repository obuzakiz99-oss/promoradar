/**
 * Country eligibility (16.12, ChatGPT brief "Country Availability"): ISO 3166-1 alpha-2 codes for every country the rules
 * name, and one status per (promo, country):
 *   yes      — the rules list the eligible countries and this one is on it, or list the restricted ones and it is not
 *   no       — the rules name this country (or its region) as excluded, or the promo is for other countries only
 *   check    — the rules say there are country limits but the list is incomplete ("…and other restricted regions")
 *   unknown  — the rules say nothing about countries; never assumed available
 */
import type { Promo } from "./types";

export type CC = string;   // ISO 3166-1 alpha-2, upper case
export type Avail = "yes" | "no" | "check" | "unknown";

export const CODES: CC[] = ("AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ "
  + "CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG "
  + "GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ "
  + "LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR "
  + "NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ "
  + "TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW").split(" ");

export const EU27: CC[] = "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE".split(" ");
export const EEA: CC[] = [...EU27, "IS", "LI", "NO"];

/** Countries readers pick most — shown first in the selector. */
export const POPULAR: CC[] = ["UA", "PL", "DE", "NL", "GB", "US", "FR", "ES", "IT", "TR", "KZ", "IN", "NG", "VN", "BR", "PH", "ID", "AE"];

const AFRICA = "DZ AO BJ BW BF BI CV CM CF TD KM CG CD CI DJ EG GQ ER SZ ET GA GM GH GN GW KE LS LR LY MG MW ML MR MU MA MZ NA NE NG RW ST SN SC SL SO ZA SS SD TZ TG TN UG ZM ZW".split(" ");
const MENA = "AE SA QA KW BH OM JO LB IQ SY YE PS IL IR EG LY TN DZ MA SD".split(" ");
const SEA = "BN KH ID LA MY MM PH SG TH TL VN".split(" ");
const SOUTH_ASIA = "IN PK BD LK NP BT MV AF".split(" ");
const LATAM = "AR BO BR CL CO CR CU DO EC SV GT HN MX NI PA PY PE PR UY VE".split(" ");
const CIS = "AM AZ BY KZ KG MD RU TJ TM UZ UA".split(" ");
const CEE = "AL BA BG HR CZ EE HU LV LT ME MK PL RO RS SK SI UA MD".split(" ");
const EUROPE = [...EEA, "GB", "CH", "UA", "MD", "BY", "RU", "RS", "ME", "MK", "AL", "BA", "AD", "MC", "SM", "VA", "GI", "IM", "JE", "GG", "FO", "TR"];

/** Region names from titles / URLs ("MENA Exclusive", "/en-au/") → the countries they cover. "region" (unnamed) stays open. */
const REGION_CODES: Record<string, CC[]> = {
  mena: MENA, "middle east": [...MENA, "TR"], sea: SEA, "southeast asia": SEA, "south asia": SOUTH_ASIA, latam: LATAM, africa: AFRICA,
  apac: [...SEA, ...SOUTH_ASIA, "CN", "HK", "MO", "TW", "JP", "KR", "MN", "AU", "NZ", "PG", "FJ"],
  cis: CIS, cee: CEE, "cis & cee": [...new Set([...CIS, ...CEE])], europe: EUROPE, eea: EEA, eu: EU27, au: ["AU"], australia: ["AU"],
  türkiye: ["TR"], turkey: ["TR"], india: ["IN"], indonesia: ["ID"], vietnam: ["VN"], philippines: ["PH"], nigeria: ["NG"], kenya: ["KE"],
  brazil: ["BR"], pakistan: ["PK"], bangladesh: ["BD"], korea: ["KR"], japan: ["JP"], thailand: ["TH"], argentina: ["AR"], mexico: ["MX"],
  ukraine: ["UA"], kazakhstan: ["KZ"], uzbekistan: ["UZ"], russia: ["RU"],
};
export const regionCodes = (r: string): CC[] | undefined => REGION_CODES[r.trim().toLowerCase().replace(/\s+and\s+/, " & ")];

/**
 * Countries an exchange does not serve at all, from its own terms (read 16.12.2026). Partial regions (Crimea, Ontario,
 * "certain US jurisdictions") are not listed — they don't exclude the whole country. All these lists say they can change
 * or are not exhaustive, so a country that is NOT on them is never shown as available because of them.
 * Binance, Bybit, HTX: the official list could not be read — nothing assumed.
 */
export const VENUE_RESTRICTED: Record<string, { codes: CC[]; src: string }> = {
  mexc: { src: "https://www.mexc.com/terms", codes: "KP CU SD IR CN SG MY US GB HK KZ RU BY CA FR NL GP GF MQ YT RE MF BL".split(" ") },
  kucoin: { src: "https://www.kucoin.com/legal/terms-of-use", codes: "US PR GU MP AS SG CN HK MY KZ UZ RU BY FR NL".split(" ") },
  bitget: { src: "https://www.bitget.com/support/articles/360014944032", codes: "AT BY CA CU FR DE HK IR JP KZ MY KP RU SG SD US PR GU VI AS MP UM IQ LY YE AF CF CD GW HT LB SO SS TH AE".split(" ") },
  okx: { src: "https://www.okx.com/help/risk-compliance-disclosure", codes: "AF CA CU HK IR IN JP MY NP KP SY UZ".split(" ") },
  // 19.12: read on the exchanges' own pages (Bybit updated 16.10.2026; BingX Disclaimer, update 11.12.2023) — both exclude
  // only Crimea and the occupied parts of Donetsk, Luhansk (Bybit also Kherson, Zaporizhzhia), not Ukraine; Bybit's
  // "Dubai" applies only to its UAE operator and is left out
  bybit: { src: "https://www.bybit.com/en/help-center/article/Service-Restricted-Countries", codes: "US CN HK SG CA KP CU IR UZ SD SY".split(" ") },
  bingx: { src: "https://bingx.com/en/support/articles/360034028153", codes: "AF BI KH CA CF CN CU CD HK IR LA MO MM NL KP PA SG SO GB US".split(" ") },
  gate: { src: "https://www.gate.com/legal/user-agreement", codes: "US CN SG CA FR DE HK MY MT CU IR KP SD ES NL GB MM VE UZ AT IN ID JP AR KH AE TH KR PH PK VN RU BY".split(" ") },
};

type GeoLike = NonNullable<NonNullable<Promo["meta"]>["geo"]>;

/** venue: the exchange id — its own terms can rule a country out even when the promo rules say nothing. */
export function availability(g: GeoLike | undefined, cc: CC, venue?: string): Avail {
  if (venue && VENUE_RESTRICTED[venue]?.codes.includes(cc)) return "no";
  if (!g) return "unknown";
  if (g.ex?.includes(cc) || (g.noUA && cc === "UA") || (g.noEU && EEA.includes(cc))) return "no";
  const open = g.other || g.vague ? "check" : "yes";
  if (g.inc?.length) return g.inc.includes(cc) ? open : "no";
  if (g.only) { const rc = regionCodes(g.only); if (!rc) return "check"; return rc.includes(cc) ? open : "no"; }
  if (g.other || g.vague) return "check";
  if (g.checked || g.ex?.length) return "yes";
  return "unknown";
}

/** Localised country name ("NL" → "Нідерланди"); falls back to the code. */
const DN = new Map<string, Intl.DisplayNames>();
export function countryName(cc: CC, lang: string): string {
  try {
    let d = DN.get(lang);
    if (!d) { d = new Intl.DisplayNames([lang], { type: "region" }); DN.set(lang, d); }
    return d.of(cc) ?? cc;
  } catch { return cc; }
}

/* ---------------------------------------------------------------- name → code (used at build time on the rules text) */
const ALIAS: Record<string, CC | CC[]> = {
  "United States of America": "US", "United States": "US", USA: "US", "U.S.A.": "US", "U.S.": "US", US: "US",
  "United Kingdom": "GB", UK: "GB", "U.K.": "GB", "Great Britain": "GB", Britain: "GB", England: "GB", Scotland: "GB", Wales: "GB", "Northern Ireland": "GB",
  "United Arab Emirates": "AE", UAE: "AE", "Mainland China": "CN", "People's Republic of China": "CN", PRC: "CN", "Hong Kong": "HK", "Hong Kong SAR": "HK", Macau: "MO", Macao: "MO",
  "Russian Federation": "RU", Turkey: "TR", "Türkiye": "TR", Turkiye: "TR", "Viet Nam": "VN", "Czech Republic": "CZ", Czechia: "CZ", Holland: "NL", "The Netherlands": "NL",
  "South Korea": "KR", "Republic of Korea": "KR", "North Korea": "KP", DPRK: "KP", "Democratic People's Republic of Korea": "KP",
  "Iran": "IR", "Islamic Republic of Iran": "IR", "Syrian Arab Republic": "SY", Syria: "SY", Burma: "MM", Myanmar: "MM", Laos: "LA",
  "Ivory Coast": "CI", "Cote d'Ivoire": "CI", "Côte d'Ivoire": "CI", "Côte d’Ivoire": "CI", "Democratic Republic of the Congo": "CD", "Democratic Republic of Congo": "CD", DRC: "CD",
  "Republic of the Congo": "CG", "Bosnia and Herzegovina": "BA", Bosnia: "BA", "North Macedonia": "MK", Macedonia: "MK", Swaziland: "SZ", Eswatini: "SZ",
  "Cape Verde": "CV", "Cabo Verde": "CV", "East Timor": "TL", "Timor-Leste": "TL", "Vatican City": "VA", Vatican: "VA", Curacao: "CW", "Curaçao": "CW",
  Palestine: "PS", "Palestinian Territories": "PS", "Moldova": "MD", "Republic of Moldova": "MD", Taiwan: "TW", Kyrgyzstan: "KG", "Kyrgyz Republic": "KG",
  "Saint Kitts and Nevis": "KN", "Saint Lucia": "LC", "Saint Vincent and the Grenadines": "VC", "Trinidad and Tobago": "TT", "Antigua and Barbuda": "AG",
  "Sao Tome and Principe": "ST", "São Tomé and Príncipe": "ST", "British Virgin Islands": "VG", "U.S. Virgin Islands": "VI", "US Virgin Islands": "VI",
  "Gambia": "GM", "The Gambia": "GM", "Bahamas": "BS", "The Bahamas": "BS",
  EEA: EEA, "European Economic Area": EEA, "European Union": EU27, EU: EU27, "EU member states": EU27,
};
const ABBR = new Set(["US", "USA", "U.S.", "U.S.A.", "UK", "U.K.", "UAE", "PRC", "DPRK", "DRC", "EEA", "EU"]);
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
let NAMES: { re: RegExp; abbr: RegExp; map: Map<string, CC[]> } | null = null;
function names() {
  if (NAMES) return NAMES;
  const map = new Map<string, CC[]>();
  const en = new Intl.DisplayNames(["en"], { type: "region" });
  for (const c of CODES) {
    const n = en.of(c);
    if (!n || n === c) continue;
    for (const v of [n, n.replace(/ & /g, " and "), n.replace(/^St\. /, "Saint ").replace(/ & /g, " and ")]) {
      if (/ - |SAR China|\(/.test(v)) continue;   // "Congo - Kinshasa", "Hong Kong SAR China", "Myanmar (Burma)": aliases cover them
      map.set(v.toLowerCase(), [c]);
    }
  }
  map.delete("georgia");   // US state on many lists; the country is named "Georgia" too rarely to risk it
  map.set("georgia (country)", ["GE"]);
  map.delete("congo");     // ambiguous (CD / CG)
  map.delete("korea");
  const abbr: string[] = [];
  for (const [k, v] of Object.entries(ALIAS)) {
    const codes = Array.isArray(v) ? v : [v];
    if (ABBR.has(k)) abbr.push(k); else map.set(k.toLowerCase(), codes);
    if (ABBR.has(k)) map.set(k, codes);
  }
  const long = [...map.keys()].filter((k) => !ABBR.has(k)).sort((a, b) => b.length - a.length).map(esc);
  NAMES = {
    re: new RegExp(`(?<![\\p{L}])(${long.join("|")})(?![\\p{L}])`, "giu"),
    abbr: new RegExp(`(?<![\\p{L}.])(${abbr.sort((a, b) => b.length - a.length).map(esc).join("|")})(?![\\p{L}])`, "gu"),
    map,
  };
  return NAMES;
}

/** Every country a piece of rules text names ("residents of the US, the UK, the EEA (all 30 member states), Hong Kong…"). */
export function countriesIn(text: string): CC[] {
  const { re, abbr, map } = names();
  // a province or state is not the whole country: "Ontario, Canada", "New Jersey"
  const t = text.replace(/\b(Ontario|Quebec|Québec|Alberta|British Columbia)\s*(,|\(|\bin\b)?\s*(Canada)?\)?/g, " ").replace(/\bNew (Jersey|Mexico|York|South Wales)\b/g, " ");
  const out = new Set<CC>();
  for (const m of t.matchAll(re)) for (const c of map.get(m[1].toLowerCase()) ?? []) out.add(c);
  for (const m of t.matchAll(abbr)) for (const c of map.get(m[1]) ?? []) out.add(c);
  return [...out];
}
