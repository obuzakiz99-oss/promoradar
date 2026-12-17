import type { Promo } from "@/lib/types";
import type { Locale } from "@/lib/i18n";
import { money, num } from "@/lib/format";
import { realOf } from "@/lib/titletpl";
import { Icon } from "@/components/Icon";
import { availability } from "@/lib/countries";

/**
 * 17.12 (PRO module 03 «Opportunity Intelligence»): why this promo may or may not be worth it — plain pros and cons built
 * only from fields we already have. No made-up score: a missing value is listed as unknown, and partner links never count.
 */
type T = {
  title: string; sub: string; pros: string; cons: string; unknown: string; foot: string;
  real: (x: string) => string; free: string; low: (x: string) => string; sure: string; standing: string; checked: string;
  shared: Record<"pool_share" | "top_n" | "lucky_draw" | "first_n", string>; noEst: (x: string) => string; noEst0: string;
  fut: string; lock: string; dual: string; soon: (d: number) => string; newOnly: string; vol: (v: string, fee: string) => string;
  auto: string; kyc: string; geo: string; geoNo: string; geoYes: string; entry: string; end: string;
};
const TX: Record<Locale, T> = {
  uk: {
    title: "Чому варто чи не варто", sub: "Факти з умов акції — без загальних балів.", pros: "За", cons: "Проти", unknown: "Невідомо",
    foot: "Це не рейтинг: ми не зводимо факти в один бал. Партнерські посилання на цей список не впливають.",
    real: (x) => `Реально можна отримати ≈ ${x} (наша оцінка)`, free: "Без депозиту", low: (x) => `Низький поріг: від ${x}`,
    sure: "Нагорода фіксована: виконали умови — отримали", standing: "Діє постійно, без поспіху", checked: "Умови звірені з офіційними правилами (AI)",
    shared: { pool_share: "Ділять спільний пул: що більше учасників, то менша частка", top_n: "Платять лише лідерам рейтингу", lucky_draw: "Це розіграш: нагорода не гарантована", first_n: "Лише для перших учасників — місця можуть закінчитися" },
    noEst: (x) => `Надійної оцінки немає — відомий лише рекламний максимум ${x}`, noEst0: "Немає ні оцінки, ні суми на людину",
    fut: "Ф'ючерси з плечем: можна втратити більше, ніж дає нагорода", lock: "Гроші заблоковані на строк продукту", dual: "Можуть повернути іншу монету за гіршим курсом",
    soon: (d) => (d <= 1 ? "Закінчується менш ніж за добу" : `Закінчується через ${d} дн.`), newOnly: "Лише для нових користувачів",
    vol: (v, fee) => `Потрібен обсяг торгівлі ${v} — комісія ≈ ${fee}`, auto: "Умови прочитані лише автоматично",
    kyc: "Чи потрібна KYC", geo: "Чи доступно з України", geoNo: "За правилами недоступно з України", geoYes: "Україна прямо названа серед дозволених країн", entry: "Мінімальна сума участі", end: "Дата завершення",
  },
  en: {
    title: "Why it may or may not be worth it", sub: "Facts from the promo rules — no overall score.", pros: "For", cons: "Against", unknown: "Unknown",
    foot: "Not a ranking: we don't merge the facts into one score. Partner links have no effect on this list.",
    real: (x) => `Realistically ≈ ${x} (our estimate)`, free: "No deposit", low: (x) => `Low entry: from ${x}`,
    sure: "Fixed reward: meet the conditions and you get it", standing: "Standing offer, no rush", checked: "Conditions checked against the official rules (AI)",
    shared: { pool_share: "A shared pool: the more participants, the smaller each share", top_n: "Only the top of the leaderboard is paid", lucky_draw: "A prize draw: the reward is not guaranteed", first_n: "First participants only — slots may run out" },
    noEst: (x) => `No reliable estimate — only the advertised maximum of ${x} is known`, noEst0: "Neither an estimate nor a per-person amount",
    fut: "Leveraged futures: you can lose more than the reward", lock: "The money is locked for the product's term", dual: "You may be paid back in the other coin at a worse rate",
    soon: (d) => (d <= 1 ? "Ends in less than a day" : `Ends in ${d} days`), newOnly: "New users only",
    vol: (v, fee) => `Needs ${v} trading volume — fees ≈ ${fee}`, auto: "Conditions read automatically only",
    kyc: "Whether KYC is required", geo: "Whether it's available from Ukraine", geoNo: "The rules exclude Ukraine", geoYes: "Ukraine is explicitly listed as allowed", entry: "Minimum amount to join", end: "End date",
  },
  ru: {
    title: "Почему стоит или не стоит", sub: "Факты из условий акции — без общих баллов.", pros: "За", cons: "Против", unknown: "Неизвестно",
    foot: "Это не рейтинг: мы не сводим факты в один балл. Партнёрские ссылки на этот список не влияют.",
    real: (x) => `Реально можно получить ≈ ${x} (наша оценка)`, free: "Без депозита", low: (x) => `Низкий порог: от ${x}`,
    sure: "Награда фиксированная: выполнили условия — получили", standing: "Действует постоянно, без спешки", checked: "Условия сверены с официальными правилами (AI)",
    shared: { pool_share: "Делят общий пул: чем больше участников, тем меньше доля", top_n: "Платят только лидерам рейтинга", lucky_draw: "Это розыгрыш: награда не гарантирована", first_n: "Только для первых участников — места могут закончиться" },
    noEst: (x) => `Надёжной оценки нет — известен лишь рекламный максимум ${x}`, noEst0: "Нет ни оценки, ни суммы на человека",
    fut: "Фьючерсы с плечом: можно потерять больше, чем даёт награда", lock: "Деньги заблокированы на срок продукта", dual: "Могут вернуть другую монету по худшему курсу",
    soon: (d) => (d <= 1 ? "Заканчивается меньше чем через сутки" : `Заканчивается через ${d} дн.`), newOnly: "Только для новых пользователей",
    vol: (v, fee) => `Нужен объём торговли ${v} — комиссия ≈ ${fee}`, auto: "Условия прочитаны только автоматически",
    kyc: "Нужна ли KYC", geo: "Доступно ли из Украины", geoNo: "По правилам недоступно из Украины", geoYes: "Украина прямо названа среди разрешённых стран", entry: "Минимальная сумма участия", end: "Дата окончания",
  },
};

