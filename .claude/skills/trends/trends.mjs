// Raw trend signals for the last ~24-48 h. Prints only what the sources returned; a failed source says FAILED.
// Usage: node .claude/skills/trends/trends.mjs [--geo=US] [youtube search words…]
const args = process.argv.slice(2);
const geo = (args.find((a) => a.startsWith("--geo=")) ?? "--geo=US").slice(6);
const query = args.filter((a) => !a.startsWith("--")).join(" ");
const get = async (url, type = "text") => {
  const r = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 (compatible; trends-skill/1.0)", "accept-language": "en" }, signal: AbortSignal.timeout(25_000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r[type]();
};
const unesc = (s) => s.replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");

async function google() {
  const xml = await get(`https://trends.google.com/trending/rss?geo=${encodeURIComponent(geo)}`);
  return xml.split("<item>").slice(1, 21).map((i) => {
    const f = (t) => unesc(i.match(new RegExp(`<${t}>(.*?)</${t}>`, "s"))?.[1] ?? "");
    return `${f("ht:approx_traffic").padEnd(8)} ${f("title")}  — ${f("ht:news_item_title")}`;
  });
}

async function hackerNews() {
  const since = Math.floor(Date.now() / 1000) - 86_400;
  const u = new URL("https://hn.algolia.com/api/v1/search");
  u.search = new URLSearchParams({ tags: "story", numericFilters: `created_at_i>${since},points>50`, hitsPerPage: "50" });
  const { hits } = await get(u, "json");
  return hits.sort((a, b) => b.points - a.points).slice(0, 15).map((h) => `${String(h.points).padEnd(5)} ${h.title}  https://news.ycombinator.com/item?id=${h.objectID}`);
}

// biggest day-over-day growth, not the biggest pages: the top of the list is always the same
async function wikipedia() {
  const day = (n) => new Date(Date.now() - n * 86_400_000).toISOString().slice(0, 10).replace(/-/g, "/");
  const top = async (n) => (await get(`https://wikimedia.org/api/rest_v1/metrics/pageviews/top/en.wikipedia/all-access/${day(n)}`, "json")).items[0].articles;
  let n = 1, now;
  try { now = await top(1); } catch { n = 2; now = await top(2); }   // yesterday is published with a delay
  const before = new Map((await top(n + 1)).map((a) => [a.article, a.views]));
  const floor = Math.min(...before.values());   // a page outside the previous top 1000 had at most this many views
  return [`(${day(n)} vs ${day(n + 1)})`, ...now
    .filter((a) => a.views > 40_000 && !/^(Main_Page|Special:|Wikipedia:|Portal:|Help:|File:|\.)/.test(a.article))
    .map((a) => ({ ...a, x: a.views / (before.get(a.article) ?? floor), isNew: !before.has(a.article) }))
    .filter((a) => a.x >= 1.5).sort((a, b) => b.x - a.x).slice(0, 15)
    .map((a) => `x${a.x.toFixed(1)}${a.isNew ? "+" : ""}  ${a.views}  ${a.article.replace(/_/g, " ")}`)];
}

// public search page: this week's videos (sp=EgIIAw), sorted here by views per hour
async function youtube() {
  if (!query) return ["(skipped: no search words given)"];
  const html = await get(`https://www.youtube.com/results?search_query=${encodeURIComponent(query)}&sp=EgIIAw%253D%253D&hl=en&gl=US`);
  const raw = html.match(/ytInitialData = (\{.*?\});<\/script>/s)?.[1];
  if (!raw) throw new Error("page layout changed or a consent page was returned");
  const found = [];
  const num = (t = "") => { const m = t.replace(/,/g, "").match(/([\d.]+)\s*([KMB]|thousand|million|billion)?/i); return m ? m[1] * ({ k: 1e3, t: 1e3, m: 1e6, b: 1e9 }[(m[2] ?? "")[0]?.toLowerCase()] ?? 1) : 0; };
  // both "4h ago" and "4 hours ago"; months and years are not trends, so they give NaN and are dropped
  const hours = (t = "") => { const m = t.match(/(\d+)\s*(minutes?|m|hours?|h|days?|d|weeks?|w)\s+ago/); return m ? Math.max(1, m[1] * { m: 1 / 60, h: 1, d: 24, w: 168 }[m[2][0]]) : NaN; };
  (function walk(o) {
    if (!o || typeof o !== "object") return;
    const v = o.videoRenderer, s = o.shortsLockupViewModel;
    if (v) found.push({ t: v.title?.runs?.[0]?.text, views: num(v.viewCountText?.simpleText), age: v.publishedTimeText?.simpleText ?? "", len: v.lengthText?.simpleText ?? "?", id: v.videoId });
    if (s) {
      const m = (s.accessibilityText ?? "").match(/^(.*), ([\d.,]+(?: \w+)?) views?, (.*? ago)/s);
      if (m) found.push({ t: m[1], views: num(m[2]), age: m[3], len: "Short", id: s.onTap?.innertubeCommand?.reelWatchEndpoint?.videoId });
    }
    Object.values(o).forEach(walk);
  })(JSON.parse(raw));
  const list = found.map((v) => ({ ...v, vph: v.views / hours(v.age) })).filter((v) => v.vph > 0).sort((a, b) => b.vph - a.vph).slice(0, 20);
  if (!list.length) throw new Error("no videos could be read");
  return list.map((v) => `${Math.round(v.vph)}/h  ${v.views} views, ${v.age}, ${v.len}  ${v.t}  https://youtu.be/${v.id}`);
}

const jobs = { [`Google Trends (${geo})`]: google, "Hacker News, 24 h": hackerNews, "Wikipedia growth": wikipedia, [`YouTube this week: ${query}`]: youtube };
const res = await Promise.allSettled(Object.values(jobs).map((f) => f()));
Object.keys(jobs).forEach((k, i) => console.log(`\n## ${k}\n${res[i].status === "fulfilled" ? res[i].value.join("\n") || "(nothing)" : `FAILED: ${res[i].reason.message}`}`));
