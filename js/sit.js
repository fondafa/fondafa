'use strict';
/* Síť pro veřejný web, kde nejsou účty. Každý má svůj náhodný kód (ten se nikde nepíše) a k němu jméno, pod kterým ho jde najít.
   Žádosti a pozdravy chodí jako vzkazy přes službu PeerJS. Teprve když se dva potvrdí navzájem, spojí se jejich hry přímo,
   takže adresu připojení vidí jen kamarádi. Zapíná se až na přání hráče.
   Zbytku hry se to tváří jako společná místnost: presence, peers, onPeers, onConnection. */
const SIT_P='fondafa-',SIT_ABC='abcdefghjkmnpqrstuvwxyz23456789',KOD=/^[a-hjkmnp-z2-9]{8}$/,JMK=/^[a-z0-9]{2,20}$/,SIT_POLE=new Set('v i n l k j m p g y x w sk t z H o b T r a e D f N c'.split(' '));
const SIT_ICE=[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']},{urls:['turn:eu-0.turn.peerjs.com:3478','turn:eu-0.turn.peerjs.com:3478?transport=tcp','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'}];
const sitS=()=>S.web&&typeof S.web==='object'?S.web:S.web={on:0,kod:'',tok:''},sitZap=()=>!!sitS().on,mujKod=()=>sitS().kod;
const sitNahoda=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>SIT_ABC[b%31]).join('');
let peer=null,sitR=null,sitMam={},sitRT=0,sitLib=null,sitDal=0,sitPok=0,sitChyba='',sitOdkaz='',sitSkryt=0,majak=null,majDal=0,majObs=0,majT=0;
// oni: kdo mě má mezi kamarády · tady: kdy jsem o něm naposledy slyšel · hledam: koho hledám podle jména
const spoje=new Map(),volam=new Map(),kdyZas=new Map(),kdyVol=new Map(),nejde=new Map(),oni=new Map(),tady=new Map(),hledam=new Map();
const jsme=s=>s.m===1&&!!mamKam(s.k),sitNe=k=>(S.kamNe||[]).includes(k),jeTady=k=>performance.now()-(tady.get(k)||-1e9)<70000;
const sitTrida=()=>document.body.classList.toggle('sit',sitZap()),kodOd=id=>{const k=String(id).startsWith(SIT_P)?String(id).slice(SIT_P.length):'';return KOD.test(k)?k:''};

/* ---------- VZKAZY ---------- */
const sitUdaje=h=>({n:upravJmeno(typeof h.n==='string'?h.n:'')||'Hráč',l:cis(h.l,1,MAX_LVL,1)|0,v:cis(h.v,0,99999)|0,y:typeof h.y==='string'&&/^\d{4}-\d\d$/.test(h.y)?h.y:''});
const sitJa=()=>({n:S.name,l:S.lvl,v:vyhryM().n|0,y:mesic()});
function sitVzkaz(komu,d){try{if(peer?.open)peer.socket.send({type:'CANDIDATE',dst:SIT_P+komu,payload:{fon:d}})}catch(e){}}
// pozdrav říká, jestli toho druhého mám mezi kamarády; o:1 = čekám odpověď
const sitPozdrav=(k,o,q)=>sitVzkaz(k,{...sitJa(),m:mamKam(k)?1:0,o:o?1:0,...(q?{q}:{})});
function sitHledej(j){let q=hledam.get(j);if(!q)hledam.set(j,q=sitNahoda(12));sitVzkaz('j-'+j,{...sitJa(),m:1,o:1,q})}
function sitZprava(k,f){if(!k||k===mujKod()||sitNe(k)||!f||typeof f!=='object')return;const u=sitUdaje(f);tady.set(k,performance.now());
 if(f.m===1){if(oni.size<60||oni.has(k))oni.set(k,u)}else oni.delete(k);
 // odezval se ten, koho jsem hledal podle jména: od teď ho znám podle jeho kódu
 if(typeof f.q==='string')for(const[j,q]of hledam)if(q===f.q&&f.o!==1){hledam.delete(j);const h=mamKam('j:'+j);if(h){if(mamKam(k))S.kam=kamary().filter(x=>x!==h);else{h.k=k;h.n=u.n}save();sitPozdrav(k,1)}}
 const z=mamKam(k);if(z&&(z.n!==u.n||z.l!==u.l||z.v!==u.v||z.y!==u.y)){Object.assign(z,u);save()}
 if(f.o===1)sitPozdrav(k,0,typeof f.q==='string'?f.q.slice(0,20):'');sitSpoj(k);kresliKam()}
