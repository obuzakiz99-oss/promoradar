"use client";
import { useEffect, useMemo, useState } from "react";
import { promoScore } from "@/lib/promoscore";
import type { Category, Promo, Venue, VenueKind } from "@/lib/types";
import { geoAllowed, readCountry, saveCountry, type Country } from "@/lib/geo";
import { CODES, POPULAR, availability, countryName } from "@/lib/countries";
import { NAMES, type Dict, type Locale } from "@/lib/i18n";
import { PromoCard } from "./PromoCard";
import { PROX } from "@/lib/i18n-pro";
import { VenueLogo } from "./VenueLogo";
import { Select } from "./Select";
import { Icon } from "./Icon";
import { useSaved } from "./SaveButton";
import { combosFor } from "@/lib/combos";
import { clearHidden, HideToast, useHidden } from "./HideButton";
import { statusOf, type Status } from "@/lib/slug";
import { rankOf, friendlyRank } from "@/lib/rank";
import { bigEntry, promoTraits } from "@/lib/level";
import { titleOf } from "@/lib/titletpl";
import { plural } from "@/lib/format";
import { isNewUser } from "@/lib/newuser";

type Sort = "best" | "score" | "newest" | "ending" | "biggest" | "perUser" | "minEntry";
type Quick = "noDeposit" | "low" | "forNew" | "cash" | "uaYes" | "real10";

const GX: Record<Locale, {
  country: string; any: string; showAll: string; ua: string; eu: string; hidden: (n: number, c: string) => string;
  quick: Record<Quick, string>; perUser: string; minEntry: string; best: string; score: string;
}> = {
  uk: { country: "Країна", any: "Будь-яка", showAll: "Показати всі", ua: "Україна", eu: "ЄС", hidden: (n, c) => `Сховано акцій: ${n} — за правилами біржі недоступні для країни «${c}»`, quick: { noDeposit: "Без вкладень", low: "Поріг до $100", forNew: "Для нових", cash: "Тільки живі гроші", uaYes: "✓ Підтверджено для України", real10: "Реально від $10" }, perUser: "Більше на 1 людину", minEntry: "Найменший поріг", best: "Найвигідніші", score: "За оцінкою PromoRadar" },
  en: { country: "Country", any: "Any", showAll: "Show all", ua: "Ukraine", eu: "EU", hidden: (n, c) => `${n} promos hidden: the exchange rules exclude ${c}`, quick: { noDeposit: "No deposit", low: "Entry under $100", forNew: "New users", cash: "Real money only", uaYes: "✓ Confirmed for Ukraine", real10: "Realistic $10+" }, perUser: "Most per person", minEntry: "Lowest entry", best: "Best value", score: "By PromoRadar score" },
  ru: { country: "Страна", any: "Любая", showAll: "Показать все", ua: "Украина", eu: "ЕС", hidden: (n, c) => `Скрыто акций: ${n} — по правилам биржи недоступны для страны «${c}»`, quick: { noDeposit: "Без вложений", low: "Порог до $100", forNew: "Для новых", cash: "Только живые деньги", uaYes: "✓ Подтверждено для Украины", real10: "Реально от $10" }, perUser: "Больше на 1 человека", minEntry: "Наименьший порог", best: "Самые выгодные", score: "По оценке PromoRadar" },
};

type Kind = VenueKind | "all" | "saved" | "hidden";
const STATUSES: Array<Status | "all"> = ["all", "live", "upcoming", "ending"];
const CATS: Category[] = ["airdrop", "competition", "bonus", "earn", "farming", "listing", "referral", "other"];
const KINDS: Kind[] = ["all", "cex", "dex", "defi", "airdrop"];
const SORTS: Sort[] = ["best", "score", "newest", "ending", "biggest", "perUser", "minEntry"];
const QUICKS: Quick[] = ["noDeposit", "low", "forNew", "cash", "uaYes", "real10"];
/** 19.12 (ChatGPT): «Реально від $10» — our realistic amount for one person (same test as the home page's «з реальною сумою») */
const real10 = (p: Promo) => { const v = p.meta?.value; return !!v && v.net !== undefined && v.net >= 10 && v.basis !== "chance" && v.basis !== "max" && !v.unsure; };
const FILTER_KEYS = ["kind", "status", "cat", "sort", "venue", "quick", "q"];
const FIRST = 9;   // cards shown before "show more" (user: keep the overview short)
const PAGE = 24;  // cards added per "show more"
const VENUE_CHIPS = 9;
const HID: Record<Locale, { n: (n: number) => string; show: string; hideAgain: string; reset: string }> = {
  uk: { n: (n) => `Ви приховали: ${n}`, show: "показати", hideAgain: "знову сховати", reset: "повернути всі" },
  en: { n: (n) => `You hid ${n}`, show: "show them", hideAgain: "hide again", reset: "restore all" },
  ru: { n: (n) => `Вы скрыли: ${n}`, show: "показать", hideAgain: "снова скрыть", reset: "вернуть все" },
};
const FILT: Record<Locale, string> = { uk: "Фільтри", en: "Filters", ru: "Фильтры" };
/** 0% trading-fee offers (owner 16.11, flagged in promos.ts / zerofee.ts): own page /zero-fees/; ?cat=zerofee still filters old links. */
// audit 18.11: the box took any length and the URL kept it, but a reload restored only 80 characters
const MAX_Q = 600;
// owner 18.11: 0% fee offers live only in their own tab (and "All"), not in Raffles / Other / the other categories
const catOk = (p: Promo, cat: Category | "all" | "zerofee") => cat === "all" || (cat === "zerofee" ? !!p.meta?.zeroFee : !p.meta?.zeroFee && p.category === cat);
const HID_TAB: Record<Locale, string> = { uk: "Приховані", en: "Hidden", ru: "Скрытые" };
/**
 * audit 07.12 (wave 2): one row of plain chips above the list — «Усі · Без вкладень · Бонуси новачкам · Відсотки (Earn) ·
 * Роздачі токенів». Each one is an existing filter (quick=noDeposit, quick=forNew, cat=earn, cat=airdrop), so the URL and
 * the reload restore stay as they were; picking one replaces the others of this row. Search, sort, the 8 categories and
 * the rest fold under «Фільтри» (collapsed for everyone; it opens by itself when a link or reload brings such a filter).
 */
