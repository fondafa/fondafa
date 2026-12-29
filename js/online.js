'use strict';
/* Online: všichni ve společné místnosti posílají, kde jsou a co dělají. Boty počítá jeden z hráčů (správce),
   a když odejde, převezme je další. O zásahu rozhoduje střelec, zdraví si odečítá zasažený.
   Mapa, kruh a obsah truhel vyjdou všem ze stejného čísla hry, posílá se jen to, co se změnilo.
   Každý zápas má svou skupinu (sk). Přidat se jde jen na začátku, kdo přijde později, začne vlastní hru od nuly. */
const PROT=15,SVEZI=45,MOJE_ID=Math.random().toString(36).slice(2,8).padEnd(6,'0');
let room=null,roomStav='nic',lide=new Map(),udal=[],udSeq=0,odesT=0,tep=0,spravce=null,spravuji=0,vstup=0,minuly={},sk='';
const B64='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_',C6=n=>B64[clamp(n|0,0,63)],D6=c=>Math.max(0,B64.indexOf(c));
const C12=n=>{n=clamp(Math.round(n),0,4095);return B64[n>>6]+B64[n&63]},D12=(s,i)=>D6(s[i])*64+D6(s[i+1]);
const cis=(v,a,b,d=0)=>typeof v==='number'&&isFinite(v)?clamp(v,a,b):d;
const cistJmeno=s=>(typeof s==='string'?s:'').replace(/[\u0000-\u001f\u007f<>]/g,'').trim().slice(0,14)||jz`Host`;

const pockej=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(null),ms))]);
async function pripoj(){if(!sitZap()){roomStav='nejde';stavOnline();return}if(room||roomStav==='ceka')return;roomStav='ceka';stavOnline();
 try{const r=await pockej(sitSpust(),75000);if(!r)throw 0;const konec=()=>{room=null;roomStav='nejde';stavOnline()};
  let hotovo;const spojeno=new Promise(q=>hotovo=q);r.onPeers(z=>{if(room||roomStav==='ceka')prijmi(z.peers)},()=>{hotovo(false);konec()});r.onConnection(ok=>{if(ok){hotovo(true);minuly={};menKl=''}});
  if(!await pockej(spojeno,15000))throw 0;room=r;roomStav='ok';prijmi(r.peers())}catch(e){room=null;roomStav='nejde'}stavOnline()}

/* ---------- PŘÍJEM ---------- */
function prijmi(peers){const ted=performance.now(),videl=new Set();for(const p of peers||[]){if(p.sameTab||!p.presence||typeof p.presence!=='object')continue;const q=p.presence;if(q.v!==PROT||typeof q.i!=='string'||!/^[a-z0-9]{6}$/.test(q.i)||q.i===MOJE_ID)continue;if(videl.has(q.i))continue;videl.add(q.i);
  let c=lide.get(q.i);if(!c){c={i:q.i,prvni:ted,seq:-1,tep:-1,zivy:ted};lide.set(q.i,c)}
  c.P=p.peer||'';if(q.c!==c.tep){c.tep=q.c;c.zivy=ted}c.t=cis(q.t,0,9e15,9e15);c.n=cistJmeno(q.n);c.sk=typeof q.sk==='string'&&/^[a-z0-9]{8}$/.test(q.sk)?q.sk:'';c.l=cis(q.l,1,MAX_LVL,1)|0;c.k=cis(q.k,0,SKINS.length-1)|0;c.a=Array.isArray(q.a)?q.a:null;c.z=cis(q.z,0,9999)|0;c.H=cis(q.H,0,9e15);c.g=typeof q.g==='string'&&/^[a-z0-9,]{6,20}$/.test(q.g)?q.g.split(',').filter(i=>i.length===6).slice(0,PARTA_MAX-1):[];c.y=cis(q.y,0,PARTA_MAX)|0;c.D=typeof q.D==='string'&&/^[a-z0-9.;]{0,900}$/.test(q.D)?q.D:null;c.w=!!q.w;c.q=typeof q.q==='string'&&/^[a-z0-9,]{2,260}$/.test(q.q)?q.q.split(','):null;c.m=cis(q.m,0,2)|0;c.p=typeof q.p==='string'&&/^[a-z0-9]{6}$/.test(q.p)?q.p:'';c.x=typeof q.x==='string'?q.x.slice(0,6):'';c.j=cis(q.j,0,DANCES.length-1)|0;c.f=!!q.f;c.N=typeof q.N==='string'&&/^[a-z0-9]{2,6}$/.test(q.N)?q.N:'';c.r=cis(q.r,-1,MAX_HRACU,-1)|0;c.b=typeof q.b==='string'?q.b.slice(0,1100):'';c.T=typeof q.T==='string'?q.T.slice(0,60):'';c.o=Array.isArray(q.o)?q.o:null;
  if(G.online&&mode==='play'&&vMe(c))udalosti(c,q.e);else if(Array.isArray(q.e))for(const u of q.e)if(Array.isArray(u))c.seq=Math.max(c.seq,cis(u[0],0,1e12))}
 for(const i of lide.keys())if(!videl.has(i))lide.delete(i);if(mode!=='play'){stavOnline();srT=0}else if(G.online)srovnej()}
