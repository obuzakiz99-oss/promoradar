# Week 10-16.12 video specs: scene text, visual pattern, voice line. Used by week-build.py
LI='LI';RE="'#ff5a5a'";YE="'#ffe14d'";BL="'#7fd3f7'"
def emo(e):return f"(u,t)=>{{E('{e}',540,1130,380*back(u/.3),Math.sin(t*5)*.08)}}",[0]
def rainemo(r,e):return f"(u,t)=>{{rain(u,'{r}',14);E('{e}',540,1130+Math.sin(t*9)*25,400*back(u/.35),Math.sin(t*10)*.1)}}",[0]
def big(e,txt,col=LI,small=''):
    s=f"T('{small}',540,1500,54);" if small else ''
    return f"(u,t)=>{{E('{e}',540,1000,260*back(u/.3),Math.sin(t*5)*.06);T('{txt}',540,1300,170,{col});{s}}}",[0]
def stamp(e,s):return f"(u,t)=>{{E('{e}',540,1080,330*back(u/.3));stamp('{s}',u-.5,540,1420)}}",[0,.5]
def note1(n,a,b,col):return f"(u,t)=>{{note('{n}',['{a}','{b}'],490,1150,'{col}',u)}}",[0]
def choice(a,b,ca='#2f9e44',cb='#d8392b'):return f"(u,t)=>{{box(150,1010,780,180,90,'{ca}');T('{a}',540,1100,96);box(150,1230,780,180,90,'{cb}');T('{b}',540,1320,96);E('👆',540+Math.sin(t*3)*260,1290+Math.sin(t*6)*90,170)}}",[0,.5]
# name: (bg, outro, lang, [(title, pattern, voice)])
V={
'tvolume':('M',None,'uk',[
 ('Треба наторгувати *$10 000*',rainemo('💵','😳'),"[surprised] Умова бонусу: наторгувати на десять тисяч доларів."),
 ('Це *не* вкласти $10 000',stamp('🙅','НЕ ВКЛАД'),"[neutral] Це не означає вкласти десять тисяч."),
 ('10 угод по *$1 000*',big('🔁','= $10 000'),"[curious] Це сума всіх угод. Десять угод по тисячі — вже десять тисяч."),
 ('Кожна угода — *комісія*',big('🧾','≈ $10',RE,'комісія 0,1%, для прикладу'),"[serious] Але за кожну угоду платиш комісію."),
 ('Порахуй *до старту*',emo('🧮'),"[warm] Тому спершу порахуй комісію."),
 ('Знав, що таке *обсяг?*',emo('💬'),"[curious] Ти знав, що таке обсяг торгівлі? Пиши в коментарях!")]),
'tupto':('Y',None,'uk',[
 ('«До *1 000 USDT*»',rainemo('💰','🤩'),"[excited] Біржа пише: до тисячі доларів!"),
 ('«До» — це *стеля*',big('📏','МАКСИМУМ',YE),"[neutral] Але слово «до» — це максимум, стеля."),
 ('Її беруть *одиниці*',big('🏆','1 зі 100',YE,'для прикладу'),"[serious] Таку суму отримують одиниці."),
 ('Більшість — *кілька $*',big('🙂','$5',LI,'для прикладу'),"[neutral] Більшість отримує лише кілька доларів."),
 ('Шукай *звичайну* нагороду',emo('🔍'),"[warm] Тому шукай у правилах, скільки отримає звичайна людина."),
 ('А скільки *отримав ти?*',emo('💬'),"[curious] А скільки отримав ти? Пиши в коментарях!")]),
'tnetdep':('N',None,'uk',[
 ('Умова: чистий депозит *$500*',emo('🏦'),"[curious] Умова бонусу: чистий депозит п'ятсот доларів."),
 ('Поклав *$500*',big('➕','$500'),"[neutral] Спершу ти поклав п'ятсот доларів."),
 ('Забрав *$100*',big('➖','$100',RE),"[neutral] А потім забрав сто."),
 ('Чистий депозит: *$400*',stamp('😬','$400'),"[surprised] Чистий депозит уже чотириста. Умову не виконано!"),
 ('Не виводь до *кінця акції*',emo('⏳'),"[warm] Тому не виводь гроші, поки акція не закінчиться."),
 ('Ти *знав* про це?',emo('💬'),"[curious] Ти знав про це? Пиши в коментарях!")]),
'tfirst':('P',None,'uk',[
 ('Бонус для *перших 1 000*',emo('🏃'),"[excited] Бонус лише для перших тисячі людей!"),
 ('Ти виконав *умови*',big('✅','ГОТОВО'),"[neutral] Ти виконав усі умови."),
 ('Але ти *1 001-й*',big('🥲','№1 001',RE),"[sad] Але ти тисяча перший."),
 ('Бонусу *нема*',stamp('🚫','$0'),"[serious] І бонусу немає."),
 ('Шукай у правилах *ліміт*',emo('🔍'),"[warm] Шукай у правилах слова: перші, ліміт, поки є."),
 ('Ти колись *встигав?*',emo('💬'),"[curious] Ти колись встигав? Пиши в коментарях!")]),
'tnewonly':('G',None,'uk',[
 ('Бонус *$50* новачкам!',rainemo('💵','🎁'),"[excited] Бонус п'ятдесят доларів для новачків!"),
 ('У тебе вже є *акаунт*',emo('👤'),"[neutral] А в тебе там уже є акаунт."),
 ('Бонус *не для тебе*',stamp('🙅','НЕ ДЛЯ ТЕБЕ'),"[sad] Тоді бонус не для тебе."),
 ('Другий акаунт? *Заборонено*',big('⚠️','ПРАВИЛА',RE),"[serious] Другий акаунт зазвичай заборонений."),
 ('Для старих — *інші акції*',emo('🔄'),"[warm] Для старих клієнтів шукай інші акції."),
 ('Ти *новачок* чи ні?',emo('💬'),"[curious] А ти новачок чи вже маєш акаунт? Пиши в коментарях!")]),
'tlock':('W',None,'uk',[
 ('*20%* річних!',rainemo('🪙','🤑'),"[excited] Двадцять відсотків річних!"),
 ('Але гроші *заморожені*',emo('🧊'),"[neutral] Але гроші заморожені на тридцять днів."),
 ('*30 днів* не забрати',big('🔒','30 ДНІВ',BL),"[serious] Забрати їх раніше не можна."),
 ('Ціна впала на *10%?*',big('📉','−10%',RE,'для прикладу'),"[worried] А якщо ціна впаде на десять відсотків?"),
 ('Нагорода *не покриє*',stamp('😩','МІНУС'),"[sad] Нагорода цього не покриє."),
 ('Ти таке *пробував?*',emo('💬'),"[curious] Ти таке пробував? Пиши в коментарях!")]),
'trebate':('L',None,'uk',[
 ('Бонус: *−50%* комісії',emo('🏷️'),"[excited] Бонус: мінус п'ятдесят відсотків на комісію!"),
 ('Це *не гроші* на рахунок',stamp('💸','НЕ ГРОШІ'),"[neutral] Але це не гроші на рахунок."),
 ('Економиш, лише коли *торгуєш*',emo('🔁'),"[serious] Ти економиш, лише коли торгуєш."),
 ('Не торгуєш — *$0*',big('🤷','$0',RE),"[neutral] Не торгуєш — нуль."),
 ('Корисно лише *активним*',emo('⚡'),"[warm] Така знижка корисна лише тим, хто торгує часто."),
 ('Тобі таке *давали?*',emo('💬'),"[curious] Тобі давали знижку на комісію? Пиши в коментарях!")]),
'gtake':('Y','outro','uk',[
 ('Беру чи *пропускаю?*',choice('БЕРУ','ПРОПУСКАЮ'),"[excited] Беру чи пропускаю? Вирішуй!"),
 ('Бонус *$20*',rainemo('💵','🎁'),"[neutral] Бонус двадцять доларів."),
 ('Депозит *$1 000* на 30 днів',note1('1','Депозит $1 000','тримати 30 днів','#2f7de1'),"[neutral] Треба внести тисячу і тримати тридцять днів."),
 ('І наторгувати *$5 000*',big('📈','$5 000'),"[neutral] І наторгувати на п'ять тисяч."),
 ('Комісія ≈ *$5*',big('🧾','≈ $5',RE,'0,1%, для прикладу'),"[curious] Комісія — близько п'яти доларів."),
 ('Чистими ≈ *$15*. *Беру!*',stamp('😎','БЕРУ'),"[excited] Чистими п'ятнадцять. Беру, якщо ця тисяча місяць не потрібна."),
 ('А ти? *Беру* чи *ні?*',choice('БЕРУ','ПРОПУСКАЮ'),"[curious] А ти взяв би? Пиши в коментарях!")]),
'gcash':('M','outro','uk',[
 ('*$10* грошима чи ваучер *$50?*',choice('$10 ГРОШИМА','ВАУЧЕР $50','#2f9e44','#e8a400'),"[curious] Десять доларів грошима чи ваучер на п'ятдесят? Вгадай!"),
 ('$10 можна *вивести*',big('💵','$10'),"[neutral] Десять доларів можна вивести одразу."),
 ('Ваучер — *не вивести*',stamp('🎫','НЕ ВИВЕСТИ'),"[serious] Ваучер вивести не можна."),
 ('Ним лише *торгують*',emo('📈'),"[neutral] Ним можна лише торгувати."),
 ('Прибуток *не гарантований*',big('🎲','?',YE),"[serious] А прибуток з угоди ніхто не гарантує."),
 ('Ми б узяли *$10*',stamp('🤝','$10'),"[warm] Ми б узяли десять доларів грошима."),
 ('А ти що *обрав би?*',emo('💬'),"[curious] А ти що обрав би? Пиши в коментарях!")]),
'gmyth':('P','outro','uk',[
 ('Правда чи *міф?*',choice('ПРАВДА','МІФ'),"[excited] Правда чи міф? Вгадай!"),
 ('Бонус без депозиту — *одразу вивести*',emo('🤔'),"[curious] Бонус без депозиту можна одразу вивести."),
 ('*Міф!*',stamp('🙅','МІФ'),"[serious] Міф!"),
 ('Зазвичай треба *торгувати*',big('📈','ОБСЯГ'),"[neutral] Зазвичай спершу треба наторгувати певний обсяг."),
 ('Або вивести лише *прибуток*',emo('💸'),"[neutral] Або вивести можна лише прибуток."),
 ('Ти *вгадав?*',emo('💬'),"[curious] Ти вгадав? Пиши в коментарях!")]),
'gtakeen':('Y','outroen','en',[
 ('Take it or *skip it?*',choice('TAKE','SKIP'),"[excited] Take it or skip it? You decide!"),
 ('A *$20* bonus',rainemo('💵','🎁'),"[neutral] A twenty dollar bonus."),
 ('Deposit *$1,000* for 30 days',note1('1','Deposit $1,000','hold 30 days','#2f7de1'),"[neutral] You deposit a thousand and hold it for thirty days."),
 ('And trade *$5,000*',big('📈','$5,000'),"[neutral] And trade five thousand dollars."),
 ('Fees ≈ *$5*',big('🧾','≈ $5',RE,'0.1% fee, example'),"[curious] Fees come to about five dollars."),
 ('Net ≈ *$15*. *Take it!*',stamp('😎','TAKE'),"[excited] Fifteen dollars net. Take it, if you won't need that thousand for a month."),
 ('Would *you* take it?',choice('TAKE','SKIP'),"[curious] Would you take it? Tell us in the comments!")]),
'gcashen':('M','outroen','en',[
 ('*$10* cash or a *$50* voucher?',choice('$10 CASH','$50 VOUCHER','#2f9e44','#e8a400'),"[curious] Ten dollars in cash, or a fifty dollar voucher? Guess!"),
 ('$10 you can *withdraw*',big('💵','$10'),"[neutral] Ten dollars you can withdraw right away."),
 ('A voucher? *No withdrawal*',stamp('🎫','LOCKED'),"[serious] A voucher can't be withdrawn."),
 ('You can only *trade* with it',emo('📈'),"[neutral] You can only trade with it."),
 ('Profit is *not guaranteed*',big('🎲','?',YE),"[serious] And nobody guarantees a profit."),
 ('We would take the *$10*',stamp('🤝','$10'),"[warm] We would take the ten dollars in cash."),
 ('What would *you* pick?',emo('💬'),"[curious] What would you pick? Tell us in the comments!")]),
'gmythen':('P','outroen','en',[
 ('True or *myth?*',choice('TRUE','MYTH'),"[excited] True or myth? Guess!"),
 ('No-deposit bonus: *withdraw it now*',emo('🤔'),"[curious] You can withdraw a no-deposit bonus right away."),
 ('*Myth!*',stamp('🙅','MYTH'),"[serious] It's a myth!"),
 ('Usually you must *trade* first',big('📈','VOLUME'),"[neutral] Usually you must trade a set volume first."),
 ('Or withdraw *profit only*',emo('💸'),"[neutral] Or you can only withdraw the profit."),
 ('Did you *guess right?*',emo('💬'),"[curious] Did you guess right? Tell us in the comments!")]),
}

