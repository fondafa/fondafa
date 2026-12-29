'use strict';
/* Síť pro veřejný web přes vlastní Worker na Cloudflare (pošťák). Hry se nespojují přímo, takže nikdo nevidí cizí adresu připojení.
   Každý má svůj náhodný kód (ten se nikde nepíše) a k němu jméno, pod kterým ho jde najít.
   Rejstřík: vzkazy, jména a stav kamarádů, kteří se potvrdili navzájem. Místnost: rychlé zprávy lidí z jedné hry nebo party.
   Zbytku hry se to tváří jako společná místnost: presence, peers, onPeers, onConnection. */
const SIT_ADR='wss://fondafa-online.summer-queen-1f48.workers.dev',SIT_ABC='abcdefghjkmnpqrstuvwxyz23456789',KOD=/^[a-hjkmnp-z2-9]{8}$/,JMK=/^[a-z0-9]{2,20}$/,SIT_POLE=new Set('v i n l k j m p g y x w sk t z H o b T r a e D f N c'.split(' '));
const sitS=()=>S.web&&typeof S.web==='object'?S.web:S.web={on:0,kod:'',tok:''},sitZap=()=>!!sitS().on,mujKod=()=>sitS().kod;
const sitNahoda=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>SIT_ABC[b%31]).join('');
let sitR=null,sitMam={},sitChyba='',sitOdkaz='',sitSkryt=0,majObs=0,majDal=0,majJm='',majV=0,sitJinde=0,sitKl='',sitJaKl='',sitT=0;
// oni: kdo mě má mezi kamarády · tady: kdy jsem o něm naposledy slyšel · hledam: koho hledám podle jména
const kdyZas=new Map(),kdyVol=new Map(),nejde=new Map(),oni=new Map(),tady=new Map(),hledam=new Map();
const sitNe=k=>(S.kamNe||[]).includes(k),jeTady=k=>sitRej.lide.has(k)||performance.now()-(tady.get(k)||-1e9)<70000;
// Kdo má hru znovu (ikonka na ploše iPhonu má vlastní paměť, Safari ji po čase maže), má nový kód, ale jeho jméno je ještě chvíli vedené na starém.
// Proto si vezme jméno s pořadím a kdo hledá, projde postupně všechna pořadí.
const SIT_VAR=6,sitVar=(j,v)=>v?j+'zz'+v:j,sitJmeno=()=>sitVen(sitRej,{co:'jmeno',j:sitVar(majJm,majV)});
function sitDalsiJm(){if(majV<SIT_VAR-1){majV++;sitJmeno()}else majObs=1}
const sitTrida=()=>document.body.classList.toggle('sit',sitZap());

/* ---------- SPOJENÍ ---------- */
// jedno připojení k Workeru; lide = co vím o ostatních, min = co ode mě už mají
const sitLinka=cesta=>({cesta,ws:null,ok:0,lide:new Map(),min:{},dal:0,pok:0,slysel:0,ping:0,odesl:-1e9,padlo:0});
const sitRej=sitLinka('/rejstrik'),sitMist=new Map();
function sitOtevri(l){const ted=performance.now();if(l.ws||ted<l.dal)return;let w;try{w=new WebSocket(SIT_ADR+l.cesta)}catch(e){l.dal=ted+30000;return}l.ws=w;l.ok=0;l.slysel=ted;
 w.onopen=()=>{if(l.ws!==w)return;l.slysel=performance.now();if(l===sitRej){majJm=S.jm?klicJmena(S.name):'';sitKl=sitSeznam().join();w.send(JSON.stringify({co:'ahoj',k:mujKod(),t:sitS().tok,j:JMK.test(majJm)?majJm:'',s:sitSeznam()}))}};
 w.onmessage=e=>{if(l.ws!==w)return;l.slysel=performance.now();if(e.data==='pong')return;let z;try{z=JSON.parse(e.data)}catch(x){return}if(z&&typeof z==='object')sitPrijem(l,z)};
 w.onclose=e=>{if(l.ws!==w)return;const t=performance.now();l.ws=null;l.ok=0;l.padlo=t;l.dal=t+Math.min(30000,700*2**l.pok++)*(.7+Math.random()*.6);if(e.code===4001){sitJinde=1;sitChyba=jz`Hru máš otevřenou i v jiném okně. Tady se připojím, až se do tohohle okna vrátíš.`;kresliKam()}};w.onerror=()=>{}}