const zije=c=>performance.now()-c.zivy<4500&&!c.w&&c.a,vMe=c=>sk!==''&&c.sk===sk&&zije(c);
const poradiH=(a,b)=>a.t-b.t||(a.i<b.i?-1:1),svezi=c=>c.sk!==''&&c.H>0&&c.o&&!c.o[6]&&cis(c.o[8],0,1e5,1e5)<SVEZI*10;
const lidiOnline=()=>[...lide.values()].filter(zije),tymVejde=c=>!PA.ok||c.o[5]===1||c.o[5]>=paPocet(),svezaHra=()=>lidiOnline().filter(c=>svezi(c)&&tymVejde(c)).sort(poradiH)[0]||null;
// ke komu patřím: čerstvá hra někoho jiného, nebo založím vlastní; dvě hry, co začaly naráz, se spojí
function najdiHru(){const ja={t:vstup,i:MOJE_ID},P=paVeHre(),pc=P.find(c=>c.i===PA.ved)||P.filter(c=>!c.f&&poradiH(c,ja)<0).sort(poradiH)[0]||PA.ved&&P.find(c=>c.sk);
 // s partou z menu jdu tam, kam šel ten, kdo hru spustil
 if(pc){const h=lidiOnline().find(c=>c.sk===pc.sk&&c.H>0);if(!pc.sk||!h||svezi(h)||sk===pc.sk){if(pc.sk&&pc.sk!==sk&&(!sk||G.t<=12&&!G.stav))sk=pc.sk;if(sk||performance.now()-startOn<9000)return}}
 if(sk){const h=spravce===MOJE_ID?ja:lide.get(spravce);if(!h||G.t>12||G.stav)return;const c=lidiOnline().filter(c=>c.sk!==sk&&svezi(c)&&tymVejde(c)&&poradiH(c,h)<0).sort(poradiH)[0];if(c)sk=c.sk;return}
 const c=svezaHra(),d=performance.now()-startOn;if(c)sk=c.sk;else if(d>2200&&(d>6000||!lidiOnline().some(c=>!c.sk&&poradiH(c,ja)<0)))sk=(MOJE_ID+Math.random().toString(36).slice(2,4)).padEnd(8,'0')}