// druhé připojení ke službě jen drží moje jméno, aby mě podle něj šlo najít
function sitMajak(){const j=klicJmena(S.name),w=majak=new WebSocket(`wss://0.peerjs.com/peerjs?key=peerjs&id=${SIT_P}j-${j}&token=${sitS().tok}&version=1.5.5`);w.jm=j;
 w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(x){return}if(majak!==w||!m)return;if(m.type==='OPEN'){majObs=0;w.ok=1;kresliKam()}else if(m.type==='ID-TAKEN'){majObs=1;majDal=performance.now()+45000;w.close();kresliKam()}else if(m.payload?.fon)sitZprava(kodOd(m.src),m.payload.fon)};
 w.onclose=()=>{if(majak===w){majak=null;majDal=Math.max(majDal,performance.now()+4000)}};w.onerror=()=>{}}

/* ---------- SPOJENÍ ---------- */
async function sitSpust(){if(!sitZap())return null;const w=sitS();if(!KOD.test(w.kod)||!w.tok){w.kod=sitNahoda(8);w.tok=sitNahoda(20);save()}
 try{await(sitLib||=new Promise((ok,ne)=>{const s=document.createElement('script');s.src='js/peerjs.min.js';s.onload=ok;s.onerror=()=>{sitLib=null;s.remove();ne()};document.head.append(s)}))}catch(e){return null}
 if(!sitZap())return null;if(!peer)sitPeer();return sitMistnost}
function sitPeer(){const p=peer=new Peer(SIT_P+mujKod(),{token:sitS().tok,debug:0,config:{iceServers:SIT_ICE}}),puv=p._handleMessage.bind(p);
 // vzkazy beru sám; přímé spojení pustím jen od toho, koho mám mezi kamarády
 p._handleMessage=m=>{if(!m||p!==peer)return;const k=kodOd(m.src);if(m.payload?.fon){sitZprava(k,m.payload.fon);return}if(m.type==='OFFER'&&(!k||!mamKam(k)||sitNe(k)))return;if(m.type==='EXPIRE'){const j=String(m.src).split(SIT_P+'j-')[1];if(j)hledam.set(j,'');else tady.delete(k);kresliKam()}puv(m)};
 p.on('open',()=>{if(p!==peer)return;sitPok=0;sitChyba='';kdyZas.clear();sitR?.spoj?.(true);if(roomStav==='nejde'&&mode!=='play'){roomStav='nic';pripoj()}sitTik()});
 p.on('connection',c=>{const k=kodOd(c.peer);if(p!==peer||!k||!mamKam(k)){c.close();return}c.odKdy=performance.now();sitNavaz(c,k,0)});
 p.on('error',e=>{if(e.type==='peer-unavailable'){const k=(String(e.message).split(SIT_P)[1]||'').slice(0,8),v=volam.get(k);if(v){volam.delete(k);v.close()}}else if(e.type==='unavailable-id')sitChyba='Hru máš otevřenou i v jiném okně. Zavři ho, za chvilku to zkusím znovu.'})}
// volá ten s menším kódem, druhý až když se dlouho nic neděje
function sitSpoj(k){const ted=performance.now();if(!peer?.open||!mamKam(k)||!oni.has(k)||!jeTady(k)||spoje.has(k)||volam.has(k)||ted<(kdyVol.get(k)||0))return;if(mujKod()>k&&!kdyVol.has(k)){kdyVol.set(k,ted+9000);return}
 kdyVol.set(k,ted+20000);try{const c=peer.connect(SIT_P+k,{reliable:true,serialization:'json',metadata:{s:MOJE_ID}});if(!c)return;c.odKdy=ted;volam.set(k,c);sitNavaz(c,k,1)}catch(e){}}
function sitNavaz(c,k,ven){c.on('open',()=>{if(volam.get(k)===c)volam.delete(k);nejde.delete(k);if(!sitZap()||!mamKam(k)){c.close();return}const st=spoje.get(k),ted=performance.now();
  // zavolali jsme si oba naráz: na obou stranách zůstane spojení od toho s menším kódem; kdo hru načetl znovu, má přednost
  if(st&&st.c!==c&&st.c.open&&!(!ven&&st.s&&c.metadata?.s&&c.metadata.s!==st.s)&&st.ven!==ven&&st.ven===(mujKod()<k?1:0)){c.close();return}
  const s={k,c,ven,n:'',m:0,s:'',q:{},ciz:new Map(),min:{},rel:new Map(),hj:'',zivy:ted,od:ted,odesl:ted};spoje.set(k,s);if(st&&st.c!==c)st.c.close();sitPosli(s);kresliKam()});
 c.on('data',z=>{const s=spoje.get(k);if(s?.c===c)sitPrijem(s,z)});c.on('error',()=>{});
 c.on('close',()=>{if(volam.get(k)===c)volam.delete(k);if(spoje.get(k)?.c===c){spoje.delete(k);kdyVol.delete(k);kdyZas.set(k,performance.now()+1500);sitDej();kresliKam()}})}

