'use strict';
/* Pohyb postav: rozběh a dobíhání, skok, klouzání a vylézání na překážky.
   K tomu náklon těla, otáčení na místě, dopad a chodidla na schodech. Nejvyšší rychlost zůstává stejná jako dřív. */
const KLUZ_CAS=.85,KLUZ_PAUZA=.8,LEZ_VYS=1.05,LEZ_MIN=.46,SALTO=.46;

/* ---------- ROZBĚH, DOBÍHÁNÍ A SKOK ---------- */
// rychlost se blíží k cílové, ale zrychlení má strop: rozběh je plynulý, zastavení má krátký doběh a ve skoku se nedá prudce zatočit
function zrychli(e,dt,tx,tz,l){const dx=tx-e.vx,dz=tz-e.vz,d=Math.hypot(dx,dz);if(d<1e-4)return;let k=13,m=l>.15?46:42;if(e.leti>0){k=11;m=1e9}else if(e.delf&&!e.gr){k=3;m=1e9}else if(e.plave){k=6;m=1e9}else if(!e.gr){k=l>.15?5.5:1.4;m=l>.15?28:8}
 const v=Math.min(d*(1-Math.exp(-k*dt)),m*dt);e.vx+=dx/d*v;e.vz+=dz/d*v}
function odraz(e){e.vy=maArte(e,'podkovy')?8.9:7.6;e.gr=0;e.dance=0;e.skoc=1;e.zemT=-9;e.skP=-9;e.kl=0}
// skočit jde ještě chvilku po seběhnutí z hrany a stisk těsně před dopadem se počítá
function skocit(e){if(e.spl)return;if(e.gr||!e.skoc&&e.vy<=0&&time-(e.zemT??-9)<.12){if(vstan())odraz(e)}else if(!druhySkok(e))e.skP=time}
// druhý stisk ve vzduchu: ještě jeden odraz a salto, do dopadu jen jednou
SFX.skok2=g=>{noise(.16,1500,g);noise(.12,3600,g*.4,.03)};
function druhySkok(e){const v=maArte(e,'podkovy')?8.2:7.2;if(e.sk2||e.gr||e.plave||e.delf||e.leti>0||e.vy>v-.4||!vstan())return false;e.vy=v;e.sk2=1;e.skoc=1;e.skP=-9;e.kl=0;e.saT=0;obrSkok(e);return true}
function obrSkok(e){if(daleko(e.x,e.z)>45)return;for(let i=0;i<12;i++){const u=i/12*PI*2;castice(e.x+Math.sin(u)*.25,e.y+.08,e.z+Math.cos(u)*.25,Math.sin(u)*2.2,-.5,Math.cos(u)*2.2,.34,.16,.5,.4,2.4,[1,1,1],.55,0)}zvuk('skok2',e.me?.32:.18);if(e.me)vibruj(.3,70)}

/* ---------- KLOUZÁNÍ: skrčení ve sprintu ---------- */
SFX.kluz=g=>{noise(.55,1300,g*.8);noise(.3,3200,g*.25,.05)};SFX.hrana=g=>{noise(.1,900,g*.8);noise(.22,2600,g*.3,.08)};
function zkusKlouzat(e){const l=Math.hypot(e.vx,e.vz);if(!e.bezi||!e.gr||e.dr||e.plave||e.nese||e.uziva||(e.klP||0)>time||l<6||e.y<vodaV(e.x,e.z)-.12)return false;e.kl=KLUZ_CAS;e.klx=e.vx/l;e.klz=e.vz/l;e.klv=l;e.dr=1;e.dance=0;zvuk('kluz',.3);vibruj(.35,110);return true}
// x a z = kam hráč tlačí; vrátí false, když už se neklouže
function krokKluzu(e,dt,x,z,dal){if(!(e.kl>0))return false;if(!e.dr||!e.gr||e.plave||e.spl||Math.hypot(e.vx,e.vz)<1.6){e.kl=0;e.klP=time+KLUZ_PAUZA;return false}
 e.kl-=dt;const q=1-e.kl/KLUZ_CAS,v=lerp(e.klv,2.9,q*q),b=x*e.klz-z*e.klx,u=-clamp(b,-1,1)*1.5*dt,c=Math.cos(u),s=Math.sin(u),kx=e.klx*c-e.klz*s,kz=e.klx*s+e.klz*c;e.klx=kx;e.klz=kz;e.vx=kx*v;e.vz=kz*v;
 if((e.klC=(e.klC||0)-dt)<=0){e.klC=.045;prach(e.x+kx*.5,e.y+.05,e.z+kz*.5,2,1.1,.2)}
 if(e.kl<=0){e.kl=0;e.klP=time+KLUZ_PAUZA;if(dal&&vstane(e))e.dr=0}return true}

