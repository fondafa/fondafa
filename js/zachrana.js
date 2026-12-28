'use strict';
/* Záchrana v týmu: kdo padne, vysype věci a zůstane ležet. Parťák ho zvedne lékárnou, nebo ho vezme na záda a odnese do bezpečí.
   Konec je to teprve ve chvíli, kdy nestojí nikdo z týmu. */
const ZV_CAS=3,ZV_HP=50,ZV_DAL=2.4;
let zvedam=null;
const parSila=e=>partaci(e).some(p=>!p.dead),muzeLezet=q=>!G.stav&&parSila(q);
// parťák, který leží a dá se zvednout
const lezParta=(e=me)=>e&&!e.dead?blizsi(e,partaci(e).filter(p=>p.dead&&p.lez&&performance.now()-(p.zvT||-1e4)>2500)):null;
function zvedni(q,kdo){q.dead=0;q.deadT=0;q.lez=0;q.nesen=null;q.zmiz=0;q.hp=ZV_HP;q.stit=0;q.inv=2;q.hurtT=9;q.zle=null;q.vx=q.vy=q.vz=0;q.dr=q.drp=0;q.bat=novyBat();srovnejRuku(q);if(q.bot)q.ai=novaHlava();
 for(let i=0;i<14;i++)castice(q.x+rnd(-.5,.5),q.y+rnd(.1,.6),q.z+rnd(-.5,.5),0,rnd(.8,2),0,rnd(.6,1.1),.09,0,0,.5,[.45,1,.6],1,1);
 if(q.me){document.body.classList.remove('mrtvy');divam=null;q.ky=q.y;q.sraz=null;$('konec').classList.remove('on');toast(jz`Parťák tě postavil na nohy!`,'lvl2');SFX.lek(.8);listaK='';lock()}rank()}
function zvedniKoho(kdo,q){if(mojeRizeni(q))zvedni(q,kdo);else{q.zvT=performance.now();udalost(6,kdo.id,q.id)}if(kdo.me){SFX.lek(.8);toast(jz`Parťák je zase na nohou!`,'lvl2')}}
function zacniZvedat(q){if(zvedam)return;zvedam={q,t:0,x:me.x,z:me.z,dr:me.dr};me.dance=0;mirim=0;otviram=null;prerus(me);if(!hluboko(me))me.dr=1;zvuk('krok',.5)}
function prestanZvedat(){if(!zvedam)return;if(!zvedam.dr&&me.dr&&vstane(me))me.dr=0;zvedam=null}
function vezmiNaZada(q){if(me.dead||me.nese||!q)return;prestanZvedat();me.nese=q.id;me.dance=0;mirim=0;otviram=null;prerus(me);zvuk('krok',.7);if(me.dr&&vstane(me))me.dr=0}
function polozPartu(){if(!me.nese)return;me.nese='';zvuk('krok',.6)}
const blizkoParta=()=>{const q=lezParta();return q&&!me.nese&&Math.hypot(q.x-me.x,q.z-me.z)<ZV_DAL&&Math.abs(q.y-me.y)<1.8?q:null};
function zada(){if(!me||me.dead)return;if(me.nese)polozPartu();else vezmiNaZada(blizkoParta())}
// moje definitivní vyřazení: až když nezbývá nikdo, kdo by mě zvedl
function konecMuj(hned){const{k,i}=me.sraz||{k:null,i:{k:'boure'}};me.lez=0;me.sraz=null;const[x,c]=umisten();divam=partakZije()||(k&&!k.dead?k:null);me.konec={k:k?.name,lvl:k?.lvl,z:i.k,x,c};save();const kdo=me;setTimeout(()=>{if(me===kdo&&me.dead&&mode==='play')konecKarta()},hned?250:1700)}
function krokZachrany(dt){for(const e of ents){e.bylN=e.nesen;e.nesen=null}
 for(const e of ents){if(!e.nese)continue;const q=podleId(e.nese);if(!q||e.dead||!q.dead||!q.lez||!spolu(e,q)){if(e.me)e.nese='';continue}q.nesen=e;q.x=e.x;q.y=e.y;q.z=e.z;q.yaw=e.yaw}
 for(const e of ents){if(!e.dead||!e.lez)continue;
  if(!e.nesen){if(e.bylN){const x=e.x-Math.sin(e.yaw)*.8,z=e.z-Math.cos(e.yaw)*.8;if(naMiste(x,z,e.y+.1)){e.x=x;e.z=z}}else if(!mojeRizeni(e)&&e.cx!==undefined&&Math.hypot(e.cx-e.x,e.cz-e.z)<9){const k=Math.min(1,dt*4);e.x+=(e.cx-e.x)*k;e.z+=(e.cz-e.z)*k}
   const f=Math.max(floorAt(e.x,e.z,e.y+.5),MP.voda!==undefined?MP.voda-.14:-1e9);e.y=e.y>f?Math.max(f,e.y-dt*10):f}
  if(mojeRizeni(e)&&!parSila(e)){if(e.me)konecMuj(1);else e.lez=0}}
 if(!zvedam)return;const q=zvedam.q;if(me.dead||me.nese||!q.dead||!q.lez||!spolu(me,q)||q.nesen||!me.bat.l||Math.hypot(me.x-zvedam.x,me.z-zvedam.z)>1.1){prestanZvedat();return}
 zvedam.t+=dt;if(zvedam.t<ZV_CAS)return;me.bat.l--;listaK='';prestanZvedat();zvedniKoho(me,q)}

