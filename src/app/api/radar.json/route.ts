import { getPromos } from "@/lib/promos";
import { needOf } from "@/lib/radar";

export const dynamic = "force-static";
export const revalidate = 900;

/**
 * 24.12 (owner's audit brief 2.3): the few fields «Мій радар» matches on, for the «нове для вас» counters on the tab bar
 * and the home page — a small file instead of the full /api/promos.json. Same promo set as the radar on «Моє».
 * Row: [venueId, venueKind, category, publishedAt, endsAt|0, need, futures 0/1, geo|0]
 */
export async function GET() {
  const { promos, fetchedAt } = await getPromos();
  const rows = promos.filter((p) => !p.sponsored && p.category !== "farming")
    .map((p) => [p.venue.id, p.venue.kind, p.category, p.publishedAt, p.endsAt ?? 0, needOf(p), p.meta?.futures ? 1 : 0, p.meta?.geo ?? 0]);
  return Response.json({ fetchedAt, rows }, { headers: { "Cache-Control": "public, s-maxage=900" } });
}