/* ---------- VYLÉZÁNÍ: kdo ve skoku narazí na hranu, vytáhne se nahoru ---------- */
const volnoU=(x,z,a,b,r=.3)=>{for(const q of bunka(x,z))if(x>q.x0-r&&x<q.x1+r&&z>q.z0-r&&z<q.z1+r&&q.y1>a&&q.y0<b)return false;return true};
function zkusVylezt(e,dx,dz){if(e.gr||e.spl||e.plave||e.nese||e.uziva||e.leti>0||e.vy>6)return false;const l=Math.hypot(dx,dz);if(l<.3)return false;dx/=l;dz/=l;const X=e.x+dx*.56,Z=e.z+dz*.56;let t=-1e9;
 for(const b of bunka(X,Z))if(X>b.x0-.02&&X<b.x1+.02&&Z>b.z0-.02&&Z<b.z1+.02&&b.y1>e.y+LEZ_MIN&&b.y1<=e.y+LEZ_VYS&&b.y1>t)t=b.y1;
 if(t<-1e8)return false;const x1=clamp(e.x+dx*.8,-H,H),z1=clamp(e.z+dz*.8,-H,H);if(!volnoU(x1,z1,t+.05,t+1.78)||!volnoU(e.x,e.z,e.y+1.75,t+1.78,.2))return false;
 const h=t-e.y;e.spl={t:0,T:.24+.17*h,x0:e.x,y0:e.y,z0:e.z,x1,y1:t,z1,dx,dz};e.vx=e.vy=e.vz=0;if(daleko(e.x,e.z)<30)zvuk('hrana',e.me?.4:.2);if(e.me)vibruj(.25,60);return true}
function krokVylezu(e,dt){const s=e.spl,ox=e.x,oz=e.z;s.t+=dt;const q=Math.min(1,s.t/s.T),k=hladce(.38,1,q);e.y=lerp(s.y0,s.y1,hladce(0,.74,q));e.x=lerp(s.x0,s.x1,k);e.z=lerp(s.z0,s.z1,k);e.vy=0;e.gr=0;if(q>=1){e.spl=null;e.gr=1;e.vx=s.dx*3.6;e.vz=s.dz*3.6}return Math.hypot(e.x-ox,e.z-oz)}

