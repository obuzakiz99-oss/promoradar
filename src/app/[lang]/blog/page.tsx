import { alt, withOg } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDict, isLocale } from "@/lib/i18n";
import { BLOG_TX, blogDay, blogList } from "@/lib/blog";
import { ldJson } from "@/lib/ldjson";
import { SITE } from "@/config/site";
import { Footer } from "@/components/Sections";

type Params = Promise<{ lang: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return withOg({ alternates: alt(lang, "/blog"), title: BLOG_TX[lang].title, description: BLOG_TX[lang].sub });
}

export default async function BlogPage({ params }: { params: Params }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const X = BLOG_TX[lang], list = blogList(lang), base = `https://${SITE.domain}`;
  return (
    <>
      <main className="mx-auto max-w-5xl px-4 pb-20 pt-10 sm:px-6">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([
          { "@context": "https://schema.org", "@type": "Blog", name: X.title, description: X.sub, inLanguage: lang, url: `${base}/${lang}/blog/`,
            blogPost: list.map((p) => ({ "@type": "BlogPosting", headline: p.title, url: `${base}${p.href}/`, datePublished: p.date })) },
          { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
            { "@type": "ListItem", position: 1, name: SITE.name, item: `${base}/${lang}/` },
            { "@type": "ListItem", position: 2, name: X.name, item: `${base}/${lang}/blog/` },
          ] },
        ]) }} />
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-5xl">{X.title}</h1>
        <p className="mt-3 max-w-2xl text-ink-2 sm:text-lg">{X.sub}</p>
        <div className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-2">
          {list.map((p) => (
            <Link key={p.href} href={p.href} className="card block p-5">
              <time dateTime={p.date} className="text-sm text-ink-3">{/* audit 07.12 (wave 3): dates 14px */}{blogDay(p.date, lang)}</time>
              <h2 className="mt-1 font-bold leading-snug text-ink">{p.title}</h2>
              <p className="mt-1 text-sm text-ink-2">{p.sub}</p>
            </Link>
          ))}
        </div>
      </main>
      <Footer t={getDict(lang)} fetchedAt={Date.now()} lang={lang} />
    </>
  );
}
