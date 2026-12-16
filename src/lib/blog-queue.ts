import type { Locale } from "./i18n";
import type { Article } from "./articles";

/**
 * Posts written ahead (owner 04.12: 2 articles a week, must go out without Claude). The site is rebuilt every 30 minutes and a post
 * appears in the list, the sitemap and as a page only after its date (see lib/blog.ts). Evergreen text only: no sums, no rates.
 */
export const QUEUE_DATE: Record<string, string> = {
  "bonus-voucher-or-cash": "2026-12-08T08:00:00Z",
  "withdraw-network": "2026-12-11T08:00:00Z",
  "what-is-kyc": "2026-12-15T08:00:00Z",
  "fake-crypto-promos": "2026-12-18T08:00:00Z",
  "exchange-fees": "2026-12-22T08:00:00Z",
  "referral-links": "2026-12-25T08:00:00Z",
  "protect-exchange-account": "2026-12-29T08:00:00Z",
  "promo-dates": "2027-01-01T08:00:00Z",
};

const uk: Article[] = [
  {
    id: "bonus-voucher-or-cash",
    title: "Бонус, ваучер чи купон: що з цього можна вивести",
    sub: "Чим відрізняються гроші, токени, ваучери й купони від біржі та як дізнатися про це до участі в акції.",
    cta: ["/learn/rewards", "Усі типи нагород"],
    sections: [
      { h: "Чому це важливо", p: ["Дві акції можуть обіцяти однакову суму, але в одній ви отримаєте гроші, а в іншій — купон, який нічого не дасть, якщо ним не торгувати.", "Тому спочатку дивіться не на суму, а на вид нагороди."] },
      { h: "Чотири види нагород", p: ["Гроші на спотовому рахунку (USDT): їх зазвичай можна вивести або обміняти.", "Токени: можна продати, але ціна може впасти до того, як ви їх отримаєте.", "Ваучер або пробні кошти на ф'ючерси: вивести зазвичай можна лише прибуток. Якщо угода збиткова, нагорода зникає.", "Купон на знижку комісії: зменшує витрати, але грошей не дає."] },
      { h: "Де це написано", p: ["У правилах акції шукайте слова voucher, coupon, trial fund, position airdrop або bonus. Майже завжди вони означають не звичайні гроші.", "Також шукайте строк: купон може згоріти через кілька днів після отримання."] },
      { h: "Коли ваучер не потрібен", p: ["Якщо ви не торгуєте ф'ючерсами, ваучер для вас майже нічого не вартий. Не починайте торгувати з плечем лише заради нього."] },
    ],
    faq: [["Чи можна продати ваучер?", "Зазвичай ні: він прив'язаний до вашого акаунта."], ["Чому бонус зник з рахунку?", "Найчастіше минув строк або ви вивели депозит раніше, ніж дозволяють правила."], ["Що вигідніше: токен чи USDT?", "За однакової суми простіше USDT: його ціна майже не змінюється."]],
  },
  {
    id: "withdraw-network",
    title: "Як вивести USDT і не помилитися з мережею",
    sub: "Чому USDT є в різних мережах, як вибрати правильну й що зробити перед першим переказом.",
    cta: ["/learn/safety", "Правила безпеки"],
    sections: [
      { h: "Одна монета, різні мережі", p: ["USDT існує в багатьох мережах: Ethereum, Tron, BNB Chain, Solana та інших. На вигляд це та сама монета, але шляхи в неї різні.", "Мережа відправника й отримувача має збігатися. Якщо ні, гроші можуть загубитися."] },
      { h: "Як вибрати мережу", p: ["Спершу відкрийте сторінку поповнення там, куди надсилаєте, і подивіться, які мережі вона приймає.", "Потім на сторінці виведення виберіть ту саму мережу. Порівняйте комісію: вона в мережах різна."] },
      { h: "Перед переказом", p: ["Скопіюйте адресу, а після вставлення звірте перші й останні символи. Є віруси, які підміняють адресу.", "Перевірте, чи потрібен memo або tag. Якщо він потрібен і ви його не вказали, переказ можуть не зарахувати.", "Надішліть маленьку суму й дочекайтеся, поки вона прийде."] },
      { h: "Якщо вже помилилися", p: ["Напишіть у підтримку біржі, куди надіслали, і додайте номер транзакції. Інколи гроші повертають, але не завжди й часто за плату.", "Тим, хто сам пише й обіцяє повернути гроші, не вірте: це поширений обман."] },
    ],
    faq: [["Яка мережа найдешевша?", "Комісії змінюються й залежать від біржі. Порівняйте їх на сторінці виведення перед переказом."], ["Чому виведення затримують?", "Біржа може перевіряти переказ або ваш акаунт. Подивіться статус у розділі виведень."], ["Чи можна скасувати переказ?", "Після підтвердження в мережі — ні."]],
  },
  {
    id: "what-is-kyc",
    title: "Що таке KYC на біржі та навіщо він для бонусу",
    sub: "Перевірка особи простими словами: які документи просять, чому без неї не дають бонус і як не віддати їх шахраям.",
    cta: ["/bonuses", "Бонуси для новачків"],
    sections: [
      { h: "Що таке KYC", p: ["KYC — це перевірка особи. Біржа просить документ і зазвичай фото або коротке відео обличчя.", "Так вона виконує вимоги закону й перевіряє, що одна людина не створила багато акаунтів."] },
      { h: "Навіщо він для бонусу", p: ["Бонус новачкам зазвичай дають один раз на людину. Перевірка особи це підтверджує.", "Тому майже в кожній такій акції є умова пройти KYC, часто до певної дати."] },
      { h: "Як пройти безпечно", p: ["Завантажуйте документи лише на офіційному сайті або в застосунку. Адресу сайту можна перевірити в нас.", "Ніколи не надсилайте документи в чат, навіть якщо вам пише «підтримка».", "Використовуйте лише свої документи. За чужі акаунт можуть заблокувати разом із грошима."] },
      { h: "Якщо відмовили", p: ["Часті причини: розмите фото, прострочений документ, ім'я не збігається або країна не підтримується.", "Зробіть нове фото при світлі. Якщо причина в країні, інша спроба не допоможе."] },
    ],
    faq: [["Скільки триває перевірка?", "Від кількох хвилин до кількох днів, залежить від біржі."], ["Чи можна купити готовий акаунт?", "Ні. Це порушує правила, а справжній власник може забрати гроші."], ["Чи обов'язковий KYC?", "На більшості великих бірж без нього обмежені бонуси, а часто й виведення."]],
  },
  {
    id: "fake-crypto-promos",
    title: "Фальшиві акції криптобірж: 6 ознак обману",
    sub: "Як відрізнити справжню акцію біржі від шахрайської за хвилину: адреса, обіцянки, оплата й seed-фраза.",
    cta: ["/check", "Перевірити посилання"],
    sections: [
      { h: "Ознаки обману", p: ["1. Просять seed-фразу або код 2FA. Справжній акції вони не потрібні.", "2. Треба заплатити, щоб отримати приз: «податок», «комісія за розблокування», «активація».", "3. Обіцяють гарантований прибуток або подвоїти монети."] },
      { h: "Ще три ознаки", p: ["4. Адреса сайту схожа, але інша: зайва літера, слово або незвичне закінчення.", "5. Підганяють: «залишилося 5 хвилин», «лише сьогодні».", "6. Вам написали першими від імені підтримки або відомої людини."] },
      { h: "Як перевірити", p: ["Відкрийте сайт біржі самі, з закладки, і знайдіть акцію в розділі оголошень.", "Вставте посилання в нашу перевірку. Якщо адреси немає серед офіційних, не вводьте там нічого."] },
      { h: "Якщо вже ввели дані", p: ["Пароль: одразу змініть його на офіційному сайті й увімкніть 2FA.", "Seed-фраза: створіть новий гаманець і перекажіть туди все, що лишилося. Стара фраза вже небезпечна.", "Підключили гаманець і підписали дозвіл: скасуйте дозволи та переведіть гроші на новий гаманець."] },
    ],
    faq: [["Чи бувають справжні безкоштовні роздачі?", "Так, але вони не просять seed-фразу й оплату наперед."], ["Акцію рекламує відома людина. Це надійно?", "Ні. Відео й голос можна підробити, а акаунт — зламати."], ["Куди скаржитися?", "У підтримку справжньої біржі та в сервіс, де побачили рекламу."]],
  },
  {
    id: "exchange-fees",
    title: "Комісії біржі: що ви насправді платите",
    sub: "Мейкер, тейкер, спред і виведення: з чого складаються витрати і як їх порахувати до участі в акції.",
    cta: ["/calc", "Порахувати комісію"],
    sections: [
      { h: "Де біржа бере гроші", p: ["Комісія за угоду: її беруть щоразу, коли ви купуєте або продаєте.", "Спред: різниця між ціною купівлі й продажу. Окремим рядком її не видно, але ви її платите.", "Комісія за виведення: її беруть, коли ви переказуєте монети з біржі."] },
      { h: "Мейкер і тейкер", p: ["Тейкер купує або продає одразу, за ціною, яка вже є в стакані. Його комісія зазвичай вища.", "Мейкер ставить свою ціну й чекає. Його комісія зазвичай нижча.", "Звичайна кнопка «Купити зараз» робить вас тейкером."] },
      { h: "Як порахувати", p: ["Комісія = обсяг × ставка. Обсяг рахується за кожну угоду: і купівля, і продаж.", "Умовний приклад: обсяг 10 000 USDT за ставки 0,1% коштує 10 USDT.", "Своє число шукайте на сторінці комісій біржі: ставка залежить від рівня акаунта і від того, спот це чи ф'ючерси."] },
      { h: "Що це означає для акцій", p: ["Якщо акція вимагає обсяг торгівлі, спершу порахуйте комісію за цей обсяг.", "Якщо комісія більша за нагороду, акція вам не вигідна, навіть коли все виконано."] },
    ],
    faq: [["Чи бувають угоди без комісії?", "Так, біржі інколи роблять 0% на окремі пари. Але спред лишається."], ["Чому заплатив більше, ніж очікував?", "Найчастіше через спред або тому, що угода пройшла як тейкер."], ["Чи впливає токен біржі на комісію?", "На деяких біржах так: можна отримати знижку. Дивіться правила своєї біржі."]],
  },
  {
    id: "referral-links",
    title: "Реферальне посилання: що це й чи варто ним користуватися",
    sub: "Що отримує той, хто дав посилання, що отримуєте ви, і на що дивитися, щоб не переплатити.",
    cta: ["/bonuses", "Бонуси для новачків"],
    sections: [
      { h: "Що це таке", p: ["Реферальне посилання — це адреса біржі з кодом людини, яка вас запросила.", "Якщо ви зареєструєтесь за ним, ця людина отримує частку ваших комісій або разовий бонус."] },
      { h: "Чи коштує це вам грошей", p: ["Зазвичай ні: комісії для вас такі самі.", "Інколи навпаки, ви отримуєте знижку на комісію або бонус новачка."] },
      { h: "На що дивитися", p: ["Посилання має вести на офіційний сайт біржі. Звіряйте адресу.", "Бонус новачка часто дають і без реферального посилання. Порівняйте умови.", "Якщо хтось обіцяє гарантований прибуток за реєстрацію, це вже не реферальна програма, а обман."] },
      { h: "Чесність", p: ["Сайт або блогер, який дає посилання, має про це сказати.", "На PromoRadar деякі посилання бірж реферальні. На умови акцій це не впливає."] },
    ],
    faq: [["Чи можна змінити того, хто мене запросив?", "Зазвичай ні: код прив'язується під час реєстрації."], ["Чи бачить той, хто запросив, мої угоди?", "Як правило, лише загальну суму комісій, без ваших даних і балансу."], ["Чи можна запросити самого себе?", "Ні. Біржі це забороняють і можуть заблокувати бонуси."]],
  },
  {
    id: "protect-exchange-account",
    title: "Як захистити акаунт на біржі: 5 налаштувань",
    sub: "Що ввімкнути одразу після реєстрації, щоб ніхто не вивів ваші гроші.",
    cta: ["/learn/safety", "Правила безпеки"],
    sections: [
      { h: "1. Окремий сильний пароль", p: ["Пароль від біржі не має повторювати пароль від пошти чи інших сайтів.", "Зручно зберігати паролі в менеджері паролів."] },
      { h: "2. 2FA через застосунок", p: ["Увімкніть двофакторний захист через застосунок-автентифікатор, а не через SMS.", "Резервні коди запишіть і зберігайте не в телефоні."] },
      { h: "3. Антифішинговий код", p: ["Багато бірж дозволяють задати слово, яке буде в кожному їхньому листі.", "Лист без цього слова — підробка."] },
      { h: "4. Білий список адрес", p: ["Увімкніть виведення лише на адреси, які ви додали заздалегідь.", "Тоді навіть із вашим паролем гроші не виведуть на чужий гаманець одразу."] },
      { h: "5. Захист пошти", p: ["Хто має доступ до пошти, може скинути пароль від біржі.", "Увімкніть 2FA і на пошті."] },
    ],
    faq: [["Що робити, якщо втратив телефон з 2FA?", "Відновіть доступ через резервні коди або підтримку на офіційному сайті біржі."], ["Чи можна давати комусь доступ до акаунта?", "Ні. Навіть «помічнику» чи «менеджеру»."], ["Як зрозуміти, що акаунт зламали?", "Листи про вхід, якого ви не робили, нові пристрої або зміна налаштувань. Одразу змініть пароль і напишіть у підтримку."]],
  },
  {
    id: "promo-dates",
    title: "Три дати в кожній акції біржі",
    sub: "Коли реєструватися, до коли виконати завдання і коли згорить нагорода: як не пропустити жодну з них.",
    cta: ["/calendar", "Календар акцій"],
    sections: [
      { h: "Дата реєстрації", p: ["Часто треба натиснути «Зареєструватися» або «Join» на сторінці акції.", "Якщо зробити це пізно, угоди до реєстрації можуть не зарахувати."] },
      { h: "Період завдань", p: ["Це дні, коли рахуються ваші депозити, угоди чи обсяг.", "Інколи він закінчується раніше, ніж сама акція."] },
      { h: "Строк нагороди", p: ["Нагороду можуть видати через кілька днів або тижнів після кінця акції.", "Ваучер або купон часто діє обмежений час. Якщо не використати, він згорає."] },
      { h: "Як не заплутатися", p: ["Запишіть усі три дати окремо, щойно прочитаєте правила.", "Дивіться часовий пояс: біржі часто пишуть час за UTC."] },
    ],
    faq: [["Акція ще йде, а мені не зарахували угоди. Чому?", "Можливо, ви не натиснули «Зареєструватися» або угоди були до реєстрації."], ["Коли прийде нагорода?", "Дату виплати шукайте в правилах: зазвичай це кілька робочих днів після кінця акції."], ["Що таке UTC?", "Всесвітній час. Київ зазвичай на 2 години попереду, влітку на 3."]],
  },
];

