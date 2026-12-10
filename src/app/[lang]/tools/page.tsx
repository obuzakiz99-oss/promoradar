import { isLocale } from "@/lib/i18n";
import { withBase } from "@/lib/base";
import { REDIRECT_META } from "@/lib/redirect-meta";

// audit 08.11: "Інструменти" is gone from the menu — its tools live in the sections now; old links land on the home page.
// A static page (GitHub Pages has no server redirects): meta refresh + script, with a plain link as the fallback.
// audit 2: noindex + a canonical pointing to /xx/ (inherited from the layout) contradict each other — no canonical here
export const metadata = REDIRECT_META;   // audit 10.12: shared stub meta (no inherited canonical/hreflang/og:url)

export default async function Tools({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: l } = await params;
  const lang = isLocale(l) ? l : "uk";
  const to = withBase(`/${lang}/`);
  return (
    <main className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
      <meta httpEquiv="refresh" content={`0; url=${to}`} />
      <script dangerouslySetInnerHTML={{ __html: `location.replace(${JSON.stringify(to)})` }} />
      <a href={to} className="text-lime hover:underline">PromoRadar →</a>
    </main>
  );
}