/* ---------- STAV TĚLA pro animace: počítá se z pohybu, takže funguje i u botů a hráčů odjinud ---------- */
const leze=e=>e.spl||e.splF?1:0;
function stavTela(e,dt){if(!(dt>0))return;e.splT=e.splF&&!e.spl?(e.splT||0)+dt:0;const sp=Math.hypot(e.vx,e.vz),s=Math.sin(e.yaw),c=Math.cos(e.yaw),ex=1-Math.exp(-dt*9),klid=e.dead||e.plave||e.dance>0||e.nesen||leze(e);
 // náklon: dopředu při rozběhu, dozadu při brzdění, do strany v zatáčce
 const ax=clamp((e.vx-(e.pvx??e.vx))/dt,-60,60),az=clamp((e.vz-(e.pvz??e.vz))/dt,-60,60),m=klid||!e.gr?0:(e.me&&mirim?.3:1)*(1-.5*(e.drp||0));e.pvx=e.vx;e.pvz=e.vz;
 e.nkF=lerp(e.nkF||0,clamp((ax*s+az*c)*.0075,-.17,.15)*m,ex);e.nkS=lerp(e.nkS||0,clamp((az*s-ax*c)*.0085,-.16,.16)*m,ex);
 // dopad: čím větší pád, tím hlubší přidřepnutí
 if(e.gr){if((e.padR||0)<-3.6&&!klid){e.dopS=clamp((-e.padR-2.4)/9,.18,1);e.dopT=0}e.padR=0}else e.padR=Math.min(e.padR||0,e.me?e.vy:e.vyO||0);
 if(e.dopT!==undefined){const T=.3+.22*e.dopS,q=(e.dopT+=dt)/T;if(q>=1||!e.gr&&q>.2){e.dopT=undefined;e.dopK=0}else e.dopK=e.dopS*(q<.24?hladce(0,.24,q):1-hladce(.24,1,q))}
 // salto po druhém skoku; u hráčů odjinud ho spustí značka ze sítě
 if(!e.me){if(e.sk2F&&!e.sk2P){e.saT=0;obrSkok(e)}e.sk2P=e.sk2F}
 if(e.saT!==undefined&&((e.saT+=dt)>=SALTO||e.gr||klid))e.saT=undefined;
 // otáčení na místě: chodidla zůstanou stát a pak přešlápnou za tělem
 const du=uhel(e.yaw-(e.pyaw??e.yaw));e.pyaw=e.yaw;if(sp<=.4&&e.gr&&!klid){e.hy=clamp((e.hy||0)-du,-1.15,1.15);e.stT=Math.abs(du)>.004?0:(e.stT||0)+dt;const h=Math.abs(e.hy);if(!e.krT&&(h>.85||h>.1&&e.stT>.35)){e.krT=.001;e.krS=e.hy>0?1:-1}if(e.krT){e.krT+=dt/.36;e.hy*=Math.exp(-dt*10);if(e.krT>=1)e.krT=0}}else e.krT=0;
 // klouzání se pozná podle rychlosti ve skrčení
 e.klA=lerp(e.klA||0,e.drp>.35&&sp>4.3&&e.gr&&!klid?1:0,Math.min(1,dt*13));
 // chodidla na schodech a na svahu
 let L=0,P=0;if(sp<.6&&e.gr&&!klid&&daleko(e.x,e.z)<16&&e.ch){const a=e.yaw+(e.hy||0),sa=Math.sin(a),ca=Math.cos(a),y=e.ch.root.position.y,f=(x,z)=>clamp(floorAt(e.x+x*ca+z*sa,e.z-x*sa+z*ca,e.y)-y,-.36,.32);L=f(.13,.05);P=f(-.13,-.08)}
 const g=Math.min(1,dt*12);e.zemL=lerp(e.zemL||0,L,g);e.zemP=lerp(e.zemP||0,P,g)}
const _splR=[[-2.75,-.5],[-1.5,-1.75],[-.35,-.35]];
/* postoj na místě: kolena lehce pokrčená, při otáčení přešlápne jedna noha a pak druhá */
function stoj(r,e){const d=e.dopK||0,k=e.krT||0,a=k>0&&k<.55?Math.sin(k/.55*PI):0,b=k>.45?Math.sin((k-.45)/.55*PI):0,l=e.krS>0?a:b,p=e.krS>0?b:a,L=e.zemL||0,P=e.zemP||0,h=.925+Math.min(0,L,P)-.27*d,n=(leg,kn,z,y)=>{const[u,v]=noha(z,y,h);leg.rotation.x=u;kn.rotation.x=v};
 n(r.legL,r.knL,.04+.07*d,.05+L+.11*l);n(r.legR,r.knR,-.05-.07*d,.05+P+.11*p);r.hip.position.y+=h-.895;r.legL.rotation.z=.07+.05*d;r.legR.rotation.z=-.07-.05*d}
