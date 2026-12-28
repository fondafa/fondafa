'use strict';
/* Jedno kolo: čtvercová zóna, která se každé 2 minuty zmenší, bouře za ní, zlatá truhla, hledaný a konec hry. */
let kruhy=[],zlataF=0,bourT=0,vBouri=0,koloStart=0,statT=0,statD=0,statB=0,poradi=0,koloC=0;
// zóny jsou čtverce a vyjdou ze stejného čísla všem stejně: každá další leží celá uvnitř předchozí
function spocitejKruhy(){const r=nahoda(G.seed*7+3);kruhy=[{x:0,z:0,r:H*1.2}];for(const R of KRUH_R){const p=kruhy[kruhy.length-1],m=kruhy.length===1?H-R*.7:(p.r-R)*.92,o=H-Math.min(R*.6,60)-8;kruhy.push({x:clamp(p.x+(r()*2-1)*m,-o,o),z:clamp(p.z+(r()*2-1)*m,-o,o),r:R})}
 // poslední tři ať nekončí ve vodě nebo uvnitř domu: stáhnou se k nejbližšímu volnému místu
 const od=KRUH_R.length-3,k=kruhy[od],s=spots.reduce((b,q)=>{const d=Math.hypot(q[0]-k.x,q[1]-k.z);return d<b[0]?[d,q]:b},[1e9,spots[0]])[1];for(let i=od+1;i<kruhy.length;i++){const q=kruhy[i],p=kruhy[i-1],m=q.r*.4,v=p.r-q.r;q.x=clamp(clamp(q.x,s[0]-m,s[0]+m),p.x-v,p.x+v);q.z=clamp(clamp(q.z,s[1]-m,s[1]+m),p.z-v,p.z+v)}}
function kruh(t=G.t){const n=Math.min(KRUH_R.length,t/KRUH_PO|0),u=t-n*KRUH_PO,a=kruhy[n],p=kruhy[Math.max(0,n-1)],s=n>0&&u<KRUH_TRVA,k=s?u/KRUH_TRVA:1,d=n<KRUH_R.length?kruhy[n+1]:a;
 return{x:lerp(p.x,a.x,k),z:lerp(p.z,a.z,k),r:lerp(p.r,a.r,k),zuzuje:s,n,cil:s?a:d,zbyva:s?KRUH_TRVA-u:n<KRUH_R.length?KRUH_PO-u:0}}
let K0=null; // zóna právě teď
const odKraje=(x,z,k=K0)=>Math.max(Math.abs(x-k.x),Math.abs(z-k.z))-k.r; // metry od hrany zóny, venku kladné
const mimo=(x,z,k=K0)=>odKraje(x,z,k)>0;
const zive=()=>ents.filter(e=>!e.dead);
const jeClovek=e=>e.me||e.rem;

function zlatouTruhlu(n){const i=POCET_TRUHEL+n-1;if(truhly.some(c=>c.i===i))return;const k=kruhy[Math.min(n+1,kruhy.length-1)],r=nahoda(G.seed*53+n*17),L=spots.filter(s=>Math.hypot(s[0]-k.x,s[1]-k.z)<Math.max(9,k.r*.75)&&sucho(hAt(s[0],s[1]),s[0],s[1])&&naMiste(s[0],s[1],hAt(s[0],s[1])));const s=L.length?L[r()*L.length|0]:spots[r()*spots.length|0];
 truhly.push({i,x:s[0],z:s[1],y:floorAt(s[0],s[1],hAt(s[0],s[1])+.2),ry:r()*6.28,ot:0,zem:1,t0:n*KRUH_PO})}
