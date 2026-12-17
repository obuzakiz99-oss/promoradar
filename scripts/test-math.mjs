// Unit checks of the site's own maths: transpile the real TS modules and test them with hand-computed answers.
// usage: node scripts/test-math.mjs
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import ts from "typescript";

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "pr-math-"));
const load = async (rel, deps = {}) => {
  let src = fs.readFileSync(rel, "utf8");
  for (const [from, to] of Object.entries(deps)) src = src.replaceAll(from, to);
  const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
  const out = path.join(tmp, path.basename(rel).replace(/\.ts$/, ".mjs"));
  fs.writeFileSync(out, js);
  return import("file://" + out.replace(/\\/g, "/"));
};

let ok = 0, bad = 0;
const eq = (name, got, want, tol = 0.01) => {
  const pass = typeof want === "number" ? Math.abs(got - want) <= Math.max(Math.abs(want) * tol, 1e-6) : got === want;
  pass ? ok++ : bad++;
  console.log(`${pass ? "✓" : "✕"} ${name}: got ${typeof got === "number" ? +got.toFixed(4) : got}, want ${typeof want === "number" ? +want.toFixed(4) : want}`);
};

/* ---- hedge maths (src/lib/proscons.ts) ---- */
await load("src/lib/format.ts");   // proscons localizes numbers through it
const pc = await load("src/lib/proscons.ts", { '"./format"': '"./format.mjs"' });
const now = Date.UTC(2026, 10, 5);
const p = { id: "t", exchange: "gate", token: "KOR", name: "KOR", start: now - 86400e3, end: now + 28 * 86400e3, status: "live", pools: [], url: "" };
const pool = { stake: "KOR", apr: 1000, maxStake: 500000 };
const hedge = { KOR: { perps: [{ ex: "MEXC", fundingApr: -43.8 }, { ex: "Gate", fundingApr: -60 }], spotDepthUsd: 2000 } };
const h = pc.hedgeCalc(pool, p, hedge, 1000, now, 2900);
// cost = 2·(0.3 + 2·1000/2000) + 0.3 = 2.9 %; hedged = (1000 − 43.8 − 2.9·365/28) / (1 + 1/HEDGE_LEV): the short's margin is capital too
eq("hedge picks best funding venue", h.venue, "MEXC");
eq("round-trip cost %", h.costPct, 2.9);
eq("hedged APR", h.hedgedApr, (1000 - 43.8 - (2.9 * 365) / 28) / (1 + 1 / pc.HEDGE_LEV));
// sensible = (Y/2 − 0.9)·depth/4, Y = (1000 − 43.8)·28/365 = 73.35 → 17 889 → capped at 2 900
eq("sensible size capped by max stake", h.sensibleUsd, 2900);
const h2 = pc.hedgeCalc(pool, p, hedge, 1000, now);
eq("sensible size uncapped", h2.sensibleUsd, (((1000 - 43.8) * 28 / 365) / 2 - 0.9) * 2000 / 4);
eq("stable stake needs no hedge", pc.hedgeCalc({ stake: "USDT", apr: 5 }, p, hedge, 1000, now).needed, false);
eq("no perp → impossible", pc.hedgeCalc({ stake: "ZZZ", apr: 50 }, p, hedge, 1000, now).possible, false);

/* ---- reward parsing (src/lib/parse.ts) ---- */
const parse = await load("src/lib/parse.ts");
const R = (s) => parse.parseReward(s);
eq("parse $10M", R("Compete to Win Up to $10M!").usd, 10e6);
eq("parse 1,670,000 CT", R("Trade to Share 1,670,000 CT").amount, 1670000);
eq("parse prefers USD pool over per-user", R("Share 400,000 USDC, up to 8%").usd, 400000);
eq("parse 2.5 Million USD1", R("Plus Up to 2.5 Million USD1 for New Holdings").usd, 2.5e6);
eq("entry condition is not a prize", R("5% base APR: futures balance of 100+ USDT, no position needed"), undefined);
eq("year is not an amount", R("WSOT 2026 is here"), undefined);
eq("classify competition", parse.classify("KuCoin PROOF Futures Showdown: Win Your Share of 560,000 USDT!"), "competition");
eq("classify withdrawal notice is not promo", parse.isPromo("Resumption of Deposit and Withdrawal Services for the NEAR Network"), false);

