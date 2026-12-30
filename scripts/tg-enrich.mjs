// Laptop side of "Telegram promo + exchange page" (12.11, user: "інформація з телеграму має бути доповнена з біржі").
// Finds live Telegram promos whose rules are thin, opens the exchange page the post links to in headless Chrome
// (campaign pages are JavaScript apps — servers get an empty shell) and stores the rendered article HTML in
// <out>/rules.json  ({ "origin+path": { at, url, html } }, 45-day expiry). prrelay pushes that folder to the `relay`
// branch; details.ts appends the page under the post text.
// usage: node scripts/tg-enrich.mjs <outDir> [maxPages=12]
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const [, , outDir, maxArg] = process.argv;
const MAX = Number(maxArg ?? 12);
const CHROME = process.env.CHROME || (process.platform === "win32" ? "C:/Program Files/Google/Chrome/Application/chrome.exe" : "chromium");
const SITE = (process.env.SITE_URL || "https://promoradar.xyz") + "/api/promos.json";
const DETAILS = "https://raw.githubusercontent.com/obuzakiz99-oss/promoradar/data/details.json";
const FILE = path.join(outDir, "rules.json");
const DAY = 86400_000;

const key = (url) => { const u = new URL(url.replace(/&amp;/g, "&")); return (u.origin + u.pathname).replace(/\/$/, ""); };
const textLen = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().length;
// links that are not a campaign page: trading screens, sign-up, downloads, deposit forms
const NOT_CAMPAIGN = /\/(trade|futures|spot|download|register|signup|deposit|assets)\b|\/account\//i;

const db = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, "utf8")) : {};
for (const [k, r] of Object.entries(db)) if (Date.now() - Math.max(r.at, r.ck ?? 0) > 45 * DAY) delete db[k];   // a re-read page counts as fresh

const getJson = async (u) => (await fetch(u, { headers: { "User-Agent": "PromoRadar-relay" } })).json();
const [{ promos }, details] = await Promise.all([getJson(SITE), getJson(DETAILS).catch(() => ({}))]);
const size = (id) => (details[id]?.blocks ?? []).reduce((n, b) => n + b.x.length, 0);

// 23.11: exchanges whose announcement pages GitHub's build can't read at all (Hotcoin) — their rules come from here too
const BLOCKED = new Set(["hotcoin", "bybit"]);   // bybit: its API gives only a summary (audit 23.11, WSOT)
const todo = promos
  // 18.12 (owner: "щоб не було «не вказано»"): MEXC started answering 403 to the build, so its new announcements had no rules
  // at all — any exchange promo whose rules the build could not read is opened here too, not only the BLOCKED venues
  .filter((p) => p.venue?.kind !== "airdrop" && !p.url.startsWith("https://t.me/") && !NOT_CAMPAIGN.test(new URL(p.url.replace(/&amp;/g, "&")).pathname))
  .filter((p) => (p.id.startsWith("tg:") ? size(p.id) < 1500 : BLOCKED.has(p.venue?.id) ? size(p.id) < 300 || details[p.id]?.partial : size(p.id) < 300))
  .filter((p) => { const r = db[key(p.url)]; return !r || (!r.html && Date.now() - r.at > 2 * DAY); })   // retry empty reads every 2 days
  .sort((a, b) => b.publishedAt - a.publishedAt)
  .slice(0, MAX);

// 24.12 (owner's audit brief 2.4, condition changes): pages read here were never read again, so a changed campaign page
// (new dates, new minimum) went unnoticed. A live promo's page is re-read every 2 days, oldest first, a few per run;
// the stored text is replaced only by a read of about the same size whose text differs (a blocked / empty answer never wins)
const REREAD = 2 * DAY, MAX_RE = Number(process.env.REREAD_MAX ?? 6);
const todoKeys = new Set(todo.map((p) => key(p.url)));
const againKeys = new Set();
const again = promos
  .filter((p) => p.venue?.kind !== "airdrop" && !p.url.startsWith("https://t.me/") && (!p.endsAt || p.endsAt > Date.now()))
  .filter((p) => { const k = key(p.url), r = db[k]; return r?.html && !todoKeys.has(k) && Date.now() - Math.max(r.at, r.ck ?? 0) > REREAD; })
  .sort((a, b) => { const ra = db[key(a.url)], rb = db[key(b.url)]; return Math.max(ra.at, ra.ck ?? 0) - Math.max(rb.at, rb.ck ?? 0); })
  .filter((p) => { const k = key(p.url); if (againKeys.has(k)) return false; againKeys.add(k); return true; })
  .slice(0, MAX_RE);

const dump = (url, i) => new Promise((res) => {
  const prof = path.join(os.tmpdir(), `prhc-${i % 2}`);
  const p = spawn(CHROME, ["--headless=new", "--disable-gpu", `--user-data-dir=${prof}`, "--lang=en-US", "--virtual-time-budget=20000", "--dump-dom", url], { windowsHide: true });
  let s = ""; p.stdout.on("data", (c) => (s += c)); const t = setTimeout(() => p.kill(), 90_000);
  p.on("close", () => { clearTimeout(t); res(s); });
});
const strip = (h) => h.replace(/<(script|style|noscript|svg|button|nav|header|footer|form|select|input|img|picture)[\s\S]*?<\/\1>/gi, "").replace(/<(img|input)[^>]*>/gi, "").replace(/\s(class|style|data-[\w-]+|id|aria-[\w-]+|src|srcset)="[^"]*"/g, "");
function extract(page) {
  const cands = [];
  for (const m of page.matchAll(/<article[\s>][\s\S]*?<\/article>/gi)) cands.push(m[0]);
  for (const m of page.matchAll(/<main[\s>][\s\S]*?<\/main>/gi)) cands.push(m[0]);
  cands.push(page.replace(/^[\s\S]*?<body[^>]*>/i, ""));
  const scored = cands.map(strip).map((h) => ({ h, n: textLen(h) })).filter((x) => x.n > 300);
  if (!scored.length) return "";
  const max = Math.max(...scored.map((x) => x.n));
  return scored.filter((x) => x.n >= Math.min(max * 0.5, 4000)).sort((a, b) => a.n - b.n)[0].h.slice(0, 400_000);
}

let n = 0;
let changed = 0;
const queue = [...todo, ...again];
await Promise.all([0, 1].map(async (w) => {
  for (let p = queue.shift(); p; p = queue.shift()) {
    const url = p.url.replace(/&amp;/g, "&");
    const html = extract(await dump(url, w));
    const k = key(url), old = db[k];
    if (againKeys.has(k) && old?.html) {
      const len = textLen(html), plain = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
      if (len >= Math.max(400, textLen(old.html) * 0.6) && plain(html) !== plain(old.html)) { db[k] = { at: Date.now(), url, html }; changed++; }
      else db[k] = { ...old, ck: Date.now() };
      console.log(`${String(len).padStart(6)} re-read ${db[k].ck ? "same/short" : "NEW TEXT"} ${p.id} ${url.slice(0, 70)}`);
      n++;
      continue;
    }
    db[k] = { at: Date.now(), url, html: textLen(html) >= 400 ? html : "" };
    n++;
    console.log(`${String(textLen(html)).padStart(6)} ${p.id} ${url.slice(0, 80)}`);
  }
}));
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(FILE, JSON.stringify(db));
console.log(`re-read ${again.length} live pages, ${changed} with new text`);
console.log(`read ${n} pages; rules.json has ${Object.keys(db).length} (${(fs.statSync(FILE).size / 1024).toFixed(0)} KB)`);
