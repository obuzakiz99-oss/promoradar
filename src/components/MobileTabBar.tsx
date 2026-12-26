"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useSaved } from "./SaveButton";
import { NAMES } from "@/lib/i18n";
import { useRadarNew } from "@/lib/radar-new";

type L = "uk" | "en" | "ru";
const I = {
  promos: <path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8ZM7.5 7.5h.01" />,
  yield: <path d="M3 17l6-6 4 4 8-8M14 7h7v7" />,
  cal: <><rect x="3" y="4.5" width="18" height="16" rx="2.5" /><path d="M3 9.5h18M8 2.5v4M16 2.5v4" /></>,
  learn: <path d="M22 10 12 5 2 10l10 5 10-5ZM6 12v5c3 2 9 2 12 0v-5" />,
  unlock: <><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 7.5-2" /></>,
  radar: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4.5" /><path d="M12 12l6-6" /></>,
  more: <><circle cx="5" cy="12" r="1.6" /><circle cx="12" cy="12" r="1.6" /><circle cx="19" cy="12" r="1.6" /></>,
};

/**
 * Bottom tab bar on phones (audit 08.11): the 4 sections + "Ще", like an app (the site is also a PWA).
 * audit 07.12 (owner): the items stay; labels come from NAMES, "Дохід" opens Earn, the fifth item "Мої" became "Ще"
 * (/more/: saved promos with the same counter + the pages for experienced users).
 * Also scrolls every horizontal tab strip so its active tab is in view.
 */
const RADAR: Record<L, string> = { uk: "Радар", en: "Radar", ru: "Радар" };
const NEW_ARIA: Record<L, (n: number) => string> = { uk: (n) => `нових для вас: ${n}`, en: (n) => `new for you: ${n}`, ru: (n) => `новых для вас: ${n}` };
const RADAR_ARIA: Record<L, string> = { uk: "Радар: мій радар і збережені", en: "Radar: my radar and saved", ru: "Радар: мой радар и сохранённые" };

export function MobileTabBar({ lang, base }: { lang: L; base: string }) {
  const seg = (usePathname() ?? "").split("/").filter(Boolean)[1] ?? "";
  const saved = useSaved().length;
  const fresh = useRadarNew();
  useEffect(() => {
    // audit 23.11: scrollIntoView also scrolled the PAGE down ~100 px on the home page (its tab strip sits below the first
    // screen) and hid the hero under the header — only the strip itself is scrolled sideways now
    document.querySelectorAll<HTMLElement>(".scroll-x [aria-current='page']").forEach((el) => {
      const box = el.closest<HTMLElement>(".scroll-x");
      if (!box) return;
      const l = el.offsetLeft - box.offsetLeft, r = l + el.offsetWidth;
      if (l < box.scrollLeft) box.scrollLeft = l - 8;
      else if (r > box.scrollLeft + box.clientWidth) box.scrollLeft = r - box.clientWidth + 8;
    });
  }, [seg]);
  const N = NAMES[lang];
  const newN = seg === "my" ? 0 : fresh ?? 0;
  const items: Array<{ href: string; label: string; aria?: string; icon: React.ReactNode; on: boolean; badge?: number; hot?: boolean }> = [
    { href: `${base}/${lang}/promos/`, label: N.promos, icon: I.promos, on: ["", "promos", "p", "v", "drops", "zero-fees", "t", "bonuses", "calc"].includes(seg) },
    { href: `${base}/${lang}/earn/`, label: N.earnSection, icon: I.yield, on: ["launchpools", "earn", "dex", "lp", "fixed", "history", "insights", "hedge"].includes(seg) },
    // 24.12 (owner's audit brief, stage 1: "Етап 1 далі"): «Мій радар» — the return path (radar, saved promos, Telegram
    // alerts) — takes the unlocks place; unlocks, the promo calendar and token sales stay one tap away under «Ще»
    // 24.12 (audit brief 2.3): new promos for the reader's radar since they last opened it — a lime badge; else the saved count
    { href: `${base}/${lang}/my/`, label: RADAR[lang], aria: [RADAR_ARIA[lang], newN ? NEW_ARIA[lang](newN) : "", saved ? `${N.saved}: ${saved}` : ""].filter(Boolean).join(", "), icon: I.radar, on: seg === "my", badge: newN || saved, hot: !!newN },
    { href: `${base}/${lang}/learn/`, label: N.learn, icon: I.learn, on: ["learn", "best", "check", "blog"].includes(seg) },
    { href: `${base}/${lang}/more/`, label: N.more, icon: I.more, on: ["more", "calendar", "unlocks", "sales"].includes(seg) },
  ];
  return (
    <nav data-tour="nav" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden" aria-label={({ uk: "Розділи", en: "Sections", ru: "Разделы" } as const)[lang]}>
      {items.map((x) => (
        <a key={x.href} href={x.href} aria-current={x.on ? "page" : undefined} aria-label={x.aria}
          className={`relative flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-bold ${x.on ? "text-lime" : "text-ink-3 hover:text-ink"}`}>
          <svg className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{x.icon}</svg>
          {x.label}
          {/* audit 07.12 (wave 3): the saved counter is not a warning — neutral, not amber; labels stay 12px (tab-bar captions, like iOS/Android; 14px wraps "Новачкам" in a 78px tab) */}
          {x.badge ? <span aria-hidden="true" className={`absolute right-[22%] top-1.5 grid min-w-4 place-items-center rounded-full px-1 text-xs font-bold leading-4 ${x.hot ? "bg-lime text-on-accent" : "bg-ink text-bg"}`}>{x.badge}</span> : null}
        </a>
      ))}
    </nav>
  );
}
