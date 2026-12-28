'use strict';
/* Plavání: v hluboké vodě se postava sama drží na hladině, pod vodu se nikdo nedostane.
   Kdo plave dopředu, plave kraul a zbraň má schovanou. Kdo míří nebo střílí, šlape vodu a zbraň drží nad hladinou.
   Skokem se vyskočí z vody jako delfín. Kde je hluboko, vyjde z mapy, takže se online nic navíc neposílá. */
const PONOR=1.25,PL_SLAPE=1,PL_KRAUL=2,PL_DELFIN=3,PENA=[.93,.98,1];
let tipVoda=0;
// jak rychle se jde mělkou vodou
const brod=e=>e.gr&&!e.plave?1-.38*hladce(.12,.8,vodaV(e.x,e.z)-e.y):1;
const maZbranVenku=e=>time-(e.posl??-9)<1.2||e.strilel>0||e.me&&mirim;
const muzeKraul=e=>!e.nese&&!e.uziva&&!maZbranVenku(e);

/* ---------- VODA NESE ---------- */
// volá se místo tíhy; g je dno pod postavou. Vrátí true, když postava plave.
function vodaNese(e,dt,g){const f=vodaV(e.x,e.z)-PONOR;if(!(g<f-(e.plave?.01:.08))){e.plave=0;return false}
 if(e.vy-(e.leti>0?GRAV*dt:0)>2.5){e.plave=0;return false}
 if(!e.plave){if(e.y+(e.vy-GRAV*dt)*dt>f)return false;const v=-e.vy;e.plave=1;e.skVT=time+.28;if(e.delf)e.skluz=.5;e.delf=0;e.vy=Math.max(e.vy*.35,-2.6);if(e.me){if(v>5)vibruj(.4,90);if(!tipVoda){tipVoda=1;toast(jz`Plaveš! Skokem vyskočíš z vody jako delfín.`)}}}
 const d=Math.min(dt,.05);e.vy+=((f-e.y)*42-e.vy*8)*d;const y=e.y+e.vy*d,m=Math.max(g,f-.3);if(y<m){e.y=m;e.vy=Math.max(0,e.vy)}else e.y=y;e.gr=1;return true}
// delfíní skok: nahoru a pořádně dopředu
function skokZVody(e){if(e.nese||!e.plave||(e.skVT||0)>time)return;const l=Math.hypot(e.vx,e.vz);e.vy=6.7;e.gr=0;e.plave=0;e.delf=1;e.dance=0;if(l>1){const k=Math.max(1,8.6/l);e.vx*=k;e.vz*=k}if(e.me)vibruj(.3,60)}

/* ---------- KAPKY A KRUHY NA HLADINĚ ---------- */
const NKO=48,kola=Array.from({length:NKO},()=>({l:0,m:1,x:0,y:0,z:0,s:1}));let koI=0,kolaM=null;
function udelejKola(){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');for(const[r,w,a]of[[56,7,.95],[41,4,.4],[27,3,.2]]){g.strokeStyle=`rgba(255,255,255,${a})`;g.lineWidth=w;g.filter='blur(2px)';g.beginPath();g.arc(64,64,r,0,7);g.stroke()}
 const p=new T.PlaneGeometry(1,1);p.rotateX(-PI/2);kolaM=new T.InstancedMesh(p,new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending}),NKO);kolaM.instanceMatrix.setUsage(T.DynamicDrawUsage);const N=new T.Matrix4().makeScale(0,0,0),b=new T.Color(0);for(let i=0;i<NKO;i++){kolaM.setMatrixAt(i,N);kolaM.setColorAt(i,b)}kolaM.instanceColor.setUsage(T.DynamicDrawUsage);kolaM.frustumCulled=false;kolaM.renderOrder=2;scene.add(kolaM)}
udelejKola();
function kolo(x,y,z,s,l=1.2){const k=kola[koI++%NKO];k.l=k.m=l;k.x=x;k.y=y+.03;k.z=z;k.s=s}
let kolaB=0;const _km=new T.Matrix4(),_kc=new T.Color();
function kresliKola(dt){let n=0;for(let i=0;i<NKO;i++){const k=kola[i];if(k.l<=0)continue;k.l-=dt;n++;const f=clamp(1-k.l/k.m,0,1),s=k.s*(.25+1.75*Math.sqrt(f)),a=k.l<=0?0:(1-f)*Math.min(1,f*8)*.3;_km.makeScale(a?s:0,1,a?s:0).setPosition(k.x,k.y,k.z);kolaM.setMatrixAt(i,_km);kolaM.setColorAt(i,_kc.setRGB(a,a,a))}
 if(n||kolaB){kolaM.instanceMatrix.needsUpdate=true;kolaM.instanceColor.needsUpdate=true}kolaB=n}
