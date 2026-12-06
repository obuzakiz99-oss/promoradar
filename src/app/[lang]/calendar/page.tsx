import { alt, withOg } from "@/lib/seo";
import type { Metadata } from "next";
import { CalendarTabs } from "@/components/SectionTabs";
import { notFound } from "next/navigation";
import { getDict, isLocale } from "@/lib/i18n";
import { TOOLS } from "@/lib/i18n-tools";
import { getPromos } from "@/lib/promos";
import { geoAllowed } from "@/lib/geo";
import { getPools } from "@/lib/pools";
import { venueOf } from "@/config/site";
import { slugOf } from "@/lib/slug";
import { listTitle } from "@/lib/titletpl";
import { withBase } from "@/lib/base";
import { CalendarBoard, type CalEvent } from "@/components/CalendarBoard";
import { Footer } from "@/components/Sections";
import { SiteTour, TourButton } from "@/components/SiteTour";
import { CALENDAR_TOUR } from "@/lib/tours/calendar";
import { tourOf } from "@/lib/tours/types";

export const revalidate = 900;
type Params = Promise<{ lang: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return withOg({ alternates: alt(lang, "/calendar"), title: TOOLS[lang].calTitle, description: TOOLS[lang].calSub });
}

export default async function Calendar({ params }: { params: Params }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang), T = TOOLS[lang];
  const [{ promos, fetchedAt }, pools] = await Promise.all([getPromos(lang), getPools()]);
  const now = fetchedAt, horizon = now + 45 * 86400_000;
  const events: CalEvent[] = [];
  for (const p of promos) {
    // audit 04.12: an EU-only OKX promo was in the uk calendar while the home page and the list hide it for Ukraine
    if (lang === "uk" && !geoAllowed(p, "ua")) continue;
    const href = withBase(`/${lang}/p/${slugOf(p)}/`);
    const title = listTitle(p, lang);   // audit 06.12: English headlines in the uk/ru calendar
    if (p.startsAt && p.startsAt > now && p.startsAt < horizon) events.push({ id: p.id, at: p.startsAt, kind: "start", venue: p.venue, title, href, source: p.url });
    if (p.endsAt && p.endsAt > now && p.endsAt < horizon) events.push({ id: p.id, at: p.endsAt, kind: "end", venue: p.venue, title, href, source: p.url });
  }
  for (const p of pools.projects) {
    if (p.status === "ended") continue;
    const title = `${p.name} Launchpool (${[...new Set(p.pools.map((x) => x.stake))].join(", ")} → ${p.token})`;
    const href = withBase(`/${lang}/launchpools/`);
    if (p.start > now && p.start < horizon) events.push({ id: p.id, at: p.start, kind: "start", venue: venueOf(p.exchange), title, href, source: p.rulesUrl ?? p.url });
    if (p.end > now && p.end < horizon) events.push({ id: p.id, at: p.end, kind: "end", venue: venueOf(p.exchange), title, href, source: p.rulesUrl ?? p.url });
  }
  return (
    <>
      <main className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6">
        <header>
          <div data-tour="calendar-tabs"><CalendarTabs lang={lang} active="calendar" updated={fetchedAt} /></div>
          <h1 className="mt-8 font-display text-3xl font-semibold tracking-tight sm:text-5xl">{T.calTitle}</h1>
          <p className="mt-3 max-w-2xl text-ink-2 sm:text-lg">{T.calSub}</p>
          <TourButton lang={lang} className="mt-3" />
        </header>
        <CalendarBoard events={events} lang={lang} now={now} />
      </main>
      <Footer t={t} fetchedAt={fetchedAt} lang={lang} />
      <SiteTour lang={lang} {...tourOf(CALENDAR_TOUR, lang)} />
    </>
  );
}
