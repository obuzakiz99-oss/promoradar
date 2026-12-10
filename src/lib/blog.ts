import type { Locale } from "./i18n";
import { ARTICLES, articleDate, type Article } from "./articles";
import { QUEUE, QUEUE_DATE } from "./blog-queue";

/**
 * Blog (owner 04.12: "зроби блог для сайту"). New post = one entry in each language below + its date in POST_DATE.
 * General education only: no bonus amounts or rates (they change), numbers in examples are made up and say so.
 * The /blog/ page also lists the older articles from /learn/a/ (their addresses stay the same).
 */
const POST_DATE: Record<string, string> = {
  "crypto-exchange-promotions": "2026-12-04T09:00:00Z",
  "is-promo-worth-it": "2026-12-04T08:00:00Z",
  "before-you-register": "2026-12-04T07:00:00Z",
  "which-exchange-signup-bonus": "2026-12-10T00:00:00Z",
};

const uk: Article[] = [
  {
    id: "crypto-exchange-promotions",
    title: "Промоакції криптобірж: які бувають і що з них реально взяти",
    sub: "Шість видів промоакцій криптобірж простими словами: що треба зробити, що ви отримаєте й де можна втратити гроші.",
    cta: ["/", "Дивитися всі акції зараз"],
    sections: [
      { h: "Навіщо біржі роздають гроші", p: [
        "Біржа заробляє на комісіях. Тому їй вигідно заплатити за нового користувача: частина людей залишиться й торгуватиме.",
        "Звідси просте правило: у кожної акції є умова, вигідна біржі. Ваше завдання — знайти цю умову й порахувати, чи вона вигідна вам.",
      ] },
      { h: "Бонус новачкам і завдання", p: [
        "Бонус за реєстрацію: створюєте акаунт, проходите перевірку особи (KYC) і виконуєте завдання. Велика сума в рекламі — це зазвичай усі завдання разом.",
        "Завдання для всіх: поповнити рахунок, зробити угоду, запросити друга. Часто платять ваучером, а не грошима.",
      ] },
      { h: "Launchpool, Earn і аірдропи", p: [
        "Launchpool: блокуєте монету на кілька днів і отримуєте новий токен. Ризик — ціна заблокованої монети може впасти.",
        "Earn: кладете монети під відсоток. Це не банківський вклад: державної гарантії немає.",
        "Аірдроп: роздача токенів за те, що ви тримаєте монету або виконали завдання. Справжній аірдроп ніколи не просить seed-фразу.",
      ] },
      { h: "Торгові змагання", p: [
        "Приз отримують ті, хто наторгував найбільше. Для звичайної людини це найризикованіший вид акції: комісії та збитки можуть з'їсти приз.",
        "Якщо ви й так не збиралися торгувати, змагання найчастіше варто пропустити.",
      ] },
      { h: "Як обрати акцію за три кроки", p: [
        "1. Подивіться, хто може брати участь: інколи акція лише для певних країн або лише для нових користувачів.",
        "2. Дізнайтеся, у чому нагорода: гроші, ваучер чи токен. Ваучер зазвичай не можна вивести.",
        "3. Порахуйте витрати: потрібний обсяг торгівлі помножте на комісію. Якщо вийшло більше за нагороду, пропускайте.",
      ] },
    ],
    faq: [
      ["Які промоакції найпростіші для новачка?", "Зазвичай бонуси за реєстрацію без торгівлі та гнучкий Earn зі стейблкоїном. Але й там є ризик самої біржі."],
      ["Чи можна брати участь на кількох біржах?", "Так, якщо на кожній ви реєструєтесь уперше й лише від свого імені. Два акаунти на одній біржі — порушення правил."],
      ["Скільки можна заробити на промоакціях?", "Гарантованої суми немає. На PromoRadar ми там, де можемо, показуємо, скільки ймовірно отримає звичайна людина, а не лише максимум із реклами."],
    ],
  },
  {
    id: "is-promo-worth-it",
    title: "Чи вигідна акція біржі: рахуємо комісію за хвилину",
    sub: "Як зрозуміти, чи бонус більший за витрати: проста формула, приклад і помилки, через які люди йдуть у мінус.",
    cta: ["/calc", "Порахувати в калькуляторі"],
    sections: [
      { h: "Формула", p: [
        "Витрати = обсяг торгівлі × комісія. Вигода = бонус − витрати.",
        "Обсяг — це сума всіх угод: і купівлі, і продажу. Купили на 100 USDT і продали на 100 USDT — обсяг 200 USDT.",
      ] },
      { h: "Приклад (цифри вигадані)", p: [
        "Бонус 20 USDT, потрібен обсяг 10 000 USDT, комісія 0,1%. Витрати: 10 000 × 0,1% = 10 USDT. Залишиться приблизно 10 USDT.",
        "Той самий бонус, але обсяг 30 000 USDT. Витрати: 30 USDT. Ви в мінусі на 10 USDT, навіть якщо все виконали.",
      ] },
      { h: "Що ще забирає гроші", p: [
        "Різниця між ціною купівлі та продажу (спред). У непопулярних монет вона може бути більшою за комісію.",
        "Рух ціни: поки ви набираєте обсяг, монета може подешевшати. На ф'ючерсах із плечем збиток росте швидше.",
        "Комісія за виведення. Вона залежить від мережі, тому перевірте її до депозиту.",
      ] },
      { h: "Коли акція варта часу", p: [
        "Коли нагороду можна вивести грошима, обсяг малий або взагалі не потрібен, а умови написані чітко.",
        "Якщо нагорода — ваучер на ф'ючерси, не рахуйте його як гроші: вивести зазвичай можна лише прибуток із нього.",
      ] },
    ],
    faq: [
      ["Де подивитися свою комісію?", "На сторінці комісій біржі або у вікні угоди. Вона може відрізнятися для спотової торгівлі та ф'ючерсів."],
      ["Чи рахувати знижку на комісію?", "Так, якщо вона вже діє у вашому акаунті. Обіцяну на майбутнє краще не рахувати."],
      ["Бонус більший за витрати. Можна починати?", "Спершу перевірте країну, строк і чи можна вивести нагороду. І не торгуйте більшою сумою, ніж готові втратити."],
    ],
  },
  {
    id: "before-you-register",
    title: "Перед реєстрацією на біржі: 7 речей, які варто перевірити",
    sub: "Короткий список для новачка: адреса сайту, країна, документи, захист акаунта й виведення грошей.",
    cta: ["/check", "Перевірити посилання на біржу"],
    sections: [
      { h: "До реєстрації", p: [
        "1. Адреса сайту. Шахраї міняють одну літеру або додають слово. Не заходьте з реклами: вставте посилання в нашу перевірку.",
        "2. Ваша країна. Подивіться, чи працює біржа у вас і чи доступна для вашої країни саме ця акція.",
        "3. Посилання або код. Якщо бонус дають за ними, додати їх після реєстрації зазвичай уже не можна.",
      ] },
      { h: "Під час реєстрації", p: [
        "4. Документи. Завантажуйте їх лише на офіційному сайті або в застосунку біржі, ніколи в чаті.",
        "5. Захист. Увімкніть двофакторний вхід (2FA) через застосунок, а не SMS. Код нікому не кажіть.",
      ] },
      { h: "До першого депозиту", p: [
        "6. Виведення. Дізнайтеся, у якій мережі та за яку комісію можна забрати гроші назад.",
        "7. Мала сума. Спершу надішліть трохи й перевірте, що гроші прийшли. Мережа на обох сторонах має збігатися.",
      ] },
      { h: "Коли зупинитися", p: [
        "Якщо просять seed-фразу, код 2FA або оплату «за розблокування» — це обман. Закрийте сторінку.",
        "Якщо обіцяють гарантований прибуток, не переказуйте гроші: гарантій у крипті немає.",
      ] },
    ],
    faq: [
      ["Чи можна користуватися біржею без перевірки особи?", "На багатьох біржах без неї обмежені виведення та бонуси. Подивіться правила саме вашої біржі."],
      ["Скільки грошей класти на початку?", "Стільки, скільки готові втратити. Для першої спроби досить мінімальної суми, яка вистачить на комісію виведення."],
      ["Як дізнатися, що підтримка справжня?", "Пишіть їй самі через офіційний застосунок. Справжня підтримка не пише першою й не просить паролів."],
    ],
  },
  {
    id: "which-exchange-signup-bonus",
    title: "Яка біржа дає бонус за реєстрацію і як вибрати",
    sub: "Які бувають бонуси за реєстрацію, як порівняти їх між біржами і на що дивитися, щоб бонус справді щось дав.",
    cta: ["/bonuses", "Бонуси за реєстрацію зараз"],
    sections: [
      { h: "Хто дає бонус за реєстрацію", p: ["Майже всі великі біржі мають акції для нових користувачів: Binance, Bybit, OKX, Bitget, MEXC, Gate, BingX, KuCoin та інші.", "Але умови змінюються щотижня. Тому «найкращу біржу для бонусу» треба дивитися на сьогодні, а не з рейтингу річної давнини. Актуальний список — на нашій сторінці бонусів."] },
      { h: "Які бувають бонуси", p: ["Гроші (USDT) на рахунок: найкращий варіант, їх зазвичай можна вивести.", "Ваучер або купон на ф'ючерси: вивести його не можна, лише прибуток від торгівлі ним.", "Знижка на комісію: зменшує витрати, але грошей не дає.", "Токени або участь у розіграші: результат залежить від удачі чи ціни токена."] },
      { h: "Як порівняти дві біржі", p: ["1. У чому нагорода: гроші, ваучер чи купон.", "2. Що треба зробити: депозит, обсяг торгівлі, запрошення друга.", "3. Скільки це коштує: обсяг × комісія. Якщо витрати більші за бонус, він невигідний.", "4. Чи доступна акція у вашій країні і чи потрібна верифікація.", "5. До якої дати треба виконати умови і коли згорить нагорода."] },
      { h: "Бонус без депозиту", p: ["Буває, але рідко: за верифікацію, перше завдання чи вхід у застосунок. Зазвичай це невелика сума або ваучер.", "Якщо обіцяють велику суму «просто за реєстрацію», уважно читайте правила. А якщо просять заплатити, щоб отримати приз, — це обман."] },
      { h: "Як не втратити бонус", p: ["Реєструйтеся лише на офіційному сайті й одразу ввімкніть 2FA.", "Натисніть «Взяти участь» на сторінці акції, якщо така кнопка є.", "Не виводьте депозит раніше, ніж дозволяють правила: бонус можуть забрати."] },
    ],
    faq: [["Чи можна взяти бонус новачка на кількох біржах?", "Так, на кожній біржі окремо. А на одній біржі — лише раз на людину."], ["Що вигідніше: великий бонус чи малий?", "Той, де нагорода — гроші, а умови дешеві. Великий ваучер з дорогим обсягом торгівлі часто дає менше, ніж малий бонус у USDT."], ["Чи потрібен промокод?", "Інколи так. Його вводять під час реєстрації, а пізніше зазвичай уже не додати."]],
  },
];