// voda vystříkne: s = síla od 0 do 1
function cakanec(x,y,z,s,vx=0,vz=0){if(daleko(x,z)>90)return;const n=6+s*34|0;for(let i=0;i<n;i++){const u=rnd(6.28),r=rnd(.05,.35+.3*s);castice(x+Math.sin(u)*r,y+.04,z+Math.cos(u)*r,Math.sin(u)*rnd(.4,2.4)*(.5+s)+vx*.25,rnd(1.2,3.2+2.8*s)*(.45+.55*s),Math.cos(u)*rnd(.4,2.4)*(.5+s)+vz*.25,rnd(.35,.8),rnd(.06,.13)*(1+s*.7),.06,11,.6,PENA,.85,0)}
 if(s>.3)for(let i=0;i<5+s*9;i++)castice(x+rnd(-.4,.4),y+.08,z+rnd(-.4,.4),rnd(-1,1),rnd(.5,1.8)*s,rnd(-1,1),rnd(.4,.8),.3*s+.15,.9,2,2,PENA,.35,0);kolo(x,y,z,1+1.6*s,1+.5*s)}
SFX.cak=g=>{noise(.16,5200,g*.5);noise(.55,1500,g*.6,.04);tone(210,70,.18,'sine',g*.2)};SFX.tempo=g=>{noise(.2,1700,g*.5);noise(.14,3600,g*.18,.05)};
// kulka, která cestou protne hladinu, udělá malý gejzír
function strelaDoVody(o,v,k){const y=vodaV(k.x,k.z);if(!(k.y<y-.05)||v.y>=0||o.y<y)return false;const t=(y-o.y)/v.y,x=o.x+v.x*t,z=o.z+v.z*t;if(!(hAt(x,z)<y-.02))return false;if(daleko(x,z)<90){for(let i=0;i<5;i++)castice(x,y+.03,z,rnd(-.4,.4),rnd(1.6,4.2),rnd(-.4,.4),rnd(.25,.5),.09,.1,10,.6,PENA,.8,0);kolo(x,y,z,.7,.8)}return true}

/* ---------- STAV VE VODĚ pro všechny, i pro hráče odjinud ---------- */
function krokVody(dt){for(const e of ents){if(e.ceka)continue;const v=vodaV(e.x,e.z),y0=e.vyP??e.y;e.vyP=e.y;e.vyO=lerp(e.vyO||0,dt>0?clamp((e.y-y0)/dt,-14,14):0,Math.min(1,dt*14));
  if(e.skluz>0)e.skluz-=dt;if(v<-1e8){e.plave=e.nadV=e.delf=0;continue}
  if(e.dead){e.plave=e.delf=e.nadV=0;if(!e.lez&&!e.nesen&&e.y<v-.14&&hAt(e.x,e.z)<v-.5)e.y=Math.min(v-.14,e.y+dt*2.6);continue}
  const f=v-PONOR,g=floorAt(e.x,e.z,e.y),hl=g<f-.03,byl=e.vPl;if(!mojeRizeni(e))e.plave=hl&&e.y<f+(byl?.4:.2)?1:0;
  e.nadV=hl&&!e.plave?1:0;if(e.nadV&&byl&&e.vyO>1)e.delf=1;else if(!e.nadV)e.delf=0;e.vPl=e.plave;const d=daleko(e.x,e.z);if(d>75)continue;const h=e.me?.7:hlasit(e.x,e.z)*.6,sp=Math.hypot(e.vx,e.vz);
  if(!!byl!==!!e.plave&&(e.plave||e.nadV)){const s=clamp(Math.abs(e.vyO)/9,.08,1);if(s>.2){cakanec(e.x,v,e.z,s,e.vx,e.vz);zvuk('cak',h*(.35+s))}else kolo(e.x,v,e.z,1.2)}
  if(!e.plave)continue;e.koT=(e.koT||0)-dt*(.7+sp*.32);if(e.koT<=0){e.koT=.75;kolo(e.x-Math.sin(e.yaw)*.1,v,e.z-Math.cos(e.yaw)*.1,.9+sp*.09,1.3)}
  // záběry: pěna u rukou a u nohou
  if(sp>1.1){const a=Math.atan2(e.vx,e.vz),sx=Math.sin(a),sz=Math.cos(a),kr=muzeKraul(e);if((e.peT=(e.peT||0)-dt)<=0){e.peT=.07;if(d<45)castice(e.x-sx*(kr?.95:.2)+rnd(-.16,.16),v+.03,e.z-sz*(kr?.95:.2)+rnd(-.16,.16),-sx*.4+rnd(-.3,.3),rnd(.5,kr?1.9:.9),-sz*.4+rnd(-.3,.3),rnd(.3,.6),rnd(.08,.16),.3,6,1,PENA,.6,0)}
   e.zab=(e.zab||0)+dt*(.42+sp*.085)*2;if(e.zab>1){e.zab%=1;e.zaS=-(e.zaS||1);zvuk('tempo',h*(kr?.55:.3));if(kr&&d<45){const x=e.x+sx*.75+sz*.3*e.zaS,z=e.z+sz*.75-sx*.3*e.zaS;for(let i=0;i<4;i++)castice(x,v+.03,z,rnd(-.6,.6)+sx,rnd(.6,1.8),rnd(-.6,.6)+sz,rnd(.25,.5),rnd(.06,.12),.1,9,.8,PENA,.8,0)}}}}}

