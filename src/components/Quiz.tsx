"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n";
import type { Venue } from "@/lib/types";
import { LEARN } from "@/lib/i18n-learn";
import { earnYear } from "@/lib/earn-calc";
import { aprText, num } from "@/lib/format";
import { VenueLogo } from "./VenueLogo";

export type QuizKind = "earn" | "fixed" | "newEarn" | "lp" | "lpMajor" | "bonus";
export interface QuizItem {
  key: string; kind: QuizKind; venue: Venue; title: string; apr?: number; capUsd?: number; days?: number; url: string; external: boolean;
  aprMax?: number; tierMax?: number;   // boosted rate on the first tierMax coins (Bitget USDT: 5,5 % up to 300K, 3,5 % above)
  minUsd?: number;                     // smallest amount that earns anything (Infinity = there is a minimum we can't price)
  locked?: boolean;                    // fixed term: the money can't be taken out any time
}

const PLAN: Record<string, QuizKind[]> = {
  "none:short": ["earn", "lp", "fixed"], "none:month": ["earn", "lp", "fixed"], "none:long": ["fixed", "earn", "lp"],
  "some:short": ["lp", "earn", "lpMajor"], "some:month": ["lp", "lpMajor", "earn"], "some:long": ["lp", "fixed", "lpMajor"],
  "high:short": ["lpMajor", "lp", "earn"], "high:month": ["lpMajor", "lp", "fixed"], "high:long": ["lpMajor", "lp", "fixed"],
};

/** The amount that goes in (capped by the offer's per-user limit). */
const putOf = (it: QuizItem, amount: number) => Math.min(amount, it.capUsd ?? Infinity);
/** The yearly rate this amount really earns — the boosted tier counts (audit 07.12: the same formula as Earn and EasyEarn). */
const rateOf = (it: QuizItem, amount: number) => {
  const put = putOf(it, amount);
  return it.apr && put > 0 ? (earnYear({ apr: it.apr, aprMax: it.aprMax, tierMax: it.tierMax }, put) / put) * 100 : it.apr;
};

