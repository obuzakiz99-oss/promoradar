import { SeoFaq } from "@/components/SeoFaq";
import { alt, withOg } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDict, isLocale } from "@/lib/i18n";
import { TOOLS } from "@/lib/i18n-tools";
import { getPromos } from "@/lib/promos";
import { VENUES } from "@/config/site";
import { slugOf } from "@/lib/slug";
import { compactUsd, fmtLabel, money, noEmoji, plural } from "@/lib/format";
import { VenueLogo } from "@/components/VenueLogo";
import { PageHeader } from "@/components/PageHeader";
import { withBase } from "@/lib/base";
import { Footer } from "@/components/Sections";
import type { Promo } from "@/lib/types";
import { isNewUser } from "@/lib/newuser";

export const revalidate = 900;
type Params = Promise<{ lang: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return withOg({ alternates: alt(lang, "/bonuses"), title: TOOLS[lang].bonusTitle, description: TOOLS[lang].bonusSub });
}

/** What one newcomer can get: the per-person amount from the rules (a prize pool is not a bonus). */
// audit 27.11: Coinstore "10% cashback on losses … 50,000 USDT max per user" — a cap on a % refund is not what one gets
// audit 27.11 (night): Coinstore "Buy the dip" (a pool share, basis chance) ranked first with "до $50 тис. на людину"
// audit 11.12 (pm): BingX "New users get an extra 50 USDT" showed «(фонд 50 USDT)» — a fixed / tiered reward is what each
// person gets, not a shared pool; «фонд» only for pool-share, top-N and draw mechanics
const fixedEach = (p: Promo) => p.meta?.value?.mech === "fixed" || p.meta?.value?.mech === "tiers";
const perHead = (p: Promo) => (p.meta?.value?.basis === "chance" || p.meta?.value?.mech === "pool_share" || /\bwin|\bwon|вигр|выигр|\d\s?%\s*(cashback|кешбек|кешбэк|of (your |the )?loss)/i.test(p.meta?.perUser?.text ?? "") ? 0 : p.meta?.perUser?.usd ?? 0);
/** "новачку" only when the promo is really for newcomers; other bonuses say "на людину". */
const forNewcomer = (p: Promo) => !!p.meta?.forNew || /\b(new users?|newcomers?|welcome|first[- ](deposit|trade|convert)|sign[- ]?up|starter|new to)\b/i.test(p.titleOrig ?? p.title);   // "win $30,000" is a prize, not a bonus