const podleId=id=>typeof id!=='string'?null:id===MOJE_ID?me:ents.find(e=>e.id===id)||null;
function udalosti(c,L){if(!Array.isArray(L))return;const nove=[];for(const u of L){if(!Array.isArray(u))continue;const s=cis(u[0],0,1e12,-1);if(s>c.seq)nove.push(u)}if(c.seq<0){for(const u of nove)c.seq=Math.max(c.seq,u[0]);if(c.seq<0)c.seq=0;return}nove.sort((a,b)=>a[0]-b[0]);
 for(const u of nove){c.seq=u[0];const kdo=podleId(u[2]);if(u[2]!==c.i&&!(kdo?.bot&&c.i===spravce))continue; // každý mluví jen za sebe, správce i za boty
  const zb=n=>WK[cis(n,0,WK.length,0)|0]||'boure';
  if(u[1]===0){const k=WK[cis(u[3],0,WK.length-1)|0];if(!kdo||mojeRizeni(kdo)||!Array.isArray(u[4]))continue;_f.set(cis(u[4][0],-100,100)/100,cis(u[4][1],-100,100)/100,cis(u[4][2],-100,100)/100);if(_f.lengthSq()<.1)continue;if(k!=='bomba')kdo.cur=k;vystrel(kdo,k,_f.normalize().clone(),0)}
  else if(u[1]===1){const q=podleId(u[3]);if(!q||!mojeRizeni(q)||!kdo||spolu(kdo,q))continue;damage(q,cis(u[4],1,300,1),kdo,WK[cis(u[5],0,WK.length-1)|0])}
  else if(u[1]===2){const q=kdo,k=podleId(u[3]);if(!q||mojeRizeni(q))continue;padne(q,k,{lvl:cis(u[4],1,MAX_LVL,1)|0,coins:cis(u[5],0,500)|0,L:zLootu(u[6]),k:zb(u[7]),c:cis(u[8],0,2e5)|0})}
  else if(u[1]===3){const i=cis(u[3],0,PRVNI_BEDNA+POCET_BEDEN,-1)|0,t=(i<PRVNI_BEDNA?truhly:bedny).find(t=>t.i===i);if(t)otevri(t,kdo,cis(u[4],0,63)|0)}
  else if(u[1]===4){const v=veci.get(u[3]),n=cis(u[4],0,300)|0;if(v){if(n&&n<v.n)v.n=n;else zmiz(v)}}
  else if(u[1]===7){if(kdo&&u[2]===c.i)znackaOd(kdo,u[3])}
  else if(u[1]===6){const q=podleId(u[3]);if(q&&mojeRizeni(q)&&q.dead&&q.lez&&kdo&&spolu(kdo,q)&&Math.hypot(q.x-kdo.x,q.z-kdo.z)<9)zvedni(q,kdo)}
  else if(u[1]===5&&u[4]!==VSE.indexOf('bomba')&&typeof u[3]==='string'&&/^[a-z0-9_-]{3,24}$/.test(u[3])){const k=VSE[cis(u[4],1,VSE.length-1,1)|0],x=cis(u[6],-H*10,H*10)/10,y=cis(u[7],-200,900)/10,z=cis(u[8],-H*10,H*10)/10;poloz(u[3],{k,n:clamp(cis(u[5],1,300,1)|0,1,LEKY[k]?.max||NAB[k]?.max||(HAZ[k]?MAX_GRANATU:1)),m:W[k]?.zas&&cis(u[9],-1,99,-1)>=0?cis(u[9],0,W[k].zas)|0:undefined},x,y+.2,z,kdo?{x:kdo.x,y:kdo.y+.5,z:kdo.z}:null)}}}

