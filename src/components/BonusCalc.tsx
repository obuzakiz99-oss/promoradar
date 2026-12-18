"use client";
import { useState } from "react";
import { bonusCalc } from "@/lib/bonus-calc";
import { nfLocale, parseAmount } from "@/lib/format";
import type { Locale } from "@/lib/i18n";

const TX: Record<Locale, {
  bonus: string; volume: string; volumeHint: string; fee: string; feeHint: string; kind: string; cash: string; voucher: string;
  rBonus: string; rFee: string; rNet: string; good: string; thin: string; bad: string; empty: string; voucherNote: string; edge: (x: string) => string; note: string;
}> = {
  uk: {
    bonus: "Бонус, $", volume: "Скільки треба наторгувати, $", volumeHint: "Купівля й продаж зазвичай рахуються окремо: купили на $1 000 і продали на $1 000 — це $2 000 обсягу.",
    fee: "Комісія біржі, %", feeHint: "Подивіться свою комісію в налаштуваннях біржі. 0,1 тут лише приклад.",
    kind: "Що саме дають", cash: "Гроші", voucher: "Ваучер",
    rBonus: "Бонус", rFee: "Комісія за обсяг", rNet: "Лишиться вам",
    good: "Бонус більший за комісію", thin: "Майже весь бонус піде на комісію", bad: "Комісія з'їсть увесь бонус", empty: "Введіть суму бонусу",
    voucherNote: "Ваучер часто не можна вивести як гроші. Перевірте в умовах, що саме з нього отримаєте ви.",
    edge: (x) => `Бонус вийде в нуль, коли обсяг дійде до ${x}.`,
    note: "Це оцінка лише комісії. Ціна монети може впасти, спред і фандинг теж коштують грошей. Не фінансова порада.",
  },
  en: {
    bonus: "Bonus, $", volume: "Volume you must trade, $", volumeHint: "Buying and selling usually count separately: buy $1,000 and sell $1,000 and you have $2,000 of volume.",
    fee: "Exchange fee, %", feeHint: "Check your own fee in the exchange settings. 0.1 is only an example.",
    kind: "What you get", cash: "Cash", voucher: "Voucher",
    rBonus: "Bonus", rFee: "Fees for that volume", rNet: "Left for you",
    good: "The bonus is bigger than the fees", thin: "Fees take almost the whole bonus", bad: "Fees eat the whole bonus", empty: "Enter the bonus amount",
    voucherNote: "A voucher often cannot be withdrawn as cash. Check in the terms what you really get from it.",
    edge: (x) => `You break even when the volume reaches ${x}.`,
    note: "This covers fees only. The coin's price can fall, and spread and funding cost money too. Not financial advice.",
  },
  ru: {
    bonus: "Бонус, $", volume: "Сколько нужно наторговать, $", volumeHint: "Покупка и продажа обычно считаются отдельно: купили на $1 000 и продали на $1 000 — это $2 000 объёма.",
    fee: "Комиссия биржи, %", feeHint: "Посмотрите свою комиссию в настройках биржи. 0,1 здесь только пример.",
    kind: "Что именно дают", cash: "Деньги", voucher: "Ваучер",
    rBonus: "Бонус", rFee: "Комиссия за объём", rNet: "Останется вам",
    good: "Бонус больше комиссии", thin: "Почти весь бонус уйдёт на комиссию", bad: "Комиссия съест весь бонус", empty: "Введите сумму бонуса",
    voucherNote: "Ваучер часто нельзя вывести как деньги. Проверьте в условиях, что именно вы с него получите.",
    edge: (x) => `Бонус выйдет в ноль, когда объём дойдёт до ${x}.`,
    note: "Это оценка только комиссии. Цена монеты может упасть, спред и фандинг тоже стоят денег. Не финансовый совет.",
  },
};

// people type "0,1" as well as "0.1"; spaces are allowed, anything else counts as 0
// audit 04.12 (sections): "20,000" (en grouping) was read as 20 — fee $0,02 instead of $20; the shared parseAmount knows both styles
const read = (s: string) => { const n = parseAmount(s); return Number.isFinite(n) && n > 0 ? Math.min(n, 1e9) : 0; };

