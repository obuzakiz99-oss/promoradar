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
];

export const QUEUE: Record<Locale, Article[]> = { uk, en, ru };