/* ---------- KDO JE VE HŘE ---------- */
function kdoSpravuje(){if(!sk)return null;const L=[{i:MOJE_ID,t:vstup,H:spravuji}];for(const c of lide.values())if(vMe(c))L.push(c);const s=L.filter(c=>c.H>0).sort(poradiH);if(s.length)return s[0].i;return performance.now()-startOn>2200?L.sort(poradiH)[0].i:null}
let startOn=0;
let mojeR=-1,hralBota=0;
let vstupG=0;const tymyText=()=>G.T.map(t=>t.join('.')).join(';').slice(0,900);
// kdo ke mně do týmu přibyl; kdo přišel později, objeví se vedle toho, kdo byl ve hře první
function noviPartaci(){const L=partaci().filter(q=>q.rem),N=L.filter(q=>!znamTym.has(q.id));if(!N.length)return;for(const q of N)znamTym.add(q.id);toast((N.length>1?jz`Tvoji parťáci: `:jz`Tvůj parťák: `)+vyjmenuj(N.map(q=>q.name)));SFX.pick();
 const c=L.map(q=>lide.get(q.id)).filter(c=>c?.a).sort(poradiH)[0];if(tymPresun||!c||poradiH({t:vstup,i:MOJE_ID},c)<0||me.dead||me.kills||G.t-vstupG>15||(c.a[7]|0)&1)return;tymPresun=1;kPartakovi(me,cis(c.a[0],-H*100,H*100)/100,cis(c.a[2],-H*100,H*100)/100);me.inv=Math.max(me.inv,2)}
function srovnej(){najdiHru();for(const c of lide.values()){let e=podleId(c.i);if(vMe(c)){if(!e){e=ent({rem:1,id:c.i,name:c.n,dead:1,deadT:9});tag(e);ents.push(e);e.novy=1;feed2(c.n+jz` je ve hře`)}clovek(e,c)}else if(e)odejde(e)}
 for(const e of[...ents])if(e.rem&&!lide.has(e.id))odejde(e);
 const s=kdoSpravuje();if(s!==spravce){spravce=s;if(s===MOJE_ID)prevezmi();else if(spravuji){spravuji=0;for(const e of ents)if(e.bot)e.pup=1}}
 nahradBotem();if(!spravuji&&s){const c=lide.get(s);if(c)odSpravce(c)}
 // místo bota, za kterého hraje člověk, je obsazené
 if(!spravuji&&mojeR>=0&&!me.ceka)for(const c of lide.values())if(vMe(c)&&c.r===mojeR&&(c.i===s||c.i<MOJE_ID)){mojeR=volneMisto();break}
 const obs=new Set([mojeR]);for(const c of lide.values())if(vMe(c))obs.add(c.r);for(const e of[...ents])if(e.bot&&obs.has(e.i)&&!(e.dead&&e.deadT<4)){drop(e);ents.splice(ents.indexOf(e),1)}rank()}
