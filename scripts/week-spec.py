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
# 10.12: 16 English videos for Quilko accounts (Quiet earn, Cortex listings, Goblin scams, Dayton leverage)
V.update({
'qpaiden':('Y','outroen','en',[
 ('*8%* on your savings!',rainemo('💰','🤩'),"[excited] Eight percent on your savings!"),
 ('Paid in *what?*',emo('🤔'),"[curious] But wait. Paid in what?"),
 ('In a *new token*',big('🪙','NEW',LI),"[neutral] Often in their own new token, not in dollars."),
 ('Token falls *50%*',big('📉','−50%',RE,'example'),"[worried] If that token falls fifty percent..."),
 ('8% becomes *4%*',stamp('😬','4%'),"[sad] your eight percent is now about four."),
 ('Which coin pays *yours?*',emo('💬'),"[curious] Which coin pays your rewards? Tell us below!")]),
'qtieren':('N','outroen','en',[
 ('*8%* a year!',rainemo('💵','😍'),"[excited] Eight percent a year on your crypto!"),
 ('On how *much?*',emo('🧐'),"[curious] But on how much?"),
 ('Only the first *$500*',big('🪜','$500',LI,'example'),"[neutral] Often only the first five hundred dollars."),
 ('Above that: *1%*',big('📉','1%',RE),"[worried] Above that, you may get just one percent."),
 ('Find the *tier table*',emo('📋'),"[warm] Look for the tier table before you deposit."),
 ('Did you check *the tiers?*',emo('💬'),"[curious] Did you ever check the tiers? Tell us below!")]),
'qapyen':('G','outroen','en',[
 ('*APR* or *APY?*',choice('APR','APY'),"[curious] APR or APY? Which one is bigger?"),
 ('APR = *simple* rate',big('📏','10%',LI),"[neutral] APR is the simple rate. Say, ten percent."),
 ('APY = interest *on interest*',big('🔁','10.5%',LI,'paid daily'),"[neutral] APY adds interest on interest. Paid daily, that is about ten and a half."),
 ('Same offer, *two numbers*',emo('🤹'),"[serious] Same offer. Two different numbers."),
 ('Read the *letters*',emo('🔍'),"[warm] So read the letters, not just the number."),
 ('Did you know *this?*',emo('💬'),"[curious] Did you know the difference? Tell us below!")]),
'qrateen':('M','outroen','en',[
 ('*6%* today',big('😊','6%',LI),"[happy] Six percent today. Nice!"),
 ('Next week: *3%*',big('😕','3%',RE,'example'),"[worried] Next week, it is three percent."),
 ('Flexible rates *change*',emo('🎢'),"[neutral] Flexible earn rates can change any day."),
 ('Not a *promise*',stamp('📜','NO PROMISE'),"[serious] Today's rate is not a promise for the month."),
 ('Check *before you add*',emo('🔍'),"[warm] Check the rate again before you add more."),
 ('Did your rate *drop?*',emo('💬'),"[curious] Did your rate ever drop? Tell us below!")]),
'clisten':('P','outroen','en',[
 ('New coin *listed!*',rainemo('🚀','🤩'),"[excited] A new coin just got listed!"),
 ('Price *+80%*',big('📈','+80%',LI,'example'),"[excited] In five minutes, the price is up eighty percent!"),
 ('Do you *buy now?*',emo('🤔'),"[curious] Do you buy now?"),
 ('One hour later: *−40%*',big('📉','−40%',RE,'example'),"[worried] One hour later, it is down forty percent."),
 ('The spike is often *the top*',stamp('🎢','TOP'),"[serious] The first spike is often the top."),
 ('Would you *buy* it?',emo('💬'),"[curious] Would you buy on listing day? Tell us below!")]),
'csnapen':('W','outroen','en',[
 ('Airdrop for *holders!*',rainemo('🪂','😍'),"[excited] Free airdrop for holders!"),
 ('You buy *the coin*',emo('🛒'),"[happy] So you buy the coin."),
 ('One minute *too late*',big('⏰','+1 min',RE),"[worried] But one minute after the snapshot."),
 ('You get *nothing*',stamp('😶','$0'),"[sad] And you get nothing."),
 ('Find the *snapshot time*',emo('🔍'),"[warm] Always find the snapshot time first."),
 ('Ever missed a *snapshot?*',emo('💬'),"[curious] Did you ever miss a snapshot? Tell us below!")]),
'cunlocken':('L','outroen','en',[
 ('Only *10%* of coins trade',big('🔓','10%',LI,'example'),"[curious] Only ten percent of this coin's tokens trade today."),
 ('The rest? *Locked*',emo('🔒'),"[neutral] The rest are locked."),
 ('Then *unlock day*',emo('📅'),"[serious] Then unlock day comes."),
 ('Early holders *sell*',big('📉','SELL',RE),"[worried] Early holders can sell, and the price can drop."),
 ('Check the *unlock dates*',emo('🔍'),"[warm] Check the unlock dates before you buy."),
 ('Do you check *unlocks?*',emo('💬'),"[curious] Do you check unlocks? Tell us below!")]),
'cwithdrawen':('Y','outroen','en',[
 ('New coin: *trading open!*',rainemo('🪙','😃'),"[excited] New coin! Trading is open!"),
 ('You buy *$200*',big('🛒','$200',LI,'example'),"[happy] You buy two hundred dollars of it."),
 ('Withdraw? *Closed*',stamp('🚪','CLOSED'),"[worried] You want to move it out. Withdrawals are closed."),
 ('For *days*',big('⏳','3 days',RE,'example'),"[serious] Sometimes for days."),
 ('Check *withdrawals* first',emo('🔍'),"[warm] Check that withdrawals are open before you buy."),
 ('Did this *happen to you?*',emo('💬'),"[curious] Did this ever happen to you? Tell us below!")]),
'gappen':('N','outroen','en',[
 ('Exchange app in *the store*',emo('📱'),"[neutral] You find the exchange app in the store."),
 ('Same logo, *same name*',emo('🪞'),"[curious] Same logo. Same name."),
 ('You *log in*',emo('🔑'),"[neutral] You log in."),
 ('It was *fake*',stamp('🎭','FAKE'),"[worried] But it was a fake app. Now they have your login."),
 ('Use the link on the *official site*',emo('🔍'),"[warm] Download only from the link on the exchange's own website."),
 ('Seen a *fake app?*',emo('💬'),"[curious] Have you seen a fake app? Tell us below!")]),
'gpoisonen':('G','outroen','en',[
 ('You get *$0*',big('📩','$0',LI),"[curious] You get a zero dollar transfer."),
 ('From an address *like yours*',big('🪞','0x7a…3f',LI),"[neutral] From an address that looks just like yours."),
 ('You copy it *from history*',emo('📋'),"[worried] Next time, you copy the address from your history."),
 ('Money *gone*',stamp('💸','GONE'),"[sad] And your money goes to the scammer."),
 ('Copy from the *source*',emo('🔍'),"[warm] Always copy the address from the source, not from history."),
 ('Got a *$0 transfer?*',emo('💬'),"[curious] Did you ever get a zero dollar transfer? Tell us below!")]),
'gapproveen':('M','outroen','en',[
 ('Free tokens! Just *approve*',rainemo('🎁','😃'),"[excited] Free tokens! Just click approve."),
 ('Signing is *not free*',emo('✍️'),"[curious] But signing is not free."),
 ('It can *move* your coins',big('🔓','ACCESS',RE),"[serious] Approve means the contract can move your coins later."),
 ('Weeks later: *empty*',stamp('👛','EMPTY'),"[sad] Weeks later, your wallet is empty."),
 ('Remove *old approvals*',emo('🧹'),"[warm] Remove old approvals you no longer use."),
 ('Do you check *approvals?*',emo('💬'),"[curious] Do you check your approvals? Tell us below!")]),
'gpumpen':('P','outroen','en',[
 ('Buy now! *We pump at 8!*',rainemo('🚀','🤑'),"[excited] Buy now! We pump at eight!"),
 ('Leaders *bought first*',emo('🕵️'),"[neutral] The group leaders bought first."),
 ('8 PM: you *buy*',big('🕗','BUY',LI),"[curious] At eight, you buy."),
 ('They *sell* to you',big('📉','SELL',RE),"[worried] And they sell to you at the top."),
 ('You hold *the bag*',stamp('🎒','BAG'),"[sad] You are left holding the bag."),
 ('Seen a *pump group?*',emo('💬'),"[curious] Have you seen a pump group? Tell us below!")]),
'dfundingen':('W','outroen','en',[
 ('Long with *leverage*',emo('📈'),"[neutral] You hold a long with leverage."),
 ('Funding *+0.1%*',big('⏱️','+0.1%',RE,'every 8 hours'),"[curious] Funding is plus zero point one percent every eight hours."),
 ('That is *0.3% a day*',big('📆','0.3%',RE),"[serious] That is about zero point three percent a day."),
 ('One week: *2%*',stamp('💸','−2%'),"[worried] One week? About two percent gone."),
 ('Check *funding* first',emo('🔍'),"[warm] Check funding before you hold for days."),
 ('Do you watch *funding?*',emo('💬'),"[curious] Do you watch funding? Tell us below!")]),
'dslipen':('L','outroen','en',[
 ('Stop-loss at *$100*',big('🛑','$100',LI,'example'),"[neutral] You set a stop loss at one hundred dollars."),
 ('Price *crashes*',emo('💥'),"[worried] Then the price crashes fast."),
 ('Filled at *$92*',big('😬','$92',RE,'example'),"[serious] Your order fills at ninety two."),
 ('That gap is *slippage*',stamp('🕳️','SLIPPAGE'),"[neutral] That gap is called slippage."),
 ('A stop is *not a promise*',emo('📜'),"[warm] A stop loss does not promise your price."),
 ('Ever had *slippage?*',emo('💬'),"[curious] Did slippage ever hit you? Tell us below!")]),
'dmarginen':('Y','outroen','en',[
 ('*Cross* or *isolated?*',choice('CROSS','ISOLATED'),"[curious] Cross margin or isolated margin?"),
 ('Cross uses *everything*',big('💼','ALL',RE),"[serious] Cross can use your whole balance to save one trade."),
 ('One bad trade *eats all*',stamp('😱','WIPED'),"[worried] One bad trade can eat it all."),
 ('Isolated: *only this trade*',big('🧱','ONLY',LI),"[warm] Isolated risks only what you put in that trade."),
 ('Which do *you use?*',emo('💬'),"[curious] Which one do you use? Tell us below!")]),
'dfeeen':('N','outroen','en',[
 ('*$100* at *10x*',big('💵','$100',LI,'example'),"[neutral] You open one hundred dollars at ten times leverage."),
 ('Position: *$1,000*',big('📦','$1,000',LI),"[curious] Your position is one thousand dollars."),
 ('Fees on the *full size*',emo('🧾'),"[serious] Fees are paid on the full size."),
 ('Open + close: *$1*',big('💸','−$1',RE,'at 0.05%'),"[neutral] At zero point zero five percent, that is fifty cents to open, and fifty to close."),
 ('Win or *lose*',stamp('🤷','YOU PAY'),"[warm] You pay it, win or lose."),
 ('Did you *know?*',emo('💬'),"[curious] Did you know that? Tell us below!")]),
})
