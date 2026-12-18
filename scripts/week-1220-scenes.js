// 19.12 (owner "давай роби"): two Ukrainian videos on topics only the English set had (xpointsen, xraffleen) — new for the
// uk channels. Same dark style as lev600 (lime = benefit, amber = attention, red = risk). Needs AM from lev600-scene.js? no — own.
const A2='#ffc857';
const pill=(s,Y,u,col=LI,ink='#0b0d10',w=760)=>{if(u<0)return;const k=back(u/.3);x.save();x.translate(540,Y);x.scale(k,k);box(-w/2,-72,w,144,72,col);x.font='900 66px "Segoe UI"';x.textAlign='center';x.textBaseline='middle';x.fillStyle=ink;x.fillText(s,0,4);x.restore()};
const outro2=['Перевір умови *до участі*',(u,t)=>{E('📡',540,1000,300*back(u/.35),Math.sin(t*2)*.05);pill('promoradar.xyz',1330,u-.4);if(u>.9)T('Не інвестиційна порада',540,1560,50,'#8b96a3',undefined,700)},3.2,95,[0,.4],LI];
// points: "you earned 5,000 points" — points are a share of a pool, not money
V.points=[
 ['Біржа дала *5 000 балів*',(u,t)=>{const n=Math.round(5000*out(cl((u-.2)/1.3)));E('🏅',540,960,260*back(u/.35),Math.sin(t*4)*.08);T(n.toLocaleString('uk-UA'),540,1260,190,LI)},2.6,95,[0,.3],LI],
 ['Це скільки *гривень?*',(u,t)=>{E('🤔',540,1120+Math.sin(t*5)*20,360*back(u/.35));for(let i=0;i<3;i++)E('❓',220+i*320,820+Math.sin(t*4+i)*30,120*back((u-.3-i*.15)/.3))},2.2,95,[0,.3],A2],
 ['Бали — *не гроші*',(u,t)=>{const f=Math.cos(cl((u-.4)/.9)*Math.PI);x.save();x.translate(540,1130);x.scale(f,1);box(-360,-220,720,440,44,f>0?'#1f6f3a':'#3a0f16');x.restore();if(Math.abs(f)>.2){x.save();x.translate(540,1130);x.scale(Math.abs(f),1);T(f>0?'5 000 = $5 000?':'БАЛИ',0,-30,f>0?90:140);T(f>0?'':'курсу ще немає',0,90,60,RE);x.restore()}},2.8,95,[0,.4,1.3],RE],
 ['Пул ділять *між усіма*',(u,t)=>{const p=out(cl(u/1.4));x.save();x.translate(540,1150);for(let i=0;i<24;i++){const a=i/24*Math.PI*2;x.beginPath();x.moveTo(0,0);x.arc(0,0,330,a,a+Math.PI*2/24*.92);x.closePath();x.fillStyle=i===0?LI:`rgba(255,255,255,${.06+.04*(i%2)})`;if(i<24*p||i===0)x.fill()}x.restore();T('твоя частка',540,1560,62,LI)},3,95,[0,1],LI],
 ['Твої $ = *частка* пулу',(u,t)=>{pill('твої бали',900,u,'#161c24','#fff',620);T('÷',540,1030,110,'#c9d1da');pill('бали ВСІХ',1160,u-.3,'#161c24','#fff',620);T('× пул',540,1300,96,A2);if(u>1.2)T('більше учасників → менше тобі',540,1500,56,'#fff')},3.2,95,[0,.3,1.2],A2],
 ['Шукай у правилах *курс і пул*',(u,t)=>{E('🔎',540,1080+Math.sin(t*4)*15,330*back(u/.35),Math.sin(t*3)*.1);if(u>.5)T('немає курсу — це лише бали',540,1450,58,A2)},2.6,95,[0,.5],LI],
 outro2];
// raffle: "$100,000 lucky draw" — the chance is prizes ÷ people, and most prizes are small
V.raffle=[
 ['Розіграш *$100 000!*',(u,t)=>{const n=Math.round(100000*out(cl((u-.2)/1.3)));E('🎰',540,960,280*back(u/.35),Math.sin(t*9)*.06);T('$'+n.toLocaleString('uk-UA'),540,1270,170,LI)},2.6,95,[0,.3],LI],
 ['Який у тебе *шанс?*',(u,t)=>{E('🎲',540,1120,340*back(u/.35),t*2)},2,95,[0],A2],
 ['Шанс = призи *÷ учасники*',(u,t)=>{pill('≈4 000 призів',900,u,'#161c24','#fff',620);T('÷',540,1030,110,'#c9d1da');pill('100 000 людей',1160,u-.3,'#161c24','#fff',620);if(u>1)T('≈ 4%',540,1380,170,A2);if(u>1.6)T('приклад',540,1530,50,'#8b96a3',undefined,700)},3.2,95,[0,.3,1],A2],
 ['Великий приз — *один*',(u,t)=>{const bars=[[50000,1],[1000,30],[5,4000]];bars.forEach(([v,n],i)=>{const Y=880+i*240,w=lerp(0,[360,560,760][i],out(cl((u-i*.3)/.8)));box(160,Y-70,w,140,30,i===2?'#5a3d00':'#1f6f3a');if(u>i*.3+.3){T(n.toLocaleString('uk-UA')+' × $'+v.toLocaleString('uk-UA'),540,Y,62,'#fff')}})},3.2,95,[0,.3,.6],LI],
 ['Найчастіше виграш — *$5 ваучер*',(u,t)=>{E('🎟️',540,1080,340*back(u/.35),Math.sin(t*4)*.1);if(u>.6)stamp('ВАУЧЕР',u-.6,540,1450)},2.8,95,[0,.6],RE],
 ['Рахуй шанс *до участі*',(u,t)=>{E('🧮',540,1100,330*back(u/.35));if(u>.5)T('скільки призів і на яку суму',540,1450,58,'#fff')},2.4,95,[0,.5],LI],
 outro2];
