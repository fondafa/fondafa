'use strict';
/* Truhly, věci na zemi a batoh: 3 zbraně, náboje, jablka, lékárničky a jeden artefakt. */
const novyBat=()=>({z:[null,null,null],j:0,l:0,a:null,s:-1,n:Object.fromEntries(NK.map(k=>[k,0]))});
const zbran=e=>e.bat.s>=0?e.bat.z[e.bat.s]:null,maArte=(e,a)=>e.bat.a===a;
function srovnejRuku(e){e.nabT=0;const z=zbran(e);e.cur=z?z.k:'ruce'}
function vyber(e,s){if(s>=0&&!e.bat.z[s]||e.bat.s===s&&s>=0)return;e.bat.s=s;srovnejRuku(e);e.cd=Math.max(e.cd,.22);prerus(e);if(e.me){mirim=0;SFX.klik();listaK=''}}
const nejSlot=e=>e.bat.z.reduce((b,v,i)=>cenaZbrane(v)>(b<0?0:cenaZbrane(e.bat.z[b]))?i:b,-1);
// bot náboje nepočítá (jen přebíjí), takže je nechá ležet, když má za parťáka člověka
const sClovekem=e=>{const p=partak(e);return!!p&&jeClovek(p)};
function prohod(e,i,j){const b=e.bat;if(i===j||!b.z[i])return;[b.z[i],b.z[j]]=[b.z[j],b.z[i]];b.s=b.s===i?j:b.s===j?i:b.s;if(e.me){listaK='';SFX.klik()}}
// co si hráč nastavil u zbraně: 1 až 3 = místo v batohu, -1 = nebrat, 0 = kamkoli
const prani=k=>{const n=S.set.sloty?.[k]|0;return n>=-1&&n<=3?n:0},nechci=v=>!!W[v.k]&&prani(v.k)<0;
// volné místo pro zbraň; místa, která si hráč nechává pro jinou, bere až nakonec
function volnyKout(e,k){const V=e.bat.z.flatMap((q,i)=>q?[]:[i]),p=prani(k)-1;if(!e.me)return V[0]??-1;const cizi=new Set(WK.map(j=>prani(j)-1));return V.includes(p)?p:V.find(i=>!cizi.has(i))??V[0]??-1}
function kamDat(e,k){const b=e.bat,p=e.me?prani(k)-1:-1,q=b.z[p];if(q&&prani(q.k)-1!==p){const i=volnyKout(e,q.k);if(i>=0){b.z[i]=q;b.z[p]=null;if(b.s===p)b.s=i}}return volnyKout(e,k)}
// po změně v nastavení se přerovná i to, co už v batohu je
function srovnejBatoh(e){for(let p=0;p<e.bat.z.length;p++){const z=e.bat.z;if(z[p]&&prani(z[p].k)-1===p)continue;const i=z.findIndex(q=>q&&prani(q.k)-1===p);if(i>=0)prohod(e,i,p)}}
let slotDal=-1; // kam se dala poslední sebraná zbraň
// kolik z věci se vejde do batohu bez vyhazování; vrátí, kolik zbylo
function dej(e,v){const b=e.bat;
 if(v.k==='jablko'){const n=Math.min(v.n,MAX_JABLEK-b.j);b.j+=n;return v.n-n}
 if(v.k==='lekarna'){const n=Math.min(v.n,MAX_LEKAREN-b.l);b.l+=n;return v.n-n}
 if(NAB[v.k]){if(e.bot)return sClovekem(e)?v.n:0;const n=Math.min(v.n,NAB[v.k].max-b.n[v.k]);b.n[v.k]+=n;return v.n-n}
 if(ARTE[v.k]){if(b.a)return v.n;b.a=v.k;return 0}
 let n=v.n;if(HAZ[v.k])for(const z of b.z)if(z?.k===v.k){const d=Math.min(n,MAX_GRANATU-z.n);z.n+=d;n-=d}if(!n)return 0;
 const i=slotDal=kamDat(e,v.k);if(i<0)return n;b.z[i]={k:v.k,n:HAZ[v.k]?Math.min(n,MAX_GRANATU):1,m:W[v.k].zas&&clamp(v.m??W[v.k].zas,0,W[v.k].zas)};if(b.s<0){b.s=i;srovnejRuku(e)}return 0}