export default async function Bonuses({ params }: { params: Params }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang), T = TOOLS[lang];
  const { promos, fetchedAt } = await getPromos(lang);
  const groups = new Map<string, Promo[]>();
  for (const p of promos.filter(isNewUser)) groups.set(p.venue.id, [...(groups.get(p.venue.id) ?? []), p]);
  const rows = [...groups].map(([id, list]) => {
    const sorted = [...list].sort((a, b) => perHead(b) - perHead(a));
    return { id, list: sorted, best: sorted[0] };
  }).sort((a, b) => perHead(b.best) - perHead(a.best) || b.list.length - a.list.length);
  // ChatGPT review 18.12: with one exchange listed the page looked empty or stale — say why it is short and show the
  // other bonuses (open to everyone, deposit bonuses), which stay off the list above because they are not for newcomers
  const shown = new Set(rows.flatMap((r) => r.list.map((p) => p.id)));
  const others = promos.filter((p) => p.category === "bonus" && !shown.has(p.id)).sort((a, b) => perHead(b) - perHead(a));
  const W = ({
    uk: { why: (n: number) => `Чому тут ${n === 1 ? "лише одна біржа" : `лише ${n} ${plural(n, "uk", "venue")}`}: ми показуємо акцію як бонус для новачків, лише коли правила прямо кажуть, що вона для нових користувачів, і вона не потребує ф'ючерсів. Сумнівні акції сюди не потрапляють, щоб список не обіцяв зайвого.`, other: "Інші бонуси бірж", all: "Усі бонуси з фільтрами" },
    en: { why: (n: number) => `Why only ${n} ${plural(n, "en", "venue")} here: we list a promo as a new-user bonus only when its rules say it is for new users and it needs no futures trading. Doubtful ones stay off, so the list never promises more than it gives.`, other: "Other exchange bonuses", all: "All bonuses with filters" },
    ru: { why: (n: number) => `Почему здесь ${n === 1 ? "только одна биржа" : `только ${n} ${plural(n, "ru", "venue")}`}: мы показываем акцию как бонус для новичков, только когда правила прямо говорят, что она для новых пользователей, и она не требует фьючерсов. Сомнительные акции сюда не попадают, чтобы список не обещал лишнего.`, other: "Другие бонусы бирж", all: "Все бонусы с фильтрами" },
  } as const)[lang];

  return (
    <>
      <main className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6">
        <PageHeader lang={lang} title={T.bonusTitle} sub={T.bonusSub} updated={fetchedAt} nav={<a href={withBase(`/${lang}/promos/`)} className="inline-flex min-h-11 items-center text-sm font-bold text-ink-3 hover:text-ink">← {({"uk":"Усі акції","en":"All promos","ru":"Все акции"} as Record<string, string>)[lang]}</a>} />
        <a href={withBase(`/${lang}/calc/`)} className="btn btn-ghost mt-5 h-11 px-5">{({ uk: "Порахувати, чи вигідний бонус", en: "Check if a bonus is worth it", ru: "Посчитать, выгоден ли бонус" } as const)[lang]} →</a>
        {rows.length === 0 ? <p className="mt-10 text-ink-3">{T.noBonus}</p> : (
          <div className="mt-8 space-y-3">
            {rows.map(({ id, list, best }) => {
              const cfg = VENUES[id];
              const v = list[0].venue;
              return (
                <section key={id} className="card grid grid-cols-1 gap-4 p-5 hover:transform-none lg:grid-cols-[1fr_1.6fr_auto] lg:items-start" style={{ ["--tint" as string]: v.color }}>
                  <div className="flex items-center gap-3">
                    <VenueLogo v={v} size={44} />
                    <div>
                      <div className="text-lg font-bold">{v.name}</div>
                      {/* audit 07.12 (wave 3): 14px data, lime only on the main "up to" number */}<div className="text-sm font-bold text-ink-3">{list.length} {plural(list.length, lang, "promo")}</div>
                      {perHead(best) > 0 && <div className="mt-1 font-mono text-xl font-bold text-lime">{({ uk: "до ", en: "up to ", ru: "до " } as const)[lang]}{compactUsd(perHead(best), lang)}<span className="ml-1 font-sans text-sm font-bold text-ink-3">{(forNewcomer(best) ? { uk: "новачку", en: "per newcomer", ru: "новичку" } as const : { uk: "на людину", en: "per person", ru: "на человека" } as const)[lang]}</span></div>}
                    </div>
                  </div>
                  <ul className="space-y-1.5 text-sm">
                    {list.slice(0, 5).map((p) => (
                      <li key={p.id} className="flex gap-2">
                        <span className="text-ink-3">•</span>
                        <Link href={`/${lang}/p/${slugOf(p)}`} className="break-words font-bold text-ink underline decoration-line-2 underline-offset-4 hover:decoration-ink">{noEmoji(p.title)}{p.meta?.perUser ? <span className="ml-1.5 font-mono text-sm font-bold text-ink-2">({({ uk: "до", en: "up to", ru: "до" } as const)[lang]} {money(p.meta.perUser.amount, p.meta.perUser.unit, lang)})</span> : p.reward ? <span className="ml-1.5 font-mono text-sm font-bold text-ink-3">({(fixedEach(p) ? { uk: "до", en: "up to", ru: "до" } as const : { uk: "фонд", en: "pool", ru: "фонд" } as const)[lang]} {fmtLabel(p.reward.label, lang)})</span> : null}</Link>
                      </li>
                    ))}
                  </ul>
                  {cfg && <a href={cfg.refUrl || cfg.site} target="_blank" rel={cfg.refUrl ? "sponsored noopener" : "noopener"} className="btn btn-ghost h-11 px-5">{T.colJoin} ↗{cfg.refUrl && <span className="ml-1.5 rounded bg-white/10 px-1 py-0.5 text-sm font-bold text-ink-2" title={({ uk: "Реферальне посилання: ми можемо отримати комісію від біржі. Для вас умови ті самі.", en: "Referral link: we may earn a commission from the exchange. Your terms are the same.", ru: "Реферальная ссылка: мы можем получить комиссию от биржи. Для вас условия те же." } as const)[lang]}>{({ uk: "реф.", en: "ref", ru: "реф." } as const)[lang]}</span>}</a>}
                </section>
              );
            })}
          </div>
        )}
        {/* beginner walkthrough 27.11: the disclaimer was printed twice — the footer already has it */}
        {rows.length > 0 && rows.length < 4 && <p className="mt-6 max-w-3xl text-sm text-ink-3">{W.why(rows.length)}</p>}
        {others.length > 0 && (
          <section className="mt-10">
            <h2 className="text-xl font-bold">{W.other} <span className="text-ink-3">· {others.length}</span></h2>
            <ul className="mt-4 space-y-2 text-sm">
              {others.slice(0, 8).map((p) => (
                <li key={p.id} className="flex gap-2">
                  <span className="text-ink-3">•</span>
                  <Link href={`/${lang}/p/${slugOf(p)}`} className="break-words font-bold text-ink underline decoration-line-2 underline-offset-4 hover:decoration-ink"><span className="text-ink-2">{p.venue.name}:</span> {noEmoji(p.title)}{perHead(p) > 0 ? <span className="ml-1.5 font-mono text-sm font-bold text-ink-2">({({ uk: "до", en: "up to", ru: "до" } as const)[lang]} {compactUsd(perHead(p), lang)})</span> : null}</Link>
                </li>
              ))}
            </ul>
            <a href={withBase(`/${lang}/promos/?cat=bonus`)} className="mt-4 inline-flex min-h-11 items-center text-sm font-bold text-ink-2 hover:text-ink">{W.all} →</a>
          </section>
        )}
        <SeoFaq lang={lang} id="bonuses" />
      </main>
      <Footer t={t} fetchedAt={fetchedAt} lang={lang} />
    </>
  );
}
