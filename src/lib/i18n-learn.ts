import type { Locale } from "./i18n";

type Steps = Array<[string, string]>;
export interface LearnDict {
  nav: string; toggle: string; toggleHint: string; prompt: string; promptYes: string; promptNo: string; guides: string;
  banner: string; bannerLink: string; bannerOff: string;
  hubTitle: string; hubSub: string;
  cards: Record<"start" | "how" | "rewards" | "safety" | "quiz" | "glossary", [string, string]>;
  open: string; back: string;
  start: { title: string; sub: string; steps: Steps; tip: string; next: string; listLink: string };
  how: { title: string; sub: string; sections: Array<{ id: string; title: string; level: string; steps: Steps; watch: string }>; links: string };
  safety: { title: string; sub: string; rules: Steps };
  quiz: {
    title: string; sub: string; q: Array<{ id: string; text: string; opts: Array<[string, string]> }>;
    result: string; again: string; perMonth: string; perDays: string; noAccount: string; why: Record<string, string>; fallback: [string, string];
  };
  glossary: { title: string; sub: string; search: string };
}

const uk: LearnDict = {
  nav: "Новачкам", prompt: "Вперше в крипті? Увімкніть режим новачка — покажемо тільки прості акції й пояснимо всі терміни.", promptYes: "Увімкнути", promptNo: "Ні, дякую", guides: "Інструкції для кожної біржі і DEX", toggle: "Новачок", toggleHint: "Режим новачка: простіші акції, пояснення термінів, прибуток у доларах",
  banner: "Режим новачка: показуємо простіші й безпечніші варіанти, складні (ф'ючерси, DeFi, хедж) сховані. Наводьте на підкреслені слова — там пояснення.",
  bannerLink: "З чого почати →", bannerOff: "Вимкнути",
  hubTitle: "Новачкам", hubSub: "Усе, щоб заробити на акціях бірж, навіть якщо ви ніколи не купували криптовалюту.",
  cards: {
    start: ["Старт з нуля", "Від гривні до першого доходу — покроково, за один вечір"],
    how: ["Як взяти участь", "Earn, бонуси, Launchpool і змагання — покроково"],
    safety: ["Безпека", "10 правил, щоб не втратити гроші через шахраїв"],
    quiz: ["Підібрати мені", "Сума й досвід → 3 конкретні варіанти саме для вас"],
    glossary: ["Словник", "APR, стейк, KYC та інші слова простою мовою"],
    rewards: ["Типи нагород", "Гроші, ваучер чи бонус: що реально дають і як не втратити нагороду"],
  },
  open: "Відкрити", back: "← Новачкам",
  start: {
    title: "Старт з нуля", sub: "Шлях від звичайних грошей до першого доходу на біржі. Найпростіший і найбезпечніший варіант — стейблкоїни.",
    steps: [
      ["Оберіть одну велику біржу", "Binance, Bybit, OKX, Bitget або Gate — у них найбільше акцій. Відкрийте сайт біржі тільки з нашого списку або набравши адресу вручну."],
      ["Зареєструйтеся і підтвердіть особу (KYC)", "Пошта або телефон, потім фото паспорта й селфі — це звичайна перевірка, як у банку. Займає 5–15 хвилин. Без неї більшість акцій недоступні."],
      ["Увімкніть 2FA (другий код при вході)", "Додаток Google Authenticator у налаштуваннях безпеки: при вході біржа попросить ще й код з телефона. Це головний захист від крадіжки акаунта."],
      ["Купіть USDT (цифровий долар)", "USDT завжди коштує ≈ $1, тому його ціна не стрибає. Розділ «Купити крипту» → P2P (оплата з картки іншій людині, біржа блокує монети продавця, доки ви не оплатите) або «Картка». Почніть з невеликої суми: $20–100."],
      ["Покладіть USDT в Earn (як депозит)", "Розділ Earn → гнучкий (Flexible) USDT: відсотки нараховуються щодня, забрати гроші можна будь-коли. Для першого разу цього достатньо."],
      ["Беріть прості бонуси", "Коли розберетеся, дивіться блок «Найпростіше для новачка» на головній: бонуси за реєстрацію чи депозит. Ф'ючерси й Launchpool — пізніше, коли звикнете."],
    ],
    tip: "Порада: не вкладайте гроші, які можуть знадобитися найближчим часом, і не купуйте «монети, що точно виростуть» з Telegram-каналів.",
    next: "Що далі: пройдіть тест «Що мені підходить?» — підберемо варіанти з поточних акцій.",
    listLink: "Перевірити адресу біржі за нашим списком →",
  },
  how: {
    title: "Як взяти участь", sub: "Покрокові інструкції для кожного типу акцій. Назви кнопок на біржах схожі — шукайте їх у меню «Earn», «Заробіток» або «Події».",
    sections: [
      { id: "launchpool", title: "Launchpool / GemPool / PoolX", level: "medium",
        steps: [["Відкрийте сторінку Launchpool біржі", "Кнопка «Стейкати» на нашому сайті веде одразу туди."], ["Оберіть пул зі стейком USDT", "Це найпростіше: ціна USDT не змінюється. Пули зі стейком нового токена — для досвідчених."], ["Натисніть «Stake» і введіть суму", "Не більше «Макс.» — понад ліміт винагорода не нараховується."], ["Забирайте нагороду", "Токени нараховуються щогодини або щодня. Наприкінці пулу заберіть стейк назад (Redeem/Unstake)."]],
        watch: "Зверніть увагу: APR падає, коли приходить більше учасників, а новий токен може подешевшати." },
      { id: "earn", title: "Earn (депозит на біржі)", level: "easy",
        steps: [["Розділ Earn / Simple Earn / Заощадження", "Знайдіть USDT або USDC."], ["Гнучкий або фіксований", "Гнучкий — забрати будь-коли; фіксований — вища ставка, але гроші заблоковані на строк."], ["Натисніть «Subscribe» і введіть суму", "Підвищена ставка часто діє лише на першу невелику суму (наприклад, до 500 USDT) — це видно в описі."], ["Відсотки щодня", "Їх видно в історії Earn. Забрати — кнопка «Redeem»."]],
        watch: "Зверніть увагу: «до 600% APR» — зазвичай лише для нових користувачів і на $100–200." },
      { id: "bonus", title: "Бонуси новачкам", level: "easy",
        steps: [["Зареєструйтеся за посиланням акції", "Бонуси дають лише новим акаунтам на цій біржі."], ["Виконайте завдання", "Зазвичай: KYC, перший депозит, перша угода на певну суму."], ["Заберіть бонус у «Центрі нагород»", "Часто це купон на оплату комісій, а не живі гроші — читайте умови."]],
        watch: "Зверніть увагу: бонуси на ф'ючерси можна використати лише в торгівлі з плечем — це ризиковано." },
      { id: "competition", title: "Торгові змагання", level: "hard",
        steps: [["Натисніть «Join/Register»", "Без реєстрації в змаганні торгівля не зараховується."], ["Торгуйте вказану пару", "Приз ділиться між тими, хто наторгував найбільший обсяг або прибуток."], ["Порахуйте комісії", "Щоб потрапити в призи, часто треба наторгувати так багато, що комісії більші за приз."]],
        watch: "Не для новачків: більшість змагань — на ф'ючерсах з плечем." },
    ],
    links: "Сторінки Launchpool бірж",
  },
  safety: {
    title: "Безпека", sub: "Найчастіше новачки втрачають гроші не на ринку, а через шахраїв. Ці правила захищають від найчастіших схем.",
    rules: [
      ["Ніколи не показуйте seed-фразу і паролі", "Жодна біржа, «підтримка» чи «адмін» їх не просить. Хто просить — шахрай."],
      ["Відкривайте біржу лише з закладок", "Фішингові сайти копіюють дизайн і мають схожі адреси (binance-promo.com тощо). Посилання на нашому сайті ведуть на офіційні домени."],
      ["Увімкніть 2FA і код антифішингу", "Код антифішингу з'являтиметься в кожному справжньому листі біржі."],
      ["Підтримка не пише першою", "Повідомлення в Telegram від «Binance Support» — завжди шахраї."],
      ["Не переказуйте гроші «для отримання виграшу»", "Справжні акції ніколи не вимагають заплатити, щоб забрати приз."],
      ["Не вірте «гарантованому прибутку»", "Обіцянки «+5% на день» чи «подвоїмо депозит» — це піраміди."],
      ["Не купуйте токени з порад у чатах", "«Сигнали» і «інсайди» зазвичай від тих, хто хоче вам продати."],
      ["Тримайте гроші на великих біржах", "Невідомі біржі та «інвестплатформи» можуть просто закритися."],
      ["Перевіряйте адресу перед переказом", "Віруси підміняють скопійовану адресу гаманця. Звіряйте перші й останні символи."],
      ["Починайте з малої суми", "Спершу $20–50, щоб зрозуміти, як усе працює."],
    ],
  },
  quiz: {
    title: "Що мені підходить?", sub: "4 питання — і ми підберемо варіанти з акцій, що діють просто зараз.",
    q: [
      { id: "amount", text: "Яку суму готові вкласти?", opts: [["100", "До $100"], ["1000", "$100–1 000"], ["5000", "Більше $1 000"]] },
      { id: "term", text: "На який строк?", opts: [["short", "Хочу забрати будь-коли"], ["month", "Місяць-два"], ["long", "Пів року і більше"]] },
      { id: "risk", text: "Як ставитеся до ризику?", opts: [["none", "Не хочу втрачати навіть трохи"], ["some", "Готові до невеликих коливань"], ["high", "Готові ризикувати заради більшого"]] },
      { id: "account", text: "У вас уже є акаунт на біржі?", opts: [["no", "Ні, ще немає"], ["yes", "Так, є"]] },
    ],
    result: "Вам підходить", again: "Пройти ще раз", perMonth: "за місяць", perDays: "за {d} дн.", noAccount: "Спершу: Старт з нуля →",
    why: { earn: "Earn на стейблкоїні: ціна не змінюється, забрати можна будь-коли", lp: "Launchpool зі стейком USDT: отримуєте нові токени, USDT не дешевшає", lpMajor: "Launchpool зі стейком великої монети: дохід вищий, але ціна монети коливається", bonus: "Бонус для нових користувачів цієї біржі", newEarn: "Підвищена ставка для нових користувачів: лише на невелику суму", fixed: "Фіксований Earn: ставка вища, гроші заблоковані на строк" },
    fallback: ["USDT у гнучкий Earn на великій біржі", "Під ваші відповіді зараз немає окремої акції. Найпростіше й найбезпечніше: ціна USDT не стрибає, відсотки щодня, забрати можна будь-коли. Порівняти ставки →"],
  },
  glossary: { title: "Словник", sub: "Криптослова простою мовою. Ці ж пояснення з'являються, коли наводите на підкреслені слова на сайті.", search: "Пошук слова…" },
};