/* ---- calculators (formulas mirrored from the components, checked against first principles) ---- */
// Launchpool profit: $1000 in a 1006% pool of a $0.0057 token, max 500k tokens, 28.9 days
{
  const price = 0.0057, apr = 1006.17, days = 28.9, maxStake = 500000;
  let coins = 1000 / price; if (coins > maxStake) coins = maxStake;
  const profit = coins * price * apr / 100 / 365 * days;
  eq("launchpool profit $1000 (uncapped)", profit, 1000 * 10.0617 * 28.9 / 365);
  let c2 = 10000 / price; const capped = c2 > maxStake; if (capped) c2 = maxStake;
  eq("launchpool $10k is capped at max stake", c2 * price, 2850);
}
// short liquidation (isolated): equity = margin − N·u = mmr·N·(1+u) → u = (1/L − mmr)/(1 + mmr)
{
  const L = 3, mmr = 0.005;
  const exact = (1 / L - mmr) / (1 + mmr);
  const src = fs.readFileSync("src/components/HedgeCalculator.tsx", "utf8");
  eq("HedgeCalculator uses exact liquidation formula", src.includes("(1 / c.leverage - c.mmr / 100) / (1 + c.mmr / 100)"), true);
  // check: at the liquidation price equity equals maintenance margin
  const N = 1000, u = exact;
  eq("equity at liq = maintenance margin", N / L - N * u, mmr * N * (1 + u));
}

