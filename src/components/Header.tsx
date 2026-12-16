import Link from "next/link";
import { Logo } from "./Logo";
import { LangSwitch } from "./LangSwitch";
import { NAMES, type Dict, type Locale } from "@/lib/i18n";
import { HAS_TG, SITE } from "@/config/site";
import { withBase } from "@/lib/base";
import { NavLinks, type NavItem } from "./NavLinks";
import { MyStar } from "./MyStar";

export function Header({ lang, t }: { lang: Locale; t: Dict }) {
  // one list for desktop and the phone menu; `wide` = only on big screens in the desktop bar
  // `match` = first path segment(s) after the language that belong to this item (highlighted as the current page)
  // audit 08.11: one item per user question; the old pages are tabs inside these sections (components/SectionTabs.tsx)
  // audit 07.12: labels come from NAMES (one name per idea in every menu); "Дохід" opens Earn, not Launchpool
  const N = NAMES[lang];
  // owner 17.12 (mockup): a short bar — «Акції ▾» (every section in its list), Календар, PRO, Про нас, Центр довіри.
  // Phones keep the bottom tab bar (MobileTabBar); every old section is in the «Акції» list and on /more/.
  const L3 = { uk: ["Про нас", "Центр довіри"], en: ["About", "Trust Center"], ru: ["О нас", "Центр доверия"] }[lang];
  const sub = [
    [`/${lang}/promos/`, N.allPromos], [`/${lang}/bonuses/`, N.bonuses], [`/${lang}/drops/`, N.airdrops], [`/${lang}/zero-fees/`, N.zeroFees],
    [`/${lang}/earn/`, N.earnSection], [`/${lang}/launchpools/`, N.launchpool], [`/${lang}/unlocks/`, N.unlocksNav], [`/${lang}/learn/`, N.learn], [`/${lang}/more/`, N.more],
  ] as const;
  const items: NavItem[] = [
    { href: withBase(`/${lang}/calendar/`), label: N.calendarNav, match: ["calendar", "sales"] },
    { href: withBase(`/${lang}/pro/`), label: "PRO", match: ["pro"] },
    { href: withBase(`/${lang}/about/`), label: L3[0], wide: "lg:block", match: ["about"] },
    { href: withBase(`/${lang}/trust/`), label: L3[1], wide: "lg:block", match: ["trust"] },
  ];
  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-bg/90 backdrop-blur-xl">
      {/* audit 07.12 (qa): with "Ще" added the 768px tablet bar ran 35px past the screen (RU off-screen), and the ru bar 17px at
          1024px — tighter link padding and gaps below 1280px (xl); wide screens keep their spacing */}
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 md:gap-2 lg:gap-3 xl:gap-6">
        {/* audit 07.12 (wave 3): the logo link is a 44px-tall tap target */}
        <Link href={`/${lang}`} aria-label={SITE.name} className="flex min-h-11 items-center"><Logo name={SITE.name} /></Link>
        <nav aria-label={({ uk: "Розділи", en: "Sections", ru: "Разделы" } as Record<string, string>)[lang] ?? "Sections"} /* same name as the phone tab bar — never both on screen; the footer list has its own (audit 07.12, axe landmark-unique) */ data-tour="nav" className="hidden items-center gap-0.5 whitespace-nowrap text-sm font-bold text-ink-2 md:flex">
          {/* «Акції ▾»: server-rendered list of every section, opens on hover or keyboard focus; the link itself goes to /promos/ */}
          <div className="group relative">
            <a href={withBase(`/${lang}/promos/`)} aria-haspopup="true" className="relative inline-flex items-center gap-1 rounded-lg px-1.5 py-2 text-ink-2 hover:text-ink lg:px-2 xl:px-3">
              {N.promos}
              <svg viewBox="0 0 16 16" className="size-3.5 opacity-70 transition-transform group-hover:rotate-180 group-focus-within:rotate-180" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </a>
            <div className="invisible absolute left-0 top-full z-50 pt-3 opacity-0 transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
              <ul className="min-w-56 rounded-2xl border border-line bg-surface p-2 shadow-2xl shadow-black/60">
                {sub.map(([href, label]) => <li key={href}><a href={withBase(href)} className="flex min-h-10 items-center rounded-xl px-3 text-sm font-bold text-ink-2 hover:bg-white/5 hover:text-ink">{label}</a></li>)}
              </ul>
            </div>
          </div>
          <NavLinks items={items} />
        </nav>
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <span className="hidden md:inline-flex"><MyStar href={withBase(`/${lang}/my/`)} label={N.saved} /></span>
          <LangSwitch current={lang} />
          {HAS_TG && (
            <a href={SITE.telegram} target="_blank" rel="noopener" className="btn btn-ghost hidden h-9 px-3.5 text-sm xl:inline-flex" /* 27.11: at exactly 1024px it ran 20px past the bar */>
              <TgIcon /> {t.nav.telegram}
            </a>
          )}
          {/* phones: sections live in the bottom tab bar (MobileTabBar); the header keeps only the language switch */}
        </div>
      </div>
    </header>
  );
}

export function TgIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M21.9 4.3 18.7 19.4c-.2 1-.9 1.3-1.7.8l-4.8-3.5-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.9 8.9-8c.4-.3-.1-.5-.6-.2L6.6 13.2l-4.7-1.5c-1-.3-1-1 .2-1.5L20.5 3c.9-.3 1.6.2 1.4 1.3Z" />
    </svg>
  );
}