const vejde=(e,v)=>{const b=e.bat;return v.k==='jablko'?b.j<MAX_JABLEK:v.k==='lekarna'?b.l<MAX_LEKAREN:NAB[v.k]?!e.bot&&b.n[v.k]<NAB[v.k].max:ARTE[v.k]?!b.a:b.z.includes(null)||HAZ[v.k]&&b.z.some(z=>z?.k===v.k&&z.n<MAX_GRANATU)};

/* ---------- NABÍJENÍ ---------- */
let dosloT=-9;
function dosly(k){if(time-dosloT<2.4)return;dosloT=time;toast(jz`Došly ti `+NAB[k].n.toLowerCase()+jz`. Hledej je v bedýnkách a truhlách.`);zvuk('prazdno',.6)}
function nabij(e){const z=zbran(e),w=z&&W[z.k];if(!w?.zas||e.nabT>0||e.dead||e.nese)return;const m=z.m??=w.zas;if(m>=w.zas)return;if(e.me&&!e.bat.n[w.nab]){if(!m)dosly(w.nab);return}
 e.nabT=e.nabC=w.preb*(e.bot?1.2:1);prerus(e);if(e.dance&&!e.vyhra)e.dance=0;if(e.me&&w.zoom)mirim=0;zvuk('nabij',e.me?.7:hlasit(e.x,e.z)*.35)}
function krokNabijeni(e,dt){if(!(e.nabT>0)||(e.nabT-=dt)>0)return;e.nabT=0;const z=zbran(e),w=z&&W[z.k];if(!w?.zas)return;const n=e.bot?w.zas-z.m:Math.min(w.zas-z.m,e.bat.n[w.nab]);z.m+=n;if(e.me){e.bat.n[w.nab]-=n;SFX.nabito(.7)}}

/* ---------- LÉČENÍ ---------- */
const prerus=e=>{e.uziva=null;e.uzT=0};
const plny=(e,k)=>k==='jablko'?e.stit>=100:e.hp>=100;
function pouzij(e,k){if(e.dead||e.uziva===k)return;if(e.obr>0){if(e.me)toast(jz`Dokud máš 3000 životů, uzdravovat se nejde.`);return}const m=k==='jablko'?e.bat.j:e.bat.l;if(!m||plny(e,k)){if(e.me)toast(!m?(k==='jablko'?jz`Nemáš žádné jablko.`:jz`Nemáš žádnou lékárničku.`):k==='jablko'?jz`Štít už máš plný.`:jz`Životy už máš plné.`);return}e.uziva=k;e.uzT=0;e.nabT=0;e.dance=0;if(e.me)mirim=0;zvuk(k==='jablko'?'jablko':'krok',e.me?.6:hlasit(e.x,e.z)*.4)}
function krokLeceni(e,dt){if(!e.uziva)return;const k=e.uziva,z=e.uzT;e.uzT+=dt;if(k==='jablko'&&(z/.36|0)!==(e.uzT/.36|0))zvuk('jablko',e.me?.6:hlasit(e.x,e.z)*.4);if(e.uzT<LEKY[k].cas)return;
 if(k==='jablko'){e.bat.j--;e.stit=Math.min(100,e.stit+JABLKO_STIT);if(e.me){SFX.stit(.7);float(e.x,e.y+2,e.z,'+'+JABLKO_STIT+jz` štít`,'#7ff0e2',e)}}
 else{e.bat.l--;e.hp=Math.min(100,e.hp+LEKARNA_HP);if(e.me){SFX.lek(.8);float(e.x,e.y+2,e.z,'+'+LEKARNA_HP+jz` životů`,'#ff9b86',e)}}prerus(e);if(e.me)listaK=''}

