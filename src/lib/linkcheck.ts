/**
 * "Is this the real exchange?" — checks a link against the official domains and Telegram channels we already use
 * (config/site.ts). Pure functions, runs in the browser; nothing is sent anywhere.
 */
export interface Official { domains: Array<{ domain: string; venue: string }>; telegram: Array<{ channel: string; venue: string }> }
export type Verdict =
  | { kind: "official"; venue: string; domain: string; http?: boolean }
  | { kind: "officialTg"; venue: string; channel: string }
  | { kind: "lookalike"; venue: string; domain: string; why: "punycode" | "typo" | "contains" | "tld"; host: string }
  | { kind: "unknownTg"; channel: string; like?: string }
  | { kind: "unknown"; host: string; http?: boolean }
  | { kind: "invalid" };

const BIG = new Set(["google.com", "apple.com", "microsoft.com", "youtube.com", "wikipedia.org", "amazon.com", "cloudflare.com", "coingecko.com", "coinmarketcap.com", "medium.com", "reddit.com", "x.com", "twitter.com"]);
const WORDY = new Set(["crypto", "gemini", "kraken", "lighter", "aster", "bluefin", "meteora"]);

/** example.co.uk → example.co.uk, app.uniswap.org → uniswap.org */
export function registrable(host: string): string {
  const p = host.toLowerCase().replace(/\.$/, "").split(".");
  if (p.length <= 2) return p.join(".");
  const sld = p[p.length - 2];
  return (/^(co|com|org|net|gov|ac)$/.test(sld) && p[p.length - 1].length === 2 ? p.slice(-3) : p.slice(-2)).join(".");
}
const base = (reg: string) => reg.split(".")[0];
// common look-alike swaps: 0→o, 1→l, rn→m, vv→w
const norm = (s: string) => s.replace(/0/g, "o").replace(/1/g, "l").replace(/rn/g, "m").replace(/vv/g, "w").replace(/[-_]/g, "");
// audit 28.11 (sections): 0kx-airdrop.io / g4te-bonus.com were "unknown" — the short-brand whole-word test ran on the raw host;
// same swaps (plus 4→a, 3→e) but dots and hyphens kept, so the word boundaries still work
const normKeep = (s: string) => s.replace(/0/g, "o").replace(/1/g, "l").replace(/4/g, "a").replace(/3/g, "e").replace(/rn/g, "m").replace(/vv/g, "w").replace(/_/g, "-");

