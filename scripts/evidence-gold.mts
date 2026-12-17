// Accuracy of the automatic field extraction (src/lib/evidence.ts) against the hand checks in src/config/verified.json.
// usage: npx tsx scripts/evidence-gold.mts <out_evidence.json> <in_evidence.json>
// Counts per field: correct, wrong, missed (AI said unknown where the rules state it), false positive (AI stated a value
// where the hand check found the rules silent), and how many AI "facts" failed the code checks (quote not in the text…).
import fs from "node:fs";
import { checkEvidence, gateOf, type Evidence } from "../src/lib/evidence";

const [outF, inF] = process.argv.slice(2);
const got: Array<Evidence & { id: string }> = JSON.parse(fs.readFileSync(outF, "utf8"));
const input: Array<{ id: string; text: string }> = JSON.parse(fs.readFileSync(inF, "utf8"));
const gold = JSON.parse(fs.readFileSync("src/config/verified.json", "utf8")).promos as Record<string, { fields: Record<string, { value: unknown; status: string; unit?: string }> }>;

type R = { ok: number; wrong: number; missed: number; fp: number; silentOk: number };
const stat: Record<string, R> = {};
const bump = (k: string, w: keyof R) => { (stat[k] ??= { ok: 0, wrong: 0, missed: 0, fp: 0, silentOk: 0 })[w]++; };
const wrongs: string[] = [];
let reviewed = 0, quoteFail = 0, facts = 0;
const gates: Record<string, number> = {};

const formMap = (x: unknown) => (x === "token" ? "cash" : x === "futures_bonus" ? "voucher" : x);
const num = (x: unknown) => (x && typeof x === "object" && "amount" in (x as object) ? (x as { amount: number }).amount : typeof x === "number" ? x : undefined);
const near = (a?: number, b?: number) => a !== undefined && b !== undefined && Math.abs(a - b) <= Math.max(0.01, Math.abs(b) * 0.01);

for (const e of got) {
  const text = input.find((i) => i.id === e.id)?.text ?? "";
  const c = checkEvidence(e, text);
  const g0 = gateOf(c, !e.id.startsWith("tg:"));
  gates[g0.gate] = (gates[g0.gate] ?? 0) + 1;
  for (const i of c.issues) if (/quote not found/.test(i.why)) quoteFail++;
  for (const k of Object.keys(e)) { const f = (e as unknown as Record<string, { s?: string }>)[k]; if (f && typeof f === "object" && f.s === "fact") facts++; }
  reviewed++;
  const g = gold[e.id]?.fields ?? {};
  const ev = c.ev;
  const pairs: Array<[string, unknown, { v: unknown; s: string } | Array<{ v: unknown; s: string }>]> = [
    ["ends", g.ends, ev.ends], ["adMax", g.adMax, [ev.adMax, ev.perUserMax]], ["pool", g.pool, ev.pool], ["winners", g.winners, ev.winners],
    ["rewardForm", g.rewardForm, ev.rewardForm], ["minDeposit", g.minDeposit, ev.minDeposit], ["kyc", g.kyc, ev.kyc],
    ["ua", g.ua, ev.ua], ["eu", g.eu, ev.eu],
  ];
  for (const [k, gf0, evf] of pairs) {
    const gf = gf0 as { value: unknown; status: string } | undefined;
    if (!gf) continue;
    const cands = (Array.isArray(evf) ? evf : [evf]).filter((f) => f.s === "fact" || f.s === "calc");
    const goldKnown = gf.status === "fact" && gf.value !== null && gf.value !== "unknown";
    if (!goldKnown) {
      // rules silent per the hand check; for countries "unknown"/"review" both mean not stated
      if (cands.length && !(k === "kyc" && cands[0].v === false)) { bump(k, "fp"); wrongs.push(`${e.id} ${k}: AI ${JSON.stringify(cands[0].v)} · hand: not stated`); }
      else bump(k, "silentOk");
      continue;
    }
    if (!cands.length) { bump(k, "missed"); continue; }
    const match = cands.some((f) => {
      if (k === "ends") return Math.abs(Date.parse(String(f.v)) - Date.parse(String(gf.value))) <= 3600_000;
      if (k === "rewardForm") return formMap(f.v) === gf.value || (gf.value === "mixed" && f.v === "mixed");
      if (k === "kyc") return f.v === gf.value;
      if (k === "ua" || k === "eu") return f.v === gf.value;
      return near(num(f.v), num(gf.value));
    });
    bump(k, match ? "ok" : "wrong");
    if (!match) wrongs.push(`${e.id} ${k}: AI ${JSON.stringify(cands.map((f) => f.v))} · hand ${JSON.stringify(gf.value)}`);
  }
}
console.log(`promos ${reviewed} of ${input.length} answered · AI facts ${facts} · quotes not found in the text ${quoteFail} · gates ${JSON.stringify(gates)}`);
console.log("field        correct wrong missed falsePos silentOk  accuracy(on stated)");
let T: R = { ok: 0, wrong: 0, missed: 0, fp: 0, silentOk: 0 };
for (const [k, r] of Object.entries(stat)) {
  const n = r.ok + r.wrong + r.missed;
  console.log(`${k.padEnd(12)} ${String(r.ok).padStart(7)} ${String(r.wrong).padStart(5)} ${String(r.missed).padStart(6)} ${String(r.fp).padStart(8)} ${String(r.silentOk).padStart(8)}  ${n ? Math.round((r.ok / n) * 100) + "%" : "-"}`);
  for (const w of Object.keys(T) as Array<keyof R>) T[w] += r[w];
}
const n = T.ok + T.wrong + T.missed;
console.log(`TOTAL        ${T.ok} correct · ${T.wrong} wrong · ${T.missed} missed · ${T.fp} false positives (of ${T.fp + T.silentOk} silent) · accuracy ${Math.round((T.ok / n) * 100)}% · wrong-rate ${Math.round((T.wrong / (T.ok + T.wrong || 1)) * 100)}%`);
for (const w of wrongs) console.log("  ✗ " + w);