const en: Article[] = [
  {
    id: "bonus-voucher-or-cash",
    title: "Bonus, voucher or coupon: what can you withdraw",
    sub: "How cash, tokens, vouchers and coupons from an exchange differ, and how to find out before you join a promo.",
    cta: ["/learn/rewards", "All reward types"],
    sections: [
      { h: "Why it matters", p: ["Two promos can promise the same sum, but one gives you cash and the other a coupon that is worth nothing unless you trade.", "So look at the kind of reward first, not at the sum."] },
      { h: "Four kinds of rewards", p: ["Cash on a spot account (USDT): usually can be withdrawn or swapped.", "Tokens: can be sold, but the price can fall before you get them.", "A futures voucher or trial fund: usually only the profit can be withdrawn. If the trade loses, the reward is gone.", "A fee coupon: lowers your costs but gives no cash."] },
      { h: "Where it is written", p: ["In the promo rules look for voucher, coupon, trial fund, position airdrop or bonus. They almost always mean something other than plain cash.", "Look for the deadline too: a coupon can expire a few days after you get it."] },
      { h: "When you do not need a voucher", p: ["If you do not trade futures, a voucher is worth almost nothing to you. Do not start trading with leverage just to use it."] },
    ],
    faq: [["Can I sell a voucher?", "Usually not: it is tied to your account."], ["Why did my bonus disappear?", "Most often it expired, or you withdrew the deposit earlier than the rules allow."], ["Which is better, a token or USDT?", "For the same sum USDT is simpler: its price hardly moves."]],
  },
  {
    id: "withdraw-network",
    title: "How to withdraw USDT without picking the wrong network",
    sub: "Why USDT exists on several networks, how to pick the right one and what to do before the first transfer.",
    cta: ["/learn/safety", "Safety rules"],
    sections: [
      { h: "One coin, many networks", p: ["USDT exists on many networks: Ethereum, Tron, BNB Chain, Solana and others. It looks like the same coin, but it travels different roads.", "The sender's and receiver's networks must match. If they do not, the money can be lost."] },
      { h: "How to pick the network", p: ["First open the deposit page where you are sending the money and see which networks it accepts.", "Then choose the same network on the withdrawal page. Compare the fee: it differs between networks."] },
      { h: "Before the transfer", p: ["Copy the address, then check the first and last characters after you paste it. Some viruses replace the address.", "See if a memo or tag is needed. If it is and you leave it out, the transfer may not be credited.", "Send a small sum and wait until it arrives."] },
      { h: "If you already made a mistake", p: ["Contact support of the exchange you sent the money to and give the transaction number. Sometimes the money is returned, but not always and often for a fee.", "Do not trust people who write first and promise to get your money back: it is a common scam."] },
    ],
    faq: [["Which network is the cheapest?", "Fees change and depend on the exchange. Compare them on the withdrawal page before you send."], ["Why is my withdrawal delayed?", "The exchange may be checking the transfer or your account. See the status in the withdrawals section."], ["Can I cancel a transfer?", "Not after it is confirmed on the network."]],
  },
  {
    id: "what-is-kyc",
    title: "What is KYC on an exchange and why bonuses need it",
    sub: "Identity checks in plain words: which documents are asked for, why there is no bonus without them and how to avoid scammers.",
    cta: ["/bonuses", "New-user bonuses"],
    sections: [
      { h: "What KYC is", p: ["KYC is an identity check. The exchange asks for a document and usually a photo or a short video of your face.", "This is how it follows the law and checks that one person has not made many accounts."] },
      { h: "Why a bonus needs it", p: ["A new-user bonus is usually given once per person. The identity check proves that.", "So almost every promo of this kind asks you to pass KYC, often before a certain date."] },
      { h: "How to do it safely", p: ["Upload documents only on the official site or app. You can check the site address with our tool.", "Never send documents in a chat, even if \"support\" writes to you.", "Use only your own documents. With someone else's, the account can be blocked together with the money."] },
      { h: "If you were refused", p: ["Common reasons: a blurry photo, an expired document, a name that does not match or a country that is not supported.", "Take a new photo in good light. If the reason is your country, another try will not help."] },
    ],
    faq: [["How long does it take?", "From a few minutes to a few days, depending on the exchange."], ["Can I buy a ready account?", "No. It breaks the rules, and the real owner can take the money."], ["Is KYC required?", "On most big exchanges bonuses, and often withdrawals, are limited without it."]],
  },
  {
    id: "fake-crypto-promos",
    title: "Fake crypto exchange promos: 6 signs of a scam",
    sub: "How to tell a real exchange promo from a scam in a minute: the address, the promises, the payment and the seed phrase.",
    cta: ["/check", "Check a link"],
    sections: [
      { h: "Signs of a scam", p: ["1. They ask for your seed phrase or 2FA code. A real promo does not need them.", "2. You have to pay to get the prize: a \"tax\", an \"unlock fee\", an \"activation\".", "3. They promise guaranteed profit or to double your coins."] },
      { h: "Three more signs", p: ["4. The site address is similar but different: an extra letter, a word or an unusual ending.", "5. They rush you: \"5 minutes left\", \"today only\".", "6. They wrote to you first as support or as a famous person."] },
      { h: "How to check", p: ["Open the exchange site yourself, from a bookmark, and find the promo in its announcements.", "Paste the link into our checker. If the address is not among the official ones, do not enter anything there."] },
      { h: "If you already entered your data", p: ["Password: change it on the official site right away and turn on 2FA.", "Seed phrase: make a new wallet and move everything that is left there. The old phrase is no longer safe.", "Connected a wallet and signed a permission: revoke the permissions and move the money to a new wallet."] },
    ],
    faq: [["Do real free giveaways exist?", "Yes, but they do not ask for a seed phrase or payment first."], ["A famous person advertises it. Is it safe?", "No. Video and voice can be faked, and an account can be hacked."], ["Where do I report it?", "To the real exchange's support and to the service where you saw the ad."]],
  },
  {
    id: "exchange-fees",
    title: "Exchange fees: what you actually pay",
    sub: "Maker, taker, spread and withdrawal: what your costs are made of and how to count them before joining a promo.",
    cta: ["/calc", "Calculate the fee"],
    sections: [
      { h: "Where the exchange takes money", p: ["Trading fee: charged every time you buy or sell.", "Spread: the gap between the buy and sell price. You don’t see it as a separate line, but you pay it.", "Withdrawal fee: charged when you move coins off the exchange."] },
      { h: "Maker and taker", p: ["A taker buys or sells right away at a price already in the order book. The fee is usually higher.", "A maker sets their own price and waits. The fee is usually lower.", "The usual “Buy now” button makes you a taker."] },
      { h: "How to count it", p: ["Fee = volume × rate. Volume counts every trade: both buying and selling.", "A made-up example: 10,000 USDT of volume at a 0.1% rate costs 10 USDT.", "Find your own rate on the exchange’s fee page: it depends on your account level and on spot or futures."] },
      { h: "What it means for promos", p: ["If a promo asks for trading volume, first count the fee for that volume.", "If the fee is bigger than the reward, the promo doesn’t pay off, even if you finish everything."] },
    ],
    faq: [["Are there trades with no fee?", "Yes, exchanges sometimes run 0% on some pairs. The spread is still there."], ["Why did I pay more than I expected?", "Most often because of the spread, or because the trade went through as a taker."], ["Does the exchange token lower fees?", "On some exchanges, yes. Check your exchange’s rules."]],
  },
  {
    id: "referral-links",
    title: "Referral links: what they are and whether to use them",
    sub: "What the person who shared the link gets, what you get, and what to check so you don’t overpay.",
    cta: ["/bonuses", "Bonuses for new users"],
    sections: [
      { h: "What it is", p: ["A referral link is the exchange address with the code of the person who invited you.", "If you sign up with it, that person gets a share of your fees or a one-time bonus."] },
      { h: "Does it cost you money", p: ["Usually not: your fees stay the same.", "Sometimes it’s the other way round and you get a fee discount or a new-user bonus."] },
      { h: "What to check", p: ["The link must lead to the official exchange site. Check the address.", "The new-user bonus is often given without a referral link too. Compare the terms.", "If someone promises guaranteed profit for signing up, it’s not a referral program but a scam."] },
      { h: "Honesty", p: ["A site or blogger who shares links should say so.", "PromoRadar says it on every page: see the note at the bottom of the site. A referral link never changes the promo terms."] },
    ],
    faq: [["Can I change who invited me?", "Usually not: the code is tied to your account at sign-up."], ["Does the inviter see my trades?", "As a rule only the total of fees, without your data or balance."], ["Can I invite myself?", "No. Exchanges forbid it and can cancel bonuses."]],
  },
  {
    id: "protect-exchange-account",
    title: "How to protect your exchange account: 5 settings",
    sub: "What to turn on right after you sign up so nobody can withdraw your money.",
    cta: ["/learn/safety", "Safety rules"],
    sections: [
      { h: "1. A separate strong password", p: ["Your exchange password shouldn’t repeat your email password or any other.", "A password manager makes this easy."] },
      { h: "2. 2FA with an app", p: ["Turn on two-factor protection with an authenticator app, not SMS.", "Write down the backup codes and keep them off your phone."] },
      { h: "3. Anti-phishing code", p: ["Many exchanges let you set a word that appears in every email they send.", "An email without that word is fake."] },
      { h: "4. Address whitelist", p: ["Allow withdrawals only to addresses you added in advance.", "Then even with your password, money can’t go straight to a stranger’s wallet."] },
      { h: "5. Protect your email", p: ["Whoever controls your email can reset the exchange password.", "Turn on 2FA for your email too."] },
    ],
    faq: [["What if I lost the phone with 2FA?", "Restore access with backup codes or through support on the official exchange site."], ["Can I give someone access to my account?", "No. Not even a “helper” or “manager”."], ["How do I know my account was hacked?", "Login emails you didn’t cause, new devices or changed settings. Change the password at once and contact support."]],
  },
  {
    id: "promo-dates",
    title: "The three dates in every exchange promo",
    sub: "When to register, when to finish the tasks and when the reward expires: how not to miss any of them.",
    cta: ["/calendar", "Promo calendar"],
    sections: [
      { h: "Registration date", p: ["You often have to click “Register” or “Join” on the promo page.", "If you do it late, trades made before registering may not count."] },
      { h: "Task period", p: ["These are the days when your deposits, trades or volume are counted.", "Sometimes it ends earlier than the promo itself."] },
      { h: "Reward expiry", p: ["The reward may arrive days or weeks after the promo ends.", "A voucher or coupon is often valid for a limited time. If you don’t use it, it expires."] },
      { h: "How not to get confused", p: ["Write down all three dates separately as soon as you read the rules.", "Check the time zone: exchanges usually give times in UTC."] },
    ],
    faq: [["The promo is still on, but my trades weren’t counted. Why?", "Maybe you didn’t click “Register”, or the trades were made before registering."], ["When will the reward arrive?", "Look for the payout date in the rules: usually a few working days after the promo ends."], ["What is UTC?", "World time. Kyiv is usually 2 hours ahead, 3 in summer."]],
  },
];

