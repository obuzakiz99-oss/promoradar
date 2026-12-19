"use client";
import { useEffect } from "react";

/**
 * What visitors DO on the site (owner 27.11: "немає трекінгу як користуються"), counted as GoatCounter events — no cookies,
 * no ids, nothing personal; the owner sees totals per event on promoradar.goatcounter.com:
 *  out/<host>               — a click to an exchange / outside site ("Взяти участь", Telegram …)
 *  promo/<join|ref|source>/<slug> — the same click made from a promo page: which promo, and which button
 *  open/<section>/<slug>    — a promo page opened from a card elsewhere on the site (home, promos, exchange page …)
 *  click/<section>/<label>  — buttons, tabs, filter chips, FAQ items (numbers stripped: "Бонуси 13" → "Бонуси")
 *  search/<section>/<text>  — what people look for in the site's search boxes (short, letters and digits only)
 *  calc/<section>           — someone typed an amount into a calculator (once per page view)
 *  stay/<section>           — the page stayed open and visible 30 s (views minus these ≈ who left at once)
 *  select/<section>/<field>/<value> — a drop-down choice (country, exchange, sort), codes only
 */
type GC = { count: (o: { path: string; title?: string; event: boolean }) => void };
/** "/promoradar/uk/p/13t27je-toobit-tuesday-…/" → "13t27je-toobit-tuesday-…" (cut to fit GoatCounter's path), else undefined */
const promoSlug = (path: string) => /\/p\/([a-z0-9-]+)\/?$/.exec(path)?.[1].slice(0, 70);

export function Track() {
  useEffect(() => {
    const gc = () => (window as unknown as { goatcounter?: GC }).goatcounter;
    const section = () => location.pathname.split("/").filter(Boolean)[1] ?? "home";
    const recent = new Map<string, number>();
    const send = (path: string, title?: string) => {
      if ((window as unknown as { __prBot?: number }).__prBot) return;   // automated browser (layout BOT_GUARD) — not a visitor
      const now = Date.now();
      if ((recent.get(path) ?? 0) > now - 2000) return;   // double clicks / re-renders count once
      recent.set(path, now);
      try { gc()?.count({ path: path.slice(0, 120), title: title?.slice(0, 80), event: true }); } catch { /* counter blocked — fine */ }
    };
    const clean = (s: string) => s.replace(/\s+/g, " ").replace(/[\d.,%$+−-]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 40);

    const onClick = (e: MouseEvent) => {
      const t = e.target as Element | null;
      if (!t?.closest) return;
      const a = t.closest("a[href]") as HTMLAnchorElement | null;
      if (a) {
        try {
          const u = new URL(a.href, location.href);
          const external = /^https?:$/.test(u.protocol) && u.host !== location.host;
          // 17.12 (audit §4): WHICH promo — outside clicks from a promo page as promo/<join|ref|source>/<slug>, and promo pages
          // opened from inside the site as open/<section it was opened from>/<slug>, so the owner sees which cards and
          // which promos lead to the exchanges (the slug is public: it is the page address itself)
          const here = promoSlug(location.pathname);
          if (external && here) {
            const kind = /\bsponsored\b/.test(a.rel) ? "ref" : a.classList.contains("btn-primary") ? "join" : "source";
            send(`promo/${kind}/${here}`);
          }
          const target = !external && u.host === location.host ? promoSlug(u.pathname) : undefined;
          if (target && target !== here) send(`open/${section()}/${target}`);
          if (external) send(`out/${u.host.replace(/^www\./, "")}`, `${section()}: ${clean(a.textContent ?? "")}`);
          // 17.12 (PRO brief §8): FREE → PRO steps — any link to the PRO page, and links marked data-cta
          else if (u.host === location.host && (/\/pro\/?$/.test(u.pathname) || a.dataset.cta)) send(`cta/${section()}/${clean(a.dataset.cta || "pro")}`);
        } catch { /* bad href */ }
        return;
      }
      const b = t.closest("button, [role=tab], [role=option], summary") as HTMLElement | null;
      if (!b) return;
      const label = clean(b.getAttribute("aria-label") || b.textContent || "");
      if (/\p{L}/u.test(label)) send(`click/${section()}/${label}`);
    };
    const calcSeen = new Set<string>();
    const onChange = (e: Event) => {
      // 17.12 (phase 3 brief): drop-down choices — country, exchange, sort — as select/<section>/<field>/<value>
      // (option values are codes such as "UA" or "deadline", never typed text)
      const sel = e.target as HTMLSelectElement | null;
      if (sel?.tagName === "SELECT") {
        const field = clean(sel.getAttribute("aria-label") || sel.name || sel.id || "select");
        const v = sel.value.replace(/[^\p{L}\d_-]+/gu, "").slice(0, 20);
        if (v) send(`select/${section()}/${field}/${v}`);
        return;
      }
      const i = e.target as HTMLInputElement | null;
      if (!i || i.tagName !== "INPUT") return;
      if (i.type === "number") {
        const s = section();
        if (!calcSeen.has(s)) { calcSeen.add(s); send(`calc/${s}`); }
        return;
      }
      if (i.type === "search" || /пошук|поиск|search/i.test(i.placeholder || "")) {
        const q = i.value.toLowerCase().replace(/[^\p{L}\d ]+/gu, " ").replace(/\s+/g, " ").trim().slice(0, 30);
        if (q.length >= 2) send(`search/${section()}/${q}`);
      }
    };
    // "stay/<section>": the visitor kept the page open and visible for 30 s — page views minus these = who left at once
    let seen = 0, last = Date.now(), done = false, page = location.pathname;
    const tick = () => {
      if (location.pathname !== page) { page = location.pathname; seen = 0; done = false; last = Date.now(); return; }   // in-site navigation = a new page view
      if (done) return;
      if (document.visibilityState === "visible") seen += Date.now() - last;
      last = Date.now();
      if (seen >= 30_000) { done = true; send(`stay/${section()}`); }
    };
    const timer = window.setInterval(tick, 5000);
    const onVis = () => { tick(); last = Date.now(); };
    document.addEventListener("visibilitychange", onVis);
    document.addEventListener("click", onClick, true);
    document.addEventListener("change", onChange, true);
    // 17.12 (PRO brief §8): a form sent (the waitlist) — only that it happened, never what was typed
    const onSubmit = (e: Event) => { const f = e.target as HTMLFormElement | null; if (f?.dataset?.track) send(`submit/${section()}/${f.dataset.track}`); };
    document.addEventListener("submit", onSubmit, true);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", onVis); document.removeEventListener("click", onClick, true); document.removeEventListener("change", onChange, true); document.removeEventListener("submit", onSubmit, true); };
  }, []);
  return null;
}