type Row = "all" | "noDeposit" | "forNew" | "earn" | "airdrop";
const ROW: Row[] = ["all", "noDeposit", "forNew", "earn", "airdrop"];
const ROW_CATS: Array<Category | "all" | "zerofee"> = ["all", "earn", "airdrop"];
const ROW_LABEL: Record<Locale, string> = { uk: "Показати", en: "Show", ru: "Показать" };

/** Search synonyms: what people type → words that appear in titles (original English and machine translations). */
const SYN: Array<[RegExp, string[]]> = [
  [/^(а[іий]рдроп|ейрдроп|аирдроп|airdrop)/, ["airdrop", "айрдроп", "аірдроп", "аирдроп", "роздач", "раздач"]],
  [/^(розіграш|розыгрыш|giveaway|lucky)/, ["giveaway", "lucky draw", "розіграш", "розыгрыш", "лотере"]],
  [/^(бонус|bonus)/, ["bonus", "бонус", "voucher", "ваучер"]],
  [/^(стейк|staking|stake)/, ["stak", "стейк", "earn", "launchpool"]],
  [/^(реферал|referral|запро|пригла)/, ["referral", "реферал", "invite", "запро", "пригла"]],
  [/^(змаган|соревн|competition|турнір|турнир)/, ["competition", "tournament", "challenge", "змаган", "турнір", "челендж", "соревн"]],
  [/^(лістинг|листинг|listing)/, ["listing", "лістинг", "листинг"]],
  [/^(новач|новичк|new user)/, ["new user", "newcomer", "новач", "нових користувач", "новых пользоват"]],
];

/**
 * audit 07.12 (qa): the categories got plainer names ("Змагання" → "Треба торгувати", "Лістинг-кампанія" → "Нова монета на біржі",
 * "Фарм ліквідності" → "DeFi-пули (складно)", "Earn / Стейкінг" → "Відсотки (Earn)") — the words people already type still find
 * them. Search-only: never shown on the page.
 */
const CAT_ALIAS: Record<Category, string> = {
  airdrop: "airdrop аірдроп айрдроп аирдроп роздача раздача",
  competition: "competition contest tournament змагання соревнование конкурс турнір турнир",
  bonus: "bonus бонус",
  earn: "earn staking стейкінг стейкинг відсотки проценты interest",
  farming: "farming liquidity фарм ліквідності ликвидности defi пул pool",
  listing: "listing campaign лістинг листинг нова монета новая монета new coin",
  referral: "referral реферальна реферальная invite запросити пригласить",
  other: "",
};
// a lucky draw keeps its own words even when the card calls it "шанс виграти" (honestTitle)
const DRAW_ALIAS = "розіграш розыгрыш giveaway lucky draw lottery лотерея raffle";

/** Smallest known money needed: 0 for no-deposit promos, unknown last. */
// rules say the reward is withdrawable coins (fully or partly); APR / farming interest is paid in the coin itself
const isCash = (p: Promo) => p.meta?.payout?.form === "cash" || p.meta?.payout?.form === "mixed";
const entry = (p: Promo) => (p.meta?.noDeposit ? 0 : p.meta?.minEntry?.amount ?? Infinity);
// audit 04.12 (sections): an APR was compared with dollars — 88,7% APR ranked as "$8 870" above real pools; APR-only promos
// now go after every dollar pool (sorted by APR among themselves)
const value = (p: Promo) => p.reward?.usd ?? (p.meta?.apr !== undefined ? p.meta.apr / 1000 : -1);