// po základní póze: klouzání, vylézání, dopad a náklon celého těla
function dolad(e,r,t){const d=e.dopK||0,k=hladce(0,1,e.klA||0),m=(o,x,y,z,c)=>o.set(lerp(o.x,x,c),lerp(o.y,y,c),lerp(o.z,z,c));
 if(d>0){const zb=MEL[e.cur]||HAZ[e.cur]?1:.3;r.tor.rotation.x+=.34*d*zb;r.head.rotation.x-=.22*d*zb;if(MEL[e.cur]||HAZ[e.cur]){r.armL.rotation.z+=.45*d;r.armR.rotation.z-=.45*d}}
 if(k>.01){r.hip.position.y=lerp(r.hip.position.y,.27,k);r.hip.rotation.x=lerp(r.hip.rotation.x,-.62,k);r.tor.rotation.x=lerp(r.tor.rotation.x,.42,k);m(r.legL.rotation,-1.02,0,.08,k);m(r.knL.rotation,.16,0,0,k);m(r.legR.rotation,-1.28,0,-.3,k);m(r.knR.rotation,2.05,0,0,k);r.head.rotation.x+=.2*k;if(MEL[e.cur]||HAZ[e.cur]){m(r.armL.rotation,.75,0,.5,k);m(r.elbL.rotation,-.5,0,0,k)}}
 if(e.saT!==undefined&&!(e.me&&(mirim||fire))&&!e.nese&&!leze(e)){const q=clamp(e.saT/SALTO,0,1),z=Math.sin(q*PI);r.hip.rotation.x+=hladce(0,1,q)*PI*2;m(r.legL.rotation,-1.9,0,.1,z);m(r.knL.rotation,2,0,0,z);m(r.legR.rotation,-1.8,0,-.1,z);m(r.knR.rotation,1.95,0,0,z);r.tor.rotation.x+=.35*z;r.hip.position.y+=.12*z}
 if(leze(e)){const s=e.spl,q=s?s.t/s.T:clamp((e.splT||0)/.34,0,1),i=q<.5?0:1,f=hladce(0,1,q*2-i),a=lerp(_splR[i][0],_splR[i+1][0],f),b=lerp(_splR[i][1],_splR[i+1][1],f);r.hold(null);r.armL.rotation.set(a,0,.12);r.armR.rotation.set(a,0,-.12);r.elbL.rotation.set(b,0,0);r.elbR.rotation.set(b,0,0);const z=Math.sin(q*PI);r.legL.rotation.set(-.2-1.15*z,0,.08);r.knL.rotation.set(.35+1.35*z,0,0);r.legR.rotation.set(.25*z,0,-.06);r.knR.rotation.set(.3+.5*z,0,0);r.tor.rotation.set(.12+.3*z,0,0);r.head.rotation.set(-.35*(1-q),0,0)}}
function naklon(e,r){const o=r.root.rotation;if(o.order!=='YXZ')o.order='YXZ';const n=e.dead||e.nesen?0:1;o.x=(e.nkF||0)*n;o.z=(e.nkS||0)*n}

/* ---------- KAMERA ---------- */
let kamR=0,kamB=0,kamF=0;
// houpání při běhu, zhoupnutí po dopadu a lehký náklon do strany
function kamPohyb(dt,cizi){const e=me,v=Math.hypot(e.vx,e.vz),ma=!cizi&&!e.dead&&!mirim&&e.gr&&!e.plave&&!(e.dance>0)&&!(e.kl>0),b=ma?clamp((v-3)/5,0,1)*(e.bezi?1:.45):0;kamB=lerp(kamB,b,Math.min(1,dt*7));kamF=lerp(kamF,!cizi&&(e.bezi||e.kl>0)?1:0,Math.min(1,dt*(mirim?14:5)));const s=!cizi&&!e.dead&&!mirim&&!e.plave?clamp((e.vz*Math.sin(yaw)-e.vx*Math.cos(yaw))/6,-1,1)*.011:0;kamR=lerp(kamR,s,Math.min(1,dt*6));
 const f=(e.wp||0)*2;return{y:kamB*.02*-Math.cos(f-.6)-(cizi?0:(e.dopK||0)*.2),x:kamB*.014*Math.sin(f/2)}}
