'use strict';
/* Síť pro veřejný web, kde nejsou účty. Každý má svůj kód a hry kamarádů se spojí přímo mezi sebou (PeerJS jen pomůže se najít).
   Zapíná se až na přání hráče. Kdo hru propojí, ale není v mém seznamu, dostane ode mě jen jméno a nic víc.
   Zbytku hry se to tváří jako společná místnost: presence, peers, onPeers, onConnection. */
const SIT_P='fondafa-',SIT_ABC='abcdefghjkmnpqrstuvwxyz23456789',KOD=/^[a-hjkmnp-z2-9]{8}$/,SIT_POLE=new Set('v i n l k j m p x w sk t z H o b T r a e d f N c'.split(' '));
const sitS=()=>S.web&&typeof S.web==='object'?S.web:S.web={on:0,kod:'',tok:''},sitZap=()=>!!sitS().on,mujKod=()=>sitS().kod;
const sitNahoda=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>SIT_ABC[b%31]).join(''),kodHezky=k=>(k.slice(0,4)+' '+k.slice(4)).toUpperCase();
// kód jde napsat s mezerou i velkými písmeny, nebo vložit celý odkaz
const kodZ=t=>{const m=String(t).match(/#k=([^&\s]*)/i);return(m?m[1]:String(t)).toLowerCase().replace(/[\s-]+/g,'')};
let peer=null,sitR=null,sitMam={},sitRT=0,sitLib=null,sitDal=0,sitPok=0,sitChyba='',sitOdkaz='',prichozi=[];
const spoje=new Map(),volam=new Map(),kdyZas=new Map(),jsme=s=>s.m===1&&!!mamKam(s.k),sitNe=k=>(S.kamNe||[]).includes(k);
const sitTrida=()=>document.body.classList.toggle('sit',sitZap());

/* ---------- SPOJENÍ ---------- */
async function sitSpust(){if(!sitZap())return null;const w=sitS();if(!KOD.test(w.kod)||!w.tok){w.kod=sitNahoda(8);w.tok=sitNahoda(20);save()}
 try{await(sitLib||=new Promise((ok,ne)=>{const s=document.createElement('script');s.src='js/peerjs.min.js';s.onload=ok;s.onerror=()=>{sitLib=null;s.remove();ne()};document.head.append(s)}))}catch(e){return null}
 if(!sitZap())return null;if(!peer)sitPeer();return sitMistnost}
function sitPeer(){const p=peer=new Peer(SIT_P+mujKod(),{token:sitS().tok,debug:0});
 p.on('open',()=>{if(p!==peer)return;sitPok=0;sitChyba='';kdyZas.clear();sitR?.spoj?.(true);if(roomStav==='nejde'&&mode!=='play'){roomStav='nic';pripoj()}sitTik()});
 p.on('connection',c=>{if(p!==peer)return;const k=String(c.peer).startsWith(SIT_P)?String(c.peer).slice(SIT_P.length):'';if(!KOD.test(k)||k===mujKod()||sitNe(k)||!mamKam(k)&&[...spoje.values()].filter(s=>!mamKam(s.k)).length+prichozi.length>=10){c.close();return}prichozi.push({c,t:performance.now()});sitNavaz(c,k,0)});
 p.on('error',e=>{if(e.type==='peer-unavailable'){const k=(String(e.message).split(SIT_P)[1]||'').slice(0,8),v=volam.get(k);if(v){volam.delete(k);v.close()}}else if(e.type==='unavailable-id')sitChyba='Tvůj kód teď používá jiné okno. Zavři ho, za chvilku to zkusím znovu.'})}
function sitVolej(k){try{const c=peer.connect(SIT_P+k,{reliable:true,serialization:'json',metadata:{s:MOJE_ID}});if(!c)return;c.odKdy=performance.now();volam.set(k,c);sitNavaz(c,k,1)}catch(e){}}
function sitNavaz(c,k,ven){c.on('open',()=>{if(volam.get(k)===c)volam.delete(k);prichozi=prichozi.filter(q=>q.c!==c);if(!sitZap()||sitNe(k)){c.close();return}const st=spoje.get(k),ted=performance.now();
  // zavolali jsme si oba naráz: na obou stranách zůstane spojení od toho s menším kódem; kdo hru načetl znovu, má přednost
  if(st&&st.c!==c&&st.c.open&&!(!ven&&st.s&&c.metadata?.s&&c.metadata.s!==st.s)&&st.ven!==ven&&st.ven===(mujKod()<k?1:0)){c.close();return}
  const s={k,c,ven,n:'',m:0,s:'',q:{},ciz:new Map(),min:{},rel:new Map(),hj:'',zivy:ted,od:ted,odesl:ted};spoje.set(k,s);if(st&&st.c!==c)st.c.close();sitPosli(s);kresliKam()});
 c.on('data',z=>{const s=spoje.get(k);if(s?.c===c)sitPrijem(s,z)});c.on('error',()=>{});
 c.on('close',()=>{prichozi=prichozi.filter(q=>q.c!==c);if(volam.get(k)===c)volam.delete(k);if(spoje.get(k)?.c===c){spoje.delete(k);kdyZas.set(k,performance.now()+2500);sitDej();kresliKam()}})}

/* ---------- MÍSTNOST ---------- */
const sitMistnost={presence(z){for(const k in z)if(z[k]===null||z[k]===undefined)delete sitMam[k];else sitMam[k]=z[k];sitRozesli();return Promise.resolve()},peers:sitLide,
 onPeers(f,chyba){sitR={...sitR,f,chyba}},onConnection(spoj){sitR={...sitR,spoj};if(peer?.open)setTimeout(()=>spoj(true),0)}};
// napřed kamarádi, se kterými jsem spojený přímo, pak ti, které ve společné hře zprostředkuje kamarád
function sitLide(){const L=[];for(const s of spoje.values())if(jsme(s)&&s.q.i)L.push({peer:s.k,presence:s.q});for(const s of spoje.values())if(jsme(s))for(const q of s.ciz.values())L.push({peer:'',presence:q});return L}
const sitDej=()=>sitR?.f?.({peers:sitLide()}),sitRozesli=()=>{sitRT||=setTimeout(()=>{sitRT=0;for(const s of spoje.values())sitPosli(s)},20)};
// co se od minula změnilo; smazaný údaj odejde jako null
function sitZmeny(min,q){const z={};let n=0;for(const k in q){const j=JSON.stringify(q[k]);if(min[k]!==j){min[k]=j;z[k]=q[k];n=1}}for(const k in min)if(!(k in q)){delete min[k];z[k]=null;n=1}return n?z:null}
function sitPosli(s){if(!s.c.open||(s.c.dataChannel?.bufferedAmount||0)>50000)return;const ted=performance.now(),ven=[],a={n:S.name,l:S.lvl,v:vyhryM().n|0,y:mesic(),m:mamKam(s.k)?1:0,s:MOJE_ID},j=JSON.stringify(a);if(j!==s.hj){s.hj=j;ven.push({h:a})}
 if(jsme(s)){const d=sitZmeny(s.min,sitMam);if(d)ven.push({d});const R=new Set();
  if(sitMam.sk&&s.q.sk===sitMam.sk)for(const t of spoje.values())if(t!==s&&jsme(t)&&t.q.i&&t.q.sk===sitMam.sk){const i=t.q.i;R.add(i);if(!s.rel.has(i))s.rel.set(i,{});const z=sitZmeny(s.rel.get(i),t.q);if(z)ven.push({r:{i,z}})}
  for(const i of[...s.rel.keys()])if(!R.has(i)){s.rel.delete(i);ven.push({r:{i,z:null}})}}
 if(!ven.length&&ted-s.odesl>6000)ven.push({p:1});if(ven.length){s.odesl=ted;try{for(const z of ven)s.c.send(z)}catch(e){}}}
function sitSlej(q,z){if(!z||typeof z!=='object')return;for(const k of Object.keys(z))if(SIT_POLE.has(k)){if(z[k]===null)delete q[k];else if((JSON.stringify(z[k])||'').length<=4000)q[k]=z[k]}}
// jméno, level a výhry kamaráda si nechám i na dobu, kdy tu není
function sitUdaj(s){const f=mamKam(s.k);if(f&&s.n){f.n=s.n;f.l=s.l;f.v=s.v;f.y=s.y;save()}}
function sitPrijem(s,z){if(!z||typeof z!=='object')return;s.zivy=performance.now();
 if(z.h&&typeof z.h==='object'){const h=z.h;s.n=upravJmeno(typeof h.n==='string'?h.n:'')||'Hráč';s.m=h.m===1?1:0;s.s=typeof h.s==='string'?h.s.slice(0,6):'';if(!s.m){s.q={};s.ciz.clear();s.min={};s.rel.clear()}s.l=cis(h.l,1,MAX_LVL,1)|0;s.v=cis(h.v,0,99999)|0;s.y=typeof h.y==='string'&&/^\d{4}-\d\d$/.test(h.y)?h.y:'';sitUdaj(s);sitPosli(s);sitDej();kresliKam()}
 if(!jsme(s))return;
 if(z.d){sitSlej(s.q,z.d);sitDej();if(spoje.size>1&&sitMam.sk)sitRozesli()}
 if(z.r&&typeof z.r==='object'&&/^[a-z0-9]{6}$/.test(z.r.i)){const i=z.r.i;if(z.r.z===null)s.ciz.delete(i);else{if(!s.ciz.has(i)){if(s.ciz.size>=20)return;s.ciz.set(i,{})}sitSlej(s.ciz.get(i),z.r.z)}sitDej()}}

/* ---------- HLÍDÁNÍ ---------- */
function sitTik(){const ted=performance.now();if(sitOdkaz&&S.jm&&mode==='menu'&&!$('load').classList.contains('on')&&!$('jmeno').classList.contains('on')&&!$('kam').classList.contains('on')&&!$('kamN').classList.contains('on'))otevriKam();
 if(!sitZap()||!S.jm)return;
 if(peer&&(peer.destroyed||peer.disconnected)&&ted>sitDal){sitDal=ted+Math.min(30000,3000*2**sitPok++);try{if(peer.destroyed)sitPeer();else peer.reconnect()}catch(e){}}
 for(const s of[...spoje.values()])if(!s.c.open||ted-s.zivy>25000||sitNe(s.k)||!mamKam(s.k)&&!s.m&&ted-s.od>15000){spoje.delete(s.k);s.c.close();sitDej()}else sitPosli(s);
 for(const[k,c]of[...volam])if(ted-c.odKdy>15000){volam.delete(k);c.close()}for(const q of[...prichozi])if(ted-q.t>20000){prichozi=prichozi.filter(x=>x!==q);q.c.close()}
 if(peer?.open&&!document.hidden)for(const f of kamary()){if(volam.size>=4)break;if(!KOD.test(f.k)||spoje.has(f.k)||volam.has(f.k)||ted<(kdyZas.get(f.k)||0))continue;kdyZas.set(f.k,ted+(f.o&&kamPoz?.k!==f.k?45000:20000));sitVolej(f.k)}
 kresliKam()}
function sitZapni(){sitS().on=1;save();sitTrida();if(roomStav==='nejde')roomStav='nic';pripoj()}
function sitVypni(){if(PA.s)rozejdi('');const w=sitS();w.on=0;S.set.rezim='off';for(const s of[...spoje.values()])s.c.close();for(const c of volam.values())c.close();for(const q of prichozi)q.c.close();spoje.clear();volam.clear();kdyZas.clear();prichozi=[];const r=sitR,p=peer;peer=null;sitR=null;sitMam={};p?.destroy();r?.f?.({peers:[]});r?.chyba?.();roomStav='nejde';save();sitTrida()}
// nový kód: starý přestane platit a kamarádi musí ten nový potvrdit
function sitNovy(){sitVypni();const w=sitS();w.kod=w.tok='';for(const f of kamary())f.o=0;sitZapni()}
async function sitSdil(){const url=location.origin+location.pathname+'#k='+mujKod();try{if(navigator.share){await navigator.share({title:'Fondafa',text:`Přidej si mě ve hře Fondafa, jsem ${S.name}.`,url});return}}catch(e){if(e?.name==='AbortError')return}
 try{await navigator.clipboard.writeText(url);kamT='Odkaz je zkopírovaný. Vlož ho kamarádovi do zprávy.'}catch(e){kamT='Napiš kamarádovi svůj kód: '+kodHezky(mujKod())}kamK='';kresliKam()}
// odkaz od kamaráda: kód se z adresy hned schová a přidá se, až to hráč potvrdí
function sitZOdkazu(){const m=location.hash.match(/^#k=/);if(!m)return;const k=kodZ(location.hash);history.replaceState(null,'',location.pathname+location.search);if(KOD.test(k)&&k!==mujKod()&&!mamKam(k))sitOdkaz=k}
sitZOdkazu();addEventListener('hashchange',()=>{sitZOdkazu();sitTik()});if(!sitZap())S.set.rezim='off';sitTrida();bootP.then(()=>setInterval(sitTik,1000));
document.addEventListener('visibilitychange',()=>{if(!document.hidden){sitDal=0;sitTik()}});