function lev(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

// audit 27.11 (night): "any one edit" of a 5–7 letter brand flagged real sites as fakes — bank.com (LBank), bingo.com (BingX),
// coin.com (CoinW), bitset.com (Bitget), paradox.com (Paradex), fighter.com (Lighter). Short brands: only the edits phishers
// use — a doubled letter (bybbit) or a look-/sound-alike letter swap (binanse, bltget, kucoim)
const ALIKE = new Set(["il", "ij", "lj", "sz", "cs", "ck", "ks", "uv", "vw", "gq", "mn", "yi", "xk"]);
function shortTypo(ob: string, b: string): boolean {
  if (b.length === ob.length + 1) return [...b].some((c, i) => i > 0 && c === b[i - 1] && b.slice(0, i) + b.slice(i + 1) === ob);
  // audit 03.12 (sections): one letter dropped (binace, bybt, kucon, bitgt) was "unknown"; only inside a 5+ letter brand —
  // dropping the first/last letter makes real words (bank.com for LBank, coin.com for CoinW)
  if (b.length === ob.length - 1) return ob.length >= 5 && [...ob].some((_, i) => i > 0 && i < ob.length - 1 && ob.slice(0, i) + ob.slice(i + 1) === b);
  if (b.length !== ob.length) return false;
  const diff = [...ob].map((c, i) => [c, b[i]]).filter(([x, y]) => x !== y);
  // audit 28.11 (sections): two neighbouring letters swapped (kucion.com) was "unknown"; not the first letter (blank.com ≠ LBank)
  const at = [...ob].findIndex((c, i) => c !== b[i]);
  if (diff.length === 2 && at >= 1 && ob[at] === b[at + 1] && ob[at + 1] === b[at]) return true;
  return diff.length === 1 && ALIKE.has([...diff[0]].sort().join(""));
}

// letters of other alphabets that look like Latin ones (Cyrillic, Greek)
const CONFUSE: Record<string, string> = {
  "а": "a", "в": "b", "е": "e", "ё": "e", "з": "3", "і": "i", "ї": "i", "ј": "j", "к": "k", "м": "m", "н": "h", "о": "o", "р": "p", "с": "c",
  "т": "t", "у": "y", "х": "x", "ѕ": "s", "ԁ": "d", "ɡ": "g", "һ": "h", "ӏ": "l", "ԛ": "q", "ԝ": "w",
  "α": "a", "β": "b", "ε": "e", "ι": "i", "κ": "k", "ν": "v", "ο": "o", "ρ": "p", "τ": "t", "υ": "u", "χ": "x",
};
/** RFC 3492 punycode → Unicode (the part after "xn--"); undefined when malformed. */
function punyDecode(s: string): string | undefined {
  const B = 36, TMIN = 1, TMAX = 26, SKEW = 38, DAMP = 700;
  const adapt = (d: number, n: number, first: boolean) => {
    d = first ? Math.floor(d / DAMP) : d >> 1; d += Math.floor(d / n);
    let k = 0;
    for (; d > ((B - TMIN) * TMAX) >> 1; k += B) d = Math.floor(d / (B - TMIN));
    return k + Math.floor(((B - TMIN + 1) * d) / (d + SKEW));
  };
  const dash = s.lastIndexOf("-");
  const out = dash > 0 ? [...s.slice(0, dash)].map((c) => c.codePointAt(0)!) : [];
  let n = 128, i = 0, bias = 72;
  for (let p = dash > 0 ? dash + 1 : 0; p < s.length; ) {
    const old = i;
    for (let w = 1, k = B; ; k += B) {
      if (p >= s.length) return undefined;
      const c = s.charCodeAt(p++);
      const digit = c - 48 < 10 ? c - 22 : c - 65 < 26 ? c - 65 : c - 97 < 26 ? c - 97 : B;
      if (digit >= B) return undefined;
      i += digit * w;
      const t = k <= bias ? TMIN : k >= bias + TMAX ? TMAX : k - bias;
      if (digit < t) break;
      w *= B - t;
    }
    bias = adapt(i - old, out.length + 1, old === 0);
    n += Math.floor(i / (out.length + 1)); i %= out.length + 1;
    if (n > 0x10ffff) return undefined;
    out.splice(i++, 0, n);
  }
  return String.fromCodePoint(...out);
}

export function checkLink(raw: string, off: Official): Verdict {
  let s = raw.trim();
  if (!s) return { kind: "invalid" };
  if (/^@[\w]{4,}$/.test(s)) s = `https://t.me/${s.slice(1)}`;
  if (!/^[a-z]+:\/\//i.test(s)) s = `https://${s}`;
  let u: URL;
  try { u = new URL(s); } catch { return { kind: "invalid" }; }
  if (!/^https?:$/.test(u.protocol) || !u.hostname.includes(".")) return { kind: "invalid" };
  const host = u.hostname.toLowerCase();
  const http = u.protocol === "http:";
  // "https://www.binance.com@evil.com/" opens evil.com — the part before "@" is only a disguise (audit 14.11)
  if (u.username || u.password) {
    const fake = off.domains.find((d) => `${u.username}`.toLowerCase().includes(base(d.domain).toLowerCase()));
    return { kind: "lookalike", venue: fake?.venue ?? "?", domain: fake?.domain ?? "", why: "contains", host };
  }

  // Telegram channel
  if (/^(t\.me|telegram\.me|telegram\.dog)$/.test(host)) {
    const ch = u.pathname.split("/").filter(Boolean)[0]?.replace(/^s$/, u.pathname.split("/").filter(Boolean)[1] ?? "") ?? "";
    const hit = off.telegram.find((t) => t.channel.toLowerCase() === ch.toLowerCase());
    if (hit) return { kind: "officialTg", venue: hit.venue, channel: hit.channel };
    const like = off.telegram.find((t) => lev(norm(t.channel.toLowerCase()), norm(ch.toLowerCase())) <= 2);
    return { kind: "unknownTg", channel: ch, like: like?.venue };
  }

  const reg = registrable(host);
  const exact = off.domains.find((d) => d.domain === reg);
  if (exact && !host.startsWith("xn--") && !host.includes(".xn--")) return { kind: "official", venue: exact.venue, domain: reg, http };

  // audit 16.12 (sections): every non-Latin domain was "a fake" (приклад.укр, münchen.de), and bіnance.com (Cyrillic і) got venue "?"
  // because the distance ran on the encoded "xn--bnance-pvf". The label is decoded and look-alike letters mapped to Latin: it is a
  // fake when it resembles an exchange or mixes Latin with another alphabet; a plain native-script name is just unknown
  if (/(^|\.)xn--/.test(host)) {
    const labels = host.split(".").map((l) => (l.startsWith("xn--") ? punyDecode(l.slice(4)) ?? l : l));
    const skel = labels.map((l) => [...l].map((c) => CONFUSE[c] ?? c).join(""));
    const regSkel = registrable(skel.join("."));
    const like = off.domains.find((d) => regSkel === d.domain || lev(norm(base(d.domain)), norm(base(regSkel))) <= 2
      || skel.slice(0, -1).some((l) => norm(l) === norm(base(d.domain))));
    const mixed = labels.some((l) => /[a-z]/.test(l) && /[\u0370-\u03ff\u0400-\u04ff\u0500-\u052f]/.test(l));   // Latin + Greek / Cyrillic
    if (like || mixed) return { kind: "lookalike", venue: like?.venue ?? "?", domain: like?.domain ?? "", why: "punycode", host };
    return { kind: "unknown", host, http };
  }
  const b = norm(base(reg));
  for (const d of off.domains) {
    const ob = norm(base(d.domain));
    // audit 28.11 (sections): 0kx.com / raydiurn.io (same ending, 0→o, rn→m) said "same name, other domain zone" — that is a typo
    if (ob === b) return { kind: "lookalike", venue: d.venue, domain: d.domain, why: base(d.domain).toLowerCase() === base(reg).toLowerCase() ? "tld" : "typo", host }; // binance.cc
    if (ob.length >= 8 ? lev(ob, b) <= 2 : ob.length >= 5 && shortTypo(ob, b)) return { kind: "lookalike", venue: d.venue, domain: d.domain, why: "typo", host }; // binanse.com
  }
  // brand name inside another domain: binance-bonus.com, bybit.rewards-claim.net, okx-airdrop.io
  const label = norm(host.replace(/\.[^.]+$/, ""));
  // audit 27.11 (evening): gemini.google.com was "a fake of gemini.com", cryptopanic.com "a fake of crypto.com" — a subdomain of a
  // big well-known site is not a phishing copy, and brands that are plain words match only as a whole word
  if (BIG.has(reg)) return { kind: "unknown", host, http };
  for (const d of off.domains) {
    const ob = norm(base(d.domain));
    // audit 28.11 (sections): okxairdrop.io (short brand glued to a phishing word) was "unknown"
    const PH = "(?:airdrop|bonus|claim|login|gift|reward|giveaway|wallet|support|verify|secure|official|promo|event|app)s?";
    const re = new RegExp(`(^|[.-])${ob}([.-]|$|${PH}([.-]|$))`);
    // audit 12.12 (sections): a brand glued anywhere into a word matched — pendleton.com was "a fake of Pendle", websearch.com of
    // Websea, coinwatch.co of CoinW, zoomexpress.com of Zoomex, coinexchange.io of CoinEx, hashkeycloud.com of HashKey. A glued
    // 5+ letter brand counts only when what's left of the name is a phishing word or 1–2 letters / digits (binanceus, mybinance)
    const glued = ob.length >= 5 && !WORDY.has(ob) && label.split(".").some((part) => {
      const i = part.indexOf(ob);
      if (i < 0) return false;
      const rest = [part.slice(0, i), part.slice(i + ob.length)];
      return rest.every((r) => r === "" || /^(?:[a-z]{1,2}|\d+)$/.test(r) || new RegExp(`^${PH}$`).test(r));
    });
    if (glued || re.test(normKeep(host.replace(/\.[^.]+$/, "")))) return { kind: "lookalike", venue: d.venue, domain: d.domain, why: "contains", host };
  }
  return { kind: "unknown", host, http };
}