/* ---------- ANIMACE ---------- */
function jakPlave(e){if(e.dead||e.nesen||e.dance>0)return 0;const sp=Math.hypot(e.vx,e.vz),zad=sp>1&&Math.abs(uhel(Math.atan2(e.vx,e.vz)-e.yaw))>1.95;
 if(e.plave)return sp>(e.plM===PL_KRAUL?.7:1.3)&&!zad&&muzeKraul(e)?PL_KRAUL:PL_SLAPE;
 return e.nadV&&!e.gr&&!(e.leti>0)&&!zad&&muzeKraul(e)&&sp>2&&(e.delf||e.vyO<-3.5)?PL_DELFIN:0}
const _qp=new T.Quaternion(),_qr=new T.Quaternion();
// tělo naležato: h = kam plave vůči pohledu, n = sklon (1.57 je úplně vodorovně), v = převalení z boku na bok
const lehni=(r,h,n,v)=>r.hip.quaternion.setFromAxisAngle(_Y,h).multiply(_qp.setFromAxisAngle(_X,n)).multiply(_qr.setFromAxisAngle(_Y,v));
const ease=q=>q*.55+hladce(0,1,q)*.45;
// jeden záběr kraulem: ruka táhne pod tělem dozadu a pak se s ohnutým loktem vrátí vzduchem dopředu
function zaber(a,l,u,zn){u-=Math.floor(u);if(u<.56){const q=u/.56,s=Math.sin(q*PI);a.rotation.set(lerp(-3,.12,ease(q)),0,zn*(.1+.12*s));l.rotation.x=-.95*s}else{const q=(u-.56)/.44,s=Math.sin(q*PI);a.rotation.set(lerp(.12,3.283,ease(q)),0,zn*(.1+.62*s));l.rotation.x=-1.45*Math.sin(Math.min(1,q*1.15)*PI)}}
function posePlav(e,m,t,dt){const r=e.ch,sp=Math.hypot(e.vx,e.vz),q=sp>.6?clamp(uhel(Math.atan2(e.vx,e.vz)-e.yaw),-1.7,1.7):0;rest(r);r.hold(null);e.hy=lerp(e.hy||0,q,Math.min(1,dt*8));e.plf=(e.plf||0)+dt*(.42+sp*.085)*(m===PL_DELFIN?.5:1);const u=e.plf,f=u*2*PI;
 if(m===PL_KRAUL){const v=Math.sin(f+.5);lehni(r,e.hy,1.36,v*.34);r.hip.position.set(0,1.16+.025*Math.sin(2*f),-.15);r.tor.rotation.set(-.14,v*.26,0);r.head.rotation.set(-.72,-v*.42+.5*hladce(.7,1,v),0);
  zaber(r.armR,r.elbR,u,-1);zaber(r.armL,r.elbL,u+.5,1);const k=Math.sin(f*3);r.legL.rotation.set(.02+k*.27,0,.03);r.legR.rotation.set(.02-k*.27,0,-.03);r.knL.rotation.x=.1+Math.max(0,Math.sin(f*3-1.1))*.3;r.knR.rotation.x=.1+Math.max(0,-Math.sin(f*3-1.1))*.3}
 else{const n=clamp(e.vyO*.12,-.7,.72),k=Math.sin(f*2)*.08;lehni(r,e.hy,1.38-n,0);r.hip.position.set(0,1.1,-.1);r.tor.rotation.x=-.12-n*.2;r.head.rotation.x=-.2-Math.max(0,n)*.5;for(const[a,l,z]of[[r.armL,r.elbL,-.13],[r.armR,r.elbR,.13]]){a.rotation.set(-3.02,0,z);l.rotation.x=-.08}r.legL.rotation.set(.1+k,0,-.02);r.legR.rotation.set(.1+k,0,.02);r.knL.rotation.x=r.knR.rotation.x=.16-k}}