/* ---------- MÍSTNOST ---------- */
const sitMistnost={presence(z){for(const k in z)if(z[k]===null||z[k]===undefined)delete sitMam[k];else sitMam[k]=z[k];sitRozesli();return Promise.resolve()},peers:sitLide,
 onPeers(f,chyba){sitR={...sitR,f,chyba}},onConnection(spoj){sitR={...sitR,spoj};if(peer?.open)setTimeout(()=>spoj(true),0)}};
// napřed kamarádi, se kterými jsem spojený přímo, pak ti, které ve společné hře zprostředkuje kamarád
function sitLide(){const L=[];for(const s of spoje.values())if(jsme(s)&&s.q.i)L.push({peer:s.k,presence:s.q});for(const s of spoje.values())if(jsme(s))for(const q of s.ciz.values())L.push({peer:'',presence:q});return L}
const sitDej=()=>sitR?.f?.({peers:sitLide()}),sitRozesli=()=>{sitRT||=setTimeout(()=>{sitRT=0;for(const s of spoje.values())sitPosli(s)},20)};
// co se od minula změnilo; smazaný údaj odejde jako null
function sitZmeny(min,q){const z={};let n=0;for(const k in q){const j=JSON.stringify(q[k]);if(min[k]!==j){min[k]=j;z[k]=q[k];n=1}}for(const k in min)if(!(k in q)){delete min[k];z[k]=null;n=1}return n?z:null}
function sitPosli(s){if(!s.c.open||(s.c.dataChannel?.bufferedAmount||0)>50000)return;const ted=performance.now(),ven=[],a={...sitJa(),m:mamKam(s.k)?1:0,s:MOJE_ID},j=JSON.stringify(a);if(j!==s.hj){s.hj=j;ven.push({h:a})}
 if(jsme(s)){const d=sitZmeny(s.min,sitMam);if(d)ven.push({d});const R=new Set();
  const veHre=q=>!!sitMam.sk&&q.sk===sitMam.sk,vParte=q=>!PA.v&&!!paKdo(q.i)?.ok;
  // lidi ze stejné hry a z mojí party spojím přes sebe, i když se navzájem nemají mezi kamarády
  for(const t of spoje.values())if(t!==s&&jsme(t)&&t.q.i&&(veHre(s.q)&&veHre(t.q)||vParte(s.q)&&vParte(t.q))){const i=t.q.i;R.add(i);if(!s.rel.has(i))s.rel.set(i,{});const z=sitZmeny(s.rel.get(i),t.q);if(z)ven.push({r:{i,z}})}
  for(const i of[...s.rel.keys()])if(!R.has(i)){s.rel.delete(i);ven.push({r:{i,z:null}})}}
 if(!ven.length&&ted-s.odesl>6000)ven.push({p:1});if(ven.length){s.odesl=ted;try{for(const z of ven)s.c.send(z)}catch(e){}}}
function sitSlej(q,z){if(!z||typeof z!=='object')return;for(const k of Object.keys(z))if(SIT_POLE.has(k)){if(z[k]===null)delete q[k];else if((JSON.stringify(z[k])||'').length<=4000)q[k]=z[k]}}
// jméno, level a výhry kamaráda si nechám i na dobu, kdy tu není
function sitUdaj(s){const f=mamKam(s.k);if(f&&s.n){f.n=s.n;f.l=s.l;f.v=s.v;f.y=s.y;save()}}
function sitPrijem(s,z){if(!z||typeof z!=='object')return;s.zivy=performance.now();tady.set(s.k,s.zivy);
 if(z.h&&typeof z.h==='object'){const h=z.h;Object.assign(s,sitUdaje(h));s.m=h.m===1?1:0;s.s=typeof h.s==='string'?h.s.slice(0,6):'';if(!s.m){s.q={};s.ciz.clear();s.min={};s.rel.clear()}sitUdaj(s);sitPosli(s);sitDej();kresliKam()}
 if(!jsme(s))return;
 if(z.d){sitSlej(s.q,z.d);sitDej();if(spoje.size>1&&(sitMam.sk||PA.ok))sitRozesli()}
 if(z.r&&typeof z.r==='object'&&/^[a-z0-9]{6}$/.test(z.r.i)){const i=z.r.i;if(z.r.z===null)s.ciz.delete(i);else{if(!s.ciz.has(i)){if(s.ciz.size>=20)return;s.ciz.set(i,{})}sitSlej(s.ciz.get(i),z.r.z)}sitDej()}}

