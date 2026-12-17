/**
 * Content-Security-Policy (readiness audit 17.12, week 3), sent as a <meta> tag because GitHub Pages cannot set headers.
 * Checked on the live site 17.12: scripts come only from the site, GoatCounter (gc.zgo.at) and Cloudflare Web Analytics;
 * requests go to the site, GoatCounter, Cloudflare and DefiLlama (APY history). Pictures come from many CDNs (coin and
 * exchange logos change with the data), so img-src allows any https. Inline scripts stay allowed: the static export
 * writes Next.js boot data inline and there is no server to add nonces. A meta CSP cannot set frame-ancestors —
 * X-Frame-Options from Cloudflare already covers that.
 */
export const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://gc.zgo.at https://static.cloudflareinsights.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self' https://promoradar.goatcounter.com https://cloudflareinsights.com https://yields.llama.fi",
  "worker-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https:",
  "upgrade-insecure-requests",
].join("; ");