const en: LearnDict = {
  nav: "Beginners", prompt: "New to crypto? Turn on beginner mode — we'll show only simple promos and explain every term.", promptYes: "Turn on", promptNo: "No, thanks", guides: "Guides for every exchange and DEX", toggle: "Beginner", toggleHint: "Beginner mode: simpler promos, explained terms, profit in dollars",
  banner: "Beginner mode: we show simpler and safer options and hide advanced ones (futures, DeFi, hedging). Hover the underlined words for explanations.",
  bannerLink: "Where to start →", bannerOff: "Turn off",
  hubTitle: "Beginners", hubSub: "Everything you need to earn from exchange promos, even if you've never bought crypto.",
  cards: {
    start: ["Start from zero", "From your bank card to your first yield — step by step, in one evening"],
    how: ["How to join", "Earn, bonuses, Launchpool and competitions — step by step"],
    safety: ["Safety", "10 rules so scammers don't get your money"],
    quiz: ["Pick for me", "Amount and experience → 3 concrete options just for you"],
    glossary: ["Glossary", "APR, stake, KYC and other words in plain language"],
    rewards: ["Reward types", "Cash, voucher or bonus: what you really get and how not to lose it"],
  },
  open: "Open", back: "← Beginners",
  start: {
    title: "Start from zero", sub: "From regular money to your first income on an exchange. The simplest and safest option is stablecoins.",
    steps: [
      ["Pick one big exchange", "Binance, Bybit, OKX, Bitget or Gate run the most promos. Open the exchange's site only from our list or by typing the address yourself."],
      ["Sign up and verify your identity (KYC)", "Email or phone, then a photo of your passport and a selfie — a standard check, like at a bank. Takes 5–15 minutes. Without it most promos aren't available."],
      ["Turn on 2FA (a second code at login)", "The Google Authenticator app, in the security settings: when you log in, the exchange also asks for a code from your phone. This is your main protection against account theft."],
      ["Buy USDT (a digital dollar)", "USDT is always worth ≈ $1, so its price doesn't jump. 'Buy crypto' → P2P (you pay another person by card; the exchange holds the seller's coins until you've paid) or 'Card'. Start with a small amount: $20–100."],
      ["Put USDT into Earn (like a deposit)", "Earn → flexible USDT: interest is added every day, and you can take the money out any time. For a first time, that's enough."],
      ["Take simple bonuses", "Once you're comfortable, look at the 'Easiest for beginners' block on the home page: bonuses for signing up or depositing. Futures and Launchpool come later, once you're used to it."],
    ],
    tip: "Tip: don't invest money you may need soon, and don't buy 'coins that will surely pump' from Telegram channels.",
    next: "Next: take the 'What suits me?' quiz — we'll pick options from today's promos.",
    listLink: "Check an exchange address against our list →",
  },
  how: {
    title: "How to join", sub: "Step-by-step for each promo type. Button names differ a little — look in the 'Earn', 'Rewards' or 'Events' menu.",
    sections: [
      { id: "launchpool", title: "Launchpool / GemPool / PoolX", level: "medium",
        steps: [["Open the exchange's Launchpool page", "The 'Stake' button on our site goes straight there."], ["Pick a pool with USDT stake", "Simplest: USDT doesn't change price. Pools staking the new token are for advanced users."], ["Press 'Stake' and enter an amount", "No more than 'Max' — nothing is paid above the cap."], ["Collect rewards", "Tokens accrue hourly or daily. When the pool ends, take your stake back (Redeem/Unstake)."]],
        watch: "Note: APR falls as more people join, and the new token can drop in price." },
      { id: "earn", title: "Earn (exchange deposit)", level: "easy",
        steps: [["Earn / Simple Earn / Savings", "Find USDT or USDC."], ["Flexible or fixed", "Flexible — withdraw any time; fixed — higher rate, locked for a term."], ["Press Subscribe and enter the amount", "Boosted rates often apply only to a small first amount (e.g. up to 500 USDT) — check the description."], ["Daily interest", "See it in Earn history. Withdraw with Redeem."]],
        watch: "Note: 'up to 600% APR' is usually new users only and on $100–200." },
      { id: "bonus", title: "New-user bonuses", level: "easy",
        steps: [["Sign up via the promo link", "Bonuses only go to new accounts on that exchange."], ["Complete the tasks", "Usually: KYC, first deposit, first trade of a certain size."], ["Claim in the Rewards Center", "Often it's a fee voucher, not cash — read the terms."]],
        watch: "Note: futures bonuses can only be used for leveraged trading — risky." },
      { id: "competition", title: "Trading competitions", level: "hard",
        steps: [["Press 'Join/Register'", "Without registering, your trades don't count."], ["Trade the listed pair", "The prize is split among the biggest volume or PnL."], ["Count the fees", "Reaching the prizes often takes so much volume that fees exceed the prize."]],
        watch: "Not for beginners: most competitions are on leveraged futures." },
    ],
    links: "Exchange Launchpool pages",
  },
  safety: {
    title: "Safety", sub: "Beginners lose money to scammers more often than to the market. These rules protect you from the most common scams.",
    rules: [
      ["Never share your seed phrase or passwords", "No exchange, 'support' or 'admin' ever asks for them. Whoever asks is a scammer."],
      ["Open exchanges only from bookmarks", "Phishing sites copy the design and use look-alike addresses. Links on our site go to official domains."],
      ["Turn on 2FA and an anti-phishing code", "The code appears in every genuine email from the exchange."],
      ["Support never messages first", "A Telegram DM from 'Binance Support' is always a scam."],
      ["Never pay 'to receive a prize'", "Real promos never ask you to pay to collect a reward."],
      ["Don't trust 'guaranteed profit'", "'+5% a day' or 'we double your deposit' are Ponzi schemes."],
      ["Don't buy tokens from chat tips", "'Signals' and 'insider info' usually come from people selling to you."],
      ["Keep money on big exchanges", "Unknown exchanges and 'investment platforms' can just disappear."],
      ["Check the address before sending", "Malware swaps copied wallet addresses. Compare the first and last characters."],
      ["Start small", "First $20–50 to learn how everything works."],
    ],
  },
  quiz: {
    title: "What suits me?", sub: "4 questions — we'll pick options from promos running right now.",
    q: [
      { id: "amount", text: "How much do you want to put in?", opts: [["100", "Up to $100"], ["1000", "$100–1,000"], ["5000", "Over $1,000"]] },
      { id: "term", text: "For how long?", opts: [["short", "I want to withdraw any time"], ["month", "A month or two"], ["long", "Six months or more"]] },
      { id: "risk", text: "How do you feel about risk?", opts: [["none", "I don't want to lose anything"], ["some", "Small swings are fine"], ["high", "I'll risk more for more"]] },
      { id: "account", text: "Do you already have an exchange account?", opts: [["no", "Not yet"], ["yes", "Yes"]] },
    ],
    result: "Good fit for you", again: "Retake", perMonth: "a month", perDays: "in {d} days", noAccount: "First: Start from zero →",
    why: { earn: "Stablecoin Earn: price doesn't move, withdraw any time", lp: "Launchpool with USDT stake: earn new tokens, USDT doesn't fall", lpMajor: "Launchpool staking a big coin: higher income, but the coin's price moves", bonus: "New-user bonus on this exchange", newEarn: "Boosted rate for new users: on a small amount only", fixed: "Fixed Earn: higher rate, money locked for a term" },
    fallback: ["USDT in flexible Earn on a big exchange", "No single promo fits your answers right now. The simplest and safest option: USDT doesn't jump in price, interest comes daily, and you can take your money out any time. Compare rates →"],
  },
  glossary: { title: "Glossary", sub: "Crypto words in plain language. The same explanations pop up when you hover underlined words on the site.", search: "Search a word…" },
};

