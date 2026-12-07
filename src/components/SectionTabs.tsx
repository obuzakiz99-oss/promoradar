import Link from "next/link";
import { NAMES, type Locale } from "@/lib/i18n";
import { Updated } from "./Updated";

/**
 * Tabs inside the main sections (audit 08.11: one menu item per user question, the old pages become tabs).
 *  Акції — all promos · airdrops · 0% fees · by coin
 *  Дохід — Earn · Launchpool · DeFi pools (audit 07.12: Earn first — the beginner's step; one row only. Fixed yield,
 *          Launchpool history and the hedge calculator moved to "Ще → Для досвідчених"; their pages keep their URLs and
 *          show this row with the related tab marked)
 *  Розблокування — promo calendar · token unlocks · token sales
 * Labels come from NAMES (lib/i18n.ts) — one name per idea across menus, tabs and the footer.
 */
type L = Locale;
type Tab = { id: string; href: string; label: Record<L, string>; short?: Record<L, string> };   // short = phones (< 640px)
const n = (k: keyof (typeof NAMES)["uk"]): Record<L, string> => ({ uk: NAMES.uk[k], en: NAMES.en[k], ru: NAMES.ru[k] });

const PROMO: Tab[] = [
  { id: "all", href: "/#promos", label: n("allPromos") },
  { id: "drops", href: "/drops/", label: n("airdrops") },
  // owner 21.11: the 0% fee list gets its own page (the chip on the list was hard to find)
  { id: "zerofee", href: "/zero-fees/", label: n("zeroFees") },
  { id: "tokens", href: "/t/", label: n("byCoin") },
];
const YIELD: Tab[] = [
  // audit 07.12: the full Earn name pushed "DeFi-пули" off a 390px screen — phones get the short one
  { id: "earn", href: "/earn/", label: n("earnTab"), short: n("earnTabShort") },
  { id: "lp", href: "/launchpools/", label: n("launchpool") },
  { id: "dex", href: "/dex/", label: n("dex") },
];
const CAL: Tab[] = [
  { id: "calendar", href: "/calendar/", label: n("calendar") },
  { id: "unlocks", href: "/unlocks/", label: n("unlocks") },
  { id: "sales", href: "/sales/", label: n("sales") },
];

function Row({ tabs, active, lang, small, label, parent }: { tabs: Tab[]; active: string; lang: L; small?: boolean; label: string; parent?: boolean }) {
  const cur = (id: string) => (active === id ? (parent ? "true" : "page") : undefined);
  return (
    // audit 08.11: section tabs = underline (not lime fills, which belong to filter chips); the second level = segmented control
    small ? (
      <nav className="scroll-x mt-3 flex max-w-full gap-1 rounded-xl border border-line bg-white/[0.02] p-1 sm:w-fit" aria-label={label}>
        {tabs.map((x) => (
          <Link key={x.id} href={`/${lang}${x.href}`} aria-current={cur(x.id)}
            className={`flex h-9 shrink-0 items-center rounded-lg px-3.5 text-[13px] font-bold transition-colors ${active === x.id ? "bg-white/10 text-ink" : "text-ink-2 hover:bg-white/5 hover:text-ink"}`}>
            {x.label[lang]}
          </Link>
        ))}
      </nav>
    ) : (
      <nav className="scroll-x flex max-w-full gap-6 border-b border-line" aria-label={label}>
        {tabs.map((x) => (
          <Link key={x.id} href={`/${lang}${x.href}`} aria-current={cur(x.id)}
            className={`relative flex h-11 shrink-0 items-center text-[15px] font-bold transition-colors ${active === x.id ? "text-ink" : "text-ink-3 hover:text-ink"}`}>
            {x.short ? <><span className="sm:hidden">{x.short[lang]}</span><span className="max-sm:hidden">{x.label[lang]}</span></> : x.label[lang]}
            {active === x.id && <span aria-hidden="true" className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-lime" />}
          </Link>
        ))}
      </nav>
    )
  );
}

export function PromoTabs({ lang, active }: { lang: L; active: "all" | "drops" | "zerofee" | "tokens" }) {
  return <Row tabs={PROMO} active={active} lang={lang} label={NAMES[lang].promos} />;
}

export type YieldTab = "lp" | "earn" | "dex" | "fixed" | "history" | "insights" | "hedge";
// pages for experienced users that are no longer tabs: they mark the tab they belong to (not as "this page")
const PARENT: Partial<Record<YieldTab, "lp" | "dex">> = { history: "lp", insights: "lp", hedge: "lp", fixed: "dex" };
export function YieldTabs({ lang, active, updated }: { lang: L; active: YieldTab; updated?: number }) {
  const parent = PARENT[active];
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Row tabs={YIELD} active={parent ?? active} parent={!!parent} lang={lang} label={NAMES[lang].earnSection} />
      {updated ? <Updated at={updated} lang={lang} /> : null}
    </div>
  );
}

export function CalendarTabs({ lang, active, updated }: { lang: L; active: "calendar" | "unlocks" | "sales"; updated?: number }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Row tabs={CAL} active={active} lang={lang} label={NAMES[lang].calendarNav} />
      {updated ? <Updated at={updated} lang={lang} /> : null}
    </div>
  );
}