function sitZavri(l){const w=l.ws;l.ws=null;l.ok=0;l.lide.clear();l.min={};if(w)try{w.close(1000)}catch(e){}}
const sitVen=(l,z)=>{if(l.ok&&l.ws?.readyState===1&&l.ws.bufferedAmount<50000){l.ws.send(JSON.stringify(z));return true}};
// po připojení pošlu celý svůj stav, pak už jen změny
function sitPrijem(l,z){const jm=z.co;
 if(jm==='vitej'){l.ok=1;l.pok=0;l.min={};l.lide.clear();if(Array.isArray(z.lide))for(const x of z.lide.slice(0,40))if(Array.isArray(x))sitSlej(l,String(x[0]),x[1],1);
  if(l===sitRej){majObs=majV=0;if(!z.jm&&majJm)sitDalsiJm();sitJinde=0;sitChyba='';kdyZas.clear();sitR?.spoj?.(true);if(roomStav==='nejde'&&mode!=='play'){roomStav='nic';pripoj()}setTimeout(sitTik,0)}sitPosli(l,1);sitDej()}
 else if(jm==='znovu')sitPosli(l,1);
 else if(jm==='zm'||jm==='stav'){const k=String(z.k);if(l===sitRej&&(!mamKam(k)||sitNe(k)))return;const novy=!l.lide.has(k);sitSlej(l,k,z.d,jm==='stav');if(l===sitRej){tady.set(k,performance.now());if(novy){sitPozdrav(k,1);kresliKam()}}sitDej()}
 else if(jm==='pryc'){const k=String(z.k);l.lide.delete(k);if(l===sitRej)tady.delete(k);sitDej();kresliKam()}
 else if(l!==sitRej)return;
 else if(jm==='vzkaz')sitZprava(z.od,z.d);
 else if(jm==='neni'){if(typeof z.j==='string')sitNeni(z.j);else if(z.k)tady.delete(z.k);kresliKam()}
 else if(jm==='jmeno'){if(z.j===sitVar(majJm,majV)){if(z.ok)majObs=0;else sitDalsiJm();kresliKam()}}
 // můj kód už má někdo jiný: vezmu si nový
 else if(jm==='chyba'&&z.proc==='kod'){const w=sitS();w.kod=sitNahoda(8);w.tok=sitNahoda(20);save()}}
function sitSlej(l,k,z,cely){if(!z||typeof z!=='object')return;let q=l.lide.get(k);if(!q||cely)l.lide.set(k,q={});for(const p of Object.keys(z))if(SIT_POLE.has(p)){if(z[p]===null)delete q[p];else if((JSON.stringify(z[p])||'').length<=4000)q[p]=z[p]}}

/* ---------- VZKAZY ---------- */
const sitUdaje=h=>({n:upravJmeno(typeof h.n==='string'?h.n:'')||jz`Hráč`,l:cis(h.l,1,MAX_LVL,1)|0,v:cis(h.v,0,99999)|0,y:typeof h.y==='string'&&/^\d{4}-\d\d$/.test(h.y)?h.y:''});
const sitJa=()=>({n:S.name,l:S.lvl,v:vyhryM().n|0,y:mesic()});
// pozdrav říká, jestli toho druhého mám mezi kamarády; o:1 = čekám odpověď
const sitPozdrav=(k,o,q)=>sitVen(sitRej,{co:'vzkaz',k,d:{...sitJa(),m:mamKam(k)?1:0,o:o?1:0,...(q?{q}:{})}});
const sitPtej=(j,v,q)=>sitVen(sitRej,{co:'vzkaz',j:sitVar(j,v),d:{...sitJa(),m:1,o:1,q}});
function sitHledej(j){let q=hledam.get(j);if(!q)hledam.set(j,q=sitNahoda(12));sitPtej(j,0,q)}
// pod tímhle pořadím nikdo není: zkusím další, po posledním to vzdám do příštího kola
function sitNeni(x){for(const[j,q]of hledam)if(q)for(let v=0;v<SIT_VAR;v++)if(sitVar(j,v)===x){if(v<SIT_VAR-1)sitPtej(j,v+1,q);else hledam.set(j,'')}}
function sitZprava(k,f){if(typeof k!=='string'||!KOD.test(k)||k===mujKod()||sitNe(k)||!f||typeof f!=='object')return;const u=sitUdaje(f);tady.set(k,performance.now());
 if(f.m===1){if(oni.size<60||oni.has(k))oni.set(k,u)}else oni.delete(k);
 // odezval se ten, koho jsem hledal podle jména: od teď ho znám podle jeho kódu
 if(typeof f.q==='string')for(const[j,q]of hledam)if(q===f.q&&f.o!==1){hledam.delete(j);const h=mamKam('j:'+j);if(h){if(mamKam(k))S.kam=kamary().filter(x=>x!==h);else{h.k=k;h.n=u.n}save();sitPozdrav(k,1);sitKdo()}}
 const z=mamKam(k);if(z&&(z.n!==u.n||z.l!==u.l||z.v!==u.v||z.y!==u.y)){Object.assign(z,u);save()}
 if(f.o===1)sitPozdrav(k,0,typeof f.q==='string'?f.q.slice(0,20):'');kresliKam()}