const en: Article[] = [
  {
    id: "crypto-exchange-promotions",
    title: "Crypto exchange promotions: types and what you really get",
    sub: "Six kinds of crypto exchange promotions in plain words: what you have to do, what you get and where you can lose money.",
    cta: ["/", "See all promos now"],
    sections: [
      { h: "Why exchanges give money away", p: [
        "An exchange earns from fees. Paying for a new user makes sense for it: some people will stay and trade.",
        "So there is a simple rule: every promo has a condition that is good for the exchange. Your job is to find it and work out if it is good for you.",
      ] },
      { h: "New-user bonuses and tasks", p: [
        "Sign-up bonus: you create an account, verify your identity (KYC) and finish tasks. The big number in the ad is usually all the tasks together.",
        "Tasks for everyone: make a deposit, make a trade, invite a friend. They often pay with a voucher, not cash.",
      ] },
      { h: "Launchpool, Earn and airdrops", p: [
        "Launchpool: you lock a coin for a few days and get a new token. The risk is that the locked coin can fall in price.",
        "Earn: you put coins in and get interest. It is not a bank deposit: there is no state guarantee.",
        "Airdrop: a token giveaway for holding a coin or finishing tasks. A real airdrop never asks for your seed phrase.",
      ] },
      { h: "Trading contests", p: [
        "The prize goes to those who trade the most. For a regular person this is the riskiest kind of promo: fees and losses can eat the prize.",
        "If you were not going to trade anyway, a contest is usually worth skipping.",
      ] },
      { h: "How to pick a promo in three steps", p: [
        "1. Check who can join: some promos are only for certain countries or only for new users.",
        "2. Find out what the reward is: cash, voucher or token. A voucher usually cannot be withdrawn.",
        "3. Count the cost: multiply the trading volume you need by the fee. If it is more than the reward, skip it.",
      ] },
    ],
    faq: [
      ["Which promos are easiest for a beginner?", "Usually sign-up bonuses without trading and flexible Earn with a stablecoin. The risk of the exchange itself is still there."],
      ["Can I join on several exchanges?", "Yes, if you are new on each one and use only your own name. Two accounts on one exchange break the rules."],
      ["How much can I earn from promos?", "There is no guaranteed sum. Where we can, PromoRadar shows what a regular person will likely get, not only the maximum from the ad."],
    ],
  },
  {
    id: "is-promo-worth-it",
    title: "Is an exchange promo worth it? Count the fees in a minute",
    sub: "How to see if the bonus is bigger than the cost: a simple formula, an example and the mistakes that put people in the red.",
    cta: ["/calc", "Open the calculator"],
    sections: [
      { h: "The formula", p: [
        "Cost = trading volume × fee. Gain = bonus − cost.",
        "Volume is the sum of all trades, both buying and selling. Buy for 100 USDT and sell for 100 USDT, and the volume is 200 USDT.",
      ] },
      { h: "Example (made-up numbers)", p: [
        "Bonus 20 USDT, volume needed 10,000 USDT, fee 0.1%. Cost: 10,000 × 0.1% = 10 USDT. About 10 USDT is left.",
        "The same bonus, but the volume is 30,000 USDT. Cost: 30 USDT. You are down 10 USDT even if you did everything right.",
      ] },
      { h: "What else takes money", p: [
        "The gap between the buy and sell price (spread). For unpopular coins it can be bigger than the fee.",
        "Price moves: while you build up volume, the coin can get cheaper. On futures with leverage the loss grows faster.",
        "The withdrawal fee. It depends on the network, so check it before you deposit.",
      ] },
      { h: "When a promo is worth your time", p: [
        "When the reward can be withdrawn as cash, the volume is small or not needed, and the terms are clear.",
        "If the reward is a futures voucher, do not count it as cash: usually only the profit from it can be withdrawn.",
      ] },
    ],
    faq: [
      ["Where do I see my fee?", "On the exchange's fee page or in the order window. It can differ between spot and futures."],
      ["Should I count a fee discount?", "Yes, if it already works in your account. It is better not to count one that is only promised."],
      ["The bonus is bigger than the cost. Can I start?", "First check your country, the deadline and whether the reward can be withdrawn. And do not trade more than you can afford to lose."],
    ],
  },
  {
    id: "before-you-register",
    title: "Before you sign up on an exchange: 7 things to check",
    sub: "A short list for beginners: the site address, your country, documents, account security and withdrawals.",
    cta: ["/check", "Check an exchange link"],
    sections: [
      { h: "Before you sign up", p: [
        "1. The site address. Scammers change one letter or add a word. Do not enter from an ad: paste the link into our checker.",
        "2. Your country. See if the exchange works where you live and if this exact promo is open to your country.",
        "3. Link or code. If the bonus needs one, you usually cannot add it after you sign up.",
      ] },
      { h: "While you sign up", p: [
        "4. Documents. Upload them only on the exchange's official site or app, never in a chat.",
        "5. Security. Turn on two-factor login (2FA) with an app, not SMS. Never tell anyone the code.",
      ] },
      { h: "Before the first deposit", p: [
        "6. Withdrawal. Find out which network and what fee it takes to get your money back.",
        "7. A small sum. Send a little first and check that it arrived. The network must match on both sides.",
      ] },
      { h: "When to stop", p: [
        "If someone asks for your seed phrase, 2FA code or a payment \"to unlock\" your money, it is a scam. Close the page.",
        "If someone promises guaranteed profit, do not send money: there are no guarantees in crypto.",
      ] },
    ],
    faq: [
      ["Can I use an exchange without identity checks?", "Many exchanges limit withdrawals and bonuses without them. See the rules of your exchange."],
      ["How much should I put in at the start?", "Only what you can afford to lose. For a first try, a minimum sum that covers the withdrawal fee is enough."],
      ["How do I know that support is real?", "Contact it yourself through the official app. Real support does not write first and does not ask for passwords."],
    ],
  },
  {
    id: "which-exchange-signup-bonus",
    title: "Which exchange gives a sign-up bonus and how to choose",
    sub: "What kinds of sign-up bonuses there are, how to compare them between exchanges and what to check so the bonus really pays.",
    cta: ["/bonuses", "Sign-up bonuses right now"],
    sections: [
      { h: "Who gives a sign-up bonus", p: ["Almost every big exchange runs new-user promos: Binance, Bybit, OKX, Bitget, MEXC, Gate, BingX, KuCoin and others.", "But the terms change every week. So the “best exchange for a bonus” has to be checked for today, not taken from an old ranking. The current list is on our bonuses page."] },
      { h: "Kinds of bonuses", p: ["Cash (USDT) in your account: the best kind, usually withdrawable.", "A futures voucher or coupon: you can’t withdraw it, only the profit made with it.", "A fee discount: lowers your costs but gives no money.", "Tokens or a prize draw: the result depends on luck or the token price."] },
      { h: "How to compare two exchanges", p: ["1. What the reward is: cash, a voucher or a coupon.", "2. What you must do: a deposit, trading volume, inviting a friend.", "3. What it costs: volume × fee. If the costs are bigger than the bonus, it doesn’t pay.", "4. Whether the promo is open in your country and needs KYC.", "5. The deadline for the tasks and when the reward expires."] },
      { h: "No-deposit bonus", p: ["It exists but is rare: for verification, a first task or logging into the app. Usually it’s a small amount or a voucher.", "If a big sum is promised “just for signing up”, read the rules carefully. And if you’re asked to pay to get a prize, it’s a scam."] },
      { h: "How not to lose the bonus", p: ["Sign up only on the official site and turn on 2FA right away.", "Press “Join” on the promo page if there is such a button.", "Don’t withdraw the deposit earlier than the rules allow: the bonus may be taken back."] },
    ],
    faq: [["Can I take a newcomer bonus on several exchanges?", "Yes, on each exchange separately. On one exchange it’s once per person."], ["What pays more: a big bonus or a small one?", "The one paid in cash with cheap conditions. A big voucher that needs expensive trading volume often gives less than a small USDT bonus."], ["Do I need a promo code?", "Sometimes. It’s entered during sign-up and usually can’t be added later."]],
  },
];

