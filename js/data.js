'use strict';
/* Pravidla hry, seznamy a ukládání. Tady se dá všechno snadno přeladit. */
const T=window.THREE;
// herní plocha: na telefonu drženém na výšku je celá otočená o čtvrt otáčky, aby se hrálo na ležato
let W0=innerWidth,H0=innerHeight,otoc=0;
const PX=e=>otoc?e.clientY:e.clientX,PY=e=>otoc?H0-e.clientX:e.clientY,obd=el=>{const r=el.getBoundingClientRect();return otoc?{left:r.top,right:r.bottom,top:H0-r.right,bottom:H0-r.left,width:r.height,height:r.width}:r};
const $=i=>document.getElementById(i),rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pick=a=>a[Math.random()*a.length|0],fmt=n=>Math.round(n).toLocaleString(jazyk==='cs'?'cs-CZ':'en-US'),lerp=(a,b,t)=>a+(b-a)*t,hladce=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const PI=Math.PI;
const uhel=a=>((a+PI*3)%(PI*2)+PI*2)%(PI*2)-PI; // rozdíl úhlů do rozsahu -PI..PI

/* ---------- PRAVIDLA ---------- */
const MAX_HRACU=75,POCET_TRUHEL=300;
const KRUH_PO=120,KRUH_TRVA=45;                       // každé 2 minuty se zóna 45 sekund zmenšuje
const KRUH_R=[220,160,110,72,44,24,10,0];             // 8 čtvercových zón: půlka strany po jednotlivých zmenšeních (metry)
const KRUH_DMG=[1,1,2,3,5,8,10,12];                   // kolik životů za sekundu bere bouře v každé zóně (štít nechává být)
// bedýnky s náboji mají čísla až za truhlami a zlatými truhlami, aby se ve zprávách mezi hráči nepletly
const PRVNI_BEDNA=POCET_TRUHEL+KRUH_R.length-1,POCET_BEDEN=210;
const MAX_JABLEK=5,MAX_LEKAREN=2,MAX_GRANATU=4,JABLKO_STIT=25,LEKARNA_HP=100,CAS_JABLKO=1.1,CAS_LEKARNA=2.8;
const XP_STEP=10000,KILL_XP=500,EMPTY_COINS=10;       // level 1 potřebuje 10 000 XP, každý další o 10 000 víc; zabití = 500 × level soupeře
const ODMENA_HLEDANY=100,VYHRA_XP=8000,VYHRA_PENEZ=1000;
const MAX_LVL=50;                                     // nejvyšší úroveň hráče i botů
const need=l=>l*XP_STEP;
// šance, že je v truhle léčení, a po kolika kusech padá
const SANCE_JABLKO=.33,JABLEK_V_TRUHLE=2,SANCE_LEKARNA=.25,LEKAREN_V_TRUHLE=1;
// v = jak často je zbraň v truhle, zas = kolik ran má zásobník, preb = za kolik sekund se nabije, balik = kolik nábojů je u ní v truhle
const W={
 ruce:{n:jz`Ruce`,melee:1,dmg:20,range:2.1,cd:.38},
 nuz:{n:jz`Nůž`,v:6,melee:1,dmg:39,range:2.4,cd:.36},
 mec:{n:jz`Meč`,v:8,melee:1,dmg:57,range:3,cd:.62},
 revolver:{n:'Revolver',v:19,gun:1,dmg:32,range:90,cd:.36,zam:1.5,zas:6,nab:'rev',preb:1.5,balik:24},
 brokovnice:{n:jz`Brokovnice`,v:22,gun:1,dmg:13.625,broku:8,rozptyl:.062,range:45,cd:.95,zam:1.25,zas:5,nab:'broky',preb:2.1,balik:15},
 snipa:{n:jz`Snipa`,v:9,gun:1,dmg:100,hlava:205,range:260,cd:1.5,zoom:1,zam:4,zas:4,nab:'sni',preb:2.5,balik:12},
 aerko:{n:'FD-30',v:14,gun:1,auto:1,dmg:20,rozptyl:.014,range:130,cd:.11,zam:1.7,zas:30,nab:'pus',preb:1.9,balik:60},
 ak47:{n:'AK-47',v:16,gun:1,auto:1,dmg:27,rozptyl:.021,range:120,cd:.15,zam:1.55,zas:30,nab:'pus',preb:2.2,balik:60},
 raketomet:{n:jz`Raketomet`,v:4,proj:1,dmg:95,rad:5,speed:36,cd:.6,zam:1.4,zas:1,nab:'rakety',preb:2.2,balik:4},
 granat:{n:jz`Granát`,v:13,proj:1,dmg:90,rad:6,speed:16,cd:1},
 // nezraňuje, ale kdo se na něj dívá, tři sekundy nevidí
 oslep:{n:jz`Oslepovák`,v:10,proj:1,dmg:0,doba:3,rad:16,speed:17,cd:1},
 // není v truhlách, je to odměna za 5 zabití; všem v dosahu dá celých 150
 bomba:{n:jz`Bomba`,proj:1,plno:1,dmg:150,rad:7,speed:18,cd:1}};