function odejde(e){feed2(e.name+jz` už není ve hře`);if(!e.dead&&!e.ceka&&e.misto>=0&&!G.stav)uvolnene.push({i:e.misto,id:e.id,x:e.x,z:e.z,yaw:e.yaw,lvl:e.lvl});drop(e);ents=ents.filter(q=>q!==e)}
// za živého člověka, který odešel, hned hraje bot, takže jich je pořád plný počet
let uvolnene=[];
function nahradBotem(){if(!spravuji){if(spravce)uvolnene=[];return}for(const v of uvolnene.splice(0)){if(v.i===mojeR||lidiVeHre().some(c=>c.r===v.i)||ents.some(e=>e.bot&&e.i===v.i))continue;const b=novyBot(v.i);spawnBot(b);b.lvl=v.lvl;let s=null,d=1e9;for(const q of spots){const l=Math.hypot(q[0]-v.x,q[1]-v.z);if(l<d){d=l;s=q}}if(s)postav(b,s[0],s[1]);b.yaw=v.yaw;if(G.t>40){dej(b,{k:'revolver',n:1});dej(b,{k:'rev',n:24});srovnejRuku(b)}for(const t of G.T||[]){const j=t.indexOf(v.id);if(j>=0)t[j]=b.id}}}
const feed2=s=>{const d=document.createElement('div');d.textContent=s;$('feed').append(d);setTimeout(()=>d.remove(),4500)};
// každý člověk drží jedno číslo místa; bere se nejvyšší, které nikdo nemá
function volneMisto(){const M=new Set(lidiVeHre().map(c=>c.r));for(let i=G.hraci-1;i>0;i--)if(!M.has(i))return i;return 0}
const mojeMisto=()=>{if(mojeR<0||mojeR>=G.hraci||lidiVeHre().some(c=>c.r===mojeR))mojeR=volneMisto()};
function doplnBoty(){const M=new Set([mojeR,...lidiVeHre().map(c=>c.r)]);for(let i=0;i<G.hraci;i++)if(!M.has(i)&&!ents.some(e=>e.i===i&&e.bot))spawnBot(novyBot(i))}
// správce odešel nebo jsem první: převezmu boty i hru tak, jak zrovna je
function prevezmi(){spravuji=Date.now();const byli=ents.some(e=>e.bot);for(const e of ents)if(e.bot&&e.pup){e.pup=0;const k=e.cur;vybava(e);if(!e.dead&&k!=='ruce'){e.bat.z[0]={k,n:HAZ[k]?2:1};e.bat.s=0}if(!e.dead){e.bat.j=rnd(4)|0;e.bat.l=rnd()<.4?1:0}srovnejRuku(e);e.cd=rnd(.5)}if(!byli&&!G.stav){G.t=0;mojeMisto();doplnBoty();if(me.ceka)vstupDoHry(1)}}
function vstupDoHry(novy){vstupG=G.t;me.ceka=0;me.dead=0;me.deadT=0;me.lez=0;me.nese='';me.nesen=me.sraz=zvedam=null;me.hp=100;me.stit=0;me.inv=3;me.oslep=0;me.vyhra=0;me.konec=null;me.dr=me.drp=0;silyZnovu();me.bat=novyBat();srovnejRuku(me);document.body.classList.remove('mrtvy');$('konec').classList.remove('on');if(novy){place(me,misteStartu());yaw=me.yaw;pitch=-.05}me.ky=me.y;listaK='';rank()}
// připojení do rozehrané hry: převezme se živý bot tam, kde zrovna je
function zaBota(){const L=ents.filter(e=>e.bot&&!e.dead&&!mimo(e.x,e.z));if(!L.length||G.stav)return false;const b=pick(L);mojeR=b.i;const x=b.x,y=b.y,z=b.z,w=b.yaw,hp=b.hp;drop(b);ents.splice(ents.indexOf(b),1);vstupDoHry();me.x=x;me.y=y;me.z=z;me.vx=me.vz=me.vy=0;yaw=me.yaw=w;pitch=-.05;me.ky=y;me.hp=Math.max(50,hp);me.kills=0;killsM=0;if(G.t>50){dej(me,{k:'revolver',n:1});dej(me,{k:'rev',n:24});dej(me,{k:'jablko',n:3});me.stit=50}vyber(me,nejSlot(me));toast(jz`Hraješ za bota `+b.name+'.');return true}
function clovek(e,c){e.misto=c.r;e.name=c.n;e.lvl=c.l;e.kills=c.z;obleceni(e,skinHrace(c.k));const a=c.a.map(v=>cis(v,-1e6,1e6)),f=a[7]|0,mrtvy=f&1;e.obr=f&2048&&!mrtvy?1:0;e.leti=f&1024&&!mrtvy?1:0;e.splF=f&4096&&!mrtvy?1:0;e.sk2F=f&8192&&!mrtvy?1:0;e.hp=clamp(a[5]||0,0,maxHp(e));e.stit=clamp(a[9]||0,0,100);e.bat.a=AK[(a[10]|0)-1]||null;e.uziva=f&16?'jablko':f&32?'lekarna':null;e.cur=WK[clamp(a[6]|0,0,WK.length-1)];e.inv=f&8?.4:Math.min(e.inv,.05);e.zveda=f&256?1:0;e.nabiji=f&512?1:0;e.nese=c.N;if(mrtvy&&!e.dead){e.dead=1;e.deadT=0;e.hp=0}else if(!mrtvy&&e.dead&&e.deadT>.8){e.dead=0;e.novy=1}e.lez=mrtvy&&f&128?1:0;e.danceId=DANCES[clamp(a[8]|0,0,DANCES.length-1)].id;e.dance=f&2?1:0;e.gr=f&4?0:1;e.dr=f&64?1:0;meta(e,a[0]/100,a[1]/100,a[2]/100,a[3]/1000,a[4]/1000)}
function meta(e,x,y,z,yaw,pitch){x=clamp(x,-H,H);z=clamp(z,-H,H);if(e.novy||Math.hypot(e.x-x,e.z-z)>9){e.x=x;e.y=y;e.z=z;e.yaw=yaw;e.pitch=pitch;e.vx=e.vz=0;e.novy=0}e.cx=x;e.cy=clamp(y,-20,60);e.cz=z;e.cyaw=yaw;e.cpitch=clamp(pitch,-1.3,1.3)}
function dohon(e,dt){if(e.cx===undefined)return;const k=1-Math.exp(-dt*11),x=e.x,z=e.z;e.x+=(e.cx-e.x)*k;e.z+=(e.cz-e.z)*k;e.y+=(e.cy-e.y)*Math.min(1,k*1.5);e.yaw+=uhel(e.cyaw-e.yaw)*k;e.pitch+=(e.cpitch-e.pitch)*k;const q=Math.min(1,dt*8);e.vx=lerp(e.vx,(e.x-x)/dt,q);e.vz=lerp(e.vz,(e.z-z)/dt,q);
 if(e.pup&&e.palba&&!e.dead&&(e.cd<=0)&&!W[e.cur].proj&&!W[e.cur].melee){e.cd=W[e.cur].cd*1.5;vystrel(e,e.cur,fwd(e.yaw,e.pitch).clone(),0)}}