const ru: Article[] = [
  {
    id: "crypto-exchange-promotions",
    title: "Промоакции криптобирж: какие бывают и что реально взять",
    sub: "Шесть видов промоакций криптобирж простыми словами: что нужно сделать, что вы получите и где можно потерять деньги.",
    cta: ["/", "Смотреть все акции сейчас"],
    sections: [
      { h: "Зачем биржи раздают деньги", p: [
        "Биржа зарабатывает на комиссиях. Поэтому ей выгодно заплатить за нового пользователя: часть людей останется и будет торговать.",
        "Отсюда простое правило: у каждой акции есть условие, выгодное бирже. Ваша задача — найти это условие и посчитать, выгодно ли оно вам.",
      ] },
      { h: "Бонус новичкам и задания", p: [
        "Бонус за регистрацию: создаёте аккаунт, проходите проверку личности (KYC) и выполняете задания. Большая сумма в рекламе — это обычно все задания вместе.",
        "Задания для всех: пополнить счёт, сделать сделку, пригласить друга. Часто платят ваучером, а не деньгами.",
      ] },
      { h: "Launchpool, Earn и аирдропы", p: [
        "Launchpool: блокируете монету на несколько дней и получаете новый токен. Риск — цена заблокированной монеты может упасть.",
        "Earn: кладёте монеты под процент. Это не банковский вклад: государственной гарантии нет.",
        "Аирдроп: раздача токенов за то, что вы держите монету или выполнили задание. Настоящий аирдроп никогда не просит seed-фразу.",
      ] },
      { h: "Торговые соревнования", p: [
        "Приз получают те, кто наторговал больше всех. Для обычного человека это самый рискованный вид акции: комиссии и убытки могут съесть приз.",
        "Если вы и так не собирались торговать, соревнование чаще всего стоит пропустить.",
      ] },
      { h: "Как выбрать акцию за три шага", p: [
        "1. Посмотрите, кто может участвовать: иногда акция только для определённых стран или только для новых пользователей.",
        "2. Узнайте, в чём награда: деньги, ваучер или токен. Ваучер обычно нельзя вывести.",
        "3. Посчитайте расходы: нужный объём торговли умножьте на комиссию. Если вышло больше награды, пропускайте.",
      ] },
    ],
    faq: [
      ["Какие промоакции самые простые для новичка?", "Обычно бонусы за регистрацию без торговли и гибкий Earn со стейблкоином. Но и там есть риск самой биржи."],
      ["Можно ли участвовать на нескольких биржах?", "Да, если на каждой вы регистрируетесь впервые и только от своего имени. Два аккаунта на одной бирже — нарушение правил."],
      ["Сколько можно заработать на промоакциях?", "Гарантированной суммы нет. На PromoRadar мы там, где можем, показываем, сколько вероятно получит обычный человек, а не только максимум из рекламы."],
    ],
  },
  {
    id: "is-promo-worth-it",
    title: "Выгодна ли акция биржи: считаем комиссию за минуту",
    sub: "Как понять, больше ли бонус, чем расходы: простая формула, пример и ошибки, из-за которых люди уходят в минус.",
    cta: ["/calc", "Посчитать в калькуляторе"],
    sections: [
      { h: "Формула", p: [
        "Расходы = объём торговли × комиссия. Выгода = бонус − расходы.",
        "Объём — это сумма всех сделок: и покупки, и продажи. Купили на 100 USDT и продали на 100 USDT — объём 200 USDT.",
      ] },
      { h: "Пример (цифры выдуманы)", p: [
        "Бонус 20 USDT, нужен объём 10 000 USDT, комиссия 0,1%. Расходы: 10 000 × 0,1% = 10 USDT. Останется примерно 10 USDT.",
        "Тот же бонус, но объём 30 000 USDT. Расходы: 30 USDT. Вы в минусе на 10 USDT, даже если всё выполнили.",
      ] },
      { h: "Что ещё забирает деньги", p: [
        "Разница между ценой покупки и продажи (спред). У непопулярных монет она может быть больше комиссии.",
        "Движение цены: пока вы набираете объём, монета может подешеветь. На фьючерсах с плечом убыток растёт быстрее.",
        "Комиссия за вывод. Она зависит от сети, поэтому проверьте её до депозита.",
      ] },
      { h: "Когда акция стоит времени", p: [
        "Когда награду можно вывести деньгами, объём маленький или вообще не нужен, а условия написаны чётко.",
        "Если награда — ваучер на фьючерсы, не считайте его деньгами: вывести обычно можно только прибыль с него.",
      ] },
    ],
    faq: [
      ["Где посмотреть свою комиссию?", "На странице комиссий биржи или в окне сделки. Она может отличаться для спота и фьючерсов."],
      ["Считать ли скидку на комиссию?", "Да, если она уже действует в вашем аккаунте. Обещанную на будущее лучше не считать."],
      ["Бонус больше расходов. Можно начинать?", "Сначала проверьте страну, срок и можно ли вывести награду. И не торгуйте суммой больше той, что готовы потерять."],
    ],
  },
  {
    id: "before-you-register",
    title: "Перед регистрацией на бирже: 7 вещей, которые стоит проверить",
    sub: "Короткий список для новичка: адрес сайта, страна, документы, защита аккаунта и вывод денег.",
    cta: ["/check", "Проверить ссылку на биржу"],
    sections: [
      { h: "До регистрации", p: [
        "1. Адрес сайта. Мошенники меняют одну букву или добавляют слово. Не заходите с рекламы: вставьте ссылку в нашу проверку.",
        "2. Ваша страна. Посмотрите, работает ли биржа у вас и доступна ли для вашей страны именно эта акция.",
        "3. Ссылка или код. Если бонус дают за них, добавить их после регистрации обычно уже нельзя.",
      ] },
      { h: "Во время регистрации", p: [
        "4. Документы. Загружайте их только на официальном сайте или в приложении биржи, никогда в чате.",
        "5. Защита. Включите двухфакторный вход (2FA) через приложение, а не SMS. Код никому не говорите.",
      ] },
      { h: "До первого депозита", p: [
        "6. Вывод. Узнайте, в какой сети и с какой комиссией можно забрать деньги обратно.",
        "7. Маленькая сумма. Сначала отправьте немного и проверьте, что деньги пришли. Сеть на обеих сторонах должна совпадать.",
      ] },
      { h: "Когда остановиться", p: [
        "Если просят seed-фразу, код 2FA или оплату «за разблокировку» — это обман. Закройте страницу.",
        "Если обещают гарантированную прибыль, не переводите деньги: гарантий в крипте нет.",
      ] },
    ],
    faq: [
      ["Можно ли пользоваться биржей без проверки личности?", "На многих биржах без неё ограничены вывод и бонусы. Посмотрите правила именно вашей биржи."],
      ["Сколько денег класть в начале?", "Столько, сколько готовы потерять. Для первой попытки хватит минимальной суммы, которой достаточно на комиссию вывода."],
      ["Как узнать, что поддержка настоящая?", "Пишите ей сами через официальное приложение. Настоящая поддержка не пишет первой и не просит паролей."],
    ],
  },
  {
    id: "which-exchange-signup-bonus",
    title: "Какая биржа даёт бонус за регистрацию и как выбрать",
    sub: "Какие бывают бонусы за регистрацию, как сравнить их между биржами и на что смотреть, чтобы бонус действительно что-то дал.",
    cta: ["/bonuses", "Бонусы за регистрацию сейчас"],
    sections: [
      { h: "Кто даёт бонус за регистрацию", p: ["Почти все крупные биржи проводят акции для новых пользователей: Binance, Bybit, OKX, Bitget, MEXC, Gate, BingX, KuCoin и другие.", "Но условия меняются каждую неделю. Поэтому «лучшую биржу для бонуса» нужно смотреть на сегодня, а не по старому рейтингу. Актуальный список — на нашей странице бонусов."] },
      { h: "Какие бывают бонусы", p: ["Деньги (USDT) на счёт: лучший вариант, их обычно можно вывести.", "Ваучер или купон на фьючерсы: вывести его нельзя, только прибыль от торговли им.", "Скидка на комиссию: уменьшает расходы, но денег не даёт.", "Токены или участие в розыгрыше: результат зависит от удачи или цены токена."] },
      { h: "Как сравнить две биржи", p: ["1. В чём награда: деньги, ваучер или купон.", "2. Что нужно сделать: депозит, объём торговли, приглашение друга.", "3. Сколько это стоит: объём × комиссия. Если расходы больше бонуса, он невыгоден.", "4. Доступна ли акция в вашей стране и нужна ли верификация.", "5. До какой даты нужно выполнить условия и когда сгорит награда."] },
      { h: "Бонус без депозита", p: ["Бывает, но редко: за верификацию, первое задание или вход в приложение. Обычно это небольшая сумма или ваучер.", "Если обещают большую сумму «просто за регистрацию», внимательно читайте правила. А если просят заплатить, чтобы получить приз, — это обман."] },
      { h: "Как не потерять бонус", p: ["Регистрируйтесь только на официальном сайте и сразу включите 2FA.", "Нажмите «Участвовать» на странице акции, если такая кнопка есть.", "Не выводите депозит раньше, чем позволяют правила: бонус могут забрать."] },
    ],
    faq: [["Можно ли взять бонус новичка на нескольких биржах?", "Да, на каждой бирже отдельно. А на одной бирже — только один раз на человека."], ["Что выгоднее: большой бонус или маленький?", "Тот, где награда — деньги, а условия дешёвые. Большой ваучер с дорогим объёмом торговли часто даёт меньше, чем маленький бонус в USDT."], ["Нужен ли промокод?", "Иногда да. Его вводят при регистрации, а позже обычно уже не добавить."]],
  },
];

