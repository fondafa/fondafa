'use strict';
/* Proč hru hrát a vracet se k ní: první kroky nováčka, zabití za sebou, žebříček měsíce a celá obrazovka. */

/* ---------- PRVNÍ KROKY ---------- */
// S.uvod: 0 nový hráč, 1 hotovo, 2 pustil si je znovu v nastavení
const uvodSloup=svetSloup(0xffd35a,.65),UVOD_PENEZ=200,UVOD_HER=5,OCHRANA=20,maZbran=()=>me.bat.z.some(Boolean),vPrvnich=()=>S.uvod===2||!S.uvod&&S.her<=UVOD_HER;
let uvKolo=-1,uvI=0,uvT=0,uvRoz=0,uvUsel=0,uvPos=null,uvTxt='';
const ovlada=(d,k,p)=>zarizeni==='dotyk'?d:zarizeni==='pad'?p:k,nejbliz=L=>{let b=null,n=1e9;for(const q of L){const d=Math.hypot(q.x-me.x,q.z-me.z);if(d<n){n=d;b=q}}return b};
const uvTruhla=()=>nejbliz(truhly.filter(c=>!c.ot&&c.zem&&!mimo(c.x,c.z))),uvZbran=()=>nejbliz([...veci.values()].filter(v=>!HAZ[v.k]&&W[v.k]&&!nechci(v)&&Math.hypot(v.x-me.x,v.z-me.z)<14));
const UVOD=[
 {t:()=>ovlada(S.set.dStr?jz`Táhni prstem vlevo a rozhlédni se`:jz`Táhni prstem vpravo a rozhlédni se`,jz`Rozhlédni se myší`,jz`Rozhlédni se pravou páčkou`),ok:()=>uvRoz>1},
 {t:()=>ovlada(S.set.dStr?jz`Vpravo táhni páčku nahoru a běž`:jz`Vlevo táhni páčku nahoru a běž`,jz`Jdi dopředu klávesou `+nazevKl(klavesa('vpred')),jz`Jdi levou páčkou dopředu`),ok:()=>uvUsel>7},
 {t:()=>jz`Dojdi k truhle a otevři ji`,cil:uvTruhla,ok:()=>statT>0||maZbran()},
 {t:()=>uvZbran()?jz`Seber zbraň, stačí přes ni přejít`:jz`Tady zbraň nebyla. Otevři další truhlu`,cil:()=>uvZbran()||uvTruhla(),ok:maZbran},
 {t:()=>ovlada(jz`Namiř na soupeře a drž Útok`,jz`Namiř na soupeře a útoč: `+nazevKl(klavesa('utok')),jz`Namiř na soupeře a drž `+popisek('utok')),ok:()=>me.kills>0},
 {t:()=>jz`Zůstaň v zóně. Cestu ti ukáže bílá čára na mapce`,ok:()=>uvT>8}];
function krokUvodu(dt){const on=vPrvnich()&&!me.dead&&!G.stav,e=$('kroky');if(uvKolo!==koloC){uvKolo=koloC;uvI=uvT=uvRoz=uvUsel=0;uvPos=null;uvTxt=''}
 if(e.hidden===on)e.hidden=!on;if(!on){uvodSloup.visible=false;return}
 uvT+=dt;if(uvPos){uvRoz+=Math.abs(uhel(yaw-uvPos.r));const d=Math.hypot(me.x-uvPos.x,me.z-uvPos.z);if(d<3)uvUsel+=d}uvPos={x:me.x,z:me.z,r:yaw};
 // kdo je napřed, tomu se splněné kroky přeskočí
 let n=uvI;for(let i=uvI;i<UVOD.length-1;i++)if(UVOD[i].ok()&&(i===uvI||i>1))n=i+1;if(n===uvI&&uvI===UVOD.length-1&&UVOD[uvI].ok()){const po=S.uvod!==2;S.uvod=1;e.hidden=true;uvodSloup.visible=false;if(po){S.coins+=UVOD_PENEZ;refresh()}toast(jz`První kroky zvládnuté!`+(po?' +'+UVOD_PENEZ+jz` peněz`:''),'lvl2');SFX.buy();save();return}
 if(n!==uvI){uvI=n;uvT=0;SFX.klik()}
 const u=UVOD[uvI],c=u.cil?.(),d=c?Math.hypot(c.x-me.x,c.z-me.z):0,t=u.t()+(c&&d>3?', '+Math.round(d)+' m':'');if(t!==uvTxt){uvTxt=t;$('krN').textContent=(uvI+1)+'/'+UVOD.length;$('krT').textContent=t}
 const s=$('krS');s.hidden=!(c&&d>3);if(c){s.style.transform=`rotate(${uhel(yaw-Math.atan2(c.x-me.x,c.z-me.z))}rad)`;const m=daleko(c.x,c.z);uvodSloup.position.set(c.x,(c.y??hAt(c.x,c.z))-.5,c.z);uvodSloup.scale.set(.5+m*.008,60,.5+m*.008)}uvodSloup.visible=!!c}
$('odU').onclick=()=>{S.uvod=2;uvKolo=-1;save();SFX.pick();zavriNast();if(mode==='play'){if(paused)resume()}else volba()};