// bot = 13 znaků: x2 z2 y2 yaw pitch zdraví štít level zbraň+stav zabití
const BZ=13;
function botiText(){const b=ents.filter(e=>e.bot),m=new Map(b.map(e=>[e.i,e]));let s='';for(let i=0;i<G.hraci;i++){const e=m.get(i);if(!e){s+='-'.repeat(BZ);continue}s+=C12((e.x+H)/(2*H)*4095)+C12((e.z+H)/(2*H)*4095)+C12((e.y+20)/100*4095)+C6(Math.round((uhel(e.yaw)+PI)/(2*PI)*63))+(e.dance>0?'_':C6(clamp(Math.round((e.pitch+1.3)/2.6*62),0,62)))+C6(e.dead?e.lez?1:0:e.hp<=0?0:Math.max(1,Math.round(e.hp/100*63)))+C6(Math.round(e.stit/100*63))+C6(e.lvl)+C6(WK.indexOf(e.cur)|(e.dead?16:0)|(e.strilel>0?32:0))+C6(Math.min(62,e.kills))}return s}
function truhlyText(){let s='';const o=new Set([...truhly,...bedny].filter(c=>c.ot).map(c=>c.i));for(let i=0;i<PRVNI_BEDNA+POCET_BEDEN;i+=6){let b=0;for(let j=0;j<6;j++)if(o.has(i+j))b|=1<<j;s+=C6(b)}return s}
function odSpravce(c){const o=c.o;if(o){const sd=cis(o[4],1,2e9,1)|0;
  if(sd!==G.seed){const sam=cis(o[8],0,1e5)/10;for(const e of ents)if(!e.me&&!e.rem)drop(e);ents=ents.filter(e=>e.me||e.rem);c.bb=null;c.TT=null;hralBota=0;
   noveKolo({hraci:MAX_HRACU,diff:cis(o[2],0,2)|0,mapa:cis(o[3],0,MAPY.length-1)|0,seed:sd,tym:cis(o[5],0,PARTA_MAX)|0});G.t=sam;K0=kruh();zlataF=0;me.kills=0;me.vyhra=0;$('konec').classList.remove('on');divam=null;
   if(sam<SVEZI+15&&!o[6]){mojeMisto();vstupDoHry(1);uvitani()}else{mojeR=-1;me.dead=1;me.deadT=9;me.ceka=1}}
  const t=cis(o[8],0,1e5)/10;if(Math.abs(t-G.t)>1.5)G.t=t;else G.t+=(t-G.t)*.15}
 if(c.T&&c.T!==c.TT){c.TT=c.T;for(const t of[...truhly,...bedny])if(!t.ot&&D6(c.T[t.i/6|0]||'0')&1<<t.i%6){t.ot=1;truhlyT=0}}
 if(G.tym>1&&c.D!==null&&c.D!==tymyText())G.T=c.D.split(';').map(t=>t.split('.').filter(i=>/^([a-z0-9]{6}|b\d\d?)$/.test(i)).slice(0,G.tym)).filter(t=>t.length);
 botiOd(c);if(o){if(!!o[6]!==!!G.stav){G.stav=o[6]?1:0;if(G.stav)vyhlas(zive())}G.konecT=cis(o[7],0,60)}}