V.update({
'xreferen':('G','outroen','en',[
 ('Invite a friend, get *$50?*',rainemo('💵','🤝'),"[excited] Invite a friend, get fifty dollars? Sounds easy!"),
 ('Your friend must *sign up*',big('📝','STEP 1'),"[neutral] First, your friend must sign up."),
 ('Then *deposit* $100',big('🏦','STEP 2'),"[neutral] Then deposit a hundred dollars."),
 ('Then *trade* $1,000',big('📈','STEP 3'),"[neutral] Then trade a thousand dollars."),
 ('Most friends *stop* here',stamp('😴','$0'),"[sad] Most friends stop here. And you get nothing."),
 ('Read the *friend part* first',emo('🔍'),"[warm] So read what your friend has to do first."),
 ('Ever got a *referral* bonus?',emo('💬'),"[curious] Ever got a referral bonus? Tell us in the comments!")]),
'xregionen':('N','outroen','en',[
 ('Great bonus! *Can you* get it?',emo('🌍'),"[curious] A great bonus! But can you even get it?"),
 ('Check the *country list*',note1('1','Not for: US, UK','and some others','#d8392b'),"[neutral] Check the country list first."),
 ('Wrong country = *no bonus*',stamp('🚫','NO BONUS'),"[serious] Wrong country means no bonus."),
 ('VPN? *Account can be closed*',big('⚠️','RISK',RE),"[worried] Using a VPN to get around it? Your account can be closed."),
 ('*10 seconds* to check',emo('⏱️'),"[warm] It takes ten seconds to check."),
 ('Which country *are you* in?',emo('💬'),"[curious] Which country are you in? Tell us below!")]),
'xranken':('W','outroen','en',[
 ('Rank these *3 bonuses!*',emo('🏆'),"[excited] Rank these three bonuses, best to worst!"),
 ('A: *$10* cash, no deposit',big('🅰️','$10 CASH'),"[neutral] A: ten dollars in cash, no deposit."),
 ('B: *$100* voucher, trade $20,000',big('🅱️','$100 VOUCHER',YE),"[neutral] B: a hundred dollar voucher, but you must trade twenty thousand."),
 ('C: *1 in 1,000* chance at $1,000',big('🎰','1 / 1,000',BL),"[neutral] C: a one in a thousand chance to win a thousand dollars."),
 ('Our pick: *A > C > B*',stamp('🤓','A > C > B'),"[warm] Our pick: A, then C, then B. Fees can eat the voucher."),
 ('What is *your* order?',emo('💬'),"[curious] What is your order? Tell us in the comments!")]),
'xraffleen':('P','outroen','en',[
 ('*$100,000* lucky draw!',rainemo('🎟️','🤩'),"[excited] A hundred thousand dollar lucky draw!"),
 ('*200* winners',big('🏅','200'),"[neutral] Two hundred winners."),
 ('*100,000* people join',big('👥','100,000'),"[surprised] But a hundred thousand people join."),
 ('Your chance: *1 in 500*',big('🎲','0.2%',RE),"[serious] Your chance is one in five hundred."),
 ('Most get *nothing*',stamp('🫠','$0'),"[sad] Most people get nothing."),
 ('Would you *still join?*',emo('💬'),"[curious] Would you still join? Tell us below!")]),
'xexpireen':('M','outroen','en',[
 ('You got a *$30* voucher!',rainemo('🎫','😃'),"[excited] You got a thirty dollar voucher!"),
 ('*7 days* later...',big('📅','DAY 7'),"[neutral] Seven days later..."),
 ('It is *gone*',stamp('💨','EXPIRED'),"[sad] It is gone. It expired."),
 ('Vouchers have *end dates*',big('⏳','7–14 DAYS',YE,'example'),"[serious] Vouchers often last only a week or two."),
 ('Use it or *forget it*',emo('🧠'),"[warm] Plan to use it, or don't bother."),
 ('Lost a *voucher* before?',emo('💬'),"[curious] Ever lost a voucher like this? Tell us below!")]),
})