const ru: LearnDict = {
  nav: "Новичкам", prompt: "Впервые в крипте? Включите режим новичка — покажем только простые акции и объясним все термины.", promptYes: "Включить", promptNo: "Нет, спасибо", guides: "Инструкции для каждой биржи и DEX", toggle: "Новичок", toggleHint: "Режим новичка: простые акции, объяснения терминов, прибыль в долларах",
  banner: "Режим новичка: показываем более простые и безопасные варианты, сложные (фьючерсы, DeFi, хедж) скрыты. Наводите на подчёркнутые слова — там объяснения.",
  bannerLink: "С чего начать →", bannerOff: "Выключить",
  hubTitle: "Новичкам", hubSub: "Всё, чтобы заработать на акциях бирж, даже если вы никогда не покупали криптовалюту.",
  cards: {
    start: ["Старт с нуля", "От обычных денег до первого дохода — пошагово, за один вечер"],
    how: ["Как участвовать", "Earn, бонусы, Launchpool и соревнования — пошагово"],
    safety: ["Безопасность", "10 правил, чтобы не потерять деньги из-за мошенников"],
    quiz: ["Подобрать мне", "Сумма и опыт → 3 конкретных варианта именно для вас"],
    glossary: ["Словарь", "APR, стейк, KYC и другие слова простым языком"],
    rewards: ["Типы наград", "Деньги, ваучер или бонус: что реально дают и как не потерять награду"],
  },
  open: "Открыть", back: "← Новичкам",
  start: {
    title: "Старт с нуля", sub: "Путь от обычных денег к первому доходу на бирже. Самый простой и безопасный вариант — стейблкоины.",
    steps: [
      ["Выберите одну большую биржу", "Binance, Bybit, OKX, Bitget или Gate — у них больше всего акций. Открывайте сайт биржи только из нашего списка или набрав адрес вручную."],
      ["Зарегистрируйтесь и подтвердите личность (KYC)", "Почта или телефон, потом фото паспорта и селфи — это обычная проверка, как в банке. Занимает 5–15 минут. Без неё большинство акций недоступны."],
      ["Включите 2FA (второй код при входе)", "Приложение Google Authenticator в настройках безопасности: при входе биржа попросит ещё и код с телефона. Это главная защита от кражи аккаунта."],
      ["Купите USDT (цифровой доллар)", "USDT всегда стоит ≈ $1, поэтому его цена не скачет. Раздел «Купить криптовалюту» → P2P (оплата с карты другому человеку, биржа блокирует монеты продавца, пока вы не оплатите) или «Карта». Начните с небольшой суммы: $20–100."],
      ["Положите USDT в Earn (как депозит)", "Раздел Earn → гибкий (Flexible) USDT: проценты начисляются каждый день, забрать деньги можно когда угодно. Для первого раза этого достаточно."],
      ["Берите простые бонусы", "Когда разберётесь, смотрите блок «Проще всего для новичка» на главной: бонусы за регистрацию или депозит. Фьючерсы и Launchpool — позже, когда привыкнете."],
    ],
    tip: "Совет: не вкладывайте деньги, которые могут понадобиться в ближайшее время, и не покупайте «монеты, которые точно вырастут» из Telegram-каналов.",
    next: "Что дальше: пройдите тест «Что мне подходит?» — подберём варианты из текущих акций.",
    listLink: "Проверить адрес биржи по нашему списку →",
  },
  how: {
    title: "Как участвовать", sub: "Пошаговые инструкции для каждого типа акций. Названия кнопок на биржах похожи — ищите в меню «Earn», «Заработок» или «События».",
    sections: [
      { id: "launchpool", title: "Launchpool / GemPool / PoolX", level: "medium",
        steps: [["Откройте страницу Launchpool биржи", "Кнопка «Стейкать» на нашем сайте ведёт сразу туда."], ["Выберите пул со стейком USDT", "Это проще всего: цена USDT не меняется. Пулы со стейком нового токена — для опытных."], ["Нажмите «Stake» и введите сумму", "Не больше «Макс.» — сверх лимита награда не начисляется."], ["Забирайте награду", "Токены начисляются каждый час или день. В конце пула заберите стейк обратно (Redeem/Unstake)."]],
        watch: "Обратите внимание: APR падает, когда приходит больше участников, а новый токен может подешеветь." },
      { id: "earn", title: "Earn (депозит на бирже)", level: "easy",
        steps: [["Раздел Earn / Simple Earn / Сбережения", "Найдите USDT или USDC."], ["Гибкий или фиксированный", "Гибкий — забрать когда угодно; фиксированный — ставка выше, но деньги заблокированы на срок."], ["Subscribe и сумма", "Повышенная ставка часто действует только на первую небольшую сумму (например, до 500 USDT) — это видно в описании."], ["Проценты каждый день", "Их видно в истории Earn. Забрать — кнопка «Redeem»."]],
        watch: "Обратите внимание: «до 600% APR» — обычно только для новых пользователей и на $100–200." },
      { id: "bonus", title: "Бонусы новичкам", level: "easy",
        steps: [["Зарегистрируйтесь по ссылке акции", "Бонусы дают только новым аккаунтам на этой бирже."], ["Выполните задания", "Обычно: KYC, первый депозит, первая сделка на определённую сумму."], ["Заберите бонус в «Центре наград»", "Часто это купон на оплату комиссий, а не живые деньги — читайте условия."]],
        watch: "Обратите внимание: бонусы на фьючерсы можно использовать только в торговле с плечом — это рискованно." },
      { id: "competition", title: "Торговые соревнования", level: "hard",
        steps: [["Нажмите «Join/Register»", "Без регистрации в соревновании торговля не засчитывается."], ["Торгуйте указанную пару", "Приз делится между теми, кто наторговал больше всех объёма или прибыли."], ["Посчитайте комиссии", "Чтобы попасть в призы, часто надо наторговать так много, что комиссии больше приза."]],
        watch: "Не для новичков: большинство соревнований — на фьючерсах с плечом." },
    ],
    links: "Страницы Launchpool бирж",
  },
  safety: {
    title: "Безопасность", sub: "Чаще всего новички теряют деньги не на рынке, а из-за мошенников. Эти правила защищают от самых частых схем.",
    rules: [
      ["Никогда не показывайте seed-фразу и пароли", "Ни биржа, ни «поддержка», ни «админ» их не просят. Кто просит — мошенник."],
      ["Открывайте биржу только из закладок", "Фишинговые сайты копируют дизайн и используют похожие адреса. Ссылки на нашем сайте ведут на официальные домены."],
      ["Включите 2FA и антифишинговый код", "Код будет в каждом настоящем письме биржи."],
      ["Поддержка не пишет первой", "Сообщение в Telegram от «Binance Support» — всегда мошенники."],
      ["Не переводите деньги «для получения выигрыша»", "Настоящие акции никогда не требуют заплатить, чтобы забрать приз."],
      ["Не верьте «гарантированной прибыли»", "Обещания «+5% в день» или «удвоим депозит» — это пирамиды."],
      ["Не покупайте токены по советам из чатов", "«Сигналы» и «инсайды» обычно от тех, кто хочет вам продать."],
      ["Держите деньги на больших биржах", "Неизвестные биржи и «инвестплатформы» могут просто закрыться."],
      ["Проверяйте адрес перед переводом", "Вирусы подменяют скопированный адрес кошелька. Сверяйте первые и последние символы."],
      ["Начинайте с малой суммы", "Сначала $20–50, чтобы понять, как всё работает."],
    ],
  },
  quiz: {
    title: "Что мне подходит?", sub: "4 вопроса — и мы подберём варианты из акций, которые идут прямо сейчас.",
    q: [
      { id: "amount", text: "Какую сумму готовы вложить?", opts: [["100", "До $100"], ["1000", "$100–1 000"], ["5000", "Больше $1 000"]] },
      { id: "term", text: "На какой срок?", opts: [["short", "Хочу забрать когда угодно"], ["month", "Месяц-два"], ["long", "Полгода и больше"]] },
      { id: "risk", text: "Как относитесь к риску?", opts: [["none", "Не хочу терять даже немного"], ["some", "Готовы к небольшим колебаниям"], ["high", "Готовы рисковать ради большего"]] },
      { id: "account", text: "У вас уже есть аккаунт на бирже?", opts: [["no", "Нет, ещё нет"], ["yes", "Да, есть"]] },
    ],
    result: "Вам подходит", again: "Пройти ещё раз", perMonth: "в месяц", perDays: "за {d} дн.", noAccount: "Сначала: Старт с нуля →",
    why: { earn: "Earn на стейблкоине: цена не меняется, забрать можно когда угодно", lp: "Launchpool со стейком USDT: получаете новые токены, USDT не дешевеет", lpMajor: "Launchpool со стейком крупной монеты: доход выше, но цена монеты колеблется", bonus: "Бонус для новых пользователей этой биржи", newEarn: "Повышенная ставка для новых пользователей: только на небольшую сумму", fixed: "Фиксированный Earn: ставка выше, деньги заблокированы на срок" },
    fallback: ["USDT в гибкий Earn на крупной бирже", "Под ваши ответы сейчас нет отдельной акции. Самое простое и безопасное: цена USDT не скачет, проценты каждый день, забрать можно когда угодно. Сравнить ставки →"],
  },
  glossary: { title: "Словарь", sub: "Криптослова простым языком. Эти же объяснения появляются, когда наводите на подчёркнутые слова на сайте.", search: "Поиск слова…" },
};

export const LEARN: Record<Locale, LearnDict> = { uk, en, ru };
