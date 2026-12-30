import { getPromos } from "@/lib/promos";
import { endedPromos } from "@/lib/archive";
import { slugOf } from "@/lib/slug";

export const dynamic = "force-static";
export const revalidate = 900;

/**
 * 24.12: promo address → its current page. A promo URL is "<id hash>-<headline words>", so a cleaned or re-translated
 * headline changes the words and the old link (Telegram posts, search results, saved links) became a 404 → home.
 * The 404 page (scripts/page-404.mjs) looks the hash up here and goes to the same promo's current page.
 */
export async function GET() {
  const { promos } = await getPromos();
  const map: Record<string, string> = {};
  for (const e of endedPromos(promos)) map[e.slug.split("-")[0]] = e.slug;
  for (const p of promos) { const s = slugOf(p); map[s.split("-")[0]] = s; }
  return Response.json(map, { headers: { "Cache-Control": "public, s-maxage=900" } });
}
