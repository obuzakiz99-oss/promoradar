import Link from "next/link";
import { Logo } from "./Logo";
import { LangSwitch } from "./LangSwitch";
import { NAMES, type Dict, type Locale } from "@/lib/i18n";
import { HAS_PRO, HAS_TG, SITE } from "@/config/site";
import { withBase } from "@/lib/base";
import { NavLinks, type NavItem } from "./NavLinks";
import { MyStar } from "./MyStar";

export function Header({ lang, t }: { lang: Locale; t: Dict }) {
  // one list for desktop and the phone menu; `wide` = only on big screens in the desktop bar
  // `match` = first path segment(s) after the language that belong to this item (highlighted as the current page)
  // audit 08.11: one item per user question; the old pages are tabs inside these sections (components/SectionTabs.tsx)
  // audit 07.12: labels come from NAMES (one name per idea in every menu); "Дохід" opens Earn, not Launchpool
  const N = NAMES[lang];
  const items: NavItem[] = [
    { href: withBase(`/${lang}/promos/`), label: N.promos, match: ["promos", "p", "v", "drops", "t", "bonuses", "calc"] },
    // owner 21.11: 0% fee offers in the menu; desktop only like Calendar (the 768px tablet bar has no room — audit 18.11),
    // tablets and phones reach it through the "0% комісії" tab of the promo section (SectionTabs)
    { href: withBase(`/${lang}/zero-fees/`), label: N.zeroFees, wide: "lg:block", match: ["zero-fees"] },
    // exchange rating hidden for now (owner, 12.11) — the page stays at /exchanges/, only the menu entry is off
    // { href: withBase(`/${lang}/exchanges/`), label: { uk: "Біржі", en: "Exchanges", ru: "Биржи" }[lang], wide: "md:block", match: ["exchanges"] },
    // owner 27.11: "Дохід" is plainer than "Дохідність"; audit 07.12: it opens Earn (the beginner's first step), Launchpool is a tab
    { href: withBase(`/${lang}/earn/`), label: N.earnSection, match: ["launchpools", "earn", "dex", "lp", "fixed", "history", "insights", "hedge"] },
    // audit 18.11: with Unlocks added the bar pushed the language switch 59px off a 768px tablet; the calendar is a tab on
    // the Unlocks page, so tablets drop this entry (as the phone bar does)
    { href: withBase(`/${lang}/calendar/`), label: N.calendarNav, wide: "lg:block", match: ["calendar", "sales"] },
    // owner 17.11: token unlocks get their own menu entry (the page used to hide behind a Calendar tab)
    { href: withBase(`/${lang}/unlocks/`), label: N.unlocksNav, match: ["unlocks"] },
    { href: withBase(`/${lang}/learn/`), label: N.learn, match: ["learn", "best", "check", "blog"] },
    // audit 07.12: "Ще" = saved promos + the pages for experienced users (the same list as the phone tab bar)
    { href: withBase(`/${lang}/more/`), label: N.more, match: ["more", "my"] },
    ...(HAS_PRO ? [{ href: withBase(`/${lang}/#pro`), label: t.nav.pro, wide: "lg:block", match: ["pro"] }] : []),
  ];
  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-bg/90 backdrop-blur-xl">
      {/* audit 07.12 (qa): with "Ще" added the 768px tablet bar ran 35px past the screen (RU off-screen), and the ru bar 17px at
          1024px — tighter link padding and gaps below 1280px (xl); wide screens keep their spacing */}
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 md:gap-2 lg:gap-3 xl:gap-6">
        {/* audit 07.12 (wave 3): the logo link is a 44px-tall tap target */}
        <Link href={`/${lang}`} aria-label={SITE.name} className="flex min-h-11 items-center"><Logo name={SITE.name} /></Link>
        <nav aria-label={({ uk: "Розділи", en: "Sections", ru: "Разделы" } as Record<string, string>)[lang] ?? "Sections"} /* same name as the phone tab bar — never both on screen; the footer list has its own (audit 07.12, axe landmark-unique) */ data-tour="nav" className="hidden items-center gap-0.5 whitespace-nowrap text-sm font-bold text-ink-2 md:flex">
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