/* audit 07.12 (wave 3): 14px hints; lime only on a good net result and the active toggle. */
export function BonusCalc({ lang }: { lang: Locale }) {
  const T = TX[lang], lc = nfLocale(lang);
  const [bonus, setBonus] = useState("15");
  const [volume, setVolume] = useState("20000");
  const [fee, setFee] = useState(lang === "en" ? "0.1" : "0,1");
  const [voucher, setVoucher] = useState(false);
  const usd = (x: number) => `${x < 0 ? "−" : ""}$${Math.abs(x).toLocaleString(lc, { maximumFractionDigits: Math.abs(x) < 100 ? 2 : 0 })}`;
  const b = read(bonus);
  const r = bonusCalc(b, read(volume), Math.min(read(fee), 100));
  const tone = b === 0 ? "empty" : r.net <= 0 ? "bad" : r.net < b * 0.3 ? "thin" : "good";
  const color = { empty: "text-ink-3", bad: "text-rose", thin: "text-amber", good: "text-lime" }[tone];

  const field = (id: string, label: string, v: string, set: (s: string) => void, hint?: string) => (
    <div>
      <label htmlFor={id} className="text-sm font-bold text-ink-2">{label}</label>
      <input id={id} inputMode="decimal" autoComplete="off" value={v} onChange={(e) => set(e.target.value)} aria-describedby={hint ? `${id}-h` : undefined}
        className="mt-1 h-12 w-full rounded-xl border border-line bg-white/[0.03] px-3 font-mono text-lg text-ink focus:border-lime/50 focus:outline-none" />
      {hint && <p id={`${id}-h`} className="mt-1 text-sm leading-relaxed text-ink-3">{hint}</p>}
    </div>
  );

  return (
    <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-2">
      <div className="card space-y-4 p-5 hover:transform-none sm:p-6">
        {field("bc-bonus", T.bonus, bonus, setBonus)}
        {field("bc-volume", T.volume, volume, setVolume, T.volumeHint)}
        {field("bc-fee", T.fee, fee, setFee, T.feeHint)}
        <fieldset>
          <legend className="text-sm font-bold text-ink-2">{T.kind}</legend>
          <div className="mt-1 grid grid-cols-2 gap-2">
            {[false, true].map((x) => (
              <button key={String(x)} type="button" aria-pressed={voucher === x} onClick={() => setVoucher(x)}
                className={`h-11 rounded-xl border text-sm font-bold ${voucher === x ? "border-lime/60 bg-lime/10 text-lime" : "border-line text-ink-2"}`}>{x ? T.voucher : T.cash}</button>
            ))}
          </div>
        </fieldset>
      </div>
      <div className="card p-5 hover:transform-none sm:p-6" aria-live="polite">
        <dl className="space-y-3">
          <div className="flex justify-between gap-4"><dt className="text-ink-2">{T.rBonus}</dt><dd className="font-mono font-bold">+{usd(b)}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-ink-2">{T.rFee}</dt><dd className="font-mono font-bold">{usd(-r.fee)}</dd></div>
          <div className="border-t border-line pt-4">
            <dt className="text-sm font-bold text-ink-2">{T.rNet}</dt>
            <dd className={`mt-1 break-words font-mono text-3xl font-bold ${color}`}>{usd(r.net)}</dd>
          </div>
        </dl>
        <p className={`mt-3 text-lg font-bold ${color}`}>{T[tone]}</p>
        {b > 0 && r.breakEven !== undefined && <p className="mt-1 text-sm text-ink-2">{T.edge(usd(r.breakEven))}</p>}
        {voucher && <p className="mt-4 rounded-xl bg-amber/10 px-4 py-3 text-sm font-bold text-amber">{T.voucherNote}</p>}
        <p className="mt-4 text-xs leading-relaxed text-ink-3">{T.note}</p>
      </div>
    </div>
  );
}
