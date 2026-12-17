// Helper for hand verification (src/config/verified.json): prints a promo's CURRENT automatic values and field
// fingerprints, so a new manual record stores the real "auto" and "fp" — never typed by hand.
// usage: node scripts/verify-fp.mjs <promo id> [promos.json] [details.json]
//   defaults: the live https://promoradar.xyz/api/promos.json and data/details.json (git worktree of the data branch)
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import ts from "typescript";

const [id, promosFile, detailsFile] = process.argv.slice(2);
if (!id) { console.log("usage: node scripts/verify-fp.mjs <promo id> [promos.json] [details.json]"); process.exit(1); }
const src = fs.readFileSync("src/lib/verified.ts", "utf8");
const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "pr-vfp-")), "verified.mjs");
fs.writeFileSync(tmp, js);
const V = await import("file://" + tmp.replace(/\\/g, "/"));
const feed = promosFile ? JSON.parse(fs.readFileSync(promosFile, "utf8")) : await (await fetch("https://promoradar.xyz/api/promos.json")).json();
const p = feed.promos.find((x) => x.id === id);
if (!p) { console.log(`no promo ${id} in the feed`); process.exit(1); }
let d;
try { d = JSON.parse(fs.readFileSync(detailsFile || path.join("data", "details.json"), "utf8"))[id]; } catch { console.log("(no details.json — fingerprints without the rules text)"); }
const auto = V.autoFields(p), fp = V.fingerprints(p, d);
console.log(`${p.venue.name} · ${p.titleOrig ?? p.title}\n${p.url}\nrules cached: ${d ? new Date(d.at).toISOString().slice(0, 10) : "no"}\n`);
for (const k of Object.keys(auto)) console.log(`${k.padEnd(11)} auto=${JSON.stringify(auto[k] ?? null).padEnd(28)} fp=${fp[k]}`);
