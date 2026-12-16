"use client";
import { useEffect, useMemo, useState } from "react";
import type { Promo } from "@/lib/types";
import type { Locale } from "@/lib/i18n";
import { CODES, EEA, POPULAR, VENUE_RESTRICTED, availability, countryName, regionCodes, type Avail } from "@/lib/countries";
import { readCountry, saveCountry, type Country } from "@/lib/geo";
import { regionName } from "@/lib/regions";
import { Select } from "./Select";

type Geo = NonNullable<NonNullable<Promo["meta"]>["geo"]>;

const T: Record<Locale, {
  label: string; pick: string; any: string; st: Record<Avail, (c: string) => string>;
  why: { inc: string; notEx: string; ex: string; onlyOther: string; check: string; unknown: string; venue: string };
  terms: string;
  ex: (n: number) => string; inc: string; more: (n: number) => string; eea: string; note: string;
}> = {
  uk: {
    label: "Ваша країна", pick: "Оберіть країну, щоб перевірити, чи можна взяти участь", any: "Не обрано",
    st: { yes: (c) => `Доступно: ${c}`, no: (c) => `Недоступно: ${c}`, check: (c) => `Обмежено — перевірте: ${c}`, unknown: (c) => `Невідомо: ${c}` },
    why: { inc: "країна є в списку дозволених у правилах", notEx: "країни немає в списку обмежень у правилах", ex: "правила прямо виключають цю країну", onlyOther: "акція лише для інших країн", check: "правила згадують обмеження за країнами, але повного списку немає — перевірте на сайті біржі", unknown: "правила не згадують країни — перевірте на сайті біржі перед участю", venue: "біржа не обслуговує цю країну за своїми загальними умовами" },
    terms: "Умови біржі",
    ex: (n) => `Виключені країни за правилами (${n})`, inc: "Лише для", more: (n) => `ще ${n}`, eea: "увесь ЄЕЗ (30 країн)", note: "Статус — з офіційних правил біржі. Обходити обмеження через VPN не можна: біржа може не видати нагороду або заблокувати акаунт.",
  },
  en: {
    label: "Your country", pick: "Pick your country to check if you can join", any: "Not set",
    st: { yes: (c) => `Available: ${c}`, no: (c) => `Not available: ${c}`, check: (c) => `Restricted — check: ${c}`, unknown: (c) => `Unknown: ${c}` },
    why: { inc: "listed among the eligible countries in the rules", notEx: "not on the restricted-countries list in the rules", ex: "the rules exclude this country", onlyOther: "the promo is for other countries only", check: "the rules mention country limits without a full list — check on the exchange site", unknown: "the rules do not mention countries — check on the exchange site before joining", venue: "the exchange does not serve this country under its general terms" },
    terms: "Exchange terms",
    ex: (n) => `Excluded by the rules (${n})`, inc: "Only for", more: (n) => `${n} more`, eea: "the whole EEA (30 countries)", note: "Status comes from the exchange's official rules. Do not use a VPN to get around limits: the exchange can withhold the reward or block the account.",
  },
  ru: {
    label: "Ваша страна", pick: "Выберите страну, чтобы проверить, можно ли участвовать", any: "Не выбрана",
    st: { yes: (c) => `Доступно: ${c}`, no: (c) => `Недоступно: ${c}`, check: (c) => `Ограничено — проверьте: ${c}`, unknown: (c) => `Неизвестно: ${c}` },
    why: { inc: "страна есть в списке разрешённых в правилах", notEx: "страны нет в списке ограничений в правилах", ex: "правила прямо исключают эту страну", onlyOther: "акция только для других стран", check: "правила упоминают ограничения по странам, но полного списка нет — проверьте на сайте биржи", unknown: "правила не упоминают страны — проверьте на сайте биржи перед участием", venue: "биржа не обслуживает эту страну по своим общим условиям" },
    terms: "Условия биржи",
    ex: (n) => `Исключённые страны по правилам (${n})`, inc: "Только для", more: (n) => `ещё ${n}`, eea: "вся ЕЭЗ (30 стран)", note: "Статус — из официальных правил биржи. Обходить ограничения через VPN нельзя: биржа может не выдать награду или заблокировать аккаунт.",
  },
};
const TONE: Record<Avail, string> = { yes: "bg-lime/10 text-lime", no: "bg-rose/10 text-rose", check: "bg-amber/10 text-amber", unknown: "bg-white/5 text-ink-2" };
const MARK: Record<Avail, string> = { yes: "✓", no: "✕", check: "!", unknown: "?" };