// co se hází a nosí po víc kusech
const HAZ={granat:1,oslep:1,bomba:1};
const WK=Object.keys(W);
// každý druh zbraně má svoje náboje: max = kolik se vejde do batohu, j = po kolika se počítají ve zprávách mezi hráči
const NAB={pus:{n:jz`Střední náboje`,p:jz`Do FD-30 a AK-47.`,max:300,j:5,c:'#93b85c'},rev:{n:jz`Lehké náboje`,p:jz`Do revolveru.`,max:50,j:2,c:'#7db0dc'},broky:{n:jz`Broky`,p:jz`Do brokovnice.`,max:80,j:2,c:'#e0624a'},sni:{n:jz`Těžké náboje`,p:jz`Do snipy.`,max:35,j:1,c:'#dcb04e'},rakety:{n:jz`Rakety`,p:jz`Do raketometu.`,max:12,j:1,c:'#b98ad6'}},NK=Object.keys(NAB);
// zásah do hlavy přidá 18 poškození, sniperka dá do hlavy rovnou 205 a jinam 100
const HLAVA_NAVIC=18;
// každá zbraň je jen v jedné variantě
const BARVA_ZBRANE='#a9bcc6';
const LEKY={jablko:{n:jz`Jablko`,max:MAX_JABLEK,cas:CAS_JABLKO},lekarna:{n:jz`Lékárnička`,max:MAX_LEKAREN,cas:CAS_LEKARNA}};
const ARTE={
 hvezda:{n:jz`Šerifova hvězda`,p:jz`Zásahy od soupeřů tě bolí o pětinu míň.`},
 podkovy:{n:jz`Rychlé podkovy`,p:jz`Běháš o 18 % rychleji a skáčeš výš.`},
 oko:{n:jz`Vraní oko`,p:jz`Na mapce vidíš všechny soupeře do 60 metrů.`},
 rubin:{n:jz`Krvavý rubín`,p:jz`Čtvrtina poškození, které rozdáš, ti vrátí životy.`},
 pero:{n:jz`Fénixovo pero`,p:jz`Jednou tě zachrání před smrtí, pak shoří.`},
 maska:{n:jz`Bouřková maska`,p:jz`V bouři ztrácíš jen půlku životů.`},
 zub:{n:jz`Zlatý zub`,p:jz`Dvojnásobek peněz a XP za každého soupeře.`}};