/* ---------- TRUHLY ---------- */
let truhly=[],bedny=[];
const naMiste=(x,z,y)=>{if(Math.abs(x)>H-3||Math.abs(z)>H-3)return false;for(const b of bunka(x,z))if(x>b.x0-.42&&x<b.x1+.42&&z>b.z0-.42&&z<b.z1+.42&&b.y1>y+.25&&b.y0<y+1.1)return false;return true};
// 300 míst vyjde ze stejného čísla všem hráčům stejně
const sucho=(y,x,z)=>y>vodaV(x,z)+.02;
function rozdejTruhly(s){const r=nahoda(s*31+7),mich=L=>{L=[...L];for(let i=L.length;i-->1;){const j=r()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}return L},mr=new Map(),blizko=(x,y,z,d)=>{for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const c of mr.get((x/12|0)+i+'|'+((z/12|0)+j))||PRAZDNO)if(Math.hypot(c.x-x,c.z-z)<d&&Math.abs(c.y-y)<2.6)return true;return false};
 truhly=[];const pridej=(x,y,z)=>{const c={i:truhly.length,x,y,z,ry:(r()*4|0)*PI/2+r()*.5-.25,ot:0,zem:Math.abs(y-hAt(x,z))<1.3};truhly.push(c);const k=(x/12|0)+'|'+(z/12|0);mr.has(k)?mr.get(k).push(c):mr.set(k,[c])};
 for(const[x,y,z]of mich(mistaTruhel)){if(truhly.length>=190)break;const f=floorAt(x,z,y+.35);if(Math.abs(f-y)<.7&&sucho(f,x,z)&&naMiste(x,z,f)&&!blizko(x,f,z,7))pridej(x,f,z)}
 const Sp=mich(spots);for(const d of[13,9,6,3])for(const[x,z]of Sp){if(truhly.length>=POCET_TRUHEL)break;const y=floorAt(x,z,hAt(x,z)+.2);if(sucho(y,x,z)&&naMiste(x,z,y)&&!blizko(x,y,z,d))pridej(x,y,z)}
 // malé bedýnky s náboji: asi polovina v domech, zbytek venku, vždycky kousek od truhel
 bedny=[];const bedna=(x,y,z)=>{const c={i:PRVNI_BEDNA+bedny.length,nb:1,x,y,z,ry:r()*6.28,ot:0};bedny.push(c);const k=(x/12|0)+'|'+(z/12|0);mr.has(k)?mr.get(k).push(c):mr.set(k,[c])};
 for(const[x,y,z]of mich(mistaTruhel)){if(bedny.length>=POCET_BEDEN*.55)break;const f=floorAt(x,z,y+.35);if(Math.abs(f-y)<.7&&sucho(f,x,z)&&naMiste(x,z,f)&&!blizko(x,f,z,3.2))bedna(x,f,z)}
 for(const d of[12,8,4])for(const[x,z]of Sp){if(bedny.length>=POCET_BEDEN)break;const y=floorAt(x,z,hAt(x,z)+.2);if(sucho(y,x,z)&&naMiste(x,z,y)&&!blizko(x,y,z,d))bedna(x,y,z)}}
// v bedýnce jsou dva druhy nábojů, nejčastěji do pušek
const V_BEDNE=[['pus',.34,30],['broky',.24,8],['rev',.2,14],['sni',.14,5],['rakety',.08,1]];
function obsahBedny(i){const r=nahoda(G.seed*197+i*613+11);r();r();const L=[...V_BEDNE],o=[];for(let n=0;n<2;n++){let x=r()*L.reduce((a,q)=>a+q[1],0),j=0;while(j<L.length-1&&(x-=L[j][1])>0)j++;const[k,,m]=L.splice(j,1)[0],s=NAB[k].j;o.push({k,n:Math.max(1,Math.round(m*(1+r()*.6)/s))*s})}return o}
const otvCas=c=>c.nb?.35:.7;
function losZbrane(r){let c=0;for(const k of WK)c+=W[k].v||0;let x=r()*c;for(const k of WK){if(!W[k].v)continue;if((x-=W[k].v)<=0)return{k,n:HAZ[k]?2+(r()*3|0):1}}return{k:'revolver',n:1}}
// obsah truhly záleží jen na čísle hry a pořadí truhly, takže ho není potřeba posílat
// ke zbrani patří její náboje, k noži, meči a granátu se přidá trocha jiných
const nabojeK=(v,i,x=1)=>{const w=W[v.k],k=w.nab||NK[i%3];return{k,n:x*(w.balik||[30,12,8][i%3])}};
function obsah(i){if(i>=PRVNI_BEDNA)return obsahBedny(i);const r=nahoda(G.seed*131+i*977+5);r();r();const z=losZbrane(r),jab={k:'jablko',n:JABLEK_V_TRUHLE},lek={k:'lekarna',n:LEKAREN_V_TRUHLE};if(i>=POCET_TRUHEL)return[z,nabojeK(z,i,2),{k:AK[r()*AK.length|0],n:1},jab,lek];
 const L=[z,nabojeK(z,i)];if(r()<SANCE_JABLKO)L.push(jab);if(r()<SANCE_LEKARNA)L.push(lek);if(r()<.07)L.push({k:AK[r()*AK.length|0],n:1});return L}