/* ---------- HLÍDÁNÍ ---------- */
function sitTik(){const ted=performance.now();if(sitOdkaz&&S.jm&&mode==='menu'&&!$('load').classList.contains('on')&&!$('jmeno').classList.contains('on')&&!$('kam').classList.contains('on')&&!$('kamN').classList.contains('on'))otevriKam();
 if(!sitZap()||!S.jm)return;
 if(peer&&(peer.destroyed||peer.disconnected)&&ted>sitDal){sitDal=ted+Math.min(30000,3000*2**sitPok++);try{if(peer.destroyed)sitPeer();else peer.reconnect()}catch(e){}}
 if(peer){if(!majak){if(ted>majDal){majDal=ted+4000;sitMajak()}}else if(majak.jm!==klicJmena(S.name)){majDal=0;majak.close()}else if(majak.readyState===1&&ted-majT>5000){majT=ted;majak.send('{"type":"HEARTBEAT"}')}}
 for(const s of[...spoje.values()])if(!s.c.open||ted-s.zivy>25000||!mamKam(s.k)){spoje.delete(s.k);kdyVol.delete(s.k);s.c.close();sitDej()}else sitPosli(s);
 for(const[k,c]of[...volam])if(ted-c.odKdy>16000){volam.delete(k);if(jeTady(k))nejde.set(k,(nejde.get(k)||0)+1);c.close()}
 if(peer?.open&&!document.hidden){let n=0;for(const f of kamary()){const j=f.k.startsWith('j:')?f.k.slice(2):'';if(spoje.has(f.k)||ted<(kdyZas.get(f.k)||0)){continue}if(++n>5)break;kdyZas.set(f.k,ted+(j||!f.o||kamPoz?.k===f.k||jeTady(f.k)?12000:30000));if(j)sitHledej(j);else sitPozdrav(f.k,1)}for(const f of kamary())sitSpoj(f.k)}
 kresliKam()}
function sitZapni(){sitS().on=1;save();sitTrida();if(roomStav==='nejde')roomStav='nic';pripoj()}
function sitVypni(){rozejdi('');const w=sitS();w.on=0;S.set.rezim='off';for(const s of[...spoje.values()])s.c.close();for(const c of volam.values())c.close();for(const m of[spoje,volam,kdyZas,kdyVol,nejde,oni,tady,hledam])m.clear();const r=sitR,p=peer,v=majak;peer=null;majak=null;majDal=majObs=0;sitR=null;sitMam={};v?.close();p?.destroy();r?.f?.({peers:[]});r?.chyba?.();roomStav='nejde';save();sitTrida()}
async function sitSdil(){const url=location.origin+location.pathname+'#k='+mujKod();try{if(navigator.share){await navigator.share({title:'Fondafa',text:`Přidej si mě ve hře Fondafa, jsem ${S.name}.`,url});return}}catch(e){if(e?.name==='AbortError')return}
 try{await navigator.clipboard.writeText(url);kamT='Odkaz je zkopírovaný. Vlož ho kamarádovi do zprávy.'}catch(e){kamT='Odkaz se nepovedlo poslat. Řekni kamarádovi svoje jméno ve hře.'}kamK='';kresliKam()}
// odkaz od kamaráda: kód se z adresy hned schová a přidá se, až to hráč potvrdí
const kodZ=t=>{const m=String(t).match(/#k=([a-z0-9]{8})(?![a-z0-9])/i),k=m?m[1].toLowerCase():'';return KOD.test(k)?k:''};
function sitZOdkazu(){if(!/^#k=/.test(location.hash))return;const k=kodZ(location.hash);history.replaceState(null,'',location.pathname+location.search);if(k&&k!==mujKod()&&!mamKam(k))sitOdkaz=k}
sitZOdkazu();addEventListener('hashchange',()=>{sitZOdkazu();sitTik()});if(!sitZap())S.set.rezim='off';sitTrida();bootP.then(()=>setInterval(sitTik,1000));
// po návratu do hry se ke službě přihlásím znovu: telefon mohl spojení na pozadí potichu ukončit
document.addEventListener('visibilitychange',()=>{const ted=performance.now();if(document.hidden){sitSkryt=ted;return}if(!sitZap()||!peer)return;if(ted-sitSkryt>15000){try{if(peer.open){peer.disconnect();peer.reconnect()}}catch(e){}majDal=0;majak?.close()}sitDal=0;kdyZas.clear();setTimeout(sitTik,300)});