function noveKolo(o){Object.assign(G,{stav:0,t:0,konecT:0,hledany:null,...o});postavMapu(G.mapa);uklidVeci();spocitejKruhy();rozdejTruhly(G.seed);K0=kruh();zlataF=0;vBouri=0;statT=statD=statB=0;poradi=0;killsM=0;silyZnovu();koloC++;projs.forEach(p=>scene.remove(p.o));projs=[];mapkaK='';znackyPryc();G.T=[];znamTym=new Set();tymPresun=0;tymT=0}
function hledany(){let b=null;for(const e of ents)if(!e.dead&&e.kills>=3&&(!b||e.kills>b.kills||e.kills===b.kills&&e===G.hledany))b=e;if(b!==G.hledany){G.hledany=b;if(b?.me){toast(jz`Hledají tě! Všichni tě vidí na mapce.`,'lvl2');SFX.gong()}else if(b)toast(jz`Hledá se: `+b.name+jz`. Odměna `+ODMENA_HLEDANY+jz` peněz.`)}}
let hledT=0;
function krokKola(dt){if(G.stav===0){G.t+=dt;const b=K0;K0=kruh();const n=K0.n;
  if(n>zlataF){for(let i=zlataF+1;i<=n;i++)if(i<KRUH_R.length)zlatouTruhlu(i);if(n>0&&G.t-n*KRUH_PO<6){SFX.gong();toast(MAPY[G.mapa].b+jz` se stahuje!`,'lvl2');if(n<KRUH_R.length)toast(jz`Na mapě se objevila zlatá truhla.`)}zlataF=n}
  if(b&&!b.zuzuje&&K0.zbyva<30&&b.zbyva>=30&&n<KRUH_R.length)toast(jz`Za 30 sekund se zóna zmenší.`)}
 if((hledT-=dt)<=0){hledT=.5;hledany()}
 if((bourT-=dt)<=0){bourT+=1;if(bourT<0)bourT=1;for(const e of[...ents]){if(e.dead||!mojeRizeni(e)||e.inv>1.5||G.stav)continue;if(mimo(e.x,e.z))damage(e,KRUH_DMG[Math.max(0,K0.n-1)]*(maArte(e,'maska')?.5:1),null,'boure')}}
 if(!G.online||spravuji)hlidejKonec(dt)}
function hlidejKonec(dt){const Z=zive();if(G.stav===0){const lidi=ents.filter(e=>jeClovek(e)&&(!e.dead||e.lez));
  if(G.t>3&&ents.length>1&&(Z.length<=1||G.tym&&Z.every(e=>e.tm&&e.tm===Z[0].tm))){G.stav=1;G.konecT=14;vyhlas(Z)}
  else if(G.online&&G.t>6&&!lidi.length&&(!me||!me.ceka)){G.konecT=(G.konecT||20)-dt;if(G.konecT<=0){G.stav=1;G.konecT=6;vyhlas(Z)}}else G.konecT=0}
 else if(G.online){G.konecT-=dt;if(G.konecT<=0)dalsiOnline()}}
let vitez='';
function vyhlas(Z){tymy();const nas=me&&Z.length>0&&Z.every(e=>e===me||spolu(me,e))&&(!me.dead||jeDvoj());vitez=Z.length===1?(Z[0].me?jz`Ty`:Z[0].name):G.tym===1&&Z.some(jeClovek)?jz`Tým lidí`:jeDvoj()&&Z.length>1&&Z.every(e=>e.tm===Z[0].tm)?vyjmenuj(Z.map(e=>e.name)):'';if(nas)vyhral();else if(vitez&&me)toast(jz`Vítěz: `+vitez,'lvl2')}
function vyhral(){if(me.vyhra)return;me.vyhra=1;me.lez=0;poradi=1;vyhryM().n++;S.vyher=(S.vyher||0)+1;zapisVyhry();S.nej=Math.max(S.nej||0,me.kills);if(!me.dead){me.dance=999;me.danceId=S.dance;me.yaw=yaw+PI}mirim=0;SFX.vyhra();if(me.dead)toast(jz`Parťák to dokázal, vyhráli jste!`,'lvl2');dejXP(VYHRA_XP,VYHRA_PENEZ);for(let i=0;i<60;i++)castice(me.x+rnd(-3,3),me.y+rnd(2.5,5),me.z+rnd(-3,3),rnd(-1,1),rnd(0,2),rnd(-1,1),rnd(2,4),.13,0,1.6,1.4,pick([[1,.8,.25],[.35,.85,.78],[.9,.35,.25],[1,1,.95]]),1,0);const kdo=me;setTimeout(()=>{if(me===kdo&&mode==='play')konecKarta()},3600)}
// umístění přinese XP a peníze i bez zabití
function umisten(){const n=G.hraci,p=poradi=zive().length+1,x=Math.round((n-p)/n*30)*100,c=Math.round((n-p)/n*40);S.nej=Math.max(S.nej||0,me.kills);if(x||c)dejXP(x,c,1);return[x,c]}
const cas=t=>{t=Math.max(0,Math.ceil(t));return(t/60|0)+':'+String(t%60).padStart(2,'0')};