const AK=Object.keys(ARTE),VSE=[...WK,'jablko','lekarna',...AK,...NK]; // pořadí věcí pro online zprávy
const jmenoVeci=v=>W[v.k]?W[v.k].n+(HAZ[v.k]?' × '+v.n:''):NAB[v.k]?NAB[v.k].n+' × '+v.n:LEKY[v.k]?LEKY[v.k].n+(v.n>1?' × '+v.n:''):ARTE[v.k].n;
const OBLIBA=['ak47','aerko','brokovnice','snipa','revolver','raketomet','granat','oslep','mec','nuz','ruce'];
const cenaZbrane=v=>v?({raketomet:75,ak47:103,aerko:100,brokovnice:92,snipa:84,revolver:66,granat:50,oslep:38,mec:42,nuz:30})[v.k]:0; // co je lepší, když se rozhodují boti
// opakovatelná náhoda: ze stejného čísla vyjde všem hráčům totéž
const nahoda=s=>{s=(s|0)||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};

/* ---------- MAPY: každý den jiná, o půlnoci se vystřídají ---------- */
const MAPY=[{id:'zapad',n:jz`Divoký západ`,b:jz`Písečná bouře`},{id:'dzungle',n:jz`Ztracená džungle`,b:jz`Jedovatá mlha`},{id:'mesto',n:'Fondafa City',b:jz`Smogová vlna`}];
function den(){let d;try{d=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Prague',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}catch(e){const t=new Date();d=t.getFullYear()+'-'+(t.getMonth()+1)+'-'+t.getDate()}const[y,m,q]=d.split('-').map(Number);return Math.round(Date.UTC(y,m-1,q)/864e5)}
const mesic=()=>new Date(den()*864e5).toISOString().slice(0,7);
const dnesniMapa=(o=0)=>((den()+o)%MAPY.length+MAPY.length)%MAPY.length;

/* ---------- OVLÁDÁNÍ, které si jde přenastavit: [akce, název, klávesa, tlačítko ovladače] ---------- */
const AKCE=[['vpred',jz`Dopředu`,'KeyW'],['vzad',jz`Dozadu`,'KeyS'],['vlevo',jz`Doleva`,'KeyA'],['vpravo',jz`Doprava`,'KeyD'],['utok',jz`Útok`,'Mouse0',7],['mirit',jz`Zamířit`,'Mouse2',6],['drep',jz`Skrčit se, vstát`,'KeyC',11],
 ['skok',jz`Skok`,'Space',0],['sprint','Sprint','ShiftLeft',10],['akce',jz`Otevřít, vzít, zvednout parťáka`,'KeyE',2],['zada',jz`Parťáka na záda, položit`,'KeyF',1],['z1',jz`Zbraň 1`,'Digit1'],['z2',jz`Zbraň 2`,'Digit2'],['z3',jz`Zbraň 3`,'Digit3'],
 ['dalsi',jz`Další zbraň`,'WheelDown',5],['predchozi',jz`Předchozí zbraň`,'WheelUp',4],['jablko',jz`Sníst jablko`,'Digit4',14],['lekarna',jz`Použít lékárničku`,'Digit5',15],['ruce',jz`Schovat zbraň`,'KeyQ',3],
 ['zahodit',jz`Zahodit zbraň`,'KeyG',13],['nabit',jz`Přebít zbraň`,'KeyR'],['batoh',jz`Batoh a mapa`,'Tab',8],['sila1',jz`Odměna za zabití 1`,'KeyX'],['sila2',jz`Odměna za zabití 2`,'KeyV'],['oznac',jz`Označit místo`,'KeyT'],['tanec',jz`Tanec`,'KeyB',12],['pauza',jz`Pauza`,'KeyP',9]];
const PAD_VZORY={Klasické:{},Střelec:{skok:4,akce:2,dalsi:3,predchozi:null,sprint:10,ruce:5},Levák:{utok:6,mirit:7,dalsi:4,predchozi:5}};
// výchozí klávesa neplatí, když si ji hráč už dřív dal na něco jiného
const volna=(p,a,d)=>{for(const k in p)if(k!==a&&p[k]===d)return false;return true},vych=(a,i)=>AKCE.find(q=>q[0]===a)[i];
const klavesa=a=>{const p=S.set.klav||{},d=vych(a,2);return p[a]??(d!==undefined&&volna(p,a,d)?d:'')},padT=a=>{const p=S.set.padT||{},d=vych(a,3);return a in p?p[a]:d!==undefined&&volna(p,a,d)?d:null};
const HODNOSTI=[[1,jz`Zelenáč`],[3,jz`Pistolník`],[5,jz`Stopař`],[8,jz`Lovec odměn`],[12,jz`Šerif`],[17,jz`Maršál`],[25,jz`Legenda`],[33,jz`Postrach pláně`],[42,jz`Přízrak`],[50,jz`Vládce Fondafy`]],hodnost=l=>HODNOSTI.filter(h=>h[0]<=l).pop()[1];
const SKINS=[
 {id:'poutnik',n:jz`Poutník`,p:0,body:0x9a4334,vest:0x4a3222,legs:0x34425e,skin:0xc98f68,hair:0x3a2415,hat:'cowboy',hc:0x5b3a22,band:0x2f4a5e},
 {id:'serif',n:jz`Šerif`,p:5060,body:0xd9d2c0,vest:0x2b3a56,legs:0x4a3a2c,skin:0xb97c55,hair:0x2a1a10,hat:'cowboy',hc:0xcfc0a0,star:1,stache:0x2e1c10},
 {id:'zlatokop',n:jz`Zlatokop`,p:5120,body:0xb98a4a,vest:0x5e4630,legs:0x4d4438,skin:0xc98f68,hair:0xd8d2c6,hat:'helm',hc:0xc79a2e,stache:0xe6e1d6,beard:0xdedad0},
 {id:'kaktus',n:jz`Kaktusák`,p:5200,body:0x4a7d3f,vest:0x3b6634,legs:0x3d6a37,skin:0x5a944c,hair:0x4a7d3f,hat:'kaktus',hc:0xe0608c},
 {id:'kocka',n:jz`Kočičí bandita`,p:5320,body:0x3c2a4a,vest:0x231a2c,legs:0x26202e,skin:0xc9803c,hair:0xc9803c,hat:'usi',hc:0xc9803c,band:0x1f8c86},
 {id:'duch',n:jz`Duch pouště`,p:5500,body:0xcfe6ee,vest:0xa9ccd8,legs:0xb2cfda,skin:0xe2f1f6,hair:0xf0f8fa,hat:'cowboy',hc:0x9cc3d2,glow:1},
 {id:'plechac',n:jz`Plecháč`,p:5800,body:0x8d98a3,vest:0x6b7681,legs:0x5c6670,skin:0xb4bec7,hair:0x8d98a3,hat:'antena',hc:0xc23a2a,metal:1},
 {id:'kralovna',n:jz`Zlatý vládce`,p:6500,body:0x6d1a40,vest:0xc79a2e,legs:0x3a1226,skin:0xd8ab6e,hair:0x3a2415,hat:'koruna',hc:0xe2b32e,star:1,plast:0xa3221f}];
const BOTU_SKINU=SKINS.length; // tyhle nosí boti; další skiny z obchodu přidává skiny.js
const DANCES=[{id:'vlna',n:jz`Vlna`,p:0},{id:'krok',n:jz`Kovbojský krok`,p:40},{id:'kure',n:jz`Kuřátko`,p:90},{id:'laso',n:jz`Laso`,p:150},{id:'robot',n:jz`Plechový robot`,p:250},{id:'vrtule',n:jz`Vrtule`,p:400},{id:'dupak',n:jz`Dupák`,p:600},{id:'salto',n:jz`Salto mánie`,p:1000}];
// jména botů jsou podle pořadí, aby je online viděli všichni stejně
const NAMES=(()=>{const a=[jz`Rezavý Véna`,jz`Babka Bouchačka`,jz`Bobr Bill`,jz`Knedlík Joe`,jz`Tichá Lída`,jz`Divoký Oto`,jz`Písečná Máňa`,jz`Děda Prach`,jz`Kudrnatá Bára`,jz`Lišák Luboš`,jz`Kulhavý Kája`,jz`Rychlá Růža`,jz`Zubatý Zdeněk`,jz`Teta Dynamit`,jz`Hladový Hugo`,jz`Pepa Podkova`];
 const m=[jz`Prokop`,jz`Matěj`,jz`Vilda`,jz`Čenda`,jz`Bořek`,jz`Standa`,jz`Radek`,jz`Ferda`],f=[jz`Anča`,jz`Tonka`,jz`Fany`,jz`Berta`,jz`Zuzka`,jz`Hedvika`,'Lola'];
 const pm=[jz`Prašný`,jz`Mazaný`,jz`Zarostlý`,jz`Hbitý`,jz`Starý`],pf=[jz`Ryšavá`,jz`Smělá`,jz`Toulavá`];
 for(let i=0;a.length<MAX_HRACU&&i<200;i++){const n=i%3<2?pm[(i*2)%5]+' '+m[(i*3+(i/8|0))%8]:pf[(i/3|0)%3]+' '+f[(i*5+(i/7|0))%7];if(!a.includes(n))a.push(n)}
 return a})();
const jmenoBota=i=>NAMES[i%NAMES.length];

/* ---------- ULOŽENÍ (stejný klíč jako dřív, postup zůstává) ---------- */
const KEY='korist-save-1';
const novyPostup=()=>({rev:0,name:'Hráč',coins:0,xp:0,lvl:1,kills:0,skins:['poutnik'],dances:['vlna'],skin:'poutnik',dance:'vlna',her:0,vyher:0,nej:0,truhel:0,uvod:0,kam:[],kamNe:[],set:{cela:0,diff:0,vol:60,sen:100,gfx:1,rezim:'off',tym:0,mapa:-1,misto:{},senM:100,mirTog:0,drDrz:0,dSen:100,klav:{},padT:{},sloty:{},padSen:100,padMrt:14,padY:0,padVib:1,pomoc:1,dVel:100,dStr:0,dPoz:{}}});
let S=novyPostup();
const adopt=o=>{if(!o||typeof o!=='object')return;S={...S,...o,set:{...S.set,...(o.set||{})}};S.skins=[...S.skins];S.dances=[...S.dances];for(const k of['klav','padT','dPoz','misto'])if(!S.set[k]||typeof S.set[k]!=='object')S.set[k]={};if(!o.vyhryM)delete S.vyhryM};
// výhry za tento měsíc, prvního se začíná od nuly (co hráč vyhrál, než počítadlo vzniklo, patří do prosince 2026)
function vyhryM(){const m=mesic(),v=S.vyhryM;if(!v||v.m!==m)S.vyhryM={m,n:v||m!=='2026-12'?0:S.vyher|0};return S.vyhryM}
try{adopt(JSON.parse(localStorage.getItem(KEY)))}catch(e){}
let hraJede;const bootP=new Promise(r=>hraJede=r); // splní se, až je hra celá načtená a stojí v menu
let cloud=null,cloudT=0,ucetMam;const ucetP=new Promise(r=>ucetMam=r); // účet hráče a databáze, nebo nic
function save(){S.rev++;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}if(cloud&&!cloudT)cloudT=setTimeout(push,6000)}
async function push(){cloudT=0;if(!cloud)return;const r=S.rev;try{await cloud.set(JSON.parse(JSON.stringify(S)))}catch(e){return}if(S.rev!==r&&!cloudT)cloudT=setTimeout(push,6000)}
(async()=>{try{const [u,db]=await Promise.all([window.claude?.use('user'),window.claude?.use('db')]);if(!u||!db)return;const id=await u.id();if(!id)return;setTimeout(()=>ucetMam({db,id}),5000);
 const d=db.doc('data/users/'+id+'/save'),s=await d.get();if(s.metadata?.fromCache&&!s.exists)return;
 if(s.exists&&(s.data().rev||0)>S.rev){adopt(s.data());try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}refresh()}
 cloud=d;ucetMam({db,id});if(S.rev>(s.exists?s.data().rev||0:0))push()}catch(e){}finally{setTimeout(ucetMam,5200)}})();
addEventListener('pagehide',()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}});