/** Queued posts (blog-queue.ts) count as published once their date has passed at build time. */
const due = (l: Locale) => QUEUE[l].filter((a) => Date.parse(QUEUE_DATE[a.id]) <= Date.now());
// audit 04.12: the inline posts went live before their POST_DATE (page and sitemap said 09:00 UTC while it was 07:20) — same date gate as the queue
const live = (list: Article[]) => list.filter((a) => !POST_DATE[a.id] || Date.parse(POST_DATE[a.id]) <= Date.now());
export const POSTS: Record<Locale, Article[]> = { uk: [...live(uk), ...due("uk")], en: [...live(en), ...due("en")], ru: [...live(ru), ...due("ru")] };
export const POST_IDS = POSTS.uk.map((p) => p.id);
export const postDate = (id: string) => POST_DATE[id] ?? QUEUE_DATE[id];

/** Everything for the blog list, newest first: posts + the articles of /learn/a/. */
export function blogList(lang: Locale) {
  return [
    ...POSTS[lang].map((a) => ({ id: a.id, href: `/${lang}/blog/${a.id}`, title: a.title, sub: a.sub, date: postDate(a.id) })),
    ...ARTICLES[lang].map((a) => ({ id: a.id, href: `/${lang}/learn/a/${a.id}`, title: a.title, sub: a.sub, date: articleDate(a.id) })),
  ].sort((a, b) => b.date.localeCompare(a.date));
}

