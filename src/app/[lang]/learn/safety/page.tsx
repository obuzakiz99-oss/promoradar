import { alt, withOg } from "@/lib/seo";
import type { Metadata } from "next";
import { officialList } from "@/app/[lang]/check/official";
import { TOOLS } from "@/lib/i18n-tools";
import { LinkCheck } from "@/components/LinkCheck";
import { notFound } from "next/navigation";
import { getDict, isLocale } from "@/lib/i18n";
import { LEARN } from "@/lib/i18n-learn";
import { Footer } from "@/components/Sections";
import { LearnHeader } from "@/components/LearnNav";

type Params = Promise<{ lang: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return withOg({ alternates: alt(lang, "/learn/safety"), title: LEARN[lang].safety.title, description: LEARN[lang].safety.sub });
}

export default async function LearnSafety({ params }: { params: Params }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang), S = LEARN[lang].safety;
  return (
    <>
      <main className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6">
        <LearnHeader lang={lang} active="safety" title={S.title} sub={S.sub} />
        <h2 className="sr-only">{({ uk: "Правила", en: "Rules", ru: "Правила" } as const)[lang]}</h2>
        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {S.rules.map(([h, b], i) => (
            <div key={h} className="card p-5 hover:transform-none">
              <div className="flex items-start gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/5 font-mono text-sm font-bold text-ink-2">{/* audit 07.12 (wave 3): neutral step number */}{i + 1}</span>
                <div>
                  <h3 className="font-bold leading-snug">{h}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{b}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        <section className="mt-12">
          <h2 className="text-2xl font-bold tracking-tight">{TOOLS[lang].tools.check[0]}</h2>
          <p className="mt-2 max-w-2xl text-ink-2">{TOOLS[lang].tools.check[1]}</p>
          <LinkCheck lang={lang} official={officialList()} />
        </section>
      </main>
      <Footer t={t} fetchedAt={Date.now()} lang={lang} />
    </>
  );
}