/* ---- manual verification layer (src/lib/verified.ts, 17.12) ---- */
{
  const V = await load("src/lib/verified.ts");
  const file = JSON.parse(fs.readFileSync("src/config/verified.json", "utf8"));
  eq("verified.json passes validation", V.validate(file).length, 0);
  const NOW = Date.parse("2026-12-18T00:00:00Z");
  const promo = (geo, extra = {}) => ({ id: "x:1", venue: { id: "x", name: "X" }, title: "t", url: "https://x.com/a", category: "bonus", publishedAt: 0, meta: { geo, perUser: { amount: 100, unit: "USDT", text: "" } }, ...extra });
  const det = (region) => ({ blocks: [], at: 0, facts: region ? [{ k: "region", text: region }] : [] });
  const pol = { version: 1, policy: { ttlDays: { default: 14, byField: { ua: 30 }, byType: { earn: { estimate: 3 } } } }, promos: {} };
  const rec = (p, d, fields) => ({ ...pol, promos: { [p.id]: { fields: Object.fromEntries(Object.entries(fields).map(([k, f]) => [k, { checked: "2026-12-17", method: "official_rules_read", by: "claude", source: "https://x.com/a", fp: V.fingerprints(p, d)[k], ...f }])) } } });

  // automatic data never says "available"
  eq("auto: UA listed as included → review, not available", V.autoElig(promo({ inc: ["UA"] }), "UA"), "review");
  eq("auto: no geo → unknown", V.autoElig(promo(undefined), "UA"), "unknown");
  eq("auto: noUA → unavailable", V.autoElig(promo({ noUA: true }), "UA"), "unavailable");

  // a manual field overrides only itself
  const p1 = promo(undefined), d1 = det();
  const m1 = V.mergePromo(p1, d1, rec(p1, d1, { adMax: { value: 50, status: "fact", quote: "q" } }), NOW);
  eq("manual adMax wins", m1.adMax.value, 50);
  eq("…and keeps the automatic value", m1.adMax.auto, 100);
  eq("other fields stay automatic", m1.ends.from, "auto");

  // "available" without a quote is downgraded
  const m2 = V.mergePromo(p1, d1, rec(p1, d1, { ua: { value: "available", status: "fact" } }), NOW);
  eq("available without quote → review", m2.ua.value, "review");
  const m3 = V.mergePromo(p1, d1, rec(p1, d1, { ua: { value: "available", status: "fact", quote: "Users from Ukraine are eligible" } }), NOW);
  eq("available with fact+source+quote → available", m3.ua.value, "available");
  eq("…source level 3 (Claude-read), not owner", m3.ua.level, 3);

  // the automatic data finds a restriction → the stricter status wins, flagged as conflict
  const p4 = promo({ noUA: true }), d4 = det("Not available in Ukraine");
  const f4 = rec(p4, d4, { ua: { value: "available", status: "fact", quote: "q" } });
  const m4 = V.mergePromo(p4, d4, f4, NOW);
  eq("auto restriction beats manual available", m4.ua.value, "unavailable");
  eq("…flagged conflict", m4.ua.flags.includes("conflict"), true);

  // a change in the region text flags ONLY the country fields
  const p5 = promo(undefined), d5a = det("Global"), d5b = det("Excluded: Ukraine, Russia");
  const f5 = rec(p5, d5a, { ua: { value: "unknown", status: "unknown" }, adMax: { value: 100, status: "fact", quote: "q" } });
  const m5 = V.mergePromo(p5, d5b, f5, NOW);
  eq("region text changed → ua flagged changed", m5.ua.flags.includes("changed"), true);
  eq("…adMax untouched", m5.adMax.flags.length, 0);
  eq("changed country never becomes available", m5.ua.value === "available", false);

  // a changed source for a non-country field shows the new automatic value, the manual one is kept
  const p6a = promo(undefined), p6b = promo(undefined, { meta: { perUser: { amount: 300, unit: "USDT", text: "" } } });
  const f6 = rec(p6a, d1, { adMax: { value: 100, status: "fact", quote: "q" } });
  const m6 = V.mergePromo(p6b, d1, f6, NOW);
  eq("adMax changed → new automatic value shown", m6.adMax.value, 300);
  eq("…manual kept for review", m6.adMax.manual?.value, 100);

  // expiry by field and by type
  eq("ttl by field", V.ttlFor(pol, "ua", "bonus"), 30);
  eq("ttl by type", V.ttlFor(pol, "estimate", "earn"), 3);
  eq("ttl default", V.ttlFor(pol, "kyc", "bonus"), 14);
  const m7 = V.mergePromo(p1, d1, rec(p1, d1, { kyc: { value: true, status: "fact", quote: "q", checked: "2026-11-01" } }), NOW);
  eq("old check → expired, value still shown", m7.kyc.flags.includes("expired") && m7.kyc.value === true, true);

  // validation catches the dangerous mistakes
  const bad1 = { ...pol, promos: { a: { fields: { estimate: { value: 20, status: "fact", checked: "2026-12-17", method: "calc", by: "claude", source: "s" } } } } };
  eq("an estimate marked as fact is rejected", V.validate(bad1).length > 0, true);
  const bad2 = { ...pol, promos: { a: { fields: { ua: { value: "available", status: "fact", checked: "2026-12-17", method: "owner_confirmed", by: "claude", source: "s", quote: "q" } } } } };
  eq("owner_confirmed by Claude is rejected", V.validate(bad2).some((e) => /owner_confirmed/.test(e)), true);

  // metrics stay separate
  const m8 = V.mergePromo(p1, d1, pol, NOW);
  const c8 = V.completeness(p1, m8);
  eq("completeness counts unknown Ukraine as missing", c8.missing.includes("ua"), true);
  eq("source level of an automatic official page = 2", V.sourceLevel(p1, m8), 2);
  eq("eligibility is per country", JSON.stringify(V.eligibility(m8)), JSON.stringify({ ua: "unknown", eu: "unknown", us: "unknown" }));
}

