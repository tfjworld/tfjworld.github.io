{
// =====================================================================
//  TFJ World — game logic (text lives in content.js)
// =====================================================================
const $=id=>document.getElementById(id);
let lang='ko';try{lang=localStorage.getItem('ssm-lang')||((navigator.language||'').startsWith('ko')?'ko':'en')}catch(e){}
if(!CONTENT[lang])lang='ko';
const C=()=>CONTENT[lang];
function t(k,...a){let s=C().ui[k];if(s==null)s=CONTENT.ko.ui[k];if(s==null)return k;return String(s).replace(/\{(\d)\}/g,(_,i)=>a[i]!==undefined?a[i]:'')}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
const now=()=>Date.now();
function applyLang(){
  document.documentElement.lang=lang;document.title=t('title');
  document.querySelectorAll('[data-t]').forEach(e=>{const label=t(e.dataset.t);
    if(e.hasAttribute('data-menu-icon')){e.setAttribute('aria-label',label);e.title=label;}
    else if(e.closest('#acts')){e.textContent='';e.setAttribute('aria-label',label);}
    else e.textContent=label;});
  document.querySelectorAll('[data-tp]').forEach(e=>e.placeholder=t(e.dataset.tp));
  document.querySelectorAll('[data-lang]').forEach(b=>{b.classList.toggle('on',b.dataset.lang===lang);b.setAttribute('aria-pressed',String(b.dataset.lang===lang))});
  const lg=$('logL');if(lg)lg.dataset.empty=t('logEmpty');
  if(typeof buildMake==='function')buildMake();
  if(adminBuild){$('bAdmin').textContent=adminText('관리자 캐릭터 시작','Start test character');$('adminTravel').textContent=adminText('관리자 · 맵 이동 (N)','Test mode · Maps (N)');}
}
function setLang(l){if(!CONTENT[l])return;lang=l;try{localStorage.setItem('ssm-lang',l)}catch(e){}applyLang()}
document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>setLang(b.dataset.lang)));

// ================= 게임 규칙 데이터 (언어 무관) =================
const SKIN=['#ffe3c8','#f5c9a0','#d9a273','#b07a4f','#8a5532','#5e3a22'];
const EYES=['#775151','#302a32','#647fa4','#648968','#a18a46','#8b72a6','#83929a','#a45e42'];
const HAIR_COUNT=20;
const BASIC_HAIR=[0,1,12,4,14,2,13,19,16,3,15];
const BOTTOM_COL=["#3d4a7a","#81705e","#76968b","#a78ca8","#c3a17e","#4e515b","#e1d5c5"];
const shopText=(ko,en)=>lang==='ko'?ko:en;
const HAIRC=['#2a1a10','#5a3420','#a0642e','#e0b860','#c0462e','#5a5a6e'];
const OUT=['#e6a17e','#84adc9','#91b99a','#d68da2','#aa98c8','#e3c078','#f4e8d6'];
const ARMOR=[{id:'belt',lv:2,atk:3},{id:'shoes',lv:3,spd:.6},{id:'breast',lv:4,def:2},{id:'shield',lv:6,def:3},{id:'helmet',boss:1,hp:40}];
const MT={
 lie:{col:'#7b5ea7',shape:'ghost',w:38,h:40,hp:30,atk:8,exp:10,spd:.7,fr:6},
 hate:{col:'#c94a4a',shape:'spike',w:40,h:32,hp:34,atk:10,exp:12,spd:.8,fr:0},
 envy:{col:'#5f8f3a',shape:'blob',w:40,h:32,hp:28,atk:8,exp:10,spd:.9,fr:1},
 anger:{col:'#e0662f',shape:'flame',w:34,h:44,hp:40,atk:12,exp:15,spd:1.1,fr:7},
 hypo:{col:'#8a8a9a',shape:'mask',w:36,h:46,hp:50,atk:13,exp:18,spd:.6,fr:5},
 tempt:{col:'#b0467e',shape:'wisp',w:34,h:38,hp:44,atk:12,exp:16,spd:1,fr:8},
 pride:{col:'#3d2b55',shape:'boss',w:92,h:92,hp:600,atk:22,exp:150,spd:.5,fr:-1},
 doubt:{col:'#629991',shape:'blob',w:30,h:24,hp:22,atk:6,exp:9,spd:.6,fr:2},
 haste:{col:'#bc794f',shape:'spike',w:34,h:28,hp:38,atk:11,exp:17,spd:.75,fr:3},
 burden:{col:'#6c7494',shape:'mask',w:48,h:52,hp:85,atk:19,exp:28,spd:.48,fr:4}
};
const TYPES=Object.keys(MT);
// 페르소나: kind seek(복음)/sfl(성령충만). interrupt.a = 변증 질문 번호
const PERSONA={
 terraceIrene:{kind:'seek',circle:'unsure',want:'right',pray:'yes'},
 terraceEden:{kind:'seek',circle:'left',want:'right',pray:'no',interrupt:{at:1,a:2}},
 terraceTheo:{kind:'seek',heard:1,circle:'unsure',want:'right',pray:'no2',quiet:2},
 terraceSora:{kind:'seek',circle:'right',want:'right',pray:'yes',interrupt:{at:2,a:0}},
 n1:{kind:'seek',circle:'left',want:'right',pray:'yes',interrupt:{at:1,a:6}},
 n2:{kind:'seek',event:1,circle:'unsure',want:'right',pray:'no',quiet:2},
 n3:{kind:'seek',heard:1,circle:'right',pray:'no2',interrupt:{at:2,a:0}},
 c1:{kind:'sfl'},s1:{kind:'sfl'},
 u1:{kind:'seek',event:1,circle:'left',want:'left',pray:'yes',interrupt:{at:1,a:1}},
 u2:{kind:'seek',heard:1,circle:'unsure',want:'right',pray:'no',interrupt:{at:2,a:5}},
 u3:{kind:'sfl'},
 i1:{kind:'seek',circle:'right',pray:'yes',interrupt:{at:0,a:3}},
 i2:{kind:'seek',circle:'left',want:'left',pray:'no2',quiet:3,interrupt:{at:2,a:2}},
 i3:{kind:'sfl'},
 w1:{kind:'seek',circle:'unsure',want:'right',pray:'yes',interrupt:{at:1,a:2}},w2:{kind:'seek',heard:1,circle:'left',want:'right',pray:'no'},w3:{kind:'seek',circle:'right',pray:'no2',quiet:2},
 w4:{kind:'seek',event:1,circle:'left',want:'left',pray:'yes',interrupt:{at:2,a:4}},w5:{kind:'seek',circle:'unsure',want:'right',pray:'no',interrupt:{at:0,a:1}},w6:{kind:'seek',heard:1,circle:'right',pray:'yes'},
 w7:{kind:'sfl'},w8:{kind:'seek',event:1,circle:'left',want:'right',pray:'no2',quiet:3}
};
const GROUND=470,H=540,W=960,L=(x,y,w)=>({x,y,w});
const TERRACE_Y=260,TERRACE_LADDERS=[840,1430];
const LTC_FRIENDS={6:['terraceIrene'],7:['terraceEden'],9:['terraceTheo','terraceSora']};
const terraceFriend=id=>Object.values(LTC_FRIENDS).some(ids=>ids.includes(id));
const MAPS={
 isle:{w:1900,bg:'isle',safe:1,spawn:560,plats:[L(1180,350,200)],ropes:[{x:1370,top:350}],
  npcs:[{id:'mentor',x:780,role:'mentor',look:[2,1,0,5,1]}],
  portals:[{x:90,to:'town',gate:'isle',boat:1,ride:'boat'},{x:1800,to:'isle_f'}]},
 isle_f:{w:2200,bg:'isle',town:'isle',lvl:0,mobs:['lie','envy','lie','hate'],n:9,spawn:120,
  plats:[L(380,370,240),L(760,300,220),L(1150,370,260),L(1550,300,240),L(1900,360,200)],ropes:[{x:600,top:370},{x:980,top:300},{x:1770,top:300}],npcs:[],portals:[{x:70,to:'isle'}]},
 town:{w:2300,bg:'village',safe:1,spawn:380,plats:[L(560,350,200),L(1480,340,200),L(790,TERRACE_Y,700)],ropes:[{x:740,top:350},...TERRACE_LADDERS.map(x=>({x,top:TERRACE_Y,ladder:true}))],
  npcs:[{id:'guide',x:440,role:'guide',look:[1,0,1,1,0]},{id:'nltc',x:620,role:'nltc',look:[3,3,0,2,0]},{id:'n1',x:960,look:[0,2,3,3,0]},{id:'n2',x:1220,look:[1,0,2,1,0]},{id:'n3',x:1560,look:[0,2,3,4,1]},{id:'c1',x:1840,look:[1,0,0,6,1]},
    {id:'terraceIrene',x:925,y:TERRACE_Y,look:[1,5,1,3,0,0,1,3]},
    {id:'terraceEden',x:1065,y:TERRACE_Y,look:[3,16,0,2,1,1,0,2]},
    {id:'terraceTheo',x:1210,y:TERRACE_Y,look:[2,13,2,1,1,2,0,0]},
    {id:'terraceSora',x:1350,y:TERRACE_Y,look:[2,11,0,4,0,0,1,1]}],
  portals:[{x:90,to:'sunjang',gate:'sunjang',ride:'train',station:1},{x:2200,to:'field'}]},
 field:{w:2700,bg:'forest',town:'town',lvl:0,mobs:['lie','hate','envy','anger'],n:12,boss:1,spawn:120,
  plats:[L(300,370,260),L(680,290,220),L(1020,370,300),L(1120,220,200),L(1480,320,260),L(1820,240,240),L(2100,360,240)],
  ropes:[{x:540,top:370},{x:880,top:290},{x:1300,top:220,bot:370},{x:1720,top:320},{x:2040,top:240}],npcs:[],portals:[{x:70,to:'town'}]},
 sunjang:{w:2200,bg:'village',safe:1,spawn:360,plats:[L(420,350,220)],ropes:[{x:620,top:350}],
  npcs:[{id:'mdt',x:520,role:'mdt',look:[3,0,0,2,1]},{id:'staff',x:820,role:'staff',look:[2,1,1,6,0]},{id:'s1',x:1450,look:[0,1,4,4,1]}],
  portals:[{x:80,to:'town',ride:'train',station:1},{x:1100,to:'world',gate:'world'},{x:2100,to:'field2'}]},
 field2:{w:2700,bg:'wild',town:'sunjang',lvl:3,mobs:['hypo','tempt','anger','hate'],n:13,boss:1,spawn:120,
  plats:[L(320,360,240),L(700,280,260),L(1100,360,280),L(1500,280,260),L(1900,350,260),L(2250,260,200)],ropes:[{x:540,top:360},{x:940,top:280},{x:1740,top:280}],npcs:[],portals:[{x:70,to:'sunjang'}]},
 uct:{w:2100,bg:'table',safe:1,spawn:240,plats:[L(700,340,220)],ropes:[],
  npcs:[{id:'u1',x:620,look:[5,0,0,2,1]},{id:'u2',x:1100,look:[4,3,0,3,0]},{id:'u3',x:1500,look:[0,2,3,5,1]}],portals:[{x:90,to:'world'},{x:2000,to:'uct_f'}]},
 uct_f:{w:2500,bg:'table',town:'uct',lvl:5,mobs:['lie','hypo','tempt','anger'],n:13,spawn:120,
  plats:[L(380,360,260),L(760,280,240),L(1150,360,280),L(1560,290,260),L(1950,350,260)],ropes:[{x:600,top:360},{x:980,top:280},{x:1800,top:290}],npcs:[],portals:[{x:70,to:'uct'}]},
 icn:{w:2100,bg:'city',safe:1,spawn:240,plats:[L(700,340,220)],ropes:[],
  npcs:[{id:'i1',x:620,look:[1,1,0,4,0]},{id:'i2',x:1100,look:[0,0,1,6,1]},{id:'i3',x:1500,look:[1,2,0,3,0]}],portals:[{x:90,to:'world'},{x:2000,to:'icn_f'}]},
 icn_f:{w:2500,bg:'city',town:'icn',lvl:5,mobs:['envy','hypo','tempt','hate'],n:13,spawn:120,
  plats:[L(400,350,240),L(800,270,260),L(1200,350,260),L(1600,280,240),L(2000,350,260)],ropes:[{x:620,top:350},{x:1040,top:270},{x:1820,top:280}],npcs:[],portals:[{x:70,to:'icn'}]}
};

const EXPANSION={"su":{"colors":["#b5dce5","#f9ecd7","#a6c694","#7fa684","#b69ac9"],"style":"vine"},"ufs":{"colors":["#c5e1ec","#fff0d2","#c6d69d","#a6bd86","#e8a0b1"],"style":"rose"},"up":{"colors":["#c6d7ee","#f6e9f4","#b8b6d8","#96b2a1","#b39adb"],"style":"jac"},"wits":{"colors":["#aeb9db","#f8d5ad","#c5b99d","#9ea9ad","#e6b675"],"style":"gold"},"dgu":{"colors":["#c5e2ed","#fff0e5","#b5cca0","#8fae91","#efb7ca"],"style":"hanok"},"sel":{"colors":["#9caed7","#f1d4df","#aaaecb","#87a7a1","#d3b4df"],"style":"tower"}};
MAPS.su={w:2100,bg:'su',safe:1,spawn:240,plats:[L(820,340,220)],ropes:[],npcs:[{"id":"su_npc1","x":620,"look":[0,0,1,0,0]},{"id":"su_npc2","x":1100,"look":[2,1,0,2,1]},{"id":"su_npc3","x":1500,"look":[3,2,3,4,0]}],portals:[{x:90,to:'world'},{x:2000,to:'su_f'}]};
MAPS.su_f={w:2500,bg:'su',town:'su',lvl:5,mobs:['lie','hypo','tempt','anger'],n:13,spawn:120,plats:[L(380,360,240),L(760,280,240),L(1150,350,260),L(1550,290,240),L(1950,350,240)],ropes:[{x:600,top:360},{x:980,top:280},{x:1770,top:290}],npcs:[],portals:[{x:70,to:'su'}]};
PERSONA.su_npc1={kind:'seek',circle:'unsure',want:'right',pray:'yes',interrupt:{at:0,a:0}};
PERSONA.su_npc2={kind:'seek',heard:1,circle:'left',want:'left',pray:'no2',interrupt:{at:2,a:5}};
PERSONA.su_npc3={kind:'sfl'};
MAPS.ufs={w:2100,bg:'ufs',safe:1,spawn:240,plats:[L(820,340,220)],ropes:[],npcs:[{"id":"ufs_npc1","x":620,"look":[1,1,2,1,0]},{"id":"ufs_npc2","x":1100,"look":[3,2,1,3,1]},{"id":"ufs_npc3","x":1500,"look":[4,3,4,5,0]}],portals:[{x:90,to:'world'},{x:2000,to:'ufs_f'}]};
MAPS.ufs_f={w:2500,bg:'ufs',town:'ufs',lvl:5,mobs:['lie','hypo','tempt','anger'],n:13,spawn:120,plats:[L(380,360,240),L(760,280,240),L(1150,350,260),L(1550,290,240),L(1950,350,240)],ropes:[{x:600,top:360},{x:980,top:280},{x:1770,top:290}],npcs:[],portals:[{x:70,to:'ufs'}]};
PERSONA.ufs_npc1={kind:'seek',event:1,circle:'left',want:'right',pray:'no',quiet:1};
PERSONA.ufs_npc2={kind:'seek',circle:'right',pray:'yes',interrupt:{at:1,a:4}};
PERSONA.ufs_npc3={kind:'sfl'};
MAPS.up={w:2100,bg:'up',safe:1,spawn:240,plats:[L(820,340,220)],ropes:[],npcs:[{"id":"up_npc1","x":620,"look":[2,2,3,2,0]},{"id":"up_npc2","x":1100,"look":[4,3,2,4,1]},{"id":"up_npc3","x":1500,"look":[5,0,5,6,0]}],portals:[{x:90,to:'world'},{x:2000,to:'up_f'}]};
MAPS.up_f={w:2500,bg:'up',town:'up',lvl:5,mobs:['lie','hypo','tempt','anger'],n:13,spawn:120,plats:[L(380,360,240),L(760,280,240),L(1150,350,260),L(1550,290,240),L(1950,350,240)],ropes:[{x:600,top:360},{x:980,top:280},{x:1770,top:290}],npcs:[],portals:[{x:70,to:'up'}]};
PERSONA.up_npc1={kind:'seek',heard:1,circle:'unsure',want:'right',pray:'yes',interrupt:{at:2,a:3}};
PERSONA.up_npc2={kind:'seek',circle:'left',want:'left',pray:'no2',quiet:2,interrupt:{at:0,a:6}};
PERSONA.up_npc3={kind:'sfl'};
MAPS.wits={w:2100,bg:'wits',safe:1,spawn:240,plats:[L(820,340,220)],ropes:[],npcs:[{"id":"wits_npc1","x":620,"look":[3,3,4,3,0]},{"id":"wits_npc2","x":1100,"look":[5,0,3,5,1]},{"id":"wits_npc3","x":1500,"look":[0,1,0,0,0]}],portals:[{x:90,to:'world'},{x:2000,to:'wits_f'}]};
MAPS.wits_f={w:2500,bg:'wits',town:'wits',lvl:5,mobs:['lie','hypo','tempt','anger'],n:13,spawn:120,plats:[L(380,360,240),L(760,280,240),L(1150,350,260),L(1550,290,240),L(1950,350,240)],ropes:[{x:600,top:360},{x:980,top:280},{x:1770,top:290}],npcs:[],portals:[{x:70,to:'wits'}]};
PERSONA.wits_npc1={kind:'seek',event:1,circle:'unsure',want:'right',pray:'no',interrupt:{at:1,a:2}};
PERSONA.wits_npc2={kind:'seek',circle:'left',want:'right',pray:'yes',interrupt:{at:2,a:1}};
PERSONA.wits_npc3={kind:'sfl'};
MAPS.dgu={w:2100,bg:'dgu',safe:1,spawn:240,plats:[L(820,340,220)],ropes:[],npcs:[{"id":"dgu_npc1","x":620,"look":[1,1,1,3,0]},{"id":"dgu_npc2","x":1100,"look":[1,0,1,6,1]},{"id":"dgu_npc3","x":1500,"look":[1,2,1,1,0]}],portals:[{x:90,to:'world'},{x:2000,to:'dgu_f'}]};
MAPS.dgu_f={w:2500,bg:'dgu',town:'dgu',lvl:5,mobs:['lie','hypo','tempt','anger'],n:13,spawn:120,plats:[L(380,360,240),L(760,280,240),L(1150,350,260),L(1550,290,240),L(1950,350,240)],ropes:[{x:600,top:360},{x:980,top:280},{x:1770,top:290}],npcs:[],portals:[{x:70,to:'dgu'}]};
PERSONA.dgu_npc1={kind:'seek',circle:'left',want:'right',pray:'yes',quiet:0,interrupt:{at:2,a:4}};
PERSONA.dgu_npc2={kind:'seek',heard:1,circle:'right',pray:'no',interrupt:{at:1,a:0}};
PERSONA.dgu_npc3={kind:'sfl'};
MAPS.sel={w:2100,bg:'sel',safe:1,spawn:240,plats:[L(820,340,220)],ropes:[],npcs:[{"id":"sel_npc1","x":520,"look":[1,0,0,5,0]},{"id":"sel_npc4","x":820,"look":[0,2,2,1,0]},{"id":"sel_npc2","x":1120,"look":[0,0,5,0,1]},{"id":"sel_npc5","x":1440,"look":[1,1,0,4,1]},{"id":"sel_npc3","x":1760,"look":[2,3,2,2,0]}],portals:[{x:90,to:'world'},{x:2000,to:'sel_f'}]};
MAPS.sel_f={w:2500,bg:'sel',town:'sel',lvl:5,mobs:['lie','hypo','tempt','anger'],n:13,spawn:120,plats:[L(380,360,240),L(760,280,240),L(1150,350,260),L(1550,290,240),L(1950,350,240)],ropes:[{x:600,top:360},{x:980,top:280},{x:1770,top:290}],npcs:[],portals:[{x:70,to:'sel'}]};
PERSONA.sel_npc1={kind:'seek',event:1,circle:'unsure',want:'left',pray:'no2',interrupt:{at:0,a:2}};
PERSONA.sel_npc2={kind:'seek',circle:'left',want:'right',pray:'no',quiet:3,interrupt:{at:1,a:3}};
PERSONA.sel_npc3={kind:'sfl'};
PERSONA.sel_npc4={kind:'seek',heard:1,circle:'right',pray:'yes',interrupt:{at:1,a:6}};
PERSONA.sel_npc5={kind:'seek',event:1,circle:'left',want:'right',pray:'no',quiet:2,interrupt:{at:0,a:1}};
MAPS.bsn={w:2100,bg:'bsn',safe:1,spawn:240,plats:[L(820,340,220)],ropes:[],npcs:[{"id":"bsn_npc1","x":620,"look":[1,1,0,5,0]},{"id":"bsn_npc2","x":1100,"look":[1,0,1,1,1]},{"id":"bsn_npc3","x":1500,"look":[2,3,2,2,0]}],portals:[{x:90,to:'world'},{x:2000,to:'bsn_f'}]};
MAPS.bsn_f={w:2500,bg:'bsn',town:'bsn',lvl:5,mobs:['envy','hypo','tempt','anger'],n:13,spawn:120,plats:[L(380,360,240),L(760,280,240),L(1150,350,260),L(1550,290,240),L(1950,350,240)],ropes:[{x:600,top:360},{x:980,top:280},{x:1770,top:290}],npcs:[],portals:[{x:70,to:'bsn'}]};
PERSONA.bsn_npc1={kind:'seek',circle:'unsure',want:'right',pray:'yes',quiet:1,interrupt:{at:2,a:3}};
PERSONA.bsn_npc2={kind:'seek',event:1,circle:'left',want:'left',pray:'no2',interrupt:{at:0,a:4}};
PERSONA.bsn_npc3={kind:'sfl'};
const CAMPUS={"inu": {"parent": "icn", "style": "water"}, "inha": {"parent": "icn", "style": "engineering"}, "ynu": {"parent": "dgu", "style": "garden"}, "daeshin": {"parent": "dgu", "style": "chapel"}, "kau": {"parent": "sel", "style": "aviation"}, "kw": {"parent": "sel", "style": "tech"}, "snu": {"parent": "sel", "style": "mountain"}, "cau": {"parent": "sel", "style": "arts"}, "pnu": {"parent": "bsn", "style": "seaside"}};
for(const [i,[id,c]] of Object.entries(Object.entries(CAMPUS))){
 const j=Number(i), hub=MAPS[c.parent], x=hub.w+140;
 hub.w+=360;hub.portals.push({x,to:id});
 const high=270+(j%3)*20;
 MAPS[id]={w:2600,bg:id,town:c.parent,lvl:5,mobs:[['lie','hypo','tempt','anger'],['envy','hate','hypo','tempt']][j%2],n:12+j%3,spawn:150,plats:[L(380,360,250),L(780,high,240),L(1180,350,260),L(1580,high+10,240),L(2050,350,260)],ropes:[{x:600,top:360},{x:990,top:high},{x:1790,top:high+10}],npcs:[],portals:[{x:70,to:c.parent}]};
}


// ================= 사냥터 지형 · 난이도 =================
// 지형 종류: meadow(완만한 들판) · stairs(계단 언덕) · tower(탑 오르기) · islands(떠 있는 섬) · twin(쌍둥이 탑과 다리)
// 가장 높은 곳에는 '하늘 기도 정원'으로 가는 포털이 있어요.
function genField(kind,w){
  const pl=[],ro=[];let sky=null;const add=(x,y,ww)=>{const p=L(Math.round(x),y,ww);pl.push(p);return p};const rope=(x,top,bot=GROUND)=>ro.push({x:Math.round(x),top,bot});
  if(kind==='meadow'){
    for(let x=320,i=0;x<w-820;x+=400,i++)add(x,i%2?360:395,230);
    const sx=w-720;add(sx,395,180);add(sx+170,325,180);add(sx+340,255,180);const tp=add(sx+170,185,220);rope(sx+60,325,GROUND);sky={x:tp.x+110,y:tp.y};
  }else if(kind==='stairs'){
    let x=280,y=400,d=-1;const peaks=[];
    while(x<w-300){add(x,y,200);if(y===160)peaks.push([x+100,y]);if(y>=400)rope(x+30,y-0,GROUND);y+=d*60;if(y<=160){y=160;d=1}else if(y>=400){y=400;d=-1}x+=230}
    const pk=peaks[Math.floor(peaks.length/2)]||[w/2,160];sky={x:pk[0],y:pk[1]};
  }else if(kind==='tower'){
    const cx=w/2;for(let x=320;x<cx-420;x+=380)add(x,385,220);for(let x=cx+380;x<w-300;x+=380)add(x,385,220);
    const lv=[405,340,280,220,160];lv.forEach((y,i)=>{add(cx+(i%2?10:-210),y,220)});
    rope(cx+280,280,GROUND);rope(cx-260,220,340);sky={x:cx-100,y:160};
  }else if(kind==='islands'){
    const ys=[385,320,260,320];let i=0,peak=null;
    for(let x=300;x<w-320;x+=200,i++){const y=ys[i%4];add(x,y,130);if(i%5===2)rope(x+65,y,GROUND);if(!peak&&x>w*.55&&y===260)peak=[x,y]}
    if(!peak)peak=[w*.6,260];add(peak[0]+110,205,140);const tp=add(peak[0]-40,155,150);sky={x:tp.x+75,y:tp.y};
  }else{ // twin
    const a=w*.3,b=w*.7,lv=[395,320,245,170];
    for(const c of[a,b])lv.forEach((y,i)=>add(c+(i%2?-20:-170)+(c===b?40:0),y,200));
    const br=add(a+40,170,b-a-20);rope(a-200,245,GROUND);rope(b+200,245,GROUND);sky={x:(a+b)/2+20,y:170};
    for(let x=320;x<a-300;x+=360)add(x,390,200);for(let x=b+320;x<w-300;x+=360)add(x,390,200);
  }
  return{plats:pl,ropes:ro,sky};
}
const FIELD_CFG={
 isle_f:{k:'meadow',w:2200,lvl:0,n:8,mobs:['lie','envy','doubt']},
 field:{k:'stairs',w:2700,lvl:1,n:11,mobs:['lie','hate','envy','doubt'],boss:1},
 field2:{k:'tower',w:2700,lvl:3,n:13,mobs:['hypo','tempt','anger','haste'],boss:1},
 uct_f:{k:'islands',w:2600,lvl:4,n:12,mobs:['envy','haste','tempt','lie']},
 icn_f:{k:'twin',w:2600,lvl:4,n:12,mobs:['lie','hypo','envy','anger']},
 su_f:{k:'stairs',w:2500,lvl:5,n:12,mobs:['tempt','envy','lie']},
 ufs_f:{k:'meadow',w:2600,lvl:4,n:14,mobs:['hate','anger','envy']},
 up_f:{k:'tower',w:2500,lvl:6,n:13,mobs:['hypo','lie','tempt']},
 wits_f:{k:'islands',w:2700,lvl:7,n:14,mobs:['burden','haste','hypo','tempt'],boss:1},
 dgu_f:{k:'twin',w:2500,lvl:5,n:12,mobs:['envy','lie','hypo']},
 sel_f:{k:'tower',w:2700,lvl:7,n:15,mobs:['tempt','burden','anger','haste'],boss:1},
 bsn_f:{k:'islands',w:2600,lvl:6,n:13,mobs:['envy','anger','tempt']},
 inu:{k:'meadow',w:2500,lvl:5,n:12,mobs:['lie','envy','hate']},
 inha:{k:'islands',w:2600,lvl:6,n:13,mobs:['hypo','tempt','envy']},
 ynu:{k:'stairs',w:2600,lvl:6,n:13,mobs:['hate','envy','anger']},
 daeshin:{k:'meadow',w:2400,lvl:5,n:11,mobs:['lie','hypo']},
 kau:{k:'tower',w:2600,lvl:8,n:14,mobs:['burden','tempt','haste'],boss:1},
 kw:{k:'twin',w:2600,lvl:7,n:14,mobs:['envy','hate','lie','anger']},
 snu:{k:'stairs',w:2800,lvl:9,n:16,mobs:['burden','haste','tempt','hate'],boss:1},
 cau:{k:'islands',w:2600,lvl:7,n:14,mobs:['tempt','lie','envy']},
 pnu:{k:'twin',w:2600,lvl:7,n:14,mobs:['anger','hate','tempt']}
};
for(const [id,c] of Object.entries(FIELD_CFG)){const m=MAPS[id];if(!m)continue;const gf=genField(c.k,c.w);
  Object.assign(m,{w:c.w,lvl:c.lvl,n:c.n,mobs:c.mobs,boss:c.boss?1:0,plats:gf.plats,ropes:gf.ropes,kind:c.k});
  m.portals=m.portals.filter(p=>p.to!=='sky');m.portals.push({x:gf.sky.x,y:gf.sky.y,to:'sky'})}
const FIELD_LINKS=[['field','field2'],['uct_f','su_f','ufs_f','up_f','wits_f'],['icn_f','inu','inha'],['dgu_f','ynu','daeshin'],['sel_f','kau','kw','snu','cau'],['bsn_f','pnu']];
(function linkFields(){const h=str=>{let v=7;for(const ch of str)v=(v*31+ch.charCodeAt(0))>>>0;return v};
  const TRAIN_LINKS=new Set(['uct_f','su_f','ufs_f','up_f','wits_f']);
  for(const grp of FIELD_LINKS){const ring=grp.length>2,train=grp.every(id=>TRAIN_LINKS.has(id));
    grp.forEach((id,i)=>{const m=MAPS[id];if(!m)return;const nb=[];
      if(ring||i<grp.length-1)nb.push(grp[(i+1)%grp.length]);if(ring||i>0)nb.push(grp[(i-1+grp.length)%grp.length]);
      const sky=m.portals.find(p=>p.to==='sky');const used=new Set();
      [...new Set(nb)].forEach((to,k)=>{const seed=h(id+':'+to);let po;
        const plats=m.plats.filter(p=>p.w>=90&&Math.abs((p.x+p.w/2)-(sky?sky.x:-999))>260&&!used.has(p));
        const style=(seed+k)%3;
        if(train){const xs=[.24,.42,.6].map(f=>Math.round(m.w*f)+(seed%80)-40).concat([m.w-360]);
          const free=xs.filter(x=>x<=m.w-250&&!m.portals.some(q=>Math.abs(q.x-x)<330));po={x:free.length?free[(seed+k)%free.length]:m.w-360,to,ride:'train',station:1};m.portals.push(po);return}
        if(style===0&&plats.length){const p=plats[seed%plats.length];used.add(p);po={x:Math.round(p.x+p.w/2),y:p.y,to}}
        else if(style===1){po={x:m.w-120-k*260,to}}
        else{po={x:Math.round(m.w*(.38+.22*k)+(seed%120)-60),to}}
        if(!po.y&&m.portals.some(q=>!q.y&&Math.abs(q.x-po.x)<160))po.x=Math.min(m.w-120,po.x+220);
        if(MAPS[to].town==='sunjang')po.gate='sunjang';
        m.portals.push(po)})})}})();
MAPS.garden={w:2300,bg:'garden',safe:1,spawn:220,plats:[L(1180,350,200)],ropes:[],
  npcs:[{id:'jesus',x:760,role:'jesus',look:[2,4,1,6,0,0,1,6]},{id:'paul',x:1270,role:'paul',look:[2,3,5,5,0,1,1,1]},{id:'peter',x:1520,role:'peter',look:[2,6,1,1,0,1,0,1]},{id:'david',x:2080,role:'david',look:[1,9,4,2,0,0,0,4]}],portals:[{x:90,to:'sunjang'}]};
// 쉼의 동산: 지붕보다 높은 발판 위, 밧줄로 올라가요
MAPS.sunjang.plats.push(L(1540,180,190));MAPS.sunjang.ropes.push({x:1562,top:180,bot:GROUND});
MAPS.sunjang.portals.push({x:1650,y:180,to:'garden'},{x:1990,to:'myhome',gate:'home'});
// 나사렛 마을 (Alumni Village): 평생순장의 일터. 건물마다 동료(전도 대상)와 내 일터 사역
const WORKS=[{k:'office',x:330,ic:'💼',ko:'회사',en:'Office',h:'city',jobs:['office'],np:'w1'},{k:'shop',x:640,ic:'🏪',ko:'가게',en:'Shop',h:'cottage',jobs:['biz'],np:'w2'},{k:'hall',x:950,ic:'🏛',ko:'시청',en:'City hall',h:'hall',jobs:['civic'],np:'w3'},{k:'care',x:1260,ic:'🏥',ko:'학교·병원',en:'School · Clinic',h:'hall',jobs:['care'],np:'w4'},
 {k:'arts',x:1570,ic:'🎭',ko:'공연장·경기장',en:'Theatre · Stadium',h:'chapel',jobs:['arts'],np:'w5'},{k:'church',x:1880,ic:'⛪',ko:'교회',en:'Church',h:'chapel',jobs:['pastor'],np:'w6'},{k:'hq',x:2190,ic:'🗂',ko:'CCC 본부',en:'CCC HQ',h:'city',jobs:['admin','campus'],np:'w7'},{k:'mission',x:2500,ic:'🌍',ko:'선교 센터',en:'Mission centre',h:'hanok',jobs:['missionary'],np:'w8'}];
MAPS.alumni={w:2700,bg:'village',safe:1,spawn:200,plats:[],ropes:[],npcs:[...WORKS.map(w=>({id:'wk_'+w.k,x:w.x,role:'work',wk:w.k})),...WORKS.map((w,i)=>({id:w.np,x:w.x+95,look:[[1,6,1,1,0,1,0,0],[0,14,3,3,1,2,1,3],[2,11,0,4,1,3,1,5],[3,2,2,2,0,0,0,2],[1,8,1,5,0,4,0,4],[0,15,4,6,1,5,1,6],[2,5,0,0,0,6,0,1],[4,10,1,3,1,7,1,3]][i]}))],portals:[{x:90,to:'sunjang',ride:'train',station:1}]};
MAPS.sunjang.portals.push({x:430,to:'alumni',gate:'alumni',ride:'train',station:1});
MAPS.myhome={w:1500,bg:'home',safe:1,spawn:200,plats:[],ropes:[],npcs:[],portals:[]};
MAPS.sky={w:1500,bg:'sky',safe:1,spawn:300,plats:[L(520,370,200),L(900,300,220)],ropes:[],npcs:[],portals:[{x:140,to:'town'}]};
const PRAYER_RETREATS={
  isle_f:{theme:'coast',ko:'바닷가 찻집',en:'Seaside tea room'},
  field2:{theme:'oasis',ko:'오아시스 천막',en:'Oasis tent'},
  uct_f:{theme:'ridge',ko:'산장 카페',en:'Mountain café'}
};
for(const [field,retreat] of Object.entries(PRAYER_RETREATS)){
  const entrance=MAPS[field].portals.find(portal=>portal.to==='sky');
  if(!entrance)continue;
  const id='sky_'+field;
  MAPS[id]={...MAPS.sky,retreat,plats:[],portals:[{x:140,to:field}]};
  entrance.to=id;
}
const SKY_CLIMB_START='sc1';
const SKY_FLOOR_THEMES=[
  {top:'#bfe1f6',bottom:'#fff3e0',rim:'#f8fcff',edge:'#9cbcd4',base:'#d6e8f6'},
  {top:'#c2e2cc',bottom:'#fff3db',rim:'#c5dca1',edge:'#85a270',base:'#d5b79a'},
  {top:'#addbdc',bottom:'#f0f8ec',rim:'#b8e3de',edge:'#6ba5a5',base:'#c0d5d4'},
  {top:'#eab9a7',bottom:'#fff3ce',rim:'#ffe1ab',edge:'#c58c76',base:'#e0a994'},
  {top:'#696eaa',bottom:'#d8cbea',rim:'#e0d6f3',edge:'#9585b6',base:'#a8a2ca'}
];
// Each ladder connects the platform immediately before its destination, or the ground.
const SKY_STEP_LAYOUTS=[
  {steps:[[112,413,98],[275,327,90],[439,278,86],[603,225,92],[772,171,126]],ladders:[]},
  {steps:[[112,407,104],[160,250,104],[321,317,91],[490,253,91],[659,187,124]],ladders:[[1,195]]},
  {steps:[[112,312,105],[287,252,91],[458,320,94],[625,271,112],[646,116,126]],ladders:[[0,161],[4,684]]},
  {steps:[[112,414,94],[252,313,91],[418,332,90],[573,271,97],[723,213,89],[869,158,122]],ladders:[]},
  {steps:[[112,269,112],[291,302,94],[463,330,94],[625,263,91],[781,190,124]],ladders:[[0,157]]}
];
function skyCourseScale(floor){
  return 1+4*(Math.min(40,floor)-1)/39;
}
let skyClimbOrigin='sky',skyClimbStarted=false,skyGroundJump=false,skyRunFruitFloor=0;
function skyClimbMap(floor){
  const id='sc'+floor;
  if(MAPS[id])return id;
  const stage=floor-1,layout=SKY_STEP_LAYOUTS[stage%SKY_STEP_LAYOUTS.length];
  const theme=(stage+Math.floor(stage/SKY_STEP_LAYOUTS.length))%SKY_FLOOR_THEMES.length;
  const scale=skyCourseScale(floor);
  const ladderByStep=new Map(layout.ladders);
  const [endX,,endW]=layout.steps[layout.steps.length-1];
  const spawn=125,portalInset=26;
  const extraLength=Math.round((endX+endW-portalInset-spawn)*(scale-1));
  const firstExtension=layout.steps[0][1]>350?2:1;
  const jumpLegs=layout.steps.length-firstExtension-layout.ladders.filter(([i])=>i>=firstExtension).length;
  const extraSteps=Math.round(extraLength/155);
  const plats=[],ropes=[];
  let shift=0,leg=0,added=0;
  for(const [i,[x,y,w]] of layout.steps.entries()){
    const from=layout.steps[i-1],ladderX=ladderByStep.get(i);
    if(i>=firstExtension&&ladderX===undefined){
      leg++;
      const count=Math.round(leg*extraSteps/jumpLegs)-added;
      if(!extraSteps){
        shift=Math.round(extraLength*leg/jumpLegs);
      }else if(count){
        const advance=Math.round(extraLength*(added+count)/extraSteps)-shift;
        const distance=x+advance-from[0],width=Math.round((from[2]+w)/2);
        const originalGap=distance/(count+1)-width;
        const gapScale=1+Math.min(20,Math.max(0,floor-40))/20;
        // Remove intermediate platforms as the target gap grows, keeping both endpoints fixed.
        const intervals=originalGap>0?Math.min(count+1,Math.ceil(distance/(width+originalGap*gapScale))):count+1;
        for(let j=1;j<intervals;j++){
          const fraction=j/intervals;
          plats.push(L(Math.round(from[0]+shift+distance*fraction),
            Math.round(from[1]+(y-from[1])*fraction),width));
        }
        shift+=advance;
        added+=count;
      }
    }
    plats.push(L(x+shift,y,w));
    if(ladderX!==undefined)ropes.push({x:ladderX+shift,top:y,bot:from?.[1]??GROUND});
  }
  const finish=plats[plats.length-1];
  MAPS[id]={w:1100+extraLength,bg:'sky',safe:1,climb:floor,theme,spawn,n:0,mobs:[],npcs:[],plats,ropes,
    fruit:{x:finish.x+22,y:finish.y-27,type:stage%9},
    portals:[{x:46,to:skyClimbOrigin},{x:finish.x+finish.w-portalInset,y:finish.y,nextClimb:true,to:id}]};
  return id;
}
skyClimbMap(1);
for(const id of ['sky',...Object.keys(PRAYER_RETREATS).map(field=>'sky_'+field)]){
  const retreat=MAPS[id];
  if(retreat)retreat.portals.push({x:Math.min(1170,retreat.w-135),to:SKY_CLIMB_START});
}
const isPrayerRetreat=id=>MAPS[id]?.bg==='sky';
// Regional field connections, ground-level and reciprocal.

const diffStars=l=>{const n=l<=1?1:l<=3?2:l<=5?3:l<=7?4:5;return '★'.repeat(n)+'☆'.repeat(5-n)};
const atPortal=p=>near(p.x,34)&&Math.abs((p.y||GROUND)-(P.y+P.h))<14;
for(const m of Object.values(MAPS)){for(const r of m.ropes)r.bot=r.bot||GROUND;m.mobs=m.mobs||[];m.n=m.n||0}
const WORLD=[{id:'af',x:520,y:270,cs:[{id:'za',camps:[{id:'uct',map:'uct'},{id:'su',map:'su'},{id:'ufs',map:'ufs'},{id:'up',map:'up'},{id:'wits',map:'wits'}]},{id:'ke',camps:[]}]},
 {id:'as',x:720,y:160,cs:[{id:'kr',camps:[{id:'icn',map:'icn'},{id:'sel',map:'sel'},{id:'dgu',map:'dgu'},{id:'bsn',map:'bsn'}]},{id:'jp',camps:[]}]},
 {id:'eu',x:500,y:120,cs:[]},{id:'na',x:200,y:130,cs:[]},{id:'sa',x:290,y:300,cs:[]},{id:'oc',x:820,y:320,cs:[]}];
const mapName=id=>MAPS[id]?.climb?dL(`하늘정원 ${MAPS[id].climb}층`,`Sky Garden · Floor ${MAPS[id].climb}`):MAPS[id]?.dungeon?dL('광야 파티 던전','Wilderness party dungeon'):MAPS[id]?.retreat?dL(MAPS[id].retreat.ko,MAPS[id].retreat.en):/^home_/.test(id)?(MAPS[id]&&MAPS[id].home?dL(`🏠 ${MAPS[id].home.n}의 집`,`🏠 ${MAPS[id].home.n}’s home`):dL('🏠 집','🏠 Home')):C().maps[id]||id,npcN=id=>id.startsWith('salon_')?shopText('헤어 그레이스','Grace · Stylist'):id.startsWith('tailor_')?shopText('의상 리디아','Lydia · Tailor'):C().npc[id]||id;
const worldListLabel=(countryId,campId,w)=>{
  if(countryId==='za') return w[campId]||mapName(campId);
  if(countryId==='kr') return (w[campId]||mapName(campId)).split(' · ')[0];
  return w[campId]||mapName(campId);
};
const activeCountries=continent=>continent.cs.filter(country=>country.camps.some(c=>c.map&&MAPS[c.map]));
const countryLabel=(country,w)=>`${String.fromCodePoint(...country.id.toUpperCase().split('').map(c=>127397+c.charCodeAt(0)))} ${w[country.id]||country.id}`;
const activeWorldOptions=country=>country.camps.filter(c=>c.map&&MAPS[c.map]).map(c=>({t:worldListLabel(country.id,c.id,C().world)+revivalTag(c.map)+(P.conv.some(x=>x.sent===c.map)?' ✈️':''),ok:1,map:c.map}));
const npcName=k=>{const n=k.split(':')[1];return npcN(n)};

// ================= 상태 =================
const cv=$('c'),g=cv.getContext('2d');
let look=[1,0,1,0,0,0,0,0],name='';
const ADMIN_CODE='ccc-admin';
let adminBuild=location.pathname.endsWith('/admin.html')||(()=>{try{return sessionStorage.getItem('ssm-admin')==='1'}catch(e){return false}})(); let admin=false;
const adminText=(ko,en)=>lang==='ko'?ko:en;
const P={x:120,y:GROUND-48,vx:0,vy:0,w:30,h:48,face:1,onG:false,rope:null,hp:100,mhp:100,mp:50,mmp:50,lv:1,exp:0,next:60,atkT:0,atkCD:0,spin:0,inv:0,prayCD:0,
 stars:0,rank:0,fruits:[],skyClimbBest:0,skyClimbFruitFloor:0,partyRewards:[],arrowSet:[],arrowAmmo:0,armor:[],conv:[],decl:{},nltc:0,mdt:0,pledge:false,map:'isle',cos:[],wear:[],my:0,evk:[]};
let mobs=[],fx=[],drops=[];
let camX=0,tk=0,msg='',msgT=0,mode='make',chatMsg='',chatT=0,bossT=0;
let myPeer=null,wasHost=true,hitSeq=0,hitQ=[],lastMbRaw=null,lastMbSent=0,chatId=0;
const myHits=new Set(),credited=new Set(),lastSeq={},keys={};
const say=(k,...a)=>{msg=t(k,...a);msgT=200};
function stat(k){return P.armor.reduce((s,id)=>s+((ARMOR.find(a=>a.id===id)||{})[k]||0),0)}
const SKEY='ssm-save-v5';
function save(){if(adminBuild)return;const o={look,name,P:{lv:P.lv,exp:P.exp,next:P.next,mhp:P.mhp,mmp:P.mmp,stars:P.stars,rank:P.rank,fruits:P.fruits,arrowSet:P.arrowSet,arrowAmmo:P.arrowAmmo,armor:P.armor,conv:P.conv,decl:P.decl,nltc:P.nltc,mdt:P.mdt,pledge:P.pledge,skyClimbBest:P.skyClimbBest||0,skyClimbFruitFloor:P.skyClimbFruitFloor||0,partyRewards:P.partyRewards||[],map:MAPS[P.map]?.climb?(skyClimbOrigin==='sky'?MAPS.sky.portals[0].to:MAPS[skyClimbOrigin].portals[0].to):P.map.startsWith('pd-')?'field2':/^home_/.test(P.map)?(P.rank>=2?'sunjang':'town'):P.map,cos:P.cos,wear:P.wear,my:P.my,evk:P.evk,sky:P.sky,lf:P.lf|0,nf:P.nf|0,mdInvite:!!P.mdInvite,careClock:P.careClock||0,fourGenerations:!!P.fourGenerations,mdWho:Array.isArray(P.mdWho)?P.mdWho.slice(0,3):[],tix:P.tix|0,verses:P.verses&&typeof P.verses==='object'?P.verses:{},ap:P.ap&&typeof P.ap==='object'?{...(P.ap.t?{t:P.ap.t}:{}),k:P.ap.k|0,c:P.ap.c|0,done:P.ap.done?1:0}:null,g3:P.g3|0,bloom:P.bloom&&typeof P.bloom==='object'?P.bloom:{},refBy:P.refBy||'',refN:P.refN||'',refSent:P.refSent?1:0,refPaid:Array.isArray(P.refPaid)?P.refPaid.slice(0,REF_MAX):[],fish:P.fish|0,path:P.path&&typeof P.path==='object'?P.path:null,minAt:P.minAt||0,sheep:P.sheep|0,tents:P.tents|0,gday:P.gday&&typeof P.gday==='object'?P.gday:{},home:P.home&&typeof P.home==='object'?P.home:null,guest:P.guest||'',homeSeen:P.homeSeen?1:0,furn:P.furn&&typeof P.furn==='object'?P.furn:{},furnN:P.furnN&&typeof P.furnN==='object'?P.furnN:{},restDay:P.restDay||'',peaceT:P.peaceT||0,pens:Array.isArray(P.pens)?P.pens.slice(-30):[]}};
  if(window.NET&&NET.signedIn){NET.queueSave(o);if(!admin)NET.pushRank(rankRow());return}
  try{localStorage.setItem(SKEY,JSON.stringify(o))}catch(e){}}
function load(){if(adminBuild)return null;try{return JSON.parse(localStorage.getItem(SKEY)||'null')}catch(e){return null}}
const convOf=k=>P.conv.find(c=>c.k===k);
const fuDone=()=>P.conv.filter(c=>c.fu>=6).length;
const rankRow=()=>({n:String(name||'').slice(0,10),lv:P.lv|0,exp:Math.floor(P.exp)||0,r:P.rank|0,cv:P.conv.length,fu:fuDone(),st:Math.floor(P.stars)||0,sky:Number.isSafeInteger(P.skyClimbBest)?Math.max(0,P.skyClimbBest):0,l:look.slice(0,8)});
const nltcReq=i=>1+Math.floor(i/2);
const myReq=i=>1+Math.floor(i/2);
const FU_WAIT=45000,DECL_WAIT=60000,EV_NEED=3;
const NLTC_N=()=>C().nltc.length,SHARE_FROM=5,canShare=()=>admin||P.rank>=2||(P.rank>=1&&P.nltc>=Math.min(SHARE_FROM,NLTC_N()));
// 거절 확률: 처음 전할 때는 사람마다 다르고, 다시 찾아가도 거절할 수 있어요
const DECLINE={yes:.35,no:.55,no2:.85},DECLINE_AGAIN=.4,DECLINE_SFL=.35,DECLINE_SFL_AGAIN=.25;
function countShare(key){if(!P.evk.includes(key)){P.evk.push(key);if(lessonFriends().length)apCheck();else apTick('share');if(P.rank<2&&P.evk.length>=EV_NEED&&P.nltc>=NLTC_N()&&!P._pdSaid){P._pdSaid=1;say('practiceDoneMsg');return true}}return false}

// ================= 입력 =================
const SKY_SPRINT_FLOOR=15,SKY_DOUBLE_JUMP_FLOOR=20;
let sprintToggle=false,airJumpReady=false;
const skySkillUnlocked=floor=>P.skyClimbBest>=floor;
const canSprint=()=>skySkillUnlocked(SKY_SPRINT_FLOOR);
function skyRewards(){
  return [
    [9,dL('열매 9종 · 화살 100발','Nine fruits · 100 arrows'),P.skyClimbFruitFloor>=9],
    [SKY_SPRINT_FLOOR,dL('빠르게 달리기','Sprint'),skySkillUnlocked(SKY_SPRINT_FLOOR)],
    [SKY_DOUBLE_JUMP_FLOOR,dL('이중 점프','Double jump'),skySkillUnlocked(SKY_DOUBLE_JUMP_FLOOR)]
  ];
}

const km={ShiftLeft:'sprintLeft',ShiftRight:'sprintRight',ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Space:'jump',AltLeft:'jump',KeyZ:'atk',ControlLeft:'atk',KeyX:'skill',KeyC:'pray',KeyV:'arrow'};
addEventListener('keydown',e=>{
  if(document.activeElement&&document.activeElement.tagName==='INPUT')return;
  if(e.code==='KeyM'&&mode==='play'){flow(fullMap);e.preventDefault();return}
  if(admin&&e.code==='KeyN'&&mode==='play'){flow(adminMaps);e.preventDefault();return}
  if(e.code==='Enter'&&mode==='play'){openChat();e.preventDefault();return}
  if(e.code==='KeyI'&&mode==='play'){flow(inventory);e.preventDefault();return}
  if(e.code==='KeyR'&&mode==='play'){flow(ranking);e.preventDefault();return}
  if(e.code==='KeyS'&&mode==='play'){flow(settings);e.preventDefault();return}
  if(e.code==='KeyP'&&mode==='play'){takePhoto();e.preventDefault();return}
  const k=km[e.code];if(k&&mode==='play'){if(!keys[k])keys[k+'P']=true;keys[k]=true;e.preventDefault()}
});
addEventListener('keyup',e=>{const k=km[e.code];if(k)keys[k]=false});
document.querySelectorAll('.pad button[data-k]').forEach(b=>{const k=b.dataset.k;
  b.addEventListener('pointerdown',e=>{if(mode!=='play')return;keys[k+'P']=true;keys[k]=true;e.preventDefault()});
  ['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>keys[k]=false))});
$('padChat').addEventListener('click',()=>{if(mode==='play')openChat()});
$('padInv').addEventListener('click',()=>{if(mode==='play')flow(inventory)});
$('padRank').addEventListener('click',()=>{if(mode==='play')flow(ranking)});
$('padSet').addEventListener('click',()=>{if(mode==='play')flow(settings)});
function clearKeys(){for(const k in keys)keys[k]=false;airJumpReady=false}
addEventListener('blur',clearKeys);
// ================= 모바일 터치 조작 =================
const IS_MOBILE=matchMedia('(pointer:coarse)').matches;
const UI=IS_MOBILE?1.25:1;
const JOY_DEFAULT=40,JOY_MAX=60;
let joySensitivity=JOY_DEFAULT;
try{
  const stored=localStorage.getItem('ssm-joy-sensitivity');
  if(stored!==null&&/^\d+$/.test(stored))joySensitivity=Math.min(JOY_MAX,Number(stored));
}catch(e){}
if(IS_MOBILE){document.body.classList.add('mobile');try{if(localStorage.getItem('ssm-swap')==='1')document.body.classList.add('swap')}catch(e){}}
{
  const joy=$('joy'),knob=$('knob'),sprint=$('tSprint');let jid=null;
  sprint.addEventListener('click',()=>{
    if(mode!=='play'||!canSprint())return;
    sprintToggle=!sprintToggle;
    sprint.setAttribute('aria-pressed',String(sprintToggle));
  });
  const reset=()=>{jid=null;knob.style.transform='';keys.left=keys.right=keys.up=keys.down=false};
  const mv=e=>{const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const d=Math.hypot(dx,dy),M=r.width*.38;if(d>M){dx*=M/d;dy*=M/d}
    knob.style.transform=`translate(${dx}px,${dy}px)`;if(mode!=='play')return;const nx=dx/M,ny=dy/M;
    const adjust=joySensitivity<=50?(50-joySensitivity)*.006:(50-joySensitivity)*.004;
    const horizontal=.35+adjust,vertical=.60+adjust;
    keys.left=nx<-horizontal;keys.right=nx>horizontal;
    if(keys.left)P.face=-1;if(keys.right)P.face=1;
    const up=ny<-vertical;
    if(up&&!keys.up)keys.upP=true;
    keys.up=up;keys.down=ny>vertical;
  };
  const portrait=matchMedia('(orientation:portrait)');
  joy.addEventListener('pointerdown',e=>{if(jid!==null||mode!=='play'||(IS_MOBILE&&portrait.matches))return;jid=e.pointerId;try{joy.setPointerCapture(jid)}catch(_){}mv(e);e.preventDefault()});
  joy.addEventListener('pointermove',e=>{if(e.pointerId===jid)mv(e)});
  ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>joy.addEventListener(ev,e=>{if(e.pointerId===jid)reset()}));
  const actions=document.querySelectorAll('.tb[data-k]'),held=new Map();
  for(const b of actions){
    const k=b.dataset.k;
    b.addEventListener('pointerdown',e=>{
      if(mode!=='play'||(IS_MOBILE&&portrait.matches)||held.has(b))return;
      held.set(b,e.pointerId);keys[k+'P']=true;keys[k]=true;b.classList.add('down');
      try{b.setPointerCapture(e.pointerId)}catch(_){}
      e.preventDefault();
    });
    for(const event of ['pointerup','pointerleave','pointercancel','lostpointercapture']){
      b.addEventListener(event,e=>{
        if(held.get(b)!==e.pointerId)return;
        held.delete(b);keys[k]=false;b.classList.remove('down');
      });
    }
  }
  if(IS_MOBILE){
    const resetTouch=()=>{
      reset();clearKeys();
      for(const b of held.keys())b.classList.remove('down');
      held.clear();
    };
    portrait.addEventListener('change',resetTouch);
    addEventListener('orientationchange',resetTouch);
    addEventListener('blur',resetTouch);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)resetTouch()});
  }
  $('tBag').addEventListener('click',()=>{if(mode==='play')flow(inventory)});
  $('tRank').addEventListener('click',()=>{if(mode==='play')flow(ranking)});
  $('tSet').addEventListener('click',()=>{if(mode==='play')flow(settings)});
  $('tChat').addEventListener('click',()=>{if(mode==='play')openChat()});
  $('tShot').addEventListener('click',()=>{if(mode==='play')takePhoto()});
  $('tSwap').addEventListener('click',()=>{const on=document.body.classList.toggle('swap');try{localStorage.setItem('ssm-swap',on?'1':'0')}catch(e){}});
  let fsTried=false;$('c').parentElement.addEventListener('pointerdown',()=>{if(!IS_MOBILE||fsTried)return;fsTried=true;try{const el=document.documentElement;(el.requestFullscreen?el.requestFullscreen():Promise.reject()).then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})).catch(()=>{})}catch(e){}},{capture:true});
}

// ================= 캐릭터 그리기 =================
function shade(h,a){const n=parseInt(h.slice(1),16);const f=v=>Math.max(0,Math.min(255,v+a));return `rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`}
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
const COS=['band','vest','scarf','cape','badge','pack'];
const OLW=1.45;
// 성경 인물 전용 모습 — 기존 헤어·의상 대신 그 인물다운 머리·수염·옷·소품
const BIB={jesus:{robe:'#f1ebde',hair:'#5a3a24',hs:5,beard:'#5a3a24',hem:2},
  peter:{robe:'#8f7150',hair:'#5b4636',hs:12,beard:'#4b3b33',hem:8,belt:'#d8c08a'},
  david:{robe:'#c9a46c',hair:'#b4532e',hs:10,hem:9,belt:'#7a5230'},
  paul:{robe:'#66507c',hair:'#c4bdb4',hs:99,beard:'#c4bdb4',hem:2,stole:'#efe3c4'}};
function drawChar(c,cx,by,lk,f,walk,o={}){
  const bib=BIB[o.bib]||null;
  const sk=SKIN[lk[0]]||SKIN[1],hc=bib?bib.hair:(HAIRC[lk[2]]||HAIRC[0]),oc=bib?bib.robe:(OUT[lk[3]]||OUT[0]),hs=bib?bib.hs:clampIdx(lk[1],HAIR_COUNT),ot=lk[4]|0,ec=clampIdx(lk[5],EYES.length),Wr=o.wear||[],bt=clampIdx(lk[6],2),bc=BOTTOM_COL[clampIdx(lk[7],BOTTOM_COL.length)];
  const OL='#594238',hy=by-37,R=17,lw=walk*2,hcD=shade(hc,-35);
  const climb=o.climb,step=climb?Math.sin(by*Math.PI/11):0;
  const footY=side=>by+(climb?-3+side*step*3:0);
  c.save();c.lineJoin='round';c.lineCap='round';c.lineWidth=OLW;c.strokeStyle=OL;
  const fs=col=>{if(/^#[0-9a-f]{6}$/i.test(col)){const gr=c.createLinearGradient(cx-18,hy-20,cx+18,by);gr.addColorStop(0,shade(col,24));gr.addColorStop(.55,col);gr.addColorStop(1,shade(col,-21));c.fillStyle=gr}else c.fillStyle=col;c.fill();c.stroke()};
  const bracelet=(bx,byy)=>{
    c.lineWidth=.8;c.beginPath();c.roundRect(bx-3.3,byy-.9,6.6,1.8,.9);c.fillStyle='#f3e4c4';c.fill();c.stroke();
    [['#8fb08c',-1.8],['#e48f86',0],['#e7b44f',1.8]].forEach(([bc,dx])=>{c.beginPath();c.arc(bx+dx,byy+.2,.95,0,7);c.fillStyle=bc;c.fill()})
    c.lineWidth=OLW;
  };
  // 망토 · 배낭 (뒤)
  if(!climb&&Wr.includes('cape')){const sw=Math.sin(tk*.09)*1.6+lw*.6,b=-f,cc='#8a6aa0';
    const bx=cx+b*(19+sw),fx2=cx-b*7;
    c.beginPath();c.moveTo(cx-b*6,by-24);c.quadraticCurveTo(cx+b*9,by-25,cx+b*10,by-20);c.quadraticCurveTo(cx+b*15,by-12,bx,by-2.5);
    c.quadraticCurveTo(cx+b*(11+sw*.5),by+.2,cx+b*4,by-2.4);c.quadraticCurveTo(cx,by-1.2,fx2,by-3.5);c.lineTo(cx-b*6,by-24);c.closePath();
    const gc=c.createLinearGradient(cx,by-25,cx+b*14,by-2);gc.addColorStop(0,shade(cc,14));gc.addColorStop(1,shade(cc,-22));c.fillStyle=gc;c.fill();
    c.save();c.clip();c.strokeStyle='#f3e6c8';c.lineWidth=2.4;c.beginPath();c.moveTo(cx+b*10,by-20);c.quadraticCurveTo(cx+b*15,by-12,bx,by-2.5);c.stroke();
    c.strokeStyle='rgba(255,255,255,.16)';c.lineWidth=1;for(const k of[2,6]){c.beginPath();c.moveTo(cx+b*k,by-22);c.quadraticCurveTo(cx+b*(k+2),by-12,cx+b*(k+1+sw*.4),by-3);c.stroke()}
    c.strokeStyle='#e7c46a';c.lineWidth=.9;c.beginPath();c.moveTo(fx2,by-5.2);c.quadraticCurveTo(cx,by-3,cx+b*4,by-4.9);c.quadraticCurveTo(cx+b*(11+sw*.5),by-1.6,bx-b*1.5,by-4.2);c.stroke();c.restore();
    c.strokeStyle=OL;c.lineWidth=OLW;c.beginPath();c.moveTo(cx+b*10,by-20);c.quadraticCurveTo(cx+b*15,by-12,bx,by-2.5);c.quadraticCurveTo(cx+b*(11+sw*.5),by+.2,cx+b*4,by-2.4);c.quadraticCurveTo(cx,by-1.2,fx2,by-3.5);c.stroke()}
  if(!climb&&Wr.includes('pack')){c.beginPath();c.roundRect(cx-f*13-6,by-26,12,15,4);fs('#8a5631');c.beginPath();c.roundRect(cx-f*13-6,by-20,12,4,1);fs('#a8703f')}
  if(ot===1){c.beginPath();c.ellipse(cx-f*2,by-24,11,5.5,0,0,7);fs(shade(oc,-25))}
  if(hs===1){c.beginPath();c.roundRect(cx-R-3,hy-R+2,2*R+6,R+15,9);fs(hc)}
  if(hs===2){c.beginPath();c.ellipse(cx-f*(R+4),hy+4,6,13,f*.5,0,7);fs(hc);c.beginPath();c.arc(cx-f*(R+1),hy-6,3,0,7);fs('#ff6a8a')}
  if(hs===3){c.beginPath();for(let i=0;i<9;i++){const a=Math.PI*(.82+i*.17),x=cx+Math.cos(a)*(R+2),y=hy+Math.sin(a)*(R+2);c.moveTo(x+6.5,y);c.arc(x,y,6.5,0,7)}fs(hc)}
  // New silhouettes behind the face
  if(o.bib!=='jesus'&&(hs===4||hs===5)){for(const sd of [-1,1]){c.beginPath();c.moveTo(cx+sd*8,hy-13);c.bezierCurveTo(cx+sd*23,hy-10,cx+sd*13,hy+14,cx+sd*20,hy+28);c.quadraticCurveTo(cx+sd*9,hy+32,cx+sd*5,hy+20);c.lineTo(cx+sd*5,hy-11);c.closePath();fs(hc)}}
  if(hs===6){c.beginPath();c.ellipse(cx-f*7,hy-19,8,7,0,0,7);fs(hc);c.beginPath();c.ellipse(cx-f*7,hy-14,6,2,0,0,7);fs('#d8a9b5')}
  if(hs===7){for(const sd of [-1,1]){c.beginPath();c.ellipse(cx+sd*21,hy+5,7,13,sd*-.35,0,7);fs(hc);c.beginPath();c.arc(cx+sd*17,hy-4,3,0,7);fs('#d8a9b5')}}
  if(hs===11){for(const sd of [-1,1]){for(let i=0;i<4;i++){c.beginPath();c.ellipse(cx+sd*(17+i*.5),hy+6+i*6,4.5,5,sd*.35,0,7);fs(hc)}c.beginPath();c.ellipse(cx+sd*19,hy+27,4,2,0,0,7);fs('#d8a9b5')}}
  // Additional locs and long braids: back strands behind the body.
  if(hs===18||hs===19){for(const sd of [-1,1])for(let i=0;i<3;i++){
    const x=cx+sd*(11+i*2.5), top=hy-9+i*2, len=hs===18?18+i*2:28+i*2;
    c.beginPath();c.moveTo(x,top);c.quadraticCurveTo(x+sd*3,top+len*.5,x+sd*2,top+len);c.strokeStyle=OL;c.lineWidth=hs===18?5.8:4.8;c.stroke();c.strokeStyle=hc;c.lineWidth=hs===18?4:3;c.stroke();
    if(hs===19){c.strokeStyle=hcD;c.lineWidth=.8;for(let j=5;j<len;j+=4){c.beginPath();c.moveTo(x+sd*1.2-1.2,top+j);c.lineTo(x+sd*1.2+1.2,top+j+1.5);c.stroke()}}
  }c.strokeStyle=OL;c.lineWidth=OLW;}
  // 다리 · 신발
  c.beginPath();c.roundRect(cx-7,footY(-1)-12+Math.max(0,lw),5,10,2);fs(bt?sk:bc);c.beginPath();c.roundRect(cx+2,footY(1)-12+Math.max(0,-lw),5,10,2);fs(bt?sk:bc);
  if(bt){c.beginPath();c.moveTo(cx-8,by-15);c.lineTo(cx+8,by-15);c.lineTo(cx+13,by-5);c.quadraticCurveTo(cx,by-2,cx-13,by-5);c.closePath();fs(bc);c.strokeStyle=shade(bc,-22);c.lineWidth=.7;c.beginPath();c.moveTo(cx-4,by-12);c.lineTo(cx-6,by-5);c.moveTo(cx+4,by-12);c.lineTo(cx+6,by-5);c.stroke();c.strokeStyle=OL;c.lineWidth=OLW;}
  for(const sx of[-4.5,4.5]){const sole=footY(Math.sign(sx));c.beginPath();c.ellipse(cx+sx+f*1.2,sole-1.8,4.8,3,0,0,7);fs('#5a3420');c.fillStyle='#2b1d14';c.fillRect(cx+sx+f*1.2-4,sole,8,1.3);c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.arc(cx+sx+f*1.2+f*1.6,sole-3,1,0,7);c.fill()}
  // 뒷팔 (장갑)
  if(!climb){c.beginPath();c.ellipse(cx-f*10,by-16,3.4,5.2,f*.3,0,7);fs(oc);c.beginPath();c.arc(cx-f*11,by-11,3,0,7);fs(sk);}
  // 몸통
  c.beginPath();c.roundRect(cx-9.5,by-23,19,14,6);fs(oc);
  c.save();c.beginPath();c.roundRect(cx-9.5,by-23,19,14,6);c.clip();const sh=c.createLinearGradient(cx-10,by-23,cx+10,by-9);sh.addColorStop(0,'rgba(255,255,255,.08)');sh.addColorStop(1,'rgba(65,40,30,.13)');c.fillStyle=sh;c.fillRect(cx-10,by-23,20,14);c.restore();
  c.fillStyle=shade(oc,-35);if(climb){
    if(ot===1){c.beginPath();c.roundRect(cx-8,by-24,16,6,3);fs(shade(oc,-12))}
  }else if(ot===1){c.fillRect(cx-5,by-16,10,3);c.strokeStyle=shade(oc,45);c.lineWidth=.85;c.beginPath();c.moveTo(cx-2,by-22);c.lineTo(cx-2.5,by-18);c.moveTo(cx+2,by-22);c.lineTo(cx+2.5,by-18);c.stroke();c.strokeStyle=OL;c.lineWidth=OLW}
  else{c.beginPath();c.moveTo(cx-3.5,by-23);c.lineTo(cx,by-19);c.lineTo(cx+3.5,by-23);c.fill()}
  if(Wr.includes('vest')){const vc='#9dbb92',vd=shade(vc,-28);c.save();c.beginPath();c.roundRect(cx-9.5,by-23,19,14,6);c.clip();
    for(const sd of[-1,1]){c.beginPath();c.moveTo(cx+sd*3.2,by-23.5);c.lineTo(cx+sd*10,by-23.5);c.lineTo(cx+sd*10,by-8.5);c.lineTo(cx+sd*.6,by-8.5);c.lineTo(cx+sd*.6,by-15.5);c.closePath();
      const gv=c.createLinearGradient(cx,by-23,cx,by-9);gv.addColorStop(0,shade(vc,18));gv.addColorStop(1,vc);c.fillStyle=gv;c.fill();
      c.strokeStyle='rgba(255,255,255,.28)';c.lineWidth=.7;for(let k=0;k<3;k++){const xx=cx+sd*(3.5+k*2.2);c.beginPath();c.moveTo(xx,by-21+k*.6);c.lineTo(xx,by-11);c.stroke()}}
    c.fillStyle='#f1e4c6';c.fillRect(cx-10,by-11.2,20,2.2);c.strokeStyle='rgba(120,100,70,.35)';c.lineWidth=.6;for(let k=-9;k<10;k+=1.6){c.beginPath();c.moveTo(cx+k,by-11.2);c.lineTo(cx+k,by-9);c.stroke()}
    c.strokeStyle=vd;c.lineWidth=1;c.beginPath();c.moveTo(cx-3.2,by-23.5);c.lineTo(cx-.6,by-15.5);c.lineTo(cx-.6,by-9);c.moveTo(cx+3.2,by-23.5);c.lineTo(cx+.6,by-15.5);c.lineTo(cx+.6,by-9);c.stroke();
    c.fillStyle='#f6ecd6';for(const yy of[by-14,by-11.8]){c.beginPath();c.arc(cx-2.1,yy+.4,.85,0,7);c.fill()}c.restore();
    c.strokeStyle=OL;c.lineWidth=OLW;c.beginPath();c.roundRect(cx-9.5,by-23,19,14,6);c.stroke()}
  if(!climb&&Wr.includes('cape')&&!Wr.includes('scarf')){c.lineWidth=1;for(const sd of[-1,1]){c.beginPath();c.moveTo(cx+sd*7.5,by-22.5);c.quadraticCurveTo(cx+sd*3.5,by-21.2,cx+sd*1.6,by-21.6);c.strokeStyle=shade('#8a6aa0',-10);c.lineWidth=1.6;c.stroke()}
    c.lineWidth=.9;c.strokeStyle=OL;c.beginPath();c.arc(cx,by-21.6,1.9,0,7);c.fillStyle='#e7c46a';c.fill();c.stroke();c.lineWidth=OLW}
  if(!climb&&Wr.includes('badge')){c.fillStyle='#ffd23f';c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?1.6:3.6;c.lineTo(cx+5+Math.cos(a)*q,by-19+Math.sin(a)*q)}c.closePath();c.fill();c.lineWidth=1;c.stroke();c.lineWidth=OLW}
  if(bib){ // 긴 옷자락
    const hm=by-bib.hem;c.beginPath();c.moveTo(cx-9.5,by-17);c.lineTo(cx+9.5,by-17);c.lineTo(cx+12.5,hm-1.5);c.quadraticCurveTo(cx,hm+1.5,cx-12.5,hm-1.5);c.closePath();fs(oc);
    c.strokeStyle=shade(oc,-22);c.lineWidth=.8;c.beginPath();c.moveTo(cx-3,by-15);c.lineTo(cx-4.5,hm-1);c.moveTo(cx+3.5,by-15);c.lineTo(cx+5,hm-1);c.stroke();c.strokeStyle=OL;c.lineWidth=OLW;
    if(bib.belt){c.beginPath();c.roundRect(cx-10.5,by-14.5,21,3,1.5);fs(bib.belt)}
    if(bib.stole){for(const sd of[-1,1]){c.beginPath();c.moveTo(cx+sd*2.5,by-23);c.lineTo(cx+sd*6,by-23);c.lineTo(cx+sd*5.5,hm-1);c.lineTo(cx+sd*2,hm-.5);c.closePath();fs(bib.stole)}}
    if(o.bib==='peter'){ // 어깨에 멘 그물
      c.save();c.beginPath();c.moveTo(cx-f*9,by-24);c.quadraticCurveTo(cx-f*20,by-20,cx-f*17,by-8);c.quadraticCurveTo(cx-f*10,by-6,cx-f*8,by-13);c.closePath();c.fillStyle='rgba(214,196,150,.92)';c.fill();c.stroke();c.clip();
      c.strokeStyle='#9c8558';c.lineWidth=.7;for(let k=-30;k<30;k+=3.2){c.beginPath();c.moveTo(cx+k,by-26);c.lineTo(cx+k+16,by-4);c.moveTo(cx+k+16,by-26);c.lineTo(cx+k,by-4);c.stroke()}c.restore();
      c.fillStyle='#f0e2b8';for(const[dx,dy]of[[16,-9],[12,-7]]){c.beginPath();c.arc(cx-f*dx,by+dy,1.3,0,7);c.fill()}c.strokeStyle=OL;c.lineWidth=OLW}
  }
  if(climb){
    if(Wr.includes('cape')){
      c.beginPath();c.moveTo(cx-8,by-24);c.quadraticCurveTo(cx-10,by-17,cx-13,by-6);
      c.quadraticCurveTo(cx,by-2,cx+13,by-6);c.quadraticCurveTo(cx+10,by-17,cx+8,by-24);
      c.closePath();fs('#8a6aa0');
    }
    if(Wr.includes('pack')){
      c.beginPath();c.roundRect(cx-7,by-23,14,15,4);fs('#8a5631');
      c.beginPath();c.roundRect(cx-5,by-15,10,4,2);fs('#a8703f');
    }
    for(const side of [-1,1]){
      const handX=cx+side*12,handY=by-29+side*step*5;
      c.beginPath();c.moveTo(cx+side*7,by-19);
      c.quadraticCurveTo(cx+side*16,by-18,handX+side*3,handY);
      c.lineTo(handX-side*2,handY);c.quadraticCurveTo(cx+side*12,by-24,cx+side*7,by-23);
      c.closePath();fs(oc);
      c.beginPath();c.arc(handX,handY,3,0,7);fs(sk);
      if(Wr.includes('band'))bracelet(handX,handY+2);
    }
    for(const side of [-1,1]){
      c.beginPath();c.ellipse(cx+side*15,hy+4,3.1,4.4,0,0,7);fs(sk);
    }
    const long=[1,4,5].includes(hs),curly=[3,10,16,17].includes(hs);
    const rx=hs===17?21:17.5,ry=hs===17?20:16;
    c.beginPath();
    if(curly){
      for(let i=0;i<16;i++){
        const a=i*Math.PI/8,b=a+Math.PI/8,mid=(a+b)/2;
        if(i===0)c.moveTo(cx+rx,hy-2);
        c.quadraticCurveTo(cx+(rx+2.5)*Math.cos(mid),hy-2+(ry+2.5)*Math.sin(mid),
          cx+rx*Math.cos(b),hy-2+ry*Math.sin(b));
      }
    }else{
      c.moveTo(cx-17,hy+4);
      c.bezierCurveTo(cx-21,hy-25,cx+21,hy-25,cx+17,hy+4);
      if(long){
        const hem=hy+(hs===1?16:27);
        c.bezierCurveTo(cx+16,hy+12,cx+20,hem,cx+13,hem);
        c.quadraticCurveTo(cx,hem+5,cx-13,hem);
        c.bezierCurveTo(cx-20,hem,cx-16,hy+12,cx-17,hy+4);
      }else c.bezierCurveTo(cx+12,hy+17,cx-12,hy+17,cx-17,hy+4);
    }
    c.closePath();fs(hc);
    if(hs===2||hs===6){
      const tailY=hs===6?hy-17:hy+8;
      c.beginPath();c.ellipse(cx,tailY,7,hs===6?6:13,-step*.12,0,7);fs(hc);
      c.beginPath();c.ellipse(cx,tailY+(hs===6?4:-7),3.6,1.8,0,0,7);fs('#d8a9b5');
    }
    c.strokeStyle='rgba(255,244,228,.28)';c.lineWidth=1.3;c.beginPath();
    c.moveTo(cx-10,hy-8);c.quadraticCurveTo(cx-2,hy-16,cx+7,hy-12);c.stroke();
    c.strokeStyle=OL;c.lineWidth=OLW;
  }else{
  // 머리
  c.beginPath();c.ellipse(cx,hy,R,R*.91,0,0,7);fs(sk);
  if(hs===99){ // 바울: 대머리 + 옆머리
    c.save();c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=2;c.beginPath();c.arc(cx-3,hy-6,9,Math.PI*1.15,Math.PI*1.45);c.stroke();c.restore();
    for(const sd of[-1,1]){c.beginPath();c.ellipse(cx+sd*(R-1.5),hy+1,4.2,7,sd*.15,0,7);fs(hc)}}
  // 앞머리 (결)
  const bb=hy-8,hx0=cx+f*1.5;let pts=[[R+.5,hy+1],[11,bb+1],[5,bb+3],[-1,bb],[-7,bb+3],[-12,bb+1],[-R-.5,hy+1]];
  if(hs===5)pts=[[18,hy+3],[12,hy-5],[6,hy-10],[0,hy-15],[-6,hy-10],[-12,hy-5],[-18,hy+3]];
  if(hs===8)pts=[[18,hy+1],[12,hy-8],[5,hy-10],[-2,hy-7],[-8,hy-3],[-13,hy-5],[-18,hy+1]];
  if(hs===9)pts=[[18,hy+1],[12,hy-9],[6,hy-12],[0,hy-8],[-6,hy-12],[-12,hy-9],[-18,hy+1]];
  if(hs===10)pts=[[18,hy-1],[12,hy-6],[6,hy-9],[0,hy-6],[-6,hy-9],[-12,hy-6],[-18,hy-1]];
  if(hs===10){c.beginPath();for(let i=0;i<9;i++){const a=Math.PI*(1+i/8),x=cx+Math.cos(a)*15,y=hy+Math.sin(a)*15;c.moveTo(x+6,y);c.arc(x,y,6,0,7)}fs(hc)}
  if(hs<12){
  if(o.bib==='jesus'){
    c.beginPath();
    c.moveTo(cx-19,hy+3);
    c.bezierCurveTo(cx-18,hy-13,cx-9,hy-21,cx,hy-18);
    c.bezierCurveTo(cx+9,hy-21,cx+18,hy-13,cx+19,hy+3);
    c.bezierCurveTo(cx+10,hy+1,cx+4,hy-7,cx,hy-12);
    c.bezierCurveTo(cx-4,hy-7,cx-10,hy+1,cx-19,hy+3);
    c.closePath();
    const hairGradient=c.createLinearGradient(cx-18,hy-20,cx+18,by);
    hairGradient.addColorStop(0,shade(hc,24));
    hairGradient.addColorStop(.55,hc);
    hairGradient.addColorStop(1,shade(hc,-21));
    c.fillStyle=hairGradient;c.fill();
    c.beginPath();c.moveTo(cx-19,hy+3);
    c.bezierCurveTo(cx-18,hy-13,cx-9,hy-21,cx,hy-18);
    c.bezierCurveTo(cx+9,hy-21,cx+18,hy-13,cx+19,hy+3);
    c.stroke();
  }else{
  c.beginPath();c.arc(cx,hy,R+1.5,Math.PI*1.02,Math.PI*1.98);c.lineTo(hx0+pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++){const [ax,ay]=pts[i-1],[px,py]=pts[i];c.quadraticCurveTo(hx0+(ax+px)/2,Math.max(ay,py)+2.2,hx0+px,py)}c.closePath();fs(hc);
  for(const sd of[-1,1]){c.beginPath();c.moveTo(cx+sd*(R-1),hy-4);c.quadraticCurveTo(cx+sd*(R+2),hy+3,cx+sd*(R-.5),hy+8);c.quadraticCurveTo(cx+sd*(R-3.5),hy+3,cx+sd*(R-3),hy-2);c.closePath();fs(hc)}
  if(hs===1){for(const sd of[-1,1]){c.beginPath();c.moveTo(cx+sd*(R-2),hy-6);c.quadraticCurveTo(cx+sd*(R+3),hy+4,cx+sd*(R+1),hy+13);c.quadraticCurveTo(cx+sd*(R-2),hy+14,cx+sd*(R-3.5),hy+9);c.quadraticCurveTo(cx+sd*(R-1),hy+2,cx+sd*(R-4),hy-4);c.closePath();fs(hc)}}
  if(o.bib==='jesus'){
    for(const side of [-1,1]){
      const x=dx=>cx+side*dx;
      c.beginPath();c.moveTo(x(9),hy-15);
      c.bezierCurveTo(x(17),hy-13,x(19),hy-3,x(19),hy+11);
      c.bezierCurveTo(x(19),hy+15,x(22),hy+17,x(21),hy+20);
      c.quadraticCurveTo(x(21),hy+24,x(17),hy+23);
      c.quadraticCurveTo(x(14),hy+26,x(11),hy+22);
      c.quadraticCurveTo(x(8),hy+23,x(8),hy+19);
      c.quadraticCurveTo(x(12),hy+13,x(11),hy+8);
      c.lineTo(x(8),hy-8);c.closePath();
      fs(hc);
    }
  }else if(hs===4||hs===5){for(const sd of [-1,1]){c.beginPath();c.moveTo(cx+sd*13,hy-9);c.bezierCurveTo(cx+sd*22,hy+2,cx+sd*13,hy+14,cx+sd*18,hy+23);c.quadraticCurveTo(cx+sd*10,hy+23,cx+sd*12,hy+10);c.lineTo(cx+sd*11,hy-4);c.closePath();fs(hc)}}
  if(hs===8){c.beginPath();c.moveTo(cx-17,hy-6);c.quadraticCurveTo(cx-12,hy-24,cx+11,hy-17);c.quadraticCurveTo(cx+5,hy-8,cx-14,hy-3);c.closePath();fs(hc)}
  if(hs===9){c.beginPath();c.moveTo(cx-18,hy-7);c.quadraticCurveTo(cx-19,hy-19,cx-7,hy-18);c.lineTo(cx-12,hy-24);c.lineTo(cx+1,hy-19);c.lineTo(cx+9,hy-24);c.lineTo(cx+10,hy-17);c.quadraticCurveTo(cx+19,hy-16,cx+18,hy-7);c.quadraticCurveTo(cx,hy-16,cx-18,hy-7);c.closePath();fs(hc)}
  if(hs===10){for(let i=0;i<5;i++){c.beginPath();c.arc(cx-12+i*6,hy-10+(i%2)*2,4.5,0,7);fs(hc)}}
  }
  }else{
    const cap=(edge,rad=18)=>{c.beginPath();c.arc(cx,hy,rad,Math.PI,2*Math.PI);for(const [x,y] of edge)c.lineTo(cx+x,hy+y);c.closePath();fs(hc)};
    const side=(sd)=>{c.beginPath();c.moveTo(cx+sd*16,hy-8);c.quadraticCurveTo(cx+sd*19,hy-1,cx+sd*15,hy+3);c.lineTo(cx+sd*13,hy-5);c.closePath();fs(hc)};
    if(hs===12){ // crew cut
      cap([[17,-4],[13,-9],[6,-12],[-6,-12],[-13,-9],[-17,-4]],17.8);
      for(const sd of [-1,1])side(sd);
    }else if(hs===13){ // swept undercut
      for(const sd of [-1,1]){c.beginPath();c.ellipse(cx+sd*14,hy-5,3.8,7,0,0,7);fs(shade(hc,28))}
      c.beginPath();c.moveTo(cx-17,hy-8);c.bezierCurveTo(cx-22,hy-22,cx+3,hy-25,cx+18,hy-17);c.quadraticCurveTo(cx+14,hy-8,cx+5,hy-9);c.quadraticCurveTo(cx-6,hy-13,cx-17,hy-8);c.closePath();fs(hc);
    }else if(hs===14){ // middle part
      cap([[18,0],[13,-4],[8,-9],[0,-15],[-8,-9],[-13,-4],[-18,0]],18.5);
      c.strokeStyle=hcD;c.lineWidth=1.1;c.beginPath();c.moveTo(cx,hy-17);c.lineTo(cx,hy-13);c.stroke();c.strokeStyle=OL;c.lineWidth=OLW;
    }else if(hs===15){ // textured quiff
      c.beginPath();c.moveTo(cx-18,hy-2);c.quadraticCurveTo(cx-20,hy-16,cx-9,hy-20);c.bezierCurveTo(cx-3,hy-29,cx+9,hy-27,cx+15,hy-21);c.quadraticCurveTo(cx+22,hy-17,cx+17,hy-4);c.quadraticCurveTo(cx+7,hy-15,cx-2,hy-10);c.lineTo(cx-13,hy-6);c.closePath();fs(hc);
    }else if(hs===16||hs===17){ // close coils / rounded afro
      const rx=hs===16?17.5:21, ry=hs===16?15:21, cy=hy-5;
      // Single scalloped contour, with soft filled texture instead of open C strokes.
      c.beginPath();c.moveTo(cx-rx,cy);
      for(let i=0;i<12;i++){const a=Math.PI+i*Math.PI/12,b=a+Math.PI/12,m=(a+b)/2;
        c.quadraticCurveTo(cx+Math.cos(m)*(rx+3),cy+Math.sin(m)*(ry+3),cx+Math.cos(b)*rx,cy+Math.sin(b)*ry);}
      c.quadraticCurveTo(cx+rx-2,hy-1,cx+rx-5,hy-5);c.quadraticCurveTo(cx,hy-10,cx-rx+5,hy-5);c.quadraticCurveTo(cx-rx+1,hy-1,cx-rx,cy);c.closePath();fs(hc);
      c.save();c.clip();
      for(let row=0;row<4;row++)for(let i=0;i<7;i++){const x=cx-15+i*5+(row%2)*2.5,y=cy-3-row*4;
        c.fillStyle=shade(hc, row%2?12:-12);c.beginPath();c.ellipse(x,y,1.6,1.25,-.3,0,Math.PI*2);c.fill();}
      c.restore();
      c.strokeStyle=OL;c.lineWidth=OLW;
    }else if(hs!==99){ // locs / long box braids with scalp parting
      cap([[17,-3],[12,-8],[5,-11],[0,-13],[-5,-11],[-12,-8],[-17,-3]],18);
      for(const sd of [-1,1])for(let i=0;i<3;i++){
        const x=cx+sd*(9+i*3),y=hy-15+i*2.6,len=hs===18?18+i*2:27+i*2;
        c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+sd*5,y+5,x+sd*5,y+len*.7,x+sd*4,y+len);c.strokeStyle=OL;c.lineWidth=hs===18?5.4:4.5;c.stroke();c.strokeStyle=hc;c.lineWidth=hs===18?3.8:2.9;c.stroke();
        if(hs===19){c.strokeStyle=hcD;c.lineWidth=.8;for(let j=6;j<len;j+=4){c.beginPath();c.moveTo(x+sd*3-1,y+j);c.lineTo(x+sd*3+1,y+j+1.5);c.stroke()}}
      }c.strokeStyle=OL;c.lineWidth=OLW;
    }
  }
  // silky hair highlights
  if(hs<16&&o.bib!=='jesus'){c.save();c.strokeStyle='rgba(255,244,228,.28)';c.lineWidth=1.3;c.beginPath();c.moveTo(cx-12,hy-10);c.quadraticCurveTo(cx-8,hy-16,cx-1,hy-15);c.moveTo(cx+2,hy-15);c.quadraticCurveTo(cx+8,hy-15,cx+12,hy-11);c.stroke();c.restore();}
  // 얼굴
  const ex=cx+f*3;
  c.strokeStyle=shade(hc,-12);c.lineWidth=1.3;c.beginPath();c.moveTo(ex-8,hy-2.6);c.quadraticCurveTo(ex-5.8,hy-4,ex-3.6,hy-3.2);c.moveTo(ex+3.6,hy-3.2);c.quadraticCurveTo(ex+5.8,hy-4,ex+8,hy-2.6);c.stroke();c.strokeStyle=OL;c.lineWidth=OLW;
  for(const dx of[-5.5,5.5]){c.beginPath();c.ellipse(ex+dx,hy+3,3.5,4.8,0,0,7);const iris=c.createLinearGradient(0,hy-2,0,hy+8);iris.addColorStop(0,ec===0?"#443239":shade(EYES[ec],-45));iris.addColorStop(.65,EYES[ec]);iris.addColorStop(1,ec===0?"#be8870":shade(EYES[ec],48));c.fillStyle=iris;c.fill();c.beginPath();c.arc(ex+dx+1,hy+1.5,1.25,0,7);c.fillStyle='#fff';c.fill();c.beginPath();c.arc(ex+dx-.8,hy+5,.6,0,7);c.fill()}
  c.fillStyle='rgba(231,126,136,.43)';c.beginPath();c.ellipse(ex-9.5,hy+8,2.8,1.6,0,0,7);c.ellipse(ex+9.5,hy+8,2.8,1.6,0,0,7);c.fill();
  c.beginPath();c.lineWidth=1.6;
  if(o.celebrate){c.arc(ex,hy+8,3.4,0,Math.PI);c.closePath();c.fillStyle='#744439';c.fill();}
  else c.arc(ex,hy+8.5,2,.15*Math.PI,.85*Math.PI);
  c.stroke();c.lineWidth=OLW;
  if(bib&&bib.beard){const bc=bib.beard,L2=o.bib==='paul'?8:5; // 수염 (입은 보이게)
    c.beginPath();c.moveTo(cx-R+.8,hy-1);c.quadraticCurveTo(cx-R+1,hy+R+L2,cx,hy+R+L2);c.quadraticCurveTo(cx+R-1,hy+R+L2,cx+R-.8,hy-1);c.lineTo(cx+R-3.5,hy-.5);
    c.quadraticCurveTo(cx+R-4,hy+10,ex+4.5,hy+12);c.quadraticCurveTo(ex,hy+13.5,ex-4.5,hy+12);c.quadraticCurveTo(cx-R+4,hy+10,cx-R+3.5,hy-.5);c.closePath();fs(bc);
    c.strokeStyle=shade(bc,-25);c.lineWidth=.7;for(const dx of[-6,-2,2,6]){c.beginPath();c.moveTo(ex+dx,hy+14);c.lineTo(ex+dx*1.1,hy+R+L2-3);c.stroke()}
    c.strokeStyle=OL;c.lineWidth=1;for(const sd of[-1,1]){c.beginPath();c.ellipse(ex+sd*2.7,hy+6.9,3,1.4,-sd*.25,0,7);c.fillStyle=bc;c.fill();c.stroke()}c.lineWidth=OLW}
  }
  if(Wr.includes('scarf')){const sc='#e7a94f',st='#fbf1dc',tx=cx+f*3.5;c.lineWidth=1.1;
    c.beginPath();c.roundRect(tx-2.3,by-19.5,4.6,9,1.6);fs(sc);c.fillStyle=st;c.fillRect(tx-2.3,by-15.6,4.6,1.1);c.fillRect(tx-2.3,by-13.3,4.6,1.1);
    c.strokeStyle=shade(sc,-30);c.lineWidth=.7;for(const dx of[-1.6,-.5,.6,1.7]){c.beginPath();c.moveTo(tx+dx,by-10.5);c.lineTo(tx+dx,by-9);c.stroke()}
    c.strokeStyle=OL;c.lineWidth=1.1;c.beginPath();c.roundRect(cx-9.5,by-24.5,19,5.2,2.6);fs(sc);
    c.save();c.beginPath();c.roundRect(cx-9.5,by-24.5,19,5.2,2.6);c.clip();c.fillStyle=st;for(const dx of[-5,0,5]){c.fillRect(cx+dx-.55,by-25,1.1,6)}c.strokeStyle='rgba(120,70,20,.25)';c.lineWidth=.5;c.beginPath();c.moveTo(cx-9,by-21.9);c.lineTo(cx+9,by-21.9);c.stroke();c.restore();c.lineWidth=OLW}
  // 앞팔 · 아이템
  const hx=cx+f*11,hy2=by-12;
  if(o.book){c.beginPath();c.roundRect(hx-5,by-25,11,13,2);fs('#ffd23f');c.fillStyle='#c4521f';c.fillRect(hx-5+(f>0?0:9),by-25,2,13)}
  if(o.sword){const at=o.atkT||0,ang=at>0?(-1.6+(1-at/14)*2.6):-.35;
    c.save();c.translate(hx,hy2);c.scale(f,1);c.rotate(ang);
    c.beginPath();c.roundRect(-2.5,-36,5,30,2);fs('#e8f1ff');c.strokeStyle='rgba(120,150,200,.8)';c.lineWidth=1;c.beginPath();c.moveTo(0,-33);c.lineTo(0,-9);c.stroke();c.strokeStyle=OL;c.lineWidth=OLW;
    c.beginPath();c.roundRect(-7,-7,14,4,2);fs('#ffd23f');c.beginPath();c.roundRect(-2,-4,4,9,1);fs('#8a5631');c.restore();
    if(at>6){c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=7;c.beginPath();c.arc(hx,hy2-4,46,f>0?-1.3:Math.PI-0.9,f>0?0.9:Math.PI+1.3);c.stroke();c.lineWidth=OLW;c.strokeStyle=OL}}
  if(o.bib==='david'){ // 목자의 지팡이 + 허리의 물매
    c.save();c.strokeStyle=OL;c.lineWidth=4.4;const sx=hx+f*1;c.beginPath();c.moveTo(sx,by-1);c.lineTo(sx,by-36);c.quadraticCurveTo(sx,by-44,sx+f*5,by-44);c.quadraticCurveTo(sx+f*10,by-44,sx+f*10,by-38.5);c.stroke();
    c.strokeStyle='#9a6a3c';c.lineWidth=2.6;c.stroke();c.restore();
    c.strokeStyle='#7a5230';c.lineWidth=1;c.beginPath();c.moveTo(cx-f*4,by-12);c.quadraticCurveTo(cx-f*5,by-7,cx-f*3,by-5);c.stroke();c.beginPath();c.ellipse(cx-f*3,by-5,2.2,1.6,0,0,7);c.fillStyle='#9aa0a6';c.fill();c.strokeStyle=OL;c.lineWidth=OLW}
  if(!climb){c.beginPath();c.ellipse(cx+f*9,by-16,3.4,5.2,-f*.3,0,7);fs(oc);c.beginPath();c.arc(hx,hy2,3,0,7);fs(sk);}
  if(o.bib==='paul'){ // 학자의 두루마리
    c.beginPath();c.roundRect(hx-5,hy2-4.5,10,7,1.5);fs('#f2e6c8');for(const sd of[-1,1]){c.beginPath();c.roundRect(hx+sd*5.5-1.6,hy2-5.5,3.2,9,1.4);fs('#b98a55')}
    c.strokeStyle='#a08a66';c.lineWidth=.6;c.beginPath();c.moveTo(hx-3,hy2-2);c.lineTo(hx+3,hy2-2);c.moveTo(hx-3,hy2);c.lineTo(hx+2,hy2);c.stroke();c.strokeStyle=OL;c.lineWidth=OLW}
  if(!climb&&Wr.includes('band')){bracelet(hx,hy2-3);bracelet(cx-f*11,by-14)}
  c.restore();
}

// ================= 캐릭터 생성 =================
const pv=$('pv').getContext('2d');
function drawPV(){pv.clearRect(0,0,150,180);pv.save();pv.translate(75,0);pv.scale(2.2,2.2);drawChar(pv,0,78,look,1,0,{});pv.restore()}
function swatches(id,list,idx,isText,ids){const el=$(id);el.innerHTML='';
  list.forEach((v,j)=>{const i=ids?ids[j]:j;const b=document.createElement('button');b.type='button';b.className='sw'+(isText?' t':'')+(look[idx]===i?' on':'');
    if(isText)b.textContent=v;else{b.style.background=v;b.setAttribute('aria-label',t('color')+' '+(i+1))}
    b.addEventListener('click',()=>{look[idx]=i;buildMake()});el.appendChild(b)})}
function buildMake(){swatches('swS',SKIN,0);swatches('swH',BASIC_HAIR.map(i=>C().hairs[i]),1,1,BASIC_HAIR);swatches('swHC',HAIRC,2);swatches('swE',EYES,5);swatches('swOT',C().otypes,4,1);swatches('swO',OUT,3);swatches('swBT',[shopText('바지','Pants'),shopText('치마','Skirt')],6,1);swatches('swBC',BOTTOM_COL,7);$('bottomLbl').textContent=shopText('하의','Bottom');drawPV()}
let saved=load();
function normalizeLook(lk){return [SKIN.length,HAIR_COUNT,HAIRC.length,OUT.length,2,EYES.length,2,BOTTOM_COL.length].map((n,i)=>clampIdx(lk[i],n))}
function prepStart(sv){saved=sv;{const g=$('refGrp');if(g)g.hidden=!!sv||!(window.NET&&NET.enabled);const ri=$('refNm');if(ri&&!ri.value)ri.value=refFromLink()}if(sv){look=normalizeLook(sv.look||look);$('nm').value=sv.name||'';$('bCont').hidden=false}else{$('bCont').hidden=true}buildMake()}
prepStart(saved);
applyLang();
setTimeout(()=>{if(!(window.NET&&NET.enabled)&&!adminBuild&&canAuto(saved)&&mode==='make'&&$('ovMake').classList.contains('on')){$('nm').value=saved.name;continueSaved()}},0);
try{document.fonts&&document.fonts.load('16px Jua','Aa가').then(()=>{})}catch(e){}
// ---------- 닉네임: 영문·숫자·밑줄 2~12자, 가입한 사람끼리 중복 금지 ----------
const NICK_RE=/^[A-Za-z0-9_]{2,12}$/;
function mkMsg(k,...a){const el=$('mkMsg');if(el)el.textContent=k?t(k,...a):''}
// 반환: null(통과) 또는 오류 문구 키. 가입한 사람이면 서버에 이름을 찜해요.
async function claimNick(n,old){
  if(!NICK_RE.test(n))return 'nickRule';
  if(window.NET&&NET.enabled&&NET.signedIn){try{const ok=await NET.claimName(n,old);if(!ok)return 'nickTaken'}catch(e){return 'authNetwork'}}
  return null}
let mkBusy=false;
async function startNew(){
  if(mkBusy)return;const n=$('nm').value.trim();mkBusy=true;mkMsg('authLoading');
  const bad=await claimNick(n,saved&&saved.name);mkBusy=false;if(bad){mkMsg(bad,n);$('nm').focus();return}mkMsg('');
  const rn=($('refNm')&&$('refNm').value||'').trim();let refBy='';
  if(rn){if(rn.toLowerCase()===n.toLowerCase()){mkMsg('refSelf');$('refNm').focus();return}
    if(window.NET&&NET.enabled&&NET.signedIn){mkBusy=true;mkMsg('authLoading');try{refBy=NICK_RE.test(rn)?(await NET.uidOf(rn))||'':''}catch(e){mkBusy=false;mkMsg('authNetwork');return}mkBusy=false;
      if(!refBy||refBy===NET.user.uid){mkMsg(refBy?'refSelf':'refNone',rn);$('refNm').focus();return}mkMsg('')}}
  name=n;if(!BASIC_HAIR.includes(look[1]))look[1]=0;
  Object.assign(P,{lv:1,exp:0,next:60,mhp:100,mmp:50,stars:0,rank:0,fruits:[],skyClimbBest:0,skyClimbFruitFloor:0,partyRewards:[],arrowSet:[],arrowAmmo:0,armor:[],conv:[],decl:{},nltc:0,mdt:0,pledge:false,map:'isle',cos:[],wear:[],my:0,evk:[],mdInvite:false,careClock:0,fourGenerations:false,mdWho:[],refBy,refN:refBy?rn:'',refSent:0,refPaid:[]});if(refBy)refLinkDone();
  P.hp=P.mhp;P.mp=P.mmp;$('ovMake').classList.remove('on');enterMap('isle');save();dlgFaceNext={look:MAPS.isle.npcs[0].look,name:npcN('mentor'),book:1};flow(tutorial);
}
async function continueSaved(){
  if(mkBusy)return;const n=$('nm').value.trim();mkBusy=true;mkMsg('authLoading');
  const bad=await claimNick(n,saved.name);mkBusy=false;if(bad){mkMsg(NICK_RE.test(saved.name||'')||bad!=='nickRule'?bad:'nickNeedEn',n);$('nm').focus();return}mkMsg('');
  name=n;look=normalizeLook(saved.look||look);Object.assign(P,{cos:[],wear:[],mdInvite:false,careClock:0,fourGenerations:false,mdWho:[],skyClimbBest:0,skyClimbFruitFloor:0},saved.P);restoreArrows(saved.P);P.next=needExp(P.lv);if(P.exp>=P.next)P.exp=P.next-1;for(const c of P.conv||[])if(c.careAt==null)c.careAt=P.careClock||0;if(saved.P.my===undefined)P.my=P.rank>=1?6:0;if(!saved.P.evk)P.evk=P.rank>=2?['_','_','_']:[];if(P.rank<1&&!/^isle/.test(P.map))P.map='isle';
  P.hp=P.mhp;P.mp=P.mmp;$('ovMake').classList.remove('on');enterMap(MAPS[P.map]?P.map:'town');
  if(P.rank<1){dlgFaceNext={look:MAPS.isle.npcs[0].look,name:npcN('mentor'),book:1};flow(tutorial)}else{mode='play';cv.focus()}save();
}
// 저장된 캐릭터가 있고 닉네임이 규칙에 맞으면 캐릭터 화면 없이 바로 이어서 시작해요
function canAuto(sv){return !!(sv&&sv.P&&NICK_RE.test(sv.name||''))}
function autoOrMake(){if(canAuto(saved)){$('ovLogin').classList.remove('on');$('ovMake').classList.add('on');$('nm').value=saved.name;startRoom();continueSaved()}else openMake()}
$('bMake').addEventListener('click',startNew);
$('bCont').addEventListener('click',continueSaved);
$('nm').addEventListener('keydown',e=>e.stopPropagation());

// ================= 친구에게 추천 =================
const GAME_URL='https://tfjworld.github.io/';
// 공유 링크에 내 닉네임을 붙여요: ?ref=닉네임 → 친구 화면의 추천인 칸이 미리 채워져요
function shareLink(){return GAME_URL+(/^[A-Za-z0-9_]{2,12}$/.test(name||'')?'?ref='+encodeURIComponent(name):'')}
function shareText(){return t('shareMsg',name||'',shareLink())}
try{const r0=new URLSearchParams(location.search).get('ref');if(r0&&/^[A-Za-z0-9_]{2,12}$/.test(r0))localStorage.setItem('ssm-ref',r0)}catch(e){}
function refFromLink(){try{return localStorage.getItem('ssm-ref')||''}catch(e){return ''}}
function refLinkDone(){try{localStorage.removeItem('ssm-ref')}catch(e){}}
function shareWhatsApp(){const u='https://wa.me/?text='+encodeURIComponent(shareText());const a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();a.remove()}
async function shareOther(){try{if(navigator.share){await navigator.share({title:'TFJ World',text:t('shareMsg',name||'','').trim(),url:shareLink()});return 'ok'}}catch(e){if(e&&e.name==='AbortError')return 'cancel'}
  return copyLink()}
async function copyLink(){try{await navigator.clipboard.writeText(shareText());return 'copied'}catch(e){
  try{const ta=document.createElement('textarea');ta.value=shareText();document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();return 'copied'}catch(e2){return 'fail'}}}

// 내 캐릭터로 관리자 도구: 맵 이동(N) · 무적. 저장과 같이 하기는 그대로, 랭킹에는 안 올라가요.
function syncAdminTouch(){
  for(const [mobile,desktop,label] of [
    ['tAdminMaps','adminTravel',adminText('맵 이동','Maps')],
    ['tAdminExit','adminExit',adminText('관리자 종료','Exit admin')],
    ['rotAdminExit','adminExit',adminText('관리자 종료','Exit admin')]
  ]){
    const button=$(mobile),source=$(desktop);
    button.hidden=source.hidden;
    button.textContent=label;
    button.onclick=()=>source.click();
  }
}
function adminTools(on){admin=!!on;$('adminTravel').textContent=adminText('관리자 · 맵 이동 (N)','Test mode · Maps (N)');$('adminTravel').hidden=!on;$('adminTravel').onclick=()=>{if(admin&&mode==='play')flow(adminMaps)};
  $('adminExit').hidden=!on;$('adminExit').textContent=t('admOffBtn');$('adminExit').onclick=()=>adminTools(false);syncAdminTouch();say(on?'admOn':'admOff')}
// 외모 바꾸기: 마을의 디자이너에게서만. 첫 번째는 무료, 다음부터 ★300
const LOOK_COST=300,NICK_COST=500;
let lookEdit=null;
async function stylistFlow(){const nm=npcN('stylist'),free=admin||!(P.lf>0),st=Math.floor(P.stars);
  const r=await step({who:nm,npc:npcLine(nm,free?t('styFree'):t('styPaid',LOOK_COST,st)),keep:1,opts:[{t:t('styStart'),ok:1,v:1},{t:t('styLater'),ok:1,v:0}]});
  if(!r.v)return;if(!free&&st<LOOK_COST){await step({who:nm,npc:npcLine(nm,t('styPoor',LOOK_COST,st)),btn:t('ok'),noStop:1});return}
  setTimeout(()=>openLookEdit(free?0:LOOK_COST),0)}
function openLookEdit(cost){lookEdit={cost,before:look.slice()};mode='make';clearKeys();buildMake();$('nm').value=name;$('nm').disabled=true;
  for(const id of['bMake','bCont','bAdmin'])$(id).hidden=true;$('bLook').hidden=false;$('bLookX').hidden=false;mkMsg(cost?'styCostNote':'styFreeNote',cost);$('ovMake').classList.add('on')}
function closeLookEdit(){$('nm').disabled=false;$('bLook').hidden=true;$('bLookX').hidden=true;$('bMake').hidden=false;$('bCont').hidden=!saved;$('ovMake').classList.remove('on');mkMsg('');mode='play';cv.focus()}
$('bLook').addEventListener('click',()=>{const e=lookEdit;lookEdit=null;
  if(e&&look.join()!==e.before.join()){P.lf=(P.lf|0)+1;if(e.cost)P.stars-=e.cost;say(e.cost?'styPaidDone':'styFreeDone',e.cost)}
  closeLookEdit();save();pushPresence(true)});
$('bLookX').addEventListener('click',()=>{if(lookEdit)look=lookEdit.before.slice();lookEdit=null;closeLookEdit()});
// 처음부터 다시하기: 닉네임은 그대로, 새 캐릭터로 시작
function openRestart(){mode='make';clearKeys();saved=null;$('nm').value=name;$('nm').disabled=false;$('bCont').hidden=true;$('bLook').hidden=true;$('bMake').hidden=false;buildMake();mkMsg('');$('ovMake').classList.add('on')}

// ================= 설정 (S) =================
async function settings(){
  let msg='',ok=false,confirmReset=false,admGate=false,taps=[],refMsg='',refOk=false;
  for(;;){
    const signed=window.NET&&NET.enabled&&NET.signedIn;
    $('dlgP').innerHTML=`<h2>⚙ ${esc(t('settings'))}</h2>
      
      <div class="setSec"><b>${esc(t('setNick'))}</b><p class="ref">${esc(t('nickRuleShort'))} ${esc(P.nf>0?t('nickCostNote',NICK_COST,Math.floor(P.stars)):t('nickFreeNote'))}</p>
        <div class="row setRow"><input id="stNick" type="text" maxlength="12" autocomplete="off" value="${esc(name)}"><button class="btn main" id="stNickGo">${esc(t('setNickBtn'))}${P.nf>0?` (★${NICK_COST})`:''}</button></div>
        <p class="lgMsg${ok?' ok':''}" id="stMsg">${esc(msg)}</p></div>
      <div class="setSec"><b>🎵 ${esc(dL('배경음악','Music'))}</b><div class="row setRow" style="gap:10px;align-items:center"><button class="btn sm${BGM.on?' main':''}" id="stBgm">${esc(BGM.on?dL('켜짐','On'):dL('꺼짐','Off'))}</button><input type="range" id="stVol" min="0" max="100" value="${Math.round(BGM.vol*100)}" style="flex:1"></div><p class="ref">${esc(bgmNowName())}</p></div>
      <div class="setSec"><b>${esc(t('shareTitle'))}</b><p class="ref">${esc(t('shareHint'))}</p><div class="row shareRow"><button class="btn sm wa" id="stWa">💬 WhatsApp</button><button class="btn sm kk" id="stShare">💛 ${esc(t('shareKakao'))}</button><button class="btn sm" id="stCopy">🔗 ${esc(t('shareCopy'))}</button></div></div>
      ${signed?`<div class="setSec"><b>👥 ${esc(t('refLbl'))}</b>${P.refBy?`<p class="ref">✓ ${esc(P.refN||'')}</p>`:`<p class="ref">${esc(t('refSetHint'))}</p><div class="row setRow"><input id="stRef" type="text" maxlength="12" autocomplete="off" placeholder="${esc(t('refPh'))}" value="${esc(refFromLink().toLowerCase()===String(name).toLowerCase()?'':refFromLink())}"><button class="btn sm main" id="stRefGo">${esc(t('ok'))}</button></div>`}<p class="lgMsg${refOk?' ok':''}">${esc(refMsg)}</p></div>`:''}
      <div class="setSec"><b>${esc(t('setChar'))}</b><p class="ref">🎨 ${esc(t('lookWhere'))}</p><div class="row"><button class="btn sm" id="stReset">↺ ${esc(t('setRestart'))}</button></div>
        ${confirmReset?`<p class="lgMsg">${esc(t('restartAsk'))}</p><div class="row"><button class="btn sm" id="stResetNo">${esc(t('cancel'))}</button><button class="btn sm main" id="stResetYes">${esc(t('restartYes'))}</button></div>`:''}</div>
      ${window.NET&&NET.enabled&&!signed?`<div class="setSec"><b>${esc(t('setAcct'))}</b><p class="ref">${esc(t('guestNow'))}</p><div class="row"><button class="btn sm main" id="stSignIn">${esc(t('guestSignIn'))}</button></div></div>`:''}
      ${admin&&!adminBuild?`<div class="setSec"><b>🛠 ${esc(t('admTitle'))}</b><p class="ref">${esc(t('admDesc'))}</p><div class="row"><button class="btn sm" id="stAdmMaps">🗺 ${esc(adminText('맵 이동 (N)','Maps (N)'))}</button><button class="btn sm" id="stAdmOff">${esc(t('admOffBtn'))}</button></div></div>`:''}
      ${admGate?`<div class="setSec"><div class="row setRow"><input id="stAdm" type="password" placeholder="관리자 코드 / Admin code" autocomplete="off"><button class="btn sm" id="stAdmGo">OK</button></div></div>`:''}
      <div class="setSec"><b>${esc(t('setLang'))}</b><div class="row">${['ko','en'].map(l=>`<button class="btn sm ${l===lang?'main':''}" data-l="${l}">${l==='ko'?'한국어':'English'}</button>`).join('')}</div></div>
      ${IS_MOBILE?`<div class="setSec"><label for="stJoy"><b>${esc(dL('조이스틱 민감도','Joystick sensitivity'))}</b></label>
        <p class="ref" id="stJoyHint">${esc(dL('높을수록 손가락을 조금만 움직여도 반응해요.','Higher sensitivity responds to smaller movements.'))}</p>
        <div class="row setRow" style="gap:10px;align-items:center"><span>${esc(dL('낮음','Low'))}</span>
          <input type="range" id="stJoy" min="0" max="${JOY_MAX}" value="${joySensitivity}" aria-describedby="stJoyHint" style="flex:1">
          <span>${esc(dL('높음','High'))}</span><output id="stJoyValue" for="stJoy">${joySensitivity}</output>
          <button class="btn sm" id="stJoyReset">${esc(dL('기본값','Reset'))}</button></div>
      </div>`:''}
      <div class="setSec"><b>${esc(t('setScreen'))}</b><div class="row"><button class="btn sm" id="stFs">⛶ ${esc(t('fsBtn'))}</button>${IS_MOBILE?`<button class="btn sm" id="stSwap">${esc(t('swapLR'))}</button>`:''}</div><p class="ref">${esc(t('fsHint'))}</p></div>
      ${signed?`<div class="setSec"><b>${esc(t('setAcct'))}</b><p class="ref">${esc(NET.user.email||'')}</p><div class="row"><button class="btn sm" id="stOut">${esc(t('signOut'))}</button></div></div>`:''}
      <div class="row"><button class="btn" id="stParty">${esc(dL('파티 던전','Party dungeon'))}</button><button class="btn main" id="stX">${esc(t('close'))}</button></div>`;
    $('stNick').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')$('stNickGo').click()});
    const r=await new Promise(res=>{$('stParty').onclick=()=>res('party');$('stX').onclick=()=>res(null);$('stNickGo').onclick=()=>res('nick');
      $('dlgP').querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{setLang(b.dataset.l);res('re')});
      const joySlider=$('stJoy');
      if(joySlider){
        const setJoy=value=>{
          joySensitivity=Number(value);joySlider.value=String(joySensitivity);
          $('stJoyValue').value=String(joySensitivity);
          try{localStorage.setItem('ssm-joy-sensitivity',String(joySensitivity))}catch(e){}
        };
        joySlider.oninput=()=>setJoy(joySlider.value);
        $('stJoyReset').onclick=()=>setJoy(JOY_DEFAULT);
      }
      const sw=$('stSwap');if(sw)sw.onclick=()=>{$('tSwap').click();res('re')};
      $('stFs').onclick=()=>{toggleFullscreen();res('re')};
      
const rg=$('stRefGo');if(rg){rg.onclick=()=>res('ref');$('stRef').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')res('ref')})}
$('stReset').onclick=()=>res('askReset');
      const rn=$('stResetNo');if(rn)rn.onclick=()=>res('noReset');const ry=$('stResetYes');if(ry)ry.onclick=()=>res('reset');
      const si=$('stSignIn');if(si)si.onclick=()=>res('signin');
      const ao=$('stAdmOff');if(ao)ao.onclick=()=>res('admOff');const am=$('stAdmMaps');if(am)am.onclick=()=>res('admMaps');
      const ag=$('stAdmGo');if(ag){ag.onclick=()=>res('adm');$('stAdm').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')res('adm')})}
      $('dlgP').querySelector('h2').onclick=()=>{const n=Date.now();taps=taps.filter(x=>n-x<3000);taps.push(n);if(taps.length>=5){taps=[];res('gate')}};
      $('stBgm').onclick=()=>{bgmSet(!BGM.on,BGM.vol);const b=$('stBgm');b.classList.toggle('main',BGM.on);b.textContent=BGM.on?dL('켜짐','On'):dL('꺼짐','Off')};$('stVol').oninput=e=>bgmSet(BGM.on,e.target.value/100);
      $('stWa').onclick=()=>{shareWhatsApp();res('shared')};$('stShare').onclick=()=>res('share');$('stCopy').onclick=()=>res('copy');
      const so=$('stOut');if(so)so.onclick=()=>$('acctOut').click();$('stX').focus()});
    if(!r)return;
    if(r==='bag'){await inventory();continue}
    if(r==='party'){await partyMenu();return}
    if(r==='ref'){const rn=$('stRef').value.trim();if(!rn||P.refBy)continue;
      if(rn.toLowerCase()===String(name).toLowerCase()){refMsg=t('refSelf');refOk=false;continue}
      let u='';try{u=NICK_RE.test(rn)?(await NET.uidOf(rn))||'':''}catch(e){refMsg=t('authNetwork');refOk=false;continue}
      if(!u||u===NET.user.uid){refMsg=t(u?'refSelf':'refNone',rn);refOk=false;continue}
      try{const box=await NET.getRefBox();if(box[u]){refMsg=t('refMutual',rn);refOk=false;continue}}catch(e){}
      P.refBy=u;P.refN=rn;P.refSent=0;save();refLinkDone();
      if(P.my>=1){await refSend();refMsg=P.refSent?t('refGot',rn):t('authNetwork');refOk=!!P.refSent}else{refMsg=t('refLater');refOk=true}
      continue}
    if(r==='askReset'){confirmReset=true;msg='';continue}
    if(r==='noReset'){confirmReset=false;continue}
    if(r==='gate'){admGate=true;continue}
    if(r==='admMaps'){await adminMaps();return}
    if(r==='adm'){if($('stAdm').value.trim()===ADMIN_CODE){adminTools(true);admGate=false;msg=t('admOn');ok=true;continue}msg=adminText('코드가 달라요','Wrong code');ok=false;continue}
    if(r==='admOff'){adminTools(false);msg='';continue}
    if(r==='reset'){setTimeout(openRestart,0);return}
    if(r==='signin'){try{localStorage.removeItem('ssm-guest')}catch(e){}save();location.reload();return}
    if(r==='shared'){msg='';ok=false;continue}
    if(r==='share'||r==='copy'){const k=r==='share'?await shareOther():await copyLink();msg=k==='copied'?t(r==='share'?'shareKakaoCopied':'shareCopied'):k==='fail'?t('shareFail'):'';ok=k!=='fail';continue}
    if(r==='nick'){const n=$('stNick').value.trim();
      if(n===name){msg='';continue}
      const paid=!admin&&P.nf>0;if(paid&&P.stars<NICK_COST){msg=t('nickPoor',NICK_COST,Math.floor(P.stars));ok=false;continue}
      $('stMsg').textContent=t('authLoading');const bad=await claimNick(n,name);
      if(bad){msg=t(bad,n);ok=false}else{name=n;P.nf=(P.nf|0)+1;if(paid)P.stars-=NICK_COST;save();pushPresence(true);if(window.NET&&NET.signedIn)NET.setOnline({n:name,m:P.map});msg=t('nickSaved',n);ok=true}}
    else{msg='';ok=false}
  }
}




// ================= 랭킹 (R) =================
const RANK_TABS=[['lv',r=>r.lv*1e6+r.exp],['cv',r=>r.cv*1e3+r.fu],['fu',r=>r.fu*1e3+r.cv],['st',r=>r.st]];
let lastWhisper=null;
function dmLog(txt){logLine(txt,'dm')}
async function whisperTo(uid,nick,text){text=String(text||'').trim().slice(0,80);if(!text)return false;
  if(!(window.NET&&NET.enabled&&NET.signedIn)){say('dmNeedSign');return false}
  try{await NET.sendDM(uid,text,name);dmLog(`💌 → ${nick}: ${text}`);return true}catch(e){say('authNetwork');return false}}
async function whisperCmd(v){const m=v.match(/^\/(r|w)\s+(.*)$/i);if(!m)return;
  if(m[1].toLowerCase()==='r'){if(!lastWhisper){say('dmNoReply');return}await whisperTo(lastWhisper.uid,lastWhisper.n,m[2]);return}
  const mm=m[2].match(/^(\S+)\s+(.+)$/);if(!mm){say('dmHowTo');return}
  let uid=null;try{uid=window.NET&&NET.enabled?await NET.uidOf(mm[1]):null}catch(e){}
  if(!uid){say('dmNoTarget');return}await whisperTo(uid,mm[1],mm[2])}
// ---------- 친구 추천: 새 친구가 새생활 순모임 1과를 마치면 둘 다 ★500 (추천인은 5명까지) ----------
const REF_MAX=5,REF_STAR=500;
async function refSend(){if(!P.refBy||P.refSent||!(window.NET&&NET.enabled&&NET.signedIn))return;
  try{await NET.sendRef(P.refBy)}catch(e){return}
  P.refSent=1;P.stars+=REF_STAR;save();say('refGot',P.refN||'?');dmLog(t('refGot',P.refN||'?'))}
let refBusy=false;
async function refCheck(){if(refBusy||!name||!(window.NET&&NET.enabled&&NET.signedIn)||$('ovMake').classList.contains('on'))return;refBusy=true;
  try{const box=await NET.getRefBox();P.refPaid=Array.isArray(P.refPaid)?P.refPaid:[];let got=0;
    for(const k of Object.keys(box)){if(P.refPaid.length>=REF_MAX)break;if(P.refPaid.includes(k))continue;P.refPaid.push(k);P.stars+=REF_STAR;got++}
    if(got){save();say('refPaid');for(let i=0;i<got;i++)dmLog(t('refPaid')+(P.refPaid.length>=REF_MAX?' '+t('refMax'):''))}}
  catch(e){}finally{refBusy=false}}
setTimeout(refCheck,8000);setInterval(refCheck,120000);
function startDM(){if(!(window.NET&&NET.enabled&&NET.signedIn))return;
  NET.listenDM(d=>{lastWhisper={uid:d.f,n:d.n||'?'};dmLog(`💌 ${d.n||'?'}: ${d.m}`);msg=t('dmGot',d.n||'?');msgT=200})}
// 순간이동: 다른 맵으로만, ★100 (관리자 도구가 켜져 있으면 무료)
const TP_COST=100;
function tpTo(m){if(!canReach(m))return t('tpLocked',mapName(m));if(m===P.map)return t('tpSameMap');
  const free=admin,tc=job('admin')?TP_COST/2:TP_COST;if(!free&&Math.floor(P.stars)<tc)return t('tpPoor',tc,Math.floor(P.stars));
  if(!free)P.stars-=tc;enterMap(m);save();fx.push({ring:1,x:P.x+15,y:P.y+24,life:40});return null}
// 순간이동: 지금 내 단계로 갈 수 있는 곳만
function canReach(m){if(!MAPS[m]||MAPS[m].dungeon||MAPS[m].climb)return false;if(admin)return true;if(isPrayerRetreat(m))return false;if(m==='sky')return false;if(/^isle/.test(m))return true;
  if(gateCheck('isle'))return false;if(m==='town'||m==='field')return true;
  if(gateCheck('sunjang'))return false;if(m==='sunjang'||m==='field2'||m==='garden')return true;if(m==='alumni')return !!P.path;return !gateCheck('world')}
// 랭킹에서 누른 사람 정보: 캐릭터 · 직분 · 기록 · 접속 위치 + 이동 · 쪽지
async function rankProfile(r,onl){if(!r)return null;
  const R={...r,lv:+r.lv||0,cv:+r.cv||0,fu:+r.fu||0,st:+r.st||0,r:Math.max(0,Math.min(C().ranks.length-1,Math.trunc(+r.r)||0))};
  const on=onl[R.uid]&&MAPS[onl[R.uid].m]&&!/^home_/.test(onl[R.uid].m)?onl[R.uid].m:null;let note='',writing=false;
  for(;;){
    const lk=normalizeLook(Array.isArray(R.l)?R.l:[1,0,0,0,0]);
    $('dlgP').innerHTML=`<div class="pfTop"><canvas id="pfPv" width="96" height="112"></canvas><div><h2>${esc(R.n||'?')}</h2><p class="ref">${esc(C().ranks[R.r]||'')} · Lv.${R.lv}</p>
      <p class="${on?'rkOn':'ref'}">${on?`● ${esc(t('rkOnline'))} · ${esc(mapName(on))}`:`○ ${esc(t('pfOffline'))}`}</p></div></div>
      <div class="list"><div class="li">${esc(t('rankTab_cv'))}<span>${esc(t('peopleN',R.cv))}</span></div><div class="li">${esc(t('rankTab_fu'))}<span>${esc(t('peopleN',R.fu))}</span></div><div class="li">${esc(t('rankTab_st'))}<span>★ ${R.st}</span></div></div>
      ${writing?`<div class="row rkDmRow"><span>${esc(t('dmTo',R.n))}</span><input id="pfIn" type="text" maxlength="80" autocomplete="off"><button class="btn main" id="pfSend">${esc(t('dmSend'))}</button></div>`:''}
      ${note?`<p class="lgMsg ok">${esc(note)}</p>`:''}
      ${!on&&!R.me?`<p class="ref">${esc(t('pfMailHint'))}</p>`:''}
      <div class="row">${!R.me&&R.r>=4?`<button class="btn" id="pfHome">🏠 ${esc(dL('집에 놀러 가기','Visit home'))}</button>`:''}${!R.me&&on?`<button class="btn" id="pfTp">📍 ${esc(t('rkTp'))}</button>`:''}${!R.me&&!writing?`<button class="btn" id="pfDm">💌 ${esc(t('pfMail'))}</button>`:''}<button class="btn main" id="pfBack">${esc(t('back'))}</button></div>`;
    const pc=$('pfPv').getContext('2d');pc.save();pc.scale(1.6,1.6);drawChar(pc,30,66,lk,1,0,{});pc.restore();
    const inp=$('pfIn');if(inp){inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')$('pfSend').click()});inp.focus()}
    const a=await new Promise(res=>{$('pfBack').onclick=()=>res(null);const tp=$('pfTp');if(tp)tp.onclick=()=>res('tp');const hm=$('pfHome');if(hm)hm.onclick=()=>res('home');const dm=$('pfDm');if(dm)dm.onclick=()=>res('dm');const sd=$('pfSend');if(sd)sd.onclick=()=>res('send');if(!inp)$('pfBack').focus()});
    if(!a)return null;note='';
    if(a==='home'){const r2=await visitHome(R.uid,R.n);if(r2===true)return 'tp';note=r2;continue}
    if(a==='tp'){const er=tpTo(on);if(er){note=er;continue}msg=t('tpGo',R.n,TP_COST);msgT=180;return 'tp'}
    if(a==='dm'){if(!(window.NET&&NET.signedIn)){note=t('dmNeedSign');continue}writing=true;continue}
    if(a==='send'){if(await whisperTo(R.uid,R.n,$('pfIn').value)){note=t('dmSent',R.n);writing=false}}
  }}
async function ranking(){
  let tab='lv',rows=null,onl={},err='',dmTarget=null,note='';
  const online=window.NET&&NET.enabled;
  const load=async()=>{try{err='';await NET.flushRank();[rows,onl]=await Promise.all([NET.getRanks(),NET.getOnline()])}catch(e){err=t('authNetwork')}};
  if(online){$('dlgP').innerHTML=`<h2>${esc(t('rankTitle'))}</h2><p>${esc(t('authLoading'))}</p>`;await load()}
  for(;;){
    let body='';
    if(!online)body=`<p>${esc(t('rankOffline'))}</p>`;
    else if(err)body=`<p>${esc(err)}</p>`;
    else{
      const key=RANK_TABS.find(x=>x[0]===tab)[1];
      const list=rows.filter(r=>r&&typeof r.n==='string').map(r=>({...r,lv:+r.lv||0,exp:+r.exp||0,cv:+r.cv||0,fu:+r.fu||0,st:+r.st||0,r:Math.max(0,Math.min(C().ranks.length-1,Math.trunc(+r.r)||0)),on:onl[r.uid]&&MAPS[onl[r.uid].m]?onl[r.uid].m:null})).sort((a,b)=>key(b)-key(a));
      const val=r=>tab==='lv'?`Lv.${r.lv}`:tab==='cv'?t('peopleN',r.cv):tab==='fu'?t('peopleN',r.fu):`★ ${r.st}`;
      const line=(r,i)=>`<div class="li rk${r.me?' me':''}" data-pf="${esc(r.uid)}" role="button" tabindex="0"><b class="rkN">${i<3?['🥇','🥈','🥉'][i]:i+1}</b><span class="rkName">${esc(r.n||'?')}<small>${esc(C().ranks[r.r]||'')}${r.on?` · <i class="rkOn">● ${esc(t('rkOnline'))} · ${esc(mapName(r.on))}</i>`:''}</small></span><span class="rkV">${esc(val(r))}</span></div>`;
      const top=list.slice(0,20),mi=list.findIndex(r=>r.me);
      body=list.length?`<div class="list rkList">${top.map(line).join('')}${mi>=20?`<div class="rkGap">⋯</div>${line(list[mi],mi)}`:''}</div>`:`<p>${esc(t('rankEmpty'))}</p>`;
      if(dmTarget)body+=`<div class="row rkDmRow"><span>${esc(t('dmTo',dmTarget.n))}</span><input id="rkDmIn" type="text" maxlength="80" autocomplete="off"><button class="btn main" id="rkDmGo">${esc(t('dmSend'))}</button></div>`;
      if(note)body+=`<p class="lgMsg ok">${esc(note)}</p>`;
      if(!NET.signedIn)body+=`<p class="ref">${esc(t('rankGuest'))}</p>`;
      body+=`<p class="ref">${esc(t('rankCount',list.length))} · ${esc(t('rkOnlineN',list.filter(r=>r.on).length))} · ${esc(t('dmHint'))}</p>`;
    }
    $('dlgP').innerHTML=`<h2>🏆 ${esc(t('rankTitle'))}</h2>${online&&!err?`<div class="row tabs">${RANK_TABS.map(([k])=>`<button class="btn ${k===tab?'main':''}" data-rt="${k}">${esc(t('rankTab_'+k))}</button>`).join('')}</div>`:''}${body}<div class="row">${online?`<button class="btn" id="rkRe">${esc(t('rankRefresh'))}</button>`:''}<button class="btn main" id="rkX">${esc(t('close'))}</button></div>`;
    const di=$('rkDmIn');if(di){di.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')$('rkDmGo').click()});di.focus()}
    const r=await new Promise(res=>{$('rkX').onclick=()=>res(null);const rr=$('rkRe');if(rr)rr.onclick=()=>res(['re']);
      $('dlgP').querySelectorAll('[data-rt]').forEach(b=>b.onclick=()=>res(['tab',b.dataset.rt]));
      $('dlgP').querySelectorAll('[data-tp]').forEach(b=>b.onclick=()=>res(['tp',b.dataset.tp,b.dataset.who]));
      $('dlgP').querySelectorAll('[data-pf]').forEach(b=>{b.onclick=()=>res(['pf',b.dataset.pf]);b.onkeydown=e=>{if(e.key==='Enter')res(['pf',b.dataset.pf])}});
      $('dlgP').querySelectorAll('[data-dm]').forEach(b=>b.onclick=()=>res(['dm',b.dataset.dm,b.dataset.who]));
      const dg=$('rkDmGo');if(dg)dg.onclick=()=>res(['send',$('rkDmIn').value]);if(!di)$('rkX').focus()});
    if(!r)return;note='';
    if(r[0]==='re')await load();
    else if(r[0]==='tab')tab=r[1];
    else if(r[0]==='pf'){const res2=await rankProfile(rows.find(x=>x.uid===r[1]),onl);if(res2==='tp')return;if(res2&&res2.note)note=res2.note}
    else if(r[0]==='tp'){const er=tpTo(r[1]);if(er){note=er;continue}
      msg=t('tpGo',r[2],TP_COST);msgT=180;return}
    else if(r[0]==='dm'){if(!NET.signedIn){note=t('dmNeedSign');continue}dmTarget={uid:r[1],n:r[2]}}
    else if(r[0]==='send'&&dmTarget){if(await whisperTo(dmTarget.uid,dmTarget.n,r[1])){note=t('dmSent',dmTarget.n);dmTarget=null}}
  }
}

// ================= 로그인 (Firebase 사용 시) =================
function lgMsg(k,ok,...a){const el=$('lgMsg');el.textContent=k?t(k,...a):'';el.classList.toggle('ok',!!ok)}
function lgBusy(b){for(const id of['lgIn','lgUp','lgForgot','lgGuest','lgSetPin','lgImpYes','lgImpNo'])$(id).disabled=b}
function lgShow(which){$('lgForm').hidden=which!=='form';$('lgReset').hidden=which!=='reset';$('lgImport').hidden=which!=='import';$('lgSub').hidden=which!=='form'}
function lgRead(){const email=$('lgEmail').value.trim(),pin=$('lgPin').value.trim();
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){lgMsg('authBadEmail');return null}
  if(!/^\d{4}$/.test(pin)){lgMsg('authPin4');return null}return{email,pin}}
function showAcct(){const u=NET.user;$('acct').hidden=!NET.signedIn;$('acctName').textContent=NET.signedIn?(u.email||''):''}
async function afterLogin(){
  showAcct();lgMsg('authLoading',1);lgBusy(true);
  try{try{localStorage.setItem('ssm-email',NET.user.email||'')}catch(e){}
    const cloud=await NET.loadSave();const local=load();
    startDM();
    if(cloud){prepStart(cloud);autoOrMake();return}
    if(local&&local.P){lgShow('import');lgMsg('');$('lgImportTxt').textContent=t('importAsk',local.name||'?',local.P.lv||1);return}
    prepStart(null);openMake()}
  catch(e){lgMsg('authNetwork')}finally{lgBusy(false)}}
function openMake(){$('ovLogin').classList.remove('on');$('ovMake').classList.add('on');lgMsg('');startRoom()}
async function lgDo(fn){lgBusy(true);lgMsg('authLoading',1);try{await fn()}catch(e){lgMsg(NET.errKey(e))}finally{lgBusy(false)}}
if(window.NET&&NET.enabled&&!adminBuild){
  $('ovMake').classList.remove('on');$('ovLogin').classList.add('on');lgShow('form');lgBusy(true);lgMsg('authLoading',1);
  try{$('lgEmail').value=localStorage.getItem('ssm-email')||''}catch(e){}
  const qs=new URLSearchParams(location.search),mode0=qs.get('mode'),code=qs.get('oobCode');
  NET.init().then(async()=>{lgBusy(false);lgMsg('');
    if(mode0==='resetPassword'&&code){
      try{const em=await NET.verifyReset(code);lgShow('reset');$('lgResetFor').textContent=t('resetFor',em);$('lgEmail').value=em}catch(e){lgShow('form');lgMsg(NET.errKey(e))}
      return}
    if(NET.signedIn)afterLogin()
    else{let g=null;try{g=localStorage.getItem('ssm-guest')}catch(e){}if(g==='1'){try{await NET.guest()}catch(e){}prepStart(load());autoOrMake()}}
  }).catch(()=>{lgBusy(false);lgMsg('authNetwork')});
  $('lgIn').onclick=()=>{const v=lgRead();if(v)lgDo(async()=>{await NET.signIn(v.email,v.pin);await afterLogin()})};
  $('lgUp').onclick=()=>{const v=lgRead();if(v)lgDo(async()=>{await NET.signUp(v.email,v.pin);await afterLogin()})};
  $('lgPin').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')$('lgIn').click()});
  $('lgEmail').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')$('lgPin').focus()});
  $('lgForgot').onclick=()=>{const email=$('lgEmail').value.trim();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){lgMsg('authBadEmail');return}
    lgDo(async()=>{await NET.sendReset(email);lgMsg('resetSent',1,email)})};
  $('lgSetPin').onclick=()=>{const a=$('lgNewPin').value.trim(),b=$('lgNewPin2').value.trim();
    if(!/^\d{4}$/.test(a)){lgMsg('authPin4');return}if(a!==b){lgMsg('pinMismatch');return}
    lgDo(async()=>{await NET.confirmReset(code,a);history.replaceState(null,'',location.pathname);lgShow('form');$('lgPin').value='';lgMsg('pinChanged',1)})};
  for(const id of['lgNewPin','lgNewPin2'])$(id).addEventListener('keydown',e=>e.stopPropagation());
  $('lgGuest').onclick=()=>{lgDo(async()=>{try{localStorage.setItem('ssm-guest','1')}catch(e){}try{await NET.guest()}catch(e){}prepStart(load());autoOrMake()})};
  $('lgImpYes').onclick=()=>{const l=load();prepStart(l);NET.queueSave(l);NET.flush();lgShow('form');autoOrMake()};
  $('lgImpNo').onclick=()=>{prepStart(null);lgShow('form');openMake()};
  $('acctOut').onclick=async()=>{try{localStorage.removeItem('ssm-guest')}catch(e){}try{await NET.flush()}catch(e){}try{if(room&&room.leave)room.leave()}catch(e){}await NET.signOut();location.reload()};
  addEventListener('visibilitychange',()=>{if(document.hidden)NET.flush()});
}

// Local developer test mode; no production save or multiplayer access.
function setupAdmin(){
  $('admGate').hidden=true;
  $('bAdmin').textContent=adminText('관리자 캐릭터 시작','Start test character');$('adminTravel').textContent=adminText('관리자 · 맵 이동 (N)','Test mode · Maps (N)');
  $('bAdmin').hidden=false; $('bMake').hidden=true; $('bCont').hidden=true;
  $('bAdmin').onclick=()=>{
    admin=true; name=adminText('관리자','Admin'); P.rank=0; P.lv=1;
    $('ovMake').classList.remove('on'); $('adminTravel').hidden=false;
    syncAdminTouch();enterMap('isle'); mode='play'; cv.focus();
  };
  $('adminTravel').onclick=()=>{if(admin&&mode==='play')flow(adminMaps)};
  $('adminExit').hidden=false;$('adminExit').textContent=adminText('관리자 모드 끄기','Exit test mode');
  $('adminExit').onclick=()=>{try{sessionStorage.removeItem('ssm-admin')}catch(e){}if(location.pathname.endsWith('/admin.html'))location.href=location.href.replace(/admin\.html.*$/,'index.html');else location.reload()};
  syncAdminTouch();
}
if(adminBuild)setupAdmin();
else{
  // 숨은 관리자 입구: 시작 화면의 제목이나 '나의 캐릭터 만들기'를 3초 안에 5번 누르기
  let taps=[];const openGate=()=>{if(!$('ovMake').classList.contains('on'))return;const r=$('admGate');r.hidden=false;$('admMsg').textContent='';$('admCode').value='';$('admCode').focus();r.scrollIntoView({block:'nearest'})};
  const tap=()=>{const n=Date.now();taps=taps.filter(x=>n-x<3000);taps.push(n);if(taps.length>=5){taps=[];openGate()}};
  document.querySelector('h1').addEventListener('click',tap);document.querySelector('#ovMake h2').addEventListener('click',tap);
  const tryCode=()=>{if($('admCode').value.trim()===ADMIN_CODE){adminBuild=true;try{sessionStorage.setItem('ssm-admin','1')}catch(e){}setupAdmin()}else{$('admMsg').textContent=adminText('코드가 달라요','Wrong code')}};
  $('admGo').addEventListener('click',tryCode);$('admCode').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')tryCode()});
}

async function adminMaps(){
  const groups=[[adminText('시작 · 훈련','Start · Training'),['isle','isle_f','town','field','sunjang','field2']]];
  for(const ct of WORLD)for(const co of ct.cs){const ids=[];for(const y of co.camps){if(!y.map||!MAPS[y.map])continue;ids.push(y.map);for(const [id,m] of Object.entries(MAPS))if(id!==y.map&&m.town===y.map)ids.push(id)}
    if(ids.length)groups.push([`${C().world[co.id]||co.id}`,ids])}
  const seen=new Set(groups.flatMap(x=>x[1])),rest=Object.keys(MAPS).filter(id=>!seen.has(id));if(rest.length)groups.push([adminText('기타','Other'),rest]);
  const tag=id=>MAPS[id].safe?adminText('마을','Town'):adminText('사냥터','Field');
  $('dlgP').innerHTML=`<h2>${esc(adminText('관리자 · 맵 점검','Developer · Map inspection'))}</h2><p class="ref">${esc(adminText('레벨과 양육 조건 없이 바로 이동해요. 지금 위치: ','Jump anywhere without requirements. Now: '))}<b>${esc(mapName(P.map))}</b></p>
   <div class="admMaps">${groups.map(([h,ids])=>`<section><h3>${esc(h)}</h3><div>${ids.map(id=>`<button class="btn${id===P.map?' main':''}" data-m="${id}">${esc(mapName(id))}<small>${esc(tag(id))}</small></button>`).join('')}</div></section>`).join('')}</div>
   <div class="row"><button class="btn" data-m="world">${esc(adminText('🌏 세계지도 열기','🌏 Open world map'))}</button><button class="btn" id="admX">${esc(t('close'))}</button></div>`;
  const pick=await new Promise((res,rej)=>{$('admX').onclick=()=>rej('stop');$('dlgP').querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>res(b.dataset.m));$('admX').focus()});
  if(pick==='world'){await worldMap(P.map);return}
  enterMap(pick);
}

// ================= 대화 엔진 =================
let stats={miss:0},flowTok=0,dlgFace=null;
let dlgFaceNext=null;
function flow(fn,...a){const tok=++flowTok;dlgFace=dlgFaceNext;dlgFaceNext=null;mode='dlg';clearKeys();$('ovDlg').classList.add('on');stats={miss:0};
  Promise.resolve().then(()=>fn(...a)).catch(e=>{if(e!=='stop')console.error(e)}).finally(()=>{if(tok===flowTok){$('ovDlg').classList.remove('on');dlgFace=null;if(P.hp>0)mode='play';cv.focus()}})}
function step(o){return new Promise((res,rej)=>{
  const opts=o.opts?(o.keep?o.opts:shuffle(o.opts)):null;
  const inner=`${o.who?`<p class="who">${esc(o.who)}</p>`:''}${o.title?`<h2>${esc(o.title)}</h2>`:''}${o.npc?`<div class="npc">${o.npc}</div>`:''}${o.body||''}${o.q?`<p><b>${esc(o.q)}</b></p>`:''}
   ${opts?`<div class="opts">${opts.map((x,i)=>`<button class="btn" data-o="${i}">${esc(x.t)}</button>`).join('')}</div>`:''}
   <div class="fb" id="sfb"></div><div class="row">${o.noStop?'':`<button class="btn" id="sX">${esc(o.stopLabel||t('stop'))}</button>`}${opts?'':`<button class="btn main" id="sN">${esc(o.btn||t('next'))}</button>`}</div>`;
  $('dlgP').innerHTML=dlgFace?`<div class="npcwin"><div class="por"><canvas width="96" height="112"></canvas><span>${esc(dlgFace.name)}</span></div><div class="npcbody">${inner}</div></div>`:inner;
  if(dlgFace){const pc=$('dlgP').querySelector('.por canvas').getContext('2d');pc.save();pc.scale(1.9,1.9);drawChar(pc,25.3,57,dlgFace.look,1,0,{book:!!dlgFace.book,bib:dlgFace.bib||''});if(dlgFace.jesus)jesusSash(pc,25.3,57,1);pc.restore()}
  const x=$('sX');if(x)x.onclick=()=>rej('stop');
  const n=$('sN');if(n){n.onclick=()=>res(true);n.focus()}
  $('dlgP').querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const c=opts[+b.dataset.o];
    if(c.ok)res(c);else{stats.miss++;$('sfb').textContent=c.fb||t('tryAgain');b.disabled=true}});
  const f=$('dlgP').querySelector('[data-o]');if(f)f.focus();
})}
// Q(question, ok, [bad...], fb) — bad may be a string or {t,fb}
const Q=(q,ok,bad,fb)=>({q,opts:[{t:ok,ok:1},...bad.map(b=>typeof b==='string'?{t:b,fb}:{t:b.t,fb:b.fb||fb})]});
const QQ=(o,fb)=>Q(o.q,o.ok,o.bad,o.fb||fb);
const npcLine=(n,s)=>`<b>${esc(n)}</b> · ${esc(s)}`;
const list=a=>`<ul>${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
function lawCard(i){const l=C().laws[i];return `<div class="card"><b>${esc(t('lawN',i+1))} · ${esc(l.head)}</b><p>${esc(l.body)}</p><p class="ref">${l.refs.map(esc).join(' · ')}</p></div>`}
function fourCard(i){const f=C().four[i];return `<div class="card four">${fourIcon(i)}<div><b>${esc(f.head)}</b><p>${esc(f.body)}</p><p class="ref">${esc(f.ref)}</p></div></div>`}
function fourIcon(i){const s=['<path d="M30 52 C8 36 6 18 18 12 C25 9 30 14 30 18 C30 14 35 9 42 12 C54 18 52 36 30 52Z" fill="#e04a6a"/>',
 '<path d="M10 30 H26 M34 30 H50" stroke="#3a2414" stroke-width="7" stroke-linecap="round"/><circle cx="30" cy="30" r="3" fill="#3a2414"/>',
 '<path d="M30 8 V52 M16 22 H44" stroke="#c4521f" stroke-width="8" stroke-linecap="round"/>',
 '<path d="M22 22 C22 10 40 10 40 22 C40 30 30 30 30 38" stroke="#3d8bff" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="30" cy="48" r="4" fill="#3d8bff"/>'][i];
 return `<svg viewBox="0 0 60 60" width="56" height="56" aria-hidden="true">${s}</svg>`}
function circlesSVG(three){
  const c=(x,label,throne,cross,cap)=>`<g transform="translate(${x},0)"><circle cx="60" cy="60" r="50" fill="#fff" stroke="#8a5a32" stroke-width="3"/>
   <rect x="38" y="40" width="44" height="26" rx="4" fill="#f0d9b5"/><text x="60" y="58" text-anchor="middle" font-size="12" fill="#3a2414">${esc(throne)}</text>
   ${cross?`<path d="M${cross[0]} ${cross[1]-10}v22M${cross[0]-7} ${cross[1]-3}h14" stroke="#c4521f" stroke-width="4"/>`:''}
   ${[[30,90],[60,98],[90,90],[25,60]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="${cap}"/>`).join('')}
   <text x="60" y="128" text-anchor="middle" font-size="12" fill="#3a2414">${esc(label)}</text></g>`;
  const u=C().ui;
  if(three)return `<svg viewBox="0 0 390 136" width="100%" role="img" aria-label="${esc(u.threeKinds)}">${c(0,u.natural,u.self,[115,20],'#c94a4a')}${c(135,u.spiritual,u.christ,null,'#3fae6a')}${c(270,u.carnal,u.self,[90,70],'#e0a040')}</svg>`;
  return `<svg viewBox="0 0 270 136" width="100%" role="img" aria-label="${esc(u.twoCircles)}">${c(0,u.selfLife,u.self,[115,20],'#c94a4a')}${c(150,u.christLife,u.christ,null,'#3fae6a')}</svg>`;
}

// ================= 튜토리얼 =================
async function tutorial(){
  await step({title:t('tutTitle'),body:`<p>${esc(t('tutBody1',name))}</p><p>${esc(t('tutBody2'))}</p>`,stopLabel:t('skip')});
  for(let i=0;i<4;i++)await step({who:t('lawN',i+1),body:lawCard(i)+(i===3?circlesSVG():''),stopLabel:t('skip')});
  const r=await step({title:t('decideTitle'),body:`<div class="card"><p>${esc(C().prayer)}</p></div>`,q:t('desireQ'),keep:1,noStop:1,
    opts:[{t:t('acceptNow'),ok:1,v:1},{t:t('thinkMore'),ok:1,v:0}]});
  if(r.v){P.rank=Math.max(P.rank,1);gain(5);say('newLifeStart');fx.push({ring:1,x:P.x+15,y:P.y+24,life:40});
    await step({title:t('afterTitle'),body:`<div class="card">${list(C().five)}</div><p>${esc(t('afterNext'))}</p>`,btn:t('startAdv'),noStop:1})}
  else say('askGuideLater');
  save();
}

// ================= 전도 (사영리 / THE FOUR) =================
async function evangelize(npc,key){const comp=P.decl[key]?null:await pickCompanion();await companionStart(comp);const r=await evangelizeCore(npc,key);await companionEnd(comp);return r}
async function evangelizeCore(npc,key){
  const pe=PERSONA[npc.id],cp=C().persona[npc.id],again=!!P.decl[key],nm=npcN(npc.id),u=C().ui,ev=C().ev;
  const who=t('evWho',nm);
  await step({who,body:`<p class="ref">${esc(cp.bio)}</p>`,npc:npcLine(nm,again?ev.again:(cp.hi||ev.hello))});
  let tool='laws';
  if(!again){
    await step({who,...QQ(ev.intro)});
    await step({who,...QQ(ev.smalltalk)});
    const op=ev.opens[(Math.random()*ev.opens.length)|0];  // 상대 이야기에서 다리를 놓는 여러 가지 열기
    await step({who,npc:npcLine(nm,op.r),...QQ({...ev.positive,ok:op.ok})});
    if(!pe.heard){const r=await step({who,q:ev.toolQ,keep:1,opts:[{t:ev.toolLaws,ok:1,v:'laws'},{t:ev.toolFour,ok:1,v:'four'}]});tool=r.v}
  }
  if(pe.heard&&!again){
    await step({who,npc:npcLine(nm,ev.heardSay),...QQ(ev.heard)});
    await step({who,npc:npcLine(nm,ev.heardReply)});
  }
  if(!again)await step({who,...QQ(tool==='four'?ev.howFour:ev.howLaws)});
  if(tool==='laws'&&!again)await step({who,...QQ({q:dL('책자를 펴고 가장 먼저 할 말은?','You open the booklet. What do you say first?'),ok:`“${C().laws[0].head}.”`,bad:[dL('“사람은 누구나 죄인이에요. 그래서 회개해야 해요.”','“Everyone is a sinner, so you need to repent.”'),dL('“혹시 교회 다니세요?”','“Do you go to church?”')],fb:dL('4영리는 긍정적인 말로 시작해요. 제1원리를 그대로 읽어요.','The Four Spiritual Laws begin with good news. Read Law 1 just as it is written.')})});
  for(let i=0;i<4;i++){
    await step({who,body:`<p>${esc(t('readTogether'))}</p>${tool==='four'?fourCard(i):lawCard(i)}`});
    if(pe.interrupt&&pe.interrupt.at===i&&!again)await step({who,npc:npcLine(nm,C().apol[pe.interrupt.a].q),...QQ(ev.interrupt)});
    if(pe.quiet===i&&!again)await step({who,npc:npcLine(nm,ev.silent),...QQ(ev.quiet)});
  }
  if(pe.interrupt&&!again){const ap=C().apol[pe.interrupt.a];
    await step({who,npc:npcLine(nm,ev.backToQ),q:t('answerQ',ap.q),opts:[{t:ap.a,ok:1},...ev.apolBad.map(b=>({t:b,fb:ev.apolFb}))]});}
  if(tool==='laws'){
    const cA=ev.circleAns[pe.circle];
    await step({who,body:circlesSVG(),q:ev.circleQ,btn:t('ask')});
    if(pe.circle==='right')await step({who,npc:npcLine(nm,cA),...QQ(ev.rightCircle)});
    else{
      await step({who,npc:npcLine(nm,cA),...QQ(ev.leftCircle)});
      if(pe.want==='left'&&!again)await step({who,npc:npcLine(nm,ev.wantLeft),...QQ(ev.wantLeftQ)});
      else await step({who,npc:npcLine(nm,ev.wantRight),body:`<p>${esc(t('keepReading'))}</p>`});
    }
  }else{
    await step({who,body:fourCard(3),q:ev.fourChooseQ,btn:t('ask')});
    await step({who,npc:npcLine(nm,ev.fourReply[pe.circle==='right'?1:0]),body:`<p>${esc(ev.fourPrayerIntro)}</p>`});
  }
  await step({who,body:`<p>${esc(t('readPrayer'))}</p><div class="card"><p>${esc(C().prayer)}</p></div>`});
  if(pe.circle==='right'&&!again&&tool==='laws'){
    await step({who,...QQ(ev.everTrusted)});
    await step({who,npc:npcLine(nm,ev.neverTrusted)});
  }
  await step({who,...QQ(ev.desire)});
  const dec=!admin&&Math.random()<(again?DECLINE_AGAIN:DECLINE[pe.pray]);
  const ans=dec?'no2':(admin||again)?'yes':pe.pray==='no2'?'no':pe.pray;
  if(ans!=='yes'){
    await step({who,npc:npcLine(nm,ev.notYet),...QQ(ev.notYetQ)});
    await step({who,body:`<div class="card"><b>${esc(ev.ifReceive)}</b>${list(C().fiveFuture)}</div>`,q:ev.nowKnowQ,btn:t('ask')});
    if(ans==='no2'){
      await step({who,npc:npcLine(nm,ev.notToday),...QQ(ev.declineQ)});
      P.decl[key]=now();const e=20*(MAPS[P.map].lvl?2:1);gain(e);const pd=countShare(key);save();
      await step({title:t('successTitle'),body:`<p>${esc(t('successBody',nm))}</p><p>${esc(t('prayList',nm))}</p>${practiceLine(pd)}<p class="ref">EXP +${e}</p>`,btn:t('prayWait'),noStop:1});
      return;
    }
  }
  await step({who,npc:npcLine(nm,ev.wantPray),...QQ(ev.prayHow)});
  await step({who,npc:npcLine(nm,ev.noFeeling),...QQ(ev.assure)});
  await step({who,...QQ(ev.closing)});
  await newConv(key,'seek',nm,70);
}
function practiceLine(done){if(P.rank>=2)return '';return `<p class="cos">${esc(done?t('practiceDone'):t('practiceN',Math.min(P.evk.length,EV_NEED),EV_NEED))}</p>`}
async function newConv(key,kind,nm,base){
  delete P.decl[key];P.conv.push({k:key,fu:0,t:now(),kind,careAt:P.careClock||0,coach:0,pr:0,wd:0,ev:0});const pd=countShare(key);
  const f=MAPS[P.map].lvl?2:1,e=Math.max(20,base-stats.miss*5)*f;gain(e);P.stars+=30*f;save();
  await step({title:t(kind==='seek'?'newConvTitle':'newPartnerTitle'),body:`<p>${esc(t(kind==='seek'?'newConvBody':'newPartnerBody',nm))}</p><p>${esc(t(P.rank>=4?'fuReady':'fuAfterMD'))}</p><p class="ref">EXP +${e} · ${esc(t('starsN',30*f))}${stats.miss?' · '+esc(t('missN',stats.miss)):' · '+esc(t('perfect'))}</p>${practiceLine(pd)}`,btn:t('goTogether'),noStop:1});
  await promote();
}

// ================= 성령충만 =================
async function sfl(npc,key){
  const cp=C().persona[npc.id],nm=npcN(npc.id),who=t('sflWho',nm),s=C().sfl;
  await step({who,body:`<p class="ref">${esc(cp.bio)}</p>`,npc:npcLine(nm,cp.hi||s.hello)});
  await step({who,...QQ(s.open)});
  await step({who,body:`<p>${esc(s.threeIntro)}</p>${circlesSVG(1)}`,q:s.whichQ,btn:t('ask')});
  await step({who,npc:npcLine(nm,s.carnalAns),...QQ(s.reply)});
  await step({who,...QQ(s.how)});
  let left=C().sflSteps.slice();
  for(let i=0;i<4;i++){const r=await step({who,q:t('sflStepQ',i+1),opts:left.map(x=>({t:x,ok:x===C().sflSteps[i],fb:s.stepFb}))});left=left.filter(x=>x!==r.t)}
  if(!admin&&Math.random()<(P.decl[key]?DECLINE_SFL_AGAIN:DECLINE_SFL)){
    await step({who,body:`<p>${esc(s.prayIntro)}</p><div class="card"><p>${esc(C().sflPrayer)}</p></div>`,npc:npcLine(nm,s.notNow),btn:t('ok')});
    P.decl[key]=now();const e=20*(MAPS[P.map].lvl?2:1);gain(e);const pd=countShare(key);save();
    await step({title:t('successTitle'),body:`<p>${esc(t('sflDeclBody',nm))}</p><p>${esc(t('prayList',nm))}</p>${practiceLine(pd)}<p class="ref">EXP +${e}</p>`,btn:t('prayWait'),noStop:1});return}
  await step({who,body:`<p>${esc(s.prayIntro)}</p><div class="card"><p>${esc(C().sflPrayer)}</p></div>`,npc:npcLine(nm,s.wantPray),btn:t('prayTogether')});
  await step({who,npc:npcLine(nm,s.fallAgain),...QQ(s.breath)});
  await step({who,...QQ(s.closing)});
  await newConv(key,'sfl',nm,60);
}

// ================= 양육 순모임 (새 생활의 시작 6강) =================
// Phase 4: pastoral gameplay, separate from the source lessons.
const dL=(ko,en)=>lang==='ko'?ko:en;
function discipleCare(c){return Math.max(0,Math.min(100,100-Math.floor(Math.max(0,(P.careClock||0)-(c.careAt??(P.careClock||0)))/36000)*(job('campus')?8:15)));}
function touchCare(c){c.careAt=P.careClock||0;save();}
function discipleStyle(c){return Array.from(c.k).reduce((a,x)=>a+x.charCodeAt(0),0)%6;}
async function careMeeting(npc,c,preview=false){const nm=npcN(npc.id);await step({who:nm,npc:npcLine(nm,dL('요즘 조금 지쳐서 쉬고 싶어요.','I have been tired lately and need a little rest.')),keep:1,opts:[{t:dL('안부를 묻고 들어주기','Check in and listen'),ok:1},{t:dL('함께 기도하기','Pray together'),ok:1},{t:dL('격려 쪽지 전하기','Share a note of encouragement'),ok:1}]});if(!preview)touchCare(c);await step({who:nm,npc:npcLine(nm,dL('기억해 줘서 고마워요. 다음에 다시 만나요!','Thank you for remembering me. See you next time!')),btn:t('ok'),noStop:1});}
async function discipleCheckIn(nm,c){
  const styles=C().followUpPractice.checkIns;
  const style=styles[discipleStyle(c)%styles.length];
  const styleTitle=dL('근황 나누기','Catch up');
  const opening=dL('이번 주 어떻게 지냈어요?','How’s your week been?');
  const dialogue=`<p><b>${esc(dL('나','You'))}</b> · ${esc(opening)}</p><p>${npcLine(nm,style.open)}</p>`;
  const response=await step({who:nm,title:styleTitle,npc:dialogue,keep:1,opts:[
    {t:style.ask,ok:1,v:'ask'},
    {t:dL('말씀 공부로 넘어가기','Move on to Bible study'),ok:1}
  ]});
  if(response.v==='ask')await step({who:nm,title:styleTitle,npc:npcLine(nm,style.reply)});
}
async function lessonActivity(who,k,L){const prompts=[['이번 주에 기억하고 싶은 말씀이나 생각을 하나 나눠요.','Share one verse or thought you want to remember this week.'],['기도 제목 한 가지를 함께 나눠요.','Share one prayer request together.'],['오늘 배운 내용을 생활 속에서 실천할 한 가지를 골라요.','Choose one way to practise today’s lesson.'],['순원이 이해하기 어려웠던 부분을 다시 이야기해요.','Revisit something your disciple found difficult.'],['관찰 → 해석 → 적용','Observation → interpretation → application'],['ACTS 기도 연습','ACTS prayer practice']];
 const [ko,en]=prompts[k];await step({who,title:dL(ko,en),body:`<p class="ref">📚 ${esc(L.hw)}</p>`,btn:dL('함께 나누기','Share together')});
 if(k<4){
   const practice=C().followUpPractice.guided[k];
   const response=await step({who,q:practice.question,keep:1,opts:[
     {t:dL('먼저 순원의 답을 듣기','Listen to your disciple'),ok:1},
     {t:dL('순원이 답을 어려워해요','My disciple is unsure'),ok:1,v:'hint'}
   ]});
   if(response.v==='hint')await step({who,q:practice.rephrase,body:`<p>${esc(practice.hint)}</p>`});
   await step({who,body:`<div class="card"><p>${esc(practice.answer)}</p><p>${esc(practice.action)}</p></div>`});
 }
 if(k===4)await scriptureActivity(who);
 if(k===5)await prayerActivity(who);
}
async function scriptureActivity(who){
  const exercise=C().followUpPractice.scripture;
  await step({who,title:exercise.exampleTitle,body:`<p>${esc(exercise.example)}</p>`});
  for(const prompt of exercise.questions){
    const body=`<div class="card"><b>${esc(exercise.passage)}</b><p>${esc(exercise.summary)}</p></div>`;
    const answer=await step({who,title:prompt.title,q:prompt.question,body,keep:1,opts:[
      {t:prompt.answer,ok:1},
      {t:dL('잘 모르겠어요','I’m not sure'),ok:1,v:'hint'}
    ]});
    if(answer.v==='hint')await step({who,title:prompt.title,q:prompt.question,body:`${body}<div class="card">${esc(prompt.hint)}</div>`,btn:prompt.answer});
  }
  const action=await step({who,title:exercise.apply,keep:1,opts:exercise.actions.map(action=>({t:action,ok:1}))});
  const time=await step({who,title:exercise.plan,body:`<div class="card">${esc(action.t)}</div><p>${esc(exercise.schedule)}</p>`,
    opts:exercise.times.map(time=>({t:time,ok:1}))});
  await step({who,title:exercise.quietTime,body:`<div class="card">${esc(action.t)} · ${esc(time.t)}</div><p>${esc(exercise.practice)}</p>`,btn:t('continue')});
}
async function prayerActivity(who){
  const prayer=C().followUpPractice.prayer;
  const card=(ref,body)=>`<p class="ref">${esc(ref)}</p><div class="card">${esc(body)}</div>`;
  await step({who,title:prayer.title,body:`<p>${esc(prayer.intro)}</p>`});
  await step({who,title:prayer.praise,body:card(prayer.praiseRef,prayer.praisePrompt),btn:prayer.prayed});
  await step({who,title:prayer.confession,body:`${card(prayer.confessionRef,prayer.confessionPrompt)}<div class="prayerPaper" aria-hidden="true"></div>`,btn:prayer.tear});
  await step({who,title:prayer.confession,body:`<div class="prayerPaper torn" aria-hidden="true"></div><p>${esc(prayer.forgiven)}</p>`});
  await step({who,title:prayer.thanks,body:`<p class="ref">${esc(prayer.thanksRef)}</p>${list(prayer.reflections)}`,btn:prayer.prayed});
  await step({who,title:prayer.requests,body:card(prayer.requestsRef,prayer.requestsPrompt),btn:prayer.prayed});
  await step({who,title:prayer.close,body:`<p>${esc(prayer.closePrompt)}</p>`,btn:t('continue')});
}
async function coachDisciple(npc,c,preview=false){const nm=npcN(npc.id),n=c.coach||0;if(!preview&&!admin&&n===0&&!togetherDone(c)){await step({who:nm,npc:npcLine(nm,dL('순장으로 자라기 전에 기도·말씀·전도를 저 혼자서도 할 수 있게 함께해 주세요!','Before I grow as an MD, help me pray, recite the Word and share on my own!')),body:tgBadges(c)+`<p class="ref">${esc(dL('기도·말씀은 순모임에서, 전도는 동행 전도와 “혼자 전도하기”로 자라요.','Prayer and Word grow in your meetings; sharing grows through going together and “Share on their own”.'))}</p>`,btn:t('ok'),noStop:1});return}const titles=[['훈련을 향한 첫걸음','A first step toward training'],['복음 전하기 연습','Practise sharing the gospel'],['순모임 인도 연습','Practise leading a meeting']];if(n>=3){await step({who:nm,npc:npcLine(nm,dL('이제 저도 순장으로 섬기고 있어요!','I am serving as an MD now!')),btn:t('ok')});return}if(!admin&&c.coachAt!=null&&(P.careClock||0)-c.coachAt<1800){await step({who:nm,body:`<p>${esc(dL('배운 것을 실천하고 다음에 다시 만나요.','Let me practise before our next meeting.'))}</p>`,btn:t('ok')});return}await step({who:nm,title:dL(...titles[n]),body:`<p>${esc(dL('순원이 스스로 배우고 실천하도록 격려해요.','Encourage your disciple to learn and practise independently.'))}</p>`});if(n===0){await step({who:nm,title:dL('순장의 삶으로 초대하기','Invite them to the life of an MD'),body:inviteCard(nm,name,dL(`${nm.split(' ').pop()}, 이제 너도 순장의 삶으로 초대하고 싶어.`,`${nm.replace(/\s*\(.*\)$/,'')}, I want to invite you into the life of an MD.`)),btn:dL('초대장 건네기','Hand over the invitation'),noStop:1});const R=C().ui.mdCallReplies||[];if(R.length)await step({who:nm,npc:npcLine(nm,R[Math.random()*R.length|0]),btn:t('next'),noStop:1});}await step({who:nm,...QQ(n===1?C().fuDp.mid[3]:n===2?C().fuDp.mid[0]:C().fuDp.open)});c.coach=n+1;c.coachAt=P.careClock||0;if(!preview){touchCare(c);gain(25);save();}await step({who:nm,title:dL('코칭 완료','Coaching complete'),body:`<p>${c.coach}/3</p>`,btn:t('ok'),noStop:1});}

// ================= ML 이후: 영적 4세대 · 가계도 · 파송 · 캠퍼스 부흥 =================
const HELP_GAP=10800,NEWS_GAP=36000;
const G4N=()=>lang==='ko'?['서윤','지호','하린','도윤','예린','시우','나은','준서']:['Lerato','Thabo','Naledi','Sipho','Grace','Kagiso','Amahle','Daniel'];
const short=n=>String(n).split(' ').pop().replace(/\s*\(.*\)$/,'');
function g3Prog(c,key){return ((c.g3p||{})[key])|0}
function helpTarget(c){return (c.coach||0)>=3?(c.g3||[]).find(k=>g3Prog(c,k)<3):null}
async function helpGen3(c){const cn=npcName(c.k),key=helpTarget(c);if(!key)return;const gn=npcName(key),n=g3Prog(c,key);
  if(!admin&&c.helpAt!=null&&(P.careClock||0)-c.helpAt<HELP_GAP){await step({who:cn,npc:npcLine(cn,dL(`지난번에 코칭해 주신 대로 ${short(gn)}와 해 보고 있어요. 조금 있다가 또 이야기해요!`,`I am trying what you coached me with ${short(gn)}. Let us talk again a bit later!`)),btn:t('ok'),noStop:1});return}
  const S=[
   {q:dL(`제 순원 ${short(gn)}가 순모임에 자꾸 늦어요. 어떻게 하죠?`,`My disciple ${short(gn)} keeps coming late. What should I do?`),ok:dL('혼내기 전에 먼저 안부를 묻고 사정을 들어 보라고 코칭한다','Coach them to ask how they are and listen first, before correcting'),bad:[dL('늦으면 순모임을 취소하라고 한다','Tell them to cancel when they are late'),dL('내가 대신 그 순원을 맡겠다고 한다','Offer to take over that disciple')]},
   {q:dL(`${short(gn)}에게 전도를 가르쳐 주고 싶어요.`,`I want to teach ${short(gn)} to share the gospel.`),ok:dL('네가 배운 것처럼 동행 전도부터 — 먼저 보여 주고, 함께 하고, 혼자 하게 하라고 한다','Like you learned: go together — show first, then do it together, then let them go alone'),bad:[dL('전도 책을 주고 혼자 읽게 하라고 한다','Give them a book to read alone'),dL('아직 이르니 나중에 하라고 한다','Say it is too early')]},
   {q:dL(`${short(gn)}도 순장이 되고 싶대요!`,`${short(gn)} wants to become an MD too!`),ok:dL('디모데후서 2:2처럼 충성된 사람에게 맡기고, 순장의 삶으로 초대해 주라고 한다','Like 2 Timothy 2:2, entrust them and invite them into the life of an MD'),bad:[dL('아직 부족하니 기다리게 하라고 한다','Tell them to wait because they are not ready'),dL('네가 계속 다 해 주라고 한다','Tell them to keep doing everything for them')]}];
  await step({who:cn,title:dL('🌿 순원의 순모임 돕기','🌿 Coach your MD'),body:`<p class="ref">${esc(dL(`${cn}가 ${short(gn)}를 양육하고 있어요 (${n}/3). 나는 순장을 코칭해요.`,`${cn} is following up ${short(gn)} (${n}/3). You coach the MD.`))}</p>`,npc:npcLine(cn,S[n].q),...QQ({q:dL('어떻게 코칭할까요?','How do you coach?'),ok:S[n].ok,bad:S[n].bad})});
  c.g3p={...(c.g3p||{}),[key]:n+1};c.helpAt=P.careClock||0;gain(30);save();
  if(n+1<3){await step({who:cn,npc:npcLine(cn,dL('감사해요! 해 보고 다시 말씀드릴게요.','Thank you! I will try it and tell you how it goes.')),btn:t('amen'),noStop:1});return}
  const g4=G4N()[Math.random()*G4N().length|0];c.g4=[...(c.g4||[]),g4];const first=!P.fourGenerations;P.fourGenerations=true;if(first)P.stars+=100;save();fx.push({ring:1,x:P.x+15,y:P.y+24,life:40});
  await step({who:cn,npc:npcLine(cn,dL(`소식이 있어요! ${short(gn)}가 친구 ${g4}에게 복음을 전했는데, ${g4}가 예수님을 영접했대요!`,`Great news! ${short(gn)} shared the gospel with a friend, ${g4}, and ${g4} received Christ!`)),btn:t('next'),noStop:1});
  await step({title:dL('🌳 영적 4세대','🌳 Four spiritual generations'),body:`<div class="genChain">${[name,short(cn),short(gn),g4].map((x,i)=>`<span><small>${i+1}${dL('세대','')}${lang==='en'?['st','nd','rd','th'][i]+' gen':''}</small>${esc(x)}</span>`).join('<i>→</i>')}</div><div class="card vCard"><p>${esc(dL('또 네가 많은 증인 앞에서 내게 들은 바를 충성된 사람들에게 부탁하라 그들이 또 다른 사람들을 가르칠 수 있으리라','And the things you have heard me say in the presence of many witnesses entrust to reliable people who will also be qualified to teach others.'))}</p><p class="ref">${esc(dL('디모데후서 2:2','2 Timothy 2:2'))}</p></div>${first?`<p class="ref">${esc(dL('업적 달성! ★+100','Achievement unlocked! ★+100'))}</p>`:''}`,btn:t('amen'),noStop:1})}
// 파송
function campusList(){const o=[];for(const ct of WORLD)for(const co of ct.cs)for(const y of co.camps)if(y.map&&MAPS[y.map])o.push(y.map);return [...new Set(o)]}
async function sendDisciple(c){const cn=npcName(c.k),here=c.k.split(':')[0],opts=campusList().filter(m=>m!==here);
  const r=await step({title:dL('✈️ 순원 파송','✈️ Send your disciple'),body:`<p class="ref">${esc(dL(`${cn}를 어느 캠퍼스로 보낼까요? 파송된 순원은 그곳에서 순을 세우고, 가끔 열매 소식을 보내와요.`,`Where will you send ${cn}? They will raise up disciples there and send news of fruit.`))}</p>`,keep:1,noStop:1,opts:[...opts.map(m=>({t:mapName(m),ok:1,v:m})),{t:t('cancel'),ok:1,v:''}]});
  if(!r||!r.v)return;c.sent=r.v;c.sentAt=c.newsAt=P.careClock||0;gain(50);save();
  await step({title:dL('파송식','Sending'),body:`<div class="card vCard"><p>${esc(dL('이에 금식하며 기도하고 두 사람에게 안수하여 보내니라','So after they had fasted and prayed, they placed their hands on them and sent them off.'))}</p><p class="ref">${esc(dL('사도행전 13:3','Acts 13:3'))}</p></div><p>${esc(dL(`${cn}가 ${mapName(r.v)}(으)로 파송되었어요. 세계지도에서 🌸로 볼 수 있어요.`,`${cn} has been sent to ${mapName(r.v)}. Look for 🌸 on the world map.`))}</p>`,btn:t('amen'),noStop:1})}
function fruitNews(){const now2=P.careClock||0,c=P.conv.find(x=>x.sent&&now2-(x.newsAt||0)>=NEWS_GAP);if(!c)return;c.newsAt=now2;c.fruit=(c.fruit|0)+1;
  const cn=short(npcName(c.k)),cm=mapName(c.sent),L=lang==='ko'?[`📮 ${cn} 소식: ${cm}에서 새 친구 둘과 순모임을 시작했어요!`,`📮 ${cn} 소식: ${cm}에서 LTC를 함께 들을 친구들이 생겼어요!`,`📮 ${cn} 소식: ${cm}의 순원이 처음으로 친구에게 4영리를 읽어 줬대요!`]:[`📮 News from ${cn}: two new friends started follow-up in ${cm}!`,`📮 News from ${cn}: friends in ${cm} are joining NLTC!`,`📮 News from ${cn}: a disciple in ${cm} read the booklet to a friend for the first time!`];
  msg=L[(c.fruit-1)%L.length];msgT=300;gain(20);save()}
// 캠퍼스 부흥
function isAway(map,id){return P.conv.some(c=>c.sent&&c.k===map+':'+id&&c.sent!==map)}
function campusFriends(m){return ((MAPS[m]||{}).npcs||[]).filter(n=>PERSONA[n.id])}
function revival(m){const fr=campusFriends(m);if(!fr.length)return null;const reached=fr.filter(n=>{const k=m+':'+n.id;return P.evk.includes(k)||convOf(k)||g3Of(k)}).length,sent=P.conv.filter(c=>c.sent===m).length;return {a:Math.min(fr.length,reached+sent+(job('civic')&&reached?1:0)),b:fr.length}}
function revivalTag(m){const r=revival(m);if(!r)return '';return r.a>=r.b?' 🌿':` · 🌱 ${r.a}/${r.b}`}
function bloomCheck(){const base=MAPS[P.map]&&MAPS[P.map].town||P.map,r=revival(base);if(!r||r.a<r.b)return;P.bloom=P.bloom||{};if(P.bloom[base])return;P.bloom[base]=1;P.stars+=50;gain(60);save();
  msg=dL(`🌿 ${mapName(base)}에 푸르고 푸른 그리스도의 계절이 오고 있어요! ★+50`,`🌿 A green, green season of Christ is coming to ${mapName(base)}! ★+50`);msgT=360;for(let i=0;i<24;i++)fx.push({x:P.x+15+(Math.random()-.5)*360,y:P.y-Math.random()*160,txt:['🌿','🌸','🍃'][i%3],life:90+i*3,info:1})}
function bloomPetals(){const base=MAPS[P.map]&&MAPS[P.map].town||P.map;if(!P.bloom||!P.bloom[base])return;if(tk%45===0)fx.push({x:P.x+15+(Math.random()-.5)*700,y:GROUND-10-Math.random()*40,txt:['🌿','🌸','🍃'][(Math.random()*3)|0],life:110,info:1})}
// 가계도
function treeTab(){const node=(cls,ttl,sub)=>`<div class="tn ${cls}"><b>${esc(ttl)}</b>${sub?`<small>${esc(sub)}</small>`:''}</div>`;
  if(!P.conv.length)return `<p class="ref">${esc(dL('아직 순원이 없어요. 친구에게 복음을 전하면 가계도가 자라기 시작해요.','No disciples yet. Share the gospel and your family tree will start to grow.'))}</p>`;
  const st=c=>(c.coach||0)>=3?dL('순장','MD'):c.fu>=6?dL('양육 완료','Followed up'):dL(`양육 ${c.fu}/6`,`Follow-up ${c.fu}/6`);
  const n3=P.conv.reduce((a,c)=>a+(c.g3||[]).length,0),n4=P.conv.reduce((a,c)=>a+(c.g4||[]).length,0);
  return `<p class="who">${esc(dL(`1세대 나 · 2세대 ${P.conv.length}명 · 3세대 ${n3}명 · 4세대 ${n4}명`,`Me · 2nd gen ${P.conv.length} · 3rd gen ${n3} · 4th gen ${n4}`))}</p><div class="tree">${node('me',name,C().ranks[P.rank])}<ul>${P.conv.map(c=>`<li>${node('g2',npcName(c.k),st(c)+(c.sent?' · ✈️ '+mapName(c.sent):'')+(c.fruit?` · 📮${c.fruit}`:''))}${(c.g3||[]).length?`<ul>${c.g3.map(k=>`<li>${node('g3',npcName(k),dL(`양육 ${Math.min(6,g3Prog(c,k)*2)}/6`,`Follow-up ${Math.min(6,g3Prog(c,k)*2)}/6`))}${g3Prog(c,k)>=3&&(c.g4||[]).length?`<ul>${(c.g4||[]).map(x=>`<li>${node('g4',x,dL('4세대','4th gen'))}</li>`).join('')}</ul>`:''}</li>`).join('')}</ul>`:''}</li>`).join('')}</ul></div>`}
async function fourGenerationsFlow(who,preview=false){
  const title=dL('영적 4세대','Four spiritual generations');
  if(P.fourGenerations&&!preview){await step({who,title,body:`<p>${esc(dL('당신의 순원이 세운 순원이 또 다른 사람을 세웠어요. 이제 순원을 다른 캠퍼스로 파송하고, 캠퍼스마다 푸르고 푸른 그리스도의 계절을 맞이해 보세요.','Your disciple’s disciple has raised up someone else. Now send your MDs to other campuses and welcome a green, green season of Christ on every campus.'))}</p>${treeTab()}`,btn:t('ok')});return}
  await step({who,title,body:`<div class="card vCard"><p>${esc(dL('또 네가 많은 증인 앞에서 내게 들은 바를 충성된 사람들에게 부탁하라 그들이 또 다른 사람들을 가르칠 수 있으리라','And the things you have heard me say in the presence of many witnesses entrust to reliable people who will also be qualified to teach others.'))}</p><p class="ref">${esc(dL('디모데후서 2:2','2 Timothy 2:2'))}</p></div><p>${esc(dL('순장이 된 순원이 “혼자 전도하기”로 3세대를 얻으면, 가방의 순원 카드에서 “🌿 순모임 돕기”로 그 순장을 세 번 코칭해 주세요. 3세대가 또 누군가에게 복음을 전하면 영적 4세대가 돼요.','When your MD gains a third-generation disciple through “Share on their own”, coach that MD three times with “🌿 Coach your MD” in your bag. When the third generation shares with someone else, you reach four generations.'))}</p>`,btn:t('ok')});
}

async function leadershipFlow(who,preview=false){const ready=P.conv.filter(c=>(c.coach||0)>=3),ML_LV=18;if(!preview&&ready.length&&P.rank===4&&P.lv<ML_LV){await step({who,title:dL('리더십 순장의 길','Path to leadership MD'),body:`<p>${esc(dL(`순장을 세웠네요! 리더십 순장 헌신은 Lv.${ML_LV}부터 할 수 있어요.`,`You have raised up an MD! The leadership commitment opens at Lv.${ML_LV}.`))}</p><p class="ref">Lv.${P.lv}/${ML_LV}</p>`,btn:t('ok')});return}if(!preview&&(P.rank===5||!ready.length)){await step({who,title:dL('리더십 순장의 길','Path to leadership MD'),body:`<p>${esc(dL('기초 순모임을 마친 순원과 세 번의 코칭을 진행하세요.','Coach a disciple who has completed all six meetings through three sessions.'))}</p><p>${ready.length}/1</p>`,btn:t('ok')});return}await step({who,title:dL('리더십 순장으로 헌신','Commit as a leadership MD'),body:`<p>${esc(ready[0]?npcName(ready[0].k):dL('코칭한 순장','Coached MD'))} · ${esc(dL('순장으로 성장','Grown as an MD'))}</p><p>${esc(dL('새로운 순장들을 격려하고 코칭하며 제자화의 다음 세대를 섬겨요.','Serve the next generation by encouraging and coaching new MDs.'))}</p>`,btn:dL('헌신합니다','I commit')});if(!preview){P.rank=5;gain(100);save();}await step({who,title:dL('리더십 순장(ML)','Leadership MD (ML)'),body:`<p>${esc(dL('순장 코칭의 첫 열매를 맺었어요.','You have seen your first fruit of MD coaching.'))}</p>`,btn:t('ok'),noStop:1});}


// ================= 순원과 함께하기: 기도로 기도를, 말씀으로 말씀을, 전도로 전도를 =================
const PH=()=>[dL('내가 먼저','I go first'),dL('함께','Together'),dL('순원 혼자','On their own')];
function isLegacy(c){return c.pr===undefined}
function tg(c,f){return isLegacy(c)?3:(c[f]|0)}
function togetherDone(c){return tg(c,'pr')>=3&&tg(c,'wd')>=3&&tg(c,'ev')>=3}
function tgBadges(c){if(isLegacy(c))return '';const b=(ic,l,f)=>`<span class="tgB ${tg(c,f)>=3?'ok':''}">${ic} ${esc(l)} ${tg(c,f)}/3</span>`;
  return `<div class="tgRow">${b('🙏',dL('기도','Prayer'),'pr')}${b('📖',dL('말씀','Word'),'wd')}${b('🤝',dL('전도','Sharing'),'ev')}</div>`}
function tgHead(icon,title,ph,nm){return `<p class="who">${icon} ${esc(title)} · ${esc(PH()[ph])}</p><div class="vSteps">${PH().map((n,i)=>`<span class="${i<ph?'on':i===ph?'now':''}">${esc(n)}</span>`).join('')}</div>`}
function actsLines(nm){const n=nm.split(' ').pop().replace(/\s*\(.*\)$/,'');return lang==='ko'?
  ['찬양: 하나님, 언제나 신실하신 주님을 찬양합니다.','고백: 이번 주 제 마음대로 했던 것을 고백합니다. 용서해 주세요.',`감사: ${n}와 함께 말씀을 나누게 하셔서 감사합니다.`,`간구: ${n}가 말씀 안에서 날마다 자라게 도와주세요.`]:
  ['Adoration: Lord, we praise You because You are always faithful.','Confession: I confess the times I went my own way this week. Please forgive me.',`Thanksgiving: Thank You that I can share Your Word with ${n}.`,`Supplication: Please help ${n} grow in Your Word every day.`]}
async function togetherPrayer(nm,c,ph){const L=actsLines(nm),T=dL('기도로 기도를 가르쳐요','Teaching prayer by praying');
  if(ph===0){const r=await tilesGame(tgHead('🙏',T,0),`<p class="ref">${esc(dL('내가 먼저 ACTS 순서로 기도해 보여요. 찬양 → 고백 → 감사 → 간구 순서로 눌러요.','Show them how: pray in ACTS order — Adoration → Confession → Thanksgiving → Supplication.'))}</p>`,shuffle(L),L,dL('건너뛰기','Skip'));if(!r.ok)return false;
    await step({who:nm,npc:npcLine(nm,dL('아, 기도에도 이런 순서가 있구나. 다음엔 저도 같이 해 볼게요!','Oh, so prayer can follow this pattern. Next time I want to try too!')),btn:t('amen'),noStop:1});return true}
  if(ph===1){await step({who:nm,body:tgHead('🙏',T,1),...QQ({q:dL('한 줄씩 번갈아 기도해요. 내가 먼저 찬양으로 시작해요.','Take turns line by line. You begin with adoration.'),ok:L[0].replace(/^[^:]*:\s*/,''),bad:[dL('하나님, 왜 이번 주에 일이 잘 안 풀렸나요?','God, why did nothing go right this week?'),dL('빨리 끝내고 밥 먹으러 가요.','Let us finish quickly and go eat.')]})});
    await step({who:nm,npc:npcLine(nm,dL('하나님, 이번 주에 친구에게 짜증 낸 것을 고백해요. 용서해 주세요.','God, I confess I was irritated with my friend this week. Please forgive me.')),btn:t('next'),noStop:1});
    await step({who:nm,...QQ({q:dL('이번엔 내 차례, 감사 기도예요.','Your turn again — thanksgiving.'),ok:L[2].replace(/^[^:]*:\s*/,''),bad:[dL('감사할 게 별로 없네요.','There is not much to be thankful for.'),dL('저는 기도를 잘 못해서 넘어갈게요.','I’m not sure what to say, so I’ll pass.')]})});
    await step({who:nm,npc:npcLine(nm,dL('제가 마무리할게요. 이번 주에도 말씀대로 살아가게 도와주세요. 예수님의 이름으로 기도합니다. 아멘!','Let me close. Help us live by Your Word this week. In Jesus’ name, amen!')),btn:t('amen'),noStop:1});return true}
  await step({who:nm,body:tgHead('🙏',T,2),npc:npcLine(nm,dL('오늘은 제가 기도를 인도해 볼게요. 하나님, 언제나 우리를 사랑해 주셔서 찬양합니다. 그리고… 음…','Today I will lead us in prayer. God, we praise You for always loving us. And… um…')),...QQ({q:dL('순원이 기도하다 잠깐 말이 막혔어요.','Your disciple pauses, unsure what to say next.'),ok:dL('조용히 기다리며 마음으로 함께 기도한다','Wait quietly and pray along in your heart'),bad:[dL('내가 대신 기도를 마무리한다','Finish the prayer for them'),dL('다음 순서로 넘어가자고 한다','Suggest moving on')],fb:dL('기도는 기도로 배워요. 순원이 스스로 기도할 기회를 지켜 줘요.','We learn prayer by praying. Protect their chance to pray.')})});
  await step({who:nm,npc:npcLine(nm,dL('…이번 주에 만날 친구에게도 예수님을 전할 용기를 주세요. 예수님의 이름으로 기도합니다. 아멘!','…Give me courage to share Jesus with the friend I meet this week. In Jesus’ name, amen!')),btn:t('amen'),noStop:1});return true}
async function togetherWord(nm,c,ph,k){const id=(AP_DEF[k]||{}).v,v=(C().verses||[]).find(x=>x.id===id);if(!v)return false;const T=dL('말씀으로 말씀을 가르쳐요','Teaching the Word with the Word'),ch=vChunks(v.text);
  if(ph===0){const r=await tilesGame(tgHead('📖',T,0),`<p class="ref">${esc(dL(`이번 과 말씀 ${v.ref}을(를) 내가 먼저 암송해 보여요. 조각을 순서대로 눌러요.`,`Recite this lesson’s verse, ${v.ref}, for them first. Tap the pieces in order.`))}</p>`,shuffle(ch),ch,dL('건너뛰기','Skip'));if(!r.ok)return false;
    await step({who:nm,npc:npcLine(nm,dL('와, 다 외우셨어요? 저도 외워 보고 싶어요!','Wow, you know it by heart? I want to memorise it too!')),btn:t('next'),noStop:1});return true}
  if(ph===1){const h=Math.ceil(ch.length/2),first=ch.slice(0,h).join(' '),rest=ch.slice(h);
    const r=await tilesGame(tgHead('📖',T,1)+`<div class="npc"><b>${esc(nm)}</b> · ${esc(first)}…</div>`,`<p class="ref">${esc(dL(`순원이 ${v.ref} 앞부분을 외웠어요. 뒷부분을 함께 이어 가요.`,`Your disciple recited the start of ${v.ref}. Finish it together.`))}</p>`,shuffle(rest),rest,dL('건너뛰기','Skip'));if(!r.ok)return false;
    await step({who:nm,npc:npcLine(nm,dL('같이 하니까 금방 외워져요!','Doing it together makes it stick!')),btn:t('next'),noStop:1});return true}
  const w=vWords(v.text),cands=w.map((x,i)=>[x,i]).filter(([x,i])=>i>0&&x.replace(/[.,;:!?—“”"]/g,'').length>=(lang==='ko'?2:4));const [right,ix]=cands[Math.random()*cands.length|0]||[w[1],1];
  const pool=[];for(const o of C().verses)if(o.id!==v.id)for(const x of vWords(o.text))if(x.length>=2&&x!==right)pool.push(x);const wrong=pool[Math.random()*pool.length|0];
  const said=w.map((x,i)=>i===ix?wrong:x).join(' ');
  await step({who:nm,body:tgHead('📖',T,2),npc:npcLine(nm,said),...QQ({q:dL(`순원이 ${v.ref}을(를) 혼자 암송했는데 한 곳이 달라요. 어떻게 도와줄까요?`,`Your disciple recited ${v.ref} alone, but one word is off. How do you help?`),ok:dL(`잘했다고 칭찬하고 “${wrong}” 대신 “${right}”라고 부드럽게 알려 준다`,`Praise them, then gently say it is “${right}”, not “${wrong}”`),bad:[dL('틀렸으니 처음부터 다시 하라고 한다','Tell them it is wrong and to start over'),dL('틀린 건 그냥 넘어간다','Let the mistake pass')]})});
  await step({who:nm,npc:npcLine(nm,dL('고마워요! 이제 저도 이 말씀을 다른 친구에게 전해 줄 수 있겠어요.','Thanks! Now I can pass this verse on to a friend too.')),btn:t('next'),noStop:1});return true}
async function togetherStep(nm,c,k){if(isLegacy(c))return;const ph=Math.floor(k/2);
  if(k%2===0){if(tg(c,'wd')<=ph&&await togetherWord(nm,c,ph,k))c.wd=Math.max(c.wd|0,ph+1)}
  else if(tg(c,'pr')<=ph&&await togetherPrayer(nm,c,ph))c.pr=Math.max(c.pr|0,ph+1);save()}
// 동행 전도: 내가 먼저(보여 주기) → 함께(순원이 읽고 내가 돕기)
async function pickCompanion(){const list=P.conv.filter(c=>!isLegacy(c)&&c.fu>=2&&(c.ev|0)<2);if(!list.length)return null;
  const r=await step({title:dL('🤝 동행 전도','🤝 Share together'),body:`<p class="ref">${esc(dL('전도로 전도를 가르쳐요. 함께 갈 순원을 데려갈까요?','We teach evangelism by evangelising. Bring a disciple along?'))}</p>`,keep:1,noStop:1,opts:[...list.map(c=>({t:`${npcName(c.k)} · ${PH()[c.ev|0]}`,ok:1,v:c.k})),{t:dL('이번엔 혼자 갈게요','I will go alone this time'),ok:1,v:''}]});
  return r&&r.v?P.conv.find(c=>c.k===r.v):null}
async function companionStart(comp){if(!comp)return;const cn=npcName(comp.k);
  if((comp.ev|0)===0)await step({who:cn,npc:npcLine(cn,dL('옆에서 잘 보고 배울게요!','I’ll watch and see how you do it.')),btn:t('next'),noStop:1});
  else await step({who:cn,npc:npcLine(cn,dL('이번엔 제가 4영리를 읽어 볼게요. 떨려요…','I’ll read the Four Spiritual Laws this time. I’m a bit nervous…')),...QQ({q:dL('순원이 4영리를 읽어요. 나는 어떻게 할까요?','Your disciple reads the booklet. What do you do?'),ok:dL('기도하며 지켜보고, 막히는 부분만 살짝 돕는다','Pray, watch, and help only where they get stuck'),bad:[dL('답답하면 내가 대신 읽는다','Take over if it is slow'),dL('끝나고 틀린 부분을 하나하나 지적한다','Point out every mistake afterwards')]})})}
async function companionEnd(comp){if(!comp)return;const cn=npcName(comp.k),was=comp.ev|0;comp.ev=Math.min(2,was+1);gain(15);save();
  await step({who:cn,npc:npcLine(cn,was===0?dL('4영리를 그대로 읽어 주는 게 정말 중요하네요. 다음엔 제가 읽어 볼게요!','Reading the booklet just as it is really matters. Next time I will read!'):dL('떨렸는데 함께하니까 할 수 있었어요. 이제 혼자서도 해 볼게요!','I was nervous, but together I could do it. Now I want to try on my own!')),body:tgBadges(comp),btn:t('amen'),noStop:1})}
// 순원 혼자 전도 → 영적 3세대
async function discipleShares(c){const cn=npcName(c.k),m=MAPS[P.map];
  const target=(m.npcs||[]).find(n=>!terraceFriend(n.id)&&PERSONA[n.id]&&PERSONA[n.id].kind==='seek'&&!convOf(P.map+':'+n.id)&&!P.decl[P.map+':'+n.id]&&!P.conv.some(x=>(x.g3||[]).includes(P.map+':'+n.id)));
  if(!target){await step({who:cn,npc:npcLine(cn,dL('여기엔 아직 복음을 듣지 못한 친구가 없어요. 캠퍼스로 가서 함께 찾아봐요!','Everyone here has heard already. Let us look for friends on a campus!')),btn:t('ok'),noStop:1});return}
  const tn=npcN(target.id),T=dL('전도로 전도를 가르쳐요','Teaching evangelism by evangelising');
  await step({who:cn,body:tgHead('🤝',T,2),npc:npcLine(cn,dL(`제가 ${tn}에게 4영리를 전해 볼게요. 기도해 주세요!`,`I will share the Four Spiritual Laws with ${tn}. Please pray for me!`)),...QQ({q:dL('순원이 혼자 전하러 가요. 나는?','Your disciple goes to share alone. You…'),ok:dL('순원과 그 친구를 위해 기도하며 기다린다','Pray for them both and wait'),bad:[dL('불안해서 따라가 대신 말한다','Follow and speak for them'),dL('결과만 나중에 물어본다','Just ask about the result later')]})});
  const yes=Math.random()<.6;
  await step({who:cn,npc:npcLine(cn,yes?dL(`${tn}가 예수님을 영접했어요! 제가 순모임을 해 주기로 했어요!`,`${tn} received Christ! I am going to follow them up!`):dL(`${tn}는 나중에 더 생각해 보겠대요… 제가 뭘 잘못했을까요?`,`${tn} wants to think about it more… Did I do something wrong?`)),...QQ({q:yes?dL('순원에게 해 줄 말은?','What do you tell your disciple?'):dL('실망한 순원에게 해 줄 말은?','What do you tell your discouraged disciple?'),ok:dL('성령의 능력으로 전하고 결과는 하나님께 맡기는 것이 성공적인 전도야. 정말 잘했어!','Sharing in the Spirit’s power and leaving the results to God is successful witnessing. Well done!'),bad:[dL('다음엔 더 강하게 설득해 보자','Next time, push harder'),dL('영접해야만 성공한 거야','It only counts if they accept')]})});
  c.ev=3;if(yes){c.g3=[...(c.g3||[]),P.map+':'+target.id];P.g3=(P.g3|0)+1;msg=dL('🌱 영적 3세대가 생겼어요!','🌱 A third spiritual generation!');msgT=240;fx.push({ring:1,x:P.x+15,y:P.y+24,life:40})}
  gain(40);save();await step({title:dL('🤝 전도로 전도를 가르쳤어요','🤝 You taught evangelism by evangelising'),body:`<p>${esc(dL(`${cn}가 혼자 복음을 전했어요. 이제 순장으로 자랄 준비가 됐어요.`,`${cn} shared the gospel on their own and is ready to grow as an MD.`))}</p>${tgBadges(c)}<p class="ref">EXP +40</p>`,btn:t('thanks'),noStop:1})}
function g3Of(key){for(const c of P.conv)if((c.g3||[]).includes(key))return c;return null}
async function followUp(npc,c,preview=false){
  const k=c.fu,nm=npcN(npc.id),L=C().fu[k],D=C().fuDp,who=t('fuWho',nm,k+1,L.t);
  await step({who,npc:npcLine(nm,C().fuLines[k]),body:`<div class="card"><b>${esc(t('fuGoal'))}</b>${list(L.goal)}</div>`});
  await discipleCheckIn(nm,c);
  const PQ=pickQs(L);await step({who,...QQ(PQ[0])});
  const dp=D.mid[(k+discipleStyle(c))%D.mid.length];await step({who,npc:npcLine(nm,dp.npc),...QQ(dp)});
  await step({who,...QQ(PQ[1])});
  const nb=C().nb[k];await step({who,npc:npcLine(nm,nb.q),q:t('nbQ'),opts:[{t:nb.a,ok:1},...nb.bad.map(b=>({t:b,fb:t('nbFb')}))]});
  await step({who,body:`<div class="card"><b>${esc(t('fuTip'))}</b><p>${esc(L.tip)}</p></div>`});
  await lessonActivity(who,k,L);
  if(!preview)await togetherStep(nm,c,k);
  await step({who,...QQ(D.close)});
  if(preview)return;
  const home=atHome()&&P.guest===c.k,meal=home&&P.furn&&P.furn.dining;
  if(home)await step({who,title:dL('🍞 함께 식사','🍞 A shared meal'),npc:npcLine(nm,meal?dL('식탁에서 같이 먹으니까 진짜 가족 같아요!','Eating together at your table feels like family!'):dL('집에 초대해 줘서 고마워요!','Thanks for inviting me over!')),body:`<div class="card vCard"><p>“${esc(dL('날마다 마음을 같이하여 성전에 모이기를 힘쓰고 집에서 떡을 떼며 기쁨과 순전한 마음으로 음식을 먹고','Every day they continued to meet together in the temple courts. They broke bread in their homes and ate together with glad and sincere hearts.'))}”</p><p class="ref">— ${esc(dL('행 2:46','Acts 2:46'))}</p></div>`,noStop:1});
  touchCare(c);c.fu++;c.t=now();const e=Math.round(30*(MAPS[P.map].lvl?2:1)*(meal?1.5:1)*(job('care')?1.3:1));gain(e);save();
  if(c.fu>=6){say('fuDoneMsg',fuDone());const cz=unlockCos('badge');await milestoneStep('led',{title:t('fuDoneTitle'),body:`<p>${esc(t('fuDoneBody',nm))}</p>${cz}<p class="ref">EXP +${e}</p>`,btn:t('thanks'),noStop:1},npc)}
  else await step({title:t('fuOneDone',L.t),body:`<p>${esc(t('fuNext',C().fu[k+1].t))}</p><p class="ref">EXP +${e}</p>`,btn:t('nextMeet'),noStop:1});
}

// ================= 내가 받는 새생활 양육 (새생활 섬) =================
async function adminLesson(arr,label){
  const selected=await step({who:label,title:adminText('확인할 단원 선택','Choose a lesson to preview'),keep:1,
    opts:arr.map((lesson,i)=>({t:`${i+1}. ${lesson.t}`,v:i,ok:1}))});
  return selected.v;
}

// ================= 순모임 Action Point (순모임 사이 한 주의 실천) =================
const AP_SETS={ltc:[{v:'1jn5_12',s:1,kind:'pray',n:2},{v:'rom5_8',s:2,kind:'pray',n:3},{v:'1jn5_14',s:1,kind:'kill',n:10},{v:'eph6_17',s:2,kind:'kill',n:20},{v:'1co3_6',s:1,kind:'share',n:1},{v:'mt28_19',s:2,kind:'talk',n:1},{v:'jn3_16',s:3,kind:'share',n:1},{v:'rom3_23',s:3,kind:'share',n:1},{v:'rev3_20',s:3,kind:'pray',n:3},{v:'jn1_12',s:3,kind:'share',n:2}],
 mdt:[{v:'2ti2_2',s:1,kind:'share',n:1},{v:'1th2_8',s:1,kind:'pray',n:3},{v:'1th2_8',s:2,kind:'talk',n:1},{v:'2ti2_2',s:2,kind:'kill',n:20},{v:'1co3_6',s:3,kind:'pray',n:5},{v:'mt28_19',s:3,kind:'share',n:1}]};
const AP_DEF=[{v:'rev3_20',s:1,kind:'kill',n:5},{v:'1jn1_9',s:2,kind:'pray',n:3},{v:'eph5_18',s:3,kind:'kill',n:15},{v:'jn14_21',s:2,kind:'talk',n:1},{v:'1pe5_7',s:3,kind:'explore',n:1},{v:'rom8_28',s:3,kind:'pray',n:5}];
const SKILL_LV=5;let skillLearnPending=false;
function apDefs(){return P.ap&&P.ap.t&&AP_SETS[P.ap.t]||AP_DEF}
function apD(){return P.ap?apDefs()[P.ap.k]:null}
function apOn(){return !!(P.ap&&!P.ap.done&&apD())}
function apName(){return !P.ap||!P.ap.t?'📝 Action Point':dL('🎓 수료 퀘스트','🎓 Lesson quest')}
function apVerse(d){return (C().verses||[]).find(v=>v.id===d.v)}
function lessonFriends(){return P.ap?.t==='ltc'&&!P.ap.done?LTC_FRIENDS[P.ap.k]||[]:[]}
function nextLessonFriend(){return lessonFriends().find(id=>!P.evk.includes('town:'+id))}
function apKindText(d){
  const friends=lessonFriends();
  if(friends.length){
    const names=friends.map(npcN).join(dL(' · ',' and '));
    return dL(`${names}에게 복음 전하기`,`Share the gospel with ${names}`);
  }
  return {share:dL(`친구 ${d.n}명에게 복음 전하기`,`Share the gospel with ${d.n} friend${d.n>1?'s':''}`),kill:dL(`사냥터에서 몬스터 ${d.n}마리`,`Defeat ${d.n} monsters in a field`),pray:dL(`기도(C) ${d.n}번`,`Pray (C) ${d.n} times`),talk:dL('채팅으로 인사하거나 NPC 친구와 대화하기','Say hello in chat or talk with an NPC friend'),explore:dL('사냥터 한 곳 끝까지 가 보기','Reach the far end of a field')}[d.kind]}
function apParts(){const d=apD(),v=apVerse(d),vOk=v&&vStage(v)>=d.s,friends=lessonFriends(),c=friends.length?friends.filter(id=>P.evk.includes('town:'+id)).length:Math.min(d.n,P.ap.c|0);
  return [{ok:vOk,txt:`${v?v.ref:''} ${C().ui.wpStages[d.s-1]}`},{ok:c>=d.n,txt:apKindText(d)+(d.n>1?` ${c}/${d.n}`:'')}]}
function apLine(){return apName()+' · '+apParts().map(p=>(p.ok?'✓ ':'')+p.txt).join(' · ')}
function apCard(){return `<div class="card apCard"><b>${esc(apName())}</b><ul>${apParts().map(p=>`<li class="${p.ok?'ok':''}">${p.ok?'✓':'○'} ${esc(p.txt)}</li>`).join('')}</ul><p class="ref">${esc(dL('말씀은 가방 → 말씀 탭에서 연습해요.','Practise the verse in Bag → Verses.'))}</p></div>`}
function npcKey(id){for(const k in MAPS){const m=MAPS[k];if(m.npcs&&m.npcs.some(n=>n.id===id))return k+':'+id}return null}
function apCheck(){if(!apOn())return;if(!apParts().every(p=>p.ok))return;const tr=P.ap.t||'fu',k=P.ap.k,last=k===apDefs().length-1;P.ap.done=1;gain(tr==='fu'?15:20);if(last)P.stars+=30;save();
  const next=tr==='fu'?(k<5?dL('다음 순모임을 받을 수 있어요','You can have your next meeting'):dL('LTC를 시작할 수 있어요','You can start NLTC')):tr==='ltc'?(last?dL('예비순장훈련(MDT)으로 나아갈 수 있어요','You can move on to MD Training'):dL('다음 LTC 강의를 들을 수 있어요','You can take the next NLTC lesson')):(last?dL('MD 인터뷰를 받을 수 있어요','You can have your MD interview'):dL('다음 MDT 강의를 들을 수 있어요','You can take the next MDT lesson'));
  msg=`${apName()} ${dL('완료!','done!')} ${next}${last?' · ★+30':''}`;msgT=260;fx.push({ring:1,x:P.x+15,y:P.y+24,life:40});
  const key=tr==='fu'?(k<5?npcKey('mentor'):npcKey('nltc')):tr==='ltc'?(last?npcKey('mdt'):npcKey('nltc')):(last?npcKey('staff'):npcKey('mdt'));if(key)navSet(key)}
function apTick(kind){if(!apOn()||apD().kind!==kind)return;P.ap.c=(P.ap.c|0)+1;apCheck()}
async function apGate(who){if(!apOn())return false;const fu=!P.ap.t;await step({who,npc:npcLine(who,fu?dL('지난번에 배운 걸 한 주 동안 실천해 봤어? Action Point를 마치면 다시 만나자!','Did you practise what we learned this week? Let us meet again after your Action Point!'):dL('배운 것을 먼저 실천해 보고 오세요. 수료 퀘스트를 마치면 다음으로 넘어가요!','Put what you learned into practice first. Finish the lesson quest, then we move on!')),body:apCard(),btn:t('ok'),noStop:1});return true}
async function skillLearn(){await step({title:dL('✨ 새 스킬: 말씀 선포 (X)','✨ New skill: Proclaim the Word (X)'),body:`<div class="card vCard"><p>${esc(dL('그러므로 믿음은 들음에서 나며 들음은 그리스도의 말씀으로 말미암았느니라','Consequently, faith comes from hearing the message, and the message is heard through the word about Christ.'))}</p><p class="ref">${esc(dL('로마서 10:17','Romans 10:17'))}</p></div><p>${esc(dL('이제 X 키로 주변의 어둠을 한꺼번에 물리치는 말씀 선포를 쓸 수 있어요. (MP 10)','Now press X to proclaim the Word and drive back the darkness around you. (MP 10)'))}</p>`,btn:t('amen'),noStop:1});fx.push({pillar:1,x:P.x+15,y:P.y+P.h,life:80})}
function syncSkillLock(){const lk=P.lv<SKILL_LV&&!admin;document.querySelectorAll('[data-k="skill"]').forEach(b=>b.classList.toggle('locked',lk))}
async function myFuFlow(){
  const preview=admin;
  const who=npcN('mentor');
  if(!preview&&P.my>=6){await step({who,npc:npcLine(who,t('myAllDone')),btn:t('amen'),noStop:1});return}
  if(!preview&&await apGate(who))return;
  const k=preview?await adminLesson(C().fu,who):P.my,need=preview?0:myReq(k);
  await step({who,title:t('myTitle'),npc:npcLine(who,P.lv>=need?t('myHi'):t('myNeedLv',need)),body:`<div class="list">${C().fu.map((l,j)=>`<div class="li">${j+1}. ${esc(l.t)}<span>${j<k?esc(t('passed')):j===k?(P.lv>=need?esc(t('thisTime')):esc(t('needLv',need))):''}</span></div>`).join('')}</div>`,btn:P.lv>=need?t('myStart'):t('close')});
  if(P.lv<need){say('growTo',need);return}
  const L=C().fu[k],nb=C().nb[k],W=t('myWho',k+1,L.t);
  await step({who:W,npc:npcLine(who,C().myLines[k]),q:t('myOpenQ'),keep:1,opts:[{t:C().fuLines[k],ok:1}]});
  await step({who:W,body:`<div class="card"><b>${esc(t('myLearn'))}</b>${list(L.goal)}</div>`});
  for(const q of pickQs(L))await step({who:W,...QQ(q)});
  await step({who:W,npc:npcLine(who,nb.a),body:`<p class="ref">${esc(t('myAsk'))}: “${esc(nb.q)}”</p>`});
  await step({who:W,body:`<div class="card"><b>${esc(t('myLeader'))}</b><p>${esc(L.tip)}</p></div>`});
  if(preview)return;
  P.my=k+1;P.ap={k,c:0,done:0};const e=20+k*6;gain(e);save();fx.push({ring:1,x:P.x+15,y:P.y+24,life:40});
  if(k===0)await refSend();
  if(P.my>=6){say('myDoneTitle');const cz=unlockCos('band');await milestoneStep('followup',{title:t('myDoneTitle'),body:`<p>${esc(t('myPray'))}</p><p>${esc(t('myDoneBody'))}</p><p class="ref">📚 ${esc(L.hw)}</p>${apCard()}${cz}<p class="ref">EXP +${e}</p>`,btn:t('thanks'),noStop:1});return}
  const nx=C().fu[k+1],nl=myReq(k+1);
  await step({title:t('myOneDone',L.t),body:`<p>${esc(t('myPray'))}</p><p class="ref">📚 ${esc(L.hw)}</p>${apCard()}<p class="ref">${esc(dL(`Action Point를 마치면 「${nx.t}」 순모임을 받을 수 있어요.`,`Finish the Action Point to have “${nx.t}”.`))}</p><p class="ref">EXP +${e}</p>`,btn:t('ok'),noStop:1});
}

// ================= 훈련 =================
function hwShort(L){return String(L.hw||'').split(' / Action Point')[0].split(/(?<=\.)\s/)[0]}
function pickQs(L){const pool=L.qs.concat(L.qx||[]);return shuffle(pool.slice()).slice(0,L.qs.length)}
async function course(arr,label,prog,setProg,reqFn){
  const preview=admin, i=preview?await adminLesson(arr,label):prog();
  if(i>=arr.length){await step({who:label,body:`<p>${esc(t('courseDone',label))}</p>`,btn:t('close'),noStop:1});return false}
  const need=!preview&&reqFn?reqFn(i):0;
  await step({who:label,title:t('courseList'),body:`<div class="list">${arr.map((l,j)=>`<div class="li">${j+1}. ${esc(l.t)}<span>${j<i?esc(t('passed')):j===i?(P.lv>=need?esc(t('thisTime')):esc(t('needLv',need))):''}</span></div>`).join('')}</div>`,btn:P.lv>=need?t('startClass'):t('close')});
  if(P.lv<need){say('growTo',need);return false}
  const l=arr[i];
  const pg3=[];for(let j=0;j<l.pts.length;j+=3)pg3.push(l.pts.slice(j,j+3));
  for(let j=0;j<pg3.length;j++)await step({who:t('lessonN',label,i+1)+(pg3.length>1?` · ${j+1}/${pg3.length}`:''),title:l.t,body:`<div class="card">${list(pg3[j])}</div>`,btn:j<pg3.length-1?t('next'):t('checkQ')});
  for(const q of pickQs(l))await step({who:t('lessonCheck',label,i+1),...QQ(q,t('reCard'))});
  if(preview)return false;
  const e=20+i*4,tr=arr===C().nltc?'ltc':arr===C().mdt?'mdt':null;setProg(i+1);if(tr&&AP_SETS[tr][i])P.ap={t:tr,k:i,c:0,done:0};gain(e);save();fx.push({ring:1,x:P.x+15,y:P.y+24,life:40});
  if(tr&&i+1>=arr.length)await step({title:t('lessonDoneTitle',label,i+1),body:`<p>${esc(t('lessonDoneBody',l.t))}</p>${apCard()}<p class="ref">EXP +${e}</p>`,btn:t('ok'),noStop:1});
  if(i+1<arr.length){const nl=reqFn?reqFn(i+1):0,nx=arr[i+1];
    await step({title:t('lessonDoneTitle',label,i+1),body:`<p>${esc(t('lessonDoneBody',l.t))}</p>${tr?apCard():''}<div class="card"><b>${esc(t('lessonNextL'))}</b><p>${i+2}. ${esc(nx.t)}</p><p class="ref">${esc(tr?dL('수료 퀘스트를 마치면 다음 강의를 들을 수 있어요.','Finish the lesson quest to take the next lesson.'):P.lv>=nl?t('lessonNextNow'):t('lessonNextLv',nl))}</p></div><p class="ref">EXP +${e} · ${i+1}/${arr.length}</p>`,btn:t('ok'),noStop:1})}
  return true;
}
async function nltcFlow(){
  if(admin)return course(C().nltc,t('ltcName'),()=>P.nltc,v=>P.nltc=v);
  if(P.rank<1){await step({who:npcN('nltc'),npc:npcLine(npcN('nltc'),t('nltcNeedRank')),btn:t('close'),noStop:1});return}
  if((P.nltc<NLTC_N()||(P.rank<2&&P.ap?.t==='ltc'))&&await apGate(npcN('nltc')))return;
  if(P.nltc>=NLTC_N()&&P.rank<2&&P.evk.length<EV_NEED){await step({who:npcN('nltc'),title:t('practiceTitle'),npc:npcLine(npcN('nltc'),t('practiceTalk')),body:`<p class="cos">${esc(t('practiceN',P.evk.length,EV_NEED))}</p>`,btn:t('goShare'),noStop:1});return}
  const done=P.nltc>=NLTC_N()||await course(C().nltc,t('ltcName'),()=>P.nltc,v=>P.nltc=v,nltcReq);
  if(done&&P.nltc>=NLTC_N()&&P.rank<2&&await apGate(npcN('nltc')))return;
  if(done&&P.nltc>=NLTC_N()&&P.rank<2&&P.evk.length<EV_NEED){await step({title:t('practiceTitle'),body:`<p>${esc(t('practiceBody'))}</p><p class="cos">${esc(t('practiceN',P.evk.length,EV_NEED))}</p>`,btn:t('goShare'),noStop:1});return}
  if(done&&P.nltc>=NLTC_N()&&P.rank<2){P.rank=2;save();say('nltcDoneMsg');const cz=unlockCos('vest');
    await milestoneStep('nltc',{title:t('nltcDoneTitle'),body:`<p>${esc(t('nltcDoneBody1'))}</p><p>${esc(t('nltcDoneBody2'))}</p>${cz}`,btn:t('goShare'),noStop:1})}
}

// ================= MD 훈련 초대 장면 =================
let inviteLater=false,lastCall=-1;
function mdCall(){const L=C().ui.mdCalls||[];if(!L.length)return '';let i=Math.random()*L.length|0;if(L.length>1&&i===lastCall)i=(i+1)%L.length;lastCall=i;return L[i]}
function inviteCard(to,from,intro){return `<div class="invite"><span class="seal">💌</span><p class="to">${esc(dL('받는 사람','To'))} · <b>${esc(to)}</b></p>
    <p>${esc(intro)}</p><p class="call">${esc(mdCall())}</p>
    <blockquote>${esc(dL('“또 네가 많은 증인 앞에서 내게 들은 바를 충성된 사람들에게 부탁하라 그들이 또 다른 사람들을 가르칠 수 있으리라”','“What you have heard from me in the presence of many witnesses entrust to faithful men, who will be able to teach others also.”'))}<cite>${esc(dL('디모데후서 2:2','2 Timothy 2:2'))}</cite></blockquote>
    <p class="from">${esc(dL('보내는 사람','From'))} · ${esc(from)}</p></div>`}
async function mdInviteScene(){const who=npcN('staff');
  await step({who,npc:npcLine(who,dL(`${name}님, 순장마을에 온 걸 환영해요! LTC를 마치고 친구에게 복음까지 전했다니 정말 기뻐요.`,`Welcome to Leaders' Village, ${name}! You finished NLTC and even shared the gospel with a friend. I'm so glad.`)),btn:t('next'),noStop:1});
  const S=[[dL('전도','WIN'),dL('복음을 듣고 영접','Heard and believed')],[dL('양육','BUILD'),dL('순모임으로 자라기','Grew in follow-up')],[dL('훈련','TRAIN'),dL('순장으로 준비','Prepare as an MD')],[dL('파송','SEND'),dL('세상으로 보내짐','Sent to the world')]];
  const path=`<div class="journey">${S.map((x,i)=>`<div class="${i<2?'done':i===2?'now':''}"><b>${i<2?'✓ ':i===2?'📍 ':''}${esc(x[0])}</b>${esc(x[1])}${i===2?`<em>${esc(dL('지금 여기','You are here'))}</em>`:''}</div>`).join('<i>›</i>')}</div>`;
  await step({who,title:dL('제자의 여정','The Discipleship Journey'),npc:npcLine(who,dL('지금까지는 복음을 듣고 양육을 받았죠. 이제는 다른 사람을 세우는 사람이 될 차례예요.','So far you have been reached and built up. Now it is your turn to build up others.')),body:path,btn:t('next'),noStop:1});
  const card=inviteCard(name,who,dL('예비순장훈련(MDT)에 당신을 초대합니다.','You are invited to MD Training (MDT).'));
  const r=await step({who,title:dL('초대장','An Invitation'),body:card,keep:1,noStop:1,opts:[{t:dL('훈련에 참여하기','Join MD Training'),ok:1,v:1},{t:dL('조금 더 생각해 볼게요','Let me think about it'),ok:1,v:0}]});
  if(!r.v){inviteLater=true;await step({who,npc:npcLine(who,dL('괜찮아요. 준비되면 저나 MD 트레이너에게 말을 걸어 주세요.','That is okay. When you are ready, talk to me or the MD Trainer.')),btn:t('ok'),noStop:1});return false}
  P.mdInvite=true;save();for(let i=0;i<14;i++)fx.push({x:P.x+15+(Math.random()-.5)*60,y:P.y-10-Math.random()*40,txt:i%2?'✨':'💛',life:70+i*3,info:1});
  navSet('sunjang:mdt');say('inviteGo');return true}
function maybeInvite(){if(admin||P.mdInvite||inviteLater||P.rank!==2||P.mdt>0)return;setTimeout(()=>{if(mode==='play'&&P.map==='sunjang'&&!P.mdInvite){const st=MAPS.sunjang.npcs.find(n=>n.id==='staff');dlgFaceNext={look:st.look,name:npcN('staff')};flow(mdInviteScene)}},700)}
async function mdtFlow(){
  if(admin)return course(C().mdt,dL('CCC 예비순장훈련','MDT'),()=>P.mdt,v=>P.mdt=v);
  if(!P.mdInvite&&P.mdt===0){if(!await mdInviteScene())return}else if(!P.mdInvite){P.mdInvite=true;save()}
  if(await apGate(npcN('mdt')))return;
  const done=await course(C().mdt,dL('CCC 예비순장훈련','MDT'),()=>P.mdt,v=>P.mdt=v);
  if(done&&P.mdt>=C().mdt.length){say('mdtDoneMsg');await milestoneStep('mdt',{title:t('mdtDoneTitle'),body:`<p>${esc(t('mdtDoneBody'))}</p>`,btn:t('ok'),noStop:1})}
}
async function staffFlow(){
  const who=npcN('staff');
  if(!admin&&P.rank<4&&await apGate(who))return;
  if(admin){
    const selection=await step({who,title:adminText('훈련 장면 선택','Choose a training scene'),keep:1,opts:[
      {t:dL('순장헌신서와 인터뷰','Commitment and interview'),v:'interview',ok:1},
      {t:dL('리더십 순장 승급','Leadership MD promotion'),v:'ml',ok:1},
      {t:dL('영적 4세대','Four spiritual generations'),v:'generations',ok:1}
    ]});
    if(selection.v==='ml')return leadershipFlow(who,true);
    if(selection.v==='generations')return fourGenerationsFlow(who,true);
    return staffInterview(who,true);
  }
  if(P.rank>=5)return lifeMenu(who);
  if(P.rank===4)return leadershipFlow(who);
  if(P.rank===3){await step({who,npc:npcLine(who,t('staffPMD')),btn:t('goShare'),noStop:1});return}
  if(P.rank===2&&!P.mdInvite&&P.mdt===0){await mdInviteScene();return}
  const MD_LV=12,req=[[t('reqNLTC'),P.nltc>=C().nltc.length],[t('reqMDT'),P.mdt>=C().mdt.length],[dL(`Lv.${MD_LV} 이상`,`Lv.${MD_LV} or higher`),P.lv>=MD_LV],[t('reqPledge'),P.pledge]];
  await step({who,title:t('pmdPath'),body:`<div class="list">${req.map(r=>`<div class="li">${esc(r[0])}<span class="${r[1]?'ok':''}">${esc(r[1]?t('done'):t('notYet'))}</span></div>`).join('')}<div class="li">${esc(t('interview'))}<span>${esc(t('lastStep'))}</span></div></div><p class="ref">${esc(t('pmdNote'))}</p>`,btn:t('continue')});
  if(!req[0][1]||!req[1][1]){await step({who,npc:npcLine(who,t('staffNotReady')),btn:t('ok'),noStop:1});return}
  if(!req[2][1]){await step({who,npc:npcLine(who,dL(`훈련을 다 마쳤네요! 인터뷰는 Lv.${MD_LV}부터 할 수 있어요. 사냥터와 캠퍼스에서 조금 더 성장하고 오세요.`,`You finished the training! The interview opens at Lv.${MD_LV}. Grow a little more in the fields and campuses first.`)),btn:t('ok'),noStop:1});return}
  return staffInterview(who);
}
async function staffInterview(who,preview=false){
  if(preview||!P.pledge){
    $('dlgP').innerHTML=`<h2>${esc(t('pledgeTitle'))}</h2><p>${esc(t('pledgeSub'))}</p>${C().pledge.map((p,i)=>`<label class="chk"><input type="checkbox" data-p="${i}"><span>${esc(p)}</span></label>`).join('')}<p>${esc(t('signature'))}: <b>${esc(name)}</b></p><div class="fb" id="sfb"></div><div class="row"><button class="btn" id="pX">${esc(t('later'))}</button><button class="btn main" id="pY">${esc(t('iPledge'))}</button></div>`;
    await new Promise((res,rej)=>{$('pX').onclick=()=>rej('stop');$('pY').onclick=()=>{if(preview||[...$('dlgP').querySelectorAll('[data-p]')].every(c=>c.checked))res(1);else $('sfb').textContent=t('checkAll')};$('pY').focus()});
    if(!preview){P.pledge=true;save();}await step({who,npc:npcLine(who,t('pledgeThanks')),btn:t('startInterview')});
  }
  const ivX=C().mdInterviewX||[],iv=C().mdInterview.map((q,k)=>{const pool=[q].concat(ivX[k]||[]);return pool[Math.random()*pool.length|0]});
  for(let i=0;i<iv.length;i++)await step({who:t('interviewN',i+1),...QQ(iv[i],t('tryAgain'))});
  await pickIdentity(who,preview);
  if(preview){
    await step({who,title:t('pmdTitle'),btn:t('close')});
    return;
  }
  P.rank=3;gain(60);save();say('pmdMsg');fx.push({ring:1,x:P.x+15,y:P.y+24,life:40});
  const cz=unlockCos('scarf');
  await step({title:t('pmdTitle'),body:`<p>${esc(t(P.conv.length?'pmdBodyHas':'pmdBodyNone'))}</p>${cz}<p class="ref">EXP +60</p>`,btn:t('continue'),noStop:1});
  await promote();
}
// 나의 순장 고백: MD Handbook의 단어 중 3개를 골라 문장을 만들어요
function idSentence(ix){const w=C().mdWords,a=(ix||[]).map(i=>w[i]).filter(Boolean);if(!a.length)return '';
  const joined=lang==='ko'?a.join(', '):a.length>1?a.slice(0,-1).join(', ')+' and '+a[a.length-1]:a[0];return t('idSentence',joined)}
async function pickIdentity(who,preview=false){let sel=Array.isArray(P.mdWho)?P.mdWho.slice(0,3):[];
  await new Promise(res=>{const paint=()=>{$('dlgP').innerHTML=`<h2>${esc(t('idTitle'))}</h2><p>${esc(t('idPick'))}</p><div class="row" style="flex-wrap:wrap;gap:6px">${C().mdWords.map((w,i)=>`<button class="btn sm ${sel.includes(i)?'main':''}" data-w="${i}">${esc(w)}</button>`).join('')}</div><div class="card"><p><b>${esc(idSentence(sel)||'…')}</b></p></div><div class="fb" id="ifb"></div><div class="row"><button class="btn main" id="iY">${esc(t('idDone'))}</button></div>`;
    $('dlgP').querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{const i=+b.dataset.w;if(sel.includes(i))sel=sel.filter(x=>x!==i);else if(sel.length<3)sel.push(i);paint()});
    $('iY').onclick=()=>{if(preview||sel.length===3)res(1);else $('ifb').textContent=t('idNeed3')};};paint();$('ovDlg').classList.add('on')});
  if(!preview){P.mdWho=sel;save();}await step({who,title:t('idTitle'),body:`<div class="card"><p><b>${esc(idSentence(sel))}</b></p></div>`,btn:t('continue')});
}
function unlockCos(id){if(P.cos.includes(id))return '';P.cos.push(id);if(!P.wear.includes(id))P.wear.push(id);save();fx.push({x:P.x+15,y:P.y-40,txt:t('gotCos',C().cos[id]),life:110,info:1});return `<p class="cos">${esc(t('gotCos',C().cos[id]))}</p>`}
async function promote(){
  if(P.rank!==3||!P.conv.length)return;
  P.rank=4;gain(100);save();say('mdMsg');fx.push({ring:1,x:P.x+15,y:P.y+24,life:40});
  const cz=unlockCos('cape');
  await milestoneStep('md',{title:t('mdTitle'),body:`<p>${esc(t('mdBody',name))}</p>${cz}<p class="cos">🔑 ${esc(dL('대표간사에게 집 열쇠를 받았어요! 순장마을 오른쪽 "🏠 내 집" 포털로 들어가 보세요.','The staff leader gave you a house key! Enter through the "🏠 My home" portal on the right side of MD Village.'))}</p><p class="ref">EXP +100 · ${esc(t('mdBagTip'))}</p>`,btn:t('amen'),noStop:1});
}
async function guideFlow(){
  const who=npcN('guide');
  const r=await step({who,npc:npcLine(who,t(P.rank?'guideHi':'guideSeeker')),keep:1,
    opts:[{t:t('reviewLaws'),ok:1,v:'tut'},{t:t('reviewFour'),ok:1,v:'four'},{t:t('reviewSfl'),ok:1,v:'sfl'},{t:t('whatNow'),ok:1,v:'goal'}]});
  if(r.v==='tut')return tutorial();
  if(r.v==='four'){for(let i=0;i<4;i++)await step({who:'THE FOUR',body:fourCard(i),noStop:i<3?0:1,btn:i<3?t('next'):t('close')});return}
  if(r.v==='sfl'){await step({who,body:`<p>${esc(C().ui.threeKinds)}</p>${circlesSVG(1)}<div class="card"><b>${esc(t('fourSteps'))}</b>${list(C().sflSteps)}</div><p>${esc(t('breathSummary'))}</p>`,btn:t('close'),noStop:1});return}
  await step({who,npc:npcLine(who,goal()),btn:t('ok'),noStop:1});
}

// ================= 세계지도 =================
// Storybook atlas: simplified Natural Earth public-domain land outlines.
const ATLAS_PATHS={"af":"M460.2 227.2 L438.8 207.8 L436.3 201.5 L439.6 195.4 L437.7 185.9 L440.4 179.2 L447.4 169.5 L456.3 163.8 L456.9 157.2 L465.3 149.3 L474.6 150.8 L495.5 146.0 L507.4 146.0 L505.6 154.2 L527.3 162.9 L533.4 156.5 L551.7 161.4 L565.0 160.6 L566.6 164.8 L564.7 169.0 L560.4 164.0 L561.2 166.8 L571.4 183.4 L573.0 191.8 L587.4 207.3 L585.9 208.9 L590.6 212.1 L606.8 208.9 L600.5 224.8 L579.9 244.4 L577.2 249.6 L576.2 254.1 L581.1 274.4 L577.8 279.5 L566.3 287.1 L567.9 297.8 L560.8 301.8 L559.9 309.3 L550.0 319.3 L529.8 324.3 L525.6 322.7 L525.2 316.5 L517.7 305.2 L515.4 292.8 L509.3 282.8 L513.9 264.6 L509.5 250.5 L501.8 240.8 L503.3 228.7 L501.1 226.2 L494.6 227.4 L490.7 222.4 L460.2 227.2 Z M604.5 277.7 L603.7 276.2 L596.8 299.9 L589.2 300.0 L587.3 292.7 L590.0 287.8 L590.2 278.2 L598.3 274.2 L602.0 267.9 L604.5 277.7 Z","as":"M600.7 203.3 L587.8 206.7 L584.8 194.7 L565.9 168.4 L565.0 160.6 L569.7 147.1 L548.6 147.1 L544.9 140.1 L563.1 133.8 L580.1 136.3 L583.4 133.9 L579.4 130.0 L597.5 135.8 L600.5 134.3 L605.0 138.2 L601.2 141.7 L602.0 144.8 L613.5 146.3 L613.6 141.4 L610.7 138.7 L611.2 136.6 L615.7 136.4 L613.2 133.5 L611.0 136.0 L610.2 131.9 L604.8 127.4 L611.5 125.8 L611.5 121.8 L600.5 122.5 L595.2 118.0 L597.9 112.9 L600.5 114.3 L605.9 109.8 L618.2 112.5 L632.1 112.0 L628.7 109.1 L633.0 106.6 L632.4 104.1 L651.3 100.6 L662.1 105.3 L670.7 102.9 L678.5 111.9 L686.8 111.3 L696.7 115.9 L708.7 112.0 L721.2 114.7 L725.2 108.9 L749.0 115.8 L763.6 113.4 L772.3 115.2 L779.4 109.1 L778.0 107.2 L786.5 105.4 L792.3 107.1 L796.6 114.6 L804.8 119.5 L814.9 117.8 L810.1 126.0 L804.9 126.5 L805.2 131.5 L801.7 136.6 L796.3 139.4 L801.1 146.8 L800.1 151.0 L793.7 152.7 L792.8 146.9 L794.6 146.5 L789.3 143.5 L790.8 139.9 L780.2 141.5 L783.0 137.8 L781.7 136.5 L771.5 141.9 L776.9 145.9 L783.4 145.1 L775.5 151.4 L782.3 159.4 L780.7 161.9 L782.4 166.0 L774.3 177.1 L767.4 181.5 L754.7 184.9 L753.9 187.6 L749.1 184.1 L742.6 189.0 L750.0 200.1 L750.8 209.1 L740.8 216.7 L740.6 213.4 L728.2 204.8 L726.1 215.1 L735.3 224.3 L738.5 234.8 L731.4 231.2 L728.2 222.0 L723.9 218.7 L724.9 209.6 L721.0 196.0 L713.6 198.2 L713.9 192.8 L706.7 181.5 L695.7 184.7 L694.5 188.0 L679.2 198.6 L678.0 212.3 L672.3 218.2 L662.4 198.3 L660.1 185.0 L654.8 186.2 L644.6 174.9 L632.5 175.8 L622.3 174.2 L620.1 170.7 L612.7 171.5 L601.4 162.8 L599.0 163.7 L600.1 167.2 L606.0 176.6 L607.9 174.0 L608.5 178.4 L613.9 178.2 L619.8 172.5 L621.0 177.9 L628.3 182.7 L619.6 193.7 L600.7 203.3 Z M551.9 135.6 L545.4 138.4 L544.8 134.3 L551.9 135.6 Z M766.9 258.8 L764.1 259.7 L741.3 255.0 L743.0 252.6 L754.7 254.0 L766.9 258.8 Z M742.4 252.5 L734.4 248.5 L716.3 224.4 L721.8 225.0 L737.5 237.7 L736.5 239.8 L743.1 245.6 L742.4 252.5 Z M771.3 237.7 L768.0 248.0 L764.9 248.2 L753.4 245.3 L750.2 237.0 L752.0 233.0 L755.7 233.4 L770.5 220.8 L775.6 224.6 L770.9 230.0 L775.1 235.8 L771.3 237.7 Z M678.8 213.6 L682.8 219.3 L679.3 223.2 L677.6 217.7 L678.8 213.6 Z M755.3 189.2 L751.5 192.9 L749.5 192.1 L750.6 188.8 L755.3 189.2 Z M821.3 258.9 L823.9 256.2 L822.1 251.4 L811.5 246.8 L809.8 248.2 L807.3 245.0 L811.6 243.5 L803.7 240.3 L812.3 239.9 L815.9 246.4 L820.9 242.2 L829.7 244.4 L829.8 260.6 L821.3 258.9 Z M790.6 234.5 L778.1 237.4 L777.7 239.3 L779.9 241.5 L785.9 239.5 L781.3 242.7 L785.4 251.2 L781.3 249.3 L780.0 244.5 L777.1 252.1 L774.5 244.9 L777.7 236.6 L790.6 234.5 Z M799.1 235.2 L798.4 239.9 L796.7 238.7 L796.0 235.5 L797.3 232.6 L799.1 235.2 Z M791.7 223.0 L788.1 222.7 L786.6 218.6 L782.4 220.2 L791.2 215.7 L791.0 213.8 L793.8 220.2 L793.0 222.4 L792.1 219.9 L790.9 221.2 L791.7 223.0 Z M781.9 202.5 L787.4 203.8 L787.7 206.9 L779.2 203.6 L777.3 197.4 L779.4 192.1 L783.4 192.8 L781.9 202.5 Z M782.4 176.0 L780.5 181.5 L779.5 183.5 L777.9 179.6 L782.4 176.0 Z M829.1 149.1 L816.8 155.0 L815.0 152.2 L804.8 154.0 L807.4 155.8 L804.1 161.0 L800.9 155.4 L808.9 150.1 L816.5 149.9 L819.1 145.5 L820.7 146.7 L825.8 143.2 L826.9 137.4 L830.6 135.4 L831.9 140.8 L829.1 149.1 Z M827.1 134.9 L832.1 125.0 L836.9 128.4 L840.4 127.9 L840.9 130.7 L835.1 133.9 L831.2 132.2 L827.1 134.9 Z","eu":"M351.9 227.7 L344.8 232.3 L346.2 223.7 L351.9 227.7 Z M457.9 146.6 L456.7 131.3 L476.6 128.8 L477.0 123.9 L468.6 117.3 L476.0 117.4 L475.2 114.6 L483.3 113.7 L491.7 106.3 L500.1 105.3 L501.2 96.4 L506.2 94.8 L507.1 98.0 L503.9 100.4 L507.1 104.1 L528.8 103.0 L532.7 101.1 L533.5 95.6 L539.8 96.6 L540.6 93.2 L537.9 91.2 L552.2 89.1 L536.7 89.6 L532.9 87.4 L533.4 81.3 L543.0 76.5 L539.3 74.3 L524.3 82.4 L522.5 85.9 L526.6 89.0 L521.7 92.4 L519.4 98.9 L512.1 100.7 L505.7 90.5 L500.8 93.4 L494.1 92.7 L492.4 84.3 L494.7 82.7 L527.6 64.9 L540.9 61.8 L549.9 61.5 L557.6 63.3 L554.4 63.9 L557.1 65.5 L581.8 70.7 L575.2 74.3 L562.3 72.8 L566.3 74.6 L566.7 78.3 L571.8 79.7 L572.2 76.4 L578.2 78.0 L580.3 77.4 L578.6 75.6 L584.4 73.1 L589.0 74.1 L590.4 72.4 L587.8 67.9 L594.7 68.7 L596.1 70.1 L593.0 71.8 L594.9 72.7 L613.2 67.2 L615.1 67.4 L612.6 68.9 L628.7 68.7 L631.5 67.0 L630.2 64.8 L649.9 69.1 L651.6 67.8 L646.0 65.8 L645.4 61.8 L651.6 57.3 L660.0 57.5 L658.2 60.9 L662.7 68.3 L656.8 73.5 L659.6 73.9 L666.1 70.0 L665.8 66.9 L662.5 65.3 L664.5 62.8 L661.3 60.8 L665.7 59.1 L665.2 57.4 L669.4 61.5 L668.2 59.8 L672.4 58.8 L682.1 60.1 L679.7 55.4 L695.3 54.6 L693.3 53.3 L696.2 51.7 L729.9 48.5 L738.8 45.3 L746.0 48.3 L763.1 49.9 L751.3 54.0 L785.5 57.0 L785.7 55.1 L794.9 55.6 L805.6 62.4 L808.0 59.8 L826.9 60.7 L825.1 58.4 L828.4 57.3 L850.8 58.9 L859.4 62.3 L874.3 62.3 L879.1 65.8 L896.2 65.4 L900.6 67.6 L903.6 66.8 L902.7 64.2 L926.4 67.0 L926.4 76.9 L920.0 77.8 L924.5 83.5 L910.7 85.1 L902.4 89.5 L898.9 87.8 L885.6 89.5 L881.8 93.6 L884.7 95.1 L882.1 102.0 L868.8 111.5 L865.5 100.7 L866.7 97.2 L885.9 86.4 L887.9 82.9 L877.1 87.9 L875.1 84.8 L868.7 85.6 L862.5 89.8 L864.5 91.3 L832.7 91.6 L815.1 102.3 L827.0 103.6 L830.5 106.3 L827.4 117.9 L814.5 130.4 L804.3 133.3 L804.9 126.5 L810.1 126.0 L814.9 117.8 L804.8 119.5 L796.6 114.6 L790.2 106.2 L780.1 105.9 L775.8 113.6 L772.3 115.2 L763.6 113.4 L749.0 115.8 L725.2 108.9 L721.2 114.7 L708.7 112.0 L696.7 115.9 L686.8 111.3 L678.5 111.9 L670.7 102.9 L662.1 105.3 L651.3 100.6 L632.4 104.1 L633.0 106.6 L628.7 109.1 L632.1 112.0 L618.2 112.5 L605.9 109.8 L600.5 114.3 L597.9 112.9 L595.2 118.0 L601.8 122.9 L595.8 127.4 L600.5 134.3 L598.6 135.9 L571.0 125.8 L577.0 120.8 L566.7 123.2 L570.1 126.1 L564.0 128.0 L560.5 125.6 L562.6 123.7 L556.3 122.5 L551.5 126.6 L549.4 133.8 L538.8 137.1 L540.5 138.5 L536.1 138.2 L539.6 143.2 L536.5 145.5 L537.4 147.7 L533.7 146.6 L528.0 134.1 L512.6 124.6 L510.6 125.5 L511.2 128.7 L525.8 138.4 L521.8 137.7 L519.9 143.8 L518.2 138.7 L502.0 128.0 L496.2 131.0 L487.7 131.2 L487.5 134.1 L482.0 136.3 L480.3 141.9 L474.7 147.0 L465.5 148.6 L463.8 146.4 L457.9 146.6 Z M500.9 140.9 L500.2 136.4 L502.8 135.8 L504.0 140.8 L500.9 140.9 Z M456.0 104.4 L461.2 101.3 L466.0 102.7 L463.2 108.4 L458.8 109.9 L455.3 109.5 L457.3 106.9 L456.0 104.4 Z M467.4 101.4 L465.6 94.6 L472.5 92.6 L469.9 95.3 L475.1 94.9 L472.3 99.2 L484.2 107.2 L483.6 110.8 L465.7 113.6 L471.5 110.5 L466.9 109.1 L469.5 108.3 L468.6 105.3 L472.7 104.1 L467.4 101.4 Z M430.5 80.2 L423.5 79.4 L426.0 78.3 L420.6 77.1 L424.9 75.9 L419.7 75.3 L444.0 73.2 L446.2 76.5 L430.5 80.2 Z M58.6 74.4 L52.1 75.7 L51.1 78.7 L36.9 74.0 L33.6 76.9 L33.6 67.0 L47.6 73.5 L47.1 71.7 L53.8 72.1 L58.6 74.4 Z M517.4 147.2 L511.2 143.4 L518.5 143.2 L517.4 147.2 Z M533.4 42.2 L519.5 47.6 L505.9 40.5 L522.1 39.5 L533.4 42.2 Z M523.1 38.8 L536.8 38.0 L548.0 39.5 L537.1 41.1 L523.1 38.8 Z M833.5 119.3 L835.9 123.6 L834.0 122.1 L832.4 124.0 L831.9 121.9 L831.4 105.8 L833.8 103.2 L838.7 116.5 L835.1 115.7 L833.5 119.3 Z M618.0 51.8 L650.8 48.2 L625.0 53.7 L617.4 58.5 L622.7 62.6 L608.0 60.7 L618.0 51.8 Z M819.7 51.4 L824.3 49.2 L839.8 50.6 L824.6 53.0 L819.7 51.4 Z M731.1 41.5 L741.3 42.8 L726.6 44.8 L731.1 41.5 Z M715.5 42.0 L706.1 38.8 L717.9 36.5 L728.5 40.1 L727.9 42.4 L715.5 42.0 Z M607.8 37.9 L598.0 39.6 L591.2 38.1 L604.1 37.3 L607.8 37.9 Z","na":"M239.1 169.0 L239.0 186.8 L245.8 193.0 L254.9 190.2 L256.1 185.9 L264.1 184.6 L259.5 198.6 L273.1 200.1 L273.2 212.2 L278.0 216.2 L286.4 215.1 L288.0 219.1 L283.8 215.7 L279.4 220.1 L267.6 213.4 L263.0 205.0 L223.3 192.6 L218.4 188.5 L217.0 181.5 L201.7 166.2 L199.4 160.7 L195.4 159.1 L195.6 163.2 L208.6 180.5 L201.8 176.6 L201.5 173.5 L194.7 169.2 L196.9 167.2 L189.1 156.0 L180.9 152.2 L171.5 138.0 L172.7 125.1 L170.8 118.5 L176.0 121.2 L175.4 116.5 L168.5 113.0 L164.0 111.9 L162.9 108.2 L147.5 93.9 L115.2 87.0 L103.7 91.3 L106.5 86.0 L87.1 99.1 L71.3 103.1 L88.8 95.2 L90.5 91.9 L78.3 92.5 L77.0 89.2 L69.9 87.9 L69.0 84.1 L81.3 79.9 L79.4 78.3 L81.3 77.3 L70.9 78.2 L63.1 75.1 L72.1 72.9 L79.0 74.0 L66.4 68.5 L91.7 61.0 L141.5 67.1 L162.2 63.2 L210.0 70.9 L212.7 69.6 L210.1 68.6 L211.7 67.7 L228.4 70.2 L237.8 67.9 L241.6 68.8 L241.6 71.1 L246.3 66.7 L240.8 64.2 L240.9 61.4 L247.2 60.0 L253.0 63.9 L250.8 65.1 L255.4 65.6 L255.4 68.2 L258.7 66.2 L263.4 71.3 L267.9 64.7 L278.6 67.7 L276.7 69.0 L278.2 71.6 L267.3 72.9 L246.3 87.0 L245.2 91.8 L248.8 92.2 L251.1 96.4 L276.0 101.2 L276.3 105.9 L281.8 111.0 L285.1 107.6 L282.0 102.4 L290.2 97.8 L285.3 92.2 L288.2 89.6 L286.3 83.4 L296.9 83.1 L307.4 86.6 L308.2 91.8 L312.2 93.6 L319.8 88.4 L327.7 96.7 L326.7 98.3 L341.7 105.9 L341.9 108.7 L331.1 113.4 L315.3 113.4 L303.7 121.9 L318.7 115.9 L320.9 117.1 L318.5 118.8 L320.1 123.3 L323.3 124.6 L327.4 124.2 L329.9 121.4 L331.7 124.1 L317.9 130.0 L315.9 127.7 L320.2 125.7 L313.5 126.1 L304.8 131.1 L306.5 134.7 L297.2 136.5 L301.6 136.5 L296.6 136.9 L294.2 141.4 L292.7 140.0 L293.9 142.8 L291.7 145.7 L290.7 140.9 L289.1 143.2 L292.2 149.8 L278.3 160.0 L280.7 175.5 L277.4 173.8 L272.4 163.8 L260.7 162.6 L257.8 163.2 L258.3 165.7 L245.2 164.9 L239.1 169.0 Z M154.7 108.6 L150.0 105.5 L149.7 103.7 L153.3 103.8 L154.7 108.6 Z M229.3 65.4 L225.2 65.6 L226.0 67.5 L217.2 66.4 L199.0 68.0 L189.0 64.5 L201.2 63.5 L187.6 63.1 L192.0 61.2 L183.9 60.5 L194.3 56.2 L207.4 57.1 L211.7 60.3 L211.2 56.7 L213.4 56.4 L229.3 65.4 Z M193.5 55.8 L174.7 62.2 L167.7 59.8 L172.6 55.3 L170.2 53.8 L193.5 55.8 Z M217.9 50.8 L197.6 52.7 L202.8 51.6 L188.1 51.4 L193.8 48.3 L209.5 50.8 L206.0 48.5 L208.2 47.6 L217.9 50.8 Z M191.5 47.3 L182.6 49.4 L175.3 49.2 L184.6 45.8 L191.8 45.4 L191.5 47.3 Z M281.3 80.0 L273.9 79.0 L267.9 81.6 L263.7 80.4 L267.0 75.0 L281.3 80.0 Z M236.8 57.0 L240.6 58.1 L240.1 60.3 L233.7 61.0 L225.8 58.2 L230.9 57.7 L228.2 56.1 L231.1 54.9 L239.1 55.8 L236.8 57.0 Z M243.4 59.3 L243.2 54.8 L255.5 54.8 L246.2 59.4 L243.4 59.3 Z M257.4 53.2 L239.1 47.7 L278.8 50.2 L282.0 52.2 L257.4 53.2 Z M229.8 51.9 L225.6 48.7 L237.6 48.9 L236.6 52.0 L229.8 51.9 Z M245.1 36.6 L267.2 41.2 L249.7 43.7 L247.0 42.7 L249.0 41.1 L240.2 39.2 L245.1 36.6 Z M298.5 188.6 L310.6 191.8 L302.9 194.4 L295.3 192.5 L300.6 191.7 L298.5 188.6 Z M286.6 182.8 L295.7 188.3 L287.2 188.8 L288.8 187.4 L284.8 184.4 L277.1 181.9 L269.3 183.7 L276.0 180.5 L286.6 182.8 Z M339.1 114.5 L347.4 115.9 L348.4 122.3 L345.5 119.6 L342.6 121.7 L332.6 119.2 L341.4 110.0 L339.1 114.5 Z M287.0 57.6 L313.9 66.4 L309.4 67.6 L326.6 72.2 L321.5 76.8 L311.3 73.7 L318.0 78.3 L318.8 82.6 L309.4 79.9 L315.9 84.4 L294.4 77.6 L287.3 78.7 L285.2 77.9 L286.8 76.0 L296.6 75.7 L299.1 70.0 L284.2 64.0 L260.1 63.4 L258.0 62.5 L260.6 61.4 L257.1 61.4 L256.3 58.9 L260.7 55.6 L267.2 55.0 L265.3 56.6 L267.3 58.1 L275.9 55.1 L279.7 59.3 L287.0 57.6 Z M428.3 32.8 L400.9 34.1 L449.7 36.4 L430.3 39.2 L436.0 39.3 L431.1 42.7 L434.2 47.1 L426.2 48.0 L430.8 49.3 L431.4 51.4 L428.7 51.6 L432.0 53.7 L421.6 56.2 L424.7 59.0 L418.5 58.6 L426.1 62.8 L416.7 60.9 L417.5 62.5 L414.6 63.8 L424.6 64.1 L381.3 75.7 L373.8 82.5 L372.4 89.0 L360.3 87.1 L351.9 80.2 L346.2 71.4 L353.8 64.6 L344.4 65.4 L345.2 62.4 L352.6 63.0 L341.5 60.3 L344.3 58.0 L334.7 50.7 L310.1 49.4 L302.9 47.0 L314.4 46.1 L298.2 44.5 L317.0 41.1 L311.3 39.3 L330.5 34.6 L369.6 35.5 L364.0 33.1 L393.0 30.6 L428.3 32.8 Z M290.9 57.4 L282.9 57.6 L279.5 55.2 L286.4 55.3 L290.9 57.4 Z M252.9 34.9 L299.4 31.6 L326.6 33.1 L303.5 40.1 L289.3 41.3 L293.0 43.3 L280.2 49.1 L258.1 48.3 L262.3 46.6 L261.1 44.8 L269.3 45.7 L261.9 43.6 L269.0 41.2 L264.4 39.0 L277.0 38.4 L262.8 38.3 L252.9 34.9 Z","sa":"M309.8 375.8 L300.8 373.1 L294.8 369.0 L303.7 372.1 L309.8 368.5 L318.7 373.7 L309.8 375.8 Z M311.0 367.8 L302.9 371.6 L294.1 367.6 L292.5 358.7 L296.2 354.4 L292.4 353.7 L295.6 347.4 L298.4 348.2 L299.7 343.1 L295.7 345.2 L297.5 330.1 L302.8 318.4 L305.5 283.5 L291.5 274.3 L278.1 249.7 L282.2 244.6 L279.2 243.6 L281.4 236.1 L288.7 228.5 L287.9 216.9 L294.2 210.5 L302.0 207.2 L302.2 215.5 L302.9 210.8 L306.5 207.8 L310.9 211.8 L326.5 211.4 L325.3 213.3 L338.3 223.2 L346.2 223.7 L344.8 232.3 L348.7 232.7 L352.7 227.6 L356.1 233.7 L355.0 238.2 L359.4 238.6 L359.5 241.1 L361.4 239.4 L368.6 241.8 L369.4 244.7 L380.9 245.1 L391.7 250.8 L393.9 256.2 L384.1 270.4 L378.5 292.4 L361.8 299.7 L358.8 309.1 L346.6 323.3 L340.6 324.5 L335.1 322.1 L339.2 329.5 L333.1 334.0 L325.4 334.3 L324.4 339.8 L318.5 339.8 L322.6 343.6 L318.3 345.9 L317.4 349.7 L313.1 351.0 L312.4 352.8 L317.2 355.1 L308.5 363.8 L311.0 367.8 Z","oc":"M846.8 345.2 L842.2 346.0 L839.0 338.9 L847.8 339.4 L846.8 345.2 Z M786.7 322.0 L777.3 322.3 L772.7 325.0 L765.3 322.8 L767.2 317.9 L761.1 302.8 L763.3 303.2 L762.1 293.7 L779.7 286.8 L791.7 273.3 L795.1 272.3 L801.5 275.1 L803.9 269.1 L808.8 268.0 L808.2 265.6 L818.5 267.4 L816.0 275.2 L827.7 281.9 L833.4 264.5 L836.9 274.1 L840.5 275.2 L843.0 285.0 L849.1 288.6 L859.8 302.7 L859.2 316.5 L852.0 330.8 L842.9 334.8 L839.7 332.0 L836.2 334.2 L828.8 332.3 L822.5 326.3 L822.8 323.3 L819.3 325.4 L821.8 319.6 L817.3 324.5 L813.0 318.9 L801.2 316.3 L788.1 319.7 L786.7 322.0 Z M829.7 244.4 L846.2 253.1 L845.0 256.3 L853.7 264.2 L846.8 263.1 L839.0 256.9 L833.7 261.1 L829.8 260.6 L829.7 244.4 Z M893.4 352.6 L908.5 338.4 L912.1 340.5 L909.2 346.8 L905.2 347.7 L899.9 353.7 L893.4 352.6 Z M914.2 340.7 L913.8 337.0 L911.1 336.0 L913.2 330.7 L908.1 323.6 L916.4 331.1 L922.7 331.5 L914.2 340.7 Z"};
const ATLAS_META={na:[222,96],sa:[332,282],eu:[503,83],af:[520,230],as:[732,115],oc:[836,307]};
function atlasLabel(x,y,txt,open){
  const width=Math.max(86,Array.from(txt).reduce((n,c)=>n+(/[^ -]/.test(c)?15:8),0)+34);
  return `<g pointer-events="none"><rect class="lab" x="${x-width/2}" y="${y-14}" width="${width}" height="30" rx="15" fill="#fff8ea" stroke="${open?'#8b7458':'#bfb29f'}" stroke-width="1.7"/><text x="${x}" y="${y+5}" text-anchor="middle" font-size="15" fill="#5f4d3d">${esc(txt)}</text>${open?'':`<text x="${x}" y="${y+30}" text-anchor="middle" font-size="12" fill="#8a7b6b">${esc(t('soon'))}</text>`}</g>`;
}
function atlasWave(x,y,w=22){return `<path d="M${x} ${y} q ${w*.5} -5 ${w} 0 m -${w*.7} 9 q ${w*.35} -3 ${w*.7} 0" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="2" stroke-linecap="round"/>`;}
function atlasCloud(x,y,s=1){return `<g transform="translate(${x} ${y}) scale(${s})" opacity=".84"><ellipse cx="-18" cy="4" rx="19" ry="10" fill="#fffdf5"/><ellipse cx="2" cy="-1" rx="23" ry="14" fill="#fffdf5"/><ellipse cx="24" cy="5" rx="17" ry="10" fill="#fffdf5"/></g>`;}
function atlasFlower(x,y,c){return `<g transform="translate(${x} ${y})"><path d="M0 6 V-4" stroke="#86a76a" stroke-width="1.4" stroke-linecap="round"/><circle cx="0" cy="-6" r="3.2" fill="${c}" stroke="#fff8ea" stroke-width="1"/></g>`;}
function atlasTree(x,y,s=1,c1='#9fc98e',c2='#84b87d'){return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 10 V-4" stroke="#a17958" stroke-width="4" stroke-linecap="round"/><circle cx="-7" cy="-9" r="9" fill="${c1}" stroke="#6e966a" stroke-width="1.1"/><circle cx="4" cy="-11" r="10" fill="${c2}" stroke="#6e966a" stroke-width="1.1"/><circle cx="11" cy="-2" r="8" fill="${c1}" stroke="#6e966a" stroke-width="1.1"/></g>`;}
function atlasPine(x,y,s=1){return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 12 V-4" stroke="#9f7a59" stroke-width="3.7" stroke-linecap="round"/><path d="M-12 7 L0 -12 L12 7Z" fill="#86b07f" stroke="#6d9468" stroke-width="1.1"/><path d="M-9 0 L0 -17 L9 0Z" fill="#98c18d" stroke="#6d9468" stroke-width="1.1"/></g>`;}
function atlasMountain(x,y,s=1){return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-29 12 L-13 -17 L0 0 L15 -22 L36 12Z" fill="#9dbdae" stroke="#7d9d90" stroke-width="1.2"/><path d="M-18 -5 L-13 -17 L-4 -5 L-12 -8Z M7 -8 L15 -22 L24 -8 L15 -12Z" fill="#fff8ef"/></g>`;}
function atlasHouse(x,y,roof='#97b7de',base='#fbf2e0',kind='cottage'){
  const body = kind==='chapel'
    ? `<path d="M-23 12 V-4 H23 V12" fill="${base}"/><path d="M-28 -3 L0 -24 L28 -3Z" fill="${roof}"/><path d="M-7 12 V1 H7 V12" fill="#b68858"/><path d="M-18 0 H-10 V9 H-18Z M10 0 H18 V9 H10Z" fill="#cfe9f5"/><path d="M0 -32 V-17 M-7 -24 H7" stroke="#9c7a5b" stroke-width="2.2" stroke-linecap="round"/>`
    : kind==='hanok'
    ? `<path d="M-24 12 V-3 H24 V12" fill="${base}"/><path d="M-30 -4 Q0 -24 30 -4" fill="${roof}"/><path d="M-26 -1 Q0 -14 26 -1" fill="none" stroke="#6d5b4b" stroke-width="2"/><path d="M-6 12 V2 H6 V12" fill="#b68858"/><path d="M-17 1 H-8 V9 H-17Z M8 1 H17 V9 H8Z" fill="#d9eef5"/>`
    : kind==='hall'
    ? `<path d="M-28 12 V-8 H28 V12" fill="${base}"/><path d="M-34 -6 L0 -29 L34 -6Z" fill="${roof}"/><path d="M-22 12 V0 H-16 V12 M-7 12 V0 H-1 V12 M8 12 V0 H14 V12" fill="#f9efdc" stroke="#8f765b" stroke-width="1.3"/><path d="M-7 12 V1 H7 V12" fill="#b68858"/>`
    : `<path d="M-22 12 V-1 H22 V12" fill="${base}"/><path d="M-28 0 Q0 -22 28 0" fill="${roof}"/><path d="M-6 12 V2 H6 V12" fill="#b68858"/><path d="M-16 1 H-8 V9 H-16Z M8 1 H16 V9 H8Z" fill="#cfe8ef"/>`;
  return `<g transform="translate(${x} ${y})" stroke="#7e654d" stroke-width="1.5" stroke-linejoin="round">${body}</g>`;
}
function atlasLandmark(x,y,k){
  let body='';
  if(k==='uct') body = `${atlasMountain(-18,-1,.92)}${atlasHouse(18,6,'#9ec1e0','#fff8ea','hall')}${atlasTree(38,8,.84)}${atlasFlower(5,18,'#f1a9b5')}`;
  else if(k==='icn') body = `${atlasHouse(-10,8,'#8da7d6','#fff5e8','hanok')}${atlasHouse(20,9,'#a8c9a4','#fff5e8','cottage')}${atlasTree(39,8,.8,'#b8ca94','#93b984')}${atlasFlower(3,19,'#f7d48b')}`;
  return `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="16" rx="36" ry="8" fill="rgba(83,136,132,.15)"/>${body}<path d="M34 -18 V4" stroke="#9c7a59" stroke-width="2"/><path d="M34 -18 H51 L47 -11 H34Z" fill="#f2bd75" stroke="#9c7a59" stroke-width="1.4"/><path d="M38.7 -16 V-13 M37.1 -14.5 H40.3" stroke="#fff9ed" stroke-width="1.4"/></g>`;
}
function atlasPin(x,y,label,tx,ty){return `<g pointer-events="none"><circle cx="${x}" cy="${y}" r="8.4" fill="#ffe3a3" stroke="#c98e67" stroke-width="1.3"/><circle cx="${x}" cy="${y}" r="3.5" fill="#fff8ea"/><path d="M${x} ${y} Q ${(x+tx)/2} ${(y+ty)/2-8} ${tx} ${ty}" stroke="#b18a63" stroke-width="1.15" fill="none" stroke-dasharray="3 4"/><rect x="${tx-65}" y="${ty-18}" width="130" height="21" rx="10.5" fill="rgba(255,248,236,.96)" stroke="#bea487" stroke-width="1.2"/><text x="${tx}" y="${ty-4.5}" text-anchor="middle" font-size="11.5" fill="#5f4d3d">${esc(label)}</text></g>`;}
function atlasContinentDecor(id){
  if(id==='na') return `${atlasMountain(190,135,.8)}${atlasPine(246,121,.9)}${atlasPine(262,128,.78)}${atlasTree(228,107,.72)}`;
  if(id==='sa') return `${atlasTree(327,264,.95,'#a5ca90','#84b77b')}${atlasTree(350,277,.8,'#9ec78d','#8dbe7f')}${atlasFlower(344,295,'#f1a9b5')}`;
  if(id==='eu') return `${atlasHouse(506,88,'#97b7de','#fbf2e0','chapel')}${atlasTree(529,95,.66)}${atlasFlower(490,102,'#fff3df')}`;
  if(id==='af') return `${atlasLandmark(480,309,'uct')}${atlasHouse(530,258,'#a9c9a4','#fbf2e0','chapel')}${atlasTree(551,246,.95)}${atlasTree(564,272,.82)}${atlasFlower(540,287,'#f1a9b5')}${atlasFlower(553,286,'#f7d48b')}${atlasFlower(567,292,'#fff3df')}`;
  if(id==='as') return `${atlasLandmark(805,160,'icn')}${atlasHouse(742,126,'#8da7d6','#fff4e8','hanok')}${atlasTree(770,130,.82,'#b8ca94','#95ba84')}${atlasPine(786,124,.72)}${atlasFlower(757,145,'#dcb0ef')}`;
  if(id==='oc') return `${atlasHouse(835,307,'#a8c9a4','#fff4e8','cottage')}${atlasTree(857,309,.78)}${atlasFlower(822,319,'#f7d48b')}`;
  return '';
}
function atlasSeaPattern(){return Array.from({length:24},(_,i)=>atlasWave(25+(i*137)%900,68+((i*61)%320),20+((i*17)%8))).join('');}

const atlasKoTag={sunjang:'순장마을',uct:'케이프타운 · 계단 캠퍼스',su:'스텔렌보스 · 케이프 더치',ufs:'블룸폰테인 · 붉은 벽돌',up:'프리토리아 · 자카란다',wits:'요하네스버그 · 도시형',icn:'인천 · 전망타워',sel:'서울 · 샤 정문',dgu:'대구 · 캠퍼스 거리',bsn:'부산 · 산자락 캠퍼스'};
const atlasEnTag={sunjang:'Cozy home village',uct:'Cape Town · iconic steps',su:'Stellenbosch · Cape Dutch',ufs:'Bloemfontein · brick campus',up:'Pretoria · jacaranda',wits:'Johannesburg · urban campus',icn:'Incheon · observatory tower',sel:'Seoul · Sha gate',dgu:'Daegu · campus road',bsn:'Busan · hillside campus'};
function atlasTag(map){return lang==='ko'?(atlasKoTag[map]||mapName(map)):(atlasEnTag[map]||mapName(map));}
function atlasSceneFrame(inner,view='0 0 170 104',cls='atlasThumb'){return `<svg class="${cls}" viewBox="${view}" role="img" aria-hidden="true">${inner}</svg>`}
function atlasTableSilhouette(x,y,s=1){return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-48 20 C-36 6 -28 -12 -15 -18 C-4 -23 2 -23 15 -23 H34 C46 -23 60 -16 76 -1 C82 5 90 11 103 16 L103 24 L-48 24Z" fill="#8fa0a3" stroke="#7c8d90" stroke-width="1.8" stroke-linejoin="round"/><path d="M-4 -22 H36" stroke="#d8d7d0" stroke-width="2.4" stroke-linecap="round" opacity=".85"/><path d="M-48 20 C-28 8 -9 -3 8 3 C30 10 51 3 74 8 C84 10 94 14 103 16" fill="none" stroke="rgba(83,89,92,.16)" stroke-width="7" stroke-linecap="round"/></g>`}
function atlasMiniGate(x,y,kind='sha'){
  if(kind==='sha') return `<g transform="translate(${x} ${y})"><path d="M-34 18 L0 -16 L34 18" fill="none" stroke="#b6987e" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M48 -44 V22" stroke="#88796d" stroke-width="9" stroke-linecap="round"/><path d="M48 -44 H20" stroke="#88796d" stroke-width="9" stroke-linecap="round"/><path d="M48 -10 H30 M48 10 H36" stroke="#88796d" stroke-width="7" stroke-linecap="round"/><rect x="-22" y="-2" width="44" height="13" rx="5" fill="#e9f3fa" stroke="#8d755d" stroke-width="1.6"/><circle cx="48" cy="22" r="3.5" fill="#8d755d"/></g>`;
  return `<g transform="translate(${x} ${y})"><path d="M-40 18 H40" stroke="#8f755f" stroke-width="6" stroke-linecap="round"/><path d="M-33 18 V-14 M33 18 V-14" stroke="#8f755f" stroke-width="6" stroke-linecap="round"/><path d="M-38 -14 H38" stroke="#c09b72" stroke-width="8" stroke-linecap="round"/><path d="M-6 -14 V-26 M6 -14 V-26" stroke="#c09b72" stroke-width="4" stroke-linecap="round"/></g>`;
}
function atlasTower(x,y){return `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="16" rx="18" ry="5" fill="rgba(86,131,140,.16)"/><path d="M-8 16 L-4 -30 H4 L8 16Z" fill="#dfe8ee" stroke="#7d95a2" stroke-width="1.8"/><path d="M-2 -30 H2" stroke="#7d95a2" stroke-width="2"/><path d="M-13 2 H13" stroke="#7d95a2" stroke-width="2"/><path d="M-10 -10 H10" stroke="#7d95a2" stroke-width="2"/><circle cx="0" cy="-37" r="4" fill="#f3d28a" stroke="#ae8960" stroke-width="1.2"/></g>`}
function atlasLake(x,y,w=26,h=10){return `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="0" rx="${w}" ry="${h}" fill="#a8d6dd" stroke="#86b5bc" stroke-width="1.3"/><path d="M-${w*.62} 0 q ${w*.22} -2 ${w*.44} 0 m ${w*.1} 3 q ${w*.2} -2 ${w*.4} 0" fill="none" stroke="#eefcff" stroke-width="1.4" stroke-linecap="round" opacity=".88"/></g>`}
function atlasPlaneMini(x,y){return `<g transform="translate(${x} ${y}) scale(.92)"><path d="M-18 5 L6 5 22 0 6 -4 -18 -4 -26 -10 -32 -10 -28 -4 -36 -2 -36 2 -28 4 -32 10 -26 10Z" fill="#fff8ef" stroke="#9d8670" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="0" r="1.4" fill="#9fc7db"/></g>`}
function atlasShipMini(x,y){return `<g transform="translate(${x} ${y})"><path d="M-30 11 H18 L30 2 38 2 38 11 46 11 46 16 -32 16Z" fill="#6f8ea1" stroke="#6d645b" stroke-width="1.4"/><path d="M-24 11 H12 V-8 H-6 L-12 -14 H-24Z" fill="#dce6e9" stroke="#6d645b" stroke-width="1.4"/><path d="M4 -8 V-22" stroke="#7f654e" stroke-width="2.2"/><path d="M4 -22 H24 L20 -14 H4Z" fill="#f2c66f" stroke="#7f654e" stroke-width="1.2"/></g>`}
function atlasRegionThumb(map,current){
  const here=map===current; const overlay=here?`<g><rect x="102" y="9" width="56" height="16" rx="8" fill="#fffef8" stroke="#d8aa69" stroke-width="1.2"/><text x="130" y="20.4" text-anchor="middle" font-size="9.6" fill="#8a5b35">${esc(lang==='ko'?'현재 위치':'Here')}</text></g>`:'';
  let inner = `<defs><linearGradient id="gSky${map}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#cae8ef"/><stop offset="100%" stop-color="#f4efe2"/></linearGradient><linearGradient id="gSea${map}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#9bcfd8"/><stop offset="100%" stop-color="#7db8c5"/></linearGradient></defs><rect width="170" height="104" rx="18" fill="url(#gSky${map})"/><circle cx="131" cy="21" r="15" fill="#fff0ba" opacity=".92"/><path d="M0 72 Q32 54 63 61 T118 64 T170 57 V104 H0Z" fill="#c7dcb1"/><path d="M0 78 Q35 68 70 76 T140 75 T170 71 V104 H0Z" fill="#acc694"/><path d="M0 94 H170 V104 H0Z" fill="#f1dcb4"/>`;
  if(map==='uct') inner += `${atlasTableSilhouette(14,38,.94)}<path d="M0 79 H170 V104 H0Z" fill="#e7d5ae" opacity=".55"/>${atlasHouse(85,76,'#b99f8f','#efe3d0','hall')}${atlasTree(36,75,.78,'#9fc58d','#84b87d')}${atlasTree(132,73,.72,'#b0cd92','#8fbc7f')}<path d="M57 87 H113" stroke="#d8ccb5" stroke-width="3.6" stroke-linecap="round"/><path d="M61 83 H109 M64 79 H106 M68 75 H102" stroke="#efe6d4" stroke-width="3" stroke-linecap="round" opacity=".9"/><path d="M60 68 C58 62 64 56 60 50 M67 67 C64 60 70 54 67 48" fill="none" stroke="#7aa376" stroke-width="1.8" stroke-linecap="round"/>`;
  else if(map==='su') inner += `${atlasHouse(64,78,'#93a9bd','#fbf2e0','hall')}${atlasHouse(112,76,'#8ea7bc','#fff4e6','cottage')}${atlasTree(33,76,.84,'#a7c99a','#83b77a')}${atlasTree(138,76,.78,'#a7c99a','#83b77a')}<path d="M46 60 Q64 44 82 60" fill="none" stroke="#6e655e" stroke-width="2"/><path d="M90 58 Q112 40 134 58" fill="none" stroke="#6e655e" stroke-width="2"/>`;
  else if(map==='ufs') inner += `${atlasHouse(84,76,'#b87e6c','#f3eadc','hall')}${atlasHouse(122,79,'#c48874','#f7efe3','cottage')}${atlasTree(42,76,.82,'#b4c79a','#8fbf7f')}<rect x="59" y="82" width="50" height="8" rx="4" fill="#9fbc84"/>`;
  else if(map==='up') inner += `${atlasHouse(85,77,'#c7846e','#f4eadb','hall')}${atlasTree(40,74,.82,'#bfafd9','#a786d1')}${atlasTree(130,72,.76,'#c7b8e4','#ad8ed9')}<path d="M56 81 H114" stroke="#e3d7bf" stroke-width="3.5" stroke-linecap="round"/>`;
  else if(map==='wits') inner += `<path d="M113 60 H150" stroke="#9ab2bb" stroke-width="2"/>${atlasHouse(82,79,'#9e8fa3','#f0e4d4','hall')}${atlasHouse(128,78,'#a5b6c0','#f3eadf','cottage')}${atlasMiniGate(54,82,'wits')}<rect x="0" y="90" width="170" height="14" fill="#e8dbc6" opacity=".52"/>`;
  else if(map==='icn') inner += `${atlasLake(44,84,30,11)}${atlasTower(116,67)}${atlasHouse(78,79,'#8eaac6','#fff4e8','cottage')}${atlasTree(142,76,.72,'#a8c991','#8dbb7f')}`;
  else if(map==='sel') inner += `<path d="M0 70 Q26 58 60 63 T120 60 T170 62 V104 H0Z" fill="#becfa9"/>${atlasMiniGate(84,76,'sha')}${atlasPine(30,76,.8)}${atlasPine(142,74,.76)}${atlasTree(120,75,.65,'#a7c792','#89b57b')}`;
  else if(map==='dgu') inner += `${atlasHouse(74,79,'#94b2d1','#fff2e7','hanok')}${atlasHouse(117,80,'#a8c9a4','#fff4ea','cottage')}${atlasTree(38,75,.75,'#a8c893','#89b87d')}${atlasFlower(136,89,'#f0afbb')}<path d="M0 92 H170" stroke="#ceb889" stroke-width="4" opacity=".52"/>`;
  else if(map==='bsn') inner += `<rect x="0" y="79" width="170" height="25" fill="url(#gSea${map})" opacity=".85"/><path d="M0 79 Q34 65 62 74 T121 74 T170 70 V79 H0Z" fill="#c3d8af"/>${atlasHouse(63,62,'#9bafc4','#fff0e3','hall')}${atlasMiniGate(122,67,'wits')}${atlasShipMini(27,85)}`;
  else if(map==='sunjang') inner += `${atlasHouse(60,76,'#c9958f','#fff4e7','cottage')}${atlasHouse(107,74,'#9cb98c','#fff4e7','cottage')}${atlasTree(33,76,.74,'#acd091','#8db97c')}${atlasFlower(135,87,'#f0afbb')}${atlasShipMini(28,85)}`;
  inner += `${overlay}<rect x="1" y="1" width="168" height="102" rx="17" fill="none" stroke="#fff9ee" stroke-width="2"/>`;
  return atlasSceneFrame(inner);
}
function atlasCountryThumb(country,current){
  const maps=(country.camps||[]).map(c=>c.map).filter(Boolean);
  let main=maps[0]||'sunjang';
  if(country.id==='za') main='uct'; else if(country.id==='kr') main='sel';
  return atlasRegionThumb(main,current).replace('class="atlasThumb"','class="atlasThumb atlasThumbCountry"');
}
function atlasDestination(from){
  if(!navTarget)return null;
  const first=navRoute(from,navTarget.map)?.[0];
  return first?.portal.to==='world'?first.to:null;
}
function atlasWorldCards(continent,country,w,current,back,destination=null){
  const targetLabel=lang==='ko'?'길 안내 목적지':'Route destination';
  const homeCard=back!=='sunjang'?`<div class="atlasReturn"><button class="atlasBtn atlasHomeLink" data-pick="home"${destination==='sunjang'?' data-route-target="true"':''}><svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true"><path d="M3 11 12 3l9 8v10H3Z" fill="#d8e6c8" stroke="#67866b" stroke-width="1.5" stroke-linejoin="round"/><path d="M1 11 12 2l11 9" fill="none" stroke="#a27d64" stroke-width="2" stroke-linecap="round"/><path d="M10 21v-7h4v7" fill="#a98b70"/></svg><span>${esc(t('goHome',mapName('sunjang')))}</span>${destination==='sunjang'?`<small class="atlasDestination">${esc(targetLabel)}</small>`:''}</button></div>`:'';
  if(country){const options=activeWorldOptions(country);return `<div class="atlasPlainList">${options.map(o=>`<button class="atlasBtn atlasPlain${o.map===current?' atlasHere':''}" data-pick="${esc(o.map)}"${o.map===destination?' data-route-target="true"':''}>${esc(o.t)}${o.map===destination?` <span class="atlasDestination">${esc(targetLabel)}</span>`:''}${o.map===current?` <span class="atlasHereLabel">${esc(lang==='ko'?'현재 위치':'Here')}</span>`:''}</button>`).join('')}</div>${homeCard}`;}
  const options=continent?activeCountries(continent).map(c=>({id:c.id,label:countryLabel(c,w)})):WORLD.filter(c=>activeCountries(c).length).map(c=>({id:c.id,label:w[c.id]}));
  return `<div class="atlasPlainList">${options.map(o=>`<button class="atlasBtn atlasPlain" data-pick="${esc(o.id)}">${esc(o.label)}</button>`).join('')}</div>${homeCard}`;
}
function atlasPanelTitle(continent,country,w){
  return country?countryLabel(country,w):continent?w[continent.id]:(lang==='ko'?'여행 지도':'Travel atlas');
}

function atlasContinent(c,w){
  const open=c.cs.some(x=>x.camps.some(y=>y.map));
  const [x,y]=ATLAS_META[c.id];
  const side=open?'#c3a079':'#b8b8ad';
  return `<g class="ct ${open?'':'lock'}" data-c="${c.id}" tabindex="${open?0:-1}" role="button" aria-label="${esc(w[c.id])}" aria-disabled="${!open}" style="cursor:${open?'pointer':'default'}"><g class="atlas-land"><path d="${ATLAS_PATHS[c.id]}" transform="translate(5 14)" fill="rgba(80,129,123,.18)" filter="url(#atlasShadow)"/>${Array.from({length:4},(_,i)=>`<path d="${ATLAS_PATHS[c.id]}" transform="translate(0 ${4-i})" fill="${side}" stroke="${side}" stroke-width="1" stroke-linejoin="round"/>`).join('')}<path class="atlas-top" d="${ATLAS_PATHS[c.id]}" fill="url(#${open?'atlasLand':'atlasMuted'})" stroke="${open?'#6f9a6a':'#c6cebf'}" stroke-width="1.2" stroke-linejoin="round"/><path d="${ATLAS_PATHS[c.id]}" fill="url(#atlasHighlight)" opacity=".24" stroke="rgba(255,255,255,.45)" stroke-width=".6" stroke-linejoin="round"/></g></g>`;
}
function atlasSVG(w){
  const continents=WORLD.map(c=>atlasContinent(c,w)).join('');
  return `<svg class="world atlas" viewBox="0 0 960 440" role="group" aria-label="${esc(t('worldTitle'))}"><defs><filter id="atlasShadow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4.5"/></filter><linearGradient id="atlasSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#dff4f0"/><stop offset="55%" stop-color="#9ed6db"/><stop offset="100%" stop-color="#7abfca"/></linearGradient><linearGradient id="atlasLand" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e8f1c0"/><stop offset="100%" stop-color="#9fc98e"/></linearGradient><linearGradient id="atlasMuted" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ecebde"/><stop offset="100%" stop-color="#cfd5c7"/></linearGradient><linearGradient id="atlasHighlight" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#ffffff"/></linearGradient><radialGradient id="atlasSun" cx="50%" cy="0%" r="75%"><stop offset="0%" stop-color="rgba(255,244,191,.92)"/><stop offset="100%" stop-color="rgba(255,244,191,0)"/></radialGradient><pattern id="atlasPaper" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r=".7" fill="#fff" opacity=".18"/><circle cx="13" cy="12" r=".55" fill="#567f7a" opacity=".08"/></pattern></defs><rect width="960" height="440" rx="18" fill="url(#atlasSea)"/><rect width="960" height="440" fill="url(#atlasPaper)"/><circle cx="792" cy="74" r="40" fill="#fff1bc" opacity=".96"/><circle cx="792" cy="74" r="78" fill="url(#atlasSun)"/>${atlasCloud(85,220,.8)}${atlasCloud(408,345,.7)}${atlasCloud(915,320,.65)}<g fill="none" stroke="#f8fff6" stroke-width="2" opacity=".6">${atlasSeaPattern()}</g>${continents}<g pointer-events="none"><path d="M525 322 Q612 385 728 270 Q782 207 793 145" fill="none" stroke="#fff6d1" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 11"/><path d="M525 322 Q612 385 728 270 Q782 207 793 145" fill="none" stroke="#c79b60" stroke-width="1.4" stroke-dasharray="2 11"/><g transform="translate(74 348)"><circle r="30" fill="#fff8e8" stroke="#b79d73" stroke-width="2"/><path d="M0 -24 L6 -5 L24 0 L6 5 L0 24 L-6 5 L-24 0 L-6 -5Z" fill="#e4c48d" stroke="#b79d73"/><path d="M0 -24 L6 -5 L0 0Z" fill="#ba7f64"/><text y="-34" text-anchor="middle" font-size="12" fill="#5f4d3d">N</text></g><text x="480" y="418" text-anchor="middle" font-size="14" fill="#4f6d67">Movements everywhere!</text></g>${WORLD.map(c=>{const open=activeCountries(c).length>0,[x,y]=ATLAS_META[c.id];return `<g class="ct atlas-name ${open?'':'lock'}" data-c="${c.id}" role="button" tabindex="${open?0:-1}" aria-label="${esc(w[c.id])}" aria-disabled="${!open}"><rect class="hit" x="${x-65}" y="${y-17}" width="130" height="34" rx="17" fill="transparent" pointer-events="all"/>${atlasLabel(x,y,w[c.id],open)}</g>`}).join('')}<rect x="5" y="5" width="950" height="430" rx="15" fill="none" stroke="#fff7df" stroke-width="2" pointer-events="none"/></svg>`;
}
// ================= 비행기 티켓 =================
const TICKET_COST=200,TICKET_MAX=3;
const countryOf=m=>{const base=MAPS[m]&&MAPS[m].town||m;for(const c of WORLD)for(const k of c.cs)if(k.camps.some(x=>x.map===base))return k.id;return null};
async function travelAgent(){const who=npcN('agent');
  for(;;){const st=Math.floor(P.stars),have=P.tix|0;
    const r=await step({who,npc:npcLine(who,t('agentHi',TICKET_COST,have)),keep:1,noStop:1,opts:[{t:t('agentBuy',TICKET_COST),ok:1,v:'buy'},{t:t('agentInfo'),ok:1,v:'info'},{t:t('close'),ok:1,v:0}]});
    if(r.v==='info'){await step({who,npc:npcLine(who,t('agentRules',TICKET_COST)),btn:t('ok'),noStop:1});continue}
    if(r.v!=='buy')return;
    if(have>=TICKET_MAX){await step({who,npc:npcLine(who,t('agentMax',TICKET_MAX)),btn:t('ok'),noStop:1});continue}
    if(st<TICKET_COST){await step({who,npc:npcLine(who,t('agentPoor',TICKET_COST,st)),btn:t('ok'),noStop:1});continue}
    P.stars-=TICKET_COST;P.tix=have+1;save();say('agentBought',P.tix);fx.push({x:P.x+15,y:P.y-40,txt:'🎫 +1',life:90,info:1});
  }}
async function worldMap(from){
 const back=from||'sunjang',screen=$('atlasScreen'),destination=atlasDestination(back);let note='';
 let continent=WORLD.find(region=>activeCountries(region).some(entry=>activeWorldOptions(entry).some(campus=>campus.map===destination)))||null;
 let country=continent?activeCountries(continent).find(entry=>activeWorldOptions(entry).some(campus=>campus.map===destination)):null;
 $('ovDlg').classList.remove('on'); screen.hidden=false; cv.style.visibility='hidden';
 try {for(;;){const w=C().world;
 const gallery=atlasWorldCards(continent,country,w,P.map,back,destination);
 const sideTitle=atlasPanelTitle(continent,country,w);
 screen.innerHTML=`<header class="atlasHead"><div><small>Movements everywhere!</small><h2>${esc(t('worldTitle'))}</h2></div><button class="atlasBtn atlasBack" data-nav="back">‹ ${esc(country||continent?(lang==='ko'?'뒤로':'Back'):mapName(back))}</button></header><div class="atlasStage">${atlasSVG(w)}<div class="atlasChoices"><strong>${esc(sideTitle)}</strong>${note?`<p class="atlasNote">${esc(note)}</p>`:''}${gallery}<p class="atlasHint">🎫 ${esc(t('ticketHave',P.tix|0))}</p></div></div>`;
 const selection=await new Promise(resolve=>{
   screen.querySelector('[data-nav]').onclick=()=>resolve('back');
   screen.querySelectorAll('[data-pick]').forEach(el=>{el.onclick=()=>resolve(el.dataset.pick);el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();resolve(el.dataset.pick)}}});
   screen.querySelectorAll('.ct:not(.lock)').forEach(el=>{el.onclick=()=>resolve('continent:'+el.dataset.c);el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();resolve('continent:'+el.dataset.c)}}});
   const focusEl=screen.querySelector('[data-route-target]')||screen.querySelector('[data-pick], [data-nav]'); if(focusEl) focusEl.focus();
 });note='';
 if(selection==='home'){pendingTrip={kind:'plane',to:'sunjang',from:'world',orig:back,home:1};return}
 if(selection==='back'){if(country)country=null;else if(continent)continent=null;else return;continue}
 if(selection.startsWith('continent:')){continent=WORLD.find(c=>c.id===selection.split(':')[1]);country=null;continue}
 if(country){const same=countryOf(back)&&countryOf(back)===countryOf(selection),first=!P.cos.includes('pack');
   if(selection===back)continue;
   if(same){pendingTrip={kind:'train',to:selection,from:'world',orig:back};return}
   if(!first&&!admin&&!job('missionary')){if((P.tix|0)<1){note=t('needTicket',TICKET_COST);continue}P.tix-=1;save()}
   pendingTrip={kind:'plane',to:selection,from:'world',orig:back,ticket:first?'gift':'used'};return}
 if(continent){country=activeCountries(continent).find(c=>c.id===selection);continue}
 continent=WORLD.find(c=>c.id===selection);
 }}finally{screen.hidden=true;screen.innerHTML='';cv.style.visibility='';}
}

// ================= 부활 =================
async function revive(){
  const town=MAPS[P.map].dungeon?'field2':MAPS[P.map].town||P.map;
  const r=await step({title:t('downTitle'),body:`<p>${esc(t('downBody'))}</p>`,keep:1,noStop:1,opts:[{t:t('reviveStudy'),ok:1,v:1},{t:t('reviveTown',mapName(town)),ok:1,v:0}]});
  if(r.v){for(const q of shuffle(C().breath).slice(0,2))await step({who:t('breathReview'),noStop:1,...QQ(q,t('rememberSfl'))});
    P.hp=P.mhp;P.mp=P.mmp;P.inv=120;say('revived')}
  else{P.exp=Math.floor(P.exp*.9);P.hp=Math.round(P.mhp/2);enterMap(town)}
  mode='play';
}

// ================= 가방 =================
function itemIcon(id){const paths={belt:'M3 9h18v6H3z M10 9v6m4-6v6',shoes:'M4 4h7v9l8 3v4H4z',breast:'M7 3l5 3 5-3 4 5-4 3v10H7V11L3 8z',shield:'M12 3l8 3v7q-2 5-8 8-6-3-8-8V6z M12 7v9',helmet:'M4 15V11a8 8 0 0 1 16 0v4h-5v5H9v-5z',sword:'M14 4l7-1-1 7-10 10-5-5z M3 13l8 8',band:'M3 9h18v6H3z',vest:'M7 3l5 5 5-5 4 6-3 2v10H6V11L3 9z',scarf:'M5 4h14v7H5z M14 11v10l5-3v-7',cape:'M8 3h8l5 18H3z',badge:'M12 3l3 5 6 1-4 5 1 6-6-3-6 3 1-6-4-5 6-1z',pack:'M6 7h12a3 3 0 0 1 3 3v11H3V10a3 3 0 0 1 3-3z M9 7V4h6v3 M7 15h10v5H7z'};return `<svg class="itemIcon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[id]||paths.badge}"/></svg>`}

// ================= 말씀 조각 (암송) =================
const VSTAGES=3,U=()=>C().ui;
function vUnlocked(v){const i=v.at|0;return v.g==='fu'?P.my>i:v.g==='ltc'?P.nltc>i:v.g==='mdt'?P.mdt>i:true}
function vStage(v){return ((P.verses||{})[v.id])|0}
function versesMastered(){return (C().verses||[]).filter(v=>vStage(v)>=VSTAGES).length}
function swordBonus(){return versesMastered()*2}
function vNewCount(){return (C().verses||[]).filter(v=>vUnlocked(v)&&vStage(v)===0).length}
function vLockText(v){const n=(v.at|0)+1;return v.g==='fu'?dL(`새 생활 순모임 ${n}과`,`Your Life in Christ ${n}`):v.g==='ltc'?dL(`LTC ${n}과`,`NLTC lesson ${n}`):dL(`MDT ${n}과`,`MDT lesson ${n}`)}
const vWords=tx=>tx.replace(/[“”"]/g,'').split(/\s+/).filter(Boolean);
function vChunks(tx){const w=vWords(tx),n=Math.max(1,Math.ceil(w.length/7)),o=[];for(let i=0;i<w.length;i+=n)o.push(w.slice(i,i+n).join(' '));return o}
const CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
function vInitials(tx){if(lang==='ko')return [...tx.replace(/[“”"]/g,'')].map(ch=>{const c=ch.charCodeAt(0);return c>=0xac00&&c<=0xd7a3?CHO[Math.floor((c-0xac00)/588)]:ch}).join('');
  return vWords(tx).map(w=>w.replace(/^([^A-Za-z]*[A-Za-z])[A-Za-z'’]*/,'$1')).join(' ')}
function vHead(v,st){return `<p class="who">📖 ${esc(v.ref)} · ${esc(U().wpStages[st])}</p><div class="vSteps">${U().wpStages.map((n,i)=>`<span class="${i<st?'on':i===st?'now':''}">${i+1}</span>`).join('')}</div>`}
function vTiles(v,st,hint,tiles,answer){return tilesGame(vHead(v,st),hint,tiles,answer)}
function tilesGame(head,hint,tiles,answer,closeLbl){return new Promise(res=>{let got=0,miss=0,bad=-1;const used=new Set();
  const paint=()=>{$('dlgP').innerHTML=`${head}${hint}<div class="vAns">${answer.slice(0,got).map(x=>`<span>${esc(x)}</span>`).join('')}${got<answer.length?'<i>…</i>':''}</div>
    <div class="vTiles">${tiles.map((x,i)=>`<button class="vt ${used.has(i)?'used':''} ${bad===i?'bad':''}" data-i="${i}" ${used.has(i)?'disabled':''}>${esc(x)}</button>`).join('')}</div>
    <div class="row"><span class="ref">${miss?esc(t('wpMiss',miss)):''}</span><button class="btn" id="vX">${esc(closeLbl||U().wpBack)}</button></div>`;
    $('dlgP').querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;bad=-1;if(tiles[i]===answer[got]){used.add(i);got++;paint();if(got===answer.length)setTimeout(()=>res({ok:1,miss}),500)}else{miss++;bad=i;paint()}});
    $('vX').onclick=()=>res({ok:0})};paint()})}
function vRead(v){return new Promise(res=>{$('dlgP').innerHTML=`${vHead(v,0)}<p class="ref">${esc(U().wpReadHint)}</p><div class="card vCard"><p>${esc(v.text)}</p></div><div class="row"><button class="btn" id="vX">${esc(U().wpBack)}</button><button class="btn main" id="vOk">${esc(U().wpReadBtn)}</button></div>`;
  $('vOk').onclick=()=>res({ok:1,miss:0});$('vX').onclick=()=>res({ok:0});$('vOk').focus()})}
function vBlank(v){const w=vWords(v.text),min=lang==='ko'?2:4;
  let cand=w.map((x,i)=>[x.replace(/[.,;:!?—“”"]/g,'').length,i]).filter(([n,i])=>n>=min&&i>0).sort((a,b)=>b[0]-a[0]).map(x=>x[1]);
  const picks=[];for(const i of cand){if(picks.every(p=>Math.abs(p-i)>1))picks.push(i);if(picks.length===2)break}picks.sort((a,b)=>a-b);
  const pool=[];for(const o of C().verses)if(o.id!==v.id)for(const x of vWords(o.text))if(x.replace(/[.,;:!?—“”"]/g,'').length>=min)pool.push(x);
  return new Promise(res=>{let k=0,miss=0,bad='';let opts=[];
    const mk=()=>{const right=w[picks[k]],dec=shuffle(pool.filter(x=>x!==right)).slice(0,2);opts=shuffle([right,...dec])};mk();
    const paint=()=>{const shown=w.map((x,i)=>picks.includes(i)?(picks.indexOf(i)<k?`<b class="vFill">${esc(x)}</b>`:`<b class="vGap ${picks.indexOf(i)===k?'now':''}">＿＿</b>`):esc(x)).join(' ');
      $('dlgP').innerHTML=`${vHead(v,2)}<p class="ref">${esc(U().wpBlankHint)}</p><div class="card vCard"><p>${shown}</p></div><div class="vTiles">${opts.map(x=>`<button class="vt ${bad===x?'bad':''}" data-o="${esc(x)}">${esc(x)}</button>`).join('')}</div>
      <div class="row"><span class="ref">${miss?esc(t('wpMiss',miss)):''}</span><button class="btn" id="vX">${esc(U().wpBack)}</button></div>`;
      $('dlgP').querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const x=b.dataset.o;bad='';if(x===w[picks[k]]){k++;if(k>=picks.length){paint();setTimeout(()=>res({ok:1,miss}),500);return}mk();paint()}else{miss++;bad=x;paint()}});
      $('vX').onclick=()=>res({ok:0})};paint()})}
async function verseGame(v){P.verses=P.verses||{};const cur=vStage(v),st=cur>=VSTAGES?1+(Math.random()*2|0):cur;const ch=vChunks(v.text);let r;
  if(st===0)r=await vRead(v);
  else if(st===1)r=await vTiles(v,1,`<p class="ref">${esc(U().wpOrderHint)}</p>`,shuffle(ch),ch);
  else r=await vBlank(v);
  if(!r.ok)return;
  const was=cur;setTimeout(apCheck,0);if(st>=cur&&cur<VSTAGES)P.verses[v.id]=st+1;const e=was>=VSTAGES?3:6+st*3;gain(e);save();
  const mastered=was<VSTAGES&&P.verses[v.id]>=VSTAGES;
  if(mastered)fx.push({ring:1,x:P.x+15,y:P.y+24,life:40});
  const nx=vStage(v)<VSTAGES&&vStage(v)>was;
  const a=await step({title:mastered?t('wpMaster',v.ref):t('wpDone',U().wpStages[st]),body:`${mastered?`<div class="card vCard"><p>${esc(v.text)}</p><p class="ref">${esc(v.ref)}</p></div>`:''}<p class="ref">EXP +${e}${r.miss?' · '+esc(t('wpMiss',r.miss)):''}</p>`,keep:1,noStop:1,opts:[...(nx?[{t:U().wpAgain,ok:1,v:'next'}]:[]),{t:U().wpBack,ok:1,v:'back'}]});
  if(a&&a.v==='next')return verseGame(v)}
function verseTab(){const L=C().verses||[],G=U().wpGrp;let h=`<p class="ref">${esc(U().wpIntro)}</p><p class="who">${esc(t('wpCount',versesMastered(),L.length,swordBonus()))}</p>`;
  for(const g of ['intro','law','fu','ltc','mdt']){const vs=L.filter(v=>v.g===g);if(!vs.length)continue;
    h+=`<p class="who" style="margin-top:10px">${esc(G[g])}</p><div class="list">${vs.map(v=>{const ok=vUnlocked(v),st=vStage(v);
      return `<div class="li"><div><b>${esc(v.ref)}</b>${ok?`<span class="vDots">${[0,1,2].map(i=>`<i class="${i<st?'on':''}"></i>`).join('')}</span>`:''}</div><span>${ok?`<button class="btn sm ${st>=VSTAGES?'':'main'}" data-vs="${v.id}">${esc(st>=VSTAGES?U().wpReview:U().wpPlay)}</button>`:esc(t('wpLock',vLockText(v)))}</span></div>`}).join('')}</div>`}
  return h}
async function inventory(){
  let tab='conv';
  for(;;){
    const vn=vNewCount(),tabs=[['conv',t('tabConv')],['word',t('wpTabWord')+(vn?` (${vn})`:'')],...(P.rank>=4||P.conv.length?[['tree',dL('가계도','Family tree')]]:[]),['wear',t('tabWear')],['me',t('tabMe')],['train',t('tabTrain')]];
    let body='';
    if(tab==='conv'){
      body=P.conv.length?`<div class="list">${P.conv.map(c=>{const[mid]=c.k.split(':');const w=Math.ceil((c.t+FU_WAIT-now())/1000);
        const st=discipleCare(c)<=40?dL("쉬는 중","Resting"):c.fu>=6?t('fuComplete'):P.rank<4?t('fuAfterMDShort'):w>0?t('fuNextIn',C().fu[c.fu].t,w):t('fuCanMeet',C().fu[c.fu].t);
        return `<div class="li col"><div class="sp"><b>${esc(npcName(c.k))}</b><span>${esc(t(c.kind==='seek'?'kindSeek':'kindSfl'))} · ${esc(mapName(mid))}</span></div>
        <div class="prog">${C().fu.map((f,i)=>`<span class="${i<c.fu?'on':''}" title="${esc(f.t)}">${i+1}</span>`).join('')}</div>
        <span class="ref">${esc(t('fuProg',c.fu))} · ${esc(st)} · ♥ ${discipleCare(c)}%${c.fu>=6?` · ${dL("코칭","Coaching")} ${c.coach||0}/3`:""}</span>${tgBadges(c)}<div class="navActions">${helpTarget(c)?`<button class="navAction" data-help="${esc(c.k)}">${navL('🌿 순모임 돕기','🌿 Coach your MD')} · ${esc(short(npcName(helpTarget(c))))}</button>`:''}${(c.coach||0)>=3&&!c.sent?`<button class="navAction" data-send="${esc(c.k)}">${navL('✈️ 파송하기','✈️ Send out')}</button>`:''}${c.sent?`<span class="tgB ok">✈️ ${esc(mapName(c.sent))}</span>`:''}${!isLegacy(c)&&c.fu>=4&&(c.ev|0)===2?`<button class="navAction" data-solo="${esc(c.k)}">${navL('🤝 혼자 전도하기','🤝 Share on their own')}</button>`:''}${c.sent?"":`<button class="navAction" data-guide="${esc(c.k)}">${navL("⌖ 찾아가기","⌖ Find")}</button>${mid!==P.map?`<button class="navAction navPaid" data-go="${esc(c.k)}">${navL("바로 가기","Go now")} ${admin?navL("무료","Free"):"★100"}</button>`:""}`}</div></div>`}).join('')}</div>`:`<p>${esc(t('noConv'))}</p>`;
      const pr=Object.keys(P.decl);if(pr.length)body+=`<p class="who" style="margin-top:10px">${esc(t('prayListTitle'))}</p><div class="list">${pr.map(k=>`<div class="li">${esc(npcName(k))}<span>${esc(t('visitAgain'))}</span></div>`).join('')}</div>`;
    }else if(tab==='word'){body=verseTab();
    }else if(tab==='tree'){body=treeTab();
    }else if(tab==='wear'){
      body=`<div class="wardrobe"><canvas id="wPv" width="120" height="140"></canvas><div class="list">${COS.map(id=>{const has=P.cos.includes(id),on=P.wear.includes(id);
        return `<div class="li"><div class="itemName">${itemIcon(id)}${esc(C().cos[id])}</div><span>${has?`<button class="btn sm ${on?'main':''}" data-w="${id}">${esc(t(on?'wearOff':'wearOn'))}</button>`:esc(t('cosLocked',C().cosHint[id]))}</span></div>`}).join('')}</div></div>`;
    }else if(tab==='me'){
      const A=C().armor;
      body=`<div class="list"><div class="li">${esc(t('nameL'))}<span>${esc(name)}</span></div><div class="li">${esc(t('rankL'))}<span>${esc(rankLabel())}</span></div><div class="li">${esc(t('levelL'))}<span>Lv.${P.lv} · EXP ${P.exp}/${P.next}</span></div>
       <div class="li">${esc(t('atkDef'))}<span>${10+P.lv*3+stat('atk')+swordBonus()} · ${stat('def')+Math.floor(P.lv/2)}</span></div><div class="li">${esc(t('starsL'))}<span>${P.stars}</span></div></div>
       <p class="who" style="margin-top:10px">${esc(dL('하늘기도정원 보상','Sky Garden rewards'))}</p>
       <div class="list"><div class="li">${esc(dL('빠르게 달리기','Sprint'))}<span>${esc(skySkillUnlocked(SKY_SPRINT_FLOOR)?IS_MOBILE?dL('달리기 버튼','Tap Run'):dL('Shift 누르기','Hold Shift'):dL('15층에서 해금','Unlocks on Floor 15'))}</span></div>
       <div class="li">${esc(dL('이중 점프','Double jump'))}<span>${esc(skySkillUnlocked(SKY_DOUBLE_JUMP_FLOOR)?dL('공중에서 한 번 더 점프','Press jump again in mid-air'):dL('20층에서 해금','Unlocks on Floor 20'))}</span></div></div>
       <p class="who" style="margin-top:10px">${esc(t('armorTitle'))}</p><div class="list">${ARMOR.map(a=>`<div class="li"><div class="itemName">${itemIcon(a.id)}${esc(A[a.id])}</div><span class="${P.armor.includes(a.id)?'ok':''}">${esc(P.armor.includes(a.id)?t('equipped'):a.lv?'Lv.'+a.lv:t('bossDrop'))}</span></div>`).join('')}<div class="li"><div class="itemName">${itemIcon('sword')}${esc(A.sword)}</div><span class="ok">${esc(t('equipped'))}</span></div></div>
       <p class="who" style="margin-top:10px">${esc(t('fruitTitle',P.fruits.length))}</p><p class="ref">${esc(dL(`화살 ${P.arrowAmmo}발 · 열매 종류 ${P.arrowSet.length}/9 · V로 쏘기`,`Arrows: ${P.arrowAmmo} · Fruit types: ${P.arrowSet.length}/9 · V to shoot`))}</p><div class="chips">${C().fruits.map((f,i)=>`<span class="${P.fruits.includes(i)?'on':''}">${esc(f)}</span>`).join('')}</div>`;
    }else{
      const row=(n,v,ok)=>`<div class="li">${esc(n)}<span class="${ok?'ok':''}">${esc(v)}</span></div>`;
      const stage=journeyStage();
      body=`<p class="who">${esc(dL('제자의 여정','Discipleship journey'))}</p><div class="list">${journeyStages().map((label,i)=>row(label,i<stage?t('done'):i===stage?dL('진행 중','In progress'):dL('예정','Upcoming'),i<=stage)).join('')}</div>
      <p class="ref">${esc(goal())}</p><div class="list">${row(t('stAccept'),P.rank>=1?t('done'):t('notYet'),P.rank>=1)}${row(t('stMy'),`${P.my}/6`,P.my>=6)}${row(t('ltcName'),`${P.nltc}/${C().nltc.length} · ${t('practiceShort')} ${Math.min(P.evk.length,EV_NEED)}/${EV_NEED}`,P.rank>=2)}${row('MDT',`${P.mdt}/${C().mdt.length}`,P.mdt>=C().mdt.length)}${row(t('reqPledge'),P.pledge?t('done'):t('notYet'),P.pledge)}${row(t('stPMD'),P.rank>=3?t('passedI'):t('notYet'),P.rank>=3)}${row(t('stMD'),P.rank>=4?t('appointed'):t('convN',P.conv.length),P.rank>=4)}${row(t('stFuDone'),t('peopleN',fuDone()),fuDone()>0)}${row(t('wpStVerse'),`${versesMastered()}/${(C().verses||[]).length}`,versesMastered()>0)}${row(dL('영적 3세대','Third generation'),t('peopleN',P.g3|0),(P.g3|0)>0)}${row(dL('파송한 순원','Disciples sent'),t('peopleN',P.conv.filter(c=>c.sent).length),P.conv.some(c=>c.sent))}${row(dL('푸르고 푸른 그리스도의 계절 캠퍼스','Green, green Season-of-Christ campuses'),String(Object.keys(P.bloom||{}).length),Object.keys(P.bloom||{}).length>0)}${P.rank>=5?row(dL('영적 4세대','Four spiritual generations'),P.fourGenerations?t('done'):dL('대표간사와 대화','Talk to the staff leader'),P.fourGenerations):''}</div><p class="who" style="margin-top:10px">${esc(dL('하늘기도정원 보상','Sky Garden rewards'))}</p><div class="list">${skyRewards().map(([floor,reward,earned])=>row(dL(`${floor}층 · ${reward}`,`Floor ${floor} · ${reward}`),t(earned?'done':'notYet'),earned)).join('')}</div>${P.mdWho&&P.mdWho.length?`<div class="card"><b>${esc(t('idTitle'))}</b><p>${esc(idSentence(P.mdWho))}</p></div>`:''}`;
    }
    $('dlgP').innerHTML=`<div class="sp"><h2>${esc(t('bag'))}</h2><div class="langs">${['ko','en'].map(l=>`<button class="btn sm ${l===lang?'main':''}" data-l="${l}">${l==='ko'?'한국어':'English'}</button>`).join('')}</div></div><div class="row tabs">${tabs.map(([k,l])=>`<button class="btn ${k===tab?'main':''}" data-tab="${k}">${esc(l)}</button>`).join('')}</div>${body}<div class="row"><button class="btn main" id="iX">${esc(t('close'))}</button></div>`;
    const wp=$('wPv');if(wp){const x=wp.getContext('2d');x.save();x.scale(2,2);drawChar(x,30,66,look,1,0,{wear:P.wear});x.restore()}
    $('dlgP').querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{const id=b.dataset.w;P.wear=P.wear.includes(id)?P.wear.filter(x=>x!==id):[...P.wear,id];save();pushPresence(true);b.dispatchEvent(new CustomEvent('re',{bubbles:true}))});
    const r=await new Promise(res=>{$('dlgP').addEventListener('re',()=>res(tab),{once:true});$('iX').onclick=()=>res(null);$('dlgP').querySelectorAll('[data-guide]').forEach(b=>b.onclick=()=>{navSet(b.dataset.guide);res(null)});$('dlgP').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>res(['go',b.dataset.go]));$('dlgP').querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>res(b.dataset.tab));$('dlgP').querySelectorAll('[data-vs]').forEach(b=>b.onclick=()=>res(['vs',b.dataset.vs]));$('dlgP').querySelectorAll('[data-solo]').forEach(b=>b.onclick=()=>res(['solo',b.dataset.solo]));$('dlgP').querySelectorAll('[data-help]').forEach(b=>b.onclick=()=>res(['help',b.dataset.help]));$('dlgP').querySelectorAll('[data-send]').forEach(b=>b.onclick=()=>res(['send',b.dataset.send]));$('dlgP').querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{setLang(b.dataset.l);res(tab)});$('iX').focus()});
    if(!r)return;if(Array.isArray(r)&&(r[0]==='help'||r[0]==='send')){const c=P.conv.find(x=>x.k===r[1]);if(c)await(r[0]==='help'?helpGen3(c):sendDisciple(c));tab='conv';continue}if(Array.isArray(r)&&r[0]==='solo'){const c=P.conv.find(x=>x.k===r[1]);if(c)await discipleShares(c);tab='conv';continue}if(Array.isArray(r)&&r[0]==='vs'){const v=C().verses.find(x=>x.id===r[1]);if(v)await verseGame(v);tab='word';continue}if(Array.isArray(r)&&r[0]==='go'){const key=r[1],mid=key.split(':')[0];const answer=await step({title:navL('바로 가기','Travel now'),body:`<p>${esc(mapName(mid))} · ${admin?navL('무료','Free'):'★100'}</p>`,keep:1,noStop:1,opts:[{t:navL('이동','Travel'),v:1,ok:1},{t:t('cancel'),v:0,ok:1}]});if(answer.v){const err=tpTo(mid);if(err){msg=err;msgT=180;}else{navSet(key);return;}}continue;}tab=r;
  }
}

// ================= NPC =================
MAPS.sunjang.npcs.push({id:'agent',x:960,role:'agent',look:[2,6,3,5,0,2,0,3]});
for(const mid of ['town','sunjang']){MAPS[mid].npcs.push({id:'salon_'+mid,x:mid==='town'?1290:1260,role:'salon',look:[3,19,0,4,0,3,1,2]},{id:'tailor_'+mid,x:mid==='town'?2040:1830,role:'tailor',look:[1,13,1,2,1,0,0,1]});}
async function styleShop(role){
 const draft=normalizeLook(look),hair=role==='salon',L=(a,b)=>shopText(a,b),fields=hair?[[1,L('헤어스타일','Hair'),C().hairs],[2,L('머리색','Hair color'),HAIRC],[5,L('눈동자','Eyes'),EYES]]:[[4,L('상의','Top'),C().otypes],[3,L('상의 색','Top color'),OUT],[6,L('하의','Bottom'),[L('바지','Pants'),L('치마','Skirt')]],[7,L('하의 색','Bottom color'),BOTTOM_COL]];
 const cost=()=>admin?0:Math.round(fields.reduce((sum,[i])=>sum+(draft[i]===normalizeLook(look)[i]?0:i===1&&!BASIC_HAIR.includes(draft[i])?300:100),0)*(job('arts')?.5:1));
 await new Promise(resolve=>{const panel=$('dlgP');
 function paint(){panel.innerHTML=`<h2>${hair?L('미용실','Hair salon'):L('의상실','Clothing shop')}</h2><div class="sp"><span>⭐ ${P.stars}</span><b>${L('변경 비용','Cost')}: ⭐ ${cost()}</b></div><canvas id="shopPV" width="150" height="150" style="display:block;margin:auto;background:#f5ead8;border-radius:14px"></canvas>${fields.map(([i,label,options])=>`<div class="grp"><span>${esc(label)}</span><div class="sws">${(i===1?[...BASIC_HAIR,...Array.from({length:HAIR_COUNT},(_,j)=>j).filter(j=>!BASIC_HAIR.includes(j))]:options.map((_,j)=>j)).map(j=>{const v=options[j];return `<button type="button" data-field="${i}" data-value="${j}" class="sw ${draft[i]===j?'on':''} ${v.startsWith('#')?'':'t'}" ${v.startsWith('#')?`style="background:${v}" aria-label="${esc(label)} ${j+1}"`:''}>${v.startsWith('#')?'':esc(v)}${i===1?' '+(BASIC_HAIR.includes(j)?100:300):''}</button>`}).join('')}</div></div>`).join('')}<p class="ref">${L('변경 항목마다 비용이 합산됩니다. 미리보기는 무료입니다.','Each changed item is charged. Preview is free.')}</p><div class="row"><button class="btn" id="shopClose">${L('닫기','Close')}</button><button class="btn main" id="shopBuy" ${!fields.some(([i])=>draft[i]!==normalizeLook(look)[i])||cost()>P.stars?'disabled':''}>${L('변경 확정','Apply')} · ⭐ ${cost()}</button></div>${cost()>P.stars?`<p>${L('별이 부족합니다.','Not enough stars.')}</p>`:''}`;
 const c=$('shopPV').getContext('2d');c.save();c.translate(75,0);c.scale(2.2,2.2);drawChar(c,0,62,draft,1,0,{wear:P.wear});c.restore();panel.querySelectorAll('[data-field]').forEach(b=>b.onclick=()=>{draft[+b.dataset.field]=+b.dataset.value;paint()});$('shopClose').onclick=resolve;$('shopBuy').onclick=()=>{if(!fields.some(([i])=>draft[i]!==normalizeLook(look)[i]))return;const n=cost();if((!admin&&n<=0)||n>P.stars)return;P.stars-=n;look=draft.slice();save();pushPresence(true);resolve()};}
 paint();});
}

function talk(npc){
  if(PERSONA[npc.id])apTick('talk');
  if(npc.role==='salon'||npc.role==='tailor')return flow(styleShop,npc.role);
  if(npc.role==='agent')return flow(travelAgent);
  if(npc.role==='deco')return flow(homeMenu);
  if(npc.role==='desk')return flow(ministryDesk);
  if(npc.role==='work')return flow(workPlace,npc.wk);
  if(npc.role==='peter'||npc.role==='david'||npc.role==='paul'){dlgFaceNext={look:npc.look,name:npcN(npc.role),bib:npc.role};return flow(npc.role==='peter'?peterFlow:npc.role==='david'?davidFlow:paulFlow)}
  if(npc.role==='jesus'){dlgFaceNext={look:npc.look,name:npcN('jesus'),jesus:1,bib:'jesus'};return flow(jesusFlow)}
  const key=npc.gk||P.map+':'+npc.id,c=convOf(key),nm=npcN(npc.id);
  if(npc.gk&&c&&P.rank>=4)dlgFaceNext={look:npc.look,name:nm};
  const g3=PERSONA[npc.id]&&g3Of(key);if(g3){dlgFaceNext={look:npc.look,name:nm};return flow(async()=>{await step({who:nm,npc:npcLine(nm,dL(`${npcName(g3.k)} 덕분에 예수님을 만났어요! 요즘 ${npcName(g3.k).split(' ').pop()}랑 순모임을 하고 있어요.`,`I met Jesus through ${npcName(g3.k)}! We meet for follow-up every week now.`)),btn:t('amen'),noStop:1})})}
  dlgFaceNext={look:npc.look,name:nm,book:npc.role==='nltc'||npc.role==='guide'||npc.role==='mentor'};
  if(npc.role==='mentor'){
    if(admin)return flow(async()=>{
      const selection=await step({who:nm,keep:1,opts:[
        {t:dL('시작 튜토리얼','Opening tutorial'),v:'tutorial',ok:1},
        {t:dL('새 생활 1~6과','New life lessons 1–6'),v:'lessons',ok:1}
      ]});
      return selection.v==='tutorial'?tutorial():myFuFlow();
    });
    return P.rank<1?flow(tutorial):flow(myFuFlow);
  }
  if(npc.role==='guide')return flow(guideFlow);
  if(npc.role==='nltc')return flow(nltcFlow);
  if(npc.role==='mdt')return flow(mdtFlow);
  if(npc.role==='staff')return flow(staffFlow);
  const pe=PERSONA[npc.id],cp=C().persona[npc.id];
  const one=(line,body,btn)=>flow(()=>step({who:nm,npc:npcLine(nm,line),body:body||'',btn:btn||t('close'),noStop:1}));
  if(admin)return flow(async()=>{
    const selection=await step({who:nm,keep:1,opts:[
      {t:dL('전도 대화','Witnessing conversation'),v:'witness',ok:1},
      {t:dL('순모임 1~6과 확인','Preview follow-up lessons 1–6'),v:'follow',ok:1},
      {t:dL('돌봄 확인','Preview disciple care'),v:'care',ok:1},
      {t:dL('코칭 확인','Preview coaching'),v:'coach',ok:1}
    ]});
    if(selection.v==='witness')return c?step({who:nm,body:`<p>${esc(dL('이미 순원이 된 캐릭터예요. 전도 대화는 아직 순원이 아닌 NPC에게서 확인할 수 있어요.','This character is already your disciple. Try witnessing with another NPC.'))}</p>`}):(pe.kind==='sfl'?sfl(npc,key):evangelize(npc,key));
    if(selection.v==='care')return careMeeting(npc,{k:key},true);
    if(selection.v==='coach'){
      const coach=await adminLesson([
        {t:dL('훈련을 향한 첫걸음','A first step toward training')},
        {t:dL('복음 전하기 연습','Practise sharing the gospel')},
        {t:dL('순모임 인도 연습','Practise leading a meeting')}
      ],nm);
      return coachDisciple(npc,{k:key,fu:6,coach},true);
    }
    const fu=await adminLesson(C().fu,nm);
    return followUp(npc,{k:key,fu},true);
  });
  if(c){
    if(P.rank>=4){if(c.careAt==null){c.careAt=P.careClock||0;save();}if(discipleCare(c)<=40)return flow(careMeeting,npc,c);if(c.fu>=6)return flow(coachDisciple,npc,c);}
    if(P.rank<4)return one(t('convWaitLine'),`<p class="ref">${esc(t('fuAfterMD'))}</p>`,t('prayTogether'));
    const w=Math.ceil((c.t+FU_WAIT-now())/1000);
    if(w>0)return one(t('fuSoonLine',C().fu[c.fu].t,w),'',t('ok'));
    return flow(followUp,npc,c);
  }
  if(terraceFriend(npc.id)){
    if(!lessonFriends().includes(npc.id)||P.evk.includes(key))return one(cp.hi,`<p class="ref">${esc(cp.bio)}</p>`);
    return flow(async()=>{
      const choice=await step({who:nm,npc:npcLine(nm,cp.hi),keep:1,opts:[
        {t:dL('복음 나누기','Share the gospel'),v:'share',ok:1},
        {t:dL('인사만 하기','Just say hello'),v:'hello',ok:1}
      ]});
      if(choice.v==='share')await evangelize(npc,key);
    });
  }
  if(!canShare())return one(t('hello'),`<p class="ref">${esc(cp.bio)}</p><p>${esc(t(P.rank<1?'needAccept':'needNLTC'))}</p>`);
  if(!admin&&P.decl[key]&&now()-P.decl[key]<DECL_WAIT)return one(t('declWaitLine'),`<p class="ref">${esc(t('declWait',Math.ceil((P.decl[key]+DECL_WAIT-now())/1000)))}</p>`,t('willPray'));
  return flow(pe.kind==='sfl'?sfl:evangelize,npc,key);
}
function npcMark(n){
  if(n.role==='deco')return '';
  if(n.role==='work'){const w=WORKS.find(x=>x.k===n.wk);return P.path&&w.jobs.includes(P.path.r)&&(P.careClock||0)-(P.minAt||0)>=MIN_SC_GAP()?'!':''}
  if(n.role==='desk')return P.path&&(P.careClock||0)-(P.minAt||0)>=MIN_GAP?'!':'';
  if(n.role==='jesus')return !penseeToday()?'♥':'';
  if(n.role==='agent')return '✈';if(n.role==='salon')return '✂';if(n.role==='tailor')return '♧';
  if(n.role==='mentor')return P.rank<1?'?':P.my<6&&P.lv>=myReq(P.my)?'♥':'';
  if(n.role==='guide')return P.rank<1?'?':'';
  if(n.role==='nltc')return P.rank>=1&&P.rank<2&&(P.nltc<NLTC_N()?P.lv>=nltcReq(P.nltc):P.evk.length>=EV_NEED)?'!':'';
  if(n.role==='mdt')return P.mdt<C().mdt.length?'!':'';
  if(n.role==='staff')return P.rank===2&&!P.mdInvite&&P.mdt===0?'!':P.rank<3&&P.mdt>=C().mdt.length?'!':'';
  const c=convOf(P.map+':'+n.id);
  if(c)return P.rank>=4&&(discipleCare(c)<=40||(c.fu<6&&now()-c.t>FU_WAIT)||(c.fu>=6&&(c.coach||0)<3))?'♥':'';
  if(terraceFriend(n.id))return lessonFriends().includes(n.id)&&!P.evk.includes('town:'+n.id)?'!':'';
  const d=P.decl[P.map+':'+n.id];
  return canShare()&&(!d||now()-d>DECL_WAIT)?'!':'';
}
function gateCheck(gt){
  if(admin)return null;
  if(gt==='sunjang'){const ok=[P.rank>=2,P.lv>=5];return ok.every(Boolean)?null:t('gateSunjang',ok[0]?'✔':'✘',ok[1]?'✔':'✘')}
  if(gt==='isle')return P.my>=6?null:t('gateIsle',P.my);
  if(gt==='world')return P.rank>=4?null:t('gateWorld');
  if(gt==='alumni')return P.path?null:dL('🕊 평생순장으로 파송받으면 나사렛 마을로 가는 기차를 탈 수 있어요','🕊 Once commissioned as a lifelong MD, you can take the train to Alumni Village');
  if(gt==='home')return P.rank>=4?null:dL('🏠 순장(MD)이 되면 대표간사에게 집 열쇠를 받아요','🏠 You receive your house key from the staff leader when you become an MD');
  return null;
}
function journeyStages(){
  return [dL('팔로우업 순모임','Follow-up'),dL('LTC','NLTC'),'MDT','MD','ML',dL('평생순장','Lifelong MD')];
}
function journeyStage(){
  if(P.path)return 6;
  if(P.rank>=5)return 5;
  if(P.rank>=4)return 4;
  if(P.rank>=3||(P.rank===2&&P.mdt>=C().mdt.length&&!(P.ap?.t==='mdt'&&apOn())))return 3;
  if(P.rank>=2)return 2;
  if(P.my>=6&&!(P.ap&&!P.ap.t&&apOn()))return 1;
  return 0;
}
function goal(){
  if(admin)return adminText("관리자 점검 모드 · N 키로 맵 이동","Test mode · N to travel");
  if(isPrayerRetreat(P.map)){
    const next=skyRewards().find(([, ,earned])=>!earned);
    if(next){const [floor,reward]=next;return dL(`하늘기도정원 다음 보상 · ${floor}층 · ${reward}`,`Sky Garden next reward · Floor ${floor} · ${reward}`);}
  }
  if(P.rank<1)return t('gAccept');
  if(apOn())return apLine();
  if(P.my<6)return P.lv<myReq(P.my)?t('gMyGrow',myReq(P.my),P.my+1):t('gMyFu',P.my+1,C().fu[P.my].t);
  if(/^isle/.test(P.map))return t('gLeaveIsle');
  if(P.rank<2&&P.nltc>=NLTC_N())return P.evk.length<EV_NEED?t('gPractice',P.evk.length,EV_NEED):t('gNltcGrad');
  if(P.rank<2)return P.lv<nltcReq(P.nltc)?t('gGrowNLTC',nltcReq(P.nltc),P.nltc+1):t('gNLTC',P.nltc+1,P.nltc,C().nltc.length);
  if(P.rank<3){
    if(P.lv<5)return t('gShareGrow');
    if(P.map==='town'||P.map==='field')return t('gGoSunjang');
    if(P.mdt<C().mdt.length)return t('gMDT',P.mdt,C().mdt.length);
    if(P.lv<12)return dL('Lv.12에 도달하면 폴 대표간사에게 인터뷰를 받아요.','Reach Lv.12 for your interview with Paul.');
    return t('gStaff');
  }
  if(P.rank<4)return t('gGetConv');
  if(P.rank===4){
    const coached=P.conv.some(c=>(c.coach||0)>=3);
    if(coached)return P.lv<18?dL('Lv.18에 도달하면 폴 대표간사를 만나요.','Reach Lv.18, then meet Paul.'):
      dL('폴 대표간사를 만나 리더십 순장으로 헌신해요.','Meet Paul to commit as a leadership MD.');
    const disciple=P.conv.find(c=>c.fu>=6);
    if(disciple)return togetherDone(disciple)?dL(`${npcName(disciple.k)}와 코칭 3회를 마쳐요.`,`Complete three coaching sessions with ${npcName(disciple.k)}.`):
      dL('순원과 함께 기도·말씀·전도 실습을 마쳐 코칭을 열어요.','Finish praying, practising Scripture and sharing together to unlock coaching.');
    return dL('순원 한 명과 팔로우업 순모임 6과를 마쳐요.','Complete all six follow-up sessions with one disciple.');
  }
  if(!P.path)return P.lv<LIFE_LV?dL(`Lv.${LIFE_LV}에 도달하면 평생순장 파송이 열려요.`,`Reach Lv.${LIFE_LV} to unlock lifelong MD commissioning.`):
    dL('폴 대표간사를 만나 평생순장 파송을 받아요.','Meet Paul for your lifelong MD commissioning.');
  const due=P.conv.find(c=>c.fu<6&&now()-c.t>FU_WAIT);
  if(due)return t('gFu',npcName(due.k),C().fu[due.fu].t);
  const base=MAPS[P.map].town||P.map,camp=WORLD.some(ct=>ct.cs.some(co=>co.camps.some(y=>y.map===base)));
  if(camp){const left=MAPS[base].npcs.filter(n=>!convOf(base+':'+n.id)).length;
    return left?t('gCampusShare',mapName(base),left):t('gCampusDone',mapName(base))}
  return t('gWorld');
}

// ================= 맵 · 전투 =================
function newUid(){return 1+Math.floor(Math.random()*9e8)}
const PARTY_LEVEL=10, PARTY_WAVE=['doubt','haste','anger','hypo','burden','pride'];
let activeParty=null;
function partyPhase(run){
  const members=Object.keys(run?.members||{});
  if(members.length<2||members.length>4||!members.every(uid=>run.ready?.[uid]))return 0;
  if(PARTY_WAVE.slice(0,5).some((_,i)=>!run.down?.[i+1]))return 1;
  return run.down?.[6]?3:2;
}
async function partyMenu(){
  const title=dL('광야 파티 던전','Wilderness party dungeon');
  if(!window.NET?.signedIn||P.lv<PARTY_LEVEL){
    await step({title,body:`<p>${esc(dL('로그인한 레벨 10 이상 캐릭터가 참여할 수 있어요.','Sign in with a character at level 10 or above to join.'))}</p>`,btn:t('close'),noStop:1});return;
  }
  try{
    for(;;){
      const invites=Object.keys(await NET.partyInbox()).sort().reverse().slice(0,12);
      const runs=(await Promise.all(invites.map(async id=>({id,run:await NET.partyRun(id).catch(()=>null)})))).filter(x=>x.run);
      const pick=await step({title,keep:1,opts:[
        {t:dL('파티 만들기','Create a party'),v:'create',ok:1},
        ...runs.map(({id,run})=>({t:`${partyPhase(run)===3?dL('완료','Cleared'):partyPhase(run)?dL('진행 중','In progress'):dL('준비 중','Waiting')}: ${id.slice(-6)}`,v:id,ok:1})),
        {t:t('close'),v:'close',ok:1}
      ],noStop:1});
      if(pick.v==='close')return;
      if(pick.v==='create'){
        await partyCreateMenu(title);
        continue;
      }
      if(await partyLobby(title,pick.v))return;
    }
  }catch(e){
    await step({title,body:`<p>${esc(dL('파티 서버에 연결할 수 없어요.','Could not connect to the party server.'))}</p>`,btn:t('close'),noStop:1});
  }
}
async function partyCreateMenu(title){
  const [online,ranks]=await Promise.all([NET.getOnline(),NET.getRanks()]);
  const eligible=ranks.filter(p=>!p.me&&p.lv>=PARTY_LEVEL&&online[p.uid]&&Date.now()-online[p.uid].t<45000);
  const selected=new Set();
  for(;;){
    const opts=eligible.map(p=>({t:`${selected.has(p.uid)?'✓ ':''}${p.n} · Lv.${p.lv}`,v:p.uid,ok:1}));
    if(selected.size)opts.push({t:dL('선택한 친구 초대','Invite selected friends'),v:'send',ok:1});
    opts.push({t:t('back'),v:'back',ok:1});
    const pick=await step({title,body:`<p>${esc(dL('접속 중인 친구를 1~3명 고르세요. 친구는 설정의 파티 던전에서 초대를 볼 수 있어요.','Select one to three online friends. They can find the invitation under Party dungeon in Settings.'))}</p>`,keep:1,opts,noStop:1});
    if(pick.v==='back')return;
    if(pick.v==='send'){await NET.partyCreate([...selected]);return;}
    if(selected.has(pick.v))selected.delete(pick.v);
    else if(selected.size<3)selected.add(pick.v);
  }
}
async function partyLobby(title,id){
  for(;;){
    const run=await NET.partyRun(id);
    if(!run)return false;
    const phase=partyPhase(run),ready=Object.keys(run.ready||{}).length,count=Object.keys(run.members).length,uid=NET.user.uid;
    const opts=[{t:dL('새로고침','Refresh'),v:'refresh',ok:1},{t:t('back'),v:'back',ok:1}];
    if(!run.ready?.[uid])opts.unshift({t:dL('준비 완료','Ready'),v:'ready',ok:1});
    else if(phase)opts.unshift({t:phase===3?dL('클리어 보상 확인','View clear reward'):dL('던전 입장','Enter dungeon'),v:'enter',ok:1});
    const pick=await step({title,body:`<p>${esc(dL(`준비 완료 ${ready}/${count}명`,`Ready: ${ready}/${count}`))}</p>`,opts,keep:1,noStop:1});
    if(pick.v==='back')return false;
    if(pick.v==='ready')await NET.partyReady(id);
    if(pick.v==='enter'){
      if(phase===3){partyReward(id);await step({title,body:`<p>${esc(dL('던전 클리어!','Dungeon cleared!'))}</p>`,btn:t('close'),noStop:1});return true;}
      if(P.map!=='field2'&&P.map!==id){
        await step({title,body:`<p>${esc(dL('던전에 들어가려면 광야 훈련장에서 이 메뉴를 열어 주세요.','Open this menu from the Wilderness Training Ground to enter the dungeon.'))}</p>`,btn:t('close'),noStop:1});
        return true;
      }
      enterParty(id,run);return true;
    }
  }
}
function enterParty(id,run){
  activeParty?.stop?.();
  const map=MAPS.field2;
  MAPS[id]={...map,dungeon:true,w:1800,spawn:260,plats:[],ropes:[],n:0,boss:0,npcs:[],portals:[{x:90,to:'field2'}]};
  const state={id,phase:0,pending:new Set(),busy:new Set(),run};
  state.stop=NET.partyWatch(id,next=>{if(next&&activeParty===state)applyPartyState(state,next);});
  activeParty=state;
  enterMap(id);
  applyPartyState(state,run);
}
function applyPartyState(state,run){
  state.run=run;
  for(const slot of state.pending)if(run.down?.[slot])state.pending.delete(slot);
  const phase=partyPhase(run);
  if(phase===state.phase){mobs=mobs.filter(o=>!run.down?.[o.uid]);return;}
  state.phase=phase;
  const slots=phase===1?[1,2,3,4,5]:phase===2?[6]:[];
  mobs=slots.filter(slot=>!run.down?.[slot]).map(slot=>{
    const mob=mkMob(PARTY_WAVE[slot-1],slot===6?6:3);
    mob.uid=slot;mob.x=520+slot*135;mob.y=GROUND-mob.h;
    return mob;
  });
  msg=phase===3?dL('던전 클리어!','Dungeon cleared!'):phase===2?dL('보스 등장!','The boss has appeared!'):dL('첫 번째 몬스터 무리를 물리치세요','Defeat the first wave');
  msgT=180;
  if(phase===3)partyReward(state.id);
}
function partyReward(id){
  const rewards=P.partyRewards||(P.partyRewards=[]);
  if(rewards.includes(id))return;
  rewards.push(id);P.stars+=100;gain(120);save();
  msg=dL('던전 보상 · 별 +100 · EXP +120','Dungeon reward · 100 stars · 120 EXP');msgT=240;
}
function syncPartyDefeats(){
  const state=activeParty;
  if(!state||state.id!==P.map||tk%30!==0)return;
  for(const slot of state.pending){
    if(state.busy.has(slot))continue;
    state.busy.add(slot);
    NET.partyDefeat(state.id,slot).then(()=>state.pending.delete(slot)).catch(()=>{}).finally(()=>state.busy.delete(slot));
  }
}
let skyRankRows=[],stopSkyRanks=null;
function watchSkyRanks(map){
  if(!isPrayerRetreat(map)){
    stopSkyRanks?.();stopSkyRanks=null;skyRankRows=[];return;
  }
  if(!stopSkyRanks&&window.NET?.enabled&&NET.user&&NET.watchSkyRanks){
    skyRankRows=[];
    stopSkyRanks=NET.watchSkyRanks(rows=>{skyRankRows=rows});
  }
}
function enterMap(id,fromId){
  const oldFloor=MAPS[P.map]?.climb;
  const previousBest=P.skyClimbBest||0;
  if(MAPS[id]?.climb){
    if(MAPS[fromId]?.bg==='sky'&&!MAPS[fromId].climb)skyClimbOrigin=fromId;
    MAPS[id].portals[0].to=skyClimbOrigin;
    skyClimbStarted=false;skyGroundJump=false;
    if(id===SKY_CLIMB_START)skyRunFruitFloor=0;
    if(!admin&&!adminBuild)P.skyClimbBest=Math.max(previousBest,MAPS[id].climb);
  }
  if(oldFloor>1&&P.map!==id)delete MAPS[P.map];

  if(activeParty&&id!==activeParty.id){activeParty.stop?.();activeParty=null;}
  if(id==='myhome')id=myHome();
  setTimeout(()=>bgmPlay(songFor(id)),0);
  if(id==='sky'&&fromId&&MAPS[fromId])MAPS.sky.portals[0].to=fromId;
  P.map=id;const m=MAPS[id];mobs=[];drops=[];fx=[];arrows=[];
  const back=!m.climb&&fromId&&m.portals.find(p=>p.to===fromId||(/^home_/.test(fromId)&&p.to==='myhome'));
  P.x=back?back.x-15:m.spawn;P.y=(back&&back.y||GROUND)-P.h;P.vx=P.vy=0;P.rope=null;airJumpReady=false;keys.jumpP=false;camX=Math.max(0,Math.min(m.w-W,P.x-W/2));
  wasHost=true;
  if(!(room&&others.some(p=>p.m===id&&p.peer<myPeer)))for(let i=0;i<m.n;i++){const o=mkMob(m.mobs[i%m.mobs.length],m.lvl);placeMob(o);mobs.push(o)}
  bossT=m.boss?600:0;msg=mapName(id)+' · '+t(m.safe?'town':'field')+(m.safe?'':' '+diffStars(m.lvl||0));msgT=120;
  if(isPrayerRetreat(id)&&!m.climb&&!oldFloor)skyArrive(fromId===m.portals[0].to?fromId:null);
  if(window.NET&&NET.signedIn&&!admin)NET.setOnline({n:name,m:m.dungeon?'field2':id});save();pushPresence(true);
  watchSkyRanks(id);
  if(previousBest<SKY_DOUBLE_JUMP_FLOOR&&skySkillUnlocked(SKY_DOUBLE_JUMP_FLOOR)){
    msg=dL('이중 점프 해금! 공중에서 점프를 한 번 더 눌러요.','Double jump unlocked! Press jump again in mid-air.');
    msgT=280;
  }else if(previousBest<SKY_SPRINT_FLOOR&&skySkillUnlocked(SKY_SPRINT_FLOOR)){
    msg=IS_MOBILE?dL('빠르게 달리기 해금! 달리기 버튼을 눌러요.','Sprint unlocked! Tap Run.'):
      dL('빠르게 달리기 해금! Shift를 누른 채 이동해요.','Sprint unlocked! Hold Shift to run.');
    msgT=280;
  }
  if(P.skyClimbBest>previousBest&&window.NET?.signedIn&&!admin&&!adminBuild)NET.flushRank();
  if(id==='sunjang')maybeInvite();
  if(/^home_/.test(id)&&m.home&&m.home.own){publishHome();if(!P.homeSeen){P.homeSeen=1;msg=dL('🏠 내 집에 오신 걸 환영해요! 왼쪽 ✏ 꾸미기에서 꾸며 보세요','🏠 Welcome home! Decorate with ✏ on the left');msgT=240}}
}

// ================= 쉼의 동산 (Lv.5) =================
// 예수님 목공방: 같이 가구를 만들고(나중에 내 집에 놓아요), 하루 한 번 쉬면 HP·MP 회복 + 평안(10분 EXP +10%)
function todayKey(){const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function peaceOn(){return !!(P.peaceT&&Date.now()<P.peaceT)}
function peaceLeft(){return Math.max(0,Math.ceil(((P.peaceT||0)-Date.now())/60000))}
function jesusSash(c,cx,by,f){c.save();c.lineCap='round';c.strokeStyle='#594238';c.lineWidth=5.2;c.beginPath();c.moveTo(cx-f*8,by-25);c.quadraticCurveTo(cx,by-18,cx+f*9,by-11);c.stroke();
  c.strokeStyle='#b5523f';c.lineWidth=3.4;c.stroke();c.restore()}
function restToday(){if(P.restDay===todayKey())return false;P.restDay=todayKey();P.hp=P.mhp;P.mp=P.mmp;fx.push({ring:1,x:P.x+15,y:P.y+24,life:40});save();return true}
// 나의 팡세: 하루 한 번 생각을 적으면 🕊 평안(10분 EXP +10%). 최근 30개까지 저장.
const PENSEE_Q=[
 {q:['오늘 기분을 날씨로 하면?','Today’s mood as weather?'],a:[['☀️ 맑음','☀️ Sunny'],['⛅ 구름 조금','⛅ A few clouds'],['🌧 비','🌧 Rainy'],['⛈ 천둥번개','⛈ Stormy']],r:[["네 얼굴이 환하니 나도 기쁘구나. 오늘의 햇살을 마음껏 누리렴.", "Your bright face makes me glad. Enjoy today’s sunshine."], ["구름이 조금 껴도 괜찮아. 그 뒤에도 해는 늘 그 자리에 있단다.", "A few clouds are okay. The sun is still there behind them."], ["비 오는 날엔 내 곁에 잠깐 기대어 쉬렴. 내가 우산이 되어 줄게.", "On rainy days, lean on me for a while. I’ll be your umbrella."], ["폭풍 속에서도 나는 네 배에 함께 있어. “잠잠하라, 고요하라.” 내가 말해 줄게.", "Even in the storm I’m in your boat. I’ll say it for you: “Quiet! Be still!”"]]},
 {q:['오늘 감사한 것 딱 하나!','One thing you’re thankful for today!'],a:[['🍚 맛있는 밥','🍚 Good food'],['👫 친구','👫 Friends'],['😴 꿀잠','😴 Good sleep'],['✨ 그냥 오늘','✨ Just today']],r:[["맛있게 먹었구나! 나도 제자들과 함께 밥 먹는 시간을 참 좋아했어.", "You ate well! I loved sharing meals with my disciples too."], ["네 곁에 좋은 친구들이 있어서 나도 기뻐. 그 친구들도 너 때문에 고마워할 거야.", "I’m glad you have good friends. They’re thankful for you too."], ["잘 잤다니 다행이다. 사랑하는 자에게 잠을 주시는 아버지를 기억하렴.", "I’m glad you slept well. The Father grants sleep to those he loves."], ["오늘이라는 선물을 알아봐 주었구나. 그 마음이 참 예쁘다.", "You noticed that today itself is a gift. What a lovely heart."]]},
 {q:['지금 예수님께 맡기고 싶은 건?','What would you hand to Jesus right now?'],a:[['📚 과제·시험','📚 Assignments & exams'],['💸 돈 걱정','💸 Money worries'],['💬 관계','💬 Relationships'],['🙂 딱히 없어요','🙂 Nothing really']],r:[["열심히 준비하는 네 모습 다 보고 있어. 결과보다 네가 훨씬 더 소중하단다.", "I see how hard you’re working. You matter far more than any result."], ["공중의 새도 먹이시는 아버지께서 너를 잊지 않으셔. 같이 기도하자.", "The Father who feeds the birds won’t forget you. Let’s pray together."], ["마음이 많이 복잡했겠구나. 그 사람도 너도 내가 사랑해. 천천히 같이 풀어 가자.", "That must feel complicated. I love them and I love you. Let’s untangle it slowly, together."], ["그렇다면 오늘은 그냥 나랑 편하게 쉬자. 그것도 좋은 기도야.", "Then let’s just rest together today. That’s a good prayer too."]]},
 {off:1,q:['오늘 나를 웃게 한 건?','What made you laugh today?'],a:[['😂 친구 드립','😂 A friend’s joke'],['🐶 동물','🐶 An animal'],['🎵 노래','🎵 A song'],['🎮 이 게임','🎮 This game']]},
 {q:['복음 전하고 싶은 친구에게 한마디!','A word for a friend you want to share Jesus with!'],a:[['🙏 기도할게','🙏 I’ll pray for you'],['☕ 커피 한잔 하자','☕ Let’s grab coffee'],['💌 넌 소중해','💌 You matter'],['😊 같이 놀자','😊 Let’s hang out']],r:[["그 친구 이름, 나도 알고 있어. 네 기도가 그 친구에게 닿게 할게.", "I know your friend’s name too. I’ll let your prayers reach them."], ["좋은 생각이야! 따뜻한 커피 한 잔이 마음의 문을 열기도 하지.", "Great idea! A warm cup of coffee can open a heart’s door."], ["맞아, 그 친구는 정말 소중해. 그 말을 꼭 직접 전해 주렴.", "Yes, your friend truly matters. Do tell them yourself."], ["함께 웃는 시간 속에도 내 사랑은 흘러가. 즐겁게 놀다 오렴.", "My love flows through your laughter together too. Go have fun."]]},
 {q:['오늘 내 배터리는?','Your battery today?'],a:[['🔋 100%','🔋 100%'],['🔋 50%','🔋 50%'],['🪫 10%','🪫 10%'],['⚡ 충전 중','⚡ Charging']],r:[["와, 힘이 넘치는구나! 그 힘으로 오늘 누군가를 웃게 해 주렴.", "Wow, you’re full of energy! Use it to make someone smile today."], ["반쯤 남았구나. 무리하지 말고, 중간중간 나에게 와서 쉬렴.", "Half left. Don’t push too hard — come rest with me along the way."], ["많이 지쳤구나. 오늘은 잘하려고 애쓰지 않아도 돼. 내가 너를 쉬게 할게.", "You’re worn out. You don’t have to try so hard today. I will give you rest."], ["지금 이 시간이 바로 충전이야. 천천히 머물다 가렴.", "This time right now is your recharge. Stay as long as you like."]]},
 {q:['이번 주 기대되는 건?','What are you looking forward to this week?'],a:[['🎉 주말','🎉 The weekend'],['🍰 맛있는 것','🍰 Something tasty'],['🙌 CCC 모임','🙌 Campus gathering'],['😌 쉬는 시간','😌 Some rest']],r:[["주말을 기다리는 설렘, 나도 좋아. 푹 쉬고 즐겁게 보내렴.", "I love that weekend excitement too. Rest well and enjoy it."], ["맛있게 먹고 행복해지렴. 그 기쁨도 아버지가 주신 선물이야.", "Eat well and be happy. That joy is a gift from the Father too."], ["함께 모여 예배할 시간을 기다리다니, 내 마음이 참 기쁘다. 나도 거기 있을게.", "You’re looking forward to gathering to worship — that makes my heart glad. I’ll be there too."], ["쉼을 기다리는 건 부끄러운 게 아니야. 쉼도 내가 너에게 주는 선물이란다.", "There’s nothing wrong with longing for rest. Rest is my gift to you."]]},
 {q:['하나님께 지금 한마디!','One word to God right now!'],a:[['🙏 감사해요','🙏 Thank you'],['🤲 도와주세요','🤲 Help me'],['❤️ 사랑해요','❤️ I love you'],['😅 솔직히 힘들어요','😅 Honestly, it’s hard']],r:[["네 감사가 아버지께 향기처럼 올라갔어. 나도 너에게 고마워.", "Your thanks rose to the Father like a sweet fragrance. I’m thankful for you too."], ["언제든 그렇게 불러 주렴. 나는 네가 부르기 전부터 곁에 있었어.", "Call me like that anytime. I was beside you even before you called."], ["나도 너를 사랑해. 네가 생각하는 것보다 훨씬 더.", "I love you too — far more than you know."], ["솔직하게 말해 줘서 고마워. 힘든 마음 그대로 와도 괜찮아. 내가 붙들어 줄게.", "Thank you for being honest. You can come just as you are. I’ll hold you."]]}];
const pQ=i=>PENSEE_Q[(i|0)%PENSEE_Q.length];
function penseeToday(){return (P.pens||[]).find(x=>x.d===todayKey())}
// 지난 기록이 번호로 남아 있어서, 뺀 질문은 지우지 않고 off로 둬요
function penseeQ(){const d=new Date(),on=PENSEE_Q.map((x,i)=>x.off?-1:i).filter(i=>i>=0);return on[(d.getFullYear()*372+d.getMonth()*31+d.getDate())%on.length]}
function penseeWrite(){const who=npcN('jesus'),q=penseeQ(),Q=pQ(q),cur=penseeToday();P.pens=Array.isArray(P.pens)?P.pens:[];
  const past=P.pens.filter(x=>x.d!==todayKey()).slice(-5).reverse();
  return new Promise(res=>{let pick=cur&&cur.a!=null?cur.a:-1;
    const paint=()=>{const note=cur&&cur.t?cur.t:'';
    $('dlgP').innerHTML=`<h2>📝 ${esc(dL('나의 팡세','My Pensées'))}</h2><p class="ref">${esc(dL('오늘의 한 줄! 하나만 골라도 돼요.','Today’s one-liner — just pick one.'))}</p>
      <div class="npc"><b>${esc(who)}</b> · ${esc(dL(Q.q[0],Q.q[1]))}</div>
      <div class="pnA">${Q.a.map((a,i)=>`<button class="btn ${pick===i?'main':''}" data-a="${i}">${esc(dL(a[0],a[1]))}</button>`).join('')}</div>
      <details class="pnMore" ${note?'open':''}><summary>${esc(dL('✏️ 한 줄 더 쓰기 (선택)','✏️ Add a line (optional)'))}</summary><input id="pnT" maxlength="80" value="${esc(note)}" placeholder="${esc(dL('자유롭게','Anything you like'))}"></details>
      <p class="ref" id="pnM">${esc(cur?dL('오늘 쓴 팡세예요. 바꿀 수 있어요.','You wrote this today. You can change it.'):dL('🕊 오늘 처음 쓰면 평안: 10분 동안 EXP +10%','🕊 First entry today: Peace, EXP +10% for 10 min'))}</p>
      ${past.length?`<details class="pnPast"><summary>${esc(dL('지난 팡세','Past entries'))}</summary><div class="list">${past.map(x=>{const X=pQ(x.q);return `<div class="li">${esc(x.d.slice(5))} · ${esc(x.a!=null?dL(X.a[x.a][0],X.a[x.a][1]):'')}${x.t?` <span>${esc(x.t)}</span>`:''}</div>`}).join('')}</div></details>`:''}
      <div class="row"><button class="btn" id="pnX">${esc(t('close'))}</button><button class="btn main" id="pnOk" ${pick<0?'disabled':''}>${esc(dL('저장','Save'))}</button></div>`;
    const ti=$('pnT');ti.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')$('pnOk').click()});
    $('dlgP').querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const keep=$('pnT').value;pick=+b.dataset.a;if(cur)cur.t=keep;else tmp=keep;paint();if(tmp)$('pnT').value=tmp});
    $('pnX').onclick=()=>res(null);
    $('pnOk').onclick=()=>{if(pick<0)return;const v=$('pnT').value.trim().slice(0,80),first=!cur;
      if(cur){cur.a=pick;cur.t=v}else{P.pens.push({d:todayKey(),q,a:pick,t:v});if(P.pens.length>30)P.pens=P.pens.slice(-30)}
      if(first){P.peaceT=Date.now()+600000;fx.push({ring:1,x:P.x+15,y:P.y+24,life:40})}save();res({first,pick})}};
    let tmp='';paint()})}
const FURN=[
 {id:'stool',ic:'🪑',ko:'나무 의자',en:'Wooden stool',sp:85,zone:18,max:3,ref:['시 127:1','Psalm 127:1'],v:['여호와께서 집을 세우지 아니하시면 세우는 자의 수고가 헛되며','Unless the LORD builds the house, the builders labor in vain.']},
 {id:'table',ic:'🪵',ko:'작은 탁자',en:'Small table',sp:95,zone:16,max:2,ref:['시 23:5','Psalm 23:5'],v:['주께서 내 원수의 목전에서 내게 상을 차려 주시고 기름을 내 머리에 부으셨으니 내 잔이 넘치나이다','You prepare a table before me in the presence of my enemies. You anoint my head with oil; my cup overflows.']},
 {id:'shelf',ic:'📚',ko:'책장',en:'Bookshelf',sp:110,zone:15,max:1,ref:['시 119:105','Psalm 119:105'],v:['주의 말씀은 내 발에 등이요 내 길에 빛이니이다','Your word is a lamp for my feet, a light on my path.']},
 {id:'bed',ic:'🛏',ko:'침대',en:'Bed',sp:120,zone:14,max:1,ref:['시 4:8','Psalm 4:8'],v:['내가 평안히 눕고 자기도 하리니 나를 안전히 살게 하시는 이는 오직 여호와이시니이다','In peace I will lie down and sleep, for you alone, LORD, make me dwell in safety.']},
 {id:'dining',ic:'🍞',ko:'식탁',en:'Dining table',sp:130,zone:13,max:1,ref:['계 3:20','Revelation 3:20'],v:['볼지어다 내가 문 밖에 서서 두드리노니 누구든지 내 음성을 듣고 문을 열면 내가 그에게로 들어가 그와 더불어 먹고 그는 나와 더불어 먹으리라','Here I am! I stand at the door and knock. If anyone hears my voice and opens the door, I will come in and eat with that person, and they with me.']},
 {id:'frame',ic:'🖼',ko:'말씀 액자',en:'Verse frame',sp:140,zone:12,max:5,ref:['마 7:24','Matthew 7:24'],v:['그러므로 누구든지 나의 이 말을 듣고 행하는 자는 그 집을 반석 위에 지은 지혜로운 사람 같으리니','Everyone who hears these words of mine and puts them into practice is like a wise man who built his house on the rock.']}];
// 만든 개수: P.furnN[id] (예전 저장은 만든 적 있으면 1개)
function furnN(id){P.furnN=P.furnN||{};if(!P.furnN[id]&&P.furn&&P.furn[id])P.furnN[id]=1;return P.furnN[id]|0}
const fN=f=>dL(f.ko,f.en),fRef=f=>dL(f.ref[0],f.ref[1]),fV=f=>dL(f.v[0],f.v[1]);
const JESUS_TALK=[
 {o:['요즘 좀 지쳤어요','I’m tired these days'],ref:['마 11:28','Matthew 11:28'],v:['수고하고 무거운 짐 진 자들아 다 내게로 오라 내가 너희를 쉬게 하리라','Come to me, all you who are weary and burdened, and I will give you rest.']},
 {o:['걱정이 있어요','I’m worried about something'],ref:['벧전 5:7','1 Peter 5:7'],v:['너희 염려를 다 주께 맡기라 이는 그가 너희를 돌보심이라','Cast all your anxiety on him because he cares for you.']},
 {o:['좀 외로워요','I feel a bit lonely'],ref:['마 28:20','Matthew 28:20'],v:['볼지어다 내가 세상 끝날까지 너희와 항상 함께 있으리라','And surely I am with you always, to the very end of the age.']},
 {o:['감사한 게 많아요','I have a lot to be thankful for'],ref:['살전 5:16-18','1 Thessalonians 5:16–18'],v:['항상 기뻐하라 쉬지 말고 기도하라 범사에 감사하라','Rejoice always, pray continually, give thanks in all circumstances.']},
 {o:['그냥 쉬고 싶어요','I just want to rest'],ref:['막 6:31','Mark 6:31'],v:['너희는 따로 한적한 곳에 가서 잠깐 쉬어라','Come with me by yourselves to a quiet place and get some rest.']}];
function verseCard(ref,v){return `<div class="card vCard"><p>“${esc(v)}”</p><p class="ref">— ${esc(ref)}</p></div>`}
// 타이밍 게임: 막대가 초록 칸에 올 때 누르기. 6번 넘게 빗나가면 예수님이 손을 잡아 마무리해 주세요.
function timingGame(o){return new Promise(res=>{let pos=0,dir=1,hits=0,miss=0,raf=0,last=performance.now(),done=false,helped=false;
  $('dlgP').innerHTML=`<h2>${o.icon} ${esc(o.title)}</h2><p class="ref">${esc(o.hint)}</p><div class="tBar"><i class="tZone" style="left:${50-o.zone/2}%;width:${o.zone}%"></i><b class="tMark" id="tMk"></b></div><div class="tCount" id="tCt"></div><p class="ref tSay" id="tSay"></p><div class="row"><button class="btn main" id="tHit">${o.icon} ${esc(o.btn)}</button></div>`;
  const mk=$('tMk'),ct=$('tCt'),sy=$('tSay');
  const draw=()=>{ct.textContent='●'.repeat(hits)+'○'.repeat(o.need-hits)};draw();
  const tick=n=>{const dt=Math.min(50,n-last);last=n;pos+=dir*o.speed*dt/1000;if(pos>100){pos=100;dir=-1}if(pos<0){pos=0;dir=1}mk.style.left=pos+'%';if(!done)raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick);
  const finish=()=>{done=true;cancelAnimationFrame(raf);window.removeEventListener('keydown',kd,true);setTimeout(()=>res({hits,miss,helped}),helped?1100:380)};
  const hit=()=>{if(done)return;if(Math.abs(pos-50)<=o.zone/2+1.5){hits++;mk.classList.remove('bad');mk.classList.add('ok');sy.textContent=o.good}else{miss++;mk.classList.remove('ok');mk.classList.add('bad');sy.textContent=dL('괜찮아, 천천히 다시 해 보자.','It’s okay — slowly, try again.')}
    setTimeout(()=>mk.classList.remove('ok','bad'),220);if(miss>=6&&hits<o.need){helped=true;hits=o.need;sy.textContent=dL('예수님이 손을 같이 잡아 주셨어요. “함께 하면 돼.”','Jesus puts his hand over yours. “We’ll do it together.”')}
    draw();if(hits>=o.need)finish()};
  const kd=e=>{if(e.code==='Space'||e.key==='Enter'){e.preventDefault();e.stopPropagation();hit()}};window.addEventListener('keydown',kd,true);
  $('tHit').onclick=hit;$('tHit').focus()})}
function sandGame(f){return new Promise(res=>{let n=0,done=false;const need=14;
  $('dlgP').innerHTML=`<h2>✨ ${esc(dL('사포질','Sanding'))}</h2><p class="ref">${esc(dL('결을 따라 부드럽게 문질러요. 버튼을 여러 번 눌러요.','Rub gently along the grain. Tap the button again and again.'))}</p><div class="tBar sand"><i class="tFill" id="sF"></i></div><div class="tCount">${f.ic}</div><div class="row"><button class="btn main" id="sHit">✨ ${esc(dL('문지르기','Sand'))}</button></div>`;
  const show=()=>{$('sF').style.width=Math.min(100,n/need*100)+'%'};
  const fade=setInterval(()=>{if(done)return;n=Math.max(0,n-.4);show()},300);  // 쉬면 조금씩 거칠어져요
  const go=()=>{n++;show();if(n>=need){done=true;clearInterval(fade);window.removeEventListener('keydown',kd,true);$('sHit').disabled=true;setTimeout(()=>res(1),350)}};
  const kd=e=>{if(e.code==='Space'||e.key==='Enter'){e.preventDefault();e.stopPropagation();if(n<need)go()}};window.addEventListener('keydown',kd,true);
  $('sHit').onclick=()=>{if(n<need)go()};$('sHit').focus()})}
async function craftOne(f,i){const who=npcN('jesus');P.furn=P.furn||{};const made=furnN(f.id),hard=1+made*.08;
  await step({who,npc:npcLine(who,dL(`「${f.ko}」? 좋아. 나무를 같이 골라 보자. 서두르지 않아도 돼.`,`A ${f.en.toLowerCase()}? Good. Let’s pick the wood together. No need to hurry.`)),btn:dL('시작하기','Start'),noStop:1});
  const a=await timingGame({icon:'🪚',title:dL('톱질','Sawing'),hint:dL('막대가 초록 칸에 왔을 때 누르세요 (스페이스·버튼).','Press when the marker is in the green zone (Space or the button).'),btn:dL('쓱싹!','Saw!'),need:3,speed:f.sp*hard,zone:f.zone,good:dL('반듯하게 잘렸어요!','A clean cut!')});
  const b=await timingGame({icon:'🔨',title:dL('못 박기','Nailing'),hint:dL('초록 칸에서 꽝! 못 네 개를 박아요.','Bang it in the green zone — four nails.'),btn:dL('꽝!','Bang!'),need:4,speed:(f.sp+25)*hard,zone:Math.max(10,f.zone-3),good:dL('딱 맞게 들어갔어요!','Right in!')});
  await sandGame(f);
  const miss=a.miss+b.miss,q=a.helped||b.helped?1:miss===0?3:miss<=2?2:1,first=!made;
  P.furn[f.id]=Math.max(P.furn[f.id]||0,q);P.furnN[f.id]=Math.min(f.max,made+1);const e=first?30+i*10:10,st=first?20:0;gain(e);P.stars+=st;save();fx.push({ring:1,x:P.x+15,y:P.y+24,life:40});
  await step({who,title:`${f.ic} ${fN(f)} ${'★'.repeat(q)}${'☆'.repeat(3-q)}`,npc:npcLine(who,q===3?dL('정말 잘 만들었구나.','You made it beautifully.'):dL('네 손으로 만든 거라 더 귀해.','It’s precious because your hands made it.')),
    body:`${verseCard(fRef(f),fV(f))}<p class="ref">${esc(dL(`${f.ic} ${P.furnN[f.id]}/${f.max}개 · 집에 놓을 수 있어요.`,`${f.ic} ${P.furnN[f.id]}/${f.max} made · ready for your home.`))}</p><p class="ref">EXP +${e}${st?` · ★${st}`:''}</p>`,btn:t('thanks'),noStop:1})}
async function workshop(){P.furn=P.furn||{};
  for(;;){const allDone=FURN.every(f=>furnN(f.id)>=f.max),nextI=allDone?-1:0;
    const pick=await new Promise(res=>{
      const rows=FURN.map((f,i)=>{const q=P.furn[f.id]||0,n=furnN(f.id),full=n>=f.max;
        return `<div class="li wsRow"><span>${f.ic} ${esc(fN(f))} <small class="ref">${n}/${f.max}</small>${q?` <small class="wsStar">${'★'.repeat(q)}${'☆'.repeat(3-q)}</small>`:''}</span><button class="btn sm${n?'':' main'}" data-w="${i}"${full?' disabled':''}>${esc(full?dL('다 만들었어요','All made'):dL('🪚 만들기','🪚 Make'))}</button></div>`}).join('');
      $('dlgP').innerHTML=`<h2>🪚 ${esc(dL('목공방','Workshop'))}</h2><div class="npc"><b>${esc(npcN('jesus'))}</b> · ${esc(nextI<0?dL('다 만들었구나. 언제든 다시 와서 같이 만들자.','You’ve made them all. Come back and build with me anytime.'):dL('무엇을 만들어 볼까?','What shall we make?'))}</div><div class="list">${rows}</div><div class="row"><button class="btn" id="wsX">${esc(dL('그만하기','Done'))}</button></div>`;
      $('dlgP').querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>res(+b.dataset.w));$('wsX').onclick=()=>res(-1)});
    if(pick<0)return;await craftOne(FURN[pick],pick)}}
async function jesusFlow(){const who=npcN('jesus');const rested=restToday();
  const hi=rested?dL('어서 와. 오늘도 수고 많았지? 여기서는 잠깐 쉬어도 돼.','Welcome. You’ve worked hard today, haven’t you? Here you can rest a while.'):dL('또 왔구나. 반가워.','You came again. I’m glad.');
  const bodyF=()=>`${rested?`<p class="ref">💚 ${esc(dL('HP·MP가 가득 찼어요.','HP and MP are full.'))}</p>`:''}<p class="ref">${peaceOn()?`🕊 ${esc(dL(`평안 ${peaceLeft()}분 남음`,`Peace: ${peaceLeft()} min left`))}`:penseeToday()?esc(dL('📝 오늘의 팡세를 썼어요.','📝 You wrote today’s pensée.')):esc(dL('📝 오늘의 팡세를 쓰면 🕊 평안(10분 EXP +10%)을 받아요.','📝 Write today’s pensée to receive 🕊 Peace (EXP +10% for 10 min).'))}</p>`;
  for(;;){const r=await step({who,npc:npcLine(who,hi),body:bodyF(),keep:1,noStop:1,opts:[{t:dL('📝 나의 팡세 쓰기','📝 Write my pensée'),v:'p',ok:1},{t:dL('🪚 같이 가구 만들기','🪚 Build furniture together'),v:'w',ok:1},{t:dL('💬 이야기 나누기','💬 Talk with Jesus'),v:'t',ok:1},{t:t('close'),v:'x',ok:1}]});
    if(!r||r.v==='x')return;
    if(r.v==='p'){const w=await penseeWrite();if(w){const Q=pQ(penseeQ()),rr=Q.r&&Q.r[w.pick];await step({who,npc:npcLine(who,rr?dL(rr[0],rr[1]):dL('고마워, 마음을 들려줘서.','Thank you for sharing your heart.')),body:w.first?`<p class="ref">🕊 ${esc(dL('평안: 10분 동안 EXP +10%','Peace: EXP +10% for 10 minutes'))}</p>`:'',btn:dL('💚 고마워요','💚 Thank you'),noStop:1})}continue}
    if(r.v==='w'){await workshop();continue}
    const c=await step({who,npc:npcLine(who,dL('요즘 마음은 어때?','How is your heart these days?')),keep:1,noStop:1,opts:JESUS_TALK.map((x,i)=>({t:dL(x.o[0],x.o[1]),v:i,ok:1}))});
    if(!c)return;const x=JESUS_TALK[c.v];
    await step({who,npc:npcLine(who,dL('그랬구나. 이 말을 기억하렴.','I see. Remember these words.')),body:verseCard(dL(x.ref[0],x.ref[1]),dL(x.v[0],x.v[1])),btn:dL('아멘','Amen'),noStop:1})}}
function gardenBG(m){g.save();const z=g.createLinearGradient(0,0,0,H);z.addColorStop(0,'#bfe3ee');z.addColorStop(.6,'#eef5e4');z.addColorStop(1,'#fff3dc');g.fillStyle=z;g.fillRect(0,0,W,H);
  const at=(x,p)=>x-camX*p,base=GROUND-4;cozyEllipse(g,860-camX*.04,92,40,40,'#fff4cb');
  for(let i=0;i<6;i++)cloud(((i*420-camX*.12-tk*.1)%2520+2520)%2520-150,60+i%3*36,.85);
  for(let i=0;i<6;i++)sceneMount(at(i*520+60,.12),330,300,100+i%3*40,'#b9d2ad');
  for(let i=0;i<9;i++){const x=at(i*330+40,.3);cozyEllipse(g,x,base-30,230,70,i%2?'#a9cc8f':'#b6d69a')}
  // 올리브 나무
  for(const [x,s] of [[300,.8],[520,.65],[1080,.75],[1500,.7],[2150,.8]]){const a=at(x,1);if(a>-200&&a<W+200)sceneTree(a,base,s,'#8ea77a','#c5d6a4')}
  // 연못 (베드로 자리)
  {const a=at(1650,1);if(a>-300&&a<W+300){cozyEllipse(g,a,base-8,190,26,'#6fa9c2');cozyEllipse(g,a,base-10,178,20,'#9fd0e0');
    for(const [dx,dy,r] of [[-167,1,12],[-143,8,9],[139,6,11],[163,2,13]]){cozyEllipse(g,a+dx,base+dy,r,4,'#a59e89');cozyEllipse(g,a+dx-2,base+dy-2,r*.72,2,'#d9cfb1')}
    for(let k=0;k<3;k++){g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=2;g.beginPath();g.ellipse(a-90+k*80,base-11,10+((tk/3+k*20)%22),2.6,0,0,7);g.stroke()}
    for(const [dx,r] of [[-120,9],[60,7],[130,8]]){cozyEllipse(g,a+dx,base-12,r,r*.45,'#7fb06e')}
    for(let k=0;k<6;k++){const x=a-185+k*6;g.strokeStyle='#6d8f55';g.lineWidth=2;g.beginPath();g.moveTo(x,base-6);g.quadraticCurveTo(x-3,base-26,x+1,base-38-k%3*5);g.stroke()}
    sceneBox(a+120,base-24,96,9,'#c49a6c','#9a7350',3);g.fillStyle='#8a6143';g.fillRect(a+130,base-15,6,15);g.fillRect(a+200,base-15,6,15)}}
  // 바울의 천막
  {for(let k=0;k<Math.min(3,1+(P.tents|0));k++){const a=at(1360+k*70,1),b=base;if(a<-120||a>W+120)continue;sceneShape([[a-34,b],[a,b-56-k*4],[a+34,b]],['#e9d8b4','#d9c29a','#cdb48a'][k]);sceneShape([[a-34,b],[a,b-56-k*4],[a-10,b-3]],'#f5e5c8');sceneBox(a-2,b-60-k*4,4,10,'#b5926a','#8a6143',2);sceneShape([[a-8,b],[a,b-30],[a+8,b]],'#7a5a3e')}}
  // 언덕 위 양 (다윗 자리)
  {const a=at(2080,1);if(a>-300&&a<W+300){cozyEllipse(g,a,base+6,230,70,'#a3c987');for(let i=0;i<4;i++){const x=a-120+i*70+Math.sin(tk*.012+i)*5,y=base-34-(i%2)*14;cozyEllipse(g,x,y+8,12,3,'rgba(103,90,65,.14)');cozyEllipse(g,x,y,15,10,'#e5dfcc');cozyEllipse(g,x-2,y-3,12,7,'#fffaf0');cozyEllipse(g,x+13,y-3,6,5,'#5d5049');cozyEllipse(g,x+15,y-4,1,1,'#fff3d9')}
    g.strokeStyle='#8a6143';g.lineWidth=4;for(let k=0;k<5;k++){g.beginPath();g.moveTo(a-210+k*30,base);g.lineTo(a-210+k*30,base-26);g.stroke()}g.beginPath();g.moveTo(a-214,base-20);g.lineTo(a-86,base-20);g.stroke()}}
  // 목공방 (예수님 자리)
  {const a=at(640,1);if(a>-400&&a<W+300){
    // 통나무 벽: 가로 통나무 9줄 + 양쪽 끝 나이테
    for(let r=0;r<9;r++){const y=base-130+r*14.5,c=r%2?'#b98559':'#c18d61';sceneBox(a-26,y,272,15,c,'#8d5b35',7);g.strokeStyle='rgba(255,236,205,.21)';g.lineWidth=1.2;g.beginPath();g.moveTo(a-18,y+3.5);g.lineTo(a+238,y+3.5);g.stroke();
      for(const ex of[a-27,a+247]){cozyEllipse(g,ex,y+7.5,7.5,7.2,'#e2bf8f');g.strokeStyle='rgba(141,91,53,.55)';g.lineWidth=1;g.beginPath();g.arc(ex,y+7.5,4.2,0,7);g.stroke();cozyEllipse(g,ex,y+7.5,1.3,1.3,'#a97248')}}
    g.fillStyle='#8f5a36';
    g.beginPath();g.moveTo(a-40,base-128);g.quadraticCurveTo(a+19,base-157,a+110,base-196);g.quadraticCurveTo(a+201,base-157,a+260,base-128);g.quadraticCurveTo(a+110,base-120,a-40,base-128);g.fill();
    g.lineWidth=1.4;g.strokeStyle='rgba(90,58,43,.25)';
    for(let i=0;i<4;i++){const span=27+i*32,y=base-180+i*14;g.beginPath();g.moveTo(a+110-span,y);g.quadraticCurveTo(a+110,y+7,a+110+span,y);g.stroke();}
    sceneBox(a-40,base-134,300,13,'#c59c78','#8f654b',5);
    sceneBox(a+90,base-84,48,84,'#a77850','#7a5235',[17,17,2,2]);cozyEllipse(g,a+126,base-36,2.7,2.7,'#e5c98c');sceneWindow(a+16,base-100,40,36);sceneWindow(a+176,base-100,40,36);
    neonSign('saw',a+114,base-160);
    sceneBox(a+270,base-36,110,10,'#c49a6c','#9a7350',3);g.fillStyle='#8a6143';g.fillRect(a+280,base-26,8,26);g.fillRect(a+362,base-26,8,26);
    for(let k=0;k<4;k++)sceneBox(a-120+k*8,base-14-k*9,90,9,'#d9b285','#b38a5f',3)}}
  for(let x=Math.floor(camX/90)*90;x<camX+W+90;x+=90)bloom(x-camX+((x*7)%40),base-4,3,['#f6c1cf','#fff3a8','#c9b6ef'][(x/90|0)%3]);
  g.restore()}

// 간판은 글자 대신 아이콘 (한국어·영어 모두 같은 그림)
// 네온 간판: 흰 네온관 + 색 빛 번짐 + 뒤쪽 그림자로 입체감
function neonPath(k){g.beginPath();
  if(k==='scissors'){g.moveTo(-3.5,3.5);g.lineTo(7,-12);g.moveTo(3.5,3.5);g.lineTo(-7,-12);g.moveTo(-3.2,7.5);g.arc(-7,7.5,4.6,0,Math.PI*2);g.moveTo(11.6,7.5);g.arc(7,7.5,4.6,0,Math.PI*2)}
  else if(k==='cup'){g.moveTo(-9,-4);g.lineTo(-7,10);g.quadraticCurveTo(-6,13,-3,13);g.lineTo(3,13);g.quadraticCurveTo(6,13,7,10);g.lineTo(9,-4);g.closePath();g.moveTo(9,-1);g.quadraticCurveTo(15,-1,14,4);g.quadraticCurveTo(13,8,8,7);g.moveTo(-3,-8);g.quadraticCurveTo(-6,-11,-3,-14);g.moveTo(3,-8);g.quadraticCurveTo(0,-11,3,-14)}
  else if(k==='dress'){g.moveTo(-4,-12);g.lineTo(-6.5,-6);g.lineTo(-4,-1);g.lineTo(-11,12);g.quadraticCurveTo(0,15,11,12);g.lineTo(4,-1);g.lineTo(6.5,-6);g.lineTo(4,-12);g.moveTo(-4,-12);g.quadraticCurveTo(0,-8,4,-12);g.moveTo(-4,-1);g.lineTo(4,-1)}
  else{g.moveTo(-8,-5);g.lineTo(14,-8);g.lineTo(14,-2);g.lineTo(-8,4);g.closePath();for(let i=0;i<4;i++){const x=10-i*5,y=-1.4+i*.95;g.moveTo(x,y);g.lineTo(x-1.6,y+2.4)}g.moveTo(-8,-6.5);g.roundRect(-17,-6.5,9,13,4);g.moveTo(-11.3,0);g.arc(-12.5,0,1.3,0,Math.PI*2)}}
// 대리석 간판: 흰 돌을 깎은 느낌 (오른쪽 아래 그림자 · 몸통 · 왼쪽 위 하이라이트 · 옅은 결)
function neonSign(k,x,y){g.save();g.translate(x,y);const sc=k==='saw'?1.3:1.1;g.scale(sc,sc);g.lineCap='round';g.lineJoin='round';
  g.save();g.translate(1.8,2.2);neonPath(k);g.strokeStyle='rgba(84,64,50,.42)';g.lineWidth=5.6;g.stroke();g.restore();
  neonPath(k);g.strokeStyle='#d9d3c8';g.lineWidth=5.6;g.stroke();
  neonPath(k);g.strokeStyle='#f6f2ea';g.lineWidth=4;g.stroke();
  g.save();g.translate(-.7,-.8);neonPath(k);g.strokeStyle='#ffffff';g.lineWidth=1.6;g.stroke();g.restore();
  g.save();
  neonPath(k);
  g.lineWidth=3.5;
  const face=new Path2D();
  if(k==='saw'){
    face.moveTo(-8,-6);face.lineTo(15,-9);face.lineTo(15,-1);face.lineTo(-8,5);face.closePath();
    face.roundRect(-19,-8,12,16,5);
  }else{
    face.rect(-15,-16,30,31);
  }
  if(k==='saw'){
    g.clip(face);
    for(const [x,y,w] of [[-15,-6,.5],[-5,-4,.64],[6,-6,.42]]){
      g.beginPath();g.moveTo(x-1,y);g.quadraticCurveTo(x+2,y+.2,x+1,y+2.3);g.lineTo(x+3,y+3.2);
      g.strokeStyle='rgba(151,142,133,.52)';g.lineWidth=w;g.stroke();
    }
  }else{
    g.setLineDash([2,7]);g.strokeStyle='rgba(170,160,150,.45)';g.lineWidth=.8;g.stroke();
  }
  g.restore();
  g.restore()}
function iconSign(ic,x,y){g.save();g.font='21px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(ic,x,y+1);g.restore()}
function villageSign(label,x,y){
  g.fillStyle='#5c4939';
  g.font='15px Jua, sans-serif';
  g.textAlign='center';
  g.textBaseline='middle';
  g.fillText(label,x,y);
}

// ================= 내 집 (순장 MD부터) · 친구 집 놀러 가기 =================
// 집은 사람마다 따로: 맵 id = home_{uid}. 꾸민 모양은 homes/{uid}에 공개 저장 → 친구가 프로필에서 놀러 와요.
const HOME_WALL=[['#f6ead6','#ead8bd'],['#e3efe0','#cfe0c9'],['#e6e9f6','#d2d7ec'],['#f7e2e0','#ecccc8']];
const HOME_FLOOR=[['#d9b98f','#b8946a'],['#c39a70','#99724b'],['#eadbc0','#cfb995']];
// 가구 자리 — 창문(660·1120)·책장·액자가 겹치지 않게 정해 둔 자리
const HOME_SLOT={stool:[445,635,860],table:[540,1400],shelf:[790],dining:[1010],bed:[1240]};
function myUid(){return window.NET&&NET.enabled&&NET.signedIn&&NET.user?NET.user.uid:'me'}
function myHomeData(){const h=P.home||{},on=h.on||{},furn={},fc={};for(const f of FURN)if(furnN(f.id)&&on[f.id]!==0){furn[f.id]=P.furn[f.id];fc[f.id]=furnN(f.id)}
  const fr=(Array.isArray(h.frames)?h.frames:[]).filter(id=>(C().verses||[]).some(v=>v.id===id&&vStage(v)>=VSTAGES)).slice(0,furnN('frame'));
  return {n:name,r:P.rank,ml:P.rank>=5?1:0,furn,fc,wall:h.wall|0,floor:h.floor|0,frames:fr,st:versesMastered(),g:(P.conv||[]).length+(P.conv||[]).filter(c=>c.g3).length}}
function homeMap(uid,data,own){const id='home_'+uid,ml=!!data.ml;
  MAPS[id]={w:ml?2250:1500,bg:'home',safe:1,spawn:200,plats:[],ropes:[],npcs:[{id:'deco',x:250,role:'deco'}],portals:[{x:90,to:own||P.rank>=2?'sunjang':'town'}],home:Object.assign({},data,{own:!!own,uid}),mobs:[],n:0};
  return id}
function guestConv(){const c=P.guest&&convOf(P.guest);return c&&!c.sent?c:null}
function convNpc(k){const [mp,id]=k.split(':');return ((MAPS[mp]||{}).npcs||[]).find(n=>n.id===id)}
function myHome(){const id=homeMap(myUid(),myHomeData(),true),c=guestConv(),n=c&&convNpc(c.k);if(P.path)MAPS[id].npcs.push({id:'desk',x:640,role:'desk'});if(n)MAPS[id].npcs.push({id:n.id,x:900,look:n.look,gk:c.k});return id}
const atHome=()=>/^home_/.test(P.map)&&MAPS[P.map]&&MAPS[P.map].home&&MAPS[P.map].home.own;
let homePubT=0;
async function publishHome(force){if(!(window.NET&&NET.enabled&&NET.signedIn)||P.rank<4)return;if(!force&&Date.now()-homePubT<20000)return;homePubT=Date.now();try{await NET.saveHome(myHomeData())}catch(e){}}
async function visitHome(uid,nick){if(!(window.NET&&NET.enabled))return t('rankOffline');let d=null;try{d=await NET.getHome(uid)}catch(e){return t('authNetwork')}
  if(!d)return dL(`${nick} 님은 아직 집을 꾸미지 않았어요.`,`${nick} hasn’t set up a home yet.`);
  const id=homeMap(uid,Object.assign({},d,{n:d.n||nick}),uid===myUid());if(id===P.map)return true;enterMap(id,P.map);msg=dL(`🏠 ${d.n||nick}의 집에 놀러 왔어요`,`🏠 Visiting ${d.n||nick}’s home`);msgT=180;return true}
function decoSign(x){const a=x-camX,base=GROUND-4,h=MAPS[P.map].home||{};g.save();g.fillStyle='#8a6143';g.fillRect(a-3,base-44,6,44);sceneBox(a-34,base-70,68,30,'#e8c99b','#c9a173',5);
  g.font='13px Jua, sans-serif';g.textAlign='center';g.fillStyle='#5b3e2a';g.fillText(h.own?dL('✏ 꾸미기','✏ Decorate'):dL('💌 방명록','💌 Guestbook'),a,base-50);g.restore()}
function hStool(a,b){sceneBox(a-18,b-34,36,9,'#cf9a66','#a57040',4);g.fillStyle='#8a5a33';g.fillRect(a-14,b-26,5,26);g.fillRect(a+9,b-26,5,26)}
function hTable(a,b){g.fillStyle='#8a5a33';g.fillRect(a-40,b-46,7,46);g.fillRect(a+33,b-46,7,46);sceneBox(a-52,b-56,104,11,'#d4a26f','#a87545',4);cozyEllipse(g,a+18,b-62,8,6,'#fff6e6');g.fillStyle='#e8a08c';g.fillRect(a+12,b-70,12,9)}
function hShelf(a,b){sceneBox(a-46,b-156,92,156,'#bf8957','#8f5f35',5);g.fillStyle='#f3e2c6';for(let r=0;r<3;r++)g.fillRect(a-38,b-146+r*48,76,40);
  const C2=['#c0625a','#5f8fc0','#7fae6e','#d8b04e','#9a7ac0','#e08a5a'];for(let r=0;r<3;r++)for(let k=0;k<6;k++){g.fillStyle=C2[(r*2+k)%6];g.fillRect(a-36+k*12,b-140+r*48+(k%2)*4,9,34-(k%2)*4)}}
function hDining(a,b){for(const d of[-1,1]){g.fillStyle='#8a5a33';g.fillRect(a+d*96-3,b-60,6,60);sceneBox(a+d*96-14,b-32,28,8,'#cf9a66','#a57040',3)}
  g.fillStyle='#8a5a33';g.fillRect(a-66,b-44,7,44);g.fillRect(a+59,b-44,7,44);sceneBox(a-78,b-54,156,11,'#d4a26f','#a87545',4);g.fillStyle='#fff8ee';g.fillRect(a-70,b-56,140,3);
  cozyEllipse(g,a-20,b-62,18,9,'#d9a05b');cozyEllipse(g,a-20,b-65,14,5,'#e8b877');cozyEllipse(g,a+26,b-60,13,6,'#f6efe3');g.fillStyle='#9a3e4e';g.fillRect(a+22,b-72,8,10)}
function hBed(a,b){sceneBox(a-78,b-70,14,70,'#b98352','#8f5f35',4);sceneBox(a-70,b-38,150,26,'#cea57d','#9c6c40',7);sceneBox(a-66,b-50,142,16,'#fdf8ee','#e9dfce',8);sceneBox(a-20,b-52,96,22,'#a9cdb5','#5e9184',[7,9,10,5]);sceneBox(a-17,b-52,89,4,'#d9e7cd','#9ebfa9',2);cozyEllipse(g,a-46,b-52,20,9,'#fffdf8')}
function hFrame(x,y,verse){
  g.save();
  g.textAlign='center';g.textBaseline='middle';
  // Hanging cord, soft shadow, and a raised wood edge.
  g.strokeStyle='#aa9071';g.lineWidth=1.3;g.beginPath();
  g.moveTo(x-19,y-43);g.lineTo(x,y-53);g.lineTo(x+19,y-43);g.stroke();
  cozyEllipse(g,x,y-53,2,2,'#9c7d5c');
  sceneBox(x-66,y-40,138,88,'rgba(93,62,42,.17)','rgba(93,62,42,.08)',12);
  sceneBox(x-69,y-44,138,88,'#daa97b','#967052',12);
  sceneBox(x-64,y-39,128,78,'#b98d68','#d8b494',8);
  sceneBox(x-60,y-35,120,70,'#fff8e9','#ede0c7',6);
  g.fillStyle='#52654f';g.font='12px Jua, sans-serif';
  g.fillText(verse.ref,x,y-23,105);
  g.strokeStyle='#ccb896';g.lineWidth=1;g.beginPath();
  g.moveTo(x-34,y-14);g.lineTo(x+34,y-14);g.stroke();
  const text=String(verse.text).replace(/\s+/g,' ').trim();
  const lines=wrap(text,105,3,10);
  if(lines.join('')!==text){
    let end=lines.at(-1);
    while(end&&g.measureText(end+'…').width>105)end=end.slice(0,-1);
    lines[lines.length-1]=end.trimEnd()+'…';
  }
  g.fillStyle='#5d4a39';
  lines.forEach((line,i)=>g.fillText(line.trim(),x,y-4+i*11,105));
  g.restore();
}
function homeBG(m){const h=m.home||{},base=GROUND-4,at=x=>x-camX,wc=HOME_WALL[h.wall|0]||HOME_WALL[0],roomEnd=h.ml?1850:1500;g.save();
  const z=g.createLinearGradient(0,0,0,H);z.addColorStop(0,'#bfe3ee');z.addColorStop(1,'#eef5e4');g.fillStyle=z;g.fillRect(0,0,W,H);
  if(h.ml){for(let i=0;i<4;i++)cloud(((i*380-camX*.2-tk*.1)%1520+1520)%1520+at(1850)-200,70+i%2*40,.8);cozyEllipse(g,at(2050),base+4,260,60,'#a9cc8f');sceneTree(at(2120),base,.85,'#84b48b','#c8dfa4');
    sceneBox(at(1930),base-30,80,9,'#c49a6c','#9a7350',3);g.fillStyle='#8a6143';g.fillRect(at(1936),base-22,6,22);g.fillRect(at(2002),base-22,6,22);for(let k=0;k<8;k++)bloom(at(1880+k*42),base-4,3,['#f6c1cf','#fff3a8','#c9b6ef'][k%3]);
    tag(dL('🌿 마당','🌿 Yard'),at(2000),base-150,'#fff','rgba(94,122,80,.85)')}
  const wx0=Math.max(0,at(0)),wx1=Math.min(W,at(roomEnd));if(wx1>wx0){const wg=g.createLinearGradient(0,0,0,base);wg.addColorStop(0,wc[0]);wg.addColorStop(1,wc[1]);g.fillStyle=wg;g.fillRect(wx0,0,wx1-wx0,base);
    g.fillStyle='rgba(120,90,60,.10)';g.fillRect(wx0,base-90,wx1-wx0,90);g.fillStyle='#b98a5e';g.fillRect(wx0,base-92,wx1-wx0,5);g.fillStyle='#9c7148';g.fillRect(wx0,base-10,wx1-wx0,10);
    sceneBox(wx0,-8,wx1-wx0,26,'#bb9574','#8f6a48',5)}
  for(const wx of [660,1120])if(wx<roomEnd-60){
    const a=at(wx);
    sceneBox(a-49,base-254,98,90,'#d3b596','#a1846c',[16,16,5,5]);
    sceneBox(a-41,base-247,82,74,'#e9f4ec','#afdadd',[12,12,4,4]);
    g.strokeStyle='#fff5df';g.lineWidth=3;g.beginPath();
    g.moveTo(a,base-247);g.lineTo(a,base-173);g.moveTo(a-41,base-208);g.lineTo(a+41,base-208);g.stroke();
    sceneBox(a-55,base-173,110,9,'#e8ceaa','#b29577',4);
    cozyEllipse(g,a+40,base-183,12,7,'#b6cb9b');
    sceneBox(a+33,base-179,14,8,'#ddb69c','#b58973',3);
  }
  // 출입문
  {const a=at(90);
    sceneBox(a-36,base-123,72,123,'#c8a585','#9c7558',[24,24,3,3]);
    sceneBox(a-28,base-114,56,114,'#b4855e','#805738',[20,20,2,2]);
    sceneBox(a-19,base-91,38,27,'#cfa178','#a87954',6);
    sceneBox(a-19,base-55,38,42,'#c89a73','#a67854',5);
    cozyEllipse(g,a+22,base-59,3,3,'#efd499');
  }
  // 반석 위의 집: 암송한 말씀 수만큼 돌이 빛나요
  {const N=20,st=Math.min(N,h.st|0);for(let k=0;k<N;k++){const a=at(160+k*62);if(a<-40||a>W+40)continue;cozyEllipse(g,a,base-15,26,7,k<st?'#e4ddcf':'#a9a296');if(k<st){cozyEllipse(g,a-6,base-18,9,2.5,'rgba(255,255,255,.7)')}}
   tag(dL(`🪨 반석 위의 집 · 말씀 ${h.st|0}`,`🪨 House on the rock · ${h.st|0} verses`),at(250),base-118,'#fff','rgba(110,96,80,.8)')}
  tag(dL(`🏠 ${h.n||''}의 집`,`🏠 ${h.n||''}’s home`),at(250),base-142,'#fff','rgba(122,82,53,.88)');
  if(h.own){
    const photo=homeMilestone();
    if(photo){
      const px=at(250),py=base-296;
      sceneBox(px-58,py-62,116,124,'#cda77f','#947354',9);
      g.drawImage(photo,px-51,py-55,102,110);
    }
  }
  // 말씀 액자
  const vs=(h.frames||[]).map(id=>(C().verses||[]).find(v=>v.id===id)).filter(Boolean);vs.slice(0,5).forEach((v,i)=>hFrame(at(365+i*195),base-312,v));
  if(h.own&&!(h.fc?h.fc.frame:h.furn&&h.furn.frame)&&!vs.length){tag(dL('🖼 목공방에서 말씀 액자를 만들면 암송 구절을 걸 수 있어요','🖼 Make a verse frame at the workshop to hang memorised verses'),at(700),base-160,'#5b3e2a','rgba(255,250,240,.9)')}
  const F=h.furn||{},cnt=k=>h.fc?(h.fc[k]|0):(F[k]?1:0),DR={stool:hStool,table:hTable,shelf:hShelf,dining:hDining,bed:hBed};
  for(const k in HOME_SLOT){const n=Math.min(cnt(k),HOME_SLOT[k].length);for(let i=0;i<n;i++)DR[k](at(HOME_SLOT[k][i]),base)}
  if(h.ml){const a=at(1500);g.fillStyle='#d8c3a2';g.fillRect(a-30,0,60,base-170);sceneBox(a-38,base-178,76,12,'#9c7148','#7a5232',3);g.fillStyle='#9c7148';g.fillRect(a-38,base-170,9,170);g.fillRect(a+29,base-170,9,170);tag(dL('🛏 손님방','🛏 Guest room'),at(1650),base-260,'#fff','rgba(122,82,53,.85)');hBed(at(1700),base);
    const tx=at(1590),ty=base-180;sceneBox(tx-62,ty-52,124,104,'#c49a6c','#9a7350',5);sceneBox(tx-55,ty-45,110,90,'#fffaf0','#f3e8d4',3);g.save();g.textAlign='center';g.font='30px sans-serif';g.fillText('🌳',tx,ty+2);g.font='11px Jua, sans-serif';g.fillStyle='#5b3e2a';g.fillText(dL(`영적 가계도 ${h.g|0}명`,`Spiritual family ${h.g|0}`),tx,ty+30);g.restore()}
  g.restore()}
async function homeMenu(){const m=MAPS[P.map],h=m.home||{};
  if(!h.own){let txt='',note='';for(;;){
      $('dlgP').innerHTML=`<h2>💌 ${esc(dL(`${h.n}의 집 방명록`,`${h.n}’s guestbook`))}</h2><p class="ref">${esc(dL('한마디 남기면 쪽지로 전해져요.','Your note is sent as a message.'))}</p><div class="row setRow"><input id="gbT" maxlength="70" autocomplete="off" value="${esc(txt)}" placeholder="${esc(dL('예) 집 너무 예뻐요!','e.g. Lovely home!'))}"><button class="btn main" id="gbGo">💌 ${esc(t('dmSend'))}</button></div>${note?`<p class="lgMsg ok">${esc(note)}</p>`:''}<div class="row"><button class="btn" id="gbX">${esc(t('close'))}</button></div>`;
      const inp=$('gbT');inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')$('gbGo').click()});inp.focus();
      const a=await new Promise(r=>{$('gbX').onclick=()=>r(0);$('gbGo').onclick=()=>r(1)});if(!a)return;
      txt=$('gbT').value.trim();if(!txt)continue;if(await whisperTo(h.uid,h.n,'🏠 '+txt)){note=dL('방명록을 남겼어요!','Note left!');txt=''}}}
  P.home=P.home||{};const H=P.home;H.on=H.on||{};H.frames=Array.isArray(H.frames)?H.frames:[];
  const made=FURN.filter(f=>furnN(f.id)&&f.id!=='frame'),mastered=(C().verses||[]).filter(v=>vStage(v)>=VSTAGES),nFr=furnN('frame'),hasFrame=nFr>0;H.frames=H.frames.slice(0,nFr);
  await new Promise(res=>{const paint=()=>{
    $('dlgP').innerHTML=`<h2>✏ ${esc(dL('집 꾸미기','Decorate'))}</h2>
      <div class="setSec"><b>🪑 ${esc(dL('가구','Furniture'))}</b>${made.length?`<div class="row" style="flex-wrap:wrap;gap:6px">${made.map(f=>`<button class="btn sm ${H.on[f.id]!==0?'main':''}" data-f="${f.id}">${f.ic} ${esc(fN(f))}${furnN(f.id)>1?` ×${furnN(f.id)}`:''}</button>`).join('')}</div>`:`<p class="ref">${esc(dL('쉼의 동산 목공방에서 예수님과 가구를 만들어 오세요.','Build furniture with Jesus at the Garden of Rest workshop.'))}</p>`}</div>
      <div class="setSec"><b>🎨 ${esc(dL('벽지 · 바닥','Wall · Floor'))}</b><div class="row" style="gap:6px">${HOME_WALL.map((c,i)=>`<button class="sw ${(H.wall|0)===i?'on':''}" data-w="${i}" style="background:${c[0]}"></button>`).join('')}<span style="width:14px"></span>${HOME_FLOOR.map((c,i)=>`<button class="sw ${(H.floor|0)===i?'on':''}" data-fl="${i}" style="background:${c[0]}"></button>`).join('')}</div></div>
      <div class="setSec"><b>🖼 ${esc(dL(`말씀 액자 (${H.frames.length}/${nFr}개 걸림)`,`Verse frames (${H.frames.length}/${nFr} hung)`))}</b>${!hasFrame?`<p class="ref">${esc(dL('목공방에서 「말씀 액자」를 만들면 걸 수 있어요. 액자 하나에 말씀 하나!','Make a “Verse frame” at the workshop first — one frame per verse!'))}</p>`:mastered.length?`<div class="row" style="flex-wrap:wrap;gap:6px">${mastered.map(v=>`<button class="btn sm ${H.frames.includes(v.id)?'main':''}" data-v="${v.id}">${esc(v.ref)}</button>`).join('')}</div>`:`<p class="ref">${esc(dL('가방 → 말씀에서 구절을 다 외우면 걸 수 있어요.','Fully memorise a verse (Bag → Word) to hang it.'))}</p>`}</div>
      <div class="setSec"><b>🍞 ${esc(dL('순원 초대하기','Invite a disciple'))}</b>${P.rank<4?'':(()=>{const L=P.conv.filter(c=>!c.sent&&convNpc(c.k));return L.length?`<p class="ref">${esc(dL('집에서 순모임을 하면 함께 식사하며 더 가까워져요. (식탁이 있으면 EXP +50%)','Meeting at home brings you closer over a meal. (EXP +50% with a dining table)'))}</p><div class="row" style="flex-wrap:wrap;gap:6px">${L.map(c=>`<button class="btn sm ${P.guest===c.k?'main':''}" data-g="${esc(c.k)}">${esc(npcName(c.k))} · ${esc(c.fu>=6?dL('코칭','coaching'):dL(`${c.fu+1}과`,`L${c.fu+1}`))}${discipleCare(c)<=40?' 💤':''}</button>`).join('')}</div>`:`<p class="ref">${esc(dL('아직 순원이 없어요.','No disciples yet.'))}</p>`})()}</div>
      <p class="ref">🪨 ${esc(dL(`외운 말씀 ${versesMastered()}개가 집의 기초가 되었어요. “반석 위에 지은 지혜로운 사람” (마 7:24)`,`${versesMastered()} memorised verses are your foundation. “A wise man who built his house on the rock” (Matt 7:24)`))}</p>
      <div class="row"><button class="btn" id="hmAlbum">${esc(dL('🖼 기념사진 액자','🖼 Photo frame'))}</button><button class="btn main" id="hmX">${esc(t('close'))}</button></div>`;
    const up=()=>{myHome();paint()};
    $('dlgP').querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{const k=b.dataset.f;H.on[k]=H.on[k]===0?1:0;up()});
    $('dlgP').querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{H.wall=+b.dataset.w;up()});
    $('dlgP').querySelectorAll('[data-fl]').forEach(b=>b.onclick=()=>{H.floor=+b.dataset.fl;up()});
    $('dlgP').querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const k=b.dataset.v;if(H.frames.includes(k))H.frames=H.frames.filter(x=>x!==k);else if(H.frames.length<nFr)H.frames.push(k);else{msg=dL('액자가 더 필요해요. 목공방에서 더 만들어 오세요.','You need another frame — make one at the workshop.');msgT=160}up()});
    $('dlgP').querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const k=b.dataset.g;P.guest=P.guest===k?'':k;myHome();paint();if(P.guest){msg=dL(`🍞 ${npcName(k)} 님이 놀러 왔어요!`,`🍞 ${npcName(k)} came over!`);msgT=180}});
    $('hmAlbum').onclick=async()=>{await photoAlbum();paint()};
    $('hmX').onclick=()=>res()};paint()});
  save();publishHome(true)}

// ================= 쉼의 동산: 베드로 · 다윗 · 바울 =================
// 하루 보상 칸: P.gday={d,fish,sheep,tent} — 하루에 경험치 받는 횟수만 정해 두고, 놀이는 언제든 할 수 있어요.
function gDay(){if(!P.gday||P.gday.d!==todayKey())P.gday={d:todayKey(),fish:0,sheep:0,tent:0};return P.gday}
function capGain(k,cap,e){const d=gDay();if(d[k]<cap){d[k]++;gain(e);return e}return 0}
function gameKeys(fn){const kd=e=>{if(fn(e)){e.preventDefault();e.stopPropagation()}};window.addEventListener('keydown',kd,true);return()=>window.removeEventListener('keydown',kd,true)}
// ---------- 🎣 베드로와 낚시 (요 21:11 큰 물고기 153마리) ----------
const FISH=[['🐟','정어리','Sardine',60],['🐠','갈릴리 틸라피아','Galilee tilapia',30],['🐡','큰 잉어','Big carp',10]];
function pickFish(){let r=Math.random()*100;for(const f of FISH){if(r<f[3])return f;r-=f[3]}return FISH[0]}
function fishGame(){return new Promise(res=>{let casts=5,caught=[],state='idle',timer=0,biteT=0,stop=null,net=false;
  const paint=(msgTxt)=>{$('dlgP').innerHTML=`<h2>🎣 ${esc(dL('갈릴리 바다 낚시','Fishing on Galilee'))}</h2><div class="pond"><span class="bob ${state}">${state==='bite'?'❗':state==='wait'?'🎈':'🎣'}</span></div>
    <p class="tSay">${esc(msgTxt||'')}</p><div class="tCount">${caught.map(f=>f[0]).join('')||'&nbsp;'}</div><p class="ref" style="text-align:center">${esc(dL(`남은 던지기 ${casts}`,`Casts left ${casts}`))} · ${esc(dL(`지금까지 ${(P.fish|0)}마리`,`Total ${(P.fish|0)}`))}</p>
    <div class="row">${state==='net'?`<button class="btn" id="fL">⬅ ${esc(dL('왼편','Left'))}</button><button class="btn main" id="fR">${esc(dL('오른편','Right'))} ➡</button>`:`<button class="btn" id="fX">${esc(t('close'))}</button><button class="btn main" id="fGo">${esc(state==='idle'?dL('던지기','Cast'):dL('낚아채기!','Reel in!'))}</button>`}</div>`;
    if(state==='net'){$('fL').onclick=()=>netPick(0);$('fR').onclick=()=>netPick(1)}else{$('fGo').onclick=act;$('fX').onclick=end;$('fGo').focus()}};
  const end=()=>{clearTimeout(timer);clearTimeout(biteT);stop&&stop();res(caught)};
  const next=m=>{state='idle';if(casts<=0){paint(m);setTimeout(end,900);return}paint(m)};
  const netPick=r=>{if(r){const n=6+(Math.random()*7|0);for(let i=0;i<n;i++)caught.push(pickFish());next(dL(`그물이 찢어질 만큼! ${n}마리를 잡았어요! (요 21:6)`,`The net is full — ${n} fish! (John 21:6)`))}else next(dL('왼편엔 아무것도 없네요… 말씀대로 오른편이었는데!','Nothing on the left… it was the right side!'))};
  const act=()=>{if(state==='idle'){casts--;state='wait';paint(dL('찌를 지켜보세요…','Watch the float…'));
      if(!net&&Math.random()<.17){net=true;timer=setTimeout(()=>{state='net';paint(dL('물가에서 누군가 외쳐요. “그물을 배 오른편에 던지라!”','Someone calls from the shore: “Throw your net on the right side of the boat!”'))},1200);return}
      timer=setTimeout(()=>{state='bite';paint(dL('지금이에요!','Now!'));biteT=setTimeout(()=>{if(state==='bite')next(dL('아, 놓쳤어요. 다시 던져 볼까요?','Oh, it got away. Cast again?'))},750)},1100+Math.random()*2300);return}
    if(state==='wait'){clearTimeout(timer);next(dL('너무 빨랐어요! 물고기가 도망갔어요.','Too early! The fish swam away.'));return}
    if(state==='bite'){clearTimeout(biteT);const f=pickFish();caught.push(f);next(dL(`${f[0]} ${f[1]}를 낚았어요!`,`Caught a ${f[2].toLowerCase()} ${f[0]}!`))}};
  stop=gameKeys(e=>{if((e.code==='Space'||e.key==='Enter')&&state!=='net'){act();return true}if(state==='net'&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){netPick(e.key==='ArrowRight'?1:0);return true}return false});
  paint(dL('던지기를 누르고, ❗가 뜨면 바로 낚아채세요 (스페이스).','Cast, then reel in as soon as ❗ appears (Space).'))})}
async function peterFlow(){const who=npcN('peter');
  for(;;){const r=await step({who,npc:npcLine(who,dL('어이, 왔구나! 나는 원래 어부였어. 예수님이 “사람을 낚는 어부”로 불러 주셨지.','Hey, you came! I was a fisherman. Jesus called me to fish for people.')),body:`<p class="ref">🐟 ${esc(dL(`지금까지 ${P.fish|0}마리 · 목표 153마리 (요 21:11)`,`${P.fish|0} fish so far · goal 153 (John 21:11)`))}</p>`,keep:1,noStop:1,opts:[{t:dL('🎣 같이 낚시하기','🎣 Fish together'),v:'f',ok:1},{t:dL('💬 이야기 듣기','💬 Hear his story'),v:'s',ok:1},{t:t('close'),v:'x',ok:1}]});
    if(!r||r.v==='x')return;
    if(r.v==='s'){await step({who,npc:npcLine(who,dL('밤새 한 마리도 못 잡았을 때, 예수님 말씀대로 그물을 내렸더니 그물이 찢어질 만큼 잡혔어. 그때 알았지. 내 힘이 아니라 그분 말씀이라는 걸.','We caught nothing all night. When we let down the nets at his word, they began to break. I learned it is his word, not my strength.')),body:verseCard(dL('눅 5:10','Luke 5:10'),dL('무서워하지 말라 이제 후로는 네가 사람을 취하리라','Don’t be afraid; from now on you will fish for people.')),btn:dL('아멘','Amen'),noStop:1});continue}
    const before=P.fish|0,got=await fishGame(),n=got.length;P.fish=before+n;let e=0;for(let i=0;i<n;i++)e+=capGain('fish',20,3);
    let extra='';if(before<153&&P.fish>=153){P.stars+=153;extra=`<div class="card vCard"><p>🎉 ${esc(dL('큰 물고기 153마리! ★153','153 large fish! ★153'))}</p><p>“${esc(dL('시몬 베드로가 올라가서 그물을 육지에 끌어 올리니 가득히 찬 큰 물고기가 백쉰세 마리라 이같이 많으나 그물이 찢어지지 아니하였더라','So Simon Peter climbed back into the boat and dragged the net ashore. It was full of large fish, 153, but even with so many the net was not torn.'))}”</p><p class="ref">— ${esc(dL('요 21:11','John 21:11'))}</p></div>`;fx.push({pillar:1,x:P.x+15,y:P.y+P.h,life:60})}
    save();await step({who,title:`🎣 ${n} ${dL('마리','fish')}`,npc:npcLine(who,n>=6?dL('하하, 그물이 찢어질 뻔했네!','Ha! The net nearly tore!'):n?dL('잘했어! 물고기도 사람도, 기다림이 반이야.','Well done! With fish and with people, half of it is waiting.'):dL('괜찮아. 나도 밤새 허탕 친 적 있어.','It’s fine. I’ve fished all night for nothing too.')),body:`${extra}<p class="ref">${esc(dL(`모두 ${P.fish}마리`,`Total ${P.fish}`))}${e?` · EXP +${e}`:` · ${esc(dL('오늘 경험치는 다 받았어요','Today’s EXP is used up'))}`}</p>`,btn:t('ok'),noStop:1})}}
// ---------- 🐑 다윗과 잃은 양 찾기 (눅 15:4-6, 시 23:1) ----------
function sheepGame(){return new Promise(res=>{const C=4,R=3,N=C*R,hid=Math.random()*N|0;let tries=0,done=false;const open=new Set();
  const paint=m=>{$('dlgP').innerHTML=`<h2>🐑 ${esc(dL('잃은 양 한 마리','The one lost sheep'))}</h2><p class="ref">${esc(dL('수풀을 눌러 찾아보세요. 가까우면 양 소리가 들려요.','Tap the bushes. You’ll hear bleating when you’re close.'))}</p>
    <div class="bush">${Array.from({length:N},(_,i)=>`<button class="bb ${open.has(i)?'o':''}" data-b="${i}" ${open.has(i)||done?'disabled':''}>${open.has(i)?(i===hid?'🐑':'🍃'):'🌿'}</button>`).join('')}</div><p class="tSay">${esc(m||'')}</p><div class="row"><button class="btn" id="sX">${esc(done?t('next'):t('close'))}</button></div>`;
    $('dlgP').querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>tap(+b.dataset.b));$('sX').onclick=()=>res(done?tries:-1)};
  const tap=i=>{if(done||open.has(i))return;tries++;open.add(i);if(i===hid){done=true;paint(dL('찾았다! 🐑 음메~','Found it! 🐑 Baa~'));return}
    const d=Math.abs(i%C-hid%C)+Math.abs((i/C|0)-(hid/C|0));paint(d===1?dL('“음메!” 바로 옆이에요!','“Baa!” Right next to you!'):d===2?dL('“음…메…” 가까워요.','“Baa…” Getting close.'):dL('조용해요. 다른 쪽을 찾아볼까요?','Quiet here. Try another spot?'))};
  paint('')})}
async function davidFlow(){const who=npcN('david');
  for(;;){const r=await step({who,npc:npcLine(who,dL('안녕! 나는 양을 치는 다윗이야. 그런데… 한 마리가 또 안 보여.','Hi! I’m David, a shepherd. But… one sheep is missing again.')),body:`<p class="ref">🐑 ${esc(dL(`찾은 양 ${P.sheep|0}마리`,`Sheep found: ${P.sheep|0}`))}</p>`,keep:1,noStop:1,opts:[{t:dL('🐑 잃은 양 찾으러 가기','🐑 Go find the lost sheep'),v:'g',ok:1},{t:dL('🎵 다윗의 노래 듣기','🎵 Hear David’s song'),v:'s',ok:1},{t:t('close'),v:'x',ok:1}]});
    if(!r||r.v==='x')return;
    if(r.v==='s'){await step({who,npc:npcLine(who,dL('들판에서 양을 지키며 이 노래를 불렀어. 내가 양을 돌보듯, 하나님이 나를 돌보셔.','I sang this in the fields. As I care for my sheep, God cares for me.')),body:verseCard(dL('시 23:1-2','Psalm 23:1–2'),dL('여호와는 나의 목자시니 내게 부족함이 없으리로다 그가 나를 푸른 풀밭에 누이시며 쉴 만한 물 가로 인도하시는도다','The LORD is my shepherd, I lack nothing. He makes me lie down in green pastures, he leads me beside quiet waters.')),btn:dL('아멘','Amen'),noStop:1});continue}
    const tr=await sheepGame();if(tr<0)continue;P.sheep=(P.sheep|0)+1;const q=tr<=2?3:tr<=5?2:1,e=capGain('sheep',3,25);let extra='';
    if(P.sheep===100){P.stars+=100;extra=`<p>🎉 ${esc(dL('양 100마리를 찾았어요! ★100','You found 100 sheep! ★100'))}</p>`}save();
    await step({who,title:`🐑 ${'★'.repeat(q)}${'☆'.repeat(3-q)}`,npc:npcLine(who,dL('찾았구나! 아흔아홉 마리보다 이 한 마리 때문에 오늘 잔치야.','You found it! Today we celebrate because of this one.')),body:`${extra}${verseCard(dL('눅 15:4-5','Luke 15:4–5'),dL('너희 중에 어떤 사람이 양 백 마리가 있는데 그 중의 하나를 잃으면 아흔아홉 마리를 들에 두고 그 잃은 것을 찾아내기까지 찾아다니지 아니하겠느냐 또 찾아낸즉 즐거워 어깨에 메고','Suppose one of you has a hundred sheep and loses one of them. Doesn’t he leave the ninety-nine in the open country and go after the lost sheep until he finds it? And when he finds it, he joyfully puts it on his shoulders.'))}<p class="ref">${esc(dL(`${tr}번 만에 찾았어요`,`Found in ${tr} tries`))}${e?` · EXP +${e}`:` · ${esc(dL('오늘 경험치는 다 받았어요','Today’s EXP is used up'))}`}</p>`,btn:t('ok'),noStop:1})}}
// ---------- ⛺ 바울과 천막 만들기 (행 18:3) ----------
const ARW={ArrowLeft:'⬅',ArrowUp:'⬆',ArrowRight:'➡',ArrowDown:'⬇'};
function tentGame(){return new Promise(res=>{const K=Object.keys(ARW),rounds=[4,5,6];let ri=0,seq=[],pos=0,miss=0,stop=null;
  const mk=()=>{seq=Array.from({length:rounds[ri]},()=>K[Math.random()*4|0]);pos=0};mk();
  const paint=m=>{$('dlgP').innerHTML=`<h2>⛺ ${esc(dL('천막 바느질','Sewing the tent'))} ${ri+1}/3</h2><p class="ref">${esc(dL('화살표 순서대로 누르세요 (키보드 화살표 또는 버튼).','Press the arrows in order (arrow keys or buttons).'))}</p>
    <div class="tSeq">${seq.map((k,i)=>`<span class="${i<pos?'ok':i===pos?'cur':''}">${ARW[k]}</span>`).join('')}</div><p class="tSay">${esc(m||'')}</p>
    <div class="aPad"><span></span><button class="btn" data-k="ArrowUp">⬆</button><span></span><button class="btn" data-k="ArrowLeft">⬅</button><button class="btn" data-k="ArrowDown">⬇</button><button class="btn" data-k="ArrowRight">➡</button></div>`;
    $('dlgP').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>press(b.dataset.k))};
  const press=k=>{if(k===seq[pos]){pos++;if(pos>=seq.length){ri++;if(ri>=rounds.length){stop();res(miss);return}mk();paint(dL('한 폭 완성! 다음 폭이에요.','One panel done! Next panel.'));return}paint('')}else{miss++;paint(dL('앗, 실이 엉켰어요. 그 칸부터 다시!','Oops, tangled thread. Try that stitch again!'))}};
  stop=gameKeys(e=>{if(ARW[e.key]){press(e.key);return true}return false});paint('')})}
async function paulFlow(){const who=npcN('paul');
  for(;;){const r=await step({who,npc:npcLine(who,dL('반가워요! 나는 천막을 만들며 복음을 전했어요. 같이 한 폭 지어 볼래요?','Welcome! I made tents while I preached the gospel. Want to sew one with me?')),body:`<p class="ref">⛺ ${esc(dL(`만든 천막 ${P.tents|0}개`,`Tents made: ${P.tents|0}`))}</p>`,keep:1,noStop:1,opts:[{t:dL('⛺ 같이 천막 만들기','⛺ Make a tent together'),v:'g',ok:1},{t:dL('💬 이야기 듣기','💬 Hear his story'),v:'s',ok:1},{t:t('close'),v:'x',ok:1}]});
    if(!r||r.v==='x')return;
    if(r.v==='s'){await step({who,npc:npcLine(who,dL('배부를 때도 배고플 때도 있었지만, 어떤 형편에서도 자족하는 법을 배웠어요. 비결은 하나예요.','I’ve known plenty and hunger, but I learned to be content in any situation. The secret is one thing.')),body:verseCard(dL('빌 4:13','Philippians 4:13'),dL('내게 능력 주시는 자 안에서 내가 모든 것을 할 수 있느니라','I can do all this through him who gives me strength.')),btn:dL('아멘','Amen'),noStop:1});continue}
    const miss=await tentGame();P.tents=(P.tents|0)+1;const q=miss<=1?3:miss<=4?2:1,e=capGain('tent',3,25);save();
    await step({who,title:`⛺ ${'★'.repeat(q)}${'☆'.repeat(3-q)}`,npc:npcLine(who,dL('멋진 천막이에요! 일하는 자리도 복음의 자리랍니다.','A fine tent! Your workplace can be a place for the gospel too.')),body:`${verseCard(dL('행 18:3','Acts 18:3'),dL('생업이 같으므로 함께 살며 일을 하니 그 생업은 천막을 만드는 것이더라','Because he was a tentmaker as they were, he stayed and worked with them.'))}<p class="ref">${esc(dL(`천막 ${P.tents}개`,`${P.tents} tents`))}${e?` · EXP +${e}`:` · ${esc(dL('오늘 경험치는 다 받았어요','Today’s EXP is used up'))}`}</p>`,btn:t('ok'),noStop:1})}}

// ================= 전직: 평생순장의 길 (ML + Lv.25) =================
// 간사의 길(캠퍼스 간사 / 행정간사) · 나사렛의 길(일터의 평생순장). 어떤 길이든 "평생순장".
const LIFE_LV=25,PATH_CHANGE=1000,MIN_GAP=36000;
const JOBS={
 campus:{ic:'🏫',ko:'캠퍼스 간사',en:'Campus staff',ab:['순원 마음이 천천히 줄어요 (10분에 8%)','Disciples’ hearts fade slowly (8% per 10 min)']},
 missionary:{ic:'🌍',ko:'선교사',en:'Missionary',ab:['비행기 표 없이 나라 사이를 오가요','Travel between countries without plane tickets']},
 admin:{ic:'🗂',ko:'행정간사',en:'HQ operations staff',ab:['순간이동 ★50 (본부 행정 지원)','Teleport costs ★50 (HQ support)']},
 office:{ic:'💼',ko:'회사원',en:'Office worker',ab:['사냥 경험치 +15%','Hunting EXP +15%']},
 biz:{ic:'🏪',ko:'사업가',en:'Businessperson',ab:['별 줍기 +50%','Stars picked up +50%']},
 civic:{ic:'🏛',ko:'공직자·정치인',en:'Public servant · Politician',ab:['캠퍼스 부흥 게이지가 더 빨리 차요','Campus revival gauges fill faster']},
 care:{ic:'📚',ko:'교사·의료인',en:'Teacher · Healthcare',ab:['순모임 경험치 +30%, HP 회복 2배','Meeting EXP +30%, double HP regen']},
 arts:{ic:'🎨',ko:'예술·스포츠',en:'Arts · Sports',ab:['이동 속도 +10%, 미용실·의상실 반값','Move speed +10%, half price at salon and clothing shop']},
 pastor:{ic:'⛪',ko:'목회자',en:'Pastor',ab:['기도 MP 10, 기도 대기 짧게','Prayer costs MP 10 and recharges faster']}};
const PATH_OLD={dev:'office',teacher:'care',medic:'care',art:'arts'};
const job=k=>{if(P.path&&PATH_OLD[P.path.r])P.path.r=PATH_OLD[P.path.r];return !!(P.path&&P.path.r===k)};
function jobName(r){const J=JOBS[r];return J?dL(J.ko,J.en):''}
function pathTitle(){if(!P.path)return '';const r=P.path.r;const c=P.path.camp||'';return c?`${jobName(r)} (${/^land:/.test(c)?(C().world[c.slice(5)]||c.slice(5)):mapName(c)})`:jobName(r)}
function missionLands(){const o=[];for(const ct of WORLD)for(const co of ct.cs)if(co.camps.some(y=>y.map&&MAPS[y.map]))o.push(co.id);return [...new Set(o)]}
function rankLabel(){return P.path?dL('평생순장','Lifelong MD')+' · '+pathTitle():C().ranks[P.rank]}
const ROM12=()=>verseCard(dL('롬 12:1','Romans 12:1'),dL('그러므로 형제들아 내가 하나님의 모든 자비하심으로 너희를 권하노니 너희 몸을 하나님이 기뻐하시는 거룩한 산 제물로 드리라 이는 너희가 드릴 영적 예배니라','Therefore, I urge you, brothers and sisters, in view of God’s mercy, to offer your bodies as a living sacrifice, holy and pleasing to God—this is your true and proper worship.'));
// 줄마다 [고르기] 버튼이 붙은 목록 (목록과 버튼이 따로 나오지 않게)
function pickRows(title,intro,rows,back){return new Promise(res=>{
  $('dlgP').innerHTML=`<h2>${esc(title)}</h2>${intro?`<div class="npc">${esc(intro)}</div>`:''}<div class="list">${rows.map((r,i)=>`<div class="li wsRow"><span>${r.ic||''} <b>${esc(r.name)}</b>${r.desc?`<br><small class="ref">${esc(r.desc)}</small>`:''}</span><button class="btn sm main" data-pk="${i}">${esc(dL('고르기','Choose'))}</button></div>`).join('')}</div><div class="row"><button class="btn" id="pkX">${esc(back||t('close'))}</button></div>`;
  $('dlgP').querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>res(rows[+b.dataset.pk].v));$('pkX').onclick=()=>res(null)})}
async function choosePath(who){
  const road=await pickRows(dL('🧭 어느 길로 가시겠어요?','🧭 Which road will you take?'),`${who} · ${dL('어떤 길이든 평생순장이에요.','Whichever road, you are a lifelong MD.')}`,[
    {ic:'🎓',name:dL('간사의 길','The staff road'),desc:dL('캠퍼스에서 학생 순장을 세우거나, 본부에서 사역을 받쳐 주는 보이지 않는 뿌리가 돼요.','Raise student MDs on campus, or become the unseen roots that hold up the ministry at HQ.'),v:'staff'},
    {ic:'🔨',name:dL('나사렛의 길','The alumni road'),desc:dL('예수님이 나사렛 목수로 일하셨듯, 일터에서 평생순장으로 살아요.','As Jesus once worked as a carpenter, live as a lifelong MD in your workplace as an alumnus.'),v:'naz'}]);
  if(!road)return null;
  const list=road==='staff'?['campus','missionary','admin']:['office','biz','civic','care','arts','pastor'];
  const r=await pickRows(road==='staff'?dL('🎓 간사의 길','🎓 The staff road'):dL('🔨 나사렛의 길','🔨 The alumni road'),'',list.map(k=>({ic:JOBS[k].ic,name:jobName(k),desc:dL(JOBS[k].ab[0],JOBS[k].ab[1]),v:k})),dL('뒤로','Back'));
  if(!r)return choosePath(who);
  let camp='';if(r==='missionary'){const ls=missionLands();camp=await pickRows(dL('🌍 어느 나라로 가시겠어요?','🌍 Which country will you go to?'),'',ls.map(id=>({ic:'🌍',name:C().world[id]||id,v:'land:'+id})),dL('뒤로','Back'));if(!camp)return choosePath(who)}
  if(r==='campus'){const cs=campusList();camp=await pickRows(dL('🏫 어느 캠퍼스로 가시겠어요?','🏫 Which campus will you serve?'),'',cs.map(m=>({ic:'🏫',name:mapName(m),v:m})),dL('뒤로','Back'));if(!camp)return choosePath(who)}
  return {t:road,r,camp}}
// 📜 나사렛 파송장 / Alumni Commissioning Certificate
function certCard(){const pa=P.path||{};return `<div class="invite cert"><span class="seal">📜</span><h3>${esc(dL('나사렛 파송장','Alumni Commissioning Certificate'))}</h3>
  <p class="to">${esc(dL('이름','Name'))} · <b>${esc(name)}</b><br>${esc(dL('사명','Calling'))} · <b>${esc(rankLabel())}</b></p>
  <div class="call">${esc(dL(`위 사람은 CCC에서 전도와 양육, 훈련의 과정을 마치고 한 사람을 찾아가 복음을 전하고 제자로 세우는 순장의 삶을 살아왔기에, 이제 ${pathTitle()}의 자리로 평생순장으로 파송합니다.`,`Having completed evangelism, follow-up and training in CCC, and having lived as an MD who seeks out one person, shares the gospel and builds disciples, the above is now commissioned as a lifelong MD to serve as a ${pathTitle().toLowerCase()}.`))}</div>
  <blockquote>${esc(dL('그러므로 너희는 가서 모든 민족을 제자로 삼아 아버지와 아들과 성령의 이름으로 세례를 베풀고 내가 너희에게 분부한 모든 것을 가르쳐 지키게 하라 볼지어다 내가 세상 끝날까지 너희와 항상 함께 있으리라','Therefore go and make disciples of all nations, baptising them in the name of the Father and of the Son and of the Holy Spirit, and teaching them to obey everything I have commanded you. And surely I am with you always, to the very end of the age.'))}<cite>— ${esc(dL('마 28:19-20','Matthew 28:19–20'))}</cite></blockquote>
  <p class="from">${esc(pa.at||todayKey())} · ${esc(dL('CCC 대표간사','CCC Director'))}</p></div>`}
async function sendoff(who){
  await step({who,title:dL('🕊 평생순장 파송식','🕊 Lifelong MD commissioning'),npc:npcLine(who,dL('리더십 순장으로 순장들을 세워 온 시간, 정말 고마워요. 이제 학생 때만이 아니라 평생 순장으로 살도록 당신을 파송하려고 해요.','Thank you for raising up MDs as a leadership MD. Now we want to send you out to live as an MD not just as a student, but for life.')),body:ROM12(),btn:t('next'),noStop:1});
  const pth=await choosePath(who);if(!pth)return;
  const r=await step({who,title:dL('🙏 헌신','🙏 Commitment'),body:`<div class="card vCard"><p>${esc(dL(`나는 ${jobName(pth.r)}의 자리에서, 평생 한 사람을 찾아가 복음을 전하고 세우는 순장으로 살겠습니다.`,`As a ${jobName(pth.r).toLowerCase()}, I will live all my life as an MD who seeks out one person, shares the gospel and builds them up.`))}</p></div>`,keep:1,noStop:1,opts:[{t:dL('아멘, 가겠습니다','Amen, I will go'),v:1,ok:1},{t:dL('조금 더 생각할게요','Let me think a little more'),v:0,ok:1}]});
  if(!r||!r.v)return;
  P.path=Object.assign({ch:0,at:todayKey()},pth);P.stars+=300;save();fx.push({pillar:1,x:P.x+15,y:P.y+P.h,life:80});msg=dL('🕊 평생순장으로 파송되었어요!','🕊 Commissioned as a lifelong MD!');msgT=260;
  await step({who,title:`🕊 ${dL('평생순장','Lifelong MD')} · ${pathTitle()}`,npc:npcLine(who,dL('가는 곳마다 하나님 나라가 임하길 축복해요. 집에 사역 책상을 놓아 두었어요.','May God’s kingdom come wherever you go. I’ve put a ministry desk in your home.')),body:`<p class="ref">✨ ${esc(dL(JOBS[pth.r].ab[0],JOBS[pth.r].ab[1]))}</p><p class="ref">🏠 ${esc(dL('집의 💼 사역 책상에서 일터·사역 이야기가 10분마다 찾아와요.','Ministry stories arrive at the 💼 desk in your home every 10 minutes.'))}</p><p class="ref">★300</p>`,btn:t('next'),noStop:1});
  await milestoneStep('send',{who,title:dL('📜 파송장을 받았어요','📜 Your commissioning certificate'),body:certCard()+`<p class="ref">${esc(dL('대표간사에게 가면 언제든 다시 볼 수 있어요.','You can view it again anytime with the director.'))}</p>`,btn:t('thanks'),noStop:1})}
async function lifeMenu(who){
  for(;;){const opts=[];
    if(!P.path)opts.push(P.lv>=LIFE_LV?{t:dL('🕊 평생순장 파송식','🕊 Lifelong MD commissioning'),v:'s',ok:1}:{t:dL(`🕊 평생순장 파송식 (Lv.${LIFE_LV})`,`🕊 Lifelong MD commissioning (Lv.${LIFE_LV})`),fb:dL(`Lv.${LIFE_LV}가 되면 평생순장으로 파송받을 수 있어요. 지금은 영적 4세대를 세워 가요.`,`At Lv.${LIFE_LV} you can be commissioned as a lifelong MD. For now, keep building four generations.`)});
    else opts.push({t:dL('📜 파송장 보기','📜 View my certificate'),v:'cert',ok:1},{t:dL(`🧭 나의 길 바꾸기 (★${PATH_CHANGE}, 한 번)`,`🧭 Change my road (★${PATH_CHANGE}, once)`),v:'c',ok:1});
    opts.push({t:dL('🌳 영적 4세대','🌳 Four generations'),v:'g',ok:1},{t:t('close'),v:'x',ok:1});
    const r=await step({who,npc:npcLine(who,P.path?dL(`${pathTitle()}의 자리는 어때요?`,`How is life as a ${pathTitle().toLowerCase()}?`):dL('리더십 순장님, 반가워요!','Good to see you, leadership MD!')),body:P.path?`<p class="ref">🕊 ${esc(rankLabel())}</p>`:'',keep:1,noStop:1,opts});
    if(!r||r.v==='x')return;if(r.v==='g')return fourGenerationsFlow(who);if(r.v==='s'){await sendoff(who);continue}if(r.v==='cert'){await step({who,title:dL('📜 파송장','📜 Certificate'),body:certCard(),btn:t('ok'),noStop:1});continue}
    if(r.v==='c'){if(P.path.ch){await step({who,npc:npcLine(who,dL('길은 이미 한 번 바꿨어요. 지금 자리에서 끝까지 걸어가요.','You’ve already changed roads once. Walk this one to the end.')),btn:t('ok'),noStop:1});continue}
      if(P.stars<PATH_CHANGE){await step({who,npc:npcLine(who,dL(`길을 바꾸려면 ★${PATH_CHANGE}가 필요해요.`,`Changing roads needs ★${PATH_CHANGE}.`)),btn:t('ok'),noStop:1});continue}
      const pth=await choosePath(who);if(pth){P.stars-=PATH_CHANGE;P.path=Object.assign(pth,{ch:1,at:todayKey()});save();await step({who,npc:npcLine(who,dL(`이제 ${pathTitle()}의 자리로 보내요. 축복해요!`,`Now I send you as a ${pathTitle().toLowerCase()}. Bless you!`)),btn:t('thanks'),noStop:1})}}}}
// ---------- 💼 사역 책상 (집) ----------
const MIN_SC={
 campus:[[['새 학기 첫 주, 캠퍼스에 새내기가 가득해요. 무엇부터 할까요?','First week of term — the campus is full of freshers. Where do you start?'],[['순장들과 기도로 시작하고, 함께 새내기를 찾아가요','Start in prayer with your MDs and go to the freshers together'],['전도지를 혼자 최대한 많이 돌려요','Hand out as many tracts as possible on your own'],['바쁘니까 다음 주부터 해요','It’s busy — start next week']],['간사는 혼자 일하지 않아요. 순장을 세워 함께 가요. (딤후 2:2)','Staff don’t work alone. Raise MDs and go together. (2 Tim 2:2)']],
  [['LTC를 인도하는데 한 학생이 “전도는 저랑 안 맞아요”라고 해요.','While leading LTC, a student says, “Evangelism isn’t for me.”'],[['다음 전도 때 같이 가서 옆에서 보여 주겠다고 해요','Invite them along next time and show them alongside you'],['그래도 해야 한다고 설득해요','Insist they still have to do it'],['그럼 빠져도 된다고 해요','Tell them they can skip it']],['전도로 전도를 가르쳐요. 함께 가면 두려움이 줄어요.','We teach evangelism by evangelising. Going together shrinks fear.']]],
 missionary:[[['선교지에 온 지 석 달, 말이 잘 안 통해 답답해요.','Three months on the field, and the language barrier is wearing you down.'],[['서툴러도 현지 말로 먼저 인사하고, 학생들에게 배우며 친구가 돼요','Greet people in the local language even badly, learn from students and become friends'],['통역이 있는 행사만 해요','Only run events with an interpreter'],['고향 사람끼리만 모여요','Only spend time with people from home']],['여러 사람에게 내가 여러 모습이 된 것은 아무쪼록 몇 사람들을 구원하고자 함이니 (고전 9:22)','I have become all things to all people so that by all possible means I might save some. (1 Cor 9:22)']],
  [['현지 학생 순장이 “이제 제가 인도해 볼게요”라고 해요.','A local student MD says, “Let me lead this time.”'],[['맡기고 옆에서 기도하며 돕고, 끝나고 함께 돌아봐요','Hand it over, pray and support from the side, then debrief together'],['아직 이르다며 내가 계속 인도해요','Say it’s too early and keep leading yourself'],['맡기고 신경 쓰지 않아요','Hand it over and stop paying attention']],['선교사의 목표는 현지 리더가 세워져, 내가 떠나도 사역이 이어지는 것이에요.','A missionary’s goal is local leaders who carry on after you leave.']]],
 admin:[[['수련회 예산이 빠듯해요.','The retreat budget is tight.'],[['꼭 필요한 것부터 정리하고, 간사들과 기도하며 나눠요','Sort out the essentials and share it with staff in prayer'],['아무에게도 말하지 않고 혼자 메워요','Quietly cover it yourself and tell no one'],['수련회를 취소해요','Cancel the retreat']],['보이지 않는 뿌리도 함께 기도하며 일해요.','Even the unseen roots work together in prayer.']],
  [['지친 캠퍼스 간사에게서 연락이 왔어요.','An exhausted campus staff member calls you.'],[['먼저 안부를 묻고, 쉼과 돌봄을 연결해 줘요','Ask how they are first, and connect them to rest and care'],['업무 보고서부터 요청해요','Ask for their report first'],['나중에 답해요','Reply later']],['간사를 돌보는 것도 사역이에요. 서로 짐을 지라. (갈 6:2)','Caring for staff is ministry too. Carry each other’s burdens. (Gal 6:2)']]],
 office:[[['마감 전날, 팀원이 큰 실수를 했어요.','The day before a deadline, a teammate makes a big mistake.'],[['같이 원인을 찾고 고쳐요. 탓하지 않아요','Find the cause and fix it together, without blame'],['누가 했는지 단체방에 올려요','Post who did it in the group chat'],['혼자 몰래 고치고 생색내요','Fix it quietly and take the credit']],['일터의 태도가 가장 큰 간증이에요.','Your attitude at work is your loudest testimony.']],
  [['점심시간에 동료가 “인생에 의미가 있을까?”라고 물어요.','At lunch a colleague asks, “Does life have any meaning?”'],[['내 이야기를 나누고, 4영리를 같이 읽어 보자고 해요','Share your story and offer to read the Four Spiritual Laws together'],['일이나 하자고 해요','Say “let’s just get back to work”'],['검색해 보라고 해요','Tell them to look it up online']],['질문은 복음으로 가는 다리예요.','A question is a bridge to the gospel.']]],
 biz:[[['거래처가 세금을 줄이는 편법을 제안해요.','A partner suggests a shady way to cut taxes.'],[['정직하게 하겠다고 정중히 거절해요','Politely decline — you’ll do it honestly'],['이번 한 번만 해요','Just this once'],['모른 척 넘어가요','Pretend you didn’t hear']],['속이는 저울은 여호와께서 미워하시나 공평한 추는 그가 기뻐하시느니라 (잠 11:1)','The LORD detests dishonest scales, but accurate weights find favour with him. (Prov 11:1)']],
  [['오늘은 직원의 생일이에요.','It’s an employee’s birthday today.'],[['축하하고, 그의 수고를 구체적으로 칭찬해요','Celebrate and praise their work specifically'],['바빠서 넘어가요','Skip it — too busy'],['보너스만 보내요','Just send a bonus']],['사람을 귀하게 여기는 리더가 복음을 보여 줘요.','A leader who values people shows the gospel.']]],
 civic:[[['민원인이 화가 나서 크게 소리쳐요.','A member of the public is shouting angrily at your desk.'],[['끝까지 들어 주고, 할 수 있는 일을 정직하게 안내해요','Listen to the end and honestly explain what can be done'],['규정만 말하고 돌려보내요','Just quote the rules and send them away'],['같이 언성을 높여요','Raise your voice back']],['오직 정의를 물 같이, 공의를 마르지 않는 강 같이 흐르게 할지어다 (암 5:24)','Let justice roll on like a river, righteousness like a never-failing stream! (Amos 5:24)']],
  [['회의에서 생각이 다른 두 그룹이 크게 부딪혀요.','In a meeting, two groups with different views clash badly.'],[['양쪽 이야기를 듣고, 함께 지킬 수 있는 가치를 찾아요','Hear both sides and look for values everyone can keep'],['내 쪽 의견만 밀어붙여요','Push only your own side’s view'],['회의를 피해 버려요','Avoid the meeting altogether']],['화평하게 하는 자는 복이 있나니 그들이 하나님의 아들이라 일컬음을 받을 것임이요 (마 5:9)','Blessed are the peacemakers, for they will be called children of God. (Matt 5:9)']]],
 care:[[['수업 시간에 한 학생이 계속 엎드려 있어요.','A student keeps putting their head down in class.'],[['수업 뒤 조용히 불러 요즘 어떤지 물어요','Quietly ask after class how they’re doing'],['모두 앞에서 혼내요','Scold them in front of everyone'],['모른 척해요','Ignore it']],['한 사람을 향한 관심이 복음의 문을 열어요.','Care for one person opens the door for the gospel.']],
  [['밤샘 근무 뒤, 환자 보호자가 불안해해요.','After a night shift, a patient’s family member is anxious.'],[['차분히 설명하고, 원하면 함께 기도하겠다고 말해요','Explain calmly and offer to pray with them if they wish'],['바쁘다며 짧게 끝내요','Cut it short — you’re busy'],['괜찮다고만 말해요','Just say it’ll be fine']],['몸을 돌보는 손이 마음도 돌볼 수 있어요.','Hands that care for bodies can care for hearts too.']]],
 arts:[[['중요한 경기에서 졌는데 팀원이 크게 실망했어요.','You lost a big match and a teammate is crushed.'],[['같이 아쉬워하고, 결과보다 함께 뛴 시간에 감사하자고 말해요','Share the disappointment, and say let’s be thankful for the time we played together'],['실수한 사람을 탓해요','Blame whoever made the mistake'],['혼자 먼저 가 버려요','Leave on your own']],['이기든 지든, 경기장에서의 태도가 복음을 보여 줘요.','Win or lose, how you carry yourself on the field shows the gospel.']],
  [['공연이 끝나고 관객이 “어떻게 그렇게 기쁘게 연주해요?”라고 물어요.','After a performance someone asks, “How do you play with such joy?”'],[['받은 재능과 사랑을 이야기하며 예수님을 나눠요','Talk about the gift and love you received, and share about Jesus'],['연습량만 자랑해요','Only boast about how much you practise'],['웃고 그냥 지나가요','Just smile and move on']],['무슨 일을 하든지 마음을 다하여 주께 하듯 하라 (골 3:23)','Whatever you do, work at it with all your heart, as working for the Lord. (Col 3:23)']]],
 pastor:[[['교회에 대학생 새가족이 왔어요.','A university student visits your church for the first time.'],[['캠퍼스 CCC 순장과 연결해 순모임을 하게 해요','Connect them with a CCC MD on campus for follow-up'],['바로 봉사 팀에 넣어요','Put them straight onto a serving team'],['예배만 드리고 가게 해요','Let them just attend and leave']],['교회와 캠퍼스가 함께 제자를 세워요.','Church and campus raise disciples together.']],
  [['설교 준비로 많이 지쳤어요.','You’re exhausted from sermon prep.'],[['먼저 말씀 앞에서 나 자신이 은혜를 받아요','First receive grace yourself before the Word'],['지난 설교를 다시 써요','Reuse an old sermon'],['밤새 자료만 모아요','Pull an all-nighter gathering material']],['먼저 먹어야 먹일 수 있어요.','You must be fed before you can feed others.']]]};
function deskDraw(x){const a=x-camX,b=GROUND-4;sceneBox(a-50,b-48,100,10,'#b98352','#8f5f35',4);g.fillStyle='#8f5f35';g.fillRect(a-44,b-38,7,38);g.fillRect(a+37,b-38,7,38);
  sceneBox(a-34,b-60,30,12,'#fffaf0','#e0d6c4',2);sceneBox(a-30,b-63,30,4,'#f3ead8','#e0d6c4',1);g.strokeStyle='#8f5f35';g.lineWidth=2;g.beginPath();g.moveTo(a+26,b-48);g.lineTo(a+26,b-74);g.lineTo(a+16,b-82);g.stroke();cozyEllipse(g,a+16,b-82,9,5,'#f6d58a');
  g.save();g.font='13px Jua, sans-serif';g.textAlign='center';g.fillStyle='#5b3e2a';g.fillText(dL('💼 사역 책상','💼 Ministry desk'),a,b-92);g.restore()}
async function ministryDesk(){if(!P.path)return;const who=pathTitle(),r=P.path.r,ready=(P.careClock||0)-(P.minAt||0)>=MIN_GAP,left=Math.ceil((MIN_GAP-((P.careClock||0)-(P.minAt||0)))/3600);
  const staff=P.path.t==='staff',d=gDay();
  for(;;){const opts=[ready?{t:dL('💼 오늘의 사역 이야기','💼 Today’s ministry story'),v:'m',ok:1}:{t:dL(`💼 다음 이야기까지 약 ${left}분`,`💼 Next story in about ${left} min`),fb:dL('플레이 10분마다 새 이야기가 와요.','A new story comes every 10 minutes of play.')}];
    opts.push(staff?(d.letter?{t:dL('📨 오늘 후원자 편지를 보냈어요','📨 Today’s supporter letter is sent'),fb:dL('편지는 하루에 한 번 보내요.','Letters go out once a day.')}:{t:dL('📨 후원자에게 편지 쓰기','📨 Write to supporters'),v:'l',ok:1}):(d.support?{t:dL('🤝 오늘 간사를 후원했어요','🤝 You supported staff today'),fb:dL('후원은 하루에 한 번 할 수 있어요.','You can give once a day.')}:{t:dL('🤝 캠퍼스 간사 후원하기 (★50)','🤝 Support campus staff (★50)'),v:'s',ok:1}));
    opts.push({t:t('close'),v:'x',ok:1});
    const c=await step({who:`${JOBS[r].ic} ${who}`,title:dL('💼 사역 책상','💼 Ministry desk'),body:`<p class="ref">${esc(dL(JOBS[r].ab[0],JOBS[r].ab[1]))}</p>`,keep:1,noStop:1,opts});
    if(!c||c.v==='x')return;
    if(c.v==='m'){const pool=MIN_SC[r],S=pool[Math.random()*pool.length|0],ord=[0,1,2].sort(()=>Math.random()-.5);
      const a=await step({who:`${JOBS[r].ic} ${who}`,title:dL('💼 오늘의 사역','💼 Today’s ministry'),npc:npcLine(who,dL(S[0][0],S[0][1])),keep:1,noStop:1,opts:ord.map(i=>({t:dL(S[1][i][0],S[1][i][1]),v:i,ok:1}))});
      if(!a)return;const best=a.v===0,e=best?60:25,st=best?30:0;gain(e);P.stars+=st;P.minAt=P.careClock||0;save();
      await step({who:`${JOBS[r].ic} ${who}`,title:best?dL('✨ 좋은 선택이에요','✨ Good choice'):dL('🌱 다음엔 이렇게 해 봐요','🌱 Next time, try this'),body:`${best?'':`<p class="ref">${esc(dL('더 좋은 길: ','A better way: '))}${esc(dL(S[1][0][0],S[1][0][1]))}</p>`}<div class="card vCard"><p>${esc(dL(S[2][0],S[2][1]))}</p></div><p class="ref">EXP +${e}${st?` · ★${st}`:''}</p>`,btn:t('ok'),noStop:1});return}
    if(c.v==='l'){const L=await step({who:`${JOBS[r].ic} ${who}`,title:dL('📨 후원자 편지','📨 Supporter letter'),npc:npcLine(who,dL('이번 편지에는 무엇을 나눌까요?','What will you share in this letter?')),keep:1,noStop:1,opts:[{t:dL('🌱 순원이 예수님을 영접한 이야기','🌱 A student who received Christ'),v:0,ok:1},{t:dL('🙏 이번 학기 기도제목','🙏 Prayer requests for this term'),v:1,ok:1},{t:dL('📸 수련회 사진과 감사','📸 Retreat photos and thanks'),v:2,ok:1}]});
      if(!L)return;const st=40+(Math.random()*41|0);P.stars+=st;d.letter=1;gain(30);save();
      const from=[dL('김 집사님','Mrs Kim'),dL('나사렛 사업가 박 대표님','Mr Park, an alumni businessman'),dL('청년부 친구들','The church youth group')][Math.random()*3|0];
      await step({who:from,title:dL('💌 답장이 왔어요','💌 A reply arrived'),npc:npcLine(from,[dL('그 학생 이야기에 눈물이 났어요. 계속 기도할게요!','That student’s story brought me to tears. I’ll keep praying!'),dL('기도제목 냉장고에 붙여 놨어요. 매일 기도해요.','I put your prayer list on my fridge. I pray every day.'),dL('사진 속 웃음이 너무 좋아요. 함께해서 기뻐요!','I love the smiles in the photos. So glad to be part of this!')][L.v]),body:`${verseCard(dL('빌 1:3-5','Philippians 1:3–5'),dL('내가 너희를 생각할 때마다 나의 하나님께 감사하며 … 너희가 첫날부터 이제까지 복음을 위한 일에 참여하고 있기 때문이라','I thank my God every time I remember you … because of your partnership in the gospel from the first day until now.'))}<p class="ref">★${st} · EXP +30</p>`,btn:t('thanks'),noStop:1});continue}
    if(c.v==='s'){if(P.stars<50){await step({who,npc:npcLine(who,dL('별이 조금 모자라요.','Not quite enough stars.')),btn:t('ok'),noStop:1});continue}
      P.stars-=50;d.support=1;gain(40);save();const sf=dL('캠퍼스 간사','Campus staff');
      await step({who:sf,title:dL('💌 감사 편지','💌 A thank-you letter'),npc:npcLine(sf,dL('보내 주신 후원으로 이번 주 새내기 수련회에 두 명을 더 데려갈 수 있었어요. 일터에서 함께 복음의 길을 걸어 주셔서 고마워요!','Your gift let us bring two more freshers to this week’s retreat. Thank you for walking the gospel road with us from your workplace!')),body:`${verseCard(dL('빌 4:17','Philippians 4:17'),dL('내가 선물을 구함이 아니요 오직 너희에게 유익하도록 풍성한 열매를 구함이라','Not that I desire your gifts; what I desire is that more be credited to your account.'))}<p class="ref">EXP +40</p>`,btn:t('thanks'),noStop:1});continue}}}

// ---------- 🏙 나사렛 마을: 일터 건물 ----------
const MIN_SC_GAP=()=>MIN_GAP;
function workFront(x,k){const w=WORKS.find(v=>v.k===k);if(!w)return;if(x-camX<-260||x-camX>W+260)return;g.save();g.translate(x,GROUND-3);sceneHouse(0,0,w.h,w.h==='city'?.95:1.02);
  const mine=P.path&&w.jobs.includes(P.path.r);g.font='22px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(w.ic,0,-150);
  tag(dL(w.ko,w.en)+(mine?dL(' · 나의 일터',' · My workplace'):''),0,-120,'#fff',mine?'rgba(77,124,84,.9)':'rgba(122,82,53,.82)');g.restore()}
async function workPlace(k){const w=WORKS.find(v=>v.k===k),mine=P.path&&w.jobs.includes(P.path.r);
  if(mine)return ministryDesk();
  const names=w.jobs.map(j=>jobName(j)).join(', ');
  await step({title:`${w.ic} ${dL(w.ko,w.en)}`,body:`<p>${esc(dL(`${names}의 일터예요. 이 길을 걷는 평생순장은 여기서 사역 이야기를 만나요.`,`This is the workplace of the ${names.toLowerCase()} road. Lifelong MDs on that road meet their ministry stories here.`))}</p><p class="ref">${esc(dL('옆에 있는 동료에게 말을 걸어 보세요. 일터에서도 복음을 전할 수 있어요.','Talk to the colleague nearby — you can share the gospel at work too.'))}</p>`,btn:t('ok'),noStop:1})}
// ================= 🎵 배경음악: 오르골 (Web Audio, 파일 없음) =================
// 찬송가 선율은 저작권이 끝난 곡만: 예수 사랑하심은(Bradbury 1862), 나 같은 죄인 살리신(New Britain),
// 기뻐하며 경배하세(베토벤 1824 선율), 고요한 밤 거룩한 밤(Gruber 1818, 12월). 나머지는 이 게임용 자작곡.
const SONGS={
 jesus:{ko:'예수 사랑하심은',en:'Jesus Loves Me',bpm:96,m:4,
  mel:'G4:1 E4:1 E4:1 D4:1 E4:1 G4:1 G4:2 A4:1 A4:1 C5:1 A4:1 A4:1 G4:1 G4:2 G4:1 E4:1 E4:1 D4:1 E4:1 G4:1 G4:2 A4:1 A4:1 G4:1 C4:1 E4:1 D4:1 C4:2 G4:2 E4:1 G4:1 A4:2 C5:2 G4:2 E4:1 C4:1 E4:2 D4:2 G4:2 E4:1 G4:1 A4:2 C5:2 A4:1 G4:1 C4:1 E4:1 D4:2 C4:2',
  ch:'C:4 C:4 F:4 C:4 C:4 C:4 F:2 C:2 G:2 C:2 C:4 F:4 C:4 G:4 C:4 F:4 F:2 C:2 G:2 C:2'},
 grace:{ko:'나 같은 죄인 살리신',en:'Amazing Grace',bpm:72,m:3,
  mel:'D4:1 G4:2 B4:0.5 G4:0.5 B4:2 A4:1 G4:2 E4:1 D4:2 D4:1 G4:2 B4:0.5 G4:0.5 B4:2 A4:1 D5:3 D5:2 B4:1 D5:2 B4:0.5 G4:0.5 B4:2 A4:1 G4:2 E4:1 D4:2 D4:1 G4:2 B4:0.5 G4:0.5 B4:2 A4:1 G4:3 R:2',
  ch:'R:1 G:3 G:3 C:3 G:3 G:3 D:3 D:3 D7:3 G:3 G:3 C:3 G:3 G:3 D:3 G:3 G:2'},
 joy:{ko:'기뻐하며 경배하세',en:'Joyful, Joyful, We Adore Thee',bpm:104,m:4,
  mel:'E4:1 E4:1 F4:1 G4:1 G4:1 F4:1 E4:1 D4:1 C4:1 C4:1 D4:1 E4:1 E4:1.5 D4:0.5 D4:2 E4:1 E4:1 F4:1 G4:1 G4:1 F4:1 E4:1 D4:1 C4:1 C4:1 D4:1 E4:1 D4:1.5 C4:0.5 C4:2 D4:1 D4:1 E4:1 C4:1 D4:1 E4:0.5 F4:0.5 E4:1 C4:1 D4:1 E4:0.5 F4:0.5 E4:1 D4:1 C4:1 D4:1 G3:2 E4:1 E4:1 F4:1 G4:1 G4:1 F4:1 E4:1 D4:1 C4:1 C4:1 D4:1 E4:1 D4:1.5 C4:0.5 C4:2',
  ch:'C:4 G:4 C:4 G:4 C:4 G:4 C:2 G:2 C:4 G:2 C:2 G:2 C:2 G:2 C:2 Am:2 G:2 C:4 G:4 C:2 G:2 C:4'},
 joyworld:{ko:'기쁘다 구주 오셨네',en:'Joy to the World',bpm:84,m:4,
  mel:'C5:1 B4:0.75 A4:0.25 G4:1.5 F4:0.5 E4:1 D4:1 C4:2 G4:0.5 A4:1.5 A4:0.5 B4:1.5 B4:0.5 C5:3.5 C5:0.5 C5:0.5 B4:0.5 A4:0.5 G4:0.5 G4:0.75 F4:0.25 E4:1.5 C5:0.5 C5:0.5 B4:0.5 A4:0.5 G4:0.5 G4:0.75 F4:0.25 E4:1.5 E4:0.5 E4:0.5 E4:0.5 E4:0.5 E4:0.25 F4:0.25 G4:1.5 F4:0.25 E4:0.25 D4:0.5 D4:0.5 D4:0.5 D4:0.25 E4:0.25 F4:1.5 E4:0.25 D4:0.25 C4:0.5 C5:1 A4:0.5 G4:0.75 F4:0.25 E4:0.5 F4:0.5 E4:1 D4:1 C4:2',
  ch:'C:4 G:2 C:2 F:2 G:2 C:4 C:5 C:5 C:4 G:4 C:1 F:1.5 C:1.5 F:0.5 C:1 G:1 C:2'},
 silent:{ko:'고요한 밤 거룩한 밤',en:'Silent Night',bpm:66,m:6,
  mel:'G4:1.5 A4:0.5 G4:1 E4:3 G4:1.5 A4:0.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3 A4:2 A4:1 C5:1.5 B4:0.5 A4:1 G4:1.5 A4:0.5 G4:1 E4:3 A4:2 A4:1 C5:1.5 B4:0.5 A4:1 G4:1.5 A4:0.5 G4:1 E4:3 D5:2 D5:1 F5:1.5 D5:0.5 B4:1 C5:3 E5:3 C5:1.5 G4:0.5 E4:1 G4:1.5 F4:0.5 D4:1 C4:6',
  ch:'C:6 C:6 G:6 C:6 F:6 C:6 F:6 C:6 G:6 C:6 C:3 G:3 C:6'},
 friend:{ko:'죄짐 맡은 우리 구주',en:'What a Friend We Have in Jesus',bpm:80,m:4,
  mel:'C5:1.5 C5:0.5 D5:1 C5:1 A4:1.5 F4:0.5 F4:1 D4:1 C5:1.5 F5:0.5 A5:1 F5:1 C5:1 A4:1 G4:2 C5:1.5 C5:0.5 D5:1 C5:1 A4:1.5 F4:0.5 F4:1 D4:1 C5:1.5 F5:0.5 A5:1 G5:1 F5:1 E5:1 F5:2 G4:1.5 F#4:0.5 G4:1 A4:1 Bb4:1.5 G4:0.5 A4:1 C5:1 D5:1.5 D5:0.5 C5:1 A4:1 Bb4:1 A4:1 G4:2 C5:1.5 C5:0.5 D5:1 C5:1 A4:1.5 F4:0.5 F4:1 D4:1 C5:1.5 F5:0.5 A5:1 G5:1 F5:1 E5:1 F5:2',
  ch:'F:4 Bb:4 F:4 C:4 F:4 Bb:4 F:4 C:2 F:2 C7:4 F:4 Bb:2 F:2 C:4 F:4 Bb:4 F:4 C:2 F:2'},
 nkosi:{ko:'주여 아프리카를 축복하소서',en:'Nkosi Sikelel’ iAfrika',bpm:76,m:4,
  mel:'Bb4:0.5 A4:0.5 Bb4:0.5 C5:0.5 D5:1 D5:1 C5:1 C5:1 Bb4:2 D5:0.5 D5:0.5 C5:0.5 D5:0.5 Eb5:1 Eb5:1 D5:0.5 D5:0.5 D5:1 C5:2 Bb4:0.5 A4:0.5 Bb4:0.5 C5:0.5 D5:1 D5:1 C5:1 Eb5:1 D5:2 C5:2 Bb4:2 A4:0.5 Bb4:0.5 C5:1 Bb4:2 C5:2 Bb4:1.5 Bb4:0.5 A4:0.5 Bb4:0.5 C5:1 Bb4:2 Bb4:1 A4:0.5 G4:0.5 F4:6 Bb4:1 A4:0.5 G4:0.5 F4:6 Bb4:1 C5:0.5 D5:0.5 G4:2 Eb5:0.5 D5:0.5 C5:1 Bb4:2 A4:0.5 Bb4:0.5 C5:1 Bb4:2',
  ch:'Bb:4 F7:2 Bb:2 Bb:2 F7:2 Bb:2 F7:2 Bb:4 F7:2 Bb:2 Cm:2 Bb:2 F7:2 Bb:2 Cm:2 Bb:2 F7:2 Bb:2 Bb:8 Bb:8 Bb:2 Eb:2 Cm:2 Bb:2 F7:2 Bb:2'},
 home:{ko:'우리 집 오르골',en:'Home music box',bpm:76,m:3,
  mel:'C5:2 A4:1 F4:2 A4:1 G4:1 A4:1 Bb4:1 A4:3 D5:2 C5:1 Bb4:2 A4:1 G4:1 A4:1 G4:1 F4:2 C4:1 F4:1 A4:1 C5:1 F5:2 E5:1 D5:1 C5:1 Bb4:1 A4:2 G4:1 C5:2 A4:1 Bb4:1 D5:1 C5:1 A4:1 G4:1 E4:1 F4:3',
  ch:'F:3 F:3 C7:3 F:3 Bb:3 F:3 C:3 F:3 F:3 Dm:3 Bb:3 C:3 F:3 Bb:3 C7:3 F:3'},
 village:{ko:'순장마을 오르골',en:'Village music box',bpm:88,m:3,
  mel:'C5:1 E5:1 G5:1 F5:2 E5:1 D5:2 C5:1 E5:3 A4:1 C5:1 F5:1 E5:2 D5:1 C5:2 B4:1 C5:3 E5:1 G5:1 C6:1 B5:2 A5:1 G5:2 E5:1 F5:3 D5:1 F5:1 A5:1 G5:2 B4:1 C5:3 R:3',
  ch:'C:3 F:3 G:3 C:3 F:3 C:3 G:3 C:3 C:3 G:3 C:3 F:3 Dm:3 G:3 C:3 C:3'},
 field:{ko:'사냥터 오르골',en:'Field music box',bpm:120,m:4,
  mel:'G4:0.5 B4:0.5 D5:1 B4:0.5 D5:0.5 G5:1 F#5:0.5 E5:0.5 D5:1 B4:1 R:1 C5:0.5 E5:0.5 G5:1 E5:0.5 C5:0.5 A4:1 B4:0.5 C5:0.5 D5:2 R:1 G4:0.5 B4:0.5 D5:1 G5:0.5 F#5:0.5 E5:1 D5:0.5 C5:0.5 B4:1 A4:1 R:1 C5:0.5 B4:0.5 A4:1 D5:1 F#4:1 G4:2 R:2',
  ch:'G:4 G:4 C:4 D:4 G:4 Em:4 C:2 D:2 G:4'},
 campus:{ko:'캠퍼스 오르골',en:'Campus music box',bpm:100,m:4,
  mel:'D5:1 A4:1 B4:0.5 C#5:0.5 D5:1 F#5:1 E5:1 D5:1 C#5:1 B4:1 G4:1 B4:1 D5:1 C#5:2 A4:2 D5:0.5 E5:0.5 F#5:1 G5:1 A5:1 B5:1 G5:1 E5:1 G5:1 F#5:1 E5:1 D5:1 C#5:1 D5:3 R:1',
  ch:'D:4 Bm:4 G:4 A:4 D:4 G:4 Em:2 A:2 D:4'},
 saints:{ko:'성도들이 행진할 때',en:'When the Saints Go Marching In',bpm:112,m:4,
  mel:'R:1 C4:1 E4:1 F4:1 G4:4 R:1 C4:1 E4:1 F4:1 G4:4 R:1 C4:1 E4:1 F4:1 G4:2 E4:2 C4:2 E4:2 D4:4 R:1 E4:1 E4:1 D4:1 C4:2 C4:1 E4:1 G4:2 G4:1 F4:1 F4:4 R:1 E4:1 F4:1 G4:1 E4:2 C4:2 D4:4 C4:4',
  ch:'C:4 C:4 C:4 C:4 C:4 C:4 C:4 G:4 C:4 C7:4 C:4 F:4 C:4 C:4 G7:4 C:4'},
 michael:{ko:'마이클 노를 저어라 (할렐루야)',en:'Michael, Row the Boat Ashore',bpm:100,m:4,
  mel:'C4:1 E4:1 G4:2 E4:1 G4:1 A4:2 G4:4 E4:1 G4:1 A4:2 G4:4 E4:1 G4:1 G4:2 E4:1 F4:1 E4:2 D4:4 C4:1 D4:1 E4:2 D4:2 C4:2',
  ch:'C:4 C:4 C:4 F:4 C:4 C:4 Dm:4 G:4 C:4 G:2 C:2'},
 doxology:{ko:'만복의 근원 하나님',en:'Praise God, from Whom All Blessings Flow',bpm:100,m:4,
  mel:'G4:2 G4:1 F#4:1 E4:1 D4:1 G4:1 A4:1 B4:4 B4:2 B4:1 B4:1 A4:1 G4:1 C5:1 B4:1 A4:4 G4:2 A4:1 B4:1 A4:1 G4:1 E4:1 F#4:1 G4:4 D5:2 B4:1 G4:1 A4:1 C5:1 B4:1 A4:1 G4:4',
  ch:'G:4 C:2 D:2 G:4 G:4 D:2 C:2 D:4 G:4 D:2 Em:1 D:1 G:4 G:4 D:2 G:1 D:1 G:4'},
 herz:{ko:'마음과 입과 행동과 삶으로 (바흐 칸타타 147)',en:'Herz und Mund und Tat und Leben (Bach, BWV 147)',bpm:84,m:6,
  mel:'C5:0.5 C4:0.5 E4:0.5 G4:0.5 C5:0.25 D5:0.25 E5:0.25 C5:0.25 D5:0.5 G4:0.5 G5:0.25 F5:0.25 G5:0.25 A5:0.25 G5:0.25 A5:0.25 G5:0.25 F5:0.25 E5:0.5 C5:0.5 G4:0.5 E4:0.5 C4:1 R:0.5 A4:0.25 B4:0.25 C5:0.25 D5:0.25 C5:0.25 D5:0.25 E5:0.25 D5:0.25 E5:0.25 C5:0.25 R:0.5 C5:0.25 D5:0.25 E5:0.25 F5:0.25 E5:0.25 F5:0.25 G5:0.25 A5:0.25 F5:0.25 G5:0.25 A5:0.5 A5:0.25 G5:0.25 A5:0.5 A5:0.25 G5:0.25 A5:1 A5:0.25 G5:0.25 F5:0.25 E5:0.25 D5:0.25 E5:0.25 D5:0.25 E5:0.25 F5:0.25 G5:0.25 E5:0.25 F5:0.25 G5:0.5 G5:0.25 F5:0.25 G5:0.5 G5:0.25 F5:0.25 G5:1 G5:0.25 F5:0.25 E5:0.25 D5:0.25 C5:0.25 D5:0.25 C5:0.25 D5:0.25 E5:0.25 F5:0.25 D5:0.25 E5:0.25 F5:0.5 F5:0.25 E5:0.25 F5:0.5 F5:0.25 E5:0.25 F5:0.5 R:0.5 R:0.5 F5:0.25 E5:0.25 F5:0.5 F5:0.25 E5:0.25 F5:1 D5:1 B4:1 G4:1',
  ch:'C:6 C:3 G:3 C:3 F:3 G7:3 C:3 Am:3 Dm:3 G7:6'},
 world:{ko:'온 세상 주 손 안에',en:'He’s Got the Whole World in His Hands',bpm:100,m:4,
  mel:'C5:0.5 C5:0.5 C5:0.5 C5:0.5 A4:0.5 F4:1.5 A4:0.5 C5:1 C5:0.5 C5:0.5 C5:0.5 C5:0.5 C5:0.5 Bb4:0.5 Bb4:0.5 Bb4:0.5 Bb4:0.5 A4:0.5 G4:1.5 Bb4:0.5 D5:1 D5:0.5 D5:0.5 C5:0.5 C5:0.5 A4:0.5 C5:0.5 C5:0.5 C5:0.5 C5:0.5 A4:0.5 F4:1.5 A4:0.5 C5:1 C5:0.5 C5:0.5 A4:0.5 C5:0.5 A4:0.5 C5:1 C5:1 Bb4:0.5 G4:1.5 F4:2.5 C5:0.5 C5:0.5 A4:0.5',
  ch:'F:4 F:4 C7:4 C7:4 F:4 Dm:4 Gm:2 C7:2 F:4'},
 standup:{ko:'예수 위해 일어서라 (Stand Up for Jesus)',en:'Stand Up, Stand Up for Jesus',bpm:92,m:4,
  mel:'A4:1 A4:1 A4:1 A4:1 A4:2 A4:1 A4:1 C5:1 A4:1 G4:1 A4:1 Bb4:3 C4:1 Bb4:1 Bb4:1 Bb4:1 Bb4:1 Bb4:2 Bb4:1 Bb4:1 Bb4:1 G4:1 F4:1 G4:1 A4:3 C5:1 C5:1 A4:1 D5:1 A4:1 C5:2 Bb4:1 Bb4:1 Bb4:1 G4:1 C5:1 G4:1 A4:3 A4:1 A4:1 E4:1 F4:1 G4:1 A4:3 A4:1 A4:1 E4:1 F4:1 G4:1 A4:2 Bb4:1 C4:1 A4:3 A4:1 C5:1 Bb4:1 R:1 C4:1 G4:1 F#4:1 G4:1 D5:1 C5:3 C5:1 D5:1 A4:1 Bb4:1 Bb4:1 C5:1 G4:1 A4:1 A4:1 A4:1 G4:1 R:1 D5:1 C5:2 F4:2 A4:3 G4:1 F4:3 C4:1',
  ch:'F:4 F:4 F:4 C7:4 C7:4 C7:4 C7:4 F:4 F:2 D7:2 Gm:4 C7:4 F:4 A:2 Dm:2 A:4 A:2 Dm:2 A:2 C7:2 F:3 D7:1 C7:4 C:2 C7:2 F:4 Dm:2 Gm:2 C:2 F:2 Gm:2 G7:2 F:4 F:3 C7:1 F:4'},
 jesujoy:{ko:'예수, 인간 소망의 기쁨 (바흐)',en:'Jesu, Joy of Man’s Desiring (Bach)',bpm:150,m:3,
  mel:'G4:1 A4:1 B4:1 D5:1 C5:1 C5:1 E5:1 D5:1 D5:1 G5:1 F#5:1 G5:1 D5:1 B4:1 G4:1 A4:1 B4:1 C5:1 D5:1 E5:1 D5:1 C5:1 B4:1 A4:1 B4:1 G4:1 F#4:1 G4:1 A4:1 D4:1 F#4:1 A4:1 C5:1 B4:1 A4:1 B4:1 G4:3',
  ch:'G:3 C:3 G:3 G:3 G:3 Am:3 G:3 Am:3 Em:3 D:3 D7:3 G:3 G:3'}};
// 캠퍼스마다 다른 곡
const FIELD_SONG={field:'herz',isle_f:'world',field2:'standup'};  // 사냥터 곡 — 악보를 받는 대로 하나씩 채워요
const HUB_SONG={uct:'nkosi',icn:'friend',su:'doxology',ufs:'michael',up:'saints',wits:'jesujoy',sel:'joy',dgu:'campus',bsn:'village',town:'joyworld',alumni:'joyworld',sunjang:'village',isle:'jesus'};
const BGM=(()=>{let st={on:true,vol:.5};try{Object.assign(st,JSON.parse(localStorage.getItem('ssm-bgm')||'{}'))}catch(e){}return {ctx:null,master:null,bus:null,on:st.on!==false,vol:Math.max(0,Math.min(1,+st.vol||0)),key:'',ev:[],len:0,spb:1,base:0,i:0,timer:0}})();
function songFor(id){const m=MAPS[id]||{},dec=new Date().getMonth()===11;
  if(id==='garden'||m.retreat||m.bg==='sky')return 'grace';
  if(/^home_/.test(id))return dec?'joyworld':'home';  // 12월엔 내 집도 캐롤
  if(HUB_SONG[id])return HUB_SONG[id];
  if(FIELD_SONG[id])return FIELD_SONG[id];
  let h=0;for(const ch of id)h=(h*31+ch.charCodeAt(0))>>>0;
  if(m.safe)return ['saints','michael','doxology','jesujoy','joy'][h%5];
  return 'field|'+id}  // 사냥터: 곡을 고르는 중 — 지금은 사냥터마다 높이·빠르기만 달라요
function bgmNowName(){const s=SONGS[BGM.key.split('|')[0]];return s?dL(`지금: ${s.ko}`,`Now: ${s.en}`):dL('화면을 누르면 음악이 시작돼요','Music starts after you tap the screen')}
const NOTE_PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
function midiOf(n){const m=/^([A-G])([#b]?)(-?\d)$/.exec(n);if(!m)return null;return 12*(+m[3]+1)+NOTE_PC[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)}
function chordTones(c){const m=/^([A-G][#b]?)(m(?!aj))?(7)?$/.exec(c);if(!m)return null;const r=midiOf(m[1]+'3');return [r,r+(m[2]?3:4),r+7].concat(m[3]?[r+10]:[])}
const LEGATO={grace:1,silent:1};  // 쉼·기도 곡은 차분하게, 나머지는 톡톡 튀는 경쾌한 편곡
function buildSong(S,key){const ev=[],soft=!!LEGATO[key];let t=0;
  for(const tok of S.mel.split(' ')){const [n,d]=tok.split(':');const dur=+d,mi=n==='R'?null:midiOf(n);if(mi!=null)ev.push({t,mi,d:dur,v:.32,mel:1,st:!soft});t+=dur}
  const len=t;t=0;
  for(const tok of S.ch.split(' ')){const [c,d]=tok.split(':');const dur=+d,ct=c==='R'?null:chordTones(c);
    if(ct&&soft){const step=S.m===6?0.5:1;for(let b=0;b<dur-1e-6;b+=step){const k=Math.round(b/step);let mi=k===0?ct[0]-12:ct[1+((k-1)%2)];if(S.m===6)mi=[ct[0]-12,ct[1],ct[2],ct[0],ct[2],ct[1]][k%6];ev.push({t:t+b,mi,d:step*1.6,v:k===0?.16:.09})}}
    else if(ct){const step=S.m===6?1.5:1,bar=S.m===6?6:S.m;for(let b=0;b<dur-1e-6;b+=step){const pos=Math.round(((t+b)%bar)/step);  // 쿵-짝 반주
        if(pos===0)ev.push({t:t+b,mi:ct[0]-12,d:.5,v:.17,st:1});
        else if(S.m===4&&pos===2)ev.push({t:t+b,mi:ct[2]-12,d:.5,v:.13,st:1});
        else{for(const q of[ct[1],ct[2]])ev.push({t:t+b,mi:q,d:.3,v:.07,st:1})}}}
    t+=dur}
  ev.sort((a,b)=>a.t-b.t);return {ev,len:Math.max(len,t)}}
function bgmInit(){if(BGM.ctx)return true;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
  const c=new AC(),master=c.createGain(),bus=c.createGain(),conv=c.createConvolver(),wet=c.createGain();master.gain.value=0;
  const L=Math.floor(c.sampleRate*1.6),ir=c.createBuffer(2,L,c.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/L,2.6)}
  conv.buffer=ir;wet.gain.value=.28;bus.connect(master);bus.connect(conv);conv.connect(wet);wet.connect(master);master.connect(c.destination);
  Object.assign(BGM,{ctx:c,master,bus});BGM.timer=setInterval(bgmTick,40);
  document.addEventListener('visibilitychange',()=>{if(!BGM.ctx)return;if(document.hidden)BGM.ctx.suspend();else if(BGM.on)BGM.ctx.resume()});return true}
function bgmNote(mi,at,dur,v,st){const c=BGM.ctx,f=440*Math.pow(2,(mi-69)/12),g=c.createGain(),end=st?at+Math.min(1.1,Math.max(.2,dur*.85))+.12:at+Math.max(1.2,dur*1.4);
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v,at+.006);g.gain.exponentialRampToValueAtTime(.0008,end);g.connect(BGM.bus);
  for(const [mul,amp] of [[1,1],[2,.32],[4.2,.07]]){const o=c.createOscillator(),og=c.createGain();o.type='sine';o.frequency.value=f*mul;og.gain.value=amp;o.connect(og);og.connect(g);o.start(at);o.stop(end+.05)}}
function bgmTick(){if(!BGM.ctx||!BGM.ev.length||BGM.ctx.state!=='running')return;const now=BGM.ctx.currentTime;
  {const e0=BGM.ev[BGM.i];if(BGM.base+e0.t*BGM.spb<now-1)BGM.base=now+.05-e0.t*BGM.spb}  // 탭이 멈췄다 돌아오면 지금 위치로 다시 맞춤
  for(let guard=0;guard<64;guard++){const e=BGM.ev[BGM.i],at=BGM.base+e.t*BGM.spb;if(at>now+.3)break;if(at>=now-.05)bgmNote(e.mi,at,e.d*BGM.spb,e.v,e.st);
    BGM.i++;if(BGM.i>=BGM.ev.length){BGM.i=0;BGM.base+=BGM.len*BGM.spb}}}
function bgmGain(){return BGM.on?BGM.vol*.7:0}
function bgmPlay(key){const base=key.split('|')[0],vid=key.split('|')[1]||'';if(!BGM.ctx||!SONGS[base]||key===BGM.key)return;const c=BGM.ctx,g=BGM.master.gain,now=c.currentTime;BGM.key=key;
  g.cancelScheduledValues(now);g.setValueAtTime(g.value,now);g.linearRampToValueAtTime(0,now+.5);
  setTimeout(()=>{if(BGM.key!==key)return;const S=SONGS[base],b=buildSong(S,base);
    // 캠퍼스마다 조금씩 다르게: 높이(조)와 빠르기를 캠퍼스 이름으로 정해요
    let h=0;for(const ch of vid)h=(h*31+ch.charCodeAt(0))>>>0;const tr=vid?[0,2,-1,1,-2,3][h%6]:0,sp=vid?[1,.94,1.06,.97,1.03][(h>>3)%5]:1;if(tr)for(const e of b.ev)e.mi+=tr;
    Object.assign(BGM,{ev:b.ev,len:b.len,spb:60/(S.bpm*sp*1.2),  /* 모든 곡 1.2배속 */i:0,base:c.currentTime+.08});
    const t=c.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(0,t);g.linearRampToValueAtTime(bgmGain(),t+1.2)},520)}
function bgmSet(on,vol){BGM.on=on;BGM.vol=vol;try{localStorage.setItem('ssm-bgm',JSON.stringify({on,vol}))}catch(e){}
  if(!BGM.ctx)return;if(on&&BGM.ctx.state!=='running')BGM.ctx.resume();const g=BGM.master.gain,t=BGM.ctx.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(bgmGain(),t+.3)}
(()=>{const start=()=>{if(!bgmInit())return;const c=BGM.ctx;
    try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch(e){}  // 보통 게임처럼: 무음 모드면 조용히, 다른 앱 음악과도 섞임
    if(c.state!=='running')c.resume();
    try{const b=c.createBuffer(1,1,22050),s=c.createBufferSource();s.buffer=b;s.connect(c.destination);s.start(0)}catch(e){}  // iOS 잠금 해제용 무음
    if(typeof P!=='undefined'&&P.map&&!BGM.key)bgmPlay(songFor(P.map))};
  for(const ev of ['pointerdown','touchend','click','keydown'])window.addEventListener(ev,start,{capture:true,passive:true})})();
function skyArrive(from){P.hp=P.mhp;P.mp=P.mmp;P.sky=P.sky||{};
  if(from&&MAPS[from]&&!P.sky[from]){P.sky[from]=1;const e=30+(MAPS[from].lvl||0)*12,st=20;gain(e);P.stars+=st;fx.push({ring:1,x:P.x+15,y:P.y+24,life:40});say('skyBonus',e,st,mapName(P.map))}
  else{msg=dL(`☁ ${mapName(P.map)}에서 쉬며 체력을 회복했어요`,`☁ You rested at ${mapName(P.map)} and recovered`);msgT=200}save()}
function mkMob(type,lvl){const s=MT[type],b=Math.floor(P.lv/2)+lvl;
  return{uid:newUid(),type,shape:s.shape,col:s.col,w:s.w,h:s.h,hp:s.hp+b*10,mhp:s.hp+b*10,atk:s.atk+b*2,spd:s.spd,x:0,y:0,dir:1,hit:0,think:60,dead:0,plat:null,boss:type==='pride'}}
function placeMob(o){const m=MAPS[P.map];
  const spots=[{y:GROUND,x0:400,x1:m.w-200},...m.plats.map(p=>({y:p.y,x0:p.x+10,x1:p.x+p.w-10,p}))];
  const s=o.boss?{y:GROUND,x0:m.w-600,x1:m.w-250}:spots[Math.random()*spots.length|0];
  o.x=s.x0+Math.random()*Math.max(1,s.x1-s.x0-o.w);o.y=s.y-o.h;o.plat=s.p||null}
function standY(o){let b=GROUND;for(const p of MAPS[P.map].plats)if(o.x+o.w>p.x&&o.x<p.x+p.w&&o.y+o.h<=p.y+8&&p.y<b)b=p.y;return b}
function hurt(m,d,mine=true,crit){const cr=crit!==undefined?crit:Math.random()<.2;if(cr&&crit===undefined)d=Math.round(d*1.6);m.hp-=d;m.hit=12;if(!m.boss&&mine)m.x+=P.face*6;
  fx.push({x:m.x+m.w/2,y:m.y-8,txt:d,crit:cr,life:50,other:!mine});
  if(m.hp<=0&&!m.dead){m.dead=40;if(activeParty?.id===P.map)activeParty.pending.add(m.uid);else if(mine||myHits.has(m.uid))reward(m)}}
let arrows=[];
function restoreArrows(savedPlayer){
  const valid=list=>Array.isArray(list)?[...new Set(list.filter(value=>Number.isInteger(value)&&value>=0&&value<9))]:[];
  const firstSet=valid(savedPlayer.fruits);
  P.arrowSet=Array.isArray(savedPlayer.arrowSet)?valid(savedPlayer.arrowSet):firstSet.length<9?firstSet:[];
  P.arrowAmmo=Number.isSafeInteger(savedPlayer.arrowAmmo)?Math.max(0,savedPlayer.arrowAmmo):firstSet.length===9?100:0;
}
function collectFruit(id){
  const firstSet=P.fruits.length===8&&!P.fruits.includes(id);
  if(!P.fruits.includes(id)){
    P.fruits.push(id);
    if(P.fruits.length===9){say('allFruits');P.mhp+=50;P.mmp+=30;}
  }
  if(P.arrowSet.includes(id))return;
  P.arrowSet.push(id);
  if(P.arrowSet.length===9){
    P.arrowSet=[];
    P.arrowAmmo+=100;
    if(firstSet){
      msg=IS_MOBILE?dL('화살 100발 획득! 사냥터에서 ➶ 버튼으로 쏴요.','100 arrows earned! Tap ➶ in hunting areas.'):
        dL('화살 100발 획득! 사냥터에서 V 키로 쏴요.','100 arrows earned! Press V in hunting areas.');
      msgT=280;
    }else{msg=dL('성령의 열매 9종! 화살 +100','All nine fruits! Arrows +100');msgT=160;}
  }
  save();
}
function updateArrows(m,atk){
  if(keys.arrowP&&!m.safe&&!P.rope&&P.arrowAmmo>0&&P.atkCD<=0){
    P.arrowAmmo--;P.atkCD=18;
    arrows.push({x:P.x+P.w/2+P.face*13,y:P.y+P.h*.53,dir:P.face,life:25,damage:atk});
    save();
  }
  for(const arrow of arrows){
    const next=arrow.x+arrow.dir*20;
    const hit=mobs.filter(o=>!o.dead&&o.y<=arrow.y&&arrow.y<=o.y+o.h&&
      o.x<=Math.max(next,arrow.x)&&o.x+o.w>=Math.min(next,arrow.x))
      .sort((a,b)=>arrow.dir*(a.x-b.x))[0];
    if(hit){dmg(hit,arrow.damage);arrow.life=0;}
    else{arrow.x=next;arrow.life--;}
  }
  arrows=arrows.filter(arrow=>arrow.life>0&&arrow.x>=0&&arrow.x<=m.w);
}
function reward(m){if(MAPS[P.map].dungeon||credited.has(m.uid))return;credited.add(m.uid);apTick('kill');
  const s=MT[m.type],e=Math.round((s.exp+(Math.floor(P.lv/2)+(MAPS[P.map].lvl||0)+(m.boss?2:0))*3)*(job('office')?1.15:1));gain(e);
  for(let i=0;i<1+(Math.random()*3|0);i++)drops.push({k:'star',x:m.x+m.w/2,y:m.y,vx:(Math.random()-.5)*4,vy:-6,life:600});
  let fr=s.fr;if(fr===-1){const all=[0,1,2,3,4,5,6,7,8],left=all.filter(f=>!P.arrowSet.includes(f)),pool=left.length?left:all;fr=pool[Math.random()*pool.length|0]}
  if(fr!=null&&(!P.arrowSet.includes(fr)||!P.fruits.includes(fr))&&(m.boss||Math.random()<.18))drops.push({k:'fruit',fr,x:m.x+m.w/2,y:m.y,vx:0,vy:-7,life:900});
  if(m.boss){say('bossDown');if(!P.armor.includes('helmet')){P.armor.push('helmet');P.mhp+=40;P.hp=P.mhp;fx.push({x:P.x+15,y:P.y-30,txt:t('got',C().armor.helmet),life:90,info:1})}}}
function dmg(o,d){if(amHost()){myHits.add(o.uid);hurt(o,d,true);return}
  const cr=Math.random()<.2;if(cr)d=Math.round(d*1.6);o.hit=12;myHits.add(o.uid);
  fx.push({x:o.x+o.w/2,y:o.y-8,txt:d,crit:cr,life:50});hitSeq++;hitQ.push([hitSeq,o.uid,d,cr?1:0]);if(hitQ.length>12)hitQ.shift();pushPresence(true)}
function needExp(lv){return Math.round(60*Math.pow(lv,1.5))}
function gain(e){if(admin)return;if(peaceOn())e=Math.round(e*1.1);P.exp+=e;
  while(P.exp>=P.next){P.exp-=P.next;P.lv++;if(P.lv===SKILL_LV)skillLearnPending=true;P.next=needExp(P.lv);P.mhp+=20;P.mmp+=10;P.hp=P.mhp;P.mp=P.mmp;
    msg='LEVEL UP!  Lv.'+P.lv;msgT=120;fx.push({pillar:1,x:P.x+15,y:P.y+P.h,life:60});
    for(const a of ARMOR)if(a.lv===P.lv&&!P.armor.includes(a.id)){P.armor.push(a.id);fx.push({x:P.x+15,y:P.y-30,txt:t('got',C().armor[a.id]),life:90,info:1})}}
  save()}
const near=(x,r)=>Math.abs(P.x+P.w/2-x)<r;
const nearNpc=n=>near(n.x,40)&&Math.abs(P.y+P.h-(n.y??GROUND))<26&&!isAway(P.map,n.id);
function update(){
  tk++;const m=MAPS[P.map];
  if(keys.upP&&!P.rope){
    const npc=m.npcs.find(nearNpc);if(npc){keys.upP=false;talk(npc);return}
    const po=m.portals.find(atPortal);
    if(po){keys.upP=false;const bad=gateCheck(po.gate);
      if(bad){msg=bad;msgT=200}else if(po.nextClimb){
        if(m.climb>skyRunFruitFloor){
          msg=dL('이 층의 열매를 먼저 찾아보세요.','Find this floor’s fruit first.');msgT=120;
        }else if(m.climb<Number.MAX_SAFE_INTEGER)enterMap(skyClimbMap(m.climb+1),P.map);
      }else if(po.to==='world')flow(worldMap,P.map);else if(po.ride)startTrip(po.ride,po.to,P.map);else enterMap(po.to,P.map);return}
  }
  const sprinting=canSprint()&&(IS_MOBILE?sprintToggle:keys.sprintLeft||keys.sprintRight);
  const spd=((P.onG?4:3.6)+stat('spd'))*(job('arts')?1.1:1)*(sprinting?1.3:1);
  if(P.rope){P.vx=0;P.vy=0;if(keys.up)P.y-=3;if(keys.down)P.y+=3;
    if(P.y+P.h<P.rope.top){P.y=P.rope.top-P.h;P.rope=null;P.onG=true}
    else if(P.y+P.h>P.rope.bot){P.y=P.rope.bot-P.h;P.rope=null}
    else if(keys.jump&&(keys.left||keys.right)){P.rope=null;P.vy=-8;P.vx=keys.left?-4:4;P.face=keys.left?-1:1}
  }else{
    if(P.atkT<=0||!P.onG){if(keys.left){P.vx=-spd;P.face=-1}else if(keys.right){P.vx=spd;P.face=1}else P.vx*=P.onG?.6:.95}else P.vx*=.5;
    if(keys.down&&keys.jump&&P.onG&&P.y+P.h<GROUND){P.y+=10;P.onG=false;keys.jump=airJumpReady=false}
    else if(keys.jump&&P.onG){
      skyGroundJump=!!m.climb&&P.y+P.h>=GROUND;
      P.vy=-12.5;P.onG=false;airJumpReady=true;
    }else if(keys.jumpP&&airJumpReady&&skySkillUnlocked(SKY_DOUBLE_JUMP_FLOOR)){
      P.vy=-11.5;airJumpReady=false;skyGroundJump=false;
    }
    if(keys.up||keys.down){for(const r of m.ropes){
      if(Math.abs(P.x+P.w/2-r.x)<16&&((keys.up&&P.y+P.h>r.top+6&&P.y+P.h<=r.bot+2)||(keys.down&&P.onG&&Math.abs(P.y+P.h-r.top)<6))){P.rope=r;airJumpReady=false;skyGroundJump=false;P.x=r.x-P.w/2;if(keys.down)P.y+=8;break}}}
    P.vy=Math.min(14,P.vy+.6);const pb=P.y+P.h;P.x+=P.vx;P.y+=P.vy;P.onG=false;
    if(P.vy>=0){if(P.y+P.h>=GROUND){P.y=GROUND-P.h;P.vy=0;P.onG=true}
      for(const p of m.plats)if((!m.climb||!skyGroundJump||p===m.plats[0])&&P.x+P.w>p.x+4&&P.x<p.x+p.w-4&&pb<=p.y+1&&P.y+P.h>=p.y){P.y=p.y-P.h;P.vy=0;P.onG=true}}
  }
  if(P.onG)airJumpReady=false;
  P.x=Math.max(0,Math.min(m.w-P.w,P.x));
  if(m.climb){
    if(skyClimbStarted&&P.onG&&P.y+P.h>=GROUND){
      enterMap(SKY_CLIMB_START,P.map);
      msg=dL('1층으로 돌아왔어요. 다시 도전해요!','Back on floor 1. Try again!');msgT=180;return;
    }
    if(P.onG&&P.y+P.h<GROUND)skyClimbStarted=true;
    if(m.climb>skyRunFruitFloor&&near(m.fruit.x,27)&&Math.abs(P.y+P.h/2-m.fruit.y)<28){
      skyRunFruitFloor=m.climb;
      P.skyClimbFruitFloor=Math.max(P.skyClimbFruitFloor||0,m.climb);
      msg=dL(`성령의 열매 ‘${C().fruits[m.fruit.type]}’를 받았어요!`,`Fruit of the Spirit collected: ${C().fruits[m.fruit.type]}`);
      msgT=160;
      collectFruit(m.fruit.type);save();
    }
  }
  for(const k of['atkCD','atkT','spin','inv','prayCD'])if(P[k]>0)P[k]--;
  const atkB=10+P.lv*3+stat('atk')+swordBonus();
  if(!m.safe){
    if(keys.atk&&P.atkCD<=0&&!P.rope){P.atkT=14;P.atkCD=22;const hx=P.face>0?P.x+P.w:P.x-70;
      for(const o of mobs)if(!o.dead&&o.x<hx+70&&o.x+o.w>hx&&o.y<P.y+P.h&&o.y+o.h>P.y-10)dmg(o,atkB+(Math.random()*6|0))}
    if(keys.skillP&&P.lv<SKILL_LV&&!admin)fx.push({x:P.x+15,y:P.y-70,txt:dL(`말씀 선포는 Lv.${SKILL_LV}에 배워요`,`Proclaim unlocks at Lv.${SKILL_LV}`),life:60,info:1});
    else if(keys.skillP&&P.spin<=0&&!P.rope){if(P.mp>=10){P.mp-=10;P.spin=30;P.atkCD=30;
      for(const o of mobs)if(!o.dead&&Math.abs(o.x+o.w/2-(P.x+15))<130+o.w/2&&Math.abs(o.y+o.h/2-(P.y+24))<80)dmg(o,atkB+4+P.lv+(Math.random()*8|0))}
      else fx.push({x:P.x+15,y:P.y-12,txt:t('noMP'),life:40,info:1})}
  }else if(keys.atkP||keys.skillP)fx.push({x:P.x+15,y:P.y-70,txt:t('peaceful'),life:40,info:1});
  if(keys.prayP&&P.prayCD<=0){const pc=job('pastor')?10:15;if(P.mp>=pc){P.mp-=pc;P.prayCD=job('pastor')?150:240;apTick('pray');const h=Math.round(P.mhp*(job('care')?.6:.4));P.hp=Math.min(P.mhp,P.hp+h);fx.push({x:P.x+15,y:P.y-12,txt:'+'+h,heal:1,life:60});fx.push({ring:1,pray:1,x:P.x+15,y:P.y+24,life:40})}
    else fx.push({x:P.x+15,y:P.y-12,txt:t('noMP'),life:40,info:1})}
  updateArrows(m,atkB);
  keys.upP=keys.jumpP=keys.skillP=keys.prayP=keys.atkP=keys.arrowP=false;
  if(apOn()&&apD().kind==='explore'&&FIELD_CFG[P.map]&&P.x>MAPS[P.map].w-260)apTick('explore');
  if(skillLearnPending&&mode==='play'){skillLearnPending=false;flow(skillLearn)}
  if(tk%30===0)syncSkillLock();
  if(tk%120===0){fruitNews();bloomCheck()}
  bloomPetals();
  if(tk%40===0)P.mp=Math.min(P.mmp,P.mp+(m.safe?3:1));if(tk%90===0)P.hp=Math.min(P.mhp,P.hp+(m.safe?10:1)*(job('care')?2:1));
  const host=amHost();
  if(m.boss&&host&&!mobs.some(o=>o.boss)){if((admin||P.lv>=4)&&--bossT<=0){const b=mkMob('pride',m.lvl+2);placeMob(b);mobs.push(b);say('bossAppear')}}
  const def=stat('def');
  if(!m.safe)syncMobs(host);
  syncPartyDefeats();
  for(const o of mobs){
    if(!host){if(!o.dead&&o.hit>0)o.hit--;if(Number.isFinite(o.tx)){o.x+=(o.tx-o.x)*.3;o.y+=(o.ty-o.y)*.3}}
    else if(o.dead){if(--o.dead===0){if(o.boss||m.dungeon){mobs.splice(mobs.indexOf(o),1);bossT=3600;break}Object.assign(o,{hp:o.mhp,hit:0,uid:newUid()});placeMob(o)}continue}
    if(host&&o.hit>0){o.hit--;continue}
    if(host&&--o.think<=0){o.think=60+Math.random()*120;o.dir=Math.random()<.3?0:(Math.random()<.5?-1:1);if(o.boss)o.dir=P.x<o.x?-1:1}
    if(host){
      const gap=P.x+P.w/2-(o.x+o.w/2);
      const dashing=o.type==='haste'&&Math.abs(gap)>28&&Math.abs(gap)<140&&Math.abs(P.y+P.h-o.y-o.h)<35;
      if(dashing)o.dir=Math.sign(gap);
      o.x+=o.dir*o.spd*(dashing?2.1:1);const x0=o.plat?o.plat.x:(o.boss?m.w-900:0),x1=o.plat?o.plat.x+o.plat.w:m.w-60;if(o.x<x0){o.x=x0;o.dir=1}if(o.x+o.w>x1){o.x=x1-o.w;o.dir=-1}}
    if(o.dead)continue;
    if(P.inv<=0&&P.spin<=0&&P.x<o.x+o.w-6&&P.x+P.w>o.x+6&&P.y<o.y+o.h&&P.y+P.h>o.y+6){
      const d=Math.max(1,o.atk-def-Math.floor(P.lv/2));if(!admin)P.hp-=d;P.inv=60;P.vy=-5;P.vx=P.x<o.x?-5:5;P.rope=null;
      fx.push({x:P.x+15,y:P.y-10,txt:d,hurt:1,life:50});
      if(P.hp<=0){P.hp=0;mode='dead';clearKeys();flow(revive);return}}
  }
  for(const d of drops){d.vy+=.4;d.x+=d.vx;d.y+=d.vy;d.vx*=.96;const fy=standY({x:d.x-6,y:d.y-12,w:12,h:12});if(d.y>fy){d.y=fy;d.vy=0;d.vx=0}d.life--;
    if(Math.abs(d.x-(P.x+15))<26&&Math.abs(d.y-(P.y+P.h))<40){d.life=0;
      if(d.k==='star')P.stars+=Math.round((5+(Math.random()*10|0))*(job('biz')?1.5:1));
      else if(d.k==='fruit'&&(!P.arrowSet.includes(d.fr)||!P.fruits.includes(d.fr))){
        fx.push({x:P.x+15,y:P.y-30,txt:t('gotFruit',C().fruits[d.fr]),life:90,info:1});
        collectFruit(d.fr);
      }}}
  drops=drops.filter(d=>d.life>0);
  if(msgT>0)msgT--;if(chatT>0)chatT--;
  camX+=((P.x-W/2+15)-camX)*.12;camX=Math.max(0,Math.min(m.w-W,camX));
  if(tk%300===0)save();
  pushPresence();
}

// ================= 배경 =================
const OLC='#3d2b26';
// Storybook scenery: shared soft gradients and village-style rounded forms.
function sceneBox(x,y,w,h,a,b,r=6){let z=g.createLinearGradient(x,y,x+w,y+h);z.addColorStop(0,a);z.addColorStop(1,b);g.fillStyle=z;rr(g,x,y,w,h,r);g.fill()}
function sceneShape(points,col){g.fillStyle=col;g.beginPath();g.moveTo(...points[0]);for(const p of points.slice(1))g.lineTo(...p);g.closePath();g.fill()}
function sceneWindow(x,y,w=24,h=32){sceneBox(x,y,w,h,'#c8aa89','#aa8c73',6);sceneBox(x+3,y+3,w-6,h-6,'#e3f1e9','#91bccb',4);g.strokeStyle='#fff5df';g.lineWidth=2;g.beginPath();g.moveTo(x+w/2,y+3);g.lineTo(x+w/2,y+h-3);g.moveTo(x+3,y+h/2);g.lineTo(x+w-3,y+h/2);g.stroke()}
function sceneTree(x,y,s,col='#84b48b',light='#c8dfa4'){g.save();g.translate(x,y);g.scale(s,s);sceneShape([[-11,0],[-5,-77],[-2,-117],[8,-116],[9,-58],[17,0]],'#b39476');g.strokeStyle='#ad9074';g.lineWidth=7;g.beginPath();g.moveTo(3,-55);g.lineTo(-32,-104);g.moveTo(3,-67);g.lineTo(38,-107);g.stroke();for(let i=0;i<8;i++){let a=i*Math.PI/4,xx=Math.cos(a)*29+Math.sin(tk*.024+x*.012+i*.3)*1.5,yy=-115+Math.sin(a)*20;let z=g.createLinearGradient(0,yy-28,0,yy+28);z.addColorStop(0,light);z.addColorStop(1,col);cozyEllipse(g,xx,yy,32,30,z)}for(let i=0;i<6;i++)cozyEllipse(g,Math.sin(i*8)*39,-130+Math.cos(i*5)*21,6,3,'rgba(255,248,211,.35)');g.restore()}
// 미용실·의상실 앞에는 뒷배경 집을 그리지 않아요 (겹쳐 보이지 않게)
function shopFade(m,sx){let a=1;for(const n of (m.npcs||[]))if(n.role==='salon'||n.role==='tailor')a=Math.min(a,Math.max(0,Math.min(1,(Math.abs(n.x-camX-sx)-130)/110)));return a}
function nearShop(m,sx){return shopFade(m,sx)<=0.02}
function fadeHouse(m,x,y,t,k){sceneHouse(x,y,t,k)}
function sceneHouse(x,y,type,s=1){g.save();g.translate(x,y);g.scale(s,s);const cream='#fff3d9',sand='#ead4b2';
 if(type==='dutch'){sceneBox(-94,-110,188,110,cream,sand);sceneShape([[-105,-105],[-72,-149],[72,-149],[105,-105]],'#9b948c');g.fillStyle=cream;g.beginPath();g.moveTo(-32,-101);g.lineTo(-32,-139);g.bezierCurveTo(-49,-152,-8,-145,0,-180);g.bezierCurveTo(8,-145,49,-152,32,-139);g.lineTo(32,-101);g.fill();sceneWindow(-73,-83);sceneWindow(49,-83);sceneWindow(-12,-134,24,23)}
 else if(type==='hall'){sceneBox(-138,-120,276,120,cream,sand);sceneShape([[-149,-116],[0,-175],[149,-116]],'#b5a08d');sceneBox(-145,-119,290,13,'#ebd4b4','#c6a888');for(let i=-120;i<=120;i+=48){sceneBox(i,-108,11,100,'#fff5df','#cdb697',3);sceneBox(i-4,-12,19,12,'#e5d1b3','#c5aa88',2)}for(let i of [-97,-49,49,97])sceneWindow(i-12,-87,24,40);for(let i=0;i<3;i++)sceneBox(-66-i*8,-5+i*5,132+i*16,6,'#d8c5ac','#bca68e',2)}
 else if(type==='hanok'){sceneBox(-102,-90,204,90,cream,sand);for(let i of [-96,-40,40,96])sceneBox(i-4,-90,8,90,'#b29173','#92765d',2);g.fillStyle='#809798';g.beginPath();g.moveTo(-124,-88);g.quadraticCurveTo(-87,-101,-69,-137);g.quadraticCurveTo(0,-124,69,-137);g.quadraticCurveTo(87,-101,124,-88);g.quadraticCurveTo(0,-77,-124,-88);g.fill();g.strokeStyle='#aab7af';g.lineWidth=2;for(let i=-60;i<=60;i+=15){g.beginPath();g.moveTo(i,-129);g.quadraticCurveTo(i*1.4,-100,i*1.7,-88);g.stroke()}for(let i of [-83,48])sceneWindow(i,-70,34,43)}
 else if(type==='city'){sceneBox(-65,-190,130,190,'#e9e4d8','#a6b9c3',12);sceneBox(-74,-45,148,45,cream,sand);for(let i=-45;i<=35;i+=40)for(let j=-165;j<-55;j+=35)sceneWindow(i,j,22,25);sceneBox(-24,-206,48,18,'#c8d2cc','#a6b4ae',5)}
 else {sceneBox(-73,-114,146,114,cream,sand);sceneBox(43,-172,18,64,'#b69a83','#dfc4a5',3);g.fillStyle=type==='chapel'?'#92afba':'#c98d87';g.beginPath();g.moveTo(-89,-106);g.quadraticCurveTo(-64,-128,0,-183);g.quadraticCurveTo(64,-128,89,-106);g.quadraticCurveTo(0,-99,-89,-106);g.fill();g.strokeStyle='rgba(100,68,65,.17)';g.lineWidth=1.4;for(let i=0;i<4;i++){let span=20+i*16,yy=-159+i*14;g.beginPath();g.moveTo(-span,yy);g.quadraticCurveTo(0,yy+5,span,yy);g.stroke()}sceneWindow(-60,-87,30,36);sceneWindow(30,-87,30,36);if(type==='chapel'){sceneBox(-4,-218,8,33,'#fff3da','#c7aa86',2);sceneBox(-14,-208,28,8,'#fff3da','#c7aa86',2)}}
 sceneBox(-18,-59,36,59,'#b68e72','#a67d60',[18,18,2,2]);sceneBox(-13,-54,26,54,'#d9b58e','#bc916d',[13,13,0,0]);cozyEllipse(g,8,-25,2.6,2.6,'#f7df9e');for(let i of [-52,49]){sceneBox(i-14,-17,28,10,'#b68e72','#97765f',3);for(let j=0;j<4;j++)bloom(i-10+j*7,-20,4,j%2?'#fff1ca':'#e8a0ab')}g.restore()}
function sceneMount(x,y,w,h,col){g.fillStyle=col;g.beginPath();g.moveTo(x-w,y);g.quadraticCurveTo(x-w*.68,y-h*.35,x-w*.37,y-h*.72);g.quadraticCurveTo(x-w*.13,y-h,x+w*.03,y-h*.84);g.quadraticCurveTo(x+w*.35,y-h*.45,x+w,y);g.closePath();g.fill()}
function sceneFence(x,y,n){for(let i=0;i<n;i++){sceneBox(x+i*22,y-28,6,28,'#e5d0a7','#b79a77',2)}sceneBox(x,y-23,n*22-15,5,'#f0dfbd','#c3a483',2);sceneBox(x,y-10,n*22-15,5,'#f0dfbd','#c3a483',2)}
function sceneLamp(x,y){sceneBox(x-3,y-82,6,82,'#9e9b83','#777d70',3);cozyEllipse(g,x,y-86,19,20,'rgba(255,230,160,.22)');sceneBox(x-9,y-99,18,23,'#fff5c8','#dfbd82',6);sceneShape([[x-12,y-98],[x,y-109],[x+12,y-98]],'#8a9183')}
function sceneVines(x,y){for(let i=0;i<5;i++){let xx=x+i*32;sceneBox(xx,y-51,5,51,'#b79b78','#9b8067',2);g.strokeStyle='#baa17c';g.lineWidth=2;g.beginPath();g.moveTo(xx,y-48);g.lineTo(xx+32,y-48);g.stroke();cozyEllipse(g,xx+14,y-44,24,13,'#9bc184');cozyEllipse(g,xx+10,y-49,15,10,'#c2d99b');for(let j=0;j<5;j++)cozyEllipse(g,xx+9+j%3*5,y-34+Math.floor(j/3)*5,4,4,'#a78ebd')}}
function uctIvy(x,y,s=1){
 g.save();g.translate(x,y);g.scale(s,s);
 // Dense irregular foliage growing against masonry, not detached stems.
 const rnd=i=>{let v=Math.sin(i*127.1+39.7)*43758.5453;return v-Math.floor(v)};
 for(let i=0;i<115;i++){const t=rnd(i*3), yy=-t*112, spread=13+12*Math.sin(t*3.1), xx=Math.sin(t*7)*8+(rnd(i*3+1)-.5)*spread*2;const r=3+rnd(i*3+2)*5;
  cozyEllipse(g,xx,yy,r*1.25,r,['#64865e','#779967','#8eae73','#a8c18a'][i%4]);}
 g.restore();
}
function uctUpperCampus(x,y,s=1){
 g.save();g.translate(x,y);g.scale(s,s);
 // Broad continuous staircase with recessed central portico and connected wings.
 const top=-95;
 sceneShape([[-123,-95],[123,-95],[186,0],[-186,0]],'#c6b8a3');
 for(let i=0;i<18;i++){const yy=-95+i*5.28,w=245+i*7;g.fillStyle=i%2?'#c5b7a2':'#cbbda8';g.fillRect(-w/2,yy,w,5.4);g.fillStyle='#eee3d0';g.fillRect(-w/2,yy,w,1.2)}
 for(const side of [-1,1]){const a=side*153;saWall(a-57,-174,114,79,'#ded0b7','#b7a48b');saRoof(a-57,-174,114,19,'#c28b76','#a36e60');for(let j=0;j<3;j++)sceneWindow(a-42+j*31,-161,19,34);}
 saWall(-110,-204,220,109,'#d4bfa1','#a98f74');
 sceneBox(-119,-205,238,12,'#f0e4d0','#b9a78e',1);
 sceneShape([[-119,-205],[0,-244],[119,-205]],'#e9dbc4');
 sceneShape([[-101,-209],[0,-236],[101,-209]],'#bba082');
 sceneBox(-120,-194,240,12,'#f3e8d5','#c9b79c',1);
 sceneBox(-96,-181,192,86,'#b6a087','#8f7865',1);
 for(const a of [-63,0,63]){sceneBox(a-13,-154,26,59,'#9b826b','#705f54',[12,12,0,0]);}
 for(const a of [-93,-56,-19,19,56,93]){sceneBox(a-6,-181,12,80,'#fff3df','#c2b39e',2);sceneBox(a-9,-184,18,5,'#f7ead3','#c3b096',1);sceneBox(a-9,-102,18,7,'#e8dbc5','#b8a48a',1)}
 sceneBox(-119,-95,238,5,'#f0e3cc','#c2af92',1);
 // Ivy remains on side buildings; the hall's columns and steps stay clear.
 for(const a of [-190,190]){g.save();g.beginPath();g.rect(a-18,-174,36,79);g.clip();uctIvy(a,-95,.8);g.restore()}
 g.restore();
}
// South African campus architecture: soft material shading, no heavy outlines.
function saRoof(x,y,w,h,c1='#c99180',c2='#986f67'){
 let z=g.createLinearGradient(x,y-h,x+w,y);z.addColorStop(0,c1);z.addColorStop(1,c2);
 sceneShape([[x-7,y],[x+w*.16,y-h],[x+w*.84,y-h],[x+w+7,y]],z);
 for(let i=1;i<5;i++){let f=i/5;g.strokeStyle='rgba(100,73,65,.13)';g.lineWidth=1;g.beginPath();g.moveTo(x+w*.16*(1-f)-7*f,y-h+h*f);g.lineTo(x+w-w*.16*(1-f)+7*f,y-h+h*f);g.stroke()}
}
function saWall(x,y,w,h,a='#f4e6ce',b='#c5b19a',brick=false){sceneBox(x,y,w,h,a,b,2);if(brick){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.strokeStyle='rgba(105,76,67,.12)';g.lineWidth=.8;for(let j=0;j<h;j+=9){g.beginPath();g.moveTo(x,y+j);g.lineTo(x+w,y+j);for(let i=(j/9%2)*9;i<w;i+=18){g.moveTo(x+i,y+j);g.lineTo(x+i,y+j+9)}g.stroke()}g.restore()}}
function saSteps(y,w,n=9){for(let i=0;i<n;i++){let ww=w-i*8,yy=y-(i+1)*6;sceneBox(-ww/2,yy,ww,6,'#e9ddc8','#b7a78e',1);g.fillStyle='rgba(255,250,230,.65)';g.fillRect(-ww/2,yy,ww,1)}}
function saCampusBuilding(x,y,id,scale=1){g.save();g.translate(x,y);g.scale(scale,scale);
 cozyEllipse(g,0,2,195,10,'rgba(85,100,83,.12)');
 if(id==='su'){
  saWall(-151,-99,302,99,'#fff5df','#ddcbb3');saRoof(-151,-99,302,44,'#aaa39a','#777e7c');
  for(let a of [-112,0,112]){g.beginPath();g.moveTo(a-36,-94);g.lineTo(a-36,-127);g.bezierCurveTo(a-52,-151,a-12,-144,a,-172);g.bezierCurveTo(a+12,-144,a+52,-151,a+36,-127);g.lineTo(a+36,-94);g.closePath();let z=g.createLinearGradient(a-36,-172,a+36,-94);z.addColorStop(0,'#fff8e8');z.addColorStop(1,'#e4d5bc');g.fillStyle=z;g.fill();sceneWindow(a-11,-132,22,24)}
  for(let a of [-126,-82,-40,40,82,126])sceneWindow(a-11,-76,22,40);sceneBox(-15,-51,30,51,'#b29a7d','#8c7764',[14,14,0,0]);
 }else if(id==='ufs'){
  saWall(-164,-116,328,116,'#d4a497','#a9796d',true);saRoof(-164,-116,328,32,'#b28b7c','#947569');
  for(let a of [-130,-88,88,130]){sceneBox(a-15,-95,30,52,'#e9d9bf','#baaa90',[14,14,2,2]);sceneWindow(a-11,-91,22,42)}
  saWall(-48,-151,96,151,'#f0dfc3','#c3b196');sceneShape([[-57,-151],[0,-181],[57,-151]],'#c8b39a');sceneBox(-20,-92,40,92,'#ab927a','#7e7468',[19,19,0,0]);for(let a of [-40,34])sceneBox(a,-143,7,143,'#f5e7ce','#c5b398',1);sceneWindow(-12,-139,24,27);
 }else if(id==='up'){
  saWall(-150,-110,300,110,'#e8d4b7','#bfa589');saRoof(-150,-110,300,47,'#c38b75','#93665e');
  for(let a of [-125,-79,79,125])sceneWindow(a-13,-87,26,48);
  for(let a of [-56,56]){saWall(a-21,-140,42,140,'#e9d8bf','#bda78b');sceneShape([[a-27,-140],[a,-188],[a+27,-140]],'#a8796a');sceneWindow(a-11,-124,22,32)}
  sceneBox(-29,-82,58,82,'#d1b99b','#aa9279',[29,29,0,0]);sceneBox(-18,-72,36,72,'#9e8b76','#75695d',[18,18,0,0]);
 }else if(id==='wits'){
  saWall(-174,-136,348,136,'#e3d7c3','#b7ac9a');for(let a of [-147,-112,112,147])sceneWindow(a-12,-111,24,65);
  saWall(-99,-151,198,108,'#d5c9b7','#aea38e');sceneShape([[-112,-151],[0,-196],[112,-151]],'#e3d5bf');sceneShape([[-87,-157],[0,-185],[87,-157]],'#c5b7a1');
  for(let a of [-81,-49,-16,16,49,81]){sceneBox(a-6,-149,12,103,'#f4ead7','#b8aa95',2);sceneBox(a-9,-151,18,5,'#f0e2cd','#b9ab96',1);sceneBox(a-9,-50,18,7,'#e5d6be','#b6a58d',1)}
  sceneBox(-18,-104,36,61,'#a29480','#766d60',2);saSteps(0,245,7);
 }else if(id==='uct'){
  saWall(-145,-119,290,119,'#e1d1b7','#b7a48d');saRoof(-145,-119,290,37,'#c78d79','#9d6c61');for(let a of [-112,-68,-24,24,68,112])sceneWindow(a-12,-94,24,44);sceneBox(-18,-53,36,53,'#ad987e','#827461',[17,17,0,0]);for(const a of [-119,116]){g.save();g.beginPath();g.rect(a-23,-119,46,119);g.clip();uctIvy(a,-2,1.05);g.restore()}
 }
 g.restore()}
function regionalBG(m,r){let id=m.bg,[sky,horizon,far,near,accent]=r.colors;g.save();let z=g.createLinearGradient(0,0,0,H);z.addColorStop(0,sky);z.addColorStop(.65,horizon);z.addColorStop(1,'#fff2db');g.fillStyle=z;g.fillRect(0,0,W,H);cozyEllipse(g,780-camX*.04,92,40,40,'#fff7d5');for(let i=0;i<7;i++)cloud(((i*350-camX*.12-tk*.15)%2450+2450)%2450-150,58+i%3*35,.85);hills(far,.13,300,68,1,1);hills(near,.28,385,45,2,1);
 const at=(x,p=.6)=>x-camX*p, visible=x=>x>-280&&x<W+280, base=GROUND-4;
 if(['su','dgu','sel'].includes(id))for(let i=0;i<5;i++)sceneMount(at(i*460+60,.17),360,250,100+i%3*38,far);
 if(id==='uct'){tableMountainLandmark(W*.46-camX*.012,m.safe?305:340,m.safe?.86:.89);let z=g.createLinearGradient(0,350,0,470);z.addColorStop(0,'#b4c7ac');z.addColorStop(1,'#a2bfa5');g.beginPath();g.moveTo(0,400);g.bezierCurveTo(180,345,310,405,470,388);g.bezierCurveTo(650,370,760,412,960,373);g.lineTo(960,H);g.lineTo(0,H);g.closePath();g.fillStyle=z;g.fill();}
 if(['wits','sel','icn'].includes(id)){for(let i=0;i<18;i++){let x=at(i*112,.23),h=55+i*37%100;sceneBox(x,382-h,74,h,'#c6c7cb','#a4b4bc',6);for(let j=0;j<3;j++)for(let k=0;k<Math.floor(h/24)-1;k++)sceneBox(x+12+j*20,394-h+k*23,8,11,'#f9e6b7','#e7d2a6',2)}}
 if(id==='sel'){let x=at(650,.18);sceneBox(x-7,145,14,190,'#e8dfd3','#b6aeb5',5);sceneBox(x-27,155,54,24,'#f4e7d0','#9baab6',8);sceneBox(x-3,113,6,45,'#c2b8b5','#9baab6',2)}
 if(id==='icn'){g.fillStyle='#a0d2d8';g.fillRect(0,385,W,75);g.strokeStyle='#dce5df';g.lineWidth=4;g.beginPath();g.moveTo(0,392);g.lineTo(W,392);g.stroke();for(let i=0;i<3;i++){let x=at(240+i*440,.22);sceneBox(x,300,9,92,'#e5e5d9','#abbec2',2);for(let k=1;k<5;k++){g.lineWidth=1.5;g.beginPath();g.moveTo(x+4,302);g.lineTo(x+k*21,392);g.moveTo(x+4,302);g.lineTo(x-k*21,392);g.stroke()}}}
 if(m.safe){
  if(id==='uct'){for(const [pos,sc,main] of [[300,.82,false],[850,.83,true],[1450,.88,false],[1950,.78,false]]){let x=at(pos,.82);if(visible(x)){if(main)uctUpperCampus(x,base,sc);else saCampusBuilding(x,base,'uct',sc)}}}
  else if(['su','ufs','up','wits'].includes(id)){for(const [pos,sc] of [[380,.88],[1020,1],[1710,.88]]){let x=at(pos,.82);if(visible(x))saCampusBuilding(x,base,id,sc)}}
  else{const types={dgu:['hanok','hanok','cottage'],sel:['hanok','city','hanok'],icn:['city','hanok','city']}[id];for(let i=0;i<5;i++){let x=at(250+i*410,.82);if(visible(x))sceneHouse(x,base,types[i%3],i%2?.85:1.08)}}
 }
 for(let i=0;i<10;i++){let x=at(85+i*250+(i%3)*37,.76);if(!visible(x))continue;if(m.safe&&['uct','su','ufs','up','wits'].includes(id)){const anchors=id==='uct'?[300,850,1450,1950]:[380,1020,1710];if(anchors.some(p=>Math.abs(x-at(p,.82))<(id==='uct'?125:155)))continue;}if(id==='su'){if(!m.safe||i%2===0)sceneVines(x-60,base);if(i%2)sceneTree(x,base,1.1)}else if(id==='ufs'){for(let j=0;j<5;j++){cozyEllipse(g,x+j*17,base-14,21,18,'#a4bf8b');bloom(x+j*17,base-29,7,j%2?'#edb5b9':'#f9e3b7')}if(i%3===0)sceneTree(x,base,.9)}else if(id==='up'||id==='dgu'){sceneTree(x,base,1.05+(i%3)*.12,id==='up'?'#ad98cf':'#e2a5b6',id==='up'?'#e0d1f0':'#ffe1dc')}else if(id==='wits'||id==='icn'||id==='sel'){if(i%2===0)sceneLamp(x,base);else sceneTree(x,base,.9,id==='sel'?'#9aa9b8':'#8db39b','#d2dfad');if(!m.safe&&i%3===0)sceneFence(x-40,base,5)}else{if(id==='uct'){if(!m.safe){if(i%3===0)sceneTree(x,base,.62,'#84a88c','#c7d7a4');else for(let j=0;j<4;j++)cozyEllipse(g,x+j*13,base-8,13,9,j%2?'#a2b98a':'#bacb9b')}else if(i%3===0)sceneTree(x,base,.75,'#84b48b','#d6e3b2');else if(i%3===1)sceneLamp(x,base);}else{sceneTree(x,base,.95);if(i%2===0)sceneFence(x+45,base,5)}}}
 if(id==='up'||id==='dgu')for(let i=0;i<22;i++){let x=((i*113+tk*.35-camX*.3)%W+W)%W,y=100+(i*47+tk*.28)%330;cozyEllipse(g,x,y,3,2,accent)}g.restore()}
function islandStory(m){g.save();const z=g.createLinearGradient(0,0,0,H);z.addColorStop(0,'#b8dfe4');z.addColorStop(.6,'#e3f0e7');z.addColorStop(1,'#fff3da');g.fillStyle=z;g.fillRect(0,0,W,H);cozyEllipse(g,780-camX*.04,90,40,40,'#fff7d5');for(let i=0;i<6;i++)cloud(((i*380-camX*.12-tk*.15)%2280+2280)%2280-140,60+i%3*34,1);hills('#c4dcb1',.12,310,55,1,1);let sea=g.createLinearGradient(0,320,0,470);sea.addColorStop(0,'#b5e1de');sea.addColorStop(1,'#79bccb');g.fillStyle=sea;g.fillRect(0,320,W,150);for(let i=0;i<28;i++)isleWave(((i*107-camX*.25+tk*.35)%1200+1200)%1200-100,334+i*31%116,22);isleBirds();let base=GROUND-4,at=x=>x-camX*.82;
 if(m.safe){for(let [x,t,s] of [[375,'cottage',.9],[740,'chapel',1.08],[1080,'cottage',.8],[1510,'cottage',1]])fadeHouse(m,at(x),base,t,s);for(let x of [285,970,1410,1790])sceneTree(at(x),base,.9);for(let x of [480,900,1660])sceneFence(at(x),base,5);let x=at(170);sceneBox(x-110,base-19,180,19,'#e0c39d','#b58e68',5);for(let i=0;i<6;i++)sceneBox(x-105+i*30,base-28,7,35,'#d8bd93','#aa8867',2);sceneLamp(x-90,base)}else{for(let i=0;i<8;i++){let x=at(150+i*280);sceneTree(x,base,.9+(i%3)*.1);dune(x+100,base,1);shell(x+50,base-4,i);beachGrass(x+80,base,1)}tidePool(at(650),base-8,1);tidePool(at(1750),base-8,1.2)}g.restore()}
function retreatBG(theme){
  const coast=theme==='coast',oasis=theme==='oasis';
  const at=x=>x-camX, base=GROUND-4;
  g.save();
  const sky=g.createLinearGradient(0,0,0,H);
  sky.addColorStop(0,coast?'#b6dfe7':oasis?'#eed2a3':'#c5cbe2');
  sky.addColorStop(1,coast?'#f9ebd0':oasis?'#fff2ce':'#ffd8ad');
  g.fillStyle=sky;g.fillRect(0,0,W,H);
  cozyEllipse(g,at(930),108,38,38,'#fff3cb');
  if(coast){
    g.fillStyle='#8abfc5';g.fillRect(0,298,W,base-298);
    for(let i=0;i<21;i++)isleWave(((i*89-camX*.22+tk*.22)%1300+1300)%1300-80,307+(i*19)%128,22);
  }else if(oasis){
    hills('#dfbf8c',.14,324,68,1,1);
    hills('#d8ae7d',.28,365,45,1,1);
    for(const x of [375,1020,1240])palm(at(x),base,1,true);
    cozyEllipse(g,at(1020),base-6,133,21,'#8ebbb5');
  }else{
    for(let i=0;i<4;i++)sceneMount(at(145+i*370),390,250,118+i%3*40,['#abaec1','#a5a9b9','#999eb3'][i%3]);
    for(const x of [355,476,1050,1180,1300])sceneTree(at(x),base,.72,'#819b83','#adbea0');
  }
  const x=at(740);
  if(oasis){
    sceneShape([[x-205,base],[x-172,base-64],[x-87,base-169],[x+90,base-169],[x+176,base-64],[x+205,base]],'#c69f78');
    sceneShape([[x-179,base],[x-84,base-162],[x+84,base-162],[x+179,base]],'#efd6ad');
    sceneBox(x-88,base-117,176,117,'#a6806b','#6f594c',[47,47,3,3]);
    sceneBox(x-110,base-12,220,12,'#c58678','#a76961',7);
    sceneLamp(x+119,base);
  }else if(coast){
    sceneBox(x-238,base-12,476,12,'#d6b58c','#af8864',6);
    sceneBox(x-164,base-146,328,134,'#fff2d6','#dbc4a4',12);
    sceneShape([[x-189,base-140],[x-110,base-186],[x+110,base-186],[x+189,base-140]],'#a88b7d');
    sceneBox(x-177,base-150,354,13,'#caac8e','#a78b77',6);
    sceneWindow(x-132,base-122,109,76);
    sceneWindow(x+23,base-122,109,76);
    sceneBox(x-16,base-82,32,70,'#c3a07f','#92765d',[12,12,3,3]);
  }else{
    // Wide timber lodge with a panoramic window and a covered terrace.
    sceneBox(x-225,base-13,450,13,'#d2aa83','#997555',5);
    for(let i=0;i<13;i++)sceneBox(x-212+i*33,base-11,2,9,'#ba906c','#9e775a',1);
    sceneBox(x-183,base-152,366,139,'#f1dbb8','#c1a183',9);
    for(const dx of [-171,171])sceneBox(x+dx-6,base-150,12,137,'#bb9272','#8f6b56',3);
    // 대칭 박공지붕: 굴뚝은 지붕 뒤에서 솟고, 앞면에 지붕널 줄
    sceneBox(x+104,base-244,24,74,'#b7957d','#846558',4);sceneBox(x+100,base-248,32,8,'#dcc0a2','#9b7660',3);
    sceneShape([[x-226,base-150],[x,base-240],[x+226,base-150]],'#3f3534');
    sceneShape([[x-206,base-156],[x,base-229],[x+206,base-156]],'#5a4a47');
    g.strokeStyle='rgba(30,22,20,.35)';g.lineWidth=1.3;for(let i=1;i<4;i++){const y=base-229+i*18,hw=206*(i*18)/73;g.beginPath();g.moveTo(x-hw,y);g.lineTo(x+hw,y);g.stroke()}
    sceneBox(x-230,base-156,460,12,'#6e5a52','#3c2f2b',5);
    // The glass reflects the flat-topped mountain and the warm sky.
    sceneBox(x-148,base-128,235,82,'#97765f','#765848',[11,11,5,5]);
    sceneBox(x-140,base-120,219,66,'#ffe5b1','#d9a584',[6,6,2,2]);
    sceneShape([[x-138,base-69],[x-111,base-81],[x-88,base-104],[x-12,base-103],[x+32,base-80],[x+77,base-69],[x+77,base-56],[x-138,base-56]],'#9c909b');
    for(const dx of [-67,5])sceneBox(x+dx,base-121,5,69,'#bd9475','#86644f',2);
    sceneBox(x-153,base-55,245,10,'#c79873','#976e55',4);
    sceneBox(x+101,base-112,54,99,'#bd9672','#8c644d',[15,15,3,3]);
    sceneBox(x+111,base-101,33,42,'#ffe8b9','#d3a07c',[9,9,3,3]);
    cozyEllipse(g,x+140,base-43,2.7,2.7,'#ffe0a0');
    neonSign('cup',x+128,base-128);
    for(const dx of [-157,94]){
      sceneBox(x+dx,base-142,4,14,'#a37a58','#735748',2);
      cozyEllipse(g,x+dx+2,base-126,15,16,'rgba(255,213,129,.30)');
      sceneBox(x+dx-4,base-130,12,11,'#ffedb3','#d4a568',4);
    }
  }
  const y=base-7, tables=coast?[x+195]:oasis?[x+29]:[x-90,x+28];
  for(const table of tables){
    sceneBox(table-32,y-32,64,8,'#d6ae82','#a8805d',4);
    sceneBox(table-24,y-24,6,24,'#b38b6a','#86664f',2);
    sceneBox(table+18,y-24,6,24,'#b38b6a','#86664f',2);
    for(const offset of [-13,13]){
      cozyEllipse(g,table+offset,y-33,9,2.5,'#efdfc1');
      sceneBox(table+offset-5,y-40,10,7,'#fff2d7','#d5b98f',[2,2,4,4]);
    }
    for(const offset of [-46,46])sceneBox(table+offset-9,y-15,18,15,'#c4a17f','#987454',4);
  }
  g.restore();
}

function skyBG(){g.save();const z=g.createLinearGradient(0,0,0,H);z.addColorStop(0,'#bfe1f6');z.addColorStop(.6,'#e9f3fb');z.addColorStop(1,'#fff3e0');g.fillStyle=z;g.fillRect(0,0,W,H);
  g.globalAlpha=.35;for(const[r,col]of[[310,'#f4a3a3'],[298,'#f7c08f'],[286,'#f6e18f'],[274,'#bfe3a2'],[262,'#a7d3f0'],[250,'#a9b4e8'],[238,'#cbb0ea']]){g.strokeStyle=col;g.lineWidth=12;g.beginPath();g.arc(620-camX*.1,470,r,Math.PI*1.05,Math.PI*1.95);g.stroke()}g.globalAlpha=1;
  const sx=820-camX*.05;g.fillStyle='rgba(255,240,190,.5)';for(let i=0;i<10;i++){const a=i*.63+tk*.002;g.beginPath();g.moveTo(sx,90);g.lineTo(sx+Math.cos(a)*600,90+Math.sin(a)*600);g.lineTo(sx+Math.cos(a+.12)*600,90+Math.sin(a+.12)*600);g.fill()}
  cozyEllipse(g,sx,90,42,42,'#fff4cb');
  for(let i=0;i<9;i++)cloud(((i*300-camX*.2-tk*.12)%2700+2700)%2700-150,70+(i%3)*45,.9+(i%2)*.3);
  for(let i=0;i<14;i++){const x=i*130-camX*.6;cozyEllipse(g,x,GROUND-10,90,34,'#ffffff');cozyEllipse(g,x+60,GROUND-24,60,30,'#f6fbff')}
  g.restore()}
function skyFloorBG(theme){
  const {top,bottom}=SKY_FLOOR_THEMES[theme];
  g.save();
  const gradient=g.createLinearGradient(0,0,0,H);
  gradient.addColorStop(0,top);gradient.addColorStop(1,bottom);
  g.fillStyle=gradient;g.fillRect(0,0,W,H);
  if(theme===4){
    const moon=680-camX*.08;
    cozyEllipse(g,moon,100,38,38,'#fff2cd');
    cozyEllipse(g,moon+14,89,33,33,'#8681b6');
    g.fillStyle='#fff2cd';
    for(let i=0;i<25;i++)star((i*127)%W-camX*.06,44+(i*63)%225,2+i%3);
  }else{
    cozyEllipse(g,730-camX*.08,theme===3?225:92,theme===3?68:36,theme===3?68:36,'#fff2c8');
  }
  for(let i=0;i<6;i++)cloud(i*215-60-camX*.25,132+(i%3)*49,.75+i%2*.26);
  if(theme===1){
    hills('#aed0aa',.18,371,70,1,false);
    for(let i=0;i<11;i++)flowerPatch(i*105-camX*.42,393-i%3*15,1.2);
  }else if(theme===2){
    hills('#99bdb9',.2,362,95,2,false);
    for(const offset of [200,625,960]){
      const x=offset-camX*.26;
      sceneShape([[x-47,257],[x+48,257],[x+27,355],[x-28,355]],'#87aaa5');
      for(let j=0;j<5;j++)cozyEllipse(g,x-21+j*10,306,7,54,j%2?'#ddf4ed':'#b6e5df');
      cozyEllipse(g,x,360,37,10,'#e8f9f3');
    }
  }else if(theme===3){
    hills('#dba899',.18,383,105,2,false);
    hills('#c78fa0',.33,429,81,4,false);
  }
  for(let i=0;i<12;i++)cozyEllipse(g,i*108-camX*.48,GROUND-11,72,22,theme===4?'#cac5e5':'#fff9ef');
  g.restore();
}
function skyPlatform(p,theme){
  const {rim,edge,base}=SKY_FLOOR_THEMES[theme];
  g.fillStyle=base;g.strokeStyle=edge;g.lineWidth=2;
  rr(g,p.x+2,p.y+3,p.w-4,20,[3,3,11,11]);g.fill();g.stroke();
  g.fillStyle=rim;rr(g,p.x,p.y-3,p.w,11,6);g.fill();g.stroke();
  g.fillStyle='rgba(255,255,255,.50)';
  rr(g,p.x+6,p.y-1,p.w-12,2,1);g.fill();
}
function busanBG(m){
 g.save();const z=g.createLinearGradient(0,0,0,H);z.addColorStop(0,'#a9d8e5');z.addColorStop(.65,'#e3eee2');z.addColorStop(1,'#fff0d8');g.fillStyle=z;g.fillRect(0,0,W,H);
 cozyEllipse(g,780-camX*.04,85,38,38,'#fff4cb');for(let i=0;i<6;i++)cloud(((i*390-camX*.12-tk*.15)%2340+2340)%2340-150,55+i%3*33,.85);
 const at=(x,p=.3)=>x-camX*p,base=GROUND-4;
 for(let i=0;i<5;i++)sceneMount(at(i*440+80,.13),325,260,110+i%3*35,'#b0c9b4');
 if(m.safe){for(let i=0;i<22;i++){let x=at(30+i*88,.25),y=305-(i%5)*19;sceneBox(x,y-38,64,38,['#f5dbb5','#b9d9d1','#efc0b5','#d7d1e8'][i%4],'#d1bda5',4);sceneShape([[x-4,y-36],[x+32,y-59],[x+68,y-36]],['#b9857a','#86a7a5','#a4a1ba'][i%3]);sceneWindow(x+13,y-29,13,17);sceneWindow(x+38,y-29,13,17)}}
 let sea=g.createLinearGradient(0,312,0,base);sea.addColorStop(0,'#b5e1dc');sea.addColorStop(1,'#75b9cf');g.fillStyle=sea;g.fillRect(0,312,W,base-312);
 for(let i=0;i<26;i++)isleWave(((i*117-camX*.27+tk*.4)%1300+1300)%1300-100,325+i*29%105,20);isleBirds();
 // Gwangan suspension bridge: twin towers, curved cables and deck.
 const bx=at(540,.20);g.strokeStyle='#e9e5d5';g.lineWidth=4;g.beginPath();g.moveTo(bx-390,354);g.quadraticCurveTo(bx-260,350,bx-190,230);g.quadraticCurveTo(bx,410,bx+190,230);g.quadraticCurveTo(bx+260,350,bx+390,354);g.stroke();
 for(let i=-360;i<=360;i+=30){let d=Math.abs(i),y=d<=190?320-90*(d/190)**2:230+124*((d-190)/200);g.strokeStyle='#e9e5d5';g.lineWidth=1.6;g.beginPath();g.moveTo(bx+i,y);g.lineTo(bx+i,354);g.stroke()}
 for(let dx of [-190,190]){sceneBox(bx+dx-12,220,10,162,'#fff4df','#b9c8c7',3);sceneBox(bx+dx+8,220,10,162,'#fff4df','#b9c8c7',3);sceneBox(bx+dx-12,248,30,8,'#fff4df','#b9c8c7',2)}sceneBox(bx-410,352,820,9,'#e8dfcb','#b0b9b5',3);
 if(m.safe){for(let [x,t,k] of [[310,'cottage',.78],[760,'hall',.8],[1200,'cottage',.85],[1660,'city',.65]])fadeHouse(m,at(x,.82),base,t,k);for(let i=0;i<7;i++){let x=at(150+i*310,.84);sceneLamp(x,base);sceneFence(x+30,base,4);for(let j=0;j<4;j++)bloom(x+40+j*13,base-12,5,j%2?'#f6c7bd':'#ffe2a5')}}
 else {for(let i=0;i<9;i++){let x=at(140+i*280,.8);dune(x,base,1);beachGrass(x+45,base,1);shell(x+80,base-4,i);if(i%2===0){sceneTree(x+130,base,.82,'#7fae9a','#bed5a3')}}tidePool(at(650,.8),base-8,1);tidePool(at(1750,.8),base-8,1.2)}
 g.restore();
}

function biryongTower(x,y){
 g.save();g.translate(x,y);sceneBox(-52,-8,104,8,'#ece8dc','#b8bbae',2);sceneBox(-38,-15,76,7,'#f0ede2','#c5c8bc',2);
 sceneShape([[12,-15],[20,-20],[20,-187],[12,-183]],'#a8b3b0');sceneBox(-12,-184,24,169,'#f4f1e6','#c2c9c5',1);
 g.strokeStyle='#b9c0b8';g.lineWidth=1;for(let i=1;i<9;i++){g.beginPath();g.moveTo(-12,-15-i*18);g.lineTo(12,-15-i*18);g.stroke()}
 g.translate(0,-184);g.lineCap='round';g.lineJoin='round';
 const line=(pts,col,w)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)g.lineTo(...pts[i]);g.stroke()};
 g.strokeStyle='#5d7361';g.lineWidth=9;g.beginPath();g.moveTo(-54,-29);g.bezierCurveTo(-36,-11,-15,8,7,-4);g.bezierCurveTo(35,-17,15,-38,14,-48);g.stroke();
 g.strokeStyle='#a1a080';g.lineWidth=3;g.beginPath();g.moveTo(-53,-30);g.bezierCurveTo(-30,-12,-13,3,7,-7);g.bezierCurveTo(28,-18,15,-37,14,-48);g.stroke();
 sceneShape([[-2,-12],[-35,-42],[-14,-30],[-9,-33],[-25,-49],[5,-34],[13,-20]],'#627b68');
 sceneShape([[8,-14],[42,-34],[33,-19],[49,-23],[24,-7]],'#6e8068');
 line([[-24,-9],[-39,-24],[-57,-28]],'#657761',4);line([[16,-17],[36,-27],[42,-40]],'#657761',4);
 for(const a of [-1,1]){line([[42,-40],[42+a*5,-44]],'#657761',2);line([[-57,-28],[-57+a*5,-33]],'#657761',2)}
 cozyEllipse(g,14,-49,7,5,'#637763');sceneShape([[8,-50],[4,-55],[13,-54],[20,-60],[20,-50],[25,-47],[17,-45]],'#637763');cozyEllipse(g,18,-50,1.4,1.4,'#e8c574');g.restore();
}
function campusArchitecture(x,y,type,scale=1){
 g.save();g.translate(x,y);g.scale(scale,scale);
 const block=(x,y,w,h,a,b)=>sceneBox(x,y,w,h,a,b,3);
 const windows=(x,y,w,h,n,r)=>{for(let j=0;j<r;j++)for(let i=0;i<n;i++)sceneWindow(x+i*w/n,y+j*h/r,w/n-8,h/r-8)};
 const glass=(x,y,w,h,n,r)=>{block(x,y,w,h,'#c6e3e7','#79a8bc');g.strokeStyle='#e5efeb';g.lineWidth=2;for(let i=1;i<n;i++){g.beginPath();g.moveTo(x+i*w/n,y);g.lineTo(x+i*w/n,y+h);g.stroke()}for(let i=1;i<r;i++){g.beginPath();g.moveTo(x,y+i*h/r);g.lineTo(x+w,y+i*h/r);g.stroke()}};
 switch(type){
 case 'brick':block(-130,-110,260,110,'#d8a18b','#b77d6d');block(-140,-116,280,10,'#e4c6a8','#aa8e7f');windows(-120,-98,240,74,7,3);block(-19,-37,38,37,'#9caeb0','#718b95');break;
 case 'inhaMain':block(-155,-100,310,100,'#f2eee0','#c6c9c2');glass(-150,-94,42,87,3,5);glass(108,-94,42,87,3,5);glass(-102,-88,204,75,8,4);for(let i=0;i<9;i++)block(-104+i*25,-94,5,94,'#f6f0e4','#c4c7be');block(-158,-105,316,9,'#f2eee0','#bfc6bd');break;
 case 'glass':block(-128,-128,256,128,'#e1e7e2','#a7b8bc');glass(-120,-119,240,105,9,5);block(-135,-136,270,9,'#d9e7e0','#8eabb1');block(-20,-42,40,42,'#b0d7d8','#6f9ca8');break;
 case 'research':block(-135,-91,270,91,'#e4e3d8','#abb9b6');block(-72,-146,140,146,'#d4ddd7','#9faeae');glass(-62,-136,120,108,5,5);windows(-125,-80,48,76,2,3);windows(76,-80,48,76,2,3);break;
 case 'engineering':block(-112,-172,224,172,'#bdc8cc','#879ba5');glass(-100,-160,200,132,6,6);for(let i=0;i<3;i++)block(-111+i*72,-169,8,169,'#e0ded4','#a9b3b3');block(-118,-178,236,8,'#d0d8d8','#879ba5');break;
 case 'terrace':for(let i=0;i<3;i++){let xx=-144+i*58,hh=75+i*38;block(xx,-hh,170-i*25,hh,'#e3cfc0','#b8aaa9');glass(xx+10,-hh+12,150-i*25,30,5,1)}break;
 case 'stone':block(-135,-105,270,105,'#d5d6c5','#a6afaa');block(-42,-143,84,143,'#e4e0d0','#a8b2ab');windows(-124,-93,75,70,3,2);windows(49,-93,75,70,3,2);sceneWindow(-20,-125,40,58);block(-20,-48,40,48,'#94aaa5','#6d8786');break;
 case 'traditional':block(-126,-92,252,92,'#f2e4ca','#c5ad91');sceneShape([[-142,-91],[-111,-110],[0,-143],[111,-110],[142,-91],[0,-101]],'#718c86');windows(-113,-82,226,70,6,2);break;
 }
 g.restore();
}

function inhaLakeBG(){
 const base=GROUND-12, at=(x,f)=>x-camX*f;
 g.save();sceneBox(0,0,W,H,'#b9dfea','#fff3db',0);
 cozyEllipse(g,780-camX*.04,78,38,38,'#fff4c9');
 for(let i=0;i<7;i++)cloud(at(100+i*380,.12),65+i%3*30,.8);
 for(let i=0;i<9;i++)sceneMount(at(i*330,.18),310,270,95+i%3*18,'#c0d6ba');
 for(let i=0;i<8;i++){let x=at(180+i*360,.32);campusArchitecture(x,309,i%3===0?'inhaMain':'brick',.83);sceneTree(x-100,312,.73);sceneTree(x+110,312,.78);}
 g.beginPath();g.moveTo(0,305);for(let x=0;x<=W;x+=20)g.lineTo(x,306+7*Math.sin((x+camX*.32)/130));g.lineTo(W,base);g.lineTo(0,base);g.closePath();g.fillStyle='#d4dca9';g.fill();
 biryongTower(at(610,.32),319);
 // Inkyung Lake: broad water basin behind the playable path.
 g.save();g.beginPath();g.moveTo(0,323);for(let x=0;x<=W;x+=15)g.lineTo(x,326+9*Math.sin((x+camX*.4)/150));g.lineTo(W,429);for(let x=W;x>=0;x-=15)g.lineTo(x,428+8*Math.sin((x+camX*.4)/180));g.closePath();g.clip();
 sceneBox(0,310,W,140,'#a9d9d5','#75b6c6',0);
 for(let i=0;i<9;i++){let x=at(80+i*170,.32);g.globalAlpha=.18;cozyEllipse(g,x,348,17,27,'#709d83');g.globalAlpha=1;}
 for(let i=0;i<42;i++){let x=((i*137-camX*.4+tk*.23)%1100+1100)%1100-70;cozyEllipse(g,x,331+i*23%100,9+i%4*5,1.3,'#e3f6ea');}
 for(let i=0;i<3;i++){let x=((140+i*310-camX*.35+tk*.12)%1100+1100)%1100-70,y=375+i*15;cozyEllipse(g,x,y,12,3,'#a1c8c6');cozyEllipse(g,x,y-4,7,4,'#fff3d8');cozyEllipse(g,x+5,y-8,3.5,3.5,'#fff3d8');cozyEllipse(g,x+9,y-7,2.5,1.4,'#e8ae6d');}
 g.restore();
 sceneBox(0,445,W,16,'#f4e6c9','#d7c5a5',0);
 for(let i=0;i<9;i++){let x=at(125+i*310,.8);if(x<-180||x>W+180)continue;sceneTree(x,base,.85,i%3===0?'#d4a3b2':'#84b48b',i%3===0?'#f3cbd0':'#c8dfa4');sceneFence(x+45,base-17,4);sceneLamp(x+120,base);for(let j=0;j<4;j++)bloom(x+35+j*16,base-4,4,j%2?'#f5bdc5':'#ffe3a0');}
 g.restore();
}
// Campus-specific storybook landmarks; stylized rather than architectural replicas.
function landmarkBuilding(x,y,w,h,cols,rows){sceneBox(x-w/2,y-h,w,h,'#fff0d9','#c9b8a4',7);for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)sceneWindow(x-w/2+12+i*(w-20)/cols,y-h+12+j*(h-19)/rows,(w-20)/cols-8,(h-19)/rows-8);sceneBox(x-w/2-5,y-h-6,w+10,10,'#d7e0d4','#91aba4',4)}
function observationTower(x,y){
 g.save();g.translate(x,y);cozyEllipse(g,0,2,65,11,'#a7b59a');
 const outline=()=>{g.beginPath();g.moveTo(-44,0);g.bezierCurveTo(-26,-74,-17,-135,-25,-181);g.quadraticCurveTo(-29,-215,-43,-254);g.quadraticCurveTo(0,-269,43,-254);g.bezierCurveTo(18,-171,16,-103,44,0);g.closePath()};
 outline();let z=g.createLinearGradient(-45,0,45,0);z.addColorStop(0,'#9eb5b2');z.addColorStop(.3,'#637f88');z.addColorStop(.7,'#465d6b');z.addColorStop(1,'#829a9f');g.fillStyle=z;g.fill();g.save();g.clip();
 for(let i=-4;i<=4;i++){let q=i/4;g.beginPath();g.moveTo(q*44,0);g.bezierCurveTo(q*26,-74,q*17,-135,q*25,-181);g.quadraticCurveTo(q*29,-215,q*43,-254);g.strokeStyle=i%2?'#a6b9b7':'#405a66';g.lineWidth=1.6;g.stroke()}
 for(let h=17;h<255;h+=20){g.strokeStyle='#a5bab9';g.globalAlpha=.6;g.beginPath();g.moveTo(-47,-h);g.quadraticCurveTo(0,-h+5,47,-h);g.stroke()}g.restore();outline();g.strokeStyle='#526b74';g.lineWidth=2;g.stroke();cozyEllipse(g,0,-254,43,7,'#82969a');sceneBox(-11,-25,22,25,'#b6d6d5','#577887',3);g.restore();
}
function aerospaceCenter(x,y){g.save();g.translate(x,y);cozyEllipse(g,0,3,177,12,'#bdc9ae');
 sceneShape([[126,-170],[164,-151],[164,0],[126,0]],'#a9b7b1');sceneBox(-151,-175,279,175,'#f2eee0','#c6c5b6',5);
 g.save();g.beginPath();g.moveTo(-151,-164);g.quadraticCurveTo(-12,-178,128,-149);g.lineTo(128,-43);g.quadraticCurveTo(-10,-65,-151,-55);g.closePath();g.clip();let z=g.createLinearGradient(-151,-170,128,-45);z.addColorStop(0,'#b9e9e6');z.addColorStop(.5,'#82bec8');z.addColorStop(1,'#609aa9');g.fillStyle=z;g.fillRect(-155,-180,290,140);g.strokeStyle='#527f8a';g.lineWidth=1.5;for(let i=-151;i<135;i+=24){g.beginPath();g.moveTo(i,-180);g.lineTo(i,-40);g.stroke()}for(let i=0;i<5;i++){g.beginPath();g.moveTo(-151,-164+i*26);g.quadraticCurveTo(-12,-178+i*26,128,-149+i*26);g.stroke()}g.restore();
 sceneShape([[-155,-174],[-10,-186],[132,-159],[132,-150],[-10,-176],[-155,-164]],'#e8e5d6');for(let i=0;i<6;i++)sceneWindow(-137+i*45,-36,18,25);sceneBox(-27,-41,54,41,'#9ecbd0','#537d87',2);g.strokeStyle='#f7f2df';g.lineWidth=2;g.beginPath();g.moveTo(0,-40);g.lineTo(0,0);g.stroke();sceneShape([[-51,-47],[37,-47],[55,-39],[-65,-39]],'#6d969e');sceneBox(-62,-39,4,39,'#aab6ae','#798f90',1);sceneBox(48,-39,4,39,'#aab6ae','#798f90',1);sceneBox(-56,0,110,6,'#ddd6c5','#b9b8aa',2);g.restore()}
function hangarBuilding(x,y){g.save();g.translate(x,y);cozyEllipse(g,0,2,175,10,'#bdc9ae');sceneShape([[145,-101],[175,-85],[175,0],[145,0]],'#aabbbd');sceneBox(-145,-100,290,100,'#e9e8df','#b7c8ca',4);g.beginPath();g.moveTo(-153,-97);g.quadraticCurveTo(0,-190,153,-97);g.closePath();g.fillStyle='#94b2ba';g.fill();g.strokeStyle='#789ba4';g.lineWidth=3;g.stroke();sceneBox(-117,-88,234,88,'#77949f','#526f79',3);for(let i=0;i<8;i++)sceneBox(-113+i*29,-84,27,81,'#b4c9cd','#91aab2',2);for(let j=0;j<4;j++)sceneBox(-115,-78+j*19,230,2,'#d2dede','#9eb5bd',0);sceneBox(-144,-30,19,30,'#c4d9d7','#7c9da3',2);sceneBox(125,-30,19,30,'#c4d9d7','#7c9da3',2);g.restore()}
function tableMountainLandmark(x,y,s=1){
 g.save();g.translate(x,y);g.scale(s,s*1.55);
 // Panorama normalized to a 920px width: reference's flat summit and distinct low right ridge.
 const ridge=[[-460,0],[-429,-8],[-399,-17],[-365,-30],[-340,-47],[-320,-67],[-292,-76],[-274,-91],[-262,-116],[-247,-114],[-224,-109],[-211,-94],[-192,-93],[-185,-110],[-160,-112],[-115,-111],[-70,-112],[-25,-111],[20,-112],[65,-111],[110,-112],[145,-111],[151,-95],[176,-90],[193,-76],[198,-53],[223,-39],[249,-30],[270,-25],[293,-36],[316,-49],[337,-67],[353,-82],[365,-81],[375,-62],[397,-49],[420,-35],[432,-23],[447,-28],[463,-38],[478,-37],[494,-30],[511,-15],[530,0]];
 const path=()=>{g.beginPath();ridge.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.lineTo(530,95);g.lineTo(-460,95);g.closePath()};
 path();let z=g.createLinearGradient(-120,-125,20,80);z.addColorStop(0,'#a5a5ad');z.addColorStop(.48,'#89949c');z.addColorStop(1,'#b5c5a9');g.fillStyle=z;g.fill();g.save();g.clip();
 const face=g.createLinearGradient(0,-112,0,12);face.addColorStop(0,'#c5c0b6');face.addColorStop(.42,'#a7a4a4');face.addColorStop(1,'#889b99');
 sceneShape([[-185,-112],[150,-112],[165,-77],[190,-52],[160,-45],[135,-58],[100,-37],[73,-49],[41,-30],[12,-45],[-22,-29],[-50,-46],[-78,-34],[-110,-49],[-142,-38],[-170,-67]],face);
 for(let i=0;i<20;i++){let a=-178+i*17+Math.sin(i*7)*5,h=18+(i*31%49);g.beginPath();g.moveTo(a,-109);g.bezierCurveTo(a+5,-90,a-7,-75,a-5,-109+h);g.lineTo(a+5,-109+h+8);g.lineTo(a+10,-109);g.closePath();g.fillStyle=i%3?'rgba(81,93,108,.085)':'rgba(240,228,209,.10)';g.fill()}
 for(let i=0;i<3;i++){g.strokeStyle='rgba(78,91,104,.12)';g.lineWidth=1;g.beginPath();g.moveTo(-180,-95+i*15);for(let a=-170;a<185;a+=12)g.lineTo(a,-95+i*15+Math.sin(a*.06+i)*2);g.stroke()}
 sceneShape([[-420,-9],[-320,-67],[-262,-116],[-247,-114],[-280,-62],[-304,-22],[-350,7]],'rgba(105,115,126,.24)');
 sceneShape([[290,-29],[353,-82],[365,-81],[350,-45],[320,-14],[305,3]],'rgba(228,217,195,.25)');
 sceneShape([[365,-81],[397,-49],[442,-27],[458,-30],[477,-24],[509,-9],[530,0],[470,10],[425,-7],[381,-28]],'rgba(76,93,106,.21)');
 g.restore();g.restore();
}
function snuShaGate(x,y,s=1){
 g.save();g.translate(x,y);g.scale(s,s);
 // Reference silhouette: triangular left span and tall right column with left-facing cap and two right tabs.
 const face=[[-153,0],[-18,-134],[105,-11],[105,-234],[77,-234],[77,-252],[124,-252],[124,-218],[139,-218],[139,-202],[124,-202],[124,-188],[139,-188],[139,-172],[124,-172],[124,0],[101,0],[-18,-108],[-130,0]];
 const poly=(pts,col)=>{g.beginPath();pts.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.fillStyle=col;g.fill()};
 cozyEllipse(g,0,4,168,10,'rgba(95,115,98,.15)');
 poly(face.map(([a,b])=>[a+8,b-5]),'#99978a');
 let z=g.createLinearGradient(-150,-250,140,0);z.addColorStop(0,'#d5cbb5');z.addColorStop(.6,'#b8ad96');z.addColorStop(1,'#a59b87');poly(face,z);
 poly([[-153,0],[-18,-134],[-18,-125],[-143,0]],'#ded4bf');
 poly([[105,-234],[110,-234],[110,-11],[105,-11]],'#d9cdb7');
 g.restore();
}

function campusLandmarkBG(m,c){
 const id=m.bg,base=GROUND-12,at=(x,f=.65)=>x-camX*f;
 const palettes={inu:['#b6dce9','#e2eee2','#a3c5b4'],ynu:['#c7e3e7','#f4edcb','#a3c296'],daeshin:['#c9d9ec','#f7e7d6','#b6c6a2'],kau:['#acd9ea','#e8eee0','#a8bfc0'],kw:['#bfcfe7','#efe5d5','#aebcc1'],snu:['#b6dce5','#e7efd2','#88ae94'],cau:['#d4d5ea','#f4e2d6','#b2c1aa'],pnu:['#b4dce5','#e8efcf','#87ac91']};
 const [sky,haze,far]=palettes[id];g.save();let z=g.createLinearGradient(0,0,0,H);z.addColorStop(0,sky);z.addColorStop(1,'#fff1db');g.fillStyle=z;g.fillRect(0,0,W,H);cozyEllipse(g,790-camX*.04,80,38,38,'#fff4c8');
 for(let i=0;i<6;i++)cloud(at(100+i*390,.12),60+i%3*35,.85);
 for(let i=0;i<8;i++)sceneMount(at(i*350,.18),350,260,(id==='pnu'||id==='snu'?170:80)+i%3*24,far);
 for(let i=0;i<8;i++)sceneMount(at(i*340,.33),415,250,55+i%3*18,haze);
 const x=at(490), x2=at(1430), x3=at(2350);
 function pond(x,y,w,h){cozyEllipse(g,x,y,w+8,h+6,'#c5cda0');cozyEllipse(g,x,y,w,h,'#8dc9c9');for(let i=0;i<9;i++)cozyEllipse(g,x+(i-4)*w/5,y+Math.sin(i+tk*.025)*h*.45,13,1.6,'#e7f6e9')}
 function arch(x,y,w,h){g.save();g.lineCap='round';g.strokeStyle='#b8b4a3';g.lineWidth=17;g.beginPath();g.moveTo(x-w/2,y);g.quadraticCurveTo(x,y-h*2,x+w/2,y);g.stroke();g.strokeStyle='#fff4df';g.lineWidth=12;g.stroke();g.restore()}
 function plane(x,y){g.save();g.translate(x,y);sceneShape([[-85,0],[-30,-8],[-5,-42],[12,-42],[4,-8],[64,-5],[85,4],[65,11],[10,11],[24,38],[9,38],[-20,12],[-72,12]],'#f9f5e7');sceneBox(28,-6,27,8,'#a8d7df','#769dac',4);g.restore()}
 switch(id){
 case 'inu':campusArchitecture(x,base-25,'glass');observationTower(x2,base-18);pond(x3,base-45,110,24);break;
 case 'ynu':pond(x,base-65,145,32);sceneHouse(x2-70,base-35,'hanok',1.1);sceneHouse(x2+90,base-35,'hanok',.85);campusArchitecture(x3,base-25,'traditional');break;
 case 'daeshin':sceneHouse(x,base-30,'chapel',1.45);campusArchitecture(x2,base-30,'brick',.82);sceneTree(x3,base-20,1.3);break;
 case 'kau':aerospaceCenter(x,base-18);hangarBuilding(x2,base-18);plane(x3,base-40);sceneBox(x3-120,base-12,240,12,'#c5c6bd','#a5b1ac',3);break;
 case 'kw':campusArchitecture(x,base-45,'engineering');sceneBox(x2-42,base-50,84,50,'#d9d0bc','#a9a494',5);g.save();g.translate(x2,base-65);sceneShape([[-32,-8],[-18,-28],[18,-28],[32,-8],[20,9],[-24,9]],'#779f94');sceneShape([[0,-22],[9,-65],[32,-78],[43,-65],[23,-53],[19,-19]],'#779f94');sceneShape([[-8,-22],[-52,-86],[-22,-69],[1,-46],[22,-77],[28,-40]],'#8fb3a2');for(let a of [-20,17])sceneShape([[a,0],[a+8,0],[a+4,24],[a-5,24]],'#698e84');g.restore();campusArchitecture(x3,base-25,'research',.85);break;
 case 'snu':snuShaGate(x,base-5,1.12);campusArchitecture(x2,base-30,'research');sceneTree(x3,base-20,1.45);break;
 case 'cau':pond(x,base-65,135,32);g.save();g.translate(x,base-90);g.strokeStyle='#659a91';g.lineWidth=13;g.lineCap='round';g.beginPath();g.moveTo(-38,6);g.bezierCurveTo(-65,-35,40,25,15,-40);g.stroke();cozyEllipse(g,19,-44,14,10,'#75a99a');sceneShape([[14,-50],[13,-67],[22,-53],[30,-66],[31,-49]],'#749e87');g.restore();campusArchitecture(x2,base-35,'terrace');campusArchitecture(x3,base-20,'terrace',.8);break;
 case 'pnu':arch(x,base-35,235,80);sceneBox(x+135,base-105,55,70,'#f6efdf','#ccbfa7',5);campusArchitecture(x2,base-35,'stone');pond(x3,base-65,120,30);break;
 }
 for(let i=0;i<9;i++){let a=at(120+i*310,.84);if(a<-180||a>W+180)continue;if(id==='snu'&&Math.abs(a-x)<205)continue;sceneTree(a,base,.65+(i%3)*.12,id==='ynu'&&i%2?'#c9a3b7':'#84b48b',id==='ynu'&&i%2?'#f2d1da':'#c8dfa4');sceneLamp(a+85,base);for(let j=0;j<4;j++)bloom(a+25+j*15,base-5,3,j%2?'#f4b9c6':'#ffe4a1')}
 g.restore();
}
function campusBG(m,c){if(m.bg==='inha'){inhaLakeBG();return;}campusLandmarkBG(m,c);}

function bg(){
  const m=MAPS[P.map],b=m.bg;
  if(b==='sky'){if(m.retreat)retreatBG(m.retreat.theme);else if(m.theme)skyFloorBG(m.theme);else skyBG();return}
  if(b==='garden'){gardenBG(m);return}
  if(b==='home'){homeBG(m);return}
  if(CAMPUS[b]){campusBG(m,CAMPUS[b]);return}
  if(b==='bsn'){busanBG(m);return}
  if(b==='isle'){islandStory(m);return}
  if(EXPANSION[b]){regionalBG(m,EXPANSION[b]);return}
  if(b==='table'||b==='city'){regionalBG({...m,bg:b==='table'?'uct':'icn'},{colors:b==='table'?['#b5dce5','#fff4db','#b4cbb7','#a2bfa5','#e6b6b9']:['#b6d9e6','#f8e8d6','#bdcbd1','#a5c4b9','#e7b8c0']});return}
  const sk={forest:['#b5dce5','#e0edf0','#fff4db'],village:['#b8dfe4','#e3f0e7','#fff3da'],table:['#9fc8de','#d2e5ed','#fff2db'],city:['#77769e','#c59eb8','#f4c9ae'],wild:['#d9b69b','#efd3a8','#fff0d4'],isle:['#98d8eb','#dff5f0','#fff5e1']}[b];
  const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,sk[0]);gr.addColorStop(.58,sk[1]);gr.addColorStop(1,sk[2]);g.fillStyle=gr;g.fillRect(0,0,W,H);
  if(b==='city'){g.fillStyle='rgba(255,255,255,.8)';for(let i=0;i<40;i++){const x=(i*97-camX*.03)%W,y=(i*53)%200;g.fillRect((x+W)%W,y,2,2)}g.fillStyle='#fff6d6';g.beginPath();g.arc(760-camX*.04,90,30,0,7);g.fill()}
  else{g.fillStyle='rgba(255,250,220,.95)';g.beginPath();g.arc(780-camX*.04,b==='wild'?140:90,40,0,7);g.fill()}
  for(let i=0;i<7;i++){const x=((i*400-camX*.12-tk*.15)%2800+2800)%2800-200,y=50+(i%3)*36;cloud(x,y,1+(i%2)*.3)}
  if(b==='forest'){hills('#b8d9ca',.15,290,90,0,1);hills('#a1c6a4',.3,330,70,2,1);trees('#98c399','#79a68b',.55,300);bushes('#a4c596',.85)}
  else if(b==='wild'){hills('#e6c6a2',.15,300,110,1,1);hills('#d4ab86',.3,350,70,3,1);for(let i=0;i<30;i++){const x=i*170-camX*.6+((i*53)%60);if(x<-40||x>W+40)continue;g.strokeStyle=OLC;g.lineWidth=1.6;g.fillStyle='#9fc18c';for(const[dx,dy,w,h]of[[-8,380,16,90],[-26,400,12,30],[14,394,12,28]]){g.beginPath();g.roundRect(x+dx,dy,w,h,6);g.fill();g.stroke()}}}
  else if(b==='isle'){
    hills('#cae6d4',.06,286,34,1.7,1);
    hills('#b8ddc8',.14,320,52,2.3,1);
    g.fillStyle='rgba(255,255,255,.18)';g.fillRect(0,220,W,10);
    const sea=g.createLinearGradient(0,296,0,GROUND+20);sea.addColorStop(0,'#8be0e7');sea.addColorStop(.45,'#71cfe3');sea.addColorStop(1,'#51abc7');g.fillStyle=sea;g.fillRect(0,300,W,GROUND-282);
    g.fillStyle='rgba(255,255,255,.20)';for(let i=0;i<3;i++)g.fillRect(0,300+i*18,W,2);
    for(let i=0;i<34;i++)isleWave(((i*118-camX*.28+tk*.5)%1400+1400)%1400-140,320+(i*29)%118,16+(i%3)*3);
    for(let i=0;i<6;i++){const x=i*330-camX*.18+(i%2)*40;if(x>-220&&x<W+200)islet(x,288+(i%3)*12,1+(i%2)*.1)}
    for(let i=0;i<18;i++){const x=i*220-camX*.55+(i*53)%70;if(x<-100||x>W+130)continue;palm(x,GROUND-6,i,m.safe)}
    isleBirds();
    if(m.safe)isleVillageScene(); else isleBeachScene();
  }
  else if(b==='village'){hills('#c4dcb1',.15,320,60,1,1);villageHouses(P.map)}
  else if(b==='table'){
    g.fillStyle='#4a90c0';g.fillRect(0,400,W,70);
    const ox=-camX*.2;g.fillStyle='#6f8796';g.strokeStyle='#3a4a55';g.lineWidth=2;g.beginPath();g.moveTo(ox-100,420);g.lineTo(ox+120,260);g.lineTo(ox+160,200);g.lineTo(ox+760,195);g.lineTo(ox+820,240);g.lineTo(ox+960,300);g.lineTo(ox+1100,330);g.lineTo(ox+1300,420);g.fill();g.stroke();
    g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.ellipse(ox+460,198,330,10,0,0,7);g.fill();
    if(m.safe)campus();else{trees('#98c399','#79a68b',.55,300);bushes('#a4c596',.85)}}
  else{
    hills('#a49cc4',.15,340,40,0,0);
    const ox=-camX*.35;for(let i=0;i<40;i++){const x=ox+i*70,h=80+((i*37)%120);if(x<-70||x>W)continue;g.fillStyle=i%2?'#8f87b6':'#a299c6';g.strokeStyle='#6f6894';g.lineWidth=1.6;g.beginPath();g.rect(x,400-h,60,h+70);g.fill();g.stroke();
      g.fillStyle='rgba(255,236,190,.9)';for(let wy=410-h;wy<390;wy+=18)for(let wx=8;wx<52;wx+=16)if((i+wy+wx)%3)g.fillRect(x+wx,wy,6,8)}
    const bx=-camX*.5+600;g.strokeStyle='#efe6ff';g.lineWidth=3;g.beginPath();g.moveTo(bx-400,380);g.lineTo(bx+600,380);g.stroke();
    for(const tx of[bx,bx+300]){g.fillStyle='#efe6ff';g.fillRect(tx-5,250,10,130);g.lineWidth=1.5;for(let k=1;k<7;k++){g.beginPath();g.moveTo(tx,255);g.lineTo(tx-k*22,380);g.moveTo(tx,255);g.lineTo(tx+k*22,380);g.stroke()}}}
}
function isleWave(x,y,w){g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+w*.5,y-5,x+w,y);g.stroke()}
function islet(x,y,s){g.strokeStyle='rgba(98,125,102,.35)';g.fillStyle='#b8d9be';g.lineWidth=1.5;g.beginPath();g.moveTo(x-80*s,y+16*s);g.quadraticCurveTo(x-36*s,y-16*s,x+4*s,y+2*s);g.quadraticCurveTo(x+42*s,y-22*s,x+84*s,y+16*s);g.lineTo(x+92*s,y+22*s);g.lineTo(x-88*s,y+22*s);g.closePath();g.fill();g.stroke();
  g.fillStyle='#8bc198';for(const ox of[-32,10,42]){g.beginPath();g.ellipse(x+ox*s,y+6*s,18*s,12*s,0,0,7);g.fill()}}
function palm(x,y,i,safe){const h=94+(i%3)*18,lean=(i%2?1:-1)*(safe?12:18);g.strokeStyle='#6d4b2a';g.lineWidth=2;g.fillStyle='#c99567';g.beginPath();g.moveTo(x-7,y);g.quadraticCurveTo(x+lean*.25,y-h*.52,x+lean,y-h);g.lineTo(x+lean+8,y-h);g.quadraticCurveTo(x+lean*.28+7,y-h*.48,x+7,y);g.closePath();g.fill();g.stroke();
  const tx=x+lean+4,ty=y-h;for(let k=0;k<7;k++){const a=-Math.PI*.97+k*Math.PI*.32,L=safe?34:42;g.fillStyle=k%2?'#86c28f':'#9cd4a0';g.beginPath();g.moveTo(tx,ty);g.quadraticCurveTo(tx+Math.cos(a)*L*.56,ty+Math.sin(a)*L*.56-12,tx+Math.cos(a)*L,ty+Math.sin(a)*L+8);g.quadraticCurveTo(tx+Math.cos(a)*L*.48,ty+Math.sin(a)*L*.48,tx,ty);g.fill();g.stroke()}
  if(i%2===0){g.fillStyle='#9f6a3b';for(const d of[-6,0,6]){g.beginPath();g.arc(tx+d,ty+6,3.3,0,7);g.fill();g.stroke()}}}
function isleBirds(){g.strokeStyle='rgba(92,119,129,.55)';g.lineWidth=2;for(let i=0;i<4;i++){const bx=((i*170-camX*.08+tk*.45)%1100+1100)%1100-60,by=118+(i%2)*18;g.beginPath();g.moveTo(bx-10,by);g.quadraticCurveTo(bx-4,by-8,bx+2,by);g.quadraticCurveTo(bx+8,by-8,bx+14,by);g.stroke()}}
function isleVillageScene(){
  for(let i=0;i<3;i++){const x=250+i*360-camX*.48;if(x<-210||x>W+210)continue;storyCottage(x,GROUND-118,['#97b7de','#a9c9a4','#e6ba8a'][i%3])}
  chapel(930-camX*.5,GROUND-132);
  pier(118-camX*.68,GROUND-4);
  flowerPatch(706-camX*.6,GROUND-4,1.3);
  flowerPatch(1018-camX*.58,GROUND-4,1.1);
  signPost(612-camX*.62,GROUND-28,'새생활');
  signPost(1280-camX*.6,GROUND-28,'양육');
}
function isleBeachScene(){
  for(let i=0;i<5;i++){const x=250+i*360-camX*.42;if(x<-160||x>W+160)continue;dune(x,GROUND-14,1+(i%2)*.12)}
  for(let i=0;i<6;i++){const x=210+i*310-camX*.55;if(x<-130||x>W+130)continue;beachGrass(x,GROUND-6,1+(i%3)*.1)}
  for(let i=0;i<8;i++){const x=110+i*210-camX*.6;if(x<-90||x>W+90)continue;shell(x,GROUND-8-(i%2)*4,i)}
  tidePool(816-camX*.52,GROUND-10,1.1); tidePool(1560-camX*.52,GROUND-14,.95);
  driftwood(1220-camX*.55,GROUND-14); driftwood(1850-camX*.55,GROUND-12);
}
function storyCottage(x,y,roof){g.strokeStyle='#6d523a';g.lineWidth=2;g.fillStyle='#f8f0df';g.beginPath();g.roundRect(x,y+34,132,84,16);g.fill();g.stroke();
  g.fillStyle=roof;g.beginPath();g.moveTo(x-12,y+42);g.quadraticCurveTo(x+66,y-24,x+144,y+42);g.closePath();g.fill();g.stroke();
  g.fillStyle='rgba(255,255,255,.28)';g.beginPath();g.moveTo(x+18,y+22);g.quadraticCurveTo(x+68,y-8,x+118,y+18);g.lineTo(x+110,y+24);g.quadraticCurveTo(x+68,0,x+24,y+28);g.closePath();g.fill();
  g.fillStyle='#b07b53';g.beginPath();g.roundRect(x+52,y+72,28,46,[12,12,0,0]);g.fill();g.stroke();
  for(const wx of[18,92]){g.fillStyle='#cbe8f3';g.beginPath();g.roundRect(x+wx,y+62,24,20,6);g.fill();g.stroke();g.beginPath();g.moveTo(x+wx+12,y+62);g.lineTo(x+wx+12,y+82);g.moveTo(x+wx,y+72);g.lineTo(x+wx+24,y+72);g.stroke()}
  flowerPatch(x+18,y+119,.7);flowerPatch(x+94,y+119,.7);
}
function chapel(x,y){g.strokeStyle='#6d523a';g.lineWidth=2;g.fillStyle='#fff8ef';g.beginPath();g.roundRect(x,y+26,142,98,16);g.fill();g.stroke();
  g.fillStyle='#9ec1e0';g.beginPath();g.moveTo(x-12,y+34);g.quadraticCurveTo(x+71,y-30,x+154,y+34);g.closePath();g.fill();g.stroke();
  g.fillStyle='#cbe8f3';g.beginPath();g.roundRect(x+52,y+58,38,32,10);g.fill();g.stroke();g.beginPath();g.moveTo(x+71,y+58);g.lineTo(x+71,y+90);g.moveTo(x+52,y+74);g.lineTo(x+90,y+74);g.stroke();
  g.fillStyle='#b48757';g.beginPath();g.roundRect(x+56,y+94,30,30,[12,12,0,0]);g.fill();g.stroke();g.beginPath();g.moveTo(x+71,y+14);g.lineTo(x+71,y+44);g.stroke();g.lineWidth=3;g.beginPath();g.moveTo(x+60,y+26);g.lineTo(x+82,y+26);g.moveTo(x+71,y+16);g.lineTo(x+71,y+36);g.stroke();
  flowerPatch(x+18,y+126,.8);flowerPatch(x+100,y+126,.85);
}
function pier(x,y){g.strokeStyle='#6d523a';g.lineWidth=2;g.fillStyle='#b88961';g.beginPath();g.roundRect(x-10,y-34,168,20,10);g.fill();g.stroke();for(let k=0;k<6;k++){g.fillRect(x+8+k*24,y-14,8,26);g.strokeRect(x+8+k*24,y-14,8,26)}
  for(let k=0;k<3;k++){g.beginPath();g.moveTo(x+18+k*52,y-36);g.lineTo(x+18+k*52,y-64);g.stroke();g.fillStyle='#f8f3e7';g.beginPath();g.moveTo(x+18+k*52,y-62);g.lineTo(x+18+k*52,y-38);g.lineTo(x+36+k*52,y-46);g.closePath();g.fill();g.stroke()}
  g.fillStyle='#f6e7b8';g.beginPath();g.roundRect(x-26,y-48,22,30,9);g.fill();g.stroke();g.fillStyle='#8ac6d8';g.beginPath();g.roundRect(x-21,y-42,12,18,4);g.fill();g.stroke();
}
function flowerPatch(x,y,s){for(let i=0;i<5;i++){const fx=x+i*10*s,fy=y-2-((i*13)%8)*s;g.strokeStyle='#7aa56d';g.lineWidth=1.5;g.beginPath();g.moveTo(fx,fy);g.quadraticCurveTo(fx+1.5*s,fy-10*s,fx,fy-18*s);g.stroke();bloom(fx,fy-18*s,3.6*s,['#f1a9b5','#f7d48b','#fff8ea','#d3b0e5'][i%4])}}
function signPost(x,y,txt){g.strokeStyle='#6d523a';g.lineWidth=2;g.fillStyle='#b88961';g.fillRect(x,y-34,8,34);g.strokeRect(x,y-34,8,34);g.beginPath();g.roundRect(x-18,y-52,56,18,8);g.fill();g.stroke();g.fillStyle='#fff8ef';g.font='12px Jua';g.textAlign='center';g.fillText(txt,x+10,y-39)}
function dune(x,y,s){g.fillStyle='#efd6a6';g.strokeStyle='rgba(122,93,57,.35)';g.lineWidth=1.5;g.beginPath();g.moveTo(x-90*s,y);g.quadraticCurveTo(x-32*s,y-24*s,x+12*s,y-8*s);g.quadraticCurveTo(x+50*s,y-28*s,x+94*s,y);g.lineTo(x+94*s,y+6);g.lineTo(x-90*s,y+6);g.closePath();g.fill();g.stroke()}
function beachGrass(x,y,s){for(let i=0;i<4;i++){const gx=x+i*9*s;g.strokeStyle='#89b788';g.lineWidth=1.8;g.beginPath();g.moveTo(gx,y);g.quadraticCurveTo(gx+2,y-8*s,gx+(i%2?5:-4),y-18*s);g.stroke()}bloom(x+8*s,y-15*s,2.6*s,'#fff3df')}
function shell(x,y,i){g.strokeStyle='#b68974';g.lineWidth=1.4;g.fillStyle=['#f6d8ca','#f0e0ef','#f8e9c1'][i%3];g.beginPath();g.moveTo(x-8,y);g.quadraticCurveTo(x,y-10,x+8,y);g.quadraticCurveTo(x,y+5,x-8,y);g.closePath();g.fill();g.stroke();g.beginPath();for(let k=-5;k<=5;k+=5){g.moveTo(x,y-8);g.lineTo(x+k,y)}g.stroke()}
function tidePool(x,y,s){g.fillStyle='rgba(128,211,223,.65)';g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=2;g.beginPath();g.ellipse(x,y,34*s,16*s,0,0,7);g.fill();g.stroke();g.fillStyle='#fff1d2';g.beginPath();g.arc(x+8*s,y+1*s,3.5*s,0,7);g.fill();g.beginPath();g.moveTo(x-14*s,y+5*s);g.lineTo(x-7*s,y-4*s);g.lineTo(x,y+5*s);g.lineTo(x-12*s,y);g.closePath();g.fill()}
function driftwood(x,y){g.strokeStyle='#8c6f56';g.lineWidth=3;g.beginPath();g.moveTo(x-18,y);g.quadraticCurveTo(x-6,y-7,x+16,y-3);g.stroke();g.lineWidth=2;g.beginPath();g.moveTo(x-6,y-2);g.lineTo(x-13,y-10);g.moveTo(x+2,y-4);g.lineTo(x+8,y-11);g.stroke()}
function cloud(x,y,s){g.fillStyle='#fff';g.strokeStyle='rgba(120,160,190,.5)';g.lineWidth=2;g.beginPath();g.ellipse(x,y,46*s,16*s,0,0,7);g.ellipse(x+30*s,y-10*s,30*s,18*s,0,0,7);g.ellipse(x-26*s,y-6*s,22*s,14*s,0,0,7);g.fill()}
function hills(col,par,base,amp,ph,ol){g.fillStyle=col;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=16){const wx=x+camX*par;g.lineTo(x,base-Math.abs(Math.sin(wx*.004+ph))*amp-Math.sin(wx*.013)*14)}g.lineTo(W,H);g.fill();if(ol){g.strokeStyle='rgba(0,0,0,.12)';g.lineWidth=3;g.stroke()}}
function cozyEllipse(c,x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}
function bloom(x,y,r,col){g.strokeStyle='#77976c';g.lineWidth=1.3;g.beginPath();g.moveTo(x,y+9);g.quadraticCurveTo(x-3,y+3,x,y);g.stroke();for(let k=0;k<5;k++){let a=k*6.283/5;cozyEllipse(g,x+Math.cos(a)*r*.65,y+Math.sin(a)*r*.65,r*.57,r*.57,col)}cozyEllipse(g,x,y,r*.38,r*.38,'#e9ba62')}
function trees(c1,c2,par,base){for(let i=0;i<44;i++){const x=i*142-camX*par+(i*73)%50;if(x<-110||x>W+110)continue;const r=43+i%3*10,y=base-20-(i%4)*13;
  const trunk=g.createLinearGradient(x-12,0,x+14,0);trunk.addColorStop(0,'#9a8067');trunk.addColorStop(.5,'#c1a184');trunk.addColorStop(1,'#9b8069');g.fillStyle=trunk;g.beginPath();g.moveTo(x-13,GROUND);g.bezierCurveTo(x-4,y+90,x-10,y+40,x-5,y);g.lineTo(x+10,y);g.bezierCurveTo(x+5,y+80,x+16,GROUND-20,x+20,GROUND);g.fill();
  g.strokeStyle='#a98b70';g.lineWidth=7;g.beginPath();g.moveTo(x+1,y+95);g.quadraticCurveTo(x-12,y+48,x-38,y+23);g.moveTo(x+2,y+70);g.lineTo(x+40,y+18);g.stroke();
  for(let j=0;j<8;j++){let a=j*6.283/8,xx=x+Math.cos(a)*r*.65,yy=y+Math.sin(a)*r*.45;let grad=g.createLinearGradient(0,yy-r,0,yy+r);grad.addColorStop(0,'#c8dfa4');grad.addColorStop(1,c2);cozyEllipse(g,xx,yy,r*.69,r*.66,grad)}
  for(let j=0;j<9;j++){let xx=x+Math.sin(i*3+j*7)*r*.8,yy=y-12+Math.cos(j*5)*r*.45;cozyEllipse(g,xx,yy,7,3,'rgba(255,249,201,.34)')}
}}
function bushes(c,par){for(let i=0;i<50;i++){const x=i*110-camX*par+(i*37)%40;if(x<-60||x>W+60)continue;for(let j=0;j<4;j++)cozyEllipse(g,x+j*13,GROUND-14-(j%2)*5,19,16,j%2?'#a9c997':'#86b58d');if(i%2===0)bloom(x+15,GROUND-29,4,'#f5c0c5')}}
// 마을 집: 뒷배경 층 없이 가게와 같은 층(앞쪽)에, 가게·포털과 겹치지 않는 자리에만
const VILLAGE_HOUSES={town:[[300,'cottage',1],[830,'chapel',1],[1080,'cottage',.9],[1690,'cottage',1]],sunjang:[[720,'hall',.85],[1610,'cottage',1]]};
function villageHouses(id){for(const [x,t,k] of VILLAGE_HOUSES[id]||[]){const a=x-camX;if(a>-220&&a<W+220)sceneHouse(a,GROUND-4,t,k)}}
function houses(){for(let i=0;i<14;i++){const x=i*230-camX*.6;if(x<-200||x>W+180)continue;g.save();const h=100+i%3*17,y=GROUND-h,w=146,roof=['#c98d87','#9cb4a0','#a99cc6'][i%3];
  g.fillStyle='#e8d7b8';rr(g,x-4,y+4,w+8,h,7);g.fill();let wall=g.createLinearGradient(x,y,x+w,y+h);wall.addColorStop(0,'#fff3d9');wall.addColorStop(1,'#ead4b2');g.fillStyle=wall;rr(g,x,y,w,h,6);g.fill();
  g.fillStyle='#b69a83';rr(g,x+104,y-66,18,55,3);g.fill();g.fillStyle='#e2c7ae';rr(g,x+100,y-69,26,8,3);g.fill();
  g.fillStyle=roof;g.beginPath();g.moveTo(x-16,y+8);g.quadraticCurveTo(x+9,y-14,x+w/2,y-69);g.quadraticCurveTo(x+w-9,y-17,x+w+16,y+8);g.quadraticCurveTo(x+w/2,y+15,x-16,y+8);g.fill();g.strokeStyle='rgba(100,68,65,.17)';g.lineWidth=1.4;for(let j=0;j<4;j++){let yy=y-45+j*14,span=25+j*18;g.beginPath();g.moveTo(x+w/2-span,yy);g.quadraticCurveTo(x+w/2,yy+5,x+w/2+span,yy);g.stroke()}
  g.fillStyle='#b68e72';rr(g,x+56,GROUND-59,35,59,[18,18,2,2]);g.fill();g.fillStyle='#d3ac87';rr(g,x+60,GROUND-55,27,55,[14,14,0,0]);g.fill();cozyEllipse(g,x+81,GROUND-25,2.8,2.8,'#f7df9e');
  for(let wx of [x+12,x+103]){g.fillStyle='#c5a78a';rr(g,wx,y+25,30,36,8);g.fill();g.fillStyle='#b7d9df';rr(g,wx+4,y+29,22,28,5);g.fill();g.strokeStyle='#fff5dd';g.lineWidth=2;g.beginPath();g.moveTo(wx+15,y+30);g.lineTo(wx+15,y+57);g.moveTo(wx+4,y+43);g.lineTo(wx+26,y+43);g.stroke();g.fillStyle='#a97f63';rr(g,wx-2,y+61,34,8,3);g.fill();for(let j=0;j<4;j++)bloom(wx+3+j*8,y+58,4,j%2?'#fff1ca':'#e8a0ab')}
  if(i%4===1){g.fillStyle='#fff3da';rr(g,x+70,y-105,7,28,2);g.fill();rr(g,x+61,y-97,25,7,2);g.fill()}
  for(let j=0;j<5;j++)bloom(x-15+j*8,GROUND-9,4,j%2?'#f2b1bc':'#fff4cb');
g.restore()}}
function campus(){for(let i=0;i<8;i++){const x=i*320-camX*.6;if(x<-260||x>W+60)continue;g.strokeStyle=OLC;g.lineWidth=2;
  g.fillStyle='#efe4c8';g.beginPath();g.rect(x,GROUND-150,220,150);g.fill();g.stroke();g.fillStyle='#d4c39b';for(let k=0;k<6;k++){g.beginPath();g.rect(x+14+k*34,GROUND-130,14,110);g.fill();g.stroke()}
  g.fillStyle='#c2ad80';g.beginPath();g.moveTo(x-10,GROUND-150);g.lineTo(x+110,GROUND-200);g.lineTo(x+230,GROUND-150);g.closePath();g.fill();g.stroke()}}

// ================= 렌더 =================
function star(x,y,r){g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();g.fill()}
function label(txt,x,y,col,sz=14){g.font=sz+'px Jua, sans-serif';g.textAlign='center';const w=g.measureText(txt).width+12;g.fillStyle='rgba(20,24,40,.75)';rr(g,x-w/2,y-sz,w,sz+6,6);g.fill();g.fillStyle=col||'#fff';g.fillText(txt,x,y)}
function tag(txt,x,y,col,bgc){g.font='12px Jua, sans-serif';g.textAlign='center';const w=g.measureText(txt).width+10;g.fillStyle=bgc||'rgba(94,76,66,.76)';rr(g,x-w/2,y,w,17,4);g.fill();g.fillStyle=col||'#fff';g.fillText(txt,x,y+13)}
function ground(m){
  const top=GROUND-4,city=m.bg==='city',x0=Math.max(0,Math.floor(camX/24)*24-24),x1=Math.min(m.w,camX+W+48);
  const dirt=city?['#b3afc2','#958fa8']:m.bg==='wild'?['#d8b48d','#b58f6b']:m.bg==='isle'?['#f5dfb0','#e0bf8a']:m.bg==='sky'?['#ffffff','#e3edf7']:m.bg==='garden'?['#c9b48c','#a8906b']:m.bg==='home'?(HOME_FLOOR[(m.home&&m.home.floor)|0]||HOME_FLOOR[0]):['#c9a485','#a9836a'];
  const gr=g.createLinearGradient(0,top,0,H);gr.addColorStop(0,dirt[0]);gr.addColorStop(1,dirt[1]);g.fillStyle=gr;g.fillRect(x0,top,x1-x0,H-top);
  g.fillStyle='rgba(0,0,0,.14)';for(let x=x0;x<x1;x+=46){g.beginPath();g.ellipse(x+((x*7)%23),top+30+((x*3)%30),7,4,0,0,7);g.fill()}
  if(city){g.fillStyle='#d6d2e2';g.fillRect(x0,top-6,x1-x0,12);g.strokeStyle='#8a84a0';g.lineWidth=2;g.beginPath();g.moveTo(x0,top-6);g.lineTo(x1,top-6);g.stroke();for(let x=x0;x<x1;x+=48){g.beginPath();g.moveTo(x,top-6);g.lineTo(x,top+6);g.stroke()}return}
  if(m.bg==='isle'&&!m.safe){
    g.fillStyle='#f8e8c4';g.strokeStyle='#d8b57a';g.lineWidth=2.5;g.beginPath();g.moveTo(x0,top+10);
    for(let x=x0;x<=x1;x+=14){g.lineTo(x,top-2+Math.sin(x*.22)*1.8);g.lineTo(x+7,top-8+Math.sin(x*.35)*2.2)}
    g.lineTo(x1,top+10);for(let x=x1;x>=x0;x-=16)g.lineTo(x,top+11+Math.sin(x*.16)*2.6);g.closePath();g.fill();g.stroke();
    g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x0,top,x1-x0,2);
    if(m.safe){for(let x=Math.max(24,x0-x0%100+24);x<x1;x+=100){flowerPatch(x,top+6,.55);if(x%200<100)bloom(x+18,top-5,3.2,'#fff7df')}}
    else{for(let x=Math.max(34,x0-x0%120+34);x<x1;x+=120)shell(x,top+2,Math.floor(x/120));for(let x=Math.max(82,x0-x0%180+82);x<x1;x+=180)beachGrass(x,top+11,.7)}
    return
  }
  g.fillStyle='#a8c98a';g.strokeStyle='#79966b';g.lineWidth=2.5;g.beginPath();g.moveTo(x0,top+10);
  for(let x=x0;x<=x1;x+=12){g.lineTo(x,top-2+Math.sin(x*.3)*1.5);g.lineTo(x+6,top-7+Math.sin(x*.7)*2)}
  g.lineTo(x1,top+10);for(let x=x1;x>=x0;x-=16)g.lineTo(x,top+10+Math.sin(x*.21)*3);g.closePath();g.fill();g.stroke();
  g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x0,top,x1-x0,2);
  for(let x=Math.max(30,x0-x0%97+30);x<x1;x+=97){bloom(x,top-9,4,['#e9a4b5','#f5d68c','#fff6df'][x%3]);bloom(x+13,top-5,2.8,'#fff4df')}
}
function platform(x,y,w){
  if(MAPS[P.map].bg==='isle'&&!MAPS[P.map].safe){
    g.strokeStyle='#7a6248';g.lineWidth=2;g.fillStyle='#d5c09b';g.beginPath();g.roundRect(x,y+3,w,24,[0,0,14,14]);g.fill();g.stroke();
    g.fillStyle='rgba(255,255,255,.12)';for(let i=14;i<w-8;i+=34){g.beginPath();g.ellipse(x+i,y+17,6,3,0,0,7);g.fill()}
    g.fillStyle='#98c48f';g.strokeStyle='#6f9a65';g.lineWidth=2.4;g.beginPath();g.roundRect(x-7,y-5,w+14,13,7);g.fill();g.stroke();
    g.fillStyle='#dcedb1';g.fillRect(x+4,y-2,w-8,2.5);
    for(let i=1;i<4;i++){const vx=x+i*w/4,vl=12+((vx*7)%14);g.strokeStyle='#7fb181';g.lineWidth=1.8;g.beginPath();g.moveTo(vx,y+22);g.quadraticCurveTo(vx+6,y+22+vl/2,vx+1,y+22+vl);g.stroke();g.fillStyle='#a8c98a';g.beginPath();g.ellipse(vx+4,y+22+vl,3,2,0,0,7);g.fill()}
    bloom(x+22,y-6,3.2,'#fff4df'); if(w>210)bloom(x+w-28,y-8,3.4,'#f1a9b5');
    return
  }
  g.strokeStyle=OLC;g.lineWidth=2;
  g.strokeStyle='#83a875';for(let i=1;i<4;i++){const vx=x+i*w/4,vl=18+((vx*7)%22);g.lineWidth=2;g.beginPath();g.moveTo(vx,y+20);g.quadraticCurveTo(vx+5,y+20+vl/2,vx,y+20+vl);g.stroke();g.fillStyle='#a8c58c';g.beginPath();g.ellipse(vx+3,y+20+vl,3,2,0,0,7);g.fill()}
  g.strokeStyle=OLC;g.fillStyle='#c5a081';g.beginPath();g.roundRect(x,y+4,w,22,[0,0,12,12]);g.fill();g.stroke();
  g.fillStyle='rgba(0,0,0,.15)';for(let i=12;i<w-6;i+=30){g.beginPath();g.ellipse(x+i,y+16,5,3,0,0,7);g.fill()}
  g.fillStyle='#a8c98a';g.strokeStyle='#79966b';g.lineWidth=2.5;g.beginPath();g.roundRect(x-6,y-4,w+12,12,6);g.fill();g.stroke();
  g.fillStyle='#d4e8ac';g.fillRect(x,y-2,w,2.5);
}
function rope(r){
  if(MAPS[P.map].bg==='isle'&&!MAPS[P.map].safe){g.strokeStyle='#78a46e';g.lineWidth=7;g.beginPath();g.moveTo(r.x,r.top-6);g.lineTo(r.x,r.bot);g.stroke();g.strokeStyle='#a9d28d';g.lineWidth=3.8;g.stroke();
    g.strokeStyle='#78a46e';g.lineWidth=2;for(let y=r.top;y<r.bot;y+=12){g.beginPath();g.moveTo(r.x-5,y+2);g.quadraticCurveTo(r.x,y-2,r.x+5,y+2);g.stroke()}return}
  g.strokeStyle='#8a6a3a';g.lineWidth=7;g.beginPath();g.moveTo(r.x,r.top-6);g.lineTo(r.x,r.bot);g.stroke();g.strokeStyle='#d8b878';g.lineWidth=4;g.stroke();
  g.strokeStyle='#8a6a3a';g.lineWidth=2;for(let y=r.top;y<r.bot;y+=10){g.beginPath();g.moveTo(r.x-3,y);g.lineTo(r.x+3,y+5);g.stroke()}}
function portalFx(po,lk,wp){
  const x=po.x,y=(po.y||GROUND)-46,rx=wp?28:22,ry=wp?52:44;
  const col=lk?'155,155,165':wp?'186,167,245':isPrayerRetreat(po.to)?'210,237,255':po.to==='garden'?'150,214,140':'119,205,249';
  g.save();g.translate(x,y);
  if(!lk){const halo=g.createRadialGradient(0,0,3,0,0,ry);halo.addColorStop(0,`rgba(${col},.19)`);halo.addColorStop(1,`rgba(${col},0)`);g.fillStyle=halo;g.fillRect(-ry,-ry,ry*2,ry*2)}
  for(let i=0;i<3;i++){g.strokeStyle=`rgba(${col},${lk?.30:.20+i*.20})`;g.lineWidth=7-i*2;g.beginPath();g.ellipse(0,0,rx-i*4,ry-i*6,0,0,Math.PI*2);g.stroke()}
  if(!lk){g.strokeStyle='rgba(255,255,255,.76)';g.lineWidth=1.7;g.beginPath();g.ellipse(0,0,rx-4,ry-6,0,tk*.025,tk*.025+2.1);g.stroke();for(let i=0;i<7;i++){const a=tk*.027+i*Math.PI*2/7;g.fillStyle=`rgba(${col},${.45+.30*Math.sin(a+i)})`;g.beginPath();g.arc(Math.cos(a)*(rx+4),Math.sin(a)*(ry+3),1.5+i%2*.7,0,7);g.fill()}}
  g.restore();
}
// ================= 이동 연출: 배 · 기차 · 비행기 =================
let trip=null,pendingTrip=null;
const TRIP_LEN=170;
function startTrip(kind,to,from){clearKeys();trip={kind,to,from,t:0};mode='trip';$('log').style.visibility='hidden'}
function endTrip(){const tr=trip;trip=null;mode='play';$('log').style.visibility='';enterMap(tr.to,tr.from);
  if(tr.kind==='plane'&&!tr.home){say(tr.ticket==='gift'?'sentGift':'sent',mapName(tr.to));unlockCos('pack')}cv.focus()}
function skipTrip(){if(trip&&trip.t>25)trip.t=TRIP_LEN}
addEventListener('keydown',e=>{if(mode==='trip'&&(e.code==='Space'||e.code==='Enter'||e.code==='ArrowUp'||e.code==='Escape')){skipTrip();e.preventDefault()}});
cv.addEventListener('pointerdown',()=>{if(mode==='trip')skipTrip()});
function tripCloud(x,y,s){g.fillStyle='rgba(255,255,255,.92)';g.beginPath();g.ellipse(x,y,46*s,16*s,0,0,7);g.ellipse(x-26*s,y+4*s,26*s,12*s,0,0,7);g.ellipse(x+28*s,y+3*s,30*s,13*s,0,0,7);g.ellipse(x+4*s,y-10*s,24*s,14*s,0,0,7);g.fill()}
function tripSpark(x,y,r,c){g.fillStyle=c||'rgba(255,255,255,.75)';g.beginPath();g.arc(x,y,r,0,7);g.fill()}
function tripHill(col,y,amp,spd,off){g.fillStyle=col;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=20){const yy=y-Math.sin((x+off)*.008*spd)*amp-Math.sin((x+off)*.019*spd)*amp*.35;g.lineTo(x,yy)}g.lineTo(W,H);g.closePath();g.fill()}

function tripStoryTree(x,y,s=1,col='#a9c990'){g.fillStyle='#8c7458';g.fillRect(x-5*s,y-28*s,10*s,30*s);g.fillStyle=col;g.beginPath();g.arc(x,y-42*s,24*s,0,7);g.arc(x-18*s,y-34*s,18*s,0,7);g.arc(x+18*s,y-34*s,18*s,0,7);g.fill();tripSpark(x+8*s,y-48*s,3*s,'rgba(240,248,210,.45)');tripSpark(x-14*s,y-38*s,2.8*s,'rgba(240,248,210,.38)')}
function tripCottage(x,y,s=1,body='#fff4e2',roof='#d48e7b'){g.save();g.translate(x,y);g.scale(s,s);g.strokeStyle='rgba(89,66,56,.24)';g.lineWidth=1.2;g.fillStyle=body;g.beginPath();g.roundRect(-28,-24,56,40,8);g.fill();g.stroke();g.fillStyle=roof;g.beginPath();g.moveTo(-34,-20);g.lineTo(0,-46);g.lineTo(34,-20);g.closePath();g.fill();g.stroke();g.fillStyle='#b9d8e3';g.beginPath();g.roundRect(-20,-14,16,14,4);g.fill();g.stroke();g.beginPath();g.roundRect(6,-14,16,14,4);g.fill();g.stroke();g.fillStyle='#a98c74';g.beginPath();g.roundRect(-5,-4,10,20,4);g.fill();g.stroke();g.restore()}
function tripPier(x,y,w=116){g.fillStyle='#b38b61';g.fillRect(x,y,w,10);g.strokeStyle='rgba(89,66,56,.24)';g.strokeRect(x,y,w,10);for(let i=0;i<Math.floor(w/28);i++){g.fillStyle='#8e7357';g.fillRect(x+8+i*28,y+10,8,18)}}


function tripWater(y){
  const sea=g.createLinearGradient(0,y,0,H);sea.addColorStop(0,'#a7dde6');sea.addColorStop(1,'#69b7cc');g.fillStyle=sea;g.fillRect(0,y,W,H-y);
  g.strokeStyle='rgba(255,255,255,.72)';g.lineWidth=2;
  for(let i=0;i<22;i++){const x=((i*74-tk*1.8)%1120+1120)%1120-80,yy=y+24+(i%6)*24;g.beginPath();g.moveTo(x,yy);g.quadraticCurveTo(x+14,yy-5,x+28,yy);g.stroke()}
  g.strokeStyle='rgba(210,246,255,.45)';g.lineWidth=3;
  for(let i=0;i<10;i++){const x=((i*122-tk*1.1)%1320+1320)%1320-100,yy=y+48+(i%5)*28;g.beginPath();g.moveTo(x,yy);g.quadraticCurveTo(x+26,yy-7,x+52,yy);g.stroke()}
}
function drawTrainWindowView(x,y,w,h,t){
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
  const gy=g.createLinearGradient(0,y,0,y+h);gy.addColorStop(0,'#c7e7f2');gy.addColorStop(1,'#f8f1e2');g.fillStyle=gy;g.fillRect(x,y,w,h);
  g.fillStyle='#c8dfba';g.beginPath();g.moveTo(x,y+h);for(let xx=0;xx<=w+20;xx+=18)g.lineTo(x+xx,y+h-12-Math.sin((xx+t*1.5)*.08)*6);g.lineTo(x+w,y+h);g.closePath();g.fill();
  g.fillStyle='#9fc48d';g.beginPath();g.moveTo(x,y+h);for(let xx=0;xx<=w+20;xx+=16)g.lineTo(x+xx,y+h-6-Math.sin((xx+t*2.8)*.11)*4);g.lineTo(x+w,y+h);g.closePath();g.fill();
  for(let i=0;i<6;i++){const tx=x+((i*46-t*3.2)%260+260)%260-20;tripStoryTree(tx,y+h-2,.42,i%2?'#90b97e':'#a7cc92')}
  g.restore();
}

// Shared village-style vehicle painting: softly shaded surfaces, no dark contour.
function vPaint(top,bottom,y1,y2,edge='rgba(89,66,56,.24)'){
 const gr=g.createLinearGradient(0,y1,0,y2);gr.addColorStop(0,top);gr.addColorStop(1,bottom);g.fillStyle=gr;g.fill();if(edge){g.strokeStyle=edge;g.lineWidth=1.2;g.stroke()}
}
function vBox(x,y,w,h,r,a,b,edge){g.beginPath();g.roundRect(x,y,w,h,r);vPaint(a,b,y,y+h,edge)}
function vGlass(x,y,w,h,r=5){vBox(x,y,w,h,r,'#a9b8ad','#839b99',null);vBox(x+2,y+2,w-4,h-4,Math.max(1,r-2),'#d8eef0','#86b9cb',null);g.fillStyle='rgba(255,255,255,.48)';g.fillRect(x+5,y+4,Math.max(1,w-10),2)}
function drawCozyBoat(x,y,bob=0,scale=1,passenger=false){
 g.save();g.translate(x,y+bob);g.scale(scale,scale);g.lineJoin='round';g.lineCap='round';
 // Cabin sits on the deck; the bow tapers into the water.
 vBox(-49,-59,76,44,9,'#fff3df','#d9c6aa');
 g.beginPath();g.moveTo(-58,-57);g.quadraticCurveTo(-50,-69,-30,-69);g.lineTo(15,-69);g.quadraticCurveTo(29,-67,34,-57);g.closePath();vPaint('#a9c4a6','#789c8c',-69,-57);
 for(const wx of [-40,-15,10])vGlass(wx,-51,19,22,5);
 if(passenger){g.save();g.beginPath();g.roundRect(-13,-49,15,18,3);g.clip();g.translate(-5,-30);g.scale(.36,.36);drawChar(g,0,0,look,1,0,{wear:P.wear});g.restore()}
 g.fillStyle='#b79b7e';g.fillRect(48,-70,3,53);g.beginPath();g.moveTo(51,-69);g.quadraticCurveTo(62,-72,74,-64);g.lineTo(51,-58);g.closePath();vPaint('#f3d58c','#d5ad67',-72,-58,null);
 g.beginPath();g.moveTo(-94,-24);g.quadraticCurveTo(-47,-17,33,-20);g.quadraticCurveTo(75,-22,99,-34);g.quadraticCurveTo(91,-9,72,8);g.quadraticCurveTo(53,17,-58,13);g.quadraticCurveTo(-83,9,-94,-24);g.closePath();vPaint('#d6a781','#a6785c',-32,16);
 g.save();g.clip();g.strokeStyle='rgba(116,76,54,.2)';g.lineWidth=1;for(const yy of [-7,4]){g.beginPath();g.moveTo(-95,yy);g.quadraticCurveTo(15,yy+9,100,yy-8);g.stroke()}g.restore();
 g.strokeStyle='#edcf9e';g.lineWidth=4;g.beginPath();g.moveTo(-91,-23);g.quadraticCurveTo(6,-12,95,-32);g.stroke();
 g.beginPath();g.arc(-63,-12,8,0,7);g.strokeStyle='#fff0db';g.lineWidth=4;g.stroke();g.restore();
}
function drawCozyTrain(x,y,jy=0,scale=1,moving=true){
 g.save();g.translate(x,y+jy);g.scale(scale,scale);g.lineJoin='round';g.lineCap='round';
 vBox(-190,-18,398,13,5,'#9b8c7c','#716b66');
 vBox(-188,-83,196,68,11,'#b6ceaa','#83a68a');
 vBox(-193,-88,206,12,6,'#a9c1a0','#829c85');
 for(let i=0;i<4;i++){const wx=-174+i*43;vGlass(wx,-70,33,29,6);if(moving){g.save();g.beginPath();g.roundRect(wx+3,-67,27,23,3);g.clip();drawTrainWindowView(wx+3,-67,27,23,tk);if(i===1){g.translate(wx+16,-38);g.scale(.48,.48);drawChar(g,0,0,look,1,0,{wear:P.wear})}g.restore()}}
 vBox(-181,-30,182,5,2,'#e3d0a1','#c4ae83',null);
 // locomotive: cab, cylindrical boiler, chimney, lamp.
 vBox(25,-98,68,81,10,'#dba391','#b97560');vBox(20,-103,78,13,6,'#a5bba0','#819786');vGlass(39,-83,37,31,7);
 vBox(88,-67,106,49,21,'#bd9f7d','#96795f');vBox(102,-61,7,37,3,'#e0c79b','#bda37d',null);vBox(160,-61,6,37,3,'#e0c79b','#bda37d',null);
 vBox(166,-88,15,25,4,'#a28c79','#756c64');vBox(161,-92,25,7,3,'#aa9784','#817368');
 g.beginPath();g.arc(195,-43,9,0,7);vPaint('#fff3be','#dcb46e',-52,-34);
 g.beginPath();g.moveTo(192,-20);g.lineTo(218,-8);g.lineTo(192,-8);g.closePath();vPaint('#dfc29a','#bba17c',-20,-8);
 for(const wx of [-152,-32,62,154]){g.beginPath();g.arc(wx,-2,14,0,7);vPaint('#8b8580','#625e5c',-16,12);g.beginPath();g.arc(wx,-2,8,0,7);vPaint('#d8c5a6','#aa957c',-10,6,null);const a=moving?tk*.35:0;g.strokeStyle='#897968';g.lineWidth=1.6;g.beginPath();g.moveTo(wx+Math.cos(a)*6,-2+Math.sin(a)*6);g.lineTo(wx-Math.cos(a)*6,-2-Math.sin(a)*6);g.stroke()}
 g.restore();
}
function drawCozyPlane(x,y,bob=0,rot=0){
 g.save();g.translate(x,y+bob);g.rotate(rot);g.lineJoin='round';g.lineCap='round';
 // conventional passenger aircraft: swept wings, vertical tail, underwing engine.
 g.beginPath();g.moveTo(-103,-9);g.lineTo(-131,-62);g.quadraticCurveTo(-128,-66,-116,-64);g.lineTo(-65,-10);g.closePath();vPaint('#aec6b1','#779d90',-65,-10);
 g.beginPath();g.moveTo(12,-9);g.lineTo(-45,-55);g.lineTo(-73,-55);g.lineTo(-36,-5);g.closePath();vPaint('#d9e2df','#a4bbb9',-55,-5);
 g.beginPath();g.moveTo(-142,-7);g.quadraticCurveTo(-116,-22,-78,-24);g.lineTo(83,-24);g.quadraticCurveTo(122,-24,146,-3);g.quadraticCurveTo(145,10,125,16);g.quadraticCurveTo(94,25,-68,21);g.quadraticCurveTo(-113,19,-142,-7);g.closePath();vPaint('#fff9eb','#d0d7d2',-25,23);
 g.save();g.clip();g.fillStyle='#8fb5aa';g.fillRect(-145,7,290,5);g.restore();
 for(let i=0;i<8;i++)vGlass(-81+i*22,-15,13,15,5);
 g.beginPath();g.moveTo(103,-20);g.quadraticCurveTo(125,-16,136,-5);g.lineTo(107,-7);g.closePath();vPaint('#8bb2bf','#587d91',-20,-5,null);
 g.beginPath();g.moveTo(26,7);g.quadraticCurveTo(33,10,22,17);g.lineTo(-56,63);g.quadraticCurveTo(-63,67,-87,63);g.lineTo(-36,9);g.closePath();vPaint('#eef1e6','#9ebbb6',7,65);
 vBox(-28,24,49,20,10,'#edf0e6','#a7bbb8');g.beginPath();g.ellipse(17,34,5,7,0,0,7);vPaint('#849c9e','#5e777f',27,41,null);
 g.restore();
}

function drawTripBadge(text){g.font='700 30px "Jua","Pretendard",sans-serif';g.textAlign='center';const tw=g.measureText(text).width+64;g.fillStyle='rgba(91,74,60,.58)';g.beginPath();g.roundRect(W/2-tw/2,34,tw,54,26);g.fill();g.fillStyle='#fff0b0';g.fillText(text,W/2,72);g.font='500 15px "Pretendard",sans-serif';g.fillStyle='rgba(70,56,46,.72)';g.fillText(t('tripSkip'),W/2,112)}



function drawTrip(){
  const tr=trip;tr.t++;tk++;const p=tr.t/TRIP_LEN,T=tr.t,k=tr.kind;g.save();
  const sky=g.createLinearGradient(0,0,0,H);
  if(k==='plane'){sky.addColorStop(0,'#a8d8ef');sky.addColorStop(1,'#eef9fb')}else if(k==='train'){sky.addColorStop(0,'#b8deef');sky.addColorStop(1,'#fbf1dd')}else{sky.addColorStop(0,'#abd8e7');sky.addColorStop(1,'#fcf0de')}
  g.fillStyle=sky;g.fillRect(0,0,W,H);
  g.fillStyle='rgba(255,236,174,.88)';g.beginPath();g.arc(820,92,36,0,7);g.fill();
  for(let i=0;i<7;i++){const sp=k==='plane'?3:.65;tripCloud(((i*210-T*sp*(1+i%3*.3))%1280+1280)%1280-160,62+(i*49)%150,k==='plane'?1+(i%2)*.45:.8)}
  if(k==='boat'){
    tripHill('#d9e7cd',286,14,.7,T*1.1);tripHill('#c3dcae',320,20,1.1,T*1.4);
    tripWater(300);
    // left harbor
    g.fillStyle='#d6e2c2';g.beginPath();g.moveTo(0,300);g.quadraticCurveTo(95,264,180,292);g.lineTo(180,320);g.lineTo(0,320);g.closePath();g.fill();g.strokeStyle=OLC;g.stroke();
    tripPier(76,292,116);tripCottage(122,266,.95,'#fbf1df','#d69482');tripStoryTree(42,304,.9,'#9fc88b');
    // right harbor village
    const rv=W-190+p*50;g.fillStyle='#c9dfb8';g.beginPath();g.moveTo(W,300);g.quadraticCurveTo(rv+40,256,rv-44,288);g.lineTo(rv-44,320);g.lineTo(W,320);g.closePath();g.fill();g.stroke();
    tripPier(rv-20,292,126);tripCottage(rv+18,262,1.02,'#fff4e1','#98b697');tripCottage(rv+82,272,.78,'#fff1df','#b3a0d0');tripStoryTree(rv-44,302,.8,'#a8cf92');
    // boat crossing
    const bx=220+(W-440)*p,by=388+Math.sin(T*.08)*4;drawCozyBoat(bx,by,0,1.15,true);
    g.strokeStyle='rgba(255,255,255,.78)';g.lineWidth=4;for(let i=0;i<5;i++){const sx=bx-92-i*20-(T*1.8)%20,sy=by+8+i*4;g.beginPath();g.moveTo(sx,sy);g.quadraticCurveTo(sx+18,sy-8,sx+36,sy);g.stroke()}
    g.lineWidth=3;for(let i=0;i<3;i++){const fx=bx+60+i*10,fy=by-4+i*2;g.beginPath();g.moveTo(fx,fy);g.quadraticCurveTo(fx+10,fy-7,fx+22,fy);g.stroke()}
    g.fillStyle='rgba(255,255,255,.7)';for(let i=0;i<10;i++){g.beginPath();g.arc(bx-80-(i*16+(T*2.4)%18),by+6+(i%3)*3,2+(i%2),0,7);g.fill()}
  }else if(k==='train'){
    tripHill('#d1e6c8',328,28,.7,T*.9);tripHill('#a9d09e',386,24,1.4,T*1.7);
    for(let i=0;i<8;i++){const x=((i*146-T*4.6)%1320+1320)%1320-120;tripStoryTree(x,442,.8,i%2?'#91bb80':'#a6cb90')}
    g.fillStyle='#c5b093';g.fillRect(0,446,W,H-446);
    g.fillStyle='#866349';for(let i=0;i<40;i++){const x=((i*30-T*9)%1200+1200)%1200-60;g.fillRect(x,452,18,8)}
    g.fillStyle='#6d6a87';g.fillRect(0,448,W,4);g.fillRect(0,460,W,4);
    const tx=288,jy=Math.sin(T*.5)*1.2;
    for(let i=0;i<4;i++){const cx=((tx+250-T*1.8-i*58)%600+600)%600+tx-16,r=12+i*6;g.fillStyle=`rgba(255,255,255,${.82-i*.18})`;g.beginPath();g.arc(cx-(T*1.8)%60,316-i*24+jy,r,0,7);g.fill()}
    drawCozyTrain(324,444,jy);

  }else{
    // cozy village airfield + plane ascent
    const ease=1-Math.pow(1-p,1.7),px=210+380*ease,py=402-168*ease-Math.sin(p*Math.PI)*14+Math.sin(T*.06)*3,rot=-.16*Math.sin(Math.PI*p);
    if(p<.52){
      tripHill('#d4e7c9',372,18,.8,T*.35);tripHill('#bbd7ad',414,20,1.1,T*.4);
      g.fillStyle='#d6c2a5';g.fillRect(0,430,W,110);g.fillStyle='#efe1c5';g.fillRect(0,446,W,20);
      g.strokeStyle='rgba(255,255,255,.88)';g.lineWidth=5;for(let i=0;i<6;i++){const sx=76+i*140;g.beginPath();g.moveTo(sx,456);g.lineTo(sx+68,456);g.stroke()}
      tripCottage(112,412,.8,'#fff4e1','#d69786');tripCottage(182,418,.62,'#fdf0de','#98b797');
      tripStoryTree(56,430,.74,'#a5ca90');tripStoryTree(250,434,.65,'#95bc84');
      g.fillStyle='#8fb29a';g.beginPath();g.roundRect(286,392,22,42,8);g.fill();g.fillStyle='#fff3df';g.beginPath();g.roundRect(278,378,38,18,6);g.fill();
    }
    for(let i=0;i<14;i++)tripSpark((i*71+T*3)%W,72+(i*31)%126,(i%3?2:3),'rgba(255,255,255,.58)');
    g.strokeStyle='rgba(93,118,146,.35)';g.setLineDash([8,10]);g.beginPath();g.moveTo(192,414);g.quadraticCurveTo(290,360,412,308);g.quadraticCurveTo(560,242,742,170);g.stroke();g.setLineDash([]);
    // route stars
    g.fillStyle='rgba(255,236,174,.78)';for(let i=0;i<5;i++){const xx=210+i*132,yy=410-i*56;star(xx,yy,4);g.fill()}
    for(let i=0;i<4;i++){g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=3;g.beginPath();g.moveTo(px-152-i*14,py+14+i*4);g.lineTo(px-114-i*18,py+14+i*4);g.stroke()}
    drawCozyPlane(px,py,0,rot);
    const ax=200,bx2=760,ly=470;g.strokeStyle='rgba(61,43,38,.28)';g.setLineDash([6,8]);g.beginPath();g.moveTo(ax,ly);g.lineTo(bx2,ly);g.stroke();g.setLineDash([]);
    g.strokeStyle=OLC;for(const[x,col]of[[ax,'#8eb59a'],[bx2,'#c46f56']]){g.fillStyle=col;g.beginPath();g.arc(x,ly,8,0,7);g.fill();g.stroke()}
    g.font='700 26px "Jua","Pretendard",sans-serif';g.textAlign='center';g.fillStyle='#4d5f7b';g.fillText('✈',ax+(bx2-ax)*Math.min(1,p*1.05),ly+9);
    g.font='600 17px "Pretendard",sans-serif';g.fillStyle='#3d2b26';g.fillText(mapName(tr.orig||'sunjang'),ax,ly+34);g.fillText(mapName(tr.to),bx2,ly+34);
  }
  drawTripBadge(t(k==='boat'?'tripBoat':k==='train'?'tripTrain':tr.home?'tripHome':'tripPlane',mapName(tr.to)));
  const fade=T<14?1-T/14:T>TRIP_LEN-14?(T-(TRIP_LEN-14))/14:0;if(fade>0){g.fillStyle=`rgba(255,250,240,${fade})`;g.fillRect(0,0,W,H)}
  g.restore();
  if(tr.t>=TRIP_LEN)endTrip();
}
function station(x){
 g.save();g.translate(x+26,GROUND-8);g.fillStyle='#b29c83';g.fillRect(-108,5,224,7);g.fillStyle='#8c918c';g.fillRect(-112,3,232,3);for(let i=0;i<9;i++){g.fillStyle='#b39b80';g.fillRect(-104+i*25,8,13,4)}
 drawCozyTrain(0,-4,0,.55,false);g.restore();
}
function boat(x){
 g.save();const y=GROUND-4;
 // compact dock; vessel raised behind the deck edge, rather than sitting on the grass.
 drawCozyBoat(x+14,y-10,Math.sin(tk*.05)*1.1,.72,false);
 vBox(x-64,y-8,134,9,3,'#d3b493','#aa8a6d',null);for(const dx of [-51,45])vBox(x+dx,y,6,12,2,'#b99a7b','#94775d',null);g.restore();
}

function drawShopFront(x,role){
  const salon=role==='salon';
  const trim=salon?'#86aa9a':'#bf827e';
  const pale=salon?'#d9ebe0':'#f1d7d0';
  g.save();
  g.translate(x,GROUND-3);
  // 가게는 사다리꼴(망사르드) 지붕으로 마을 집과 구분
  const roof=salon?'#6f8f84':'#a36a68',roofD=salon?'#5a776d':'#87524f';
  sceneBox(-74,-112,148,112,'#fff3d9','#ead4b2',6);
  sceneShape([[-90,-108],[-66,-166],[66,-166],[90,-108]],roofD);
  sceneShape([[-84,-110],[-62,-162],[62,-162],[84,-110]],roof);
  g.strokeStyle='rgba(40,30,30,.18)';g.lineWidth=1.2;for(let i=1;i<3;i++){const y=-110-i*17.3,hw=84-22*(i*17.3/52);g.beginPath();g.moveTo(-hw,y);g.lineTo(hw,y);g.stroke()}
  sceneBox(-70,-170,140,9,'#f3e4c8','#b99b7a',4);
  sceneBox(-70,-106,140,15,trim,'#a48672',4);
  for(let i=0;i<9;i++)cozyEllipse(g,-62+i*15.5,-93,8,5,i%2?pale:trim);
  
  neonSign(salon?'scissors':'dress',0,-128);
  sceneBox(-63,-80,35,45,'#c5dfdf','#a68d76',[10,10,3,3]);
  sceneBox(28,-80,35,45,'#c5dfdf','#a68d76',[10,10,3,3]);
  if(salon){
    cozyEllipse(g,-46,-58,11,16,'#fff1d6');
    cozyEllipse(g,-46,-58,8,13,'#b1cecb');
    for(let i=0;i<3;i++)sceneBox(34+i*7,-57-i%2*4,5,13+i%2*4,[trim,'#f6f2db','#d3a391'][i],'#a08771',2);
    sceneBox(73,-91,12,35,'#fbecd1','#9a8171',5);
    for(let i=0;i<3;i++)sceneBox(75,-85+i*8,8,3,i%2?'#bd807f':trim,i%2?'#bd807f':trim,1);
  }else{
    sceneBox(-55,-65,18,19,'#e8b6aa','#aa7f73',4);
    sceneShape([[38,-69],[43,-69],[46,-61],[50,-69],[55,-69],[51,-61],[57,-47],[36,-47],[42,-61]],'#b78183');
    sceneBox(71,-36,15,29,'#d9be9e','#a88667',3);
    sceneBox(71,-32,15,6,trim,trim,1);
  }
  g.restore();
}
// Navigation UI: actual portal graph, not straight-line travel between maps.
let navTarget=null,navStamp='';
const navL=(ko,en)=>lang==='ko'?ko:en;
function navRoute(from,to){
 const q=[[from,[]]],seen=new Set([from]);
 const destinations=['sunjang',...WORLD.flatMap(c=>c.cs.flatMap(k=>k.camps.map(a=>a.map).filter(Boolean)))];
 while(q.length){const [id,path]=q.shift();if(id===to)return path;
  for(const p of MAPS[id].portals){if(gateCheck(p.gate)||isPrayerRetreat(p.to))continue;
   for(const dest of p.to==='world'?destinations:[p.to]){if(!MAPS[dest]||seen.has(dest))continue;seen.add(dest);q.push([dest,[...path,{from:id,to:dest,portal:p}]]);}
  }
 }return null;
}
function navSet(key){const [map,id]=key.split(':');const npc=MAPS[map]?.npcs.find(n=>n.id===id);if(!npc)return;navTarget={map,id,x:npc.x,y:npc.y??GROUND};navStamp='';}
function navNext(){if(!navTarget)return null;const r=navRoute(P.map,navTarget.map);if(!r)return {blocked:true};if(r.length)return {x:r[0].portal.x,y:r[0].portal.y||GROUND,next:r[0].to,world:r[0].portal.to==='world',steps:r.length};
  if(navTarget.map==='town'&&navTarget.y===TERRACE_Y&&P.y+P.h>TERRACE_Y+26){
    const centre=P.x+P.w/2;
    const x=P.rope?.ladder?P.rope.x:TERRACE_LADDERS.reduce((a,b)=>Math.abs(a-centre)<Math.abs(b-centre)?a:b);
    return {x,y:GROUND,steps:0,ladder:true};
  }
  return {x:navTarget.x,y:navTarget.y,steps:0};}
function navRefresh(){const el=$('navCard');if(!navTarget||mode!=='play'){el.hidden=true;return;}const n=navNext(),d=n.blocked?0:n.x-(P.x+P.w/2),arrived=!n.blocked&&!n.steps&&!n.ladder&&Math.abs(d)<40&&Math.abs(P.y+P.h-n.y)<26;const dir=n.blocked?'–':arrived?'✓':Math.abs(d)<35?'↑':d<0?'←':'→';const line=n.blocked?navL('현재 단계에서는 이동할 수 없어요','Route is locked'):arrived?navL('도착했어요 · ↑ 대화','Arrived · ↑ Talk'):n.ladder?navL('사다리로 위층 올라가기','Climb the ladder to the upper terrace'):n.steps?navL('다음: ','Next: ')+(n.world?t('worldTitle'):mapName(n.next))+(Math.abs(d)<35?navL(' · ↑ 이동',' · ↑ Travel'):''):navL('같은 맵에서 만나기','Meet in this map');const stamp=[lang,navTarget.map,navTarget.id,dir,line].join('|');if(stamp!==navStamp){navStamp=stamp;el.querySelector('.navDir').textContent=dir;el.querySelector('.navName').textContent=npcN(navTarget.id);el.querySelector('.navSub').textContent=mapName(navTarget.map);el.querySelector('.navNext').textContent=line;}el.hidden=false;}
function navMarker(){if(!navTarget)return;const n=navNext();if(!n||n.blocked)return;const xx=n.x,yy=n.y-100+Math.sin(tk*.06)*3;g.save();g.fillStyle='#fff3df';g.strokeStyle='#769b79';g.lineWidth=2;g.beginPath();g.arc(xx,yy,10,0,7);g.fill();g.stroke();g.fillStyle='#527c59';g.beginPath();g.moveTo(xx-5,yy-2);g.lineTo(xx+5,yy-2);g.lineTo(xx,yy+5);g.fill();g.restore();}
async function fullMap(){const m=MAPS[P.map], sx=x=>24+x/m.w*632,sy=y=>24+y/GROUND*190;const target=navNext(),top=Math.max(0,Math.min(124,...m.plats.map(p=>sy(p.y)-20),...m.portals.map(p=>sy(p.y||GROUND)-20)));const svg=`<svg viewBox="0 ${top} 680 ${248-top}" role="img" aria-label="${esc(mapName(P.map))}"><rect width="680" height="248" rx="16" fill="#e5eee0"/><path d="M24 214H656" stroke="#91ad84" stroke-width="8" stroke-linecap="round"/>${m.plats.map(p=>`<path d="M${sx(p.x)} ${sy(p.y)}h${p.w/m.w*632}" stroke="#9ba98b" stroke-width="6" stroke-linecap="round"/>`).join('')}${m.ropes.map(r=>`<path d="M${sx(r.x)} ${sy(r.top)}V${sy(r.bot)}" stroke="#bba383" stroke-dasharray="3 3"/>`).join('')}${m.portals.map(p=>`<circle cx="${sx(p.x)}" cy="${sy(p.y||GROUND)-8}" r="5" fill="#a18bb8"/>`).join('')}${m.npcs.map((n,i)=>`<circle cx="${sx(n.x)}" cy="206" r="4" fill="#bd9555"/><text x="${sx(n.x)}" y="${196-i%2*13}" text-anchor="middle" font-size="11" fill="#725638">${esc(npcN(n.id))}</text>`).join('')}${target&&!target.blocked?`<circle cx="${sx(target.x)}" cy="${sy(target.y)-8}" r="10" fill="none" stroke="#527c59" stroke-width="2"/>`:''}<circle cx="${sx(P.x+P.w/2)}" cy="${sy(P.y+P.h)-8}" r="7" fill="#537d60" stroke="white" stroke-width="2"/></svg>`;
 $('dlgP').innerHTML=`<div class="navMap"><div class="sp"><div><small>${navL('지역 지도','LOCAL MAP')}</small><h2>${esc(mapName(P.map))}</h2></div><button class="btn sm" id="navMapClose">${esc(t('close'))}</button></div>${svg}<div class="navLegend">● ${navL('내 위치','You')}　<span>● ${navL('포털','Portal')}</span>　<span>● NPC</span></div><h3>${navL('이동 가능한 포털','Portals')}</h3><div class="navMapList">${m.portals.map(p=>`<div><span>${esc(p.to==='world'?t('worldTitle'):mapName(p.to))}</span><small>${gateCheck(p.gate)?navL('잠김','Locked'):(p.x<P.x+P.w/2?'← ': '→ ')+Math.round(p.x/m.w*100)+'%'}</small></div>`).join('')}</div></div>`;await new Promise(resolve=>{$('navMapClose').onclick=resolve;});}
$('navCancel').onclick=()=>{navTarget=null;navRefresh();cv.focus()};
$('navMapOpen').onclick=()=>{if(mode==='play')flow(fullMap)};
cv.addEventListener('click',e=>{const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;if(mode==='play'&&!MMIN.on&&x>=12&&x<=222&&y>=38&&y<=104)flow(fullMap)});
function world(){
  const m=MAPS[P.map];g.save();g.translate(-Math.round(camX),0);
  ground(m);
  if(m.bg==='village'||m.bg==='forest'||m.bg==='isle'||m.bg==='wild'){g.save();for(let i=0;i<9;i++){const x=Math.floor(camX/180)*180+i*140+Math.sin(tk*.018+i*2)*24,y=GROUND-22-(i*37%85)+Math.sin(tk*.023+i)*9;g.fillStyle='rgba(255,250,214,.35)';g.beginPath();g.ellipse(x,y,2.3,1.2,tk*.018+i,0,7);g.fill()}g.restore()}
  for(const r of m.ropes){
    if(!m.climb&&!r.ladder){rope(r);continue;}
    g.strokeStyle='#89664d';g.lineWidth=3;g.beginPath();
    for(const x of [r.x-8,r.x+8]){g.moveTo(x,r.top);g.lineTo(x,r.bot);}
    for(let y=r.top+7;y<r.bot;y+=11){g.moveTo(r.x-8,y);g.lineTo(r.x+8,y);}
    g.stroke();
  }
  if(m.climb&&m.climb>skyRunFruitFloor){
    const {x,y,type}=m.fruit,dy=Math.sin(tk*.06)*3;
    cozyEllipse(g,x,y+dy,12,11,['#df8980','#ddb667','#a9bb87'][type%3]);
    cozyEllipse(g,x+5,y-8+dy,5,2,'#719669');
  }
  for(const p of m.plats){if(m.climb)skyPlatform(p,m.theme);else platform(p.x,p.y,p.w)}
  if(P.map==='town'){
    for(const x of [868,1108,1390])flowerPatch(x,TERRACE_Y-4,.7);
    for(const x of [970,1260]){
      g.fillStyle='#9b795c';rr(g,x,TERRACE_Y-19,51,11,4);g.fill();
      g.fillRect(x+5,TERRACE_Y-9,4,9);g.fillRect(x+42,TERRACE_Y-9,4,9);
    }
  }
  for(const po of m.portals){if(po.boat)boat(po.x+105);if(po.station)station(po.x+110);const lk=!!gateCheck(po.gate),wp=po.to==='world';portalFx(po,lk,wp);
    const tm=MAPS[po.to],py=po.y||GROUND,lb=po.nextClimb?dL('↑ 다음 층','↑ Next floor'):wp?t('worldPortal'):isPrayerRetreat(po.to)?'☁ '+mapName(po.to):po.to==='garden'?'🌿 '+mapName('garden'):(tm.safe?'':t('huntPrefix'))+mapName(po.to)+(tm.safe?'':' '+diffStars(tm.lvl||0));
    label(lb,po.x,po.y?py+16:py-(wp?118:104),lk?'#ccc':isPrayerRetreat(po.to)?'#bfe6ff':po.to==='garden'?'#c9f0b8':'#ffe066',14);if(atPortal(po))label(t('upMove'),po.x,po.y?py+38:py-(wp?140:126),'#fff',12)}
  for(const n of m.npcs)if((n.role==='salon'||n.role==='tailor')&&!isAway(P.map,n.id))drawShopFront(n.x,n.role);  // 가게 건물 먼저 → 사람은 항상 앞에
  for(const n of m.npcs){if(isAway(P.map,n.id))continue;if(n.role==='deco'){decoSign(n.x);continue}if(n.role==='desk'){deskDraw(n.x);continue}if(n.role==='work'){workFront(n.x,n.wk);continue}const feet=n.y??GROUND;drawChar(g,n.x,feet,n.look,n.x>P.x?-1:1,0,{book:n.role==='nltc'||n.role==='guide'||n.role==='mentor',bib:BIB[n.role]?n.role:''});if(n.role==='jesus')jesusSash(g,n.x,GROUND,n.x>P.x?-1:1);
    tag(npcN(n.id),n.x,feet+3,'#ffe27a');
    const mk=npcMark(n);if(mk){const yy=feet-74+Math.sin(tk*.1)*3;g.fillStyle=mk==='♥'?'#ff6a8a':'#ffe0a0';g.strokeStyle=OLC;g.lineWidth=2;g.beginPath();g.arc(n.x,yy-8,11,0,7);g.fill();g.stroke();g.fillStyle='#fff';g.font='16px Jua, sans-serif';g.textAlign='center';g.fillText(mk,n.x,yy-2)}
    if(nearNpc(n))label(t('upTalk'),n.x,feet-100,'#ffe066',13)}
  for(const d of drops){const b=Math.sin(tk*.15+d.x)*2;g.strokeStyle=OLC;g.lineWidth=2;if(d.k==='star'){g.fillStyle='#ffe0a0';star(d.x,d.y-10+b,8);g.stroke()}else{g.fillStyle='#ff5a7a';g.beginPath();g.arc(d.x,d.y-12+b,9,0,7);g.fill();g.stroke();g.fillStyle='#3fae6a';g.fillRect(d.x-1,d.y-24+b,3,6)}}
  for(const o of mobs)drawMob(o);
  const peerTime=performance.now()-PEER_RENDER_DELAY;
  for(const p of others)if(p.m===P.map){
    const {x,y,f,climb}=peerPose(p.motion,peerTime);
    drawChar(g,x+15,y+48,p.look,f,0,{climb,sword:!climb&&!m.safe,book:!climb&&!!m.safe,wear:p.w});tag(p.n,x+15,y+51,'#fff');tag(C().ranks[p.r],x+15,y+70,'#bfe3ff','rgba(30,60,120,.7)');if(p.c)bubble(p.c,x+15,y-12)}
  navMarker();drawP();if(chatMsg&&chatT>0)bubble(chatMsg,P.x+15,P.y-12);
  for(const arrow of arrows){
    g.strokeStyle='#72533f';g.lineWidth=2.4;g.beginPath();g.moveTo(arrow.x-arrow.dir*14,arrow.y);g.lineTo(arrow.x,arrow.y);g.stroke();
    sceneShape([[arrow.x+arrow.dir*3,arrow.y],[arrow.x-arrow.dir*4,arrow.y-3],[arrow.x-arrow.dir*4,arrow.y+3]],'#f1c878');
  }
  for(const f of fx){f.life--;
    if(f.pillar){const a=f.life/60;const gg=g.createLinearGradient(0,0,0,f.y);gg.addColorStop(0,`rgba(255,240,150,0)`);gg.addColorStop(1,`rgba(255,220,90,${a*.7})`);g.fillStyle=gg;g.fillRect(f.x-26,f.y-260,52,260);
      for(let i=0;i<8;i++){g.fillStyle=`rgba(255,255,200,${a})`;g.beginPath();g.arc(f.x-20+((i*13+tk)%40),f.y-((60-f.life)*4+i*24)%240,2.5,0,7);g.fill()}continue}
    if(!f.ring)f.y-=.7;
    if(f.ring){const a=Math.max(0,f.life/40),r=(40-f.life)*3,col=f.pray?'190,230,255':'255,230,120';g.save();for(const [width,alpha] of [[12,.13],[4,.58],[1.5,.92]]){g.strokeStyle=`rgba(${col},${a*alpha})`;g.lineWidth=width;g.beginPath();g.arc(f.x,f.y,r,0,7);g.stroke()}for(let i=0;i<9;i++){const q=i*7/9+tk*.016;g.fillStyle=`rgba(${col},${a*.85})`;g.beginPath();g.arc(f.x+Math.cos(q)*r,f.y+Math.sin(q)*r,1.5+i%2,0,7);g.fill()}if(f.pray){const beam=g.createLinearGradient(0,f.y-125,0,f.y+20);beam.addColorStop(0,'rgba(200,235,255,0)');beam.addColorStop(1,`rgba(200,235,255,${a*.32})`);g.fillStyle=beam;g.beginPath();g.moveTo(f.x-28,f.y-125);g.lineTo(f.x+28,f.y-125);g.lineTo(f.x+12,f.y+20);g.lineTo(f.x-12,f.y+20);g.fill()}g.restore();continue}
    g.globalAlpha=Math.max(0,Math.min(1,f.life/20));const sz=f.crit?36:f.info?18:28;g.font=sz+'px Jua, sans-serif';g.textAlign='center';g.lineJoin='round';g.lineWidth=f.info?4:6;g.strokeStyle=f.info?'#765c50':f.hurt?'#3a1a5a':'#5a2200';g.strokeText(f.txt,f.x,f.y);
    if(f.info||f.heal||f.hurt||f.other)g.fillStyle=f.info?'#fff3d6':f.other?'#9fd8ff':f.heal?'#7ae07a':'#c9a0ff';
    else{const dg=g.createLinearGradient(0,f.y-sz,0,f.y);dg.addColorStop(0,f.crit?'#ffe07a':'#fff1a8');dg.addColorStop(1,f.crit?'#ff3d2e':'#ff9a1f');g.fillStyle=dg}
    g.fillText(f.txt,f.x,f.y);g.globalAlpha=1}
  fx=fx.filter(f=>f.life>0);
  g.restore();
}
function bubble(s,x,y){g.font='14px Jua, sans-serif';const Ls=[];let cur='';for(const ch of s){if(g.measureText(cur+ch).width>200){Ls.push(cur);cur=ch}else cur+=ch}Ls.push(cur);
  const lines=Ls.slice(0,3);if(Ls.length>3)lines[2]=lines[2].slice(0,-1)+'…';const w=Math.max(...lines.map(l=>g.measureText(l).width))+18,h=lines.length*18+8;
  g.fillStyle='#fff';g.strokeStyle='#2b3a55';g.lineWidth=2;rr(g,x-w/2,y-h-8,w,h,8);g.fill();g.stroke();g.beginPath();g.moveTo(x-5,y-9);g.lineTo(x+5,y-9);g.lineTo(x,y-2);g.closePath();g.fill();
  g.fillStyle='#765c50';g.textAlign='center';lines.forEach((l,i)=>g.fillText(l,x,y-h+8+i*18))}
function drawMob(o){
  g.save();g.globalAlpha=o.dead?o.dead/40:1;const cx=o.x+o.w/2,by=o.y+o.h,c=o.hit?'#ffffff':o.col,bob=Math.sin(tk*.1+o.x)*2;
  g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.ellipse(cx,by,o.w/2,5,0,0,7);g.fill();
  const mg=g.createLinearGradient(cx-o.w/2,o.y,cx+o.w/2,by);mg.addColorStop(0,shade(c,32));mg.addColorStop(.52,c);mg.addColorStop(1,shade(c,-28));g.fillStyle=mg;g.strokeStyle='#594238';g.lineWidth=OLW;g.lineJoin='round';g.lineCap='round';
  switch(o.shape){
    case'ghost':g.beginPath();g.arc(cx,o.y+18+bob,o.w/2,Math.PI,0);g.lineTo(o.x+o.w,by-4+bob);for(let i=4;i>=0;i--)g.lineTo(o.x+i*o.w/4,by-(i%2?10:2)+bob);g.closePath();g.fill();g.stroke();break;
    case'spike':g.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8,r=i%2?o.w/2-6:o.w/2+4;g.lineTo(cx+Math.cos(a)*r,by-o.h/2+Math.sin(a)*r*.8)}g.closePath();g.fill();g.stroke();break;
    case'blob':{const s=Math.sin(tk*.2)*3;g.beginPath();g.ellipse(cx,by-o.h/2+s/2,o.w/2+s,o.h/2-s/2,0,0,7);g.fill();g.stroke();break}
    case'flame':g.beginPath();g.moveTo(cx,o.y-4+bob);g.quadraticCurveTo(o.x+o.w+6,o.y+20,o.x+o.w,by-8);g.quadraticCurveTo(cx,by+4,o.x,by-8);g.quadraticCurveTo(o.x-6,o.y+20,cx,o.y-4+bob);g.fill();g.stroke();g.fillStyle='#ffe0a0';g.beginPath();g.ellipse(cx,by-12,8,10,0,0,7);g.fill();break;
    case'mask':g.beginPath();g.roundRect(o.x+2,o.y+4,o.w-4,o.h-4,16);g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(cx-6,o.y+20,10,Math.PI*.5,Math.PI*1.5);g.fill();break;
    case'wisp':for(let i=2;i>=0;i--){g.beginPath();g.arc(cx+Math.sin(tk*.08+i)*6,by-12-i*10+bob,o.w/2-i*4,0,7);g.fill();g.stroke()}break;
    case'boss':g.beginPath();g.ellipse(cx,by-o.h/2,o.w/2,o.h/2,0,0,7);g.fill();g.stroke();g.fillStyle='#ffe0a0';g.beginPath();g.moveTo(cx-28,o.y+8);g.lineTo(cx-28,o.y-16);g.lineTo(cx-14,o.y-2);g.lineTo(cx,o.y-22);g.lineTo(cx+14,o.y-2);g.lineTo(cx+28,o.y-16);g.lineTo(cx+28,o.y+8);g.closePath();g.fill();g.stroke();break;
  }
  g.fillStyle='rgba(255,255,255,.3)';g.beginPath();g.ellipse(cx-o.w*.18,by-o.h*.7,o.w*.14,o.h*.1,-.5,0,7);g.fill();
  const ex=cx+(o.dir||1)*3,ey=o.boss?by-o.h/2-6:by-o.h/2+2;
  for(const dx of[-7,7]){g.fillStyle='#fff';g.beginPath();g.ellipse(ex+dx,ey,4.5,5.5,0,0,7);g.fill();g.lineWidth=1.5;g.stroke();g.fillStyle=OLC;g.beginPath();g.ellipse(ex+dx+(o.dir||1),ey+1,2.4,3.2,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(ex+dx+(o.dir||1)+1,ey-.5,1,0,7);g.fill()}
  if(!o.boss&&o.shape!=='spike'&&o.shape!=='flame'){cozyEllipse(g,ex-12,ey+7,3,1.6,'rgba(232,165,173,.58)');cozyEllipse(g,ex+12,ey+7,3,1.6,'rgba(232,165,173,.58)')}g.strokeStyle='#594238';g.lineWidth=1.3;g.beginPath();if(o.boss||o.shape==='spike'||o.shape==='flame'){g.moveTo(ex-4,ey+9);g.quadraticCurveTo(ex,ey+4,ex+4,ey+9)}else g.arc(ex,ey+7,2,0,Math.PI);g.stroke();
  g.restore();
  if(!o.dead){tag(C().mobs[o.type],cx,by+3,o.boss?'#ffe0a0':'#ffd0d0');
    if(o.hp<o.mhp){const bw=Math.max(40,o.w);g.fillStyle='#1a1a1a';g.fillRect(cx-bw/2,o.y-12,bw,7);g.fillStyle='#ff4040';g.fillRect(cx-bw/2+1,o.y-11,(bw-2)*Math.max(0,o.hp/o.mhp),5)}}
}
function drawP(){
  const cx=P.x+15,by=P.y+P.h,walk=!P.rope&&P.onG&&Math.abs(P.vx)>.5?Math.sin(tk*.4):0,safe=MAPS[P.map].safe;
  g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(cx,P.rope?by+30:standY(P),15,4.5,0,0,7);g.fill();
  if(P.spin>0){g.save();const r=60+(30-P.spin)*2.4,a=P.spin/30;for(const [w,z] of [[16,.15],[5,.65],[1.5,.95]]){g.strokeStyle=`rgba(255,240,160,${a*z})`;g.lineWidth=w;g.beginPath();g.arc(cx,P.y+24,r,0,7);g.stroke()}g.restore();
    g.fillStyle=`rgba(255,250,220,${P.spin/30})`;g.font='18px Jua, sans-serif';g.textAlign='center';g.lineWidth=4;g.strokeStyle='#5a2200';g.strokeText(t('proclaim'),cx,P.y-34);g.fillText(t('proclaim'),cx,P.y-34)}
  if(!(P.inv>0&&Math.floor(P.inv/4)%2))drawChar(g,cx,by,look,P.face,walk,{climb:!!P.rope,sword:!P.rope&&!safe,atkT:P.atkT,book:!P.rope&&safe,wear:P.wear});
  if(P.atkT>0&&!safe&&!P.rope){g.save();g.translate(cx,P.y+24);g.scale(P.face,1);const a=P.atkT/14,q=(1-a)*.6;g.lineCap='round';for(const [w,z] of [[12,.16],[5,.55],[1.6,.92]]){g.strokeStyle=`rgba(255,235,155,${a*z})`;g.lineWidth=w;g.beginPath();g.arc(4,0,48,-1.1+q,0.9+q);g.stroke()}g.restore()}
  tag(name,cx,by+3,'#fff');
}
function gbar(x,y,w,h,v,max,c1,c2,lab){g.fillStyle='#6e625f';rr(g,x,y,w,h,h/2);g.fill();const pw=Math.max(0,(w-4)*Math.max(0,v)/max);if(pw>0){const gg=g.createLinearGradient(0,y,0,y+h);gg.addColorStop(0,c1);gg.addColorStop(1,c2);g.fillStyle=gg;rr(g,x+2,y+2,pw,h-4,(h-4)/2);g.fill()}
  g.font=(12*UI)+'px Jua, sans-serif';g.textAlign='center';g.lineWidth=3;g.strokeStyle='rgba(0,0,0,.6)';const s=`${lab} ${Math.ceil(Math.max(0,v))} / ${max}`;g.strokeText(s,x+w/2,y+h-4);g.fillStyle='#fff';g.fillText(s,x+w/2,y+h-4)}
function fitText(s,x,y,maxW,sz0=13){let sz=sz0;g.font=sz+'px Jua, sans-serif';while(g.measureText(s).width>maxW&&sz>9){sz--;g.font=sz+'px Jua, sans-serif'}g.fillText(s,x,y)}
function wrap(s,maxW,maxL,sz=13){g.font=sz+'px Jua, sans-serif';const out=[];let cur='';for(const ch of s){if(g.measureText(cur+ch).width>maxW){out.push(cur);cur=ch}else cur+=ch}out.push(cur);return out.slice(0,maxL)}
function drawSkyRanks(){
  const x=12,y=MMIN.on?44:112,w=210,h=skyRankRows.length?32+skyRankRows.length*19:52;
  g.save();g.lineWidth=1.5;g.fillStyle='rgba(95,81,70,.86)';g.strokeStyle='#d8bd91';
  rr(g,x,y,w,h,9);g.fill();g.stroke();
  g.fillStyle='#ffe0a0';g.textAlign='left';
  fitText(dL('하늘정원 최고 기록','Sky Garden records'),x+10,y+19,w-20,14);
  g.fillStyle='#fff8ea';
  if(!skyRankRows.length)fitText(dL('아직 등록된 기록이 없어요.','No records yet.'),x+10,y+39,w-20,12);
  skyRankRows.forEach(({n,sky},i)=>{
    const rowY=y+38+i*19;
    fitText(`${['🥇','🥈','🥉'][i]} ${n}`,x+10,rowY,w-95,14);
    g.textAlign='right';fitText(dL(`${sky}층`,`Floor ${sky}`),x+w-10,rowY,80,13);g.textAlign='left';
  });
  g.restore();
}
function hud(){
  const m=MAPS[P.map];
  // 상태바
  const sy=H-46;g.fillStyle='rgba(96,79,69,.94)';g.fillRect(0,sy,W,36);g.fillStyle='#d9bca1';g.fillRect(0,sy,W,2);
  g.textAlign='left';g.fillStyle='#ffe0a0';g.font='12px Jua, sans-serif';g.fillText('Lv.',12,sy+25);g.font='22px Jua, sans-serif';g.lineWidth=3;g.strokeStyle='#5a3a00';g.strokeText(P.lv,32,sy+27);g.fillText(P.lv,32,sy+27);
  g.fillStyle='#fff';fitText(name,72,sy+16,110,13*UI);g.fillStyle='#e5d9bf';fitText(rankLabel(),72,sy+31,110,11*UI);
  gbar(190,sy+8,200,20,P.hp,P.mhp,'#f6b4b7','#cf8191','HP');gbar(398,sy+8,170,20,P.mp,P.mmp,'#b8d8e8','#7eaccb','MP');
  const qs=IS_MOBILE?[]:[['Z',t('pSword')],['X',P.lv<SKILL_LV&&!admin?'🔒 Lv.'+SKILL_LV:t('pSkill')],['C',t('pPray')],['I',t('pBag')]];
  qs.forEach(([k,l],i)=>{const x=586+i*58;g.fillStyle='#6e625f';g.strokeStyle='#bfa78f';g.lineWidth=1.5;rr(g,x,sy+5,52,26,5);g.fill();g.stroke();g.fillStyle='#ffe0a0';g.font='11px Jua, sans-serif';g.textAlign='left';g.fillText(k,x+4,sy+16);g.fillStyle='#fff';g.textAlign='center';fitText(l,x+30,sy+26,40,12)});
  g.fillStyle='#ffe0a0';star(830,sy+18,8);g.fillStyle='#fff';g.textAlign='left';g.font='14px Jua, sans-serif';g.fillText(P.stars,842,sy+23);
  // EXP 바
  const ey=H-10;g.fillStyle='#1a1a1a';g.fillRect(0,ey,W,10);const pct=P.exp/P.next;const eg=g.createLinearGradient(0,ey,0,H);eg.addColorStop(0,'#fff38a');eg.addColorStop(1,'#f5a623');g.fillStyle=eg;g.fillRect(0,ey+1,W*pct,8);
  g.fillStyle='rgba(0,0,0,.35)';for(let x=W/10;x<W;x+=W/10)g.fillRect(x,ey,1,10);
  g.font='11px Jua, sans-serif';g.textAlign='center';g.lineWidth=3;g.strokeStyle='#000';const es=`EXP ${P.exp} / ${P.next}  [${(pct*100).toFixed(1)}%]`;g.strokeText(es,W/2,ey+9);g.fillStyle='#fff';g.fillText(es,W/2,ey+9);
  // 미니맵
  const mw=210,mh=92;
  if(MMIN.on){g.fillStyle='#d8bd91';g.strokeStyle='#b89c72';g.lineWidth=1.5;rr(g,12,12,mw,24,8);g.fill();g.stroke();g.fillStyle='#765c50';g.textAlign='left';fitText('▸ '+mapName(P.map)+' · '+t(m.safe?'town':'field'),20,29,mw-16,13)}else{
  g.fillStyle='rgba(95,81,70,.87)';g.strokeStyle='#d8bd91';g.lineWidth=2;rr(g,12,12,mw,mh,8);g.fill();g.stroke();
  g.fillStyle='#d8bd91';rr(g,12,12,mw,22,[8,8,0,0]);g.fill();g.fillStyle='#765c50';g.textAlign='left';fitText('▾ '+mapName(P.map)+' · '+t(m.safe?'town':'field'),20,28,mw-16,13);
  const s=(mw-20)/m.w,bx=22,by0=12+mh-12;
  g.fillStyle='#86d46f';g.fillRect(bx,by0,mw-20,2);for(const p of m.plats)g.fillRect(bx+p.x*s,by0-(GROUND-p.y)*.13,p.w*s,2);
  g.fillStyle='#c48aff';for(const p of m.portals)g.fillRect(bx+p.x*s-2,by0-10-(GROUND-(p.y||GROUND))*.13,4,10);
  g.fillStyle='#ffe0a0';for(const n of m.npcs)if(!isAway(P.map,n.id))g.fillRect(bx+n.x*s-1,by0-8-(GROUND-(n.y??GROUND))*.13,3,6);
  g.fillStyle='#ff5a5a';for(const o of mobs)if(!o.dead)g.fillRect(bx+o.x*s,by0-3-(GROUND-o.y-o.h)*.13,3,3);
  g.fillStyle='#7ad0ff';for(const p of others)if(p.m===P.map)g.fillRect(bx+p.x*s,by0-6-(GROUND-p.y-48)*.13,4,4);
  g.fillStyle='#ffe066';g.beginPath();g.arc(bx+P.x*s,by0-4-(GROUND-P.y-P.h)*.13,4,0,7);g.fill();}
  drawBgmIcon();
  if(isPrayerRetreat(P.map)&&stopSkyRanks)drawSkyRanks();
  // 퀘스트 알리미
  const qx=W-292,qw=280,gl=wrap(goal(),qw-20,3,13*UI),qh=38+gl.length*17*UI;
  const stage=journeyStage(),questTitle=isPrayerRetreat(P.map)?dL('하늘기도정원','Sky Garden'):
    journeyStages()[Math.min(stage,5)];
  const questHeading=`${t('qHelper')} · ${questTitle}`;
  const questFriend=!admin&&nextLessonFriend();
  QMIN.guideY=0;
  if(QMIN.on){ // 접힌 알리미: 제목 한 줄만
    g.fillStyle='rgba(95,81,70,.72)';g.strokeStyle='#bfa78f';g.lineWidth=1.5;rr(g,qx,12,qw,28,8);g.fill();g.stroke();
    g.fillStyle='#ffe0a0';g.textAlign='left';g.font='13px Jua, sans-serif';fitText('▸ '+questHeading,qx+10,31,qw-112,13);
    g.textAlign='right';g.fillStyle='#e5d9bf';g.font='11px Jua, sans-serif';g.fillText(dL('눌러서 펼치기','Tap to open'),qx+qw-10,31);g.textAlign='left';QMIN.h=28;
  }else{QMIN.h=30;
  g.fillStyle='rgba(95,81,70,.84)';g.strokeStyle='#bfa78f';g.lineWidth=1.5;rr(g,qx,12,qw,qh+22+(questFriend?27:0),8);g.fill();g.stroke();
  g.fillStyle='#ffe0a0';g.textAlign='left';g.font='13px Jua, sans-serif';fitText('▾ '+questHeading,qx+10,30,qw-70,13);
  g.textAlign='right';g.fillStyle='#e5d9bf';g.font='11px Jua, sans-serif';g.fillText(dL('접기','Hide'),qx+qw-10,30);g.textAlign='left';
  g.fillStyle='#fff';gl.forEach((l,i)=>{g.font=(13*UI)+'px Jua, sans-serif';g.fillText(l,qx+10,50+i*17*UI)});

  if(questFriend){
    QMIN.guideY=qh+25;
    g.fillStyle='#f4dfb6';rr(g,qx+10,QMIN.guideY,qw-20,24,6);g.fill();
    g.fillStyle='#604b3d';fitText(dL(`↗ ${npcN(questFriend)}에게 길 안내`,`↗ Guide me to ${npcN(questFriend)}`),qx+18,QMIN.guideY+17,qw-36,13);
  }}
  // 알림
  if(msgT>0){const toastY=navTarget&&IS_MOBILE?190:128;g.globalAlpha=Math.min(1,msgT/30);g.font='26px Jua, sans-serif';g.textAlign='center';const w=Math.min(W-40,g.measureText(msg).width+60);
    g.fillStyle='rgba(0,0,0,.45)';rr(g,W/2-w/2,toastY,w,40,20);g.fill();g.lineWidth=5;g.strokeStyle='#3a2414';g.strokeText(msg,W/2,toastY+29);g.fillStyle='#ffe066';g.fillText(msg,W/2,toastY+29);g.globalAlpha=1}
}

// ================= 채팅 =================
// 채팅 기록과 입력창은 함께 열리고 함께 접혀요 — 평소엔 「💬 채팅」 단추만
function openChat(){mode='chat';clearKeys();$('chat').classList.add('on');$('log').classList.remove('off');$('logT').setAttribute('aria-expanded','true');dismissLogPeek();$('chatIn').value='';$('chatIn').focus();const l=$('logL');l.scrollTop=l.scrollHeight}
function closeChat(){$('chat').classList.remove('on');$('log').classList.add('off');$('logT').setAttribute('aria-expanded','false');if(mode==='chat')mode='play';cv.focus()}
function sendChat(){const v=$('chatIn').value.trim().slice(0,80);closeChat();if(v&&/^\/(r|w)\s/i.test(v)){whisperCmd(v);return}if(v){apTick('talk');chatMsg=v;chatT=420;chatId++;logLine(`${name}: ${v}`,'me');pushPresence(true)}}
$('chatGo').addEventListener('click',sendChat);
// 폰에서 길게 누르거나 끌 때 글자·버튼이 파랗게 선택되는 것 막기
if(IS_MOBILE){document.addEventListener('selectstart',e=>{if(!(e.target.closest&&e.target.closest('input,textarea')))e.preventDefault()});document.addEventListener('contextmenu',e=>{if(!(e.target.closest&&e.target.closest('input,textarea,#shotImage')))e.preventDefault()})}
// 두 번 탭 확대 · 핀치 확대 막기 (홈 화면 웹앱에서 화면이 커져서 불편한 문제)
(()=>{let lastT=0;document.addEventListener('touchend',e=>{const n=Date.now();if(n-lastT<350&&!(e.target.closest&&e.target.closest('input,textarea,button,a,select,label')))e.preventDefault();lastT=n},{passive:false});
  for(const ev of['gesturestart','gesturechange','gestureend'])document.addEventListener(ev,e=>e.preventDefault(),{passive:false});
  document.addEventListener('dblclick',e=>e.preventDefault(),{passive:false})})();
function toggleFullscreen(){try{const d=document,el=d.documentElement;
  if(d.fullscreenElement||d.webkitFullscreenElement){(d.exitFullscreen||d.webkitExitFullscreen).call(d)}
  else{const p=(el.requestFullscreen||el.webkitRequestFullscreen);if(p){const r=p.call(el);if(r&&r.then)r.then(()=>{try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})}catch(e){}}).catch(()=>say('fsNo'))}else say('fsNo')}}catch(e){say('fsNo')}}
document.querySelectorAll('[data-rot]').forEach(b=>b.addEventListener('click',()=>{if(mode!=='play')return;const k=b.dataset.rot;if(k==='chat')openChat();else flow(k==='bag'?inventory:k==='rank'?ranking:settings)}));
$('chatIn').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();sendChat()}else if(e.key==='Escape'){closeChat()}});
$('logT').addEventListener('click',()=>{if(mode==='chat')closeChat();else if(mode==='play')openChat()});
  $('log').classList.add('off');$('logT').setAttribute('aria-expanded','false');
if(IS_MOBILE||matchMedia('(max-width:700px)').matches){$('log').classList.add('off');$('logT').setAttribute('aria-expanded','false')}
let peekT=0,peekClearT=0;
function dismissLogPeek(){
  const peek=$('logPeek');
  clearTimeout(peekT);clearTimeout(peekClearT);
  peek.classList.remove('on');peek.tabIndex=-1;peek.setAttribute('aria-hidden','true');
  peekClearT=setTimeout(()=>{peek.textContent=''},500);
}
$('logPeek').addEventListener('click',dismissLogPeek);
function logLine(txt,cls){
  const d=document.createElement('div');d.textContent=txt;if(cls)d.className=cls;
  const l=$('logL');l.appendChild(d);while(l.children.length>60)l.firstChild.remove();l.scrollTop=l.scrollHeight;
  if(!$('log').classList.contains('off'))return;
  const peek=$('logPeek'),line=document.createElement('span');line.textContent=txt;
  if(cls)line.className=cls;
  if(!peek.classList.contains('on'))peek.textContent='';
  peek.appendChild(line);while(peek.children.length>3)peek.firstChild.remove();
  peek.classList.add('on');peek.tabIndex=0;peek.removeAttribute('aria-hidden');
  peek.setAttribute('aria-label',dL('알림 닫기','Dismiss notification'));
  clearTimeout(peekT);clearTimeout(peekClearT);peekT=setTimeout(dismissLogPeek,5000);
}

// ================= 멀티플레이 (room) =================
let room=null,others=[],lastSent=0,lastKey='';
const byPeer={},lastCi={},seen=new Set();
function amHost(){if(!room||!myPeer)return true;for(const p of others)if(p.m===P.map&&p.peer<myPeer)return false;return true}
function syncMobs(host){
  const m=MAPS[P.map];
  if(host){
    if(!wasHost){for(const o of mobs){o.plat=o.y+o.h<GROUND-2?(m.plats.find(p=>Math.abs(p.y-(o.y+o.h))<6&&o.x+o.w>p.x&&o.x<p.x+p.w)||null):null;if(o.y+o.h<GROUND-2&&!o.plat)o.y=GROUND-o.h}wasHost=true}
    for(const p of others)if(p.m===P.map&&p.h){let last=lastSeq[p.peer]||0;for(const e of p.h){if(e[0]>last){const o=mobs.find(x=>x.uid===e[1]&&!x.dead);if(o)hurt(o,e[2],false,!!e[3]);last=e[0]}}lastSeq[p.peer]=last}
    return}
  wasHost=false;
  const hp=others.filter(p=>p.m===P.map).sort((a,b)=>a.peer<b.peer?-1:1)[0];
  if(!hp||!hp.mb||hp.mbRaw===lastMbRaw||(m.dungeon&&hp.partyPhase!==activeParty?.phase))return;lastMbRaw=hp.mbRaw;
  const byId=new Map(mobs.map(o=>[o.uid,o])),nl=[];
  for(const e of hp.mb){const[uid,ti,x,y,h,mh,dir,dead,hit]=e;if(m.dungeon&&activeParty?.run.down?.[uid])continue;let o=byId.get(uid);
    if(!o){o=mkMob(TYPES[ti]||'lie',m.lvl||0);o.uid=uid;o.x=x;o.y=y}
    Object.assign(o,{tx:x,ty:y,hp:h,mhp:Math.max(1,mh),dir,dead,hit:Math.max(o.hit,hit)});
    if(dead>0&&myHits.has(uid))reward(o);nl.push(o);byId.delete(uid)}
  for(const [uid,o] of byId)if(myHits.has(uid))reward(o);
  mobs=nl;
}
function clampIdx(v,n){v=Math.floor(Number(v));return v>=0&&v<n?v:0}
// Draw slightly behind receipt time so most frames fall between two updates.
const PEER_RENDER_DELAY=220;
function recordPeerPose(peer,map,x,y,f,climb,receivedAt){
  const motion=peer.motion;
  if(!motion||peer.m!==map){peer.motion=[{x,y,f,climb,time:receivedAt}];return}
  const last=motion[motion.length-1];
  if(last.x===x&&last.y===y&&last.f===f&&last.climb===climb)return;
  const time=Math.max(last.time+1,receivedAt);
  // A player who was standing still should not drift across the idle interval.
  if(time-last.time>PEER_RENDER_DELAY)motion.push({...last,time:time-PEER_RENDER_DELAY});
  motion.push({x,y,f,climb,time});
  if(motion.length>8)motion.splice(0,motion.length-8);
}
function peerPose(motion,time){
  while(motion.length>1&&motion[1].time<=time)motion.shift();
  const [from,to]=motion;
  if(!to||time<=from.time)return from;
  const progress=(time-from.time)/(to.time-from.time);
  return {x:from.x+(to.x-from.x)*progress,y:from.y+(to.y-from.y)*progress,f:to.f,climb:to.climb};
}
function readPeer(p){const s=p.presence||{};if(typeof s.m!=='string'||!MAPS[s.m])return null;
  const lk=Array.isArray(s.l)?s.l:[];const o=byPeer[p.peer]||{};
  const x=Number(s.x)||0,y=Number(s.y)||0,f=s.f===-1?-1:1;
  recordPeerPose(o,s.m,x,y,f,s.climb===true,performance.now());
  Object.assign(o,{m:s.m,x,y,f,n:String(s.n||'?').slice(0,10),r:clampIdx(s.r,6),
    look:normalizeLook(lk),
    c:typeof s.c==='string'?s.c.slice(0,80):'',peer:p.peer,w:Array.isArray(s.w)?s.w.filter(x=>COS.includes(x)).slice(0,5):[]});
  o.partyPhase=s.mb?.phase;
  if(s.mb&&s.mb.m===s.m&&Array.isArray(s.mb.s)){if(o.mbRaw!==s.mb){o.mbRaw=s.mb;o.mb=s.mb.s.slice(0,30).filter(Array.isArray).map(e=>e.slice(0,9).map(v=>Number(v)||0))}}else{o.mb=null;o.mbRaw=null}
  o.h=Array.isArray(s.h)?s.h.slice(-12).filter(Array.isArray).map(e=>[Number(e[0])||0,Number(e[1])||0,Math.max(0,Math.min(9999,Number(e[2])||0)),e[3]?1:0]):null;
  if(!seen.has(p.peer)&&s.n){seen.add(p.peer);logLine(t('joined',o.n),'sys')}
  const ci=Number(s.ci)||0;if(o.c&&ci&&lastCi[p.peer]!==ci){lastCi[p.peer]=ci;logLine(`${o.n}: ${o.c}`)}
  byPeer[p.peer]=o;return o}
function pushPresence(force){
  if(!room||mode==='make'||adminBuild)return;const n=now(),host=!MAPS[P.map].safe&&amHost()&&others.some(p=>p.m===P.map);
  const slow=room&&room.net;if(host&&n-lastMbSent>=(slow?250:100))force=true;if(slow&&n-lastSent>5000)force=true;if(!force&&n-lastSent<(slow?200:80))return;
  const st={m:P.map,x:Math.round(P.x),y:Math.round(P.y),f:P.face,r:P.rank,n:name,l:look,c:chatT>0?chatMsg:'',ci:chatId,h:hitQ,w:P.wear,climb:!!P.rope};
  st.mb=host?{m:P.map,...(activeParty?.id===P.map?{phase:activeParty.phase}:{}),s:mobs.slice(0,30).map(o=>[o.uid,TYPES.indexOf(o.type),Math.round(o.x),Math.round(o.y),Math.max(0,Math.round(o.hp)),o.mhp,o.dir,o.dead,o.hit])}:null;
  if(host)lastMbSent=n;
  const k=JSON.stringify([st.m,st.x,st.y,st.f,st.r,st.c,hitSeq,host,st.w,st.l,st.climb]);if(!force&&k===lastKey)return;lastKey=k;lastSent=n;
  room.presence(st).catch(()=>{});
}
async function startRoom(){try{if(adminBuild||room)return;let r=null;if(window.NET&&NET.enabled)r=await NET.room();else{if(!window.claude||!window.claude.use)return;r=await window.claude.use('room')}if(!r)return;room=r;
  r.onPeers(ch=>{const me=ch.peers.find(p=>p.sameTab);if(me)myPeer=me.peer;others=ch.peers.filter(p=>!p.sameTab).map(readPeer).filter(Boolean);
    for(const p of ch.left){const o=byPeer[p.peer];if(o&&!p.sameTab)logLine(t('left',o.n),'sys');delete byPeer[p.peer]}},()=>{room=null;others=[]});
  pushPresence(true)}catch(e){room=null}}
if(!(window.NET&&NET.enabled))startRoom();

let talkOn=false, careFrame=null;
function updateCareClock(timestamp){
  if(mode!=='play'||P.rank<4||document.hidden){careFrame=null;return;}
  if(careFrame!==null)P.careClock=(P.careClock||0)+Math.max(0,timestamp-careFrame)*60/1000;
  careFrame=timestamp;
}
const FRAME_MS=1000/60,MAX_FRAME_STEPS=5;
let lastFrame=null,frameBudget=0;
function simulationSteps(timestamp){
  if(lastFrame===null){lastFrame=timestamp;return 1}
  const elapsed=Math.max(0,timestamp-lastFrame);
  lastFrame=timestamp;
  frameBudget=Math.min(frameBudget+elapsed,FRAME_MS*MAX_FRAME_STEPS);
  const steps=Math.floor((frameBudget+.001)/FRAME_MS);
  frameBudget=Math.max(0,frameBudget-steps*FRAME_MS);
  return steps;
}
document.addEventListener('visibilitychange',()=>{
  careFrame=lastFrame=null;frameBudget=0;
  if(document.hidden)clearKeys();
});
function loop(timestamp=performance.now()){
  requestAnimationFrame(loop);
  updateCareClock(timestamp);
  const steps=simulationSteps(timestamp);
  if(!steps)return;
document.body.classList.toggle('playing',mode==='play');if(pendingTrip&&mode==='play'){startTrip(pendingTrip.kind,pendingTrip.to,pendingTrip.from);trip.orig=pendingTrip.orig;trip.home=pendingTrip.home;trip.ticket=pendingTrip.ticket;pendingTrip=null}
  if(mode==='trip'){navRefresh();drawTrip();return}
  for(let i=0;i<steps&&mode==='play';i++)update();
  bg();world();hud();navRefresh();
  if(IS_MOBILE){
    const sprint=$('tSprint');
    sprint.hidden=mode!=='play'||!canSprint();
    if(!sprint.hidden){
      sprint.textContent=dL('달리기','Run');
      sprint.setAttribute('aria-pressed',String(sprintToggle));
    }
    const arrow=$('tArrow');
    arrow.hidden=mode!=='play'||MAPS[P.map].safe||P.arrowAmmo<=0;
    if(!arrow.hidden){arrow.textContent='➶ '+P.arrowAmmo;arrow.setAttribute('aria-label',dL(`화살 ${P.arrowAmmo}발 쏘기`,`Shoot arrow · ${P.arrowAmmo} left`));}
    const m=MAPS[P.map],on=mode==='play'&&(m.npcs.some(nearNpc)||m.portals.some(atPortal));if(on!==talkOn){talkOn=on;$('tTalk').classList.toggle('on',on)}}
}
// ================= 📷 사진 찍기 =================
let shotFlash=0;
async function takePhoto(){
  const src=$('c'),owner=myUid(),photo={id:photoId(),kind:'screenshot',date:todayKey(),place:mapName(P.map)};
  try{
    const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
    canvas.width=720;canvas.height=500;
    c.fillStyle='#fff7e7';c.fillRect(0,0,720,500);
    c.drawImage(src,30,30,660,371);
    c.textAlign='center';c.textBaseline='middle';c.fillStyle='#526b5e';c.font='21px Jua, sans-serif';
    c.fillText(`${photo.place} · ${photoDisplayDate(photo)}`,360,451,620);
    const url=canvas.toDataURL('image/png');
    shotFlash=1;
    flow(photoDlg,url,photoFilename(photo),photo,{owner,canvas});
  }catch(e){
    msg=dL('사진을 찍지 못했어요.','Could not take a photo.');msgT=160;
  }
}
const MILESTONE_LABELS={
  followup:['새 생활의 시작 수료','Follow-up complete'],
  led:['순원과 순모임 6과 완료','Six follow-up sessions together'],
  nltc:['LTC 수료','NLTC complete'],
  mdt:['예비순장훈련 수료','MDT complete'],
  md:['순장 임명','MD appointment'],
  send:['평생순장 파송','Lifelong MD commissioning']
};
async function milestoneStep(kind,dialog,npc){
  const owner=myUid(),photo={id:photoId(),takenAt:Date.now(),kind,date:todayKey(),theme:Math.floor(Math.random()*3),locale:lang,
    people:[{look:look.slice(),name,wear:P.wear.slice()}]};
  if(npc)photo.people.push({look:npc.look.slice(),name:npcN(npc.id)});
  const choice=await step({...dialog,keep:1,opts:[
    {t:dL('📷 기념사진 찍기','📷 Take a commemorative photo'),v:'photo',ok:1},
    {t:dialog.btn,ok:1}
  ]});
  if(choice.v!=='photo')return;
  try{
    const canvas=drawMilestonePhoto(photo);
    await photoDlg(canvas.toDataURL('image/png'),photoFilename(photo),photo,{owner,canvas});
  }catch(e){
    console.error(e);
    await step({title:dL('사진을 만들지 못했어요','Could not create the photo'),btn:t('close'),noStop:1});
  }
}
function drawMilestonePhoto(photo){
  const o=document.createElement('canvas');o.width=720;o.height=780;
  const c=o.getContext('2d'),width=o.width, left=30, top=30, pictureW=660,pictureH=595;
  c.fillStyle='#fff7e7';c.fillRect(0,0,width,o.height);
  const themes=[
    ['#9fcbc7','#ffe7bf','#8eac93','#c8d5a8'],
    ['#b7bde5','#f9c7ab','#9d95b3','#bcb6c4'],
    ['#a5cfe4','#f4efcc','#7aabae','#b3cfb2']
  ];
  const [sky,light,hill,ground]=themes[photo.theme]||themes[0];
  c.save();
  rr(c,left,top,pictureW,pictureH,12);c.clip();
  const wash=c.createLinearGradient(0,top,0,top+pictureH);
  wash.addColorStop(0,sky);wash.addColorStop(1,light);c.fillStyle=wash;c.fillRect(left,top,pictureW,pictureH);
  c.fillStyle='#fff2ce';c.beginPath();c.arc(554,144,63,0,Math.PI*2);c.fill();
  c.fillStyle=hill;c.beginPath();c.moveTo(left,382);
  c.quadraticCurveTo(190,196,349,365);c.quadraticCurveTo(531,212,690,361);
  c.lineTo(690,625);c.lineTo(left,625);c.fill();
  c.fillStyle=ground;c.beginPath();c.moveTo(left,490);
  c.quadraticCurveTo(216,400,365,487);c.quadraticCurveTo(548,422,690,470);
  c.lineTo(690,625);c.lineTo(left,625);c.fill();
  for(let i=0;i<30;i++){
    const x=50+i*103%620,y=95+i*83%480;
    c.fillStyle=['#fff4d2','#f6cab2','#f8df9c'][i%3];
    c.beginPath();c.ellipse(x,y,3+i%4,2+i%3,i,0,Math.PI*2);c.fill();
  }
  photo.people.forEach((person,i)=>{
    const x=photo.people.length===1?360:255+i*210;
    c.save();c.translate(x,516);c.scale(4,4);
    drawChar(c,0,0,person.look,i===0?1:-1,0,{celebrate:true,wear:person.wear});
    rr(c,-12,-23,24,15,2.5);c.fillStyle='#fff8e7';c.fill();
    c.strokeStyle='#aa855f';c.lineWidth=1;c.stroke();
    c.fillStyle='#dabc80';c.fillRect(-8,-20,16,1);c.fillRect(-8,-17,12,1);
    c.beginPath();c.arc(6,-12,2.3,0,Math.PI*2);c.fillStyle='#b36d59';c.fill();
    const skin=SKIN[person.look[0]]||SKIN[1];
    c.fillStyle=skin;c.strokeStyle='#594238';c.lineWidth=.8;
    for(const side of [-1,1]){
      c.beginPath();c.ellipse(side*11,-12,2.4,2.8,0,0,Math.PI*2);c.fill();c.stroke();
    }
    c.restore();
  });
  c.restore();
  c.textAlign='center';c.textBaseline='middle';
  c.fillStyle='#725644';c.font='20px Jua, sans-serif';
  c.fillText(photo.people.map(p=>p.name).join('  ·  '),width/2,650,630);
  const label=MILESTONE_LABELS[photo.kind][photo.locale==='ko'?0:1];
  rr(c,107,677,506,72,12);c.strokeStyle='#658272';c.lineWidth=2.5;c.setLineDash([5,3]);c.stroke();c.setLineDash([]);
  c.fillStyle='#476451';c.font='26px Jua, sans-serif';c.fillText(label,width/2,702,470);
  c.font='17px sans-serif';c.fillText(photoDisplayDate(photo),width/2,730,470);
  return o;
}
let albumDatabase, homeMilestoneCache;
function albumStore(mode,operation){
  if(!albumDatabase)albumDatabase=new Promise((resolve,reject)=>{
    const req=window.indexedDB.open('tfj-photo-album',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('photos',{keyPath:'id'}).createIndex('owner','owner');
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error);
  }).catch(error=>{albumDatabase=null;throw error;});
  return albumDatabase.then(db=>new Promise((resolve,reject)=>{
    const tx=db.transaction('photos',mode),req=operation(tx.objectStore('photos'));
    tx.oncomplete=()=>resolve(req.result);
    tx.onabort=()=>reject(tx.error||req.error);
  }));
}
function photoId(){return window.crypto?.randomUUID?.()||Date.now()+'-'+newUid();}
function photoDisplayDate(photo){
  const [year,month,day]=String(photo.date).split('-').map(Number);
  if(!year||month<1||month>12||day<1||day>31)return photo.date;
  if((photo.locale||lang)==='ko')return [year,month,day].map(n=>String(n).padStart(2,'0')).join('-');
  return new Intl.DateTimeFormat('en-ZA',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
    .format(new Date(Date.UTC(year,month-1,day)));
}
function photoFilename(photo){
  const date=String(photo.date).split('-').map(part=>part.padStart(2,'0')).join('');
  const time=photo.takenAt?new Date(photo.takenAt):null;
  const clock=time?[time.getHours(),time.getMinutes(),time.getSeconds()].map(n=>String(n).padStart(2,'0')).join(''):'';
  return `TFJ_${date}${clock?'_'+clock:''}.png`;
}
function photoLabel(photo){
  return photo.kind==='screenshot'?photo.place:MILESTONE_LABELS[photo.kind]?.[lang==='ko'?0:1]||'TFJ World';
}
async function albumCanvas(photo){
  if(photo.kind!=='screenshot')return drawMilestonePhoto(photo);
  const image=new Image(),url=URL.createObjectURL(photo.image);
  try{
    await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=reject;image.src=url;});
    const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;
    canvas.getContext('2d').drawImage(image,0,0);
    return canvas;
  }finally{URL.revokeObjectURL(url);}
}
function framedPhoto(){
  try{return JSON.parse(localStorage.getItem('ssm-home-photo:'+myUid())||'null');}catch(e){return null;}
}
function homeMilestone(){
  const key='ssm-home-photo:'+myUid();
  if(homeMilestoneCache?.key===key)return homeMilestoneCache.canvas;
  const photo=framedPhoto(),cache={key,canvas:null};
  homeMilestoneCache=cache;
  if(photo?.kind==='screenshot'){
    albumStore('readonly',store=>store.get(photo.id)).then(record=>{
      if(record?.owner===myUid())return albumCanvas(record).then(canvas=>{cache.canvas=canvas;});
    }).catch(()=>{});
  }else if(photo&&MILESTONE_LABELS[photo.kind]){
    try{cache.canvas=drawMilestonePhoto(photo);}catch(e){}
  }
  return cache.canvas;
}
async function photoAlbum(){
  let photos=[];
  try{photos=await albumStore('readonly',store=>store.index('owner').getAll(myUid()));}catch(e){}
  const framed=framedPhoto();
  if(framed&&framed.kind!=='screenshot'&&!photos.some(p=>p.id===framed.id))photos.push(framed);
  photos.sort((a,b)=>(b.takenAt||0)-(a.takenAt||0));
  let category='milestone',page=0, notice='';
  for(;;){
    const filtered=photos.filter(photo=>(photo.kind==='screenshot')===(category==='screenshot'));
    const pages=Math.max(1,Math.ceil(filtered.length/6)),visible=filtered.slice(page*6,page*6+6);
    const panel=$('dlgP');
    panel.innerHTML=`<h2>${esc(dL('TFJ 앨범','TFJ Album'))}</h2>
      <div class="row tabs"><button class="btn sm ${category==='milestone'?'main':''}" id="albumMilestone">${esc(dL('기념사진','Milestones'))}</button>
      <button class="btn sm ${category==='screenshot'?'main':''}" id="albumScreenshot">${esc(dL('스크린샷','Screenshots'))}</button></div>
      <div class="photoAlbumGrid">${visible.map((photo,i)=>`<button class="btn photoAlbumTile" data-photo="${i}"><canvas width="112" height="112" aria-hidden="true"></canvas><span>${esc(photoLabel(photo))}</span><small>${esc(photoDisplayDate(photo))}${framedPhoto()?.id===photo.id&&(photo.id||photo===framed)?' · '+esc(dL('걸려 있음','On display')):''}</small></button>`).join('')}</div>
      ${visible.length?'':`<p>${esc(dL('아직 찍은 사진이 없어요.','You haven’t taken any photos here yet.'))}</p>`}
      ${notice?`<p class="ref" role="status">${esc(notice)}</p>`:''}
      <div class="row">${pages>1?`<button class="btn sm" id="albumPrev" ${page===0?'disabled':''}>${esc(t('back'))}</button><span>${page+1} / ${pages}</span><button class="btn sm" id="albumNext" ${page+1===pages?'disabled':''}>${esc(t('next'))}</button>`:''}
      <button class="btn" id="albumClose">${esc(t('back'))}</button></div>`;
    const selection=await new Promise(resolve=>{
      const buttons=panel.querySelectorAll('[data-photo]');
      buttons.forEach((button,i)=>{
        const thumb=button.querySelector('canvas');
        albumCanvas(visible[i]).then(image=>{
          const factor=Math.min(112/image.width,112/image.height);
          thumb.getContext('2d').drawImage(image,(112-image.width*factor)/2,(112-image.height*factor)/2,image.width*factor,image.height*factor);
        }).catch(()=>{});
        button.onclick=()=>resolve(i);
      });
      $('albumClose').onclick=()=>resolve('close');
      $('albumMilestone').onclick=()=>resolve('milestone');
      $('albumScreenshot').onclick=()=>resolve('screenshot');
      if($('albumPrev'))$('albumPrev').onclick=()=>resolve('prev');
      if($('albumNext'))$('albumNext').onclick=()=>resolve('next');
    });
    if(selection==='close')return;
    if(selection==='milestone'||selection==='screenshot'){category=selection;page=0;continue}
    if(selection==='prev'||selection==='next'){page+=selection==='prev'?-1:1;continue}
    const photo=visible[selection];
    try{
      const canvas=await albumCanvas(photo);
      await photoDlg(canvas.toDataURL('image/png'),photoFilename(photo),photo);
    }catch(e){notice=dL('사진을 열지 못했어요.','Could not open this photo.');}
  }
}
function photoActionIcon(action,label){
  const paths={
    album:'<rect x="2.5" y="4" width="11.5" height="16" rx="2"/><path d="m5 15 3-4 3.5 4M19.5 9v6m-3-3h6"/>',
    download:'<path d="M12 3v12m-4-4 4 4 4-4M5 16v4h14v-4"/>',
    close:'<path d="m6 6 12 12M18 6 6 18"/>',
    hang:'<rect x="3" y="5" width="18" height="15" rx="2"/><path d="m5 17 5-5 4 4 3-3 2 2m-9-10 2-2 2 2"/>'
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${paths[action]}</svg><span>${esc(label)}</span>`;
}
function shareablePhoto(url,filename){
  if(!IS_MOBILE||typeof navigator.share!=='function'||typeof navigator.canShare!=='function')return null;
  try{
    const bytes=Uint8Array.from(atob(url.slice(url.indexOf(',')+1)),char=>char.charCodeAt(0));
    const data={files:[new File([bytes],filename,{type:'image/png'})]};
    return navigator.canShare(data)?data:null;
  }catch(e){return null}
}
async function photoDlg(url,fn,photo=null,capture=null){
  const shared=shareablePhoto(url,fn);
  const body=`<img id="shotImage" src="${url}" alt="" style="display:block;margin:0 auto;max-width:100%;max-height:38vh;-webkit-touch-callout:default;border-radius:12px;border:3px solid #fff;box-shadow:0 2px 10px rgba(0,0,0,.18)">
    <div class="row photoActions" id="shotRow"><button class="btn main photoAction" id="shotDevice">${photoActionIcon('download',dL('기기에 저장','Save to device'))}</button>
    ${capture?`<button class="btn photoAction" id="shotAlbum">${photoActionIcon('album',dL('TFJ 앨범','TFJ Album'))}</button>`:photo?`<button class="btn photoAction" id="shotHang">${photoActionIcon('hang',dL('내 집에 걸기','Hang at home'))}</button>`:''}</div>
    <p class="ref" id="shotMsg" role="status"></p>
    ${shared?`<div class="row photoActions"><button type="button" class="btn sm" id="shotDownload" hidden>${esc(dL('PNG 다운로드','Download PNG'))}</button></div>`:''}`;
  const done=step({title:'📷 '+dL('찰칵!','Snap!'),body,btn:t('close'),noStop:1});
  const device=$('shotDevice'),album=$('shotAlbum'),hang=$('shotHang'),notice=$('shotMsg');
  const close=$('sN'),row=$('shotRow'),oldRow=close.parentElement;
  close.classList.remove('main');close.classList.add('photoAction');close.innerHTML=photoActionIcon('close',t('close'));row.appendChild(close);if(!oldRow.children.length)oldRow.remove();
  const download=()=>{
    const link=document.createElement('a');
    link.href=url;link.download=fn;document.body.appendChild(link);
    try{
      link.click();
      notice.textContent=IS_MOBILE?dL('파일 앱의 다운로드를 확인해 주세요. 저장 메뉴를 열려면 사진을 길게 눌러 보세요.','Check Downloads in your Files app. You can also touch and hold the photo for saving options.'):
        dL('브라우저의 다운로드 목록을 확인해 주세요.','Check your browser’s downloads.');
    }finally{link.remove();}
  };
  if(shared){
    const fallback=$('shotDownload');
    fallback.onclick=download;
    device.onclick=async()=>{
      device.disabled=true;
      notice.textContent=dL('기기 메뉴에서 사진 저장 옵션을 선택해 주세요.','Choose a photo-saving option in your device’s menu.');
      fallback.hidden=false;
      try{await navigator.share(shared)}
      catch(e){
        if(e?.name!=='AbortError')notice.textContent=dL('기기 메뉴를 열지 못했어요. PNG를 받거나 사진을 길게 눌러 보세요.','Could not open the device menu. Download the PNG or touch and hold the photo.');
      }finally{device.disabled=false}
    };
  }else device.onclick=download;
  if(album)album.onclick=async()=>{
    album.disabled=true;
    try{
      const record={...photo,owner:capture.owner};
      if(photo.kind==='screenshot'){
        record.image=await new Promise(resolve=>capture.canvas.toBlob(resolve,'image/jpeg',.86));
        if(!record.image)throw Error('Image could not be encoded');
      }
      await albumStore('readwrite',store=>store.put(record));
      album.innerHTML=photoActionIcon('album',dL('TFJ 앨범에 저장됨','Saved to TFJ Album'));
    }catch(e){
      notice.textContent=dL('TFJ 앨범에 저장하지 못했어요.','Could not save to TFJ Album.');
      album.disabled=false;
    }
  };
  if(hang)hang.onclick=()=>{
    try{
      const {image,owner,...data}=photo;
      localStorage.setItem('ssm-home-photo:'+myUid(),JSON.stringify(photo.kind==='screenshot'?{kind:photo.kind,id:photo.id}:data));
      homeMilestoneCache=null;
      notice.textContent=dL('내 집의 사진 액자에 걸었어요.','Hung in your home photo frame.');
    }catch(e){notice.textContent=dL('이 기기에 저장할 수 없어요.','Could not save on this device.');}
  };
  await done;
}

// 🎵 오른쪽 위(퀘스트 알리미 왼쪽) 음악 표시 — 재생 중이면 흰 막대가 춤추고, 누르면 켜고 끄기
const BGM_ICO={x:W-292-34,y:14,w:26,h:22};
// 퀘스트 알리미 접기/펼치기 (제목 줄을 누르면) — 기기마다 기억
const QMIN={on:(()=>{try{return localStorage.getItem('ssm-qmin')==='1'}catch(e){return false}})(),h:30};
const MMIN={on:(()=>{try{return localStorage.getItem('ssm-mmin')==='1'}catch(e){return false}})()};
function toggleMini(){MMIN.on=!MMIN.on;try{localStorage.setItem('ssm-mmin',MMIN.on?'1':'0')}catch(e){}}
function toggleQuest(){QMIN.on=!QMIN.on;try{localStorage.setItem('ssm-qmin',QMIN.on?'1':'0')}catch(e){}}
function bgmPlaying(){return BGM.on&&BGM.ctx&&BGM.ctx.state==='running'&&!!BGM.key}
function drawBgmIcon(){const on=bgmPlaying(),b=BGM_ICO;g.save();g.globalAlpha=on?.55:.25;g.fillStyle='#fff';g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=2;g.shadowOffsetY=1;
  for(let i=0;i<4;i++){const h=on?5+11*(.5+.5*Math.sin(tk*.09+i*1.7)):4;rr(g,b.x+3+i*6,b.y+b.h-2-h,3.2,h,1.6);g.fill()}
  if(!on){g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(b.x+2,b.y+b.h-1);g.lineTo(b.x+b.w-2,b.y+3);g.stroke()}
  g.restore()}
$('c').addEventListener('pointerdown',e=>{if(mode!=='play')return;const r=$('c').getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H,b=BGM_ICO;
  if(!QMIN.on&&QMIN.guideY&&x>W-282&&x<W-22&&y>=QMIN.guideY&&y<=QMIN.guideY+24){
    const id=nextLessonFriend();if(id)navSet('town:'+id);
    e.stopPropagation();return;
  }
  if(x>W-292&&x<W-12&&y>10&&y<12+QMIN.h+4){toggleQuest();e.stopPropagation();return}
  if(x>10&&x<224&&y>10&&y<38){toggleMini();e.stopPropagation();return}
  if(x>b.x-8&&x<b.x+b.w+8&&y>b.y-8&&y<b.y+b.h+8){bgmSet(!BGM.on,BGM.vol);if(BGM.on){bgmInit();if(BGM.ctx&&BGM.ctx.state!=='running')BGM.ctx.resume();bgmPlay(songFor(P.map))}e.stopPropagation()}});
loop();
}

