// Add hand-checked fields to src/config/verified.json from a compact batch file, filling "auto", "fp", "checked",
// "by" and "method" from the CURRENT data (so nothing technical is typed by hand), then validate the whole file.
// usage: node scripts/verify-add.mjs <batch.json> <promos.json> <details.json> [--by owner]
// batch.json: [{ "id": "...", "source": "https://official…", "notes": "…", "fields": { "ends": { "value": …, "status": "fact", "quote": "…" }, … } }]
//   - "source" is the default source of every field (a field may give its own);
//   - status "estimate" → method "calc"; everything else → "official_rules_read" unless the field gives "method".
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import ts from "typescript";

const [batchFile, promosFile, detailsFile] = process.argv.slice(2);
const by = process.argv.includes("--by") ? process.argv[process.argv.indexOf("--by") + 1] : "claude";
if (!batchFile || !promosFile) { console.log("usage: node scripts/verify-add.mjs <batch.json> <promos.json> <details.json> [--by owner]"); process.exit(1); }
const js = ts.transpileModule(fs.readFileSync("src/lib/verified.ts", "utf8"), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "pr-vadd-")), "verified.mjs");
fs.writeFileSync(tmp, js);
const V = await import("file://" + tmp.replace(/\\/g, "/"));

const FILE = path.join("src", "config", "verified.json");
const file = JSON.parse(fs.readFileSync(FILE, "utf8"));
const feed = JSON.parse(fs.readFileSync(promosFile, "utf8"));
const det = detailsFile ? JSON.parse(fs.readFileSync(detailsFile, "utf8")) : {};
const batch = JSON.parse(fs.readFileSync(batchFile, "utf8"));
const today = new Date().toISOString().slice(0, 10);
let n = 0;
for (const b of batch) {
  const p = feed.promos.find((x) => x.id === b.id);
  if (!p) { console.log(`skip ${b.id}: not in the feed`); continue; }
  const auto = V.autoFields(p), fp = V.fingerprints(p, det[b.id]);
  const rec = file.promos[b.id] ?? { fields: {} };
  for (const [k, f] of Object.entries(b.fields)) {
    if (!(k in auto)) { console.log(`skip ${b.id}.${k}: unknown field`); continue; }
    rec.fields[k] = {
      ...f, source: f.source ?? b.source, checked: f.checked ?? today,
      method: f.method ?? (f.status === "estimate" ? "calc" : "official_rules_read"), by,
      auto: auto[k] ?? null, fp: fp[k],
    };
    n++;
  }
  if (b.officialUrl) rec.officialUrl = b.officialUrl;
  if (b.notes) rec.notes = b.notes;
  if (b.duplicateOf) rec.duplicateOf = b.duplicateOf;
  file.promos[b.id] = rec;
}
// quotes must really be in the official text we hold (rules cache) — a typo or an invented quote is caught here
const flat = (x) => String(x).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
for (const b of batch) {
  const d = det[b.id]; if (!d) continue;
  const pp = feed.promos.find((x) => x.id === b.id);   // the exchange's own headline counts too
  const text = flat([pp?.meta?.rawTitle ?? "", pp?.titleOrig ?? pp?.title ?? "", ...(d.blocks ?? []).map((x) => x.x), ...(d.facts ?? []).map((f) => f.text)].join(" "));
  for (const [k, f] of Object.entries(b.fields)) {
    const src = f.source ?? b.source;
    if (!f.quote || /t\.me\//.test(src ?? "") || (b.officialUrl && src === b.officialUrl)) continue;
    const parts = String(f.quote).split(/…|\.\.\./).map(flat).filter((x) => x.length > 8);
    const miss = parts.filter((x) => !text.includes(x));
    if (miss.length) console.log(`WARN ${b.id}.${k}: quote not found in the cached rules: "${miss[0].slice(0, 80)}"`);
  }
}
const err = V.validate(file);
if (err.length) { console.log("NOT SAVED — validation errors:\n  " + err.join("\n  ")); process.exit(1); }
fs.writeFileSync(FILE, JSON.stringify(file, null, 2) + "\n");
console.log(`saved ${n} fields; ${Object.keys(file.promos).length} promos in verified.json`);