/* ---- automatic evidence: code checks + publication gate (src/lib/evidence.ts, 17.12) ---- */
{
  const E = await load("src/lib/evidence.ts", { 'from "./ai-hand"': 'from "data:text/javascript,export const readHand=()=>new Map();export const textHash=(t)=>t;export const writeTodo=()=>{};"' });
  const NOW = Date.parse("2026-12-17T00:00:00Z");
  const U = { v: null, s: "unknown" };
  const base = () => Object.fromEntries(E.FIELDS.map((k) => [k, { ...U }]));
  const ev = (o) => ({ isPromo: true, kind: "competition", risks: [], contradictions: [], ...base(), ...o });
  const text = "Event period: 2026-12-10 00:00 to 2026-12-24 23:59 (UTC). The top 20 traders share 50,000 USDT. Rewards are Futures Coupons. Users in Ukraine may participate.";
  const q = (x) => ({ s: "fact", q: x });

  const c1 = E.checkEvidence(ev({ pool: { v: { amount: 50000, unit: "USDT" }, ...q("The top 20 traders share 50,000 USDT.") } }), text, NOW);
  eq("a real quote keeps the fact", c1.ev.pool.s, "fact");
  const c2 = E.checkEvidence(ev({ pool: { v: { amount: 80000, unit: "USDT" }, ...q("The pool is 80,000 USDT") } }), text, NOW);
  eq("an invented quote → needs_review", c2.ev.pool.s, "needs_review");
  eq("quote matching ignores case and spacing", E.quoteFound("the TOP 20   traders share 50,000 usdt", text), true);
  eq("a quote with … must match every part", E.quoteFound("Event period: 2026-12-10 … Futures Coupons", text), true);
  eq("…and fails if one part is made up", E.quoteFound("Event period: 2026-12-10 … paid in cash daily", text), false);

  const c3 = E.checkEvidence(ev({ ua: { v: "available", ...q("Rewards are Futures Coupons.") } }), text, NOW);
  eq("Ukraine available without a quote naming Ukraine → needs_review", c3.ev.ua.s, "needs_review");
  const c4 = E.checkEvidence(ev({ ua: { v: "available", ...q("Users in Ukraine may participate.") } }), text, NOW);
  eq("Ukraine available with a quote naming it → kept", c4.ev.ua.s, "fact");

  const c5 = E.checkEvidence(ev({ perUserMax: { v: { amount: 60000, unit: "USDT" }, s: "calc", n: "sum", q: "x" }, pool: { v: { amount: 50000, unit: "USDT" }, ...q("The top 20 traders share 50,000 USDT.") } }), text, NOW);
  eq("one person's max above the pool → needs_review", c5.ev.perUserMax.s, "needs_review");
  eq("…and it is critical", c5.issues.some((i) => i.critical), true);
  eq("…the pool itself is untouched", c5.ev.pool.s, "fact");
  const c6 = E.checkEvidence(ev({ perUserMax: { v: { amount: 50000, unit: "USDT" }, s: "calc", n: "n" }, pool: { v: { amount: 50000, unit: "USDT" }, ...q("The top 20 traders share 50,000 USDT.") }, winners: { v: 20, ...q("The top 20 traders share 50,000 USDT.") } }), text, NOW);
  eq("pool shared by 20 shown as one person's max → needs_review", c6.ev.perUserMax.s, "needs_review");
  const c7 = E.checkEvidence(ev({ starts: { v: "2026-12-24T00:00:00Z", ...q("Event period: 2026-12-10 00:00 to 2026-12-24 23:59 (UTC).") }, ends: { v: "2026-12-10T00:00:00Z", ...q("Event period: 2026-12-10 00:00 to 2026-12-24 23:59 (UTC).") } }), text, NOW);
  eq("end before start → needs_review", c7.ev.ends.s, "needs_review");
  const c8 = E.checkEvidence(ev({ kyc: { v: true, s: "calc" } }), text, NOW);
  eq("calc without arithmetic → needs_review", c8.ev.kyc.s, "needs_review");

  // gate: different requirements per kind
  const full = ev({ ends: { v: "2026-12-24T23:59:00Z", ...q("Event period: 2026-12-10 00:00 to 2026-12-24 23:59 (UTC).") }, pool: { v: { amount: 50000, unit: "USDT" }, ...q("The top 20 traders share 50,000 USDT.") },
    distribution: { v: "top_n", ...q("The top 20 traders share 50,000 USDT.") }, tasks: { v: "trade futures", s: "calc", n: "from rules" }, rewardForm: { v: "voucher", ...q("Rewards are Futures Coupons.") } });
  eq("competition with all core facts → ready", E.gateOf(E.checkEvidence(full, text, NOW), true, NOW).gate, "ready");
  eq("same promo from Telegram only → limited", E.gateOf(E.checkEvidence(full, text, NOW), false, NOW).gate, "limited");
  eq("competition without an end date → limited", E.gateOf(E.checkEvidence({ ...full, ends: { ...U } }, text, NOW), true, NOW).gate, "limited");
  const earn = ev({ kind: "earn", aprPct: { v: 5, s: "fact", q: "Flexible USDT at 5% APR." }, standing: { v: true, s: "calc", n: "flexible product" } });
  const earnText = "Flexible USDT at 5% APR.";
  eq("a number missing from its quote → needs_review", E.checkEvidence(ev({ kind: "earn", aprPct: { v: 8, s: "fact", q: "Flexible USDT at 5% APR." } }), earnText, NOW).ev.aprPct.s, "needs_review");
  eq("50000 is found as 50,000", E.numberInQuote(50000, "share 50,000 USDT"), true);
  eq("50000 is found as 50K", E.numberInQuote(50000, "a $50K pool"), true);
  eq("5 is not found inside 50,000", E.numberInQuote(5, "share 50,000 USDT"), false);
  eq("1.5 is found", E.numberInQuote(1.5, "about 1.5% APR"), true);
  eq("50 is not found inside 50,000", E.numberInQuote(50, "share 50,000 USDT"), false);
  eq("50 is found at the end of a sentence", E.numberInQuote(50, "max 50."), true);
  eq("earn needs a rate, not an end date → ready", E.gateOf(E.checkEvidence(earn, earnText, NOW), true, NOW).gate, "ready");
  eq("ended campaign → blocked", E.gateOf(E.checkEvidence(full, text, Date.parse("2027-01-05T00:00:00Z")), true, Date.parse("2027-01-05T00:00:00Z")).gate, "blocked");
  eq("critical contradiction → blocked", E.gateOf(E.checkEvidence({ ...full, contradictions: [{ text: "headline 100K, rules 50K", critical: true }] }, text, NOW), true, NOW).gate, "blocked");
  eq("minor contradiction → stays ready, listed for review", E.gateOf(E.checkEvidence({ ...full, contradictions: [{ text: "21 vs 22 days", critical: false }] }, text, NOW), true, NOW).gate, "ready");
  eq("not a promo → blocked", E.gateOf(E.checkEvidence({ ...full, isPromo: false }, text, NOW), true, NOW).gate, "blocked");
  eq("a % rate in an amount field → not applicable", E.checkEvidence(ev({ adMax: { v: { amount: 35, unit: "% APR" }, s: "calc", n: "x" } }), text, NOW).ev.adMax.s, "na");
  eq("table cell markers do not break a quote", E.quoteFound("APR | 8.11% | 30.42 %", "APR | §H§8.11% | §H§30.42 %"), true);
  eq("a broken AI field becomes unknown, not a crash", E.checkEvidence({ ...ev({}), kyc: undefined }, text, NOW).ev.kyc.s, "unknown");
}

console.log(`\nRESULT: ${ok} ok, ${bad} failed`);
fs.rmSync(tmp, { recursive: true, force: true });