/* ---------- BOT ZACHRAŇUJE ---------- */
// vrátí true, když má bot kvůli ležícímu parťákovi co dělat
function zachranBot(e,q){const a=e.ai,d=Math.hypot(q.x-e.x,q.z-e.z);
 if(e.bat.l){if(d<1.9&&Math.abs(q.y-e.y)<2.2){a.typ='zved';a.co=q;a.wp=null;return true}a.omT??=G.t;if((d>58||G.t-a.omT>14)&&kPartakovi(e,q.x,q.z)){a.omT=G.t;return true}a.wp=krokK(e,q.x,q.z);a.typ='parta';return true}
 let n=null,nd=70;for(const v of veci.values()){if(v.k!=='lekarna'||mimo(v.x,v.z)&&e.hp<60)continue;const c=Math.hypot(v.x-e.x,v.z-e.z);if(c<nd){nd=c;n=v}}if(!n)return false;
 if(Math.abs(n.y-e.y)<2&&cesta(e.x,e.z,n.x,n.z)){a.typ='vec';a.co=n;a.wp=[n.x,n.z]}else{a.typ='jdi';a.wp=krokK(e,n.x,n.z)}return true}
function krokZvedaniBot(e,dt){const a=e.ai,q=a.co;if(a.typ!=='zved'||a.tg||!q||!q.dead||!q.lez||q.nesen||!e.bat.l||Math.hypot(q.x-e.x,q.z-e.z)>2.6){if(a.zv){a.zv=0;e.dr=0}if(a.typ==='zved')a.typ='';return}
 a.zv=(a.zv||0)+dt;e.dr=1;e.yaw+=clamp(uhel(Math.atan2(q.x-e.x,q.z-e.z)-e.yaw),-dt*6,dt*6);if(a.zv<ZV_CAS)return;a.zv=0;a.omT=undefined;e.dr=0;a.typ='';e.bat.l--;zvedniKoho(e,q)}

/* ---------- CO VIDÍ TEN, KDO LEŽÍ ---------- */
function lezText(){const L=partaciZiji(),p=L.find(p=>p.zveda||p.ai?.zv>0);return!L.length?jz`Konec hry`:me.nesen?me.nesen.name+jz` tě nese na zádech.`:p?p.name+jz` tě zvedá…`:jz`Ležíš. Parťák tě může zvednout lékárnou.`}
$('divD').onclick=()=>{if(me?.dead&&me.lez){const L=[null,...partaciZiji()];divam=L[(L.indexOf(divam)+1)%L.length]}else dalsiDivany()};
$('divV').onclick=()=>{if(me?.dead&&me.lez){konecMuj(1)}else konecKarta()};
$('bZad').addEventListener('click',e=>e.preventDefault());
// póza na zádech: visí za parťákem, ruce přes jeho ramena, nohy kolem pasu
function poseNesen(r,t){rest(r);r.hold(null);const k=Math.sin(t*7)*.03;r.hip.position.set(0,1.17+k*.4,-.27);r.hip.rotation.x=.2;r.legL.rotation.x=r.legR.rotation.x=-1.12;r.legL.rotation.z=.42;r.legR.rotation.z=-.42;r.knL.rotation.x=1.15+k;r.knR.rotation.x=1.15-k;r.armL.rotation.x=r.armR.rotation.x=-1.05;r.armL.rotation.z=-.12;r.armR.rotation.z=.12;r.elbL.rotation.x=-.35+k;r.elbR.rotation.x=-.35-k;r.head.rotation.x=.42;r.head.rotation.z=.34}
function poseNese(r,w,sL){r.tor.rotation.x=.3;r.armL.rotation.set(.18,0,.34);r.armR.rotation.set(.18,0,-.34);r.elbL.rotation.set(-1.35,0,0);r.elbR.rotation.set(-1.35,0,0);r.head.rotation.x=-.2}
