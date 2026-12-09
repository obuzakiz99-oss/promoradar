"use client";
import { useEffect, useId, useRef, useState } from "react";
import { SaveButton, useSaved } from "./SaveButton";
import { HideButton } from "./HideButton";

// audit 07.12 (wave 3): «Сховати» and «Зберегти» were two 40px icon buttons on every card (36 tap targets on 9 cards).
// They now sit under one «⋯» button (44×44): a disclosure, not an ARIA menu — Tab walks the two items, Esc or a tap outside
// closes it and focus goes back to «⋯». Behaviour and storage keys (pr:saved, pr:hidden) are the old buttons' own.
const TX = {
  uk: { more: "Ще дії", saved: "збережено" },
  en: { more: "More actions", saved: "saved" },
  ru: { more: "Ещё действия", saved: "сохранено" },
} as const;

export function CardMenu({ id, lang, labelAdd, labelRemove, title }: { id: string; lang: "uk" | "en" | "ru"; labelAdd: string; labelRemove: string; title?: string }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const saved = useSaved().includes(id);
  useEffect(() => {
    if (!open) return;
    wrap.current?.querySelector<HTMLElement>(`[id="${CSS.escape(menuId)}"] button`)?.focus();
    const off = (e: PointerEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", off);
    return () => document.removeEventListener("pointerdown", off);
  }, [open, menuId]);
  const L = TX[lang];
  const name = `${L.more}${title ? `: ${title}` : ""}${saved ? ` (${L.saved})` : ""}`;
  return (
    <div ref={wrap} data-card-menu="" className="relative z-10 -mr-2 -mt-2 shrink-0"
      onKeyDown={(e) => { if (e.key === "Escape" && open) { e.stopPropagation(); setOpen(false); btn.current?.focus(); } }}
      onBlur={(e) => { if (open && e.relatedTarget && !wrap.current?.contains(e.relatedTarget as Node)) setOpen(false); }}>
      <button ref={btn} type="button" aria-expanded={open} aria-controls={menuId} aria-label={name} title={L.more}
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setOpen((x) => !x); }}
        className={`relative grid size-11 place-items-center rounded-full transition-colors hover:bg-white/5 hover:text-ink ${open ? "bg-white/5 text-ink" : "text-ink-3"}`}>
        <svg className="size-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><circle cx="4" cy="10" r="1.6" /><circle cx="10" cy="10" r="1.6" /><circle cx="16" cy="10" r="1.6" /></svg>
        {/* saved promos keep a small ★ on the card, so the state is visible without opening the menu */}
        {saved && <svg className="absolute right-1 top-1 size-3 text-amber" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="m10 2.6 2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L2.8 7.9l5-.7L10 2.6Z" /></svg>}
      </button>
      <div id={menuId} hidden={!open} className="absolute right-0 top-12 z-40 flex w-64 flex-col gap-2 rounded-xl border border-line-2 bg-surface p-1.5 shadow-2xl">
        <SaveButton id={id} labelAdd={labelAdd} labelRemove={labelRemove} variant="item" />
        <HideButton id={id} lang={lang} variant="item" />
      </div>
    </div>
  );
}