/* audit 07.12 (wave 3): neutral hovers and links; result lines 14px; lime stays on progress and the APR */
export function Quiz({ lang, items, startHref, earnHref }: { lang: Locale; items: QuizItem[]; startHref: string; earnHref: string }) {
  const Q = LEARN[lang].quiz;
  const [ans, setAns] = useState<Record<string, string>>({});
  const step = Q.q.findIndex((q) => !ans[q.id]);
  const done = step === -1;
  // the beginner hub counts the quiz as passed once it has a result
  useEffect(() => { if (done) { try { localStorage.setItem("pr:learn:quiz", "1"); } catch { /* blocked storage */ } } }, [done]);
  // keyboard / screen-reader users land on the new question and on the result (audit 14.11: focus fell to <body>)
  const head = useRef<HTMLHeadingElement>(null);
  const answered = Object.keys(ans).length;
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } head.current?.focus(); }, [answered]);

  const amount = Number(ans.amount ?? 100);
  const picks = useMemo(() => {
    if (!done) return [];
    // audit 07.12: the answers were ignored — "up to $100" got a Launchpool with a 5 000 USDT minimum, "withdraw any time" a
    // fixed deposit. Now: nothing with a minimum above the amount, nothing locked for "any time", and for beginners (no account /
    // "don't want to lose anything") no Launchpool with a minimum. DeFi and hedging are never in the quiz (exchange Earn only).
    const beginner = ans.account === "no" || ans.risk === "none";
    const fits = (x: QuizItem) => !((x.minUsd ?? 0) > amount) && !(ans.term === "short" && x.locked)
      && !(beginner && (x.kind === "lp" || x.kind === "lpMajor") && x.minUsd);
    const fit = items.filter(fits);
    // a fixed deposit is offered for its "higher rate, locked" — one that pays less than flexible for this amount is left out
    // (audit 07.12: Bitget 14-day 3,2 % came up next to flexible 10,1 %)
    const flex = Math.max(0, ...fit.filter((x) => x.kind === "earn").map((x) => rateOf(x, amount) ?? 0));
    const ok = fit.filter((x) => x.kind !== "fixed" || (rateOf(x, amount) ?? 0) > flex).sort((a, b) => (rateOf(b, amount) ?? 0) - (rateOf(a, amount) ?? 0));
    // flexible Earn closes every list: when the filters leave fewer than 3, the simple default fills the gap
    const order: QuizKind[] = [...(ans.account === "no" ? (["bonus", "newEarn"] as QuizKind[]) : []), ...PLAN[`${ans.risk}:${ans.term}`], "earn"];
    const out: QuizItem[] = [], usedVenue = new Set<string>();
    for (const kind of order) {
      const it = ok.find((x) => x.kind === kind && !usedVenue.has(x.venue.id) && !out.includes(x)) ?? ok.find((x) => x.kind === kind && !out.includes(x));
      if (it) { out.push(it); usedVenue.add(it.venue.id); }
      if (out.length === 3) break;
    }
    return out;
  }, [done, ans, items, amount]);

  // income for a month, or for the whole term when the offer is shorter (e.g. a 2-day new-user deposit)
  const income = (it: QuizItem) => { const r = rateOf(it, amount); return r ? (putOf(it, amount) * r) / 100 * Math.min(it.days ?? 30, 30) / 365 : undefined; };
  // number format follows the page language (audit 07.12: "$3.29" on /uk/)
  const money = (x: number) => `$${num(x, lang, x >= 10 ? 0 : 2)}`;

  if (!done) {
    const q = Q.q[step];
    return (
      <div className="card mt-8 p-6 hover:transform-none sm:p-8">
        <div className="flex gap-1.5" aria-hidden="true">{Q.q.map((x, i) => <span key={x.id} className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-lime" : "bg-white/10"}`} />)}</div>
        <h2 ref={head} tabIndex={-1} className="mt-6 text-xl font-bold focus:outline-none sm:text-2xl"><span className="sr-only">{({ uk: `Питання ${step + 1} з ${Q.q.length}: `, en: `Question ${step + 1} of ${Q.q.length}: `, ru: `Вопрос ${step + 1} из ${Q.q.length}: ` } as const)[lang]}</span>{q.text}</h2>
        <div className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {q.opts.map(([v, label]) => (
            <button key={v} type="button" onClick={() => setAns((s) => ({ ...s, [q.id]: v }))}
              className="flex h-14 items-center rounded-xl border border-line bg-white/[0.02] px-5 text-left font-bold text-ink-2 transition hover:border-line-2 hover:bg-white/5 hover:text-ink">
              {label}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <h2 ref={head} tabIndex={-1} className="text-2xl font-bold tracking-tight focus:outline-none">{Q.result}</h2>
      {ans.account === "no" && <a href={startHref} className="mt-3 inline-block text-sm font-bold text-ink underline decoration-line-2 underline-offset-4 hover:decoration-ink">{Q.noAccount}</a>}
      {/* audit 07.12: when nothing fits, the honest default for any amount instead of "come back tomorrow" */}
      {picks.length === 0 ? (
        <a href={earnHref} className="card mt-5 flex flex-col gap-1 p-5 lg:max-w-[calc(50%-0.375rem)]">
          <span className="font-bold">{Q.fallback[0]}</span>
          <span className="text-sm text-ink-2">{Q.fallback[1]}</span>
        </a>
      ) : (
        <div className="mt-5 grid gap-3 lg:grid-cols-2">
          {picks.map((it) => {
            const m = income(it), r = rateOf(it, amount);
            return (
              <a key={it.key} href={it.url} {...(it.external ? { target: "_blank", rel: "noopener" } : {})} className="card flex flex-wrap items-center gap-x-4 gap-y-2 p-5 sm:flex-nowrap">
                <VenueLogo v={it.venue} size={42} />
                <div className="min-w-0 flex-1">
                  <div className="font-bold">{it.title}</div>
                  <div className="mt-0.5 text-sm text-ink-2">{Q.why[it.kind]}</div>
                </div>
                <div className="w-full pl-[58px] sm:w-auto sm:shrink-0 sm:pl-0 sm:text-right">
                  {r !== undefined && <div className="font-mono text-xl font-bold text-lime">{aprText(r, lang)}</div>}
                  {m !== undefined && <div className="font-mono text-sm text-ink-2">≈ +{money(m)} {it.days && it.days < 30 ? Q.perDays.replace("{d}", String(it.days)) : Q.perMonth}</div>}
                </div>
              </a>
            );
          })}
        </div>
      )}
      <button type="button" onClick={() => setAns({})} className="btn btn-ghost mt-6 h-11 px-5 text-sm">↺ {Q.again}</button>
    </div>
  );
}
