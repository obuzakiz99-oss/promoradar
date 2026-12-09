"use client";
import { useEffect, useState, useSyncExternalStore, type MouseEvent as RME } from "react";

/**
 * Hidden promos (audit 12.11: "not for me" next to the ★): kept in localStorage per browser, like saved ones.
 * The feed leaves them out and offers "show hidden" so nothing is lost for good.
 */
const KEY = "pr:hidden";
const EVT = "pr:hidden-change";

let cache: { raw: string | null; ids: string[] } = { raw: null, ids: [] };
function snapshot(): string[] {
  let raw: string | null = null;
  try { raw = localStorage.getItem(KEY); } catch { /* blocked */ }
  if (raw !== cache.raw) { let ids: string[] = []; try { ids = JSON.parse(raw || "[]"); } catch { /* bad json */ } cache = { raw, ids }; }
  return cache.ids;
}
const EMPTY: string[] = [];
function subscribe(cb: () => void) {
  window.addEventListener(EVT, cb);
  window.addEventListener("storage", cb);
  return () => { window.removeEventListener(EVT, cb); window.removeEventListener("storage", cb); };
}
export function useHidden(): string[] {
  return useSyncExternalStore(subscribe, snapshot, () => EMPTY);
}
export function toggleHidden(id: string) {
  const ids = snapshot();
  const next = ids.includes(id) ? ids.filter((x) => x !== id) : [id, ...ids].slice(0, 500);
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* blocked */ }
  window.dispatchEvent(new Event(EVT));
}
export function clearHidden() {
  try { localStorage.removeItem(KEY); } catch { /* blocked */ }
  window.dispatchEvent(new Event(EVT));
}

const TX = {
  uk: { hide: "Приховати", show: "Повернути в стрічку" },
  en: { hide: "Hide", show: "Show in the feed again" },
  ru: { hide: "Скрыть", show: "Вернуть в ленту" },
} as const;

export function HideButton({ id, lang, size = "sm", variant = "icon" }: { id: string; lang: "uk" | "en" | "ru"; size?: "sm" | "lg"; variant?: "icon" | "item" }) {
  const hidden = useHidden().includes(id);
  const label = hidden ? TX[lang].show : TX[lang].hide;
  const onClick = (e: RME<HTMLButtonElement>) => {
    e.preventDefault(); e.stopPropagation();
    // the card disappears: keep keyboard focus in the list (next card's link, else the previous one)
    const card = e.currentTarget.closest("article");
    const near = (card?.nextElementSibling ?? card?.previousElementSibling)?.querySelector<HTMLElement>("h3 a, a");
    toggleHidden(id);
    if (!hidden) window.dispatchEvent(new CustomEvent("pr:hidden-toast", { detail: id }));
    if (!hidden && near) setTimeout(() => near.focus(), 0);
  };
  const eye = (cls: string) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {hidden
        ? <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
        : <path d="M10.7 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-2.2 3.2M6.6 6.6C3.9 8.4 2 12 2 12s3.5 7 10 7c1.9 0 3.6-.6 5-1.4M9.9 9.9a3 3 0 0 0 4.2 4.2M2 2l20 20" />}
    </svg>
  );
  // audit 07.12 (wave 3): on a promo card «Приховати» is a line in the card's «⋯» menu (CardMenu)
  if (variant === "item") return (
    <button type="button" onClick={onClick} aria-pressed={hidden} aria-label={label}
      className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-bold text-ink hover:bg-white/5 focus-visible:bg-white/5">
      <span className="text-ink-3">{eye("size-5")}</span>{label}
    </button>
  );
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={hidden}
      title={label}
      aria-label={label}
      className={`relative z-10 grid ${size === "lg" ? "size-12" : "size-11"} place-items-center rounded-lg border transition-colors after:absolute after:-inset-1 after:content-[''] ${hidden ? "border-line-2 bg-white/10 text-ink" : "border-line bg-white/[0.02] text-ink-3 hover:border-line-2 hover:text-ink"}`}
    >
      {eye(size === "lg" ? "size-5" : "size-4")}
    </button>
  );
}

const TOAST = {
  uk: { done: "Акцію приховано", undo: "Скасувати" },
  en: { done: "Promo hidden", undo: "Undo" },
  ru: { done: "Акция скрыта", undo: "Отменить" },
} as const;

/** audit 23.11: a hidden card just vanished, the only way back was a tiny line near the filters — offer undo right away. */
export function HideToast({ lang }: { lang: "uk" | "en" | "ru" }) {
  const [id, setId] = useState<string | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const on = (e: Event) => { setId((e as CustomEvent<string>).detail); clearTimeout(timer); timer = setTimeout(() => setId(null), 6000); };
    window.addEventListener("pr:hidden-toast", on);
    return () => { window.removeEventListener("pr:hidden-toast", on); clearTimeout(timer); };
  }, []);
  if (!id) return null;
  return (
    <div role="status" className="fixed inset-x-4 bottom-20 z-50 mx-auto flex max-w-sm items-center justify-between gap-3 rounded-2xl border border-line-2 bg-surface px-4 py-2 text-sm font-bold text-ink shadow-xl sm:bottom-6">
      <span>{TOAST[lang].done}</span>
      <button type="button" className="min-h-11 rounded-lg px-3 font-bold text-lime hover:bg-white/5" onClick={() => { if (snapshot().includes(id)) toggleHidden(id); setId(null); }}>{TOAST[lang].undo}</button>
    </div>
  );
}
