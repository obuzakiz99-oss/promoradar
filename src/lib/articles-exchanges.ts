import type { Locale } from "./i18n";
import type { Article } from "./articles";

/**
 * Articles for exact searches seen in Search Console (SEO 03.12): "bybit bonus", "promo code bybit", "htx sign up bonus",
 * "hyperliquid referral code". Facts only from the official pages, checked 03.12.2026: Bybit help center FAQ — Rewards Hub,
 * HTX support (Futures Grid Trial Bonus), Hyperliquid docs (Referrals). No bonus amounts: they change. We have no codes of our own.
 */
export const EXCHANGE_ARTICLES: Record<Locale, Article[]> = {
  uk: [
    {
      "id": "bybit-bonus",
      "title": "Бонус Bybit: як отримати і чи потрібен промокод",
      "sub": "Як працює бонус Bybit для новачків, чи потрібен промокод і які винагороди не можна вивести. За офіційними правилами Bybit.",
      "cta": [
        "/v/bybit",
        "Дивитися акції Bybit зараз"
      ],
      "sections": [
        {
          "h": "Коротко",
          "p": [
            "Bybit дає винагороди за завдання: реєстрацію, перевірку особи, депозит, угоди. Вони з'являються в розділі Rewards Hub (центр винагород).",
            "Завдання й суми час від часу змінюються. Тому велике «до … USDT» у рекламі не означає, що ви отримаєте стільки: зазвичай це сума за всі завдання разом."
          ]
        },
        {
          "h": "Як отримати бонус Bybit",
          "p": [
            "1. Зареєструйтеся на офіційному сайті bybit.com. 2. Пройдіть перевірку особи (KYC): більшість винагород її вимагають. 3. Відкрийте Rewards Hub і прочитайте умови завдання. 4. Виконайте його. 5. Заберіть винагороду вручну, поки не минув строк.",
            "Спершу читайте правила, а вже потім переказуйте гроші: депозит, зроблений до участі в акції, можуть не зарахувати."
          ]
        },
        {
          "h": "Чи потрібен промокод Bybit",
          "p": [
            "Залежить від акції. Деякі винагороди дають за посиланням або кодом, інші доступні всім у Rewards Hub. Код зазвичай вводять під час реєстрації, тож перевірте умови заздалегідь.",
            "Обережно із сайтами, що обіцяють десятки тисяч доларів за «секретний код». Часто їхні автори заробляють на вашій реєстрації. Правду шукайте в умовах на bybit.com."
          ]
        },
        {
          "h": "Що можна вивести",
          "p": [
            "За правилами Bybit, сам бонус (Bonus) вивести не можна, і ним не можна оплатити комісію за виведення. Вивести можна прибуток, який ви отримали, торгуючи з бонусом.",
            "Бонус має строк дії. Невикористаний згорає. А торгівля на ф'ючерсах може принести й збиток."
          ]
        }
      ],
      "faq": [
        [
          "Бонус Bybit можна вивести?",
          "Сам бонус ні, а прибуток від торгівлі з ним так. Це написано в довідці Bybit про Rewards Hub."
        ],
        [
          "Чи потрібна верифікація?",
          "Для більшості винагород так."
        ],
        [
          "Що робити, якщо винагорода не прийшла?",
          "Перевірте Rewards Hub: частину треба забрати вручну. Якщо через три дні після виконання завдання її немає, напишіть у підтримку Bybit."
        ]
      ]
    },
    {
      "id": "htx-bonus",
      "title": "Бонус HTX за реєстрацію: як це працює",
      "sub": "Що таке бонус HTX (колишній Huobi) для новачків, чому на різних сайтах різні суми і що з нього можна вивести.",
      "cta": [
        "/v/htx",
        "Дивитися акції HTX зараз"
      ],
      "sections": [
        {
          "h": "Коротко",
          "p": [
            "HTX (раніше Huobi) дає новим користувачам винагороди за перші кроки та окремі акції. Суми й завдання часто змінюються.",
            "На сторонніх сайтах пишуть різне: десь 600, десь 1 500 USDT. Такі суми ми не підтверджуємо. Дивіться на те, що показано у вашому акаунті на htx.com."
          ]
        },
        {
          "h": "Як отримати бонус HTX",
          "p": [
            "1. Зареєструйтеся на htx.com. 2. Подивіться, чи потрібна перевірка особи (KYC) для вашої акції. 3. Відкрийте Rewards Hub або сторінку акції. 4. Прочитайте умови: депозит, обсяг торгівлі, строк. 5. Виконайте завдання й перевірте, чи треба забрати винагороду вручну.",
            "Порахуйте комісії наперед. Приклад: завдання наторгувати на 20 000 USDT за комісії 0,1% коштує 20 USDT, тож бонус 15 USDT невигідний."
          ]
        },
        {
          "h": "Гроші чи пробний бонус",
          "p": [
            "Частину винагород HTX дає як пробний бонус (Trial Bonus). Наприклад, пробний бонус для ф'ючерсного грід-бота вивести або переказати на спотовий рахунок не можна.",
            "Прибуток від торгівлі з пробним бонусом іноді можна вивести, але правила різні для кожної акції: у грід-боті, наприклад, не можна, поки бот працює. Торгівля може дати й збиток."
          ]
        },
        {
          "h": "Як не потрапити на підробку",
          "p": [
            "Заходьте на біржу лише через htx.com. Посилання з чату чи реклами перевірте нашим інструментом «Перевірити посилання». Підтримка ніколи не питає пароль або код 2FA."
          ]
        }
      ],
      "faq": [
        [
          "Скільки дає HTX за реєстрацію?",
          "Однієї постійної суми немає: вона залежить від акції. Дивіться її у своєму акаунті на htx.com."
        ],
        [
          "HTX і Huobi — це одне й те саме?",
          "Так, HTX раніше називалася Huobi."
        ],
        [
          "Бонус HTX можна вивести?",
          "Залежить від виду. Пробний бонус для ф'ючерсного грід-бота не можна. Для інших читайте умови акції."
        ]
      ]
    },
    {
      "id": "hyperliquid-referral",
      "title": "Реферальний код Hyperliquid: що він дає",
      "sub": "Реферальний код Hyperliquid дає знижку 4% на комісії до $25 млн обсягу. Де його ввести, як створити свій і які є обмеження.",
      "cta": [
        "/v/hyperliquid",
        "Дивитися акції Hyperliquid"
      ],
      "sections": [
        {
          "h": "Коротко",
          "p": [
            "Реферальний код Hyperliquid дає знижку 4% на комісії, поки ваш обсяг торгівлі не досягне 25 млн доларів. Так написано в офіційній документації.",
            "Це не гроші за реєстрацію. Приклад: якщо комісії склали $10, знижка становить $0,40."
          ]
        },
        {
          "h": "Як ввести код",
          "p": [
            "Відкрийте app.hyperliquid.xyz/referrals, підключіть гаманець і введіть код. Або перейдіть за посиланням друга виду app.hyperliquid.xyz/join/КОД.",
            "Знижка не діє на сховища (vaults) і субакаунти."
          ]
        },
        {
          "h": "Як створити свій код",
          "p": [
            "Свій код можна створити після того, як ви наторгували на 10 000 доларів.",
            "За друга ви отримуєте 10% його комісій мінус його знижка, поки його обсяг не досягне 1 млрд доларів. Забрати винагороду можна, коли набралося більше $1."
          ]
        },
        {
          "h": "На що дивитися",
          "p": [
            "Деякі сайти обіцяють знижку «назавжди» або додатковий бонус. У документації цього немає: там межа 25 млн доларів.",
            "Не торгуйте більше заради знижки. На ф'ючерсах можна втратити весь внесок, а 4% від комісії цього не покриють. Адресу сайту перевіряйте: підробок багато."
          ]
        }
      ],
      "faq": [
        [
          "Який бонус дає реферальний код Hyperliquid?",
          "Знижку 4% на комісії для перших $25 млн обсягу."
        ],
        [
          "Чи потрібен код, щоб торгувати?",
          "Ні, без нього ви просто платите звичайну комісію."
        ],
        [
          "Скільки отримує той, хто запросив?",
          "10% комісій друга мінус його знижка, поки обсяг друга не досягне $1 млрд."
        ]
      ]
    }
  ],
  en: [
    {
      "id": "bybit-bonus",
      "title": "Bybit bonus: how to get it, promo code or not",
      "sub": "How the Bybit bonus for new users works, whether you need a promo code, and which rewards cannot be withdrawn. Based on Bybit's own rules.",
      "cta": [
        "/v/bybit",
        "See Bybit promos now"
      ],
      "sections": [
        {
          "h": "In short",
          "p": [
            "Bybit gives rewards for tasks: signing up, verifying your identity, depositing, trading. They appear in the Rewards Hub.",
            "Tasks and amounts change from time to time. So a big \"up to … USDT\" in an ad does not mean you get that much: it is usually the sum of all tasks together."
          ]
        },
        {
          "h": "How to get the Bybit bonus",
          "p": [
            "1. Sign up on the official site bybit.com. 2. Verify your identity (KYC): most rewards need it. 3. Open the Rewards Hub and read the task's terms. 4. Do the task. 5. Claim the reward by hand before the time runs out.",
            "Read the rules first and only then send money: a deposit made before you joined the promo may not count."
          ]
        },
        {
          "h": "Do you need a Bybit promo code",
          "p": [
            "It depends on the promo. Some rewards come with a link or a code, others are open to everyone in the Rewards Hub. A code is usually entered when you sign up, so check the terms beforehand.",
            "Be careful with sites that promise tens of thousands of dollars for a \"secret code\". Their authors often earn money when you sign up. The truth is in the terms on bybit.com."
          ]
        },
        {
          "h": "What you can withdraw",
          "p": [
            "By Bybit's rules, the bonus itself cannot be withdrawn and cannot pay a withdrawal fee. You can withdraw the profit you made while trading with it.",
            "A bonus has an expiry date. What you don't use is lost. And futures trading can also lose money."
          ]
        }
      ],
      "faq": [
        [
          "Can I withdraw a Bybit bonus?",
          "Not the bonus itself, but the profit from trading with it, yes. Bybit's Rewards Hub help page says so."
        ],
        [
          "Do I need to verify my identity?",
          "For most rewards, yes."
        ],
        [
          "What if my reward did not arrive?",
          "Check the Rewards Hub: some rewards must be claimed by hand. If it is still missing three days after you finished the task, contact Bybit support."
        ]
      ]
    },
    {
      "id": "htx-bonus",
      "title": "HTX sign-up bonus: how it works",
      "sub": "What the HTX (formerly Huobi) new-user bonus is, why different sites show different amounts, and what you can withdraw.",
      "cta": [
        "/v/htx",
        "See HTX promos now"
      ],
      "sections": [
        {
          "h": "In short",
          "p": [
            "HTX (formerly Huobi) gives new users rewards for their first steps and runs separate promos. Amounts and tasks change often.",
            "Other sites write different things: 600 USDT on one, 1,500 on another. We do not confirm such sums. Trust what your own account on htx.com shows."
          ]
        },
        {
          "h": "How to get the HTX bonus",
          "p": [
            "1. Sign up on htx.com. 2. See whether your promo needs identity verification (KYC). 3. Open the Rewards Hub or the promo page. 4. Read the terms: deposit, trading volume, deadline. 5. Do the tasks and check whether you must claim the reward by hand.",
            "Count the fees first. Example: trading 20,000 USDT at a 0.1% fee costs 20 USDT, so a 15 USDT bonus loses money."
          ]
        },
        {
          "h": "Cash or a trial bonus",
          "p": [
            "HTX gives some rewards as a trial bonus. For example, the trial bonus for the futures grid bot cannot be withdrawn or moved to a spot account.",
            "Profit from trading with a trial bonus can sometimes be withdrawn, but the rules differ for each promo: with the grid bot, for example, not while the bot is running. Trading can also lose money."
          ]
        },
        {
          "h": "How to avoid a fake",
          "p": [
            "Open the exchange only through htx.com. Check links from chats or ads with our link checker. Support never asks for your password or 2FA code."
          ]
        }
      ],
      "faq": [
        [
          "How much does HTX give for signing up?",
          "There is no single fixed amount: it depends on the promo. See it in your account on htx.com."
        ],
        [
          "Are HTX and Huobi the same?",
          "Yes, HTX used to be called Huobi."
        ],
        [
          "Can I withdraw an HTX bonus?",
          "It depends on the kind. The futures grid trial bonus cannot be withdrawn. For others, read the promo's terms."
        ]
      ]
    },
    {
      "id": "hyperliquid-referral",
      "title": "Hyperliquid referral code: what it gives",
      "sub": "A Hyperliquid referral code cuts your fees by 4% up to $25M in volume. Where to enter it, how to make your own, and the limits.",
      "cta": [
        "/v/hyperliquid",
        "See Hyperliquid promos"
      ],
      "sections": [
        {
          "h": "In short",
          "p": [
            "A Hyperliquid referral code takes 4% off your fees until your trading volume reaches $25 million. That is what the official docs say.",
            "It is not cash for signing up. Example: if your fees were $10, the discount is $0.40."
          ]
        },
        {
          "h": "How to enter a code",
          "p": [
            "Open app.hyperliquid.xyz/referrals, connect your wallet and enter the code. Or use a friend's link that looks like app.hyperliquid.xyz/join/CODE.",
            "The discount does not apply to vaults and sub-accounts."
          ]
        },
        {
          "h": "How to create your own code",
          "p": [
            "You can create a code after you have traded $10,000.",
            "For a friend you get 10% of their fees, minus their discount, until their volume reaches $1 billion. You can claim once you have more than $1."
          ]
        },
        {
          "h": "What to watch",
          "p": [
            "Some sites promise a \"lifetime\" discount or an extra bonus. The docs do not say that: the limit is $25 million.",
            "Don't trade more just for the discount. On futures you can lose your whole deposit, and 4% of a fee won't cover it. Check the site address: there are many fakes."
          ]
        }
      ],
      "faq": [
        [
          "What does a Hyperliquid referral code give?",
          "4% off fees for your first $25M in volume."
        ],
        [
          "Do I need a code to trade?",
          "No. Without it you simply pay the normal fee."
        ],
        [
          "How much does the person who invited me get?",
          "10% of your fees minus your discount, until your volume reaches $1B."
        ]
      ]
    }
  ],
  ru: [
    {
      "id": "bybit-bonus",
      "title": "Бонус Bybit: как получить и нужен ли промокод",
      "sub": "Как работает бонус Bybit для новичков, нужен ли промокод и какие награды нельзя вывести. По официальным правилам Bybit.",
      "cta": [
        "/v/bybit",
        "Смотреть акции Bybit сейчас"
      ],
      "sections": [
        {
          "h": "Коротко",
          "p": [
            "Bybit даёт награды за задания: регистрацию, проверку личности, депозит, сделки. Они появляются в разделе Rewards Hub (центр наград).",
            "Задания и суммы время от времени меняются. Поэтому большое «до … USDT» в рекламе не означает, что вы получите столько: обычно это сумма за все задания вместе."
          ]
        },
        {
          "h": "Как получить бонус Bybit",
          "p": [
            "1. Зарегистрируйтесь на официальном сайте bybit.com. 2. Пройдите проверку личности (KYC): большинство наград её требуют. 3. Откройте Rewards Hub и прочитайте условия задания. 4. Выполните его. 5. Заберите награду вручную, пока не истёк срок.",
            "Сначала читайте правила, а уже потом переводите деньги: депозит, сделанный до участия в акции, могут не засчитать."
          ]
        },
        {
          "h": "Нужен ли промокод Bybit",
          "p": [
            "Зависит от акции. Некоторые награды дают по ссылке или коду, другие доступны всем в Rewards Hub. Код обычно вводят при регистрации, поэтому проверьте условия заранее.",
            "Осторожно с сайтами, которые обещают десятки тысяч долларов за «секретный код». Часто их авторы зарабатывают на вашей регистрации. Правду ищите в условиях на bybit.com."
          ]
        },
        {
          "h": "Что можно вывести",
          "p": [
            "По правилам Bybit, сам бонус (Bonus) вывести нельзя, и им нельзя оплатить комиссию за вывод. Вывести можно прибыль, которую вы получили, торгуя с бонусом.",
            "У бонуса есть срок действия. Неиспользованный сгорает. А торговля на фьючерсах может принести и убыток."
          ]
        }
      ],
      "faq": [
        [
          "Бонус Bybit можно вывести?",
          "Сам бонус нет, а прибыль от торговли с ним да. Это написано в справке Bybit о Rewards Hub."
        ],
        [
          "Нужна ли верификация?",
          "Для большинства наград да."
        ],
        [
          "Что делать, если награда не пришла?",
          "Проверьте Rewards Hub: часть нужно забрать вручную. Если через три дня после выполнения задания её нет, напишите в поддержку Bybit."
        ]
      ]
    },
    {
      "id": "htx-bonus",
      "title": "Бонус HTX за регистрацию: как это работает",
      "sub": "Что такое бонус HTX (бывший Huobi) для новичков, почему на разных сайтах разные суммы и что из него можно вывести.",
      "cta": [
        "/v/htx",
        "Смотреть акции HTX сейчас"
      ],
      "sections": [
        {
          "h": "Коротко",
          "p": [
            "HTX (раньше Huobi) даёт новым пользователям награды за первые шаги и отдельные акции. Суммы и задания часто меняются.",
            "На сторонних сайтах пишут разное: где-то 600, где-то 1 500 USDT. Такие суммы мы не подтверждаем. Смотрите на то, что показано в вашем аккаунте на htx.com."
          ]
        },
        {
          "h": "Как получить бонус HTX",
          "p": [
            "1. Зарегистрируйтесь на htx.com. 2. Посмотрите, нужна ли проверка личности (KYC) для вашей акции. 3. Откройте Rewards Hub или страницу акции. 4. Прочитайте условия: депозит, объём торговли, срок. 5. Выполните задания и проверьте, нужно ли забрать награду вручную.",
            "Посчитайте комиссии заранее. Пример: задание наторговать на 20 000 USDT при комиссии 0,1% стоит 20 USDT, поэтому бонус 15 USDT невыгоден."
          ]
        },
        {
          "h": "Деньги или пробный бонус",
          "p": [
            "Часть наград HTX даёт как пробный бонус (Trial Bonus). Например, пробный бонус для фьючерсного грид-бота вывести или перевести на спотовый счёт нельзя.",
            "Прибыль от торговли с пробным бонусом иногда можно вывести, но правила разные для каждой акции: в грид-боте, например, нельзя, пока бот работает. Торговля может дать и убыток."
          ]
        },
        {
          "h": "Как не попасть на подделку",
          "p": [
            "Заходите на биржу только через htx.com. Ссылку из чата или рекламы проверьте нашим инструментом «Проверить ссылку». Поддержка никогда не спрашивает пароль или код 2FA."
          ]
        }
      ],
      "faq": [
        [
          "Сколько даёт HTX за регистрацию?",
          "Одной постоянной суммы нет: она зависит от акции. Смотрите её в своём аккаунте на htx.com."
        ],
        [
          "HTX и Huobi — это одно и то же?",
          "Да, HTX раньше называлась Huobi."
        ],
        [
          "Бонус HTX можно вывести?",
          "Зависит от вида. Пробный бонус для фьючерсного грид-бота нельзя. Для других читайте условия акции."
        ]
      ]
    },
    {
      "id": "hyperliquid-referral",
      "title": "Реферальный код Hyperliquid: что он даёт",
      "sub": "Реферальный код Hyperliquid даёт скидку 4% на комиссии до $25 млн объёма. Где его ввести, как создать свой и какие есть ограничения.",
      "cta": [
        "/v/hyperliquid",
        "Смотреть акции Hyperliquid"
      ],
      "sections": [
        {
          "h": "Коротко",
          "p": [
            "Реферальный код Hyperliquid даёт скидку 4% на комиссии, пока ваш объём торговли не достигнет 25 млн долларов. Так написано в официальной документации.",
            "Это не деньги за регистрацию. Пример: если комиссии составили $10, скидка равна $0,40."
          ]
        },
        {
          "h": "Как ввести код",
          "p": [
            "Откройте app.hyperliquid.xyz/referrals, подключите кошелёк и введите код. Или перейдите по ссылке друга вида app.hyperliquid.xyz/join/КОД.",
            "Скидка не действует на хранилища (vaults) и субаккаунты."
          ]
        },
        {
          "h": "Как создать свой код",
          "p": [
            "Свой код можно создать после того, как вы наторговали на 10 000 долларов.",
            "За друга вы получаете 10% его комиссий минус его скидка, пока его объём не достигнет 1 млрд долларов. Забрать награду можно, когда набралось больше $1."
          ]
        },
        {
          "h": "На что смотреть",
          "p": [
            "Некоторые сайты обещают скидку «навсегда» или дополнительный бонус. В документации этого нет: там предел 25 млн долларов.",
            "Не торгуйте больше ради скидки. На фьючерсах можно потерять весь депозит, а 4% от комиссии этого не покроют. Проверяйте адрес сайта: подделок много."
          ]
        }
      ],
      "faq": [
        [
          "Какой бонус даёт реферальный код Hyperliquid?",
          "Скидку 4% на комиссии для первых $25 млн объёма."
        ],
        [
          "Нужен ли код, чтобы торговать?",
          "Нет, без него вы просто платите обычную комиссию."
        ],
        [
          "Сколько получает тот, кто пригласил?",
          "10% комиссий друга минус его скидка, пока объём друга не достигнет $1 млрд."
        ]
      ]
    }
  ],
};