function botiOd(c){if(!c.b||c.b===c.bb)return;c.bb=c.b;const n=Math.min(MAX_HRACU,Math.floor(c.b.length/BZ)),ma=new Map(ents.filter(e=>e.bot).map(e=>[e.i,e]));
 for(let i=0;i<n;i++){const s=c.b.substr(i*BZ,BZ);let e=ma.get(i);if(s[0]==='-'&&s[12]==='-'){if(e){drop(e);ents.splice(ents.indexOf(e),1)}continue}if(i===mojeR)continue;const l=clamp(D6(s[10]),1,MAX_LVL),st=D6(s[11]),mr=st&16;if(!e){e=novyBot(i);e.novy=1;if(mr){e.dead=1;e.deadT=9}}e.pup=1;if(e.lvl!==l||!e.ch){e.lvl=l;obleceni(e,skinBota(i,l))}e.cur=WK[Math.min(WK.length-1,st&15)];e.palba=st&32;e.kills=D6(s[12]);e.hp=mr?0:D6(s[8])/63*100;e.lez=mr&&D6(s[8])?1:0;e.stit=D6(s[9])/63*100;if(mr&&!e.dead){e.dead=1;e.deadT=0;e.pad=i%2?1:-1}else if(!mr&&e.dead&&e.deadT>1){e.dead=0;e.novy=1;e.inv=0}
  const x=D12(s,0)/4095*2*H-H,z=D12(s,2)/4095*2*H-H;let y=D12(s,4)/4095*100-20;const f=floorAt(x,z,y+.1);if(Math.abs(f-y)<.35)y=f;const tan=s[7]==='_';e.dance=tan?1:0;e.danceId=DANCES[i%DANCES.length].id;meta(e,x,y,z,D6(s[6])/63*2*PI-PI,tan?0:D6(s[7])/62*2.6-1.3)}
 if(me.ceka&&!G.stav&&n)zaBota()}
// po konci hry (nebo když nežije žádný člověk) správce rozdá novou
function dalsiOnline(){const M=dnesniMapa();for(const e of ents)if(e.bot)drop(e);ents=ents.filter(e=>!e.bot);noveKolo({mapa:M,seed:1+(Math.random()*2e9|0)});hralBota=0;me.kills=0;divam=null;mojeMisto();doplnBoty();vstupDoHry(1);uvitani()}