export function WhyPromo({ p, lang, now, lock, kycNeeded }: { p: Promo; lang: Locale; now: number; lock?: "lock" | "dual" | "futures"; kycNeeded: boolean }) {
  const t = TX[lang], m = p.meta ?? {};
  const pros: string[] = [], cons: string[] = [], unknown: string[] = [];
  const real = realOf(p), mech = m.value?.mech;
  const usd = (x: number) => `$${num(Math.round(x), lang)}`;

  if (real !== undefined && real >= 1) pros.push(t.real(usd(real)));
  else if (m.perUser) cons.push(t.noEst(`${lang === "en" ? "up to" : "до"} ${money(m.perUser.amount, m.perUser.unit, lang)}`));
  else if (m.aprPct === undefined) cons.push(t.noEst0);

  if (m.noDeposit) pros.push(t.free);
  else if (m.minEntry && m.minEntry.kind !== "trade" && Math.max(m.minEntry.amount, m.tiers?.[0]?.min ?? 0) <= 100) pros.push(t.low(money(Math.max(m.minEntry.amount, m.tiers?.[0]?.min ?? 0), m.minEntry.unit, lang)));
  if (m.minEntry?.kind === "trade") {
    const fee = m.minEntry.amount * (m.futures ? 0.0005 : 0.001);
    if (fee >= 1) cons.push(t.vol(money(m.minEntry.amount, m.minEntry.unit, lang), usd(fee)));
  }
  if (!m.minEntry && !m.noDeposit) unknown.push(t.entry);

  if (mech === "fixed" || mech === "tiers") pros.push(t.sure);
  if (mech === "pool_share" || mech === "top_n" || mech === "lucky_draw" || mech === "first_n") cons.push(t.shared[mech]);

  if (lock === "futures") cons.push(t.fut);
  else if (lock === "dual") cons.push(t.dual);
  else if (lock === "lock") cons.push(t.lock);

  if (m.standing) pros.push(t.standing);
  else if (p.endsAt && p.endsAt > now) {
    const d = Math.ceil((p.endsAt - now) / 86400_000);
    if (d <= 3) cons.push(t.soon(d));
  } else if (!p.endsAt) unknown.push(t.end);
  if (m.forNew) cons.push(t.newOnly);

  if (m.verified) pros.push(t.checked); else cons.push(t.auto);
  if (!kycNeeded) unknown.push(t.kyc);
  // Ukraine: only an explicit rule counts — the absence of a restriction is never read as "available"
  const ua = availability(m.geo, "UA", p.venue.id);
  if (ua === "no") cons.push(t.geoNo);
  else if (m.geo?.inc?.includes("UA")) pros.push(t.geoYes);
  else unknown.push(t.geo);

  const col = (head: string, items: string[], icon: "checkCircle" | "alert" | "help", cls: string) => items.length > 0 && (
    <div className="min-w-0">
      <h3 className={`flex items-center gap-1.5 text-sm font-bold ${cls}`}><Icon name={icon} /> {head}</h3>
      <ul className="mt-1.5 space-y-1 text-sm text-ink">
        {items.map((x) => <li key={x} className="[overflow-wrap:anywhere]">{x}</li>)}
      </ul>
    </div>
  );
  return (
    <section className="mt-4 rounded-2xl border border-line bg-white/[0.02] px-4 py-3">
      <h2 className="text-sm font-bold text-ink-3">{t.title}</h2>
      <p className="text-xs text-ink-3">{t.sub}</p>
      <div className="mt-3 grid gap-4 sm:grid-cols-3">
        {col(t.pros, pros, "checkCircle", "text-success")}
        {col(t.cons, cons, "alert", "text-rose")}
        {col(t.unknown, unknown, "help", "text-ink-3")}
      </div>
      <p className="mt-3 text-xs text-ink-3">{t.foot}</p>
    </section>
  );
}
