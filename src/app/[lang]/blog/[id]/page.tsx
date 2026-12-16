import { alt, withOg } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDict, isLocale } from "@/lib/i18n";
import { BLOG_TX, POSTS, POST_IDS, blogDay, blogList, postDate } from "@/lib/blog";
import { ldJson } from "@/lib/ldjson";
import { SITE } from "@/config/site";
import { Footer } from "@/components/Sections";
import { AutoTerms } from "@/components/AutoTerms";

export const dynamicParams = false;
export function generateStaticParams() { return POST_IDS.map((id) => ({ id })); }

type Params = Promise<{ lang: string; id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang, id } = await params;
  if (!isLocale(lang)) return {};
  const a = POSTS[lang].find((x) => x.id === id);
  // audit 16.12: og:type was "website" while the JSON-LD says BlogPosting — articles get og:type=article with dates
  const date = postDate(id);
  return a ? withOg({ alternates: alt(lang, `/blog/${id}`), title: a.title, description: a.sub, openGraph: { type: "article" as const, publishedTime: date, modifiedTime: date } }) : {};
}

export default async function BlogPost({ params }: { params: Params }) {
  const { lang, id } = await params;
  if (!isLocale(lang)) notFound();
  const a = POSTS[lang].find((x) => x.id === id);
  if (!a) notFound();
  const X = BLOG_TX[lang], base = `https://${SITE.domain}`, url = `${base}/${lang}/blog/${id}/`, date = postDate(id);
  const org = { "@type": "Organization", name: SITE.name, url: `${base}/` };
  return (
    <>
      <main className="mx-auto max-w-3xl px-4 pb-20 pt-10 sm:px-6">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([
          { "@context": "https://schema.org", "@type": "BlogPosting", headline: a.title, description: a.sub, inLanguage: lang, url, mainEntityOfPage: url,
            datePublished: date, dateModified: date, image: `${base}/og-home.png`, author: org, publisher: org },
          { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
            { "@type": "ListItem", position: 1, name: SITE.name, item: `${base}/${lang}/` },
            { "@type": "ListItem", position: 2, name: X.name, item: `${base}/${lang}/blog/` },
            { "@type": "ListItem", position: 3, name: a.title, item: url },
          ] },
          { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: a.faq.map(([q, ans]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: ans } })) },
        ]) }} />
        <Link href={`/${lang}/blog`} className="inline-flex min-h-11 items-center text-sm font-bold text-ink-3 hover:text-ink">{X.back}</Link>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">{a.title}</h1>
        <p className="mt-3 text-sm text-ink-3"><time dateTime={date}>{blogDay(date, lang)}</time> · {X.by}</p>
        <p className="mt-3 text-ink-2 sm:text-lg">{a.sub}</p>

        {a.sections.map((s) => (
          <section key={s.h} className="mt-8">
            <h2 className="text-xl font-bold tracking-tight sm:text-2xl">{s.h}</h2>
            {s.p.map((p) => <p key={p.slice(0, 40)} className="mt-3 leading-relaxed text-ink-2"><AutoTerms text={p} lang={lang} /></p>)}
          </section>
        ))}

        <Link href={`/${lang}${a.cta[0] === "/" ? "" : a.cta[0]}`} className="btn btn-primary mt-8 h-12 px-6">{a.cta[1]} →</Link>

        <h2 className="mt-12 text-xl font-bold tracking-tight sm:text-2xl">{X.faq}</h2>
        <div className="mt-4 space-y-2">
          {a.faq.map(([q, ans]) => (
            <details key={q} className="card p-4 hover:transform-none">
              <summary className="cursor-pointer font-bold text-ink">{q}</summary>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">{ans}</p>
            </details>
          ))}
        </div>

        <p className="mt-8 text-xs text-ink-3">{X.note}</p>

        <h2 className="mt-12 text-xl font-bold tracking-tight">{X.more}</h2>
        <ul className="mt-3 space-y-1">
          {blogList(lang).filter((x) => x.id !== id).slice(0, 5).map((x) => (
            <li key={x.href}><Link href={x.href} className="inline-flex min-h-11 items-center font-bold text-ink underline decoration-line-2 underline-offset-4 hover:decoration-ink">{/* audit 07.12 (wave 3): related links neutral */}{x.title}</Link></li>
          ))}
        </ul>
      </main>
      <Footer t={getDict(lang)} fetchedAt={Date.now()} lang={lang} />
    </>
  );
}