/* ---------- ODESÍLÁNÍ ---------- */
const udalost=(...u)=>{udal.push({t:performance.now(),u:[++udSeq,...u]})};
function hlasUtok(e,k,d){if(e.bot&&!W[k].proj)return;udalost(0,e.id,WK.indexOf(k),[d.x,d.y,d.z].map(v=>Math.round(v*100)))}
function hlasZasah(by,q,d,k){const ki=WK.indexOf(k),m=udal[udal.length-1];if(m&&m.u[1]===1&&m.u[2]===by.id&&m.u[3]===q.id&&m.u[5]===ki&&!m.sent){m.u[4]+=d;return}udalost(1,by.id,q.id,d,ki)}
function hlasSmrt(q,k,i){const w=WK.indexOf(i.k);udalost(2,q.id,k?k.id:'',i.lvl,i.coins,lootText(i.L),w<0?WK.length:w,i.c)}
function posli(dt){if(!G.online||!me)return;if(!room){srovnej();return}odesT-=dt;if(odesT>0)return;odesT=.1;srovnej();const ted=performance.now();udal=udal.filter(u=>ted-u.t<1600);while(udal.length>80){const i=udal.findIndex(u=>u.u[1]===0);udal.splice(i<0?0:i,1)}
 const a=[me.x*100,me.y*100,me.z*100,uhel(me.yaw)*1000,me.pitch*1000,me.hp,WK.indexOf(me.cur),(me.dead?1:0)|(me.dance>0?2:0)|(me.gr?0:4)|(me.inv>0?8:0)|(me.uziva==='jablko'?16:me.uziva?32:0)|(me.dr?64:0)|(me.lez?128:0)|(zvedam?256:0)|(me.nabT>0?512:0)|(me.leti>0?1024:0)|(me.obr>0?2048:0)|(me.spl?4096:0)|(me.sk2?8192:0),DANCES.findIndex(d=>d.id===me.danceId),me.stit,AK.indexOf(me.bat.a)+1].map(v=>Math.round(v));
 const p={v:PROT,sk,t:vstup,i:MOJE_ID,n:S.name||jz`Hráč`,l:me.lvl,k:Math.max(0,SKINS.indexOf(me.ch.sk)),z:me.kills,H:spravuji,o:spravuji?[G.hraci,0,G.diff,G.mapa,G.seed,G.tym,G.stav,Math.ceil(G.konecT||0),Math.round(G.t*10)]:null,b:spravuji?botiText():null,T:spravuji?truhlyText():null,r:mojeR,a,e:udal.map(u=>u.u),w:0,D:spravuji&&G.tym>1?tymyText():null,m:0,p:PA.v,g:paG().join(),y:S.set.tym|0,x:PA.odm,f:PA.ved?1:0,N:me.nese||'',c:++tep%1e6};
 let del=JSON.stringify(p).length;while(del>3850&&p.e.length){const j=p.e.findIndex(u=>u[1]===0);p.e.splice(j<0?0:j,1);del=JSON.stringify(p).length}posledniDelka=del;for(const u of udal)u.sent=1;
vysli(p)}
// posílá se jen to, co se od minula změnilo; null údaj smaže
function vysli(p){const zm={};for(const k in p){const j=JSON.stringify(p[k]);if(minuly[k]!==j){minuly[k]=j;zm[k]=p[k]}}try{const r=room.presence(zm);r?.catch?.(()=>{minuly={}})}catch(e){minuly={}}}
let posledniDelka=0;
function onlineStart(){sk='';uvolnene=[];vstup=Date.now();startOn=performance.now();spravuji=0;spravce=null;udal=[];minuly={};odesT=0;mojeR=-1;hralBota=0;for(const c of lide.values()){c.bb=null;c.TT=null}}
function onlineKonec(){sk='';if(!room)return;minuly={};spravuji=0;spravce=null;udal=[];menKl='';menT=0;PA.ved='';posliMenu(1,1)}
document.addEventListener('visibilitychange',()=>{if(!room)return;if(!G.online||mode!=='play'){menKl='';menT=0;posliMenu(1,mode==='play'?2:1);return}if(document.hidden){const bylo=spravuji;spravuji=0;spravce=null;if(bylo)for(const e of ents)if(e.bot)e.pup=1;minuly={};try{room.presence({w:1,H:0})?.catch?.(()=>{})}catch(e){}}else{startOn=performance.now();odesT=0}});
const lidiVeHre=()=>[...lide.values()].filter(vMe);