// koho mám mezi kamarády, tomu Worker ukáže můj stav, když má on mě
const sitSeznam=()=>kamary().map(f=>f.k).filter(k=>KOD.test(k)&&!sitNe(k));
function sitKdo(){const L=sitSeznam(),k=L.join();if(k!==sitKl&&sitVen(sitRej,{co:'kam',s:L}))sitKl=k}

/* ---------- MÍSTNOST ---------- */
// kód a tajný klíč hráče, vzniknou napoprvé
function sitUcet(){const w=sitS();if(!KOD.test(w.kod)||!w.tok){w.kod=sitNahoda(8);w.tok=sitNahoda(20);save()}return w}
async function sitSpust(){if(!sitZap())return null;sitUcet();if(!sitJinde)sitOtevri(sitRej);return sitMistnost}
const sitMistnost={presence(z){for(const k in z)if(z[k]===null||z[k]===undefined)delete sitMam[k];else sitMam[k]=z[k];sitKde();sitRozesli();return Promise.resolve()},peers:sitLide,
 onPeers(f,chyba){sitR={...sitR,f,chyba}},onConnection(spoj){sitR={...sitR,spoj};if(sitRej.ok)setTimeout(()=>spoj(true),0)}};
// místnost hry a místnost party: verze hry je v názvu, aby se nepotkaly dvě různé
const sitHra=()=>sitMam.sk?`/mistnost/h-${PROT}-${sitMam.sk}`:'',sitParta=()=>PA.ok?`/mistnost/p-${PROT}-${PA.v||MOJE_ID}`:'';
// seznam lidí hlásím až po dokončení kroku hry: presence volá i hra uprostřed návratu do menu
function sitKde(){const chci=[sitHra(),sitParta()].filter(Boolean);for(const[k,l]of sitMist)if(!chci.includes(k)){sitPosli(l);sitMist.delete(k);sitZavri(l);setTimeout(sitDej,0)}for(const k of chci){let l=sitMist.get(k);if(!l)sitMist.set(k,l=sitLinka(k));sitOtevri(l)}}
// jeden hráč může být vidět víckrát: nejčerstvější údaje má místnost hry, pak parta, nakonec rejstřík
function sitLide(){const M=new Map(),L=[],h=sitMist.get(sitHra()),p=sitMist.get(sitParta());for(const l of[p,h])if(l)for(const q of l.lide.values())if(q.i)M.set(q.i,q);for(const[k,q]of sitRej.lide)if(q.i&&mamKam(k)){L.push({peer:k,presence:M.get(q.i)||q});M.delete(q.i)}for(const q of M.values())L.push({peer:'',presence:q});return L}
const sitDej=()=>sitR?.f?.({peers:sitLide()});
// co se od minula změnilo; smazaný údaj odejde jako null. Samotné počítadlo c stačí jednou za chvíli.
function sitZmeny(min,q,brzo){const z={};let n=0;for(const k in q){const j=JSON.stringify(q[k]);if(min[k]!==j){z[k]=q[k];n+=k==='c'?.5:1}}for(const k in min)if(!(k in q)){z[k]=null;n++}if(!n||n<1&&brzo)return null;for(const k in z)if(z[k]===null)delete min[k];else min[k]=JSON.stringify(z[k]);return z}
function sitPosli(l,cely){if(!l.ok||l.ws?.readyState!==1||l.ws.bufferedAmount>50000)return;const ted=performance.now();if(cely)l.min={};const d=sitZmeny(l.min,sitMam,!cely&&ted-l.odesl<1800);if(d||cely){l.odesl=ted;sitVen(l,{co:cely?'stav':'zm',d:d||{}})}}
// ve hře jde všechno hned do místnosti hry, ostatním stačí jednou za vteřinu
function sitRozesli(){const h=sitMist.get(sitHra()),ted=performance.now();if(h)sitPosli(h);for(const l of[sitRej,...sitMist.values()])if(l!==h&&(!h?.ok||ted-l.odesl>950))sitPosli(l)}

