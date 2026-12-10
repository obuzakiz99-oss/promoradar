import { isLocale } from "@/lib/i18n";
import { withBase } from "@/lib/base";
import { REDIRECT_META } from "@/lib/redirect-meta";

// 14.11: "Best now" is part of the quiz page (/learn/quiz/#ready) — old links land there.
// A static page (GitHub Pages has no server redirects): meta refresh + script, with a plain link as the fallback.
export const metadata = REDIRECT_META;   // audit 10.12: shared stub meta (no inherited canonical/hreflang/og:url)

export default async function Best({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: l } = await params;
  const lang = isLocale(l) ? l : "uk";
  const to = withBase(`/${lang}/learn/quiz/#ready`);
  return (
    <main className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
      <meta httpEquiv="refresh" content={`0; url=${to}`} />
      <script dangerouslySetInnerHTML={{ __html: `location.replace(${JSON.stringify(to)})` }} />
      <a href={to} className="text-lime hover:underline">PromoRadar →</a>
    </main>
  );
}