/** "Who it's for" on a promo page: the reader's country → Available / Not available / Restricted / Unknown, with the reason. */
export function CountryCheck({ geo, lang, venue }: { geo?: Geo; lang: Locale; venue?: string }) {
  const L = T[lang];
  const [cc, setCc] = useState<Country>(lang === "uk" ? "UA" : "any");
  const [all, setAll] = useState(false);
  // country names come from the browser's Intl data, which differs from the build server's ("Hong Kong SAR China") —
  // the name lists render after mount so the static HTML and the first client render match
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(true);
    setCc(readCountry(lang === "uk" ? "UA" : "any"));
    const on = (e: Event) => setCc((e as CustomEvent<string>).detail);
    window.addEventListener("pr:cc", on);
    return () => window.removeEventListener("pr:cc", on);
  }, [lang]);
  const opts = useMemo(() => {
    const rest = CODES.filter((c) => !POPULAR.includes(c)).map((c) => ({ value: c, label: countryName(c, lang) })).sort((a, b) => a.label.localeCompare(b.label, lang));
    return [{ value: "any", label: L.any }, ...POPULAR.map((c) => ({ value: c, label: countryName(c, lang) })), ...rest];
  }, [lang, L.any]);

  const g = geo;
  const st = cc !== "any" ? availability(g, cc, venue) : undefined;
  const vr = venue ? VENUE_RESTRICTED[venue] : undefined;
  const byVenue = st === "no" && !!vr?.codes.includes(cc);
  const name = cc !== "any" ? countryName(cc, lang) : "";
  const why = !st ? "" : st === "yes" ? (g?.inc?.length || g?.only ? L.why.inc : L.why.notEx)
    : st === "no" ? (byVenue && !g?.ex?.includes(cc) ? L.why.venue : g?.ex?.includes(cc) || (g?.noUA && cc === "UA") || (g?.noEU && EEA.includes(cc)) ? L.why.ex : L.why.onlyOther)
    : L.why[st];

  // the excluded list: the whole EEA folds into one line; the rest by name
  const ex = g?.ex ?? [];
  const eea = EEA.every((c) => ex.includes(c));
  const exNames = [...(eea ? [L.eea] : []), ...ex.filter((c) => !eea || !EEA.includes(c)).map((c) => countryName(c, lang)).sort((a, b) => a.localeCompare(b, lang))];
  const incCodes = g?.inc?.length ? g.inc : g?.only ? regionCodes(g.only) : undefined;
  const incTxt = g?.inc?.length ? g.inc.map((c) => countryName(c, lang)).join(", ") : g?.only && g.only !== "region" ? regionName(g.only, lang) : undefined;
  const SHOW = 12;

  return (
    <div className="w-full space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <Select label={L.label} title={L.label} value={cc} onChange={(c) => { setCc(c); saveCountry(c); }} options={opts}
          className="h-9 rounded-xl border border-line bg-surface pl-3 pr-2.5 text-sm font-bold text-ink-2" />
        {st ? (
          <span className={`rounded-md px-2 py-0.5 font-bold ${TONE[st]}`}><span aria-hidden>{MARK[st]}</span> {L.st[st](name)}</span>
        ) : <span className="text-ink-3">{L.pick}</span>}
      </div>
      {why && <p className="text-sm text-ink-3">{why}{byVenue && vr && <> · <a href={vr.src} target="_blank" rel="noopener nofollow" className="font-bold text-ink-2 underline-offset-2 hover:underline">{L.terms}</a></>}</p>}
      {ready && incTxt && incCodes && <p className="text-sm text-ink-2"><span className="font-bold">{L.inc}:</span> {incTxt}</p>}
      {ready && exNames.length > 0 && (
        <p className="text-sm text-ink-2">
          <span className="font-bold">{L.ex(eea ? ex.length : exNames.length)}:</span> {(all ? exNames : exNames.slice(0, SHOW)).join(", ")}
          {!all && exNames.length > SHOW && <> · <button type="button" onClick={() => setAll(true)} className="font-bold text-ink-2 underline-offset-2 hover:underline">{L.more(exNames.length - SHOW)}</button></>}
        </p>
      )}
      <p className="text-xs text-ink-3">{L.note}</p>
    </div>
  );
}