/* ---------- HLÍDÁNÍ ---------- */
function sitHlidej(l){const ted=performance.now();if(!l.ws){if(l.lide.size&&ted-l.padlo>8000){l.lide.clear();sitDej();kresliKam()}if(!(l===sitRej&&sitJinde))sitOtevri(l);return}
 if(ted-l.slysel>25000){const w=l.ws;l.ws=null;l.ok=0;l.padlo=ted;l.dal=0;try{w.close()}catch(e){}sitOtevri(l)}else if(l.ok&&ted-l.slysel>12000&&ted-l.ping>4000){l.ping=ted;l.ws.send('ping')}}
function sitTik(){const ted=performance.now();if(sitOdkaz&&S.jm&&mode==='menu'&&!$('load').classList.contains('on')&&!$('jmeno').classList.contains('on')&&!$('kam').classList.contains('on')&&!$('kamN').classList.contains('on'))otevriKam();
 if(!sitZap()||!S.jm)return;if(sitR){sitHlidej(sitRej);sitKde();for(const l of sitMist.values())sitHlidej(l)}
 if(sitRej.ok){sitKdo();sitRozesli();const j=klicJmena(S.name);if(JMK.test(j)&&(j!==majJm||majObs&&ted>majDal)){majJm=j;majV=0;majDal=ted+120000;sitJmeno()}
  const ja=JSON.stringify(sitJa());if(ja!==sitJaKl){sitJaKl=ja;for(const k of sitRej.lide.keys())sitPozdrav(k,0)}
  if(!document.hidden){let n=0;for(const f of kamary()){const j=f.k.startsWith('j:')?f.k.slice(2):'';if(sitRej.lide.has(f.k)||ted<(kdyZas.get(f.k)||0))continue;if(++n>5)break;kdyZas.set(f.k,ted+(j||!f.o||kamPoz?.k===f.k||jeTady(f.k)?12000:30000));if(j)sitHledej(j);else sitPozdrav(f.k,1)}}}
 kresliKam()}
function sitZapni(){sitS().on=1;save();sitTrida();if(roomStav==='nejde')roomStav='nic';pripoj()}
function sitVypni(){rozejdi('');const w=sitS();w.on=0;S.set.rezim='off';for(const l of[sitRej,...sitMist.values()]){sitZavri(l);l.dal=l.pok=0}sitMist.clear();for(const m of[kdyZas,kdyVol,nejde,oni,tady,hledam])m.clear();const r=sitR;sitR=null;sitMam={};majObs=majDal=majV=sitJinde=0;sitChyba='';r?.f?.({peers:[]});r?.chyba?.();roomStav='nejde';save();sitTrida()}
async function sitSdil(){const url=location.origin+location.pathname+'#k='+mujKod();try{if(navigator.share){await navigator.share({title:'Fondafa',text:jz`Přidej si mě ve hře Fondafa, jsem ${S.name}.`,url});return}}catch(e){if(e?.name==='AbortError')return}
 try{await navigator.clipboard.writeText(url);kamT=jz`Odkaz je zkopírovaný. Vlož ho kamarádovi do zprávy.`}catch(e){kamT=jz`Odkaz se nepovedlo poslat. Řekni kamarádovi svoje jméno ve hře.`}kamK='';kresliKam()}
// odkaz od kamaráda: kód se z adresy hned schová a přidá se, až to hráč potvrdí
const kodZ=t=>{const m=String(t).match(/#k=([a-z0-9]{8})(?![a-z0-9])/i),k=m?m[1].toLowerCase():'';return KOD.test(k)?k:''};
function sitZOdkazu(){if(!/^#k=/.test(location.hash))return;const k=kodZ(location.hash);history.replaceState(null,'',location.pathname+location.search);if(k&&k!==mujKod()&&!mamKam(k))sitOdkaz=k}
sitZOdkazu();addEventListener('hashchange',()=>{sitZOdkazu();sitTik()});if(!sitZap())S.set.rezim='off';sitTrida();bootP.then(()=>setInterval(sitTik,1000));
// po návratu do hry ověřím, že spojení ještě žije: telefon ho mohl na pozadí potichu ukončit
document.addEventListener('visibilitychange',()=>{const ted=performance.now();if(document.hidden){sitSkryt=ted;return}if(!sitZap()||!sitR)return;sitJinde=0;for(const l of[sitRej,...sitMist.values()]){l.dal=0;l.pok=0;if(l.ws&&ted-sitSkryt>10000){l.slysel=Math.min(l.slysel,ted-21000);l.ping=ted;if(l.ws.readyState===1)l.ws.send('ping')}}kdyZas.clear();setTimeout(sitTik,300)});