// šlapání vody: nohy krouží proti sobě, tělo se lehce houpe a nakloní, kam plave
function slapNohy(r,e,dt,sp,vzad){const f=e.plf=(e.plf||0)+dt*(.75+sp*.09),a=f*2*PI,s=Math.sin(a),c=Math.cos(a),n=clamp(sp/4,0,1)*(vzad?-.16:.3);r.hip.position.y+=.05*Math.sin(a*.5)-.02;r.hip.rotation.x=n;r.legL.rotation.set(-.62+.36*s-n*.4,0,.2+.13*c);r.knL.rotation.x=1+.45*c;r.legR.rotation.set(-.62-.36*s-n*.4,0,-.2+.13*c);r.knR.rotation.x=1-.45*c}
function slapRuce(r,e){const a=(e.plf||0)*2*PI*.5,s=Math.sin(a),c=Math.cos(a);r.armL.rotation.set(-.75+.16*c,0,.85+.34*s);r.armR.rotation.set(-.75+.16*c,0,-.85-.34*s);r.elbL.rotation.set(-.75+.2*s,0,0);r.elbR.rotation.set(-.75+.2*s,0,0)}
// přechody mezi postojem, plaváním a skokem jsou plynulé: každá kost dojede do nové polohy
function pose(e,t,dt){const r=e.ch,m=jakPlave(e),bylo=e.plM||0;stavTela(e,dt);
 // jiná zbraň, tanec, léčení nebo vylézání: kosti dojedou z dosavadní polohy do nové, nic neškubne
 const z0=e.dance>0?1:0,z1=e.nese?1:0,z2=leze(e);if(e.k0!==undefined&&!e.dead&&!e.nesen&&(e.k0!==e.cur||e.k1!==z0||e.k2!==e.uziva||e.k3!==z1||e.k4!==z2)&&e.sw<=0){const Q=e.hlQ??=KOSTI.map(()=>new T.Quaternion());KOSTI.forEach((k,i)=>Q[i].copy(r[k].quaternion));(e.hlV??=new T.Vector3()).copy(r.hip.position);e.hlP=1;e.hlT=Math.max(e.hlT||0,.24)}e.k0=e.cur;e.k1=z0;e.k2=e.uziva;e.k3=z1;e.k4=z2;e.slape=m===PL_SLAPE?1:0;if(m>1){kridla(r,false,t,0);posePlav(e,m,t,dt)}else{poseZem(e,t,dt);if(m&&!e.nese&&!e.uziva&&MEL[e.cur]&&!(e.sw>0))slapRuce(r,e);if(!m&&!e.dead&&!e.nesen&&!(e.dance>0))dolad(e,r,t)}
 if(m!==bylo){e.plM=m;e.hlT=.45}else if(e.hlT>0)e.hlT-=dt;if(!m&&!(e.hlT>0)){e.hlP=0;return}
 const H0=e.hlQ??=KOSTI.map(()=>new T.Quaternion()),P=e.hlV??=new T.Vector3();if(!e.hlP||e.dead){KOSTI.forEach((k,i)=>H0[i].copy(r[k].quaternion));P.copy(r.hip.position);e.hlP=1;return}
 const k=1-Math.exp(-dt*(m||e.hlT>.25?17:30));for(let i=0;i<KOSTI.length;i++){const o=r[KOSTI[i]];H0[i].slerp(o.quaternion,k);o.quaternion.copy(H0[i])}P.lerp(r.hip.position,k);r.hip.position.copy(P)}