function otevri(c,kdo,vzal=0){if(!c||c.ot)return;c.ot=1;truhlyT=0;const L=obsah(c.i),d=vzdal(c.x,c.z);if(d<60){zvuk(c.nb?'bedna':'truhla',kdo?.me?.8:hlasit(c.x,c.z)*.7);for(let i=0;i<(c.nb?6:d<40?16:5);i++)castice(c.x+rnd(-.3,.3),c.y+.5,c.z+rnd(-.2,.2),rnd(-1,1),rnd(1.4,3.4),rnd(-1,1),rnd(.5,1),.07,0,4,.8,[1,.85,.4],1,1)}
 const s=Math.sin(c.ry),k=Math.cos(c.ry);L.forEach((v,j)=>{if(vzal&1<<j)return;const o=(j-(L.length-1)/2)*.75,x=c.x+k*o+s*.95,z=c.z-s*o+k*.95;poloz('t'+c.i+'_'+j,v,naMiste(x,z,c.y)?x:c.x+k*o*.5,c.y+.1,naMiste(x,z,c.y)?z:c.z-s*o*.5,c)})}

/* ---------- VĚCI NA ZEMI ---------- */
let veci=new Map(),vecC=0;const zarM={};
const barvaVeci=v=>W[v.k]&&!HAZ[v.k]?BARVA_ZBRANE:v.k==='jablko'?'#53d6c4':v.k==='lekarna'?'#ff7a62':NAB[v.k]?NAB[v.k].c:ARTE[v.k]?'#c98cff':'#d8d2b8';
const zarT=(()=>{let t;return()=>t??=(()=>{const c=document.createElement('canvas');c.width=64;c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'rgba(255,255,255,.95)');q.addColorStop(.35,'rgba(255,255,255,.4)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})()})();
function poloz(id,v,x,y,z,z0){if(veci.has(id))return;if(veci.size>=340){let s=null;for(const q of veci.values())if(!q.zl&&(!s||q.t<s.t))s=q;if(s)zmiz(s)}
 const g=Math.max(floorAt(x,z,y+.4),vodaV(x,z)-.08);veci.set(id,{id,k:v.k,n:v.n||1,m:v.m,x,y:g,z,t:time,o:null,od:z0?{x:z0.x,y:z0.y+.4,z:z0.z}:null,blok:0})}
function zmiz(v){if(v.o){scene.remove(v.o);v.o=null}veci.delete(v.id)}
function modelVeci(v){const o=new T.Group(),w=weapon(v.k),d=W[v.k]&&!HAZ[v.k];w.scale.setScalar(d?1.2:v.k==='lekarna'?1.25:NAB[v.k]?1.55:1.7);w.rotation.set(0,d?PI/2:0,0);if(d){const b=new T.Box3().setFromObject(w).getCenter(new T.Vector3());w.position.sub(b)}const h=new T.Group();h.add(w);h.position.y=.42;o.add(h);const c=barvaVeci(v),s=new T.Sprite(zarM[c]??=new T.SpriteMaterial({map:zarT(),color:c,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.55}));s.scale.setScalar(1.25);s.position.y=.4;s.renderOrder=3;o.add(s);o.h=h;return o}
function vyhod(e,v,rozptyl=.9){const id=(e.id||'x').slice(-6)+'-'+(vecC++).toString(36)+'-'+(vstup%1296).toString(36),a=rozptyl<0?e.yaw:rnd(6.28),d=Math.abs(rozptyl);let x=e.x+Math.sin(a)*d,z=e.z+Math.cos(a)*d;if(!naMiste(x,z,e.y+.1)){x=e.x;z=e.z}poloz(id,v,x,e.y+.2,z,{x:e.x,y:e.y+.5,z:e.z});const q=veci.get(id);if(q&&e.me)q.blok=1;return[id,VSE.indexOf(v.k),v.n||1,Math.round(x*10),Math.round(e.y*10),Math.round(z*10),v.m??-1]}
function zahodSlot(e,s){const v=e.bat.z[s];if(!v||e.dead)return;e.bat.z[s]=null;const u=vyhod(e,v,-1.3);if(G.online)udalost(5,e.id,...u);if(e.bat.s===s){e.bat.s=nejSlot(e);srovnejRuku(e)}prerus(e);if(e.me)listaK=''}
function zahodJine(e,k){const b=e.bat;if(e.dead)return;let v=null;if(k==='jablko'&&b.j){v={k,n:b.j};b.j=0}else if(k==='lekarna'&&b.l){v={k,n:b.l};b.l=0}else if(k==='arte'&&b.a){v={k:b.a,n:1};b.a=null}else if(NAB[k]&&b.n[k]){v={k,n:b.n[k]};b.n[k]=0}if(!v)return;const u=vyhod(e,v,-1.3);if(G.online)udalost(5,e.id,...u);prerus(e);if(e.me)listaK=''}
const vsechno=e=>{const b=e.bat,L=b.z.filter(Boolean).map(v=>({k:v.k,n:v.n}));if(b.j)L.push({k:'jablko',n:b.j});if(b.l)L.push({k:'lekarna',n:b.l});if(b.a)L.push({k:b.a,n:1});if(e.bot){const z=b.z.filter(v=>v&&W[v.k].nab).sort((p,q)=>cenaZbrane(q)-cenaZbrane(p))[0];if(z)L.push(nabojeK(z,0))}else for(const k of NK)if(b.n[k])L.push({k,n:Math.ceil(b.n[k]/NAB[k].j)*NAB[k].j});return L};
const lootText=L=>L.map(v=>C6(VSE.indexOf(v.k))+C6(NAB[v.k]?Math.ceil(v.n/NAB[v.k].j):Math.min(15,v.n))).join(''),zLootu=s=>{const L=[];if(typeof s==='string')for(let i=0;i+1<Math.min(s.length,24);i+=2){const k=VSE[D6(s[i])],b=D6(s[i+1]);if(NAB[k])L.push({k,n:clamp(b*NAB[k].j,1,NAB[k].max)});else if(k&&k!=='ruce')L.push({k,n:clamp(b&15,1,LEKY[k]?.max||(HAZ[k]?MAX_GRANATU:1))})}return L};
// věci po mrtvém: místo i označení vyjdou všem stejně
function vysyp(e,L,cislo){L.forEach((v,i)=>{const a=i/L.length*6.28+cislo,x=e.x+Math.sin(a)*.95,z=e.z+Math.cos(a)*.95,ok=naMiste(x,z,e.y+.1);poloz('m'+cislo.toString(36)+e.id.slice(-6)+'_'+i,v,ok?x:e.x,e.y+.2,ok?z:e.z,{x:e.x,y:e.y+.6,z:e.z})})}
function seber(e,v){const zb=dej(e,v);if(zb===v.n)return false;const n=v.n-zb;if(e.me){SFX.pick();toast('+ '+jmenoVeci({...v,n}));if(ARTE[v.k])toast(ARTE[v.k].p);listaK=''}if(zb)v.n=zb;else zmiz(v);if(G.online)udalost(4,e.id,v.id,zb);return true}
// plný batoh: vymění se zbraň v ruce (nebo artefakt)
function vymen(e,v){const b=e.bat;if(ARTE[v.k]){const s={k:b.a,n:1};b.a=null;const u=vyhod(e,s,.8);if(G.online)udalost(5,e.id,...u);seber(e,v);return}
 const i=b.s>=0?b.s:b.z.reduce((m,q,j)=>cenaZbrane(q)<cenaZbrane(b.z[m])?j:m,0),s=b.z[i];b.z[i]=null;const u=vyhod(e,s,.8);if(G.online)udalost(5,e.id,...u);b.s=-1;slotDal=i;seber(e,v);b.s=b.z[slotDal]?slotDal:i;srovnejRuku(e)}

/* ---------- CO MÁ HRÁČ NA DOSAH ---------- */
let nabidka=null,otviram=null;
function hledejNabidku(){nabidka=null;if(!me||me.dead)return;const f=[Math.sin(yaw),Math.cos(yaw)];let bd=1e9;const P=blizkoParta();if(P){const dx=P.x-me.x,dz=P.z-me.z;bd=Math.hypot(dx,dz)-(dx*f[0]+dz*f[1])*.4-1.3;nabidka={p:P}}else if(me.nese)nabidka={p:podleId(me.nese),nes:1};for(const T0 of[truhly,bedny])for(const c of T0){if(c.ot||Math.abs(c.y-me.y)>1.6)continue;const dx=c.x-me.x,dz=c.z-me.z,d=Math.hypot(dx,dz);if(d<2.3&&d-(dx*f[0]+dz*f[1])*.4<bd){bd=d-(dx*f[0]+dz*f[1])*.4;nabidka={c}}}if(nabidka&&!nabidka.nes)return;
 for(const v of veci.values()){const dx=v.x-me.x,dz=v.z-me.z,d=Math.hypot(dx,dz);if(d>2.1||Math.abs(v.y-me.y)>1.6||vejde(me,v)&&!v.blok)continue;if(LEKY[v.k]||NAB[v.k]||nechci(v))continue;const s=d-(dx*f[0]+dz*f[1])*.5;if(s<bd){bd=s;nabidka={v}}}}
function akce(){if(!me||me.dead||!nabidka)return;if(nabidka.p){if(nabidka.nes)polozPartu();else if(me.bat.l)zacniZvedat(nabidka.p);else{vezmiNaZada(nabidka.p);toast(jz`Na zvednutí potřebuješ lékárnu.`)}}else if(nabidka.c){if(!otviram){otviram={c:nabidka.c,t:0};me.dance=0;prerus(me);zvuk('krok',.5)}}else{const v=nabidka.v;v.blok=0;if(vejde(me,v))seber(me,v);else vymen(me,v);hledejNabidku()}}
function krokOtvirani(dt){if(!otviram)return;const c=otviram.c;if(c.ot||me.dead||Math.hypot(c.x-me.x,c.z-me.z)>2.7){otviram=null;return}otviram.t+=dt;if(otviram.t<otvCas(c))return;otviram=null;otevri(c,me);if(!c.nb){statT++;S.truhel=(S.truhel||0)+1}if(G.online)udalost(3,me.id,c.i,0);hledejNabidku()}
function sberPesky(){for(const v of veci.values()){if(time-v.t<.45)continue;const d=Math.hypot(v.x-me.x,v.z-me.z);if(v.blok){if(d>2.6)v.blok=0;continue}if(d<1.35&&Math.abs(v.y-me.y)<1.5&&vejde(me,v)&&!nechci(v))seber(me,v)}}

/* ---------- KRESLENÍ ---------- */
let truhlyT=0,truIn=null,bedIn=null,truZl=[],svitT=0;
function kresliVeciPriprav(){if(!truIn){const mk=(g,m)=>{const q=new T.InstancedMesh(g,m,72);q.frustumCulled=false;q.count=0;q.castShadow=true;scene.add(q);return q};weapon('ruce');truIn=[0,1].flatMap(o=>[mk(truhlaG(o)[0],truMat()),mk(truhlaG(o)[1],mKov)]);bedIn=[0,1].map(o=>mk(bednaG(o),mDrv))}}
function kresliVeci(dt){const cx=cam.position.x,cz=cam.position.z;kresliVeciPriprav();
 if((truhlyT-=dt)<=0){truhlyT=.3;const L=[[],[]];for(const c of truhly){if(c.i>=POCET_TRUHEL)continue;const d=Math.hypot(c.x-cx,c.z-cz);if(d<120)L[c.ot].push([d,c])}for(const o of[0,1]){L[o].sort((a,b)=>a[0]-b[0]);const n=Math.min(72,L[o].length);for(let i=0;i<n;i++){const c=L[o][i][1];_mr.makeRotationY(c.ry).setPosition(c.x,c.y,c.z);truIn[o*2].setMatrixAt(i,_mr);truIn[o*2+1].setMatrixAt(i,_mr)}for(const q of[truIn[o*2],truIn[o*2+1]]){q.count=n;q.instanceMatrix.needsUpdate=true}}
  const B=[[],[]];for(const c of bedny){const d=Math.hypot(c.x-cx,c.z-cz);if(d<85)B[c.ot].push([d,c])}for(const o of[0,1]){B[o].sort((a,b)=>a[0]-b[0]);const n=bedIn[o].count=Math.min(72,B[o].length);for(let i=0;i<n;i++){const c=B[o][i][1];bedIn[o].setMatrixAt(i,_mr.makeRotationY(c.ry).setPosition(c.x,c.y,c.z))}bedIn[o].instanceMatrix.needsUpdate=true}}
 for(const c of truhly){if(c.i<POCET_TRUHEL)continue;if(!c.o||c.oo!==c.ot){if(c.o)scene.remove(c.o);c.o=truhlaM(c.ot,1);c.o.rotation.y=c.ry;c.o.scale.setScalar(1.25);scene.add(c.o);c.oo=c.ot}const u=clamp((G.t-c.t0)/3,0,1);c.o.position.set(c.x,c.y-(1-u)*1.1,c.z);if(!c.sl)c.sl=svetSloup(0xffc23a,.5);c.sl.visible=!c.ot&&mode==='play';c.sl.position.set(c.x,c.y,c.z);c.sl.scale.set(1.6,60,1.6);if(u<1&&daleko(c.x,c.z)<90)prach(c.x+rnd(-.6,.6),c.y+.1,c.z+rnd(-.6,.6),2,1.6,.4)}
 if((svitT-=dt)<=0){svitT=.12;for(const c of truhly)if(!c.ot){const d=daleko(c.x,c.z);if(d<34&&Math.random()<.3)castice(c.x+rnd(-.45,.45),c.y+rnd(.15,.7),c.z+rnd(-.3,.3),0,rnd(.2,.6),0,rnd(.4,.8),.05,0,0,0,[1,.82,.36],.9,1)}for(const c of bedny)if(!c.ot&&daleko(c.x,c.z)<22&&Math.random()<.16)castice(c.x+rnd(-.25,.25),c.y+rnd(.1,.45),c.z+rnd(-.2,.2),0,rnd(.2,.5),0,rnd(.4,.7),.04,0,0,0,[.72,1,.45],.9,1)}
 for(const v of veci.values()){const d=Math.hypot(v.x-cx,v.z-cz),b=d<48;if(b&&!v.o){v.o=modelVeci(v);scene.add(v.o)}if(!v.o)continue;v.o.visible=b;if(!b)continue;const u=v.od?clamp((time-v.t)/.45,0,1):1;v.o.position.set(v.x,v.y,v.z);if(u<1)v.o.position.set(lerp(v.od.x,v.x,u),lerp(v.od.y,v.y,u)+Math.sin(u*PI)*.7,lerp(v.od.z,v.z,u));v.o.h.rotation.y=time*1.3+v.t*3;v.o.h.position.y=.42+Math.sin(time*2.2+v.t)*.05}}
function uklidVeci(){for(const v of[...veci.values()])zmiz(v);for(const c of truhly){if(c.o)scene.remove(c.o);if(c.sl){scene.remove(c.sl);c.sl.material.dispose()}}truhly=[];bedny=[];truhlyT=0;nabidka=null;otviram=null;if(truIn)for(const q of[...truIn,...bedIn])q.count=0}