export function PromoExplorer({ promos: initial, t, lang, serverNow, showKinds = true, src, pinned = [] }: { promos: Promo[]; t: Dict; lang: Locale; serverNow: number; showKinds?: boolean; src?: string; pinned?: Array<{ id: string; tag: string; cls: string }> }) {
  // the home page ships only the first cards in its HTML; the full list (for filters and "show more") comes from the
  // cached JSON feed right after the page appears — the page is several times lighter on phones
  const [loaded, setPromos] = useState(initial);
  // audit 17.12 (sections): /uk/promos/ HTML said "Усі 26 · Відсотки (Earn) 9" (counts of the first cards only) and flashed to
  // "Усі 105 · Earn 32" — the chip numbers stay hidden until the full list has loaded (19.12: and are not in the HTML at
  // all — a reader of the page source saw "Усі 26" next to the home page's "71 promos now")
  const [full, setFull] = useState(!src);
  const [now, setNow] = useState(serverNow);
  // audit 05.12: a promo that ended after the build stayed in the feed as "Завершується · 0хв" (Hibt CLAUDIA, ended 04.12 16:00)
  // — the page re-checks the clock every 30 s, so ended promos drop out of the cards and the counts on the reader's side
  const promos = useMemo(() => loaded.filter((p) => !p.endsAt || p.endsAt > now), [loaded, now]);
  useEffect(() => {
    if (!src) return;
    let alive = true;
    fetch(src).then((r) => r.json()).then((j: { promos: Promo[]; titles?: Record<string, Record<string, string>> }) => {
      if (!alive || !Array.isArray(j.promos)) return;
      const tr = j.titles?.[lang] ?? {};
      setPromos(j.promos.map((p) => (tr[p.id] ? { ...p, title: tr[p.id], titleOrig: p.title } : p)));
      setFull(true);
    }).catch(() => { setFull(true); /* keep the first cards */ });
    return () => { alive = false; };
  }, [src, lang]);
  const saved = useSaved();
  const [kind, setKind] = useState<Kind>("all");
  const [status, setStatus] = useState<Status | "all">("all");
  const [cat, setCat] = useState<Category | "all" | "zerofee">("all");
  const [venues, setVenues] = useState<Set<string>>(new Set());
  const [allVenues, setAllVenues] = useState(false);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("best");
  const [limit, setLimit] = useState(FIRST);
  const G = GX[lang];
  const [country, setCountryS] = useState<Country>(lang === "uk" ? "UA" : "any");
  const [quick, setQuick] = useState<Set<Quick>>(new Set());
  // 16.12 (country eligibility): any country by ISO code, not just Ukraine / EU; shared with the promo pages (pr:cc)
  useEffect(() => { setCountryS(readCountry(lang === "uk" ? "UA" : "any")); }, [lang]);
  const setCountry = (c: Country) => { setCountryS(c); saveCountry(c); };
  const countryOpts = useMemo(() => {
    const rest = CODES.filter((c) => !POPULAR.includes(c)).map((c) => ({ value: c, label: countryName(c, lang) })).sort((a, b) => a.label.localeCompare(b.label, lang));
    return [{ value: "any", label: G.any }, ...POPULAR.map((c) => ({ value: c, label: countryName(c, lang) })), ...rest];
  }, [lang, G.any]);
  const [panel, setPanel] = useState(false);
  // audit 07.12 (wave 2): search, sort and the categories now live in the panel too — the badge counts them while it is closed
  const activeN = Number(kind !== "all") + Number(status !== "all") + Number(venues.size > 0) + quick.size + Number(!!q.trim()) + Number(sort !== "best") + Number(!ROW_CATS.includes(cat));
  const toggleQuick = (k: Quick) => setQuick((s) => { const n = new Set(s); n.has(k) ? n.delete(k) : n.add(k); return n; });

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => setLimit(FIRST), [kind, cat, venues, q, sort, status, country, quick]);

  // Filters live in the URL (shareable: ?cat=bonus&venue=bybit&quick=noDeposit) and are remembered per page between
  // visits. A link with filters wins over the remembered ones; the first run only reads, so nothing is written on load.
  const [restored, setRestored] = useState(false);
  useEffect(() => {
    let src = new URLSearchParams(location.search);
    const key = `pr:filters:${location.pathname}`;
    // audit 23.11: opening plain /uk/ reopened the last category (43 cards instead of all) — a plain link shows everything;
    // only the chosen sort order is remembered between visits
    if (![...src.keys()].some((k) => FILTER_KEYS.includes(k))) { try { const so = new URLSearchParams(localStorage.getItem(key) ?? "").get("sort"); src = new URLSearchParams(so ? { sort: so } : {}); } catch { /* blocked */ } }
    const one = <T extends string>(k: string, ok: readonly T[]) => { const v = src.get(k); return v && (ok as readonly string[]).includes(v) ? (v as T) : undefined; };
    const many = (k: string) => (src.get(k) ?? "").split(",").map((x) => x.trim()).filter(Boolean);
    const k = one("kind", [...KINDS, "saved", "hidden"] as Kind[]); if (k && showKinds) setKind(k);
    const st = one("status", STATUSES); if (st) setStatus(st);
    const c = one("cat", [...CATS, "zerofee"] as Array<Category | "zerofee">); if (c) setCat(c);
    const so = one("sort", SORTS); if (so) setSort(so);
    const v = many("venue"); if (v.length) setVenues(new Set(v));
    const qk = many("quick").filter((x): x is Quick => (QUICKS as readonly string[]).includes(x)); if (qk.length) setQuick(new Set(qk));
    const qq = src.get("q"); if (qq) setQ(qq.slice(0, MAX_Q));
    // a link or a reload with a filter that sits in the folded panel opens it, so nothing applied is out of sight
    if ((k && k !== "all" && showKinds) || (st && st !== "all") || (c && !ROW_CATS.includes(c)) || (so && so !== "best") || v.length || qk.some((x) => x === "low" || x === "cash") || qq) setPanel(true);
    setRestored(true);
  }, [showKinds]);
  useEffect(() => {
    if (!restored) return;
    const u = new URLSearchParams(location.search);
    FILTER_KEYS.forEach((k) => u.delete(k));
    const f = new URLSearchParams();
    if (kind !== "all") f.set("kind", kind);
    if (status !== "all") f.set("status", status);
    if (cat !== "all") f.set("cat", cat);
    if (sort !== "best") f.set("sort", sort);
    if (venues.size) f.set("venue", [...venues].join(","));
    if (quick.size) f.set("quick", [...quick].join(","));
    if (q.trim()) f.set("q", q.trim());
    f.forEach((v, k) => u.set(k, v));
    const qs = u.toString();
    history.replaceState(history.state, "", `${location.pathname}${qs ? `?${qs}` : ""}${location.hash}`);
    try { localStorage.setItem(`pr:filters:${location.pathname}`, f.toString()); } catch { /* blocked */ }
  }, [restored, kind, status, cat, sort, venues, quick, q]);

  // "since your last visit": the previous visit time is frozen for this browser session, the new one saved for next time
  const [since, setSince] = useState<number | null>(null);
  useEffect(() => {
    try {
      let s = sessionStorage.getItem("pr:since");
      if (s === null) { s = localStorage.getItem("pr:lastVisit") ?? "0"; sessionStorage.setItem("pr:since", s); localStorage.setItem("pr:lastVisit", String(Date.now())); }
      if (Number(s) > 0) setSince(Number(s));
    } catch { /* storage blocked */ }
  }, []);
  const freshCount = useMemo(() => (since ? promos.filter((p) => p.publishedAt > since).length : 0), [promos, since]);

  // tab counts follow the country / quick filters, so the numbers match the cards shown
  const quickOk = (p: Promo) => (!quick.has("noDeposit") || !!p.meta?.noDeposit)
    && (!quick.has("low") || (p.meta?.minEntry !== undefined && p.meta.minEntry.amount < 100) || !!p.meta?.noDeposit)
    && (!quick.has("forNew") || isNewUser(p))
    && (!quick.has("cash") || isCash(p))
    && (!quick.has("uaYes") || availability(p.meta?.geo, "UA", p.venue.id) === "yes") && (!quick.has("real10") || real10(p));
  // promos the reader hid with the eye button stay out of the feed (but not out of "Saved"), unless they ask to see them
  const hiddenIds = useHidden();
  // search: every word must match (in any order); each word also matches its Ukrainian / Russian / English spellings
  // ("аірдроп" finds "айрдроп" and "airdrop") — audit 14.11: "бонус bybit" returned every exchange's bonuses
  const qOk = useMemo(() => {
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return () => true;
    const alts = words.map((w) => [w, ...SYN.filter(([re]) => re.test(w)).flatMap(([, ws]) => ws)]);
    return (p: Promo) => {
      const hay = `${titleOf(p, lang) ?? ""} ${p.title} ${p.titleOrig ?? ""} ${p.venue.name} ${t.cat[p.category]} ${p.category} ${CAT_ALIAS[p.category] ?? ""} ${promoTraits(p).chance ? DRAW_ALIAS : ""} ${p.reward?.unit ?? ""} ${p.meta?.chain ?? ""} ${p.meta?.actions ?? ""}`.toLowerCase().replace(/[’ʼ`]/g, "'");
      return alts.every((a) => a.some((x) => hay.includes(x.replace(/[’ʼ`]/g, "'"))));
    };
  }, [q, t, lang]);
  const kindCounts = useMemo(() => {
    const st = (p: Promo) => status === "all" || statusOf(p, now) === status || (status === "live" && statusOf(p, now) === "ongoing");
    // a tab click keeps status and search but resets category and venues — the counts work the same way
    const all = promos.filter((p) => geoAllowed(p, country) && quickOk(p) && st(p) && qOk(p));
    const vis = all.filter((p) => !hiddenIds.includes(p.id));
    const c: Record<string, number> = { all: vis.length, saved: all.filter((p) => saved.includes(p.id)).length, hidden: all.filter((p) => hiddenIds.includes(p.id)).length };
    vis.forEach((p) => (c[p.venue.kind] = (c[p.venue.kind] ?? 0) + 1));
    return c;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [promos, saved, hiddenIds, country, quick, status, now, qOk]);
  const [showHidden, setShowHidden] = useState(false);
  const geoAll = useMemo(() => promos.filter((p) => geoAllowed(p, country)), [promos, country]);
  const geoHidden = promos.length - geoAll.length;
  const userHidden = geoAll.filter((p) => hiddenIds.includes(p.id)).length;
  // how many other live promos each one stacks with (same exchange, same action, same time)
  const combos = useMemo(() => new Map(promos.map((p) => [p.id, combosFor(p, promos, serverNow)])), [promos, serverNow]);
  const geoOk = useMemo(() => (showHidden || kind === "saved" || kind === "hidden" ? geoAll : geoAll.filter((p) => !hiddenIds.includes(p.id))), [geoAll, hiddenIds, showHidden, kind]);
  const byKind = useMemo(
    () => geoOk.filter((p) => (kind === "all" || (kind === "saved" ? saved.includes(p.id) : kind === "hidden" ? hiddenIds.includes(p.id) : p.venue.kind === kind)) && (status === "all" || statusOf(p, now) === status || (status === "live" && statusOf(p, now) === "ongoing"))
      && (!quick.has("noDeposit") || !!p.meta?.noDeposit)
      && (!quick.has("low") || (p.meta?.minEntry !== undefined && p.meta.minEntry.amount < 100) || !!p.meta?.noDeposit)
      && (!quick.has("forNew") || isNewUser(p))
      && (!quick.has("cash") || isCash(p))
      && (!quick.has("uaYes") || availability(p.meta?.geo, "UA", p.venue.id) === "yes") && (!quick.has("real10") || real10(p))),
    [geoOk, kind, saved, hiddenIds, status, now, quick],
  );


  const base = useMemo(() => byKind.filter((p) => (!venues.size || venues.has(p.venue.id)) && qOk(p)), [byKind, venues, qOk]);

  const venueList = useMemo(() => {
    const m = new Map<string, { v: Venue; n: number }>();
    byKind.forEach((p) => { if (p.venue.kind === "airdrop" || !qOk(p) || !catOk(p, cat)) return; const e = m.get(p.venue.id); e ? e.n++ : m.set(p.venue.id, { v: p.venue, n: 1 }); });
    return [...m.values()].sort((a, b) => b.n - a.n);
  }, [byKind, qOk, cat]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: base.length };
    base.forEach((p) => { if (p.meta?.zeroFee) c.zerofee = (c.zerofee ?? 0) + 1; else c[p.category] = (c[p.category] ?? 0) + 1; });
    return c;
  }, [base]);

  // the plain row: what each chip would show with the rest of the filters as they are
  const rowCounts = useMemo(() => {
    const pre = geoOk.filter((p) => (kind === "all" || (kind === "saved" ? saved.includes(p.id) : kind === "hidden" ? hiddenIds.includes(p.id) : p.venue.kind === kind)) && (status === "all" || statusOf(p, now) === status || (status === "live" && statusOf(p, now) === "ongoing"))
      && (!quick.has("low") || (p.meta?.minEntry !== undefined && p.meta.minEntry.amount < 100) || !!p.meta?.noDeposit) && (!quick.has("cash") || isCash(p))
      && (!venues.size || venues.has(p.venue.id)) && qOk(p));
    // audit 11.12 (sections): the «Бонуси новачкам» chip said 6, /bonuses/ listed 2 — same test as that page now
    return { all: pre.length, noDeposit: pre.filter((p) => !!p.meta?.noDeposit).length, forNew: pre.filter(isNewUser).length, earn: pre.filter((p) => catOk(p, "earn")).length, airdrop: pre.filter((p) => catOk(p, "airdrop")).length } as Record<Row, number>;
  }, [geoOk, kind, saved, hiddenIds, status, now, quick, venues, qOk]);
  const rowOn = (r: Row) => (r === "all" ? cat === "all" && !quick.has("noDeposit") && !quick.has("forNew") : r === "noDeposit" || r === "forNew" ? quick.has(r) : cat === r);
  // a pressed chip turns only itself off; another chip replaces the row's choice (Усі clears it)
  const pickRow = (r: Row) => {
    const isQuick = r === "noDeposit" || r === "forNew";
    if (r !== "all" && rowOn(r)) { if (isQuick) toggleQuick(r); else setCat("all"); return; }
    setQuick((s) => { const n = new Set(s); n.delete("noDeposit"); n.delete("forNew"); if (isQuick) n.add(r); return n; });
    setCat(r === "earn" || r === "airdrop" ? r : "all");
  };
  const rowLabel = (r: Row) => (r === "all" ? t.filters.all : r === "noDeposit" ? G.quick.noDeposit : r === "forNew" ? NAMES[lang].bonuses : t.cat[r]);

  const list = useMemo(() => {
    const l = base.filter((p) => catOk(p, cat));
    const sponsored = l.filter((p) => p.sponsored);
    const rest = l.filter((p) => !p.sponsored);
    // best first: expected net $ for one ordinary participant (value.ts), surer amounts ahead of estimates
    if (sort === "best") rest.sort((a, b) => friendlyRank(b) - friendlyRank(a) || b.publishedAt - a.publishedAt);
    // ChatGPT review 18.12 (owner: "давай"): the 0–100 score as a sort; promos with no score go after the scored ones
    if (sort === "score") rest.sort((a, b) => (promoScore(b)?.total ?? -1) - (promoScore(a)?.total ?? -1) || friendlyRank(b) - friendlyRank(a));
    if (sort === "newest") rest.sort((a, b) => b.publishedAt - a.publishedAt || value(b) - value(a));
    if (sort === "ending") rest.sort((a, b) => (a.endsAt ?? Infinity) - (b.endsAt ?? Infinity) || b.publishedAt - a.publishedAt);
    if (sort === "biggest") rest.sort((a, b) => value(b) - value(a));
    if (sort === "perUser") rest.sort((a, b) => (b.meta?.perUser?.usd ?? -1) - (a.meta?.perUser?.usd ?? -1) || value(b) - value(a));
    if (sort === "minEntry") rest.sort((a, b) => entry(a) - entry(b) || b.publishedAt - a.publishedAt);
    // teaser-like posts (no amount, no dates, no rules yet) go after everything else
    const full = rest.filter((p) => !p.meta?.thin), thin = rest.filter((p) => p.meta?.thin);
    const out = [...sponsored, ...full, ...thin];
    // today's top 3 lead the untouched list (no search, filters or other sort)
    if (pinned.length && sort === "best" && cat === "all" && !q && !venues.size && kind === "all" && status === "all" && !quick.size) {
      // audit 07.12: a pin never lifts a promo that needs more than $1,000 to enter back above the reachable ones
      const top = pinned.map((x) => out.find((p) => p.id === x.id)).filter((p): p is Promo => !!p && !bigEntry(p));
      const ids = new Set(top.map((p) => p.id));
      return [...top, ...out.filter((p) => !ids.has(p.id))];
    }
    return out;
  }, [base, cat, sort, pinned, q, venues, kind, status, quick]);
  const pinOf = useMemo(() => new Map(pinned.map((x) => [x.id, x])), [pinned]);

  const toggleVenue = (id: string) => setVenues((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const dirty = kind !== "all" || cat !== "all" || venues.size > 0 || q !== "" || sort !== "best" || status !== "all" || quick.size > 0;
  const shownVenues = allVenues ? venueList : venueList.slice(0, VENUE_CHIPS);

  return (
    <div className={full ? undefined : "[&_.chip-count]:invisible"}>
      <HideToast lang={lang} />
      {/* toolbar */}
      {/* audit 07.12 (wave 2): one row — the plain chips and «Фільтри»; sticky only from lg up */}
      <div className="relative z-30 -mx-4 mt-4 border-b border-line/60 bg-bg/85 px-4 py-3 backdrop-blur-xl lg:sticky lg:top-16 [@media(max-height:640px)]:relative sm:-mx-6 sm:px-6">
        <div data-tour="tools" className="flex items-center gap-2">
          <div data-tour="quick" className="scroll-x -my-1 flex min-w-0 flex-1 gap-2 py-1 md:flex-wrap" role="group" aria-label={ROW_LABEL[lang]}>
            {ROW.filter((r) => r === "all" || rowCounts[r] || rowOn(r)).map((r) => (
              <button key={r} type="button" className="chip" data-on={rowOn(r)} onClick={() => pickRow(r)} aria-pressed={rowOn(r)}>
                {rowLabel(r)} <span className="chip-count">{full ? rowCounts[r] ?? 0 : "\u2007\u2007"}</span>
              </button>
            ))}
            {dirty && (
              <button type="button" className="chip border-dashed" onClick={() => { setKind("all"); setCat("all"); setVenues(new Set()); setQ(""); setSort("best"); setStatus("all"); setQuick(new Set()); }}>
                ✕ {t.filters.reset}
              </button>
            )}
          </div>
          <button data-tour="filters" type="button" onClick={() => setPanel((x) => !x)} aria-expanded={panel} aria-controls="promo-filters"
            className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-xl border pl-4 pr-3 text-sm font-bold text-ink ${panel || activeN ? "border-lime/60 bg-white/5" : "border-line bg-surface hover:border-line-2"}`}>
            {FILT[lang]}{activeN ? <span className="rounded-md bg-white/10 px-1.5 font-mono text-sm text-ink">{activeN}</span> : null}
            <Icon name="chevronDown" className={`size-4 text-ink-3 transition-transform ${panel ? "rotate-180" : ""}`} />
          </button>
        </div>
      </div>

      {/* everything else folds under "Filters (N)" — search, sort, the categories, type, status, venues, country, quick picks */}
      {panel && <div id="promo-filters" className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-white/[0.02] p-3">
        <div className="flex w-full flex-wrap items-center gap-2 lg:flex-nowrap lg:gap-3">
          <label data-tour="search" className="relative w-full lg:w-auto lg:max-w-sm lg:flex-1">
            <span className="sr-only">{t.filters.search}</span>
            <svg className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-3" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 1 0 3.4 9.83l3.64 3.63a.75.75 0 1 0 1.06-1.06l-3.63-3.64A5.5 5.5 0 0 0 9 3.5ZM5 9a4 4 0 1 1 8 0 4 4 0 0 1-8 0Z" clipRule="evenodd" /></svg>
            <input
              value={q}
              maxLength={MAX_Q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t.filters.search}
              className="h-11 w-full rounded-xl border border-line bg-white/[0.03] pl-10 pr-9 text-sm font-normal text-ink placeholder:text-ink-3 focus:border-lime/50 focus:outline-none"
            />
            {q && <button onClick={() => setQ("")} className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-lg text-ink-3 hover:bg-white/5 hover:text-ink" aria-label={t.filters.reset}>✕</button>}
          </label>
          <div data-tour="sort" className="min-w-0 flex-1 sm:w-56 sm:flex-none lg:ml-auto">
            <Select label={t.filters.sort} value={sort} onChange={setSort} align="right"
              className="h-11 rounded-xl border border-line bg-surface pl-3 pr-2.5 text-sm font-bold text-ink"
              options={(["best", "score", "newest", "ending", "biggest", "perUser", "minEntry"] as Sort[]).map((s) => ({ value: s, label: s === "best" ? G.best : s === "score" ? G.score : s === "perUser" ? G.perUser : s === "minEntry" ? G.minEntry : t.filters[s] }))} />
          </div>
        </div>
        <div data-tour="cats" className="scroll-x -mx-1 flex w-full gap-2 px-1 md:flex-wrap" role="group" aria-label={({ uk: "Категорія", en: "Category", ru: "Категория" } as const)[lang]}>
          <button className="chip" data-on={cat === "all"} onClick={() => setCat("all")} aria-pressed={cat === "all"}>
            {t.filters.all} <span className="chip-count">{full ? counts.all ?? 0 : "\u2007\u2007"}</span>
          </button>
          {/* owner 23.11: no "0% fees" chip here — the offers have their own page (/zero-fees/), linked in the menu and the tabs above */}
          {CATS.filter((c) => counts[c] || cat === c).map((c) => (
            <button key={c} className="chip" data-on={cat === c} onClick={() => setCat(c)} aria-pressed={cat === c}>
              {/* audit 07.12 (wave 3): category = grey text, no coloured dot; one lime cue per active filter */}
              {t.cat[c]} <span className="chip-count">{full ? counts[c] ?? 0 : "\u2007\u2007"}</span>
            </button>
          ))}
        </div>
        {/* kind tabs */}
        <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center">
          <div className="scroll-x flex gap-1 rounded-2xl border border-line bg-white/[0.02] p-1 sm:w-fit" role="group" aria-label={lang === "en" ? "Type" : "Тип"}>
            {[...(showKinds ? KINDS.filter((k) => k === "all" || kindCounts[k]) : (["all"] as Kind[])), ...(["saved", "hidden"] as Kind[]).filter((k) => kindCounts[k] || kind === k)].map((k) => (
              <button
                key={k}
                aria-pressed={kind === k}
                onClick={() => { setKind(k); setVenues(new Set()); setCat("all"); }}
                className={`flex h-10 shrink-0 items-center gap-2 rounded-xl px-4 text-sm font-bold transition-colors ${kind === k ? (k === "hidden" ? "bg-white/15 text-ink" : "bg-lime text-on-accent") : "text-ink-2 hover:bg-white/5 hover:text-ink"}`}
              >
                {k === "saved" ? <>★ {t.saved.tab}</> : k === "hidden" ? HID_TAB[lang] : t.kinds[k as Exclude<Kind, "saved" | "hidden">]}
                <span className={`font-mono text-sm ${kind === k && k !== "hidden" ? "text-black/60" : "text-ink-3"}`}>{kindCounts[k] ?? 0}</span>
              </button>
            ))}
          </div>
          <div className="sm:ml-auto sm:min-w-44">
            <Select label={t.status.all} value={status} onChange={setStatus} align="right"
              className="h-10 rounded-xl border border-line bg-surface pl-4 pr-3 text-sm font-bold text-ink"
              options={STATUSES.filter((s) => s === "all" || s === status || geoAll.some((p) => statusOf(p, now) === s || (s === "live" && statusOf(p, now) === "ongoing"))).map((s) => ({ value: s, label: s === "all" ? t.status.all : t.status[s] }))} />
          </div>
        </div>
  
  
      {venueList.length > 1 && (
        // audit 19.11: opened mid-screen the list ran 110px past the bottom (on phones under the tab bar) and, being
        // overscroll-contained, a swipe inside it never scrolled the page to the hidden rows — bring it into view
        <details data-pop="" className="group relative w-fit"
          onToggle={(e) => { const el = e.currentTarget; if (el.open) requestAnimationFrame(() => el.querySelector<HTMLElement>("[role=group]")?.scrollIntoView({ block: "nearest" })); }}>
          <summary className={`flex h-11 cursor-pointer list-none items-center gap-2 rounded-xl border px-3 text-sm sm:h-9 font-bold [&::-webkit-details-marker]:hidden ${venues.size ? "border-lime/60 bg-white/5 text-ink" : "border-line bg-white/[0.02] text-ink-2 hover:text-ink"}`}>
            {t.filters.venues}
            {venues.size > 0 && <span className="flex -space-x-1.5">{venueList.filter(({ v }) => venues.has(v.id)).slice(0, 5).map(({ v }) => <VenueLogo key={v.id} v={v} size={20} rounded="rounded-md" />)}</span>}
            {venues.size > 0 && <span className="font-mono text-sm text-ink">{venues.size}</span>}
            <Icon name="chevronDown" className="size-4 text-ink-3 transition-transform group-open:rotate-180" />
          </summary>
          <div className="absolute left-0 top-11 z-30 grid max-h-[60vh] w-[min(36rem,calc(100vw-2rem))] scroll-mb-24 md:scroll-mb-4 grid-cols-2 gap-1.5 overflow-y-auto overscroll-contain rounded-2xl border border-line-2 bg-surface p-2 shadow-2xl sm:grid-cols-3" role="group" aria-label={t.filters.venues}>
            {venueList.map(({ v, n }) => (
              <button key={v.id} type="button" onClick={() => toggleVenue(v.id)} aria-pressed={venues.has(v.id)}
                className={`flex min-h-9 items-center gap-2 rounded-xl border py-1 pl-1.5 pr-3 text-left text-sm font-bold leading-tight transition-all ${venues.has(v.id) ? "border-lime/60 bg-white/5 text-ink" : "border-transparent text-ink-2 hover:bg-white/5 hover:text-ink"}`}>
                <VenueLogo v={v} size={22} rounded="rounded-lg" />
                <span className="min-w-0 break-words">{v.name}</span>
                <span className="ml-auto font-mono text-sm text-ink-3">{n}</span>
              </button>
            ))}
          </div>
        </details>
      )}
        <Select label={G.country} title={G.country} value={country} onChange={setCountry}
          className={`h-11 rounded-xl border pl-3 pr-2.5 text-sm font-bold sm:h-9 ${country !== "any" ? "border-lime/60 bg-white/5 text-ink" : "border-line bg-surface text-ink-2"}`}
          options={countryOpts} />
        {(["noDeposit", "low", "forNew", "cash", "uaYes", "real10"] as Quick[]).map((k) => (
          <button key={k} type="button" onClick={() => toggleQuick(k)} aria-pressed={quick.has(k)}
            className={`h-11 rounded-xl border px-3 text-sm font-bold transition-colors sm:h-9 ${quick.has(k) ? "border-lime/60 bg-white/5 text-ink" : "border-line bg-white/[0.02] text-ink-2 hover:text-ink"}`}>
            {G.quick[k]}
          </button>
        ))}
      </div>}
      {userHidden > 0 && (
        <p className="mt-2 text-sm text-ink-3">
          {HID[lang].n(userHidden)} ·{" "}
          <button type="button" className="font-bold text-ink-2 underline-offset-2 hover:underline" onClick={() => setShowHidden((x) => !x)}>{showHidden ? HID[lang].hideAgain : HID[lang].show}</button>
          {" · "}
          <button type="button" className="font-bold text-ink-2 underline-offset-2 hover:underline" onClick={() => { clearHidden(); setShowHidden(false); }}>{HID[lang].reset}</button>
        </p>
      )}
      {geoHidden > 0 && (
        <p className="mt-2 text-sm text-ink-3">{G.hidden(geoHidden, countryName(country, lang))} · <button type="button" className="font-bold text-ink-2 underline-offset-2 hover:underline" onClick={() => setCountry("any")}>{G.showAll}</button></p>
      )}

      {/* grid */}
      {since !== null && (
        <p className="mt-5 text-sm font-bold text-ink-2">{PROX[lang].sinceTitle}: <span className={freshCount ? "text-ink" : "text-ink-3"}>{freshCount ? PROX[lang].sinceNew(freshCount) : PROX[lang].sinceNone}</span></p>
      )}
      {list.length ? (
        <>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {list.slice(0, limit).map((p, i) => <PromoCard key={p.id} p={p} t={t} lang={lang} now={now} cc={country} combos={combos.get(p.id)} index={i % PAGE} fresh={!!since && p.publishedAt > since} pin={i < 3 ? pinOf.get(p.id) : undefined} />)}
          </div>
          {list.length > limit && (
            <div className="mt-8 flex justify-center">
              <button onClick={() => setLimit((l) => l + PAGE)} className="btn btn-ghost h-12 px-6">
                {({ uk: "Показати ще", en: "Show", ru: "Показать ещё" } as const)[lang]} {Math.min(PAGE, list.length - limit)}{list.length - limit > PAGE ? ` ${({ uk: "з", en: "of", ru: "из" } as const)[lang]} ${list.length - limit}` : ""}
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="mt-10 rounded-3xl border border-dashed border-line-2 px-6 py-16 text-center text-ink-2">{kind === "saved" && !q ? t.saved.empty : !dirty && userHidden > 0 && userHidden >= geoAll.length ? ({ uk: "Ви приховали всі акції — натисніть «показати» або «повернути всі» вище.", en: "You hid every promo — press “show them” or “restore all” above.", ru: "Вы скрыли все акции — нажмите «показать» или «вернуть все» выше." } as const)[lang] : t.filters.empty}</div>
      )}
    </div>
  );
}
