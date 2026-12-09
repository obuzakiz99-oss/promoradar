import type { Locale } from "./i18n";

/**
 * Search titles and descriptions of the section pages (SEO 03.12). The headings on the pages stay short; what Google shows uses
 * the words people type. Search Console 24–30.11: "bybit bonus", "promo code bybit", "htx sign up bonus", "лаунчпул(ы)" — none of
 * them were in our titles. Titles stay ≤ 48 characters (the layout adds " · PromoRadar"). Only facts the page really shows.
 * Key = the path after the language, without slashes.
 */
export const SEO_META: Record<Locale, Record<string, readonly [string, string]>> = {
  uk: {
    calc: ["Калькулятор бонусу біржі: чи вигідно", "Порахуйте, скільки лишиться від бонусу криптобіржі після комісії: сума бонусу, потрібний обсяг торгівлі й ваша комісія. Безкоштовно."],
    bonuses: ["Бонуси за реєстрацію на криптобіржах", "Які біржі зараз дають бонус новим користувачам і де є бонус без депозиту: умови простими словами, скільки реально можна отримати й чи це гроші, чи ваучер."],
    calendar: ["Календар акцій криптобірж: що стартує й коли", "Календар акцій криптобірж: які бонуси, змагання й Launchpool починаються найближчими днями і що скоро закінчується."],
    launchpools: ["Лаунчпули бірж: список Launchpool і APR", "Усі лаунчпули бірж на одній сторінці: поточний APR кожного пулу, ліміти, дати й калькулятор, скільки ви отримаєте на свою суму."],
    earn: ["Earn на біржах: найвищі ставки на USDT і BTC", "Порівняння Earn на Binance, Bybit, OKX, Bitget, Gate і MEXC: де найвищий відсоток на USDT, BTC, ETH та інші монети. Гнучкі й фіксовані ставки."],
    dex: ["APR пулів DEX: ліквідність, лендинг, фармінг", "Дохідність пулів ліквідності, лендингу й фармінгу в усіх мережах: TVL, базовий APY і винагороди за відкритими даними DefiLlama."],
    drops: ["Аірдропи й роздачі токенів на біржах", "Де біржі роздають токени зараз: аірдропи за утримання монет, продажі нових токенів і завдання. Умови простими словами й дати."],
    "zero-fees": ["Торгівля без комісії: біржі з 0% комісією", "Біржі й DEX, де зараз можна торгувати без комісії: які пари, до якої дати й для кого. Список оновлюється автоматично."],
    unlocks: ["Розблокування токенів: календар", "Календар розблокувань токенів: коли й скільки монет розблокують, яка це частка обігу та чому це може тиснути на ціну."],
    sales: ["Токен-сейли та IDO: календар продажів", "Публічні продажі нових токенів: Launchpad бірж, Binance Wallet та IDO. Що йде зараз, що стартує найближчим часом і умови участі."],
    check: ["Перевірити посилання на біржу: справжнє чи скам", "Вставте посилання з чату чи реклами й дізнайтеся, чи це офіційний сайт або канал біржі, чи підробка. Безкоштовно, без реєстрації."],
    learn: ["Криптобіржі для новачків: з чого почати", "Прості пояснення для новачків: як отримати бонус біржі, що таке Earn, Launchpool, аірдроп і як не потрапити на скам."],
    "learn/safety": ["Безпека в крипті: як не втратити гроші", "Як захистити акаунт на біржі та гаманець: 2FA, seed-фраза, фальшива підтримка й шахрайські аірдропи. Прості правила для новачків."],
    "learn/glossary": ["Словник криптовалют: терміни простими словами", "Що означають APR, APY, KYC, Launchpool, стейкінг, фандинг та інші слова з криптобірж. Коротко й простими словами."],
    "learn/quiz": ["Яка акція біржі мені підходить? Тест", "Кілька простих запитань, щоб зрозуміти, які акції криптобірж підходять саме вам: за досвідом, сумою й готовністю ризикувати."],
    t: ["Токени: де отримати й застейкати", "Список токенів з акціями бірж: де їх зараз роздають, у яких Launchpool беруть участь і де їх застейкати під відсоток."],
    hedge: ["Калькулятор хеджу: Launchpool плюс шорт", "Калькулятор для Launchpool: скільки лишиться, якщо застейкати монету й одночасно відкрити шорт на ф'ючерсах. Враховує фандинг і комісії."],
  },
  en: {
    calc: ["Crypto bonus calculator: is it worth it?", "Work out what is left of a crypto exchange bonus after fees: the bonus, the required trading volume and your fee. Free, no sign-up."],
    bonuses: ["Crypto exchange sign-up bonuses right now", "Which crypto exchanges pay new users a sign-up bonus right now and which need no deposit: plain-language terms, what you can really get, and cash vs voucher."],
    calendar: ["Crypto promo calendar: start and end dates", "Calendar of crypto exchange promos: which bonuses, contests and Launchpools start in the next few days and which ones end soon."],
    launchpools: ["Launchpool list: live APR on every exchange", "Every exchange Launchpool on one page: the current APR of each pool, limits, dates and a calculator for your own amount."],
    earn: ["Best crypto Earn rates: USDT, BTC, ETH", "Compare Earn rates on Binance, Bybit, OKX, Bitget, Gate and MEXC: the highest yield on USDT, BTC, ETH and more. Flexible and fixed."],
    dex: ["DEX and DeFi pool APRs on all chains", "Yields of liquidity pools, lending and farms on all chains: TVL, base APY and rewards, from DefiLlama open data."],
    drops: ["Exchange airdrops and token giveaways", "Where exchanges give out tokens right now: holder airdrops, new token sales and tasks. Plain-language terms and dates."],
    "zero-fees": ["Zero-fee crypto trading: exchanges with 0%", "Exchanges and DEXs where you can trade with zero fees right now: which pairs, until when and for whom. Updated automatically."],
    unlocks: ["Token unlocks calendar: dates and amounts", "Token unlock calendar: when and how many tokens unlock, what share of the supply that is, and why it can push the price down."],
    sales: ["Token sales and IDO calendar", "Public sales of new tokens: exchange Launchpads, Binance Wallet and IDOs. What is live now, what starts soon and how to join."],
    check: ["Is this exchange link real or a scam?", "Paste a link from a chat or an ad and see if it is the exchange's official site or channel, or a fake. Free, no sign-up."],
    learn: ["Crypto exchanges for beginners: start here", "Simple explanations for beginners: how to get an exchange bonus, what Earn, Launchpool and airdrops are, and how to avoid scams."],
    "learn/safety": ["Crypto safety: how not to lose your money", "How to protect your exchange account and wallet: 2FA, seed phrase, fake support and scam airdrops. Simple rules for beginners."],
    "learn/glossary": ["Crypto glossary: terms in plain words", "What APR, APY, KYC, Launchpool, staking, funding and other exchange words mean. Short and in plain words."],
    "learn/quiz": ["Which crypto promo fits me? Short quiz", "A few simple questions to find which crypto exchange promos fit you: by experience, amount and how much risk you accept."],
    t: ["Tokens: where to get and stake them", "Tokens with exchange promos: where they are given out right now, which Launchpools use them and where to stake them."],
    hedge: ["Hedge calculator: Launchpool plus short", "Launchpool hedge calculator: what is left if you stake a coin and short it on futures at the same time. Includes funding and fees."],
  },
  ru: {
    calc: ["Калькулятор бонуса биржи: выгодно ли", "Посчитайте, сколько останется от бонуса криптобиржи после комиссии: сумма бонуса, нужный объём торговли и ваша комиссия. Бесплатно."],
    bonuses: ["Бонусы за регистрацию на криптобиржах", "Какие биржи сейчас дают бонус новым пользователям и где есть бонус без депозита: условия простыми словами, сколько реально можно получить и это деньги или ваучер."],
    calendar: ["Календарь акций криптобирж: что и когда", "Календарь акций криптобирж: какие бонусы, соревнования и Launchpool начинаются в ближайшие дни и что скоро заканчивается."],
    launchpools: ["Лаунчпулы бирж: список Launchpool и APR", "Все лаунчпулы бирж на одной странице: текущий APR каждого пула, лимиты, даты и калькулятор, сколько вы получите на свою сумму."],
    earn: ["Earn на биржах: лучшие ставки на USDT и BTC", "Сравнение Earn на Binance, Bybit, OKX, Bitget, Gate и MEXC: где самый высокий процент на USDT, BTC, ETH и другие монеты. Гибкие и фиксированные ставки."],
    dex: ["APR пулов DEX: ликвидность, лендинг, фарминг", "Доходность пулов ликвидности, лендинга и фарминга во всех сетях: TVL, базовый APY и награды по открытым данным DefiLlama."],
    drops: ["Аирдропы и раздачи токенов на биржах", "Где биржи раздают токены сейчас: аирдропы за удержание монет, продажи новых токенов и задания. Условия простыми словами и даты."],
    "zero-fees": ["Торговля без комиссии: биржи с 0% комиссией", "Биржи и DEX, где сейчас можно торговать без комиссии: какие пары, до какой даты и для кого. Список обновляется автоматически."],
    unlocks: ["Разблокировки токенов: календарь", "Календарь разблокировок токенов: когда и сколько монет разблокируют, какая это доля обращения и почему это может давить на цену."],
    sales: ["Токен-сейлы и IDO: календарь продаж", "Публичные продажи новых токенов: Launchpad бирж, Binance Wallet и IDO. Что идёт сейчас, что скоро стартует и условия участия."],
    check: ["Проверить ссылку на биржу: настоящая или скам", "Вставьте ссылку из чата или рекламы и узнайте, официальный ли это сайт или канал биржи, или подделка. Бесплатно, без регистрации."],
    learn: ["Криптобиржи для новичков: с чего начать", "Простые объяснения для новичков: как получить бонус биржи, что такое Earn, Launchpool, аирдроп и как не попасть на скам."],
    "learn/safety": ["Безопасность в крипте: как не потерять деньги", "Как защитить аккаунт на бирже и кошелёк: 2FA, seed-фраза, фальшивая поддержка и мошеннические аирдропы. Простые правила для новичков."],
    "learn/glossary": ["Словарь криптовалют: термины простыми словами", "Что означают APR, APY, KYC, Launchpool, стейкинг, фандинг и другие слова с криптобирж. Коротко и простыми словами."],
    "learn/quiz": ["Какая акция биржи мне подходит? Тест", "Несколько простых вопросов, чтобы понять, какие акции криптобирж подходят именно вам: по опыту, сумме и готовности рисковать."],
    t: ["Токены: где получить и застейкать", "Список токенов с акциями бирж: где их сейчас раздают, в каких Launchpool участвуют и где их застейкать под процент."],
    hedge: ["Калькулятор хеджа: Launchpool плюс шорт", "Калькулятор для Launchpool: сколько останется, если застейкать монету и одновременно открыть шорт на фьючерсах. Учитывает фандинг и комиссии."],
  },
};