/* ---------- BOUŘE NA OBRAZOVCE ---------- */
let bourK=0,bleT=3,bleS=0;const _mlh=new T.Color(),_mlb=new T.Color();
// kratší dohled schová mlha, ať domy nevyskakují z ničeho
const mlhaDo=L=>dohled<1?Math.min(L[2],Math.min(420,L[2]+40)*dohled+25):L[2];
function kresliBouri(dt){const k=K0,L=MP.svetlo.mlha,o=mode==='play'&&k;boure.visible=!!o&&k.r>.5&&k.r<H*1.199;if(!o){bourK=0;scene.fog.color.set(L[0]);scene.fog.near=L[1]*dohled;scene.fog.far=mlhaDo(L);nebeM.uniforms.bo.value.w=0;$('boure').style.opacity=0;return}
 bourM.uniforms.t.value=time;bourM.uniforms.r.value=k.r;bourM.uniforms.al.value=clamp((H*1.2-k.r)/12,0,1);bourM.uniforms.ml.value.set(L[0]);bourM.uniforms.a.value.set(MP.bourka.a);bourM.uniforms.b.value.set(MP.bourka.b);boure.position.set(k.x,51,k.z);boure.scale.set(k.r,1,k.r);
 const ven=mimo(cam.position.x,cam.position.z);bourK=lerp(bourK,ven?1:0,Math.min(1,dt*2.6));scene.fog.color.copy(_mlh.set(L[0])).lerp(_mlb.set(MP.bourka.mlha),bourK);scene.fog.near=lerp(L[1]*dohled,4,bourK);scene.fog.far=lerp(mlhaDo(L),62,bourK);{const m=_mlb.set(MP.bourka.mlha);nebeM.uniforms.bo.value.set(m.r,m.g,m.b,bourK*.93)}$('boure').style.opacity=bourK*(.86+.14*Math.sin(time*3.2));
 // blesky a hřmění, když je stěna blízko nebo jsi v bouři
 const kr=Math.abs(odKraje(cam.position.x,cam.position.z)),bli=ven?1:clamp(1-kr/130,0,1),B=bourM.uniforms.bl.value;if((bleT-=dt)<=0){bleT=rnd(3.5,8);if(bli>0){bleS=1;B.x=rnd(1,90)|0;SFX.hrom(.12+.4*bli)}}bleS=Math.max(0,bleS-dt*1.7);B.y=bleS>.72||bleS<.5?bleS:.3;
 const hu=Math.max(bourK,(1-kr/26)*.55);if(hu>.05&&(vBouri-=dt)<=0){vBouri=.4;SFX.boure(.26*hu)}if(bourK>.3)for(let i=0;i<(S.set.gfx?4:2);i++)castice(cam.position.x+rnd(-9,9),cam.position.y+rnd(-1.5,3),cam.position.z+rnd(-9,9),rnd(5,10),rnd(-.4,.6),rnd(2,5),rnd(.5,1),rnd(.03,.07),0,0,0,i&1?MP.bourka.jis:[.9,.85,.7],.75,i&1)}

