import Link from "next/link";
import type { Dict, Locale } from "@/lib/i18n";
import type { PoolsData } from "@/lib/pools";
import { venueOf } from "@/config/site";
import { aprText, compactUsd } from "@/lib/format";
import { VenueLogo } from "./VenueLogo";

/** Homepage banner that sends people to the Launchpool Radar. */
/* audit 07.12 (wave 3): plain kicker and title; this is a side block on the home page, so no lime — the page's one primary button is the quiz above. */
export function LaunchpoolTeaser({ t, lang, data }: { t: Dict; lang: Locale; data: PoolsData }) {
  const live = data.projects.filter((p) => p.status !== "ended");
  const top = live.flatMap((p) => p.pools.map((x) => ({ p, x }))).filter((r) => r.x.apr !== undefined).sort((a, b) => b.x.apr! - a.x.apr!).slice(0, 3);
  const rewards = live.reduce((s, p) => s + (p.rewardUsd ?? 0), 0);
  return (
    <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
      {/* owner 12.12: each pool row links to that pool (?pool=…) — one link around everything opened the board with the 40,5 % pool near the bottom */}
      <div
        className="card group relative grid grid-cols-1 gap-6 overflow-hidden p-6 sm:p-8 lg:grid-cols-[1fr_1.2fr] lg:items-center"
        style={{ background: "radial-gradient(40rem 20rem at 0% 0%, rgb(200 255 61 / 0.10), transparent 60%), var(--color-surface)" }}
      >
        <Link href={`/${lang}/launchpools`} className="block">
          <div className="text-sm text-ink-3">{t.lp.kicker}</div>
          <div className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Launchpool Radar</div>
          <p className="mt-2 max-w-md text-sm text-ink-2">{t.lp.title} · {live.flatMap((p) => p.pools).length} {t.lp.statLive}{rewards ? ` · ${compactUsd(rewards, lang)}` : ""}</p>
          <span className="btn btn-ghost mt-5 h-11 px-5">{t.lp.calc} →</span>
        </Link>
        <div className="grid gap-2">
          {top.map(({ p, x }) => (
            <Link key={`${p.id}${x.stake}`} href={`/${lang}/launchpools/?pool=${encodeURIComponent(`${p.exchange}:${p.id}:${x.stake}`)}`} className="flex items-center gap-3 rounded-2xl border border-line bg-bg/40 px-4 py-3 hover:border-line-2">
              <VenueLogo v={venueOf(p.exchange)} size={30} rounded="rounded-lg" />
              <div className="min-w-0 flex-1">
                <div className="break-words text-sm font-bold">{p.name}</div>
                <div className="text-sm text-ink-3">{t.lp.stake} {x.stake} → {p.token}</div>
              </div>
              <div className="font-mono text-lg font-bold text-ink">{aprText(x.apr!, lang)}</div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