V.update({
'xpointsen':('Y','outroen','en',[
 ('You earned *5,000 points!*',rainemo('⭐','🤩'),"[excited] You earned five thousand points!"),
 ('How much is that in *dollars?*',emo('🤔'),"[curious] But how much is that in dollars?"),
 ('Often the rules *don’t say*',stamp('❓','UNKNOWN'),"[serious] Often the rules don't even say."),
 ('Sometimes points = *$5*',big('⭐','≈ $5',YE,'example'),"[neutral] Sometimes five thousand points are worth about five dollars."),
 ('Find the *rate* first',emo('🔍'),"[warm] So find the exchange rate before you chase points."),
 ('Got points you *never used?*',emo('💬'),"[curious] Got points you never used? Tell us below!")]),
'xlaunchen':('G','outroen','en',[
 ('Free *new tokens* for staking!',rainemo('🪙','😍'),"[excited] Free new tokens, just for staking!"),
 ('You lock *$1,000*',big('🔒','$1,000',BL),"[neutral] You lock a thousand dollars."),
 ('You farm *$8* of a new token',big('🌱','+$8',LI,'example'),"[neutral] You farm eight dollars of a new token."),
 ('At listing it drops *50%*',big('📉','−50%',RE,'example'),"[worried] At listing, the token drops fifty percent."),
 ('Now it is *$4*',stamp('🫤','$4'),"[sad] Now it is worth four dollars."),
 ('Ever farmed a *launchpool?*',emo('💬'),"[curious] Ever farmed a launchpool? Tell us below!")]),
'xcopyen':('W','outroen','en',[
 ('Copy a top trader, get *$20!*',rainemo('💵','😎'),"[excited] Copy a top trader and get a twenty dollar bonus!"),
 ('He was *+300%* last month',big('📈','+300%',LI),"[neutral] He made three hundred percent last month."),
 ('This month: *−40%*',big('📉','−40%',RE,'example'),"[worried] This month: minus forty percent."),
 ('You copy *his losses* too',stamp('😬','LOSS'),"[serious] You copy his losses too."),
 ('Past results *don’t repeat*',emo('🔁'),"[warm] Past results don't promise anything."),
 ('Would you *copy* a trader?',emo('💬'),"[curious] Would you copy a trader? Tell us below!")]),
'icard':('M','outro','uk',[
 ('Поповнив біржу *карткою?*',emo('💳'),"[curious] Поповнив біржу карткою?"),
 ('Бонус *$10*',rainemo('💵','🎁'),"[excited] Отримав бонус десять доларів!"),
 ('Але комісія *2–3%*',big('🏦','2–3%',RE,'для прикладу'),"[worried] Але за поповнення карткою часто беруть два-три відсотки."),
 ('$500 → мінус *$15*',big('🧾','−$15',RE),"[serious] П'ятсот доларів — і мінус п'ятнадцять."),
 ('Бонус *з’їли*',stamp('😩','−$5'),"[sad] І весь бонус пішов на комісію."),
 ('Спершу дивись *комісію*',emo('🔍'),"[warm] Тому спершу дивись комісію за поповнення."),
 ('Ти як *поповнюєш?*',emo('💬'),"[curious] А ти як поповнюєш біржу? Пиши в коментарях!")]),
'iquest':('P','outro','uk',[
 ('Квест: *5 завдань* за токени',emo('🗺️'),"[excited] Квест: п'ять завдань — і ти отримаєш токени!"),
 ('Підпишись, лайкни, *запроси*',big('✅','1·2·3'),"[neutral] Підпишись, лайкни, запроси друга."),
 ('Година *часу*',big('⏰','1 ГОДИНА',BL),"[neutral] На це йде година часу."),
 ('Нагорода: *$0.80*',big('🪙','$0.80',YE,'для прикладу'),"[surprised] А нагорода — вісімдесят центів."),
 ('Твій час *дорожчий*',stamp('🤷','НЕ ВАРТО'),"[warm] Твій час коштує більше."),
 ('Ти робив *квести?*',emo('💬'),"[curious] Ти робив такі квести? Пиши в коментарях!")]),
})
V.update({
'xfuturesen':('N','outroen','en',[
 ('*$50* futures bonus!',rainemo('💵','🤩'),"[excited] You got a fifty dollar futures bonus!"),
 ('Only with *20x* leverage',big('⚡','20x',LI),"[curious] But it only works with leverage. Say, twenty times."),
 ('Price moves *−5%*',big('📉','−5%',RE,'example'),"[worried] Then the price moves five percent against you."),
 ('Bonus *gone*',stamp('💥','WIPED OUT'),"[sad] And the whole bonus is gone in one minute."),
 ('It was never *cash*',emo('🧐'),"[serious] A futures bonus is not cash. It is a ticket to take risk."),
 ('Would you *trade* it?',emo('💬'),"[curious] Would you use a futures bonus? Tell us below!")]),
'xscamen':('L','outroen','en',[
 ('DM: *You won* 5,000 USDT!',rainemo('💰','😲'),"[excited] A message: you won five thousand USDT!"),
 ('Just pay a *$50 fee*',big('💸','$50',RE),"[curious] To get it, just pay a fifty dollar fee first."),
 ('Exchanges *never* ask this',stamp('🚫','SCAM'),"[serious] Real exchanges never ask you to pay for a prize."),
 ('Check the *official* site',emo('🔍'),"[warm] Check every promo on the exchange's official site."),
 ('Got a DM *like this?*',emo('💬'),"[curious] Did you ever get a message like this? Tell us below!")]),
})
