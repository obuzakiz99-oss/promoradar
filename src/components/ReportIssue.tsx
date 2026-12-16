"use client";
import { useState } from "react";
import type { Locale } from "@/lib/i18n";

/**
 * "Report incorrect information" (16.12, ChatGPT brief §10): the reader picks what is wrong, adds a note, and the
 * report opens in Telegram as a ready message to the owner (t.me/<user>?text=…). No form backend, nothing stored here.
 * The flag is inline: importing the server-side Icon set into this client component broke the dev client bundle.
 */
type Why = "ended" | "amount" | "country" | "link" | "terms" | "gone" | "other";
const WHY: Why[] = ["ended", "amount", "country", "link", "terms", "gone", "other"];
const T: Record<Locale, { open: string; title: string; why: Record<Why, string>; note: string; send: string; copy: string; copied: string; privacy: string; msg: string }> = {
  uk: {
    open: "Повідомити про помилку", title: "Що не так з цією акцією?",
    why: { ended: "Акція вже завершилась", amount: "Неправильна сума винагороди", country: "Неправильна доступність за країнами", link: "Офіційне посилання не працює", terms: "Умови змінились", gone: "Акції більше немає на біржі", other: "Інше" },
    note: "Деталі (необовʼязково)", send: "Надіслати в Telegram", copy: "Скопіювати текст", copied: "Скопійовано", privacy: "Відкриється Telegram з готовим повідомленням. Сайт нічого не зберігає.", msg: "Помилка на PromoRadar",
  },
  en: {
    open: "Report incorrect information", title: "What is wrong with this promo?",
    why: { ended: "The promo has ended", amount: "The reward amount is wrong", country: "Country eligibility is wrong", link: "The official link is broken", terms: "The terms have changed", gone: "The promo is no longer on the exchange", other: "Something else" },
    note: "Details (optional)", send: "Send via Telegram", copy: "Copy text", copied: "Copied", privacy: "Telegram opens with a ready message. The site stores nothing.", msg: "PromoRadar error report",
  },
  ru: {
    open: "Сообщить об ошибке", title: "Что не так с этой акцией?",
    why: { ended: "Акция уже закончилась", amount: "Неверная сумма награды", country: "Неверная доступность по странам", link: "Официальная ссылка не работает", terms: "Условия изменились", gone: "Акции больше нет на бирже", other: "Другое" },
    note: "Подробности (необязательно)", send: "Отправить в Telegram", copy: "Скопировать текст", copied: "Скопировано", privacy: "Откроется Telegram с готовым сообщением. Сайт ничего не хранит.", msg: "Ошибка на PromoRadar",
  },
};

export function ReportIssue({ lang, contact, title, href }: { lang: Locale; contact: string; title: string; href: string }) {
  const L = T[lang];
  const [open, setOpen] = useState(false);
  const [why, setWhy] = useState<Why>("ended");
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState(false);
  const text = `${L.msg}\n${title}\n${href}\n— ${L.why[why]}${note.trim() ? `\n${note.trim().slice(0, 600)}` : ""}`;
  const tg = `${contact}${contact.includes("?") ? "&" : "?"}text=${encodeURIComponent(text)}`;

  if (!open) return (
    <button type="button" onClick={() => setOpen(true)} className="inline-flex h-11 items-center gap-1.5 text-sm font-bold text-ink-3 hover:text-ink">
      <svg className="inline-block size-[1.1em] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 22V4m0 0s1-1 4-1 5 2 8 2 4-1 4-1v10s-1 1-4 1-5-2-8-2-4 1-4 1" /></svg> {L.open}
    </button>
  );
  return (
    <div className="w-full rounded-2xl border border-line bg-white/[0.02] p-4">
      <h3 className="text-sm font-bold text-ink">{L.title}</h3>
      <div className="mt-3 grid gap-1.5 sm:grid-cols-2" role="radiogroup" aria-label={L.title}>
        {WHY.map((w) => (
          <label key={w} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3 text-sm ${why === w ? "border-lime/60 bg-white/5 text-ink" : "border-line text-ink-2 hover:text-ink"}`}>
            <input type="radio" name="report-why" value={w} checked={why === w} onChange={() => setWhy(w)} className="accent-current" />
            {L.why[w]}
          </label>
        ))}
      </div>
      <label className="mt-3 block text-sm text-ink-3">
        {L.note}
        <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={600}
          className="mt-1 block w-full rounded-xl border border-line bg-surface p-2.5 text-sm text-ink" />
      </label>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <a href={tg} target="_blank" rel="noopener" className="inline-flex h-11 items-center rounded-xl bg-lime px-4 text-sm font-bold text-on-accent">{L.send}</a>
        <button type="button" className="inline-flex h-11 items-center rounded-xl border border-line px-3.5 text-sm font-bold text-ink-2 hover:text-ink"
          onClick={async () => { try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* blocked */ } }}>
          {copied ? `✓ ${L.copied}` : L.copy}
        </button>
      </div>
      <p className="mt-2 text-xs text-ink-3">{L.privacy}</p>
    </div>
  );
}