export const BLOG_TX = {
  uk: { name: "Блог", title: "Блог про акції криптобірж", sub: "Прості статті про акції криптобірж: як отримати бонус, що порахувати заздалегідь і як не втратити гроші.", back: "← Усі статті", faq: "Часті питання", more: "Читайте також", by: "Команда PromoRadar", note: "Це загальне пояснення, а не фінансова порада. Точні умови кожної акції — у правилах біржі.", all: "Усі статті блогу" },
  en: { name: "Blog", title: "Crypto exchange promo blog", sub: "Simple articles about crypto exchange promos: how to get a bonus, what to count first and how not to lose money.", back: "← All articles", faq: "FAQ", more: "Read next", by: "PromoRadar team", note: "This is a general explanation, not financial advice. The exact conditions of each promo are in the exchange's rules.", all: "All blog articles" },
  ru: { name: "Блог", title: "Блог об акциях криптобирж", sub: "Простые статьи об акциях криптобирж: как получить бонус, что посчитать заранее и как не потерять деньги.", back: "← Все статьи", faq: "Частые вопросы", more: "Читайте также", by: "Команда PromoRadar", note: "Это общее объяснение, а не финансовый совет. Точные условия каждой акции — в правилах биржи.", all: "Все статьи блога" },
} as const;

export const blogDay = (iso: string, lang: Locale) =>
  new Date(iso).toLocaleDateString(lang === "uk" ? "uk-UA" : lang === "ru" ? "ru-RU" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
