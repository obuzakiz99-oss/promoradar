import { alt, withOg } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDict, isLocale, type Locale } from "@/lib/i18n";
import { PageHeader } from "@/components/PageHeader";
import { withBase } from "@/lib/base";
import { BonusCalc } from "@/components/BonusCalc";
import { Footer } from "@/components/Sections";

/** Bonus calculator (owner 04.12, idea 9): bonus minus the fees of the required volume. */
type Params = Promise<{ lang: string }>;
const TX: Record<Locale, { title: string; sub: string; back: string }> = {
  uk: { title: "Чи вигідний бонус біржі", sub: "Введіть бонус, обсяг і комісію. Покажемо, скільки лишиться вам.", back: "Бонуси новачкам" },
  en: { title: "Is the exchange bonus worth it", sub: "Enter the bonus, the volume and the fee. See how much is left for you.", back: "New-user bonuses" },
  ru: { title: "Выгоден ли бонус биржи", sub: "Введите бонус, объём и комиссию. Покажем, сколько останется вам.", back: "Бонусы новичкам" },
};

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return withOg({ alternates: alt(lang, "/calc"), title: TX[lang].title, description: TX[lang].sub });
}

export default async function CalcPage({ params }: { params: Params }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const T = TX[lang];
  return (
    <>
      <main className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6">
        <PageHeader lang={lang} title={T.title} sub={T.sub} nav={<a href={withBase(`/${lang}/bonuses/`)} className="inline-flex min-h-11 items-center text-sm font-bold text-ink-3 hover:text-ink">← {T.back}</a>} />
        <BonusCalc lang={lang} />
      </main>
      <Footer t={getDict(lang)} fetchedAt={Date.now()} lang={lang} />
    </>
  );
}
