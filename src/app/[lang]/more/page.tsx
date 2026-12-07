import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDict, isLocale, MORE, NAMES, type Locale } from "@/lib/i18n";
import { alt, withOg } from "@/lib/seo";
import { withBase } from "@/lib/base";
import { HAS_TG, SITE } from "@/config/site";
import { getPromos } from "@/lib/promos";
import { PageHeader } from "@/components/PageHeader";
import { AutoTerms } from "@/components/AutoTerms";
import { Footer } from "@/components/Sections";
import { SavedCount } from "./SavedRow";

/**
 * "Ще" — the fifth item of the phone tab bar (owner 07.12, audit 07.12): saved promos first, then the sections for
 * experienced users with one plain line each, then the useful extras. The URLs of those pages don't change.
 */
export const revalidate = 900;
type Params = Promise<{ lang: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return withOg({ alternates: alt(lang, "/more"), title: MORE[lang].title, description: MORE[lang].sub });
}

function Row({ href, title, text, lang, ext, badge }: { href: string; title: string; text: string; lang: Locale; ext?: boolean; badge?: React.ReactNode }) {
  return (
    // the whole row is one tap target (stretched link); the explained words stay hoverable above it
    <li className="relative rounded-2xl border border-line bg-white/[0.02] px-4 py-3 hover:border-line-2 hover:bg-white/[0.04]">
      <a href={href} {...(ext ? { target: "_blank", rel: "noopener" } : {})}
        className="flex min-h-11 items-center text-base font-bold text-ink after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-lime/60">
        {title}{badge}<span aria-hidden="true" className="ml-auto pl-3 text-ink-3">{ext ? "↗" : "›"}</span>
      </a>
      <p className="pointer-events-none relative text-sm leading-snug text-ink-2 [&_.term]:pointer-events-auto"><AutoTerms text={text} lang={lang} /></p>
    </li>
  );
}

export default async function More({ params }: { params: Params }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang), N = NAMES[lang], M = MORE[lang];
  const { fetchedAt } = await getPromos(lang);
  const u = (p: string) => withBase(`/${lang}/${p}/`);
  const adv: Array<[string, string, string]> = [
    ["launchpools", N.launchpool, M.d.launchpool],
    ["history", N.history, M.d.history],
    ["hedge", N.hedge, M.d.hedge],
    ["dex", N.dex, M.d.dex],
    ["fixed", N.fixed, M.d.fixed],
    ["sales", N.sales, M.d.sales],
    ["t", N.byCoin, M.d.byCoin],
    ["calendar", N.calendar, M.d.calendar],
  ];
  const useful: Array<[string, string, string]> = [
    ["bonuses", N.bonuses, M.d.bonuses],
    ["calc", N.calc, M.d.calc],
    ["check", N.check, M.d.check],
    ["blog", N.blog, M.d.blog],
  ];
  return (
    <>
      <main className="mx-auto max-w-3xl px-4 pb-20 pt-10 sm:px-6">
        <PageHeader lang={lang} title={M.title} sub={M.sub} />
        <ul className="mt-8">
          <Row href={u("my")} lang={lang} title={`★ ${N.saved}`} text={M.d.saved} badge={<SavedCount />} />
        </ul>
        <section aria-labelledby="more-adv" className="mt-10">
          <h2 id="more-adv" className="font-display text-xl font-semibold tracking-tight">{N.advanced}</h2>
          <p className="mt-1 text-sm text-ink-3">{M.advSub}</p>
          <ul className="mt-4 grid gap-2">
            {adv.map(([p, title, text]) => <Row key={p} href={u(p)} lang={lang} title={title} text={text} />)}
          </ul>
        </section>
        <section aria-labelledby="more-useful" className="mt-10">
          <h2 id="more-useful" className="font-display text-xl font-semibold tracking-tight">{M.useful}</h2>
          <ul className="mt-4 grid gap-2">
            {useful.map(([p, title, text]) => <Row key={p} href={u(p)} lang={lang} title={title} text={text} />)}
            {HAS_TG && <Row href={SITE.telegram} ext lang={lang} title="Telegram" text={M.d.telegram} />}
          </ul>
        </section>
      </main>
      <Footer t={t} fetchedAt={fetchedAt} lang={lang} />
    </>
  );
}