/* ---------- ZABITÍ ZA SEBOU ---------- */
let serKolo=-1,serT=-99,serN=0;const SERIE=['','',jz`Dva za sebou!`,jz`Tři za sebou!`,jz`Čtyři za sebou!`],MILNIK={15:jz`Tebe nikdo nezastaví! 15 zabití`}; // 5, 10 a 20 zabití oznámí odměna
function serie(){if(serKolo!==koloC){serKolo=koloC;serT=-99;serN=0}serN=G.t-serT<12?serN+1:1;serT=G.t;if(serN>1){const b=20*Math.min(5,serN-1);S.coins+=b;toast((SERIE[serN]||serN+jz` za sebou!`)+' +'+b+jz` peněz`,'lvl2');for(let i=0;i<Math.min(5,serN);i++)tone(420*1.19**i,430*1.19**i,.13,'triangle',.22,i*.07)}
 if(MILNIK[killsM]){toast(MILNIK[killsM],'lvl2');SFX.gong()}}

/* ---------- ŽEBŘÍČEK MĚSÍCE ---------- */
// u jména v databázi je i číslo r: měsíc a počet výher dohromady, takže se dá seřadit a loňské výhry se nepletou
const zebMes=()=>{const[r,m]=mesic().split('-');return(+r*12+ +m)*1e5};let zebZap=-1,zebBezi=null,zebC=0;
async function zapisVyhry(){if(!jmDb||!S.jm)return;if(zebBezi){await zebBezi;return zapisVyhry()}const z=zebMes(),n=Math.min(99999,vyhryM().n|0),r=z+n;if(r===zebZap||!n&&zebZap<=z)return;
 zebBezi=zapisJm({r,l:S.lvl}).catch(()=>{});await zebBezi;zebBezi=null;zebZap=r}
const vyher=n=>fmt(n)+' '+(n===1?jz`výhra`:n>1&&n<5?jz`výhry`:jz`výher`);
function zebRadek(p,n,l,v,ja){const li=document.createElement('li');if(ja)li.className='ja';for(const[t,x]of[['b',p],['span',n],['small',l?'level '+l:''],['strong',vyher(v)]]){const e=document.createElement(t);e.textContent=x;li.append(e)}return li}
async function zebricek(){const c=++zebC,L=$('zebL'),p=t=>{$('zebP').textContent=t},z=zebMes(),kdy=jz`v `+VMESICI[+mesic().slice(5)-1];$('zeb').classList.add('on');L.replaceChildren();if(!jmDb){p(jz`Žebříček uvidíš, až se přihlásíš ke svému účtu Claude.`);return}p(jz`Načítám…`);
 try{await zapisVyhry();const s=await Promise.race([jmDb.collection('jmena').where('r','>',z).where('r','<',z+1e5).orderBy('r','desc').limit(10).get(),new Promise((_,x)=>setTimeout(x,10000))]);if(c!==zebC)return;
  const R=s.docs.map(d=>({id:d.id,...d.data()})).filter(d=>d.n),n=vyhryM().n;let mam=0,por=0;L.replaceChildren(...R.map((d,i)=>{const v=Math.floor(d.r-z),ja=d.id===jmId;if(ja)mam=1;if(!i||d.r!==R[i-1].r)por=i+1;return zebRadek(por+'.',upravJmeno(d.n),clamp(d.l|0,0,MAX_LVL),v,ja)}));if(!mam)L.append(zebRadek('',S.name,S.lvl,n,1));
  p(R.length?jz`Nejvíc výher `+kdy+jz`. Prvního se začíná znovu.`:jz`Zatím tu ${kdy} nikdo nevyhrál. Buď první!`)}catch(e){if(c===zebC)p(jz`Žebříček se nenačetl. Zkontroluj internet a zkus to znovu.`)}}
$('goZeb').onclick=zebricek;$('zebX').onclick=()=>$('zeb').classList.remove('on');

/* ---------- CELÁ OBRAZOVKA ---------- */
// v Chromu zmizí lišty a telefon se sám otočí; starší iPady mají stejnou věc pod jménem webkit…
const ELC=document.documentElement,jeCela=()=>document.fullscreenElement||document.webkitFullscreenElement,umiCelou=()=>!!((document.fullscreenEnabled||document.webkitFullscreenEnabled)&&(ELC.requestFullscreen||ELC.webkitRequestFullscreen));
function celaObr(){if(!umiCelou()||jeCela())return;try{Promise.resolve(ELC.requestFullscreen?ELC.requestFullscreen({navigationUI:'hide'}):ELC.webkitRequestFullscreen()).then(()=>touch?screen.orientation?.lock?.('landscape'):0).catch(()=>{})}catch(e){}}
// kde to prohlížeč nedovolí, řádek zůstane a poradí, jak na to
function radaCela(){if(umiCelou())return'';if(matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches||navigator.standalone)return jz`Hra už běží přes celou obrazovku.`;let ram=0;try{ram=window.top!==window.self}catch(e){ram=1}if(ram)return jz`V aplikaci Claude to nejde. Otevři hru v prohlížeči na fondafa.github.io/fondafa.`;
 return/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1?jz`Klepni v prohlížeči na Sdílet a na Přidat na plochu. Hra spuštěná z plochy je přes celou obrazovku.`:jz`Tenhle prohlížeč to neumí. Zkus Chrome.`}
{const r=radaCela();$('sCel').hidden=!!r;$('celN').hidden=!r;$('celN').textContent=r}
$('sCel').addEventListener('change',e=>{if(+e.target.value)celaObr();else if(jeCela())Promise.resolve((document.exitFullscreen||document.webkitExitFullscreen).call(document)).catch(()=>{})});
