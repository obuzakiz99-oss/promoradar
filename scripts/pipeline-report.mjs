// Private quality report of the promo pipeline (owner 17.12, phase 10) + field change history (phase 6).
// Runs on the owner's laptop after every scripts/auto-assess.py pass; writes ONLY outside the repo (the repo is public):
//   <work>/report.html            — what is new, ready / limited / blocked and why, changed conditions, AI failures
//   <work>/evidence-history.json  — previous value of every extracted field, so a change is visible with its old value
// usage: node scripts/pipeline-report.mjs <repoDir> <workDir>
// Needs Node ≥ 23 (runs src/lib/evidence.ts directly with type stripping).
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";

const [repo, work] = process.argv.slice(2);
if (!repo || !work) { console.error("usage: node scripts/pipeline-report.mjs <repoDir> <workDir>"); process.exit(1); }
const NOW = Date.now();
const SITE = (process.env.SITE_URL || "https://promoradar.xyz") + "/api/promos.json";

// the site's own checks, loaded from the repo (the ai-hand import is replaced: the report reads the files itself)
const tmp = path.join(work, "report-lib");
fs.mkdirSync(tmp, { recursive: true });
fs.writeFileSync(path.join(tmp, "evidence.ts"), fs.readFileSync(path.join(repo, "src/lib/evidence.ts"), "utf8")
  .replace(/import \{[^}]*\} from "\.\/ai-hand";/, "const readHand = () => new Map(); const textHash = (t: string) => t; const writeTodo = () => {};"));
const E = await import("file://" + path.join(tmp, "evidence.ts").replace(/\\/g, "/"));

const git = (...a) => execFileSync("git", a, { cwd: repo, encoding: "utf8", maxBuffer: 256 << 20, stdio: ["ignore", "pipe", "ignore"] });
const details = JSON.parse(git("show", "origin/data:details.json"));
const todo = (() => { try { return JSON.parse(git("show", "origin/data:evidence-todo.json")); } catch { return { left: 0, items: [] }; } })();
const { promos } = await (await fetch(SITE, { headers: { "User-Agent": "PromoRadar-report" } })).json();
const verified = JSON.parse(fs.readFileSync(path.join(repo, "src/config/verified.json"), "utf8")).promos;
const handDir = path.join(repo, "src/config/ai/evidence");
const fileOf = (id) => createHash("sha1").update(id).digest("hex").slice(0, 16) + ".json";
const hand = (id) => { try { return JSON.parse(fs.readFileSync(path.join(handDir, fileOf(id)), "utf8")); } catch { return null; } };

const histF = path.join(work, "evidence-history.json");
const hist = fs.existsSync(histF) ? JSON.parse(fs.readFileSync(histF, "utf8")) : {};
const CRIT = ["ends", "starts", "adMax", "perUserMax", "guaranteed", "pool", "winners", "distribution", "rewardForm", "minDeposit", "volume", "ua", "eu", "us", "kyc", "audience", "aprPct"];
const show = (v) => (v === null || v === undefined ? "—" : typeof v === "object" && "amount" in v ? `${v.amount.toLocaleString("en-US")} ${v.unit}` : Array.isArray(v) ? v.join(", ") : String(v));