const ru: Article[] = [
  {
    id: "bonus-voucher-or-cash",
    title: "Бонус, ваучер или купон: что из этого можно вывести",
    sub: "Чем отличаются деньги, токены, ваучеры и купоны от биржи и как узнать об этом до участия в акции.",
    cta: ["/learn/rewards", "Все типы наград"],
    sections: [
      { h: "Почему это важно", p: ["Две акции могут обещать одинаковую сумму, но в одной вы получите деньги, а в другой — купон, который ничего не даст, если им не торговать.", "Поэтому сначала смотрите не на сумму, а на вид награды."] },
      { h: "Четыре вида наград", p: ["Деньги на спотовом счёте (USDT): их обычно можно вывести или обменять.", "Токены: можно продать, но цена может упасть до того, как вы их получите.", "Ваучер или пробные средства на фьючерсы: вывести обычно можно только прибыль. Если сделка убыточная, награда исчезает.", "Купон на скидку комиссии: уменьшает расходы, но денег не даёт."] },
      { h: "Где это написано", p: ["В правилах акции ищите слова voucher, coupon, trial fund, position airdrop или bonus. Почти всегда они означают не обычные деньги.", "Также ищите срок: купон может сгореть через несколько дней после получения."] },
      { h: "Когда ваучер не нужен", p: ["Если вы не торгуете фьючерсами, ваучер для вас почти ничего не стоит. Не начинайте торговать с плечом только ради него."] },
    ],
    faq: [["Можно ли продать ваучер?", "Обычно нет: он привязан к вашему аккаунту."], ["Почему бонус исчез со счёта?", "Чаще всего истёк срок или вы вывели депозит раньше, чем разрешают правила."], ["Что выгоднее: токен или USDT?", "При одинаковой сумме проще USDT: его цена почти не меняется."]],
  },
  {
    id: "withdraw-network",
    title: "Как вывести USDT и не ошибиться с сетью",
    sub: "Почему USDT есть в разных сетях, как выбрать правильную и что сделать перед первым переводом.",
    cta: ["/learn/safety", "Правила безопасности"],
    sections: [
      { h: "Одна монета, разные сети", p: ["USDT существует во многих сетях: Ethereum, Tron, BNB Chain, Solana и других. На вид это та же монета, но пути у неё разные.", "Сеть отправителя и получателя должна совпадать. Если нет, деньги могут потеряться."] },
      { h: "Как выбрать сеть", p: ["Сначала откройте страницу пополнения там, куда отправляете, и посмотрите, какие сети она принимает.", "Потом на странице вывода выберите ту же сеть. Сравните комиссию: она в сетях разная."] },
      { h: "Перед переводом", p: ["Скопируйте адрес, а после вставки сверьте первые и последние символы. Есть вирусы, которые подменяют адрес.", "Проверьте, нужен ли memo или tag. Если он нужен, а вы его не указали, перевод могут не зачислить.", "Отправьте маленькую сумму и дождитесь, пока она придёт."] },
      { h: "Если уже ошиблись", p: ["Напишите в поддержку биржи, куда отправили, и добавьте номер транзакции. Иногда деньги возвращают, но не всегда и часто за плату.", "Тем, кто сам пишет и обещает вернуть деньги, не верьте: это распространённый обман."] },
    ],
    faq: [["Какая сеть самая дешёвая?", "Комиссии меняются и зависят от биржи. Сравните их на странице вывода перед переводом."], ["Почему вывод задерживают?", "Биржа может проверять перевод или ваш аккаунт. Посмотрите статус в разделе выводов."], ["Можно ли отменить перевод?", "После подтверждения в сети — нет."]],
  },
  {
    id: "what-is-kyc",
    title: "Что такое KYC на бирже и зачем он для бонуса",
    sub: "Проверка личности простыми словами: какие документы просят, почему без неё не дают бонус и как не отдать их мошенникам.",
    cta: ["/bonuses", "Бонусы для новичков"],
    sections: [
      { h: "Что такое KYC", p: ["KYC — это проверка личности. Биржа просит документ и обычно фото или короткое видео лица.", "Так она выполняет требования закона и проверяет, что один человек не создал много аккаунтов."] },
      { h: "Зачем он для бонуса", p: ["Бонус новичкам обычно дают один раз на человека. Проверка личности это подтверждает.", "Поэтому почти в каждой такой акции есть условие пройти KYC, часто до определённой даты."] },
      { h: "Как пройти безопасно", p: ["Загружайте документы только на официальном сайте или в приложении. Адрес сайта можно проверить у нас.", "Никогда не отправляйте документы в чат, даже если вам пишет «поддержка».", "Используйте только свои документы. За чужие аккаунт могут заблокировать вместе с деньгами."] },
      { h: "Если отказали", p: ["Частые причины: размытое фото, просроченный документ, имя не совпадает или страна не поддерживается.", "Сделайте новое фото при свете. Если причина в стране, другая попытка не поможет."] },
    ],
    faq: [["Сколько длится проверка?", "От нескольких минут до нескольких дней, зависит от биржи."], ["Можно ли купить готовый аккаунт?", "Нет. Это нарушает правила, а настоящий владелец может забрать деньги."], ["Обязателен ли KYC?", "На большинстве крупных бирж без него ограничены бонусы, а часто и вывод."]],
  },
  {
    id: "fake-crypto-promos",
    title: "Фальшивые акции криптобирж: 6 признаков обмана",
    sub: "Как отличить настоящую акцию биржи от мошеннической за минуту: адрес, обещания, оплата и seed-фраза.",
    cta: ["/check", "Проверить ссылку"],
    sections: [
      { h: "Признаки обмана", p: ["1. Просят seed-фразу или код 2FA. Настоящей акции они не нужны.", "2. Нужно заплатить, чтобы получить приз: «налог», «комиссия за разблокировку», «активация».", "3. Обещают гарантированную прибыль или удвоить монеты."] },
      { h: "Ещё три признака", p: ["4. Адрес сайта похож, но другой: лишняя буква, слово или необычное окончание.", "5. Подгоняют: «осталось 5 минут», «только сегодня».", "6. Вам написали первыми от имени поддержки или известного человека."] },
      { h: "Как проверить", p: ["Откройте сайт биржи сами, из закладки, и найдите акцию в разделе объявлений.", "Вставьте ссылку в нашу проверку. Если адреса нет среди официальных, ничего там не вводите."] },
      { h: "Если уже ввели данные", p: ["Пароль: сразу смените его на официальном сайте и включите 2FA.", "Seed-фраза: создайте новый кошелёк и переведите туда всё, что осталось. Старая фраза уже небезопасна.", "Подключили кошелёк и подписали разрешение: отзовите разрешения и переведите деньги на новый кошелёк."] },
    ],
    faq: [["Бывают ли настоящие бесплатные раздачи?", "Да, но они не просят seed-фразу и оплату вперёд."], ["Акцию рекламирует известный человек. Это надёжно?", "Нет. Видео и голос можно подделать, а аккаунт — взломать."], ["Куда жаловаться?", "В поддержку настоящей биржи и в сервис, где увидели рекламу."]],
  },
  {
    id: "exchange-fees",
    title: "Комиссии биржи: что вы на самом деле платите",
    sub: "Мейкер, тейкер, спред и вывод: из чего складываются расходы и как их посчитать до участия в акции.",
    cta: ["/calc", "Посчитать комиссию"],
    sections: [
      { h: "Где биржа берёт деньги", p: ["Комиссия за сделку: её берут каждый раз, когда вы покупаете или продаёте.", "Спред: разница между ценой покупки и продажи. Отдельной строкой её не видно, но вы её платите.", "Комиссия за вывод: её берут, когда вы переводите монеты с биржи."] },
      { h: "Мейкер и тейкер", p: ["Тейкер покупает или продаёт сразу, по цене, которая уже есть в стакане. Его комиссия обычно выше.", "Мейкер ставит свою цену и ждёт. Его комиссия обычно ниже.", "Обычная кнопка «Купить сейчас» делает вас тейкером."] },
      { h: "Как посчитать", p: ["Комиссия = объём × ставка. Объём считается за каждую сделку: и покупку, и продажу.", "Условный пример: объём 10 000 USDT при ставке 0,1% стоит 10 USDT.", "Своё число ищите на странице комиссий биржи: ставка зависит от уровня аккаунта и от того, спот это или фьючерсы."] },
      { h: "Что это значит для акций", p: ["Если акция требует объём торговли, сначала посчитайте комиссию за этот объём.", "Если комиссия больше награды, акция вам не выгодна, даже если всё выполнено."] },
    ],
    faq: [["Бывают ли сделки без комиссии?", "Да, биржи иногда делают 0% на отдельные пары. Но спред остаётся."], ["Почему заплатил больше, чем ожидал?", "Чаще всего из-за спреда или потому, что сделка прошла как тейкер."], ["Влияет ли токен биржи на комиссию?", "На некоторых биржах да: можно получить скидку. Смотрите правила своей биржи."]],
  },
  {
    id: "referral-links",
    title: "Реферальная ссылка: что это и стоит ли ей пользоваться",
    sub: "Что получает тот, кто дал ссылку, что получаете вы и на что смотреть, чтобы не переплатить.",
    cta: ["/bonuses", "Бонусы для новичков"],
    sections: [
      { h: "Что это такое", p: ["Реферальная ссылка — это адрес биржи с кодом человека, который вас пригласил.", "Если вы зарегистрируетесь по ней, этот человек получит часть ваших комиссий или разовый бонус."] },
      { h: "Стоит ли это вам денег", p: ["Обычно нет: комиссии для вас такие же.", "Иногда наоборот, вы получаете скидку на комиссию или бонус новичка."] },
      { h: "На что смотреть", p: ["Ссылка должна вести на официальный сайт биржи. Сверяйте адрес.", "Бонус новичка часто дают и без реферальной ссылки. Сравните условия.", "Если кто-то обещает гарантированную прибыль за регистрацию, это уже не реферальная программа, а обман."] },
      { h: "Честность", p: ["Сайт или блогер, который даёт ссылку, должен об этом сказать.", "На PromoRadar некоторые ссылки бирж реферальные. На условия акций это не влияет."] },
    ],
    faq: [["Можно ли сменить того, кто меня пригласил?", "Обычно нет: код привязывается при регистрации."], ["Видит ли пригласивший мои сделки?", "Как правило, только общую сумму комиссий, без ваших данных и баланса."], ["Можно ли пригласить самого себя?", "Нет. Биржи это запрещают и могут отменить бонусы."]],
  },
  {
    id: "protect-exchange-account",
    title: "Как защитить аккаунт на бирже: 5 настроек",
    sub: "Что включить сразу после регистрации, чтобы никто не вывел ваши деньги.",
    cta: ["/learn/safety", "Правила безопасности"],
    sections: [
      { h: "1. Отдельный сильный пароль", p: ["Пароль от биржи не должен повторять пароль от почты или других сайтов.", "Удобно хранить пароли в менеджере паролей."] },
      { h: "2. 2FA через приложение", p: ["Включите двухфакторную защиту через приложение-аутентификатор, а не через SMS.", "Резервные коды запишите и храните не в телефоне."] },
      { h: "3. Антифишинговый код", p: ["Многие биржи позволяют задать слово, которое будет в каждом их письме.", "Письмо без этого слова — подделка."] },
      { h: "4. Белый список адресов", p: ["Включите вывод только на адреса, которые вы добавили заранее.", "Тогда даже с вашим паролем деньги не выведут на чужой кошелёк сразу."] },
      { h: "5. Защита почты", p: ["Кто имеет доступ к почте, может сбросить пароль от биржи.", "Включите 2FA и на почте."] },
    ],
    faq: [["Что делать, если потерял телефон с 2FA?", "Восстановите доступ через резервные коды или поддержку на официальном сайте биржи."], ["Можно ли давать кому-то доступ к аккаунту?", "Нет. Даже «помощнику» или «менеджеру»."], ["Как понять, что аккаунт взломали?", "Письма о входе, которого вы не делали, новые устройства или смена настроек. Сразу смените пароль и напишите в поддержку."]],
  },
  {
    id: "promo-dates",
    title: "Три даты в каждой акции биржи",
    sub: "Когда регистрироваться, до какого числа выполнить задания и когда сгорит награда: как не пропустить ни одну.",
    cta: ["/calendar", "Календарь акций"],
    sections: [
      { h: "Дата регистрации", p: ["Часто нужно нажать «Зарегистрироваться» или «Join» на странице акции.", "Если сделать это поздно, сделки до регистрации могут не засчитать."] },
      { h: "Период заданий", p: ["Это дни, когда считаются ваши депозиты, сделки или объём.", "Иногда он заканчивается раньше самой акции."] },
      { h: "Срок награды", p: ["Награду могут выдать через несколько дней или недель после конца акции.", "Ваучер или купон часто действует ограниченное время. Если не использовать, он сгорает."] },
      { h: "Как не запутаться", p: ["Запишите все три даты отдельно, как только прочитаете правила.", "Смотрите часовой пояс: биржи часто пишут время по UTC."] },
    ],
    faq: [["Акция ещё идёт, а мне не засчитали сделки. Почему?", "Возможно, вы не нажали «Зарегистрироваться» или сделки были до регистрации."], ["Когда придёт награда?", "Дату выплаты ищите в правилах: обычно это несколько рабочих дней после конца акции."], ["Что такое UTC?", "Всемирное время. Киев обычно на 2 часа впереди, летом на 3."]],
  },
];

export const QUEUE: Record<Locale, Article[]> = { uk, en, ru };
