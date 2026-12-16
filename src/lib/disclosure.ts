/**
 * Affiliate disclosure in ONE place (16.12, second audit §3). Every page that talks about referral links reads it from
 * here: the footer, the /go/ page, About, Terms, the Trust Center and the home "Why trust" block.
 *
 * AFF_ON switches by itself when the first referral link is pasted into src/config/refs.json (any venue with refUrl).
 * Nothing here creates or activates a partner link. Rankings, the realistic estimate and any future Opportunity Score
 * never read refUrl — keep it that way (grep "refUrl": only the Join/Sign-up buttons and the venue page use it).
 */
import { VENUES } from "@/config/site";
import type { Locale } from "./i18n";

export const AFF_ON = Object.values(VENUES).some((v) => !!v.refUrl);

type Txt = {
  /** one sentence for footers and short notes */
  short: string;
  /** About → "Independence" */
  independence: string;
  /** Trust Center → "Affiliate disclosure" */
  trust: string;
  /** Terms → "Referral links" */
  terms: string;
  /** home "Why trust" card */
  card: [string, string];
  /** label next to a referral link */
  label: string;
  labelTitle: string;
};

const OFF: Record<Locale, Txt> = {
  uk: {
    short: "Ми не використовуємо реферальних посилань і не отримуємо комісій від бірж.",
    independence: "Ми не є біржею і не зберігаємо ваші кошти. Ми не використовуємо реферальних посилань і не отримуємо комісій від бірж — порядок акцій у списках залежить лише від їхньої вигоди для вас.",
    trust: "Зараз сайт не використовує реферальних посилань і не отримує комісій від бірж. Якщо вони з'являться, кожне таке посилання буде прямо позначене, а порядок акцій не залежатиме від комісій.",
    terms: "Зараз сайт не використовує реферальних посилань. Якщо вони з'являться, ми прямо позначимо це біля кожного такого посилання.",
    card: ["Без комісій від бірж", "Ми не беремо грошей за місце в списку. Реклама завжди позначена."],
    label: "реф.", labelTitle: "Реферальне посилання",
  },
  en: {
    short: "We use no referral links and take no commissions from exchanges.",
    independence: "We're not an exchange and never hold your funds. We use no referral links and take no commissions from exchanges — the order of promos depends only on their value to you.",
    trust: "The site currently uses no referral links and takes no commissions from exchanges. If that changes, every such link will be clearly marked, and the order of promos will not depend on commissions.",
    terms: "The site currently uses no referral links. If that changes, every such link will be clearly marked.",
    card: ["No exchange commissions", "Nobody pays for a place in the list. Ads are always labelled."],
    label: "ref", labelTitle: "Referral link",
  },
  ru: {
    short: "Мы не используем реферальных ссылок и не получаем комиссий от бирж.",
    independence: "Мы не биржа и не храним ваши средства. Мы не используем реферальных ссылок и не получаем комиссий от бирж — порядок акций в списках зависит только от их выгоды для вас.",
    trust: "Сейчас сайт не использует реферальных ссылок и не получает комиссий от бирж. Если они появятся, каждая такая ссылка будет прямо помечена, а порядок акций не будет зависеть от комиссий.",
    terms: "Сейчас сайт не использует реферальных ссылок. Если они появятся, мы прямо пометим это возле каждой такой ссылки.",
    card: ["Без комиссий от бирж", "Мы не берём денег за место в списке. Реклама всегда помечена."],
    label: "реф.", labelTitle: "Реферальная ссылка",
  },
};

const ON: Record<Locale, Txt> = {
  uk: {
    short: "Деякі посилання на біржі реферальні (позначені «реф.»): біржа може платити нам комісію, для вас умови не змінюються.",
    independence: "Ми не є біржею і не зберігаємо ваші кошти. Деякі посилання на біржі реферальні: біржа може платити нам комісію за реєстрацію. Це не впливає на порядок акцій і на оцінку «реально отримаєте» — їх рахуємо однаково для всіх бірж.",
    trust: "Деякі кнопки реєстрації ведуть за нашим реферальним посиланням і позначені «реф.». Біржа може платити нам комісію; ваші умови від цього не гіршають. Порядок акцій, оцінка вигоди й інші рейтинги не залежать від того, чи є в біржі реферальне посилання. Звичайне посилання на акцію без реферального коду теж завжди є на сторінці.",
    terms: "Деякі посилання на сайті реферальні; кожне позначене «реф.». Біржа може платити нам комісію, це не змінює умов акції для вас.",
    card: ["Чесно про комісії", "Реферальні посилання позначені «реф.» і не впливають на порядок акцій. Реклама завжди позначена."],
    label: "реф.", labelTitle: "Реферальне посилання: біржа може платити нам комісію, умови для вас ті самі",
  },
  en: {
    short: "Some exchange links are referral links (marked \"ref\"): the exchange may pay us a commission; your terms stay the same.",
    independence: "We're not an exchange and never hold your funds. Some exchange links are referral links: the exchange may pay us a commission for a sign-up. This never changes the order of promos or the \"you will really get\" estimate — both are computed the same way for every exchange.",
    trust: "Some sign-up buttons use our referral link and are marked \"ref\". The exchange may pay us a commission; your terms are not worse for it. The order of promos, value estimates and other rankings do not depend on whether an exchange has a referral link. A plain link to the promo without a referral code is always on the page too.",
    terms: "Some links on the site are referral links; each is marked \"ref\". The exchange may pay us a commission; this does not change the promo terms for you.",
    card: ["Honest about commissions", "Referral links are marked \"ref\" and never change the order of promos. Ads are always labelled."],
    label: "ref", labelTitle: "Referral link: the exchange may pay us a commission, your terms are the same",
  },
  ru: {
    short: "Некоторые ссылки на биржи реферальные (помечены «реф.»): биржа может платить нам комиссию, для вас условия не меняются.",
    independence: "Мы не биржа и не храним ваши средства. Некоторые ссылки на биржи реферальные: биржа может платить нам комиссию за регистрацию. Это не влияет на порядок акций и на оценку «реально получите» — их считаем одинаково для всех бирж.",
    trust: "Некоторые кнопки регистрации ведут по нашей реферальной ссылке и помечены «реф.». Биржа может платить нам комиссию; ваши условия от этого не хуже. Порядок акций, оценка выгоды и другие рейтинги не зависят от того, есть ли у биржи реферальная ссылка. Обычная ссылка на акцию без реферального кода тоже всегда есть на странице.",
    terms: "Некоторые ссылки на сайте реферальные; каждая помечена «реф.». Биржа может платить нам комиссию, это не меняет условий акции для вас.",
    card: ["Честно о комиссиях", "Реферальные ссылки помечены «реф.» и не влияют на порядок акций. Реклама всегда помечена."],
    label: "реф.", labelTitle: "Реферальная ссылка: биржа может платить нам комиссию, условия для вас те же",
  },
};

export const AFF: Record<Locale, Txt> = AFF_ON ? ON : OFF;