const rows = [];
for (const p of promos) {
  if (p.sponsored || p.category === "farming") continue;
  const d = details[p.id];
  const e = hand(p.id);
  const pending = todo.items?.some((i) => i.id === p.id);
  const row = { p, isNew: NOW - p.publishedAt < 36 * 3600_000, official: !/^https:\/\/t\.me\//.test(p.url) && !!d?.blocks?.length, hand: !!verified[p.id] };
  if (!e) { rows.push({ ...row, state: pending ? "waiting" : "no-evidence" }); continue; }
  // the text the AI read: rebuilt the same way as the site does, to check quotes against it
  const readF = path.join(work, "evidence-text", fileOf(p.id) + ".txt");
  const text = fs.existsSync(readF) ? fs.readFileSync(readF, "utf8") : E.evidenceInput(p, d);
  const c = E.checkEvidence(e.data, text, NOW);
  const g = E.gateOf(c, row.official, NOW);
  // change history: compare with the last run, keep the old value
  const h = (hist[p.id] ??= { fields: {}, changes: [] });
  const changed = [];
  for (const k of CRIT) {
    const f = c.ev[k]; if (!f || f.s === "unknown") continue;
    const now = JSON.stringify(f.v), was = h.fields[k];
    if (was !== undefined && was !== now) { changed.push({ k, was: JSON.parse(was), now: f.v }); h.changes.push({ at: NOW, k, was: JSON.parse(was), now: f.v }); }
    h.fields[k] = now;
  }
  h.changes = h.changes.slice(-30);
  rows.push({ ...row, state: g.gate, gate: g, issues: c.issues, ev: c.ev, changed, stale: pending });
}
for (const id of Object.keys(hist)) if (!promos.some((p) => p.id === id) && NOW - (hist[id].seen ?? NOW) > 60 * 86400_000) delete hist[id];
for (const r of rows) if (hist[r.p.id]) hist[r.p.id].seen = NOW;
fs.writeFileSync(histF, JSON.stringify(hist));

// --- HTML -----------------------------------------------------------------------------------------------------------
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const count = (f) => rows.filter(f).length;
const LBL = { ready: "Готово", limited: "Обмежена інформація", blocked: "Заблоковано", waiting: "Чекає на читання ШІ", "no-evidence": "Немає розбору" };
const sect = (title, list, why) => list.length ? `<h2>${esc(title)} <span class="n">${list.length}</span></h2><table>${list.map((r) =>
  `<tr><td class="v">${esc(r.p.venue.name)}</td><td><a href="${esc(r.p.url)}">${esc(r.p.titleOrig ?? r.p.title)}</a>${r.hand ? ' <span class="tag">звірено вручну</span>' : ""}${r.isNew ? ' <span class="tag new">нова</span>' : ""}<div class="why">${why(r)}</div></td></tr>`).join("")}</table>` : "";
const issuesOf = (r) => (r.issues ?? []).map((i) => `${esc(i.field)}: ${esc(i.why)}`).join("<br>");
const html = `<!DOCTYPE html><html lang="uk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>PromoRadar — звіт якості даних</title><style>
body{font:15px/1.5 system-ui,sans-serif;margin:0 auto;max-width:1100px;padding:24px;color:#1b1b1b;background:#fafaf7}
h1{font-size:22px;margin:0 0 4px}h2{font-size:17px;margin:28px 0 8px}.n{color:#777;font-weight:400}
.kpi{display:flex;flex-wrap:wrap;gap:10px;margin:16px 0}.kpi div{background:#fff;border:1px solid #e4e2da;border-radius:10px;padding:10px 14px;min-width:120px}
.kpi b{display:block;font-size:22px}table{border-collapse:collapse;width:100%;background:#fff;border:1px solid #e4e2da;border-radius:10px}
td{border-top:1px solid #eee;padding:8px 10px;vertical-align:top}td.v{white-space:nowrap;color:#555;width:110px}a{color:#1a4fb4;text-decoration:none}
.why{color:#555;font-size:13px;margin-top:3px}.tag{font-size:12px;background:#e8f1e2;color:#2c5a12;border-radius:6px;padding:1px 6px}.tag.new{background:#e5ecfb;color:#1a3f8f}
.muted{color:#777;font-size:13px}</style></head><body>
<h1>PromoRadar — звіт якості даних</h1>
<div class="muted">Оновлено ${new Date(NOW).toISOString().replace("T", " ").slice(0, 16)} UTC · приватний, лише на ноутбуці власника · «Готово» = офіційні правила + усі ключові поля з цитатами, які код знайшов у тексті (прочитано ШІ, не людиною)</div>
<div class="kpi">
<div><b>${count((r) => r.state === "ready")}</b>готово</div><div><b>${count((r) => r.state === "limited")}</b>обмежена інформація</div>
<div><b>${count((r) => r.state === "blocked")}</b>заблоковано</div><div><b>${count((r) => r.state === "waiting" || r.state === "no-evidence")}</b>ще не розібрано</div>
<div><b>${count((r) => r.isNew)}</b>нових за 36 год</div><div><b>${count((r) => r.changed?.length)}</b>змінили умови</div>
<div><b>${count((r) => !r.official)}</b>без офіційних правил</div><div><b>${todo.left ?? 0}</b>у черзі ШІ</div></div>
${sect("Змінилися умови", rows.filter((r) => r.changed?.length), (r) => r.changed.map((c) => `${esc(c.k)}: ${esc(show(c.was))} → <b>${esc(show(c.now))}</b>`).join("<br>") + (r.hand ? "<br>Ручна перевірка цих полів більше не діє, доки її не повторять." : ""))}
${sect("Заблоковано", rows.filter((r) => r.state === "blocked"), (r) => r.gate.reasons.map(esc).join("<br>"))}
${sect("Суперечності в правилах", rows.filter((r) => r.ev?.contradictions?.length), (r) => r.ev.contradictions.map((c) => (typeof c === "string" ? esc(c) : (c.critical ? "<b>критична:</b> " : "") + esc(c.text))).join("<br>"))}
${sect("Потрібна ручна перевірка (поле не пройшло перевірку кодом)", rows.filter((r) => r.issues?.some((i) => !i.critical)), issuesOf)}
${sect("Без офіційних правил (лише Telegram або не вдалося прочитати сторінку)", rows.filter((r) => !r.official), (r) => r.state === "waiting" ? "ще не розібрано" : (r.gate?.missing ?? []).map(esc).join(", "))}
${sect("Обмежена інформація", rows.filter((r) => r.state === "limited"), (r) => "бракує: " + r.gate.missing.map(esc).join(", "))}
${sect("Ще не розібрано ШІ", rows.filter((r) => r.state === "waiting" || r.state === "no-evidence"), (r) => r.state === "waiting" ? "у черзі на ноутбуці" : "немає в черзі (спонсорська / ручна)")}
${sect("Готово", rows.filter((r) => r.state === "ready"), () => "")}
</body></html>`;
fs.writeFileSync(path.join(work, "report.html"), html);
console.log(`report: ${rows.length} promos · ready ${count((r) => r.state === "ready")} · limited ${count((r) => r.state === "limited")} · blocked ${count((r) => r.state === "blocked")} · waiting ${count((r) => r.state === "waiting" || r.state === "no-evidence")} · changed ${count((r) => r.changed?.length)}`);
