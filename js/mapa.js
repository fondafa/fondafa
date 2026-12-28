'use strict';
/* Základ všech map: terén, stavebnice, pevné překážky, paprsky a mapka. Mapy samy jsou v zapad.js, dzungle.js a mesto.js.
   720 × 720 metrů. Každá se skládá vždy stejně, aby ji online měli všichni stejnou. */
const H=360,DOSAH=410,KROK=2.5,NG=DOSAH*2/KROK+1;
let seed=77;const sr=(a=1,b)=>{seed=(seed*16807)%2147483647;const r=seed/2147483647;return b===undefined?r*a:a+r*(b-a)},sp=a=>a[sr(a.length)|0];
const mriz=(()=>{const n=64,a=new Float32Array(n*n);for(let i=0;i<a.length;i++)a[i]=sr()*2-1;return(x,z)=>{const i=Math.floor(x),j=Math.floor(z),f=x-i,g=z-j,u=f*f*(3-2*f),v=g*g*(3-2*g),A=(p,q)=>a[(q&63)*n+(p&63)];return lerp(lerp(A(i,j),A(i+1,j),u),lerp(A(i,j+1),A(i+1,j+1),u),v)}})();
const DEF={};               // sem se zapíšou jednotlivé mapy
let MP=null,MISTA=[],CESTY=[],mapaG=null;
let spots=[],mistaTruhel=[],skokani=[],pary=[]; // volná místa, dobrá místa pro truhly, odrazová místa, zdroje páry a mlhy
const odCesty=(x,z)=>{let m=99;for(const c of CESTY){const dx=c[2]-c[0],dz=c[3]-c[1],t=clamp(((x-c[0])*dx+(z-c[1])*dz)/(dx*dx+dz*dz),0,1);m=Math.min(m,Math.hypot(x-c[0]-dx*t,z-c[1]-dz*t))}return m+mriz(x/7,z/7)*1.2};
const srovnejMista=(x,z,h)=>{for(const m of MISTA){const d=Math.hypot(x-m.x,z-m.z);if(d<m.r+22)h=lerp(m.y,h,hladce(m.r,m.r+22,d))}return h};
const VY=new Float32Array(NG*NG);
function hAt(x,z){const u=clamp((x+DOSAH)/KROK,0,NG-1.001),v=clamp((z+DOSAH)/KROK,0,NG-1.001),i=u|0,j=v|0,f=u-i,g=v-j,k=j*NG+i,a=VY[k],d=VY[k+1],b=VY[k+NG];if(f+g<=1)return a+(d-a)*f+(b-a)*g;const c=VY[k+NG+1];return c+(b-c)*(1-f)+(d-c)*(1-g)}

/* ---------- PEVNÉ PŘEKÁŽKY v mřížce, aby fyzika stačila i na 75 hráčů ---------- */
const BU=10,NB=Math.ceil(DOSAH*2/BU),bunky=Array.from({length:NB*NB},()=>[]),PRAZDNO=[];let solids=[],razitko=0;
const iB=v=>Math.floor((v+DOSAH)/BU),bunka=(x,z)=>{const i=iB(x),j=iB(z);return i<0||j<0||i>=NB||j>=NB?PRAZDNO:bunky[j*NB+i]};
let jeSkala=0; // 1 = zrovna vzniká skála: na mapce se nekreslí
function pevny(x0,x1,y0,y1,z0,z1){const b={x0,x1,y0,y1,z0,z1,s:0,pr:jeSkala};solids.push(b);for(let j=iB(z0-.6);j<=iB(z1+.6);j++)for(let i=iB(x0-.6);i<=iB(x1+.6);i++)if(i>=0&&j>=0&&i<NB&&j<NB)bunky[j*NB+i].push(b)}

/* ---------- STAVEBNICE: vše se slije do několika velkých sítí po čtvercích mapy ---------- */
const CH=80,NC=11,davky={},_c1=new T.Color(),_p=new T.Vector3(),_no=new T.Vector3();
function vloz(mat,geo,M,barva,o={}){const e=M.elements,ix=clamp(Math.floor((e[12]+H)/CH)+1,0,NC-1),iz=clamp(Math.floor((e[14]+H)/CH)+1,0,NC-1),k=mat+'|'+ix+'|'+iz,D=davky[k]??={p:[],n:[],u:[],c:[],i:[]},P=geo.attributes.position,N=geo.attributes.normal,U=geo.attributes.uv,C=geo.attributes.color,I=geo.index,b=D.p.length/3,[sx,sy,sz]=o.s||[1,1,1],ou=o.uv,r=o.nah??sr(9),f=1+sr(-.07,.07);
 _c1.set(barva);const cr=_c1.r*f,cg=_c1.g*f,cb=_c1.b*f,hl=sx>3*sy||sz>3*sy;
 for(let v=0;v<P.count;v++){const px=P.getX(v)*sx,py=P.getY(v)*sy,pz=P.getZ(v)*sz,nx=N.getX(v)/sx,ny=N.getY(v)/sy,nz=N.getZ(v)/sz;const ax=e[0]*nx+e[4]*ny+e[8]*nz,ay=e[1]*nx+e[5]*ny+e[9]*nz,az=e[2]*nx+e[6]*ny+e[10]*nz,al=1/(Math.sqrt(ax*ax+ay*ay+az*az)||1);D.p.push(e[0]*px+e[4]*py+e[8]*pz+e[12],e[1]*px+e[5]*py+e[9]*pz+e[13],e[2]*px+e[6]*py+e[10]*pz+e[14]);D.n.push(ax*al,ay*al,az*al);
  let a,q;if(ou==='fas'){a=(Math.abs(nx*sx)>.5?pz:px)/24+(r*8|0)/8;q=(py+sy/2)/28}else if(ou==='box'){const ax=Math.abs(nx*sx)>.5,ay=Math.abs(ny*sy)>.5;a=ax?pz:px;q=ay?pz:py;if(ay?sx>sz:hl&&!o.svisle){const t=a;a=q;q=t}a=a/2+r;q=q/2+r*.7}else{const m=ou||1;a=U.getX(v)*m;q=U.getY(v)*m}
  D.u.push(a,q);const t=(o.ao&&P.getY(v)<0?o.ao:1)*(C?C.getX(v):1);D.c.push(cr*t,cg*t,cb*t)}
 if(I)for(let i=0;i<I.count;i++)D.i.push(b+I.getX(i));else for(let i=0;i<P.count;i++)D.i.push(b+i)}
const KV=new T.BoxGeometry(1,1,1),_eu=new T.Euler(),_mr=new T.Matrix4(),_ml=new T.Matrix4();
const mist=(x,y,z,k=0)=>({m:new T.Matrix4().makeRotationY(k*PI/2).setPosition(x,y,z),k:((k%4)+4)%4,x,y,z});
const lok=(M,x,y,z,o)=>{_mr.makeRotationFromEuler(_eu.set(o.rx||0,o.ry||0,o.rz||0));_mr.setPosition(x,y,z);return _ml.multiplyMatrices(M.m,_mr)};
function zed(M,x,y,z,w,h,d){_p.set(x,0,z).applyMatrix4(M.m);if(M.k%2)[w,d]=[d,w];pevny(_p.x-w/2,_p.x+w/2,M.y+y,M.y+y+h,_p.z-d/2,_p.z+d/2)}
// kvádr stojící na y, rozměry w × h × d
function K(M,mat,x,y,z,w,h,d,c,o={}){vloz(mat,KV,lok(M,x,y+h/2,z,o),c,{s:[w,h,d],uv:'box',ao:h>1.2?.62:0,...o});if(o.solid)zed(M,x,y,z,w,h,d)}
const valce={};function V(M,mat,x,y,z,r1,r2,h,c,o={}){const n=o.n||12,k=r1.toFixed(3)+r2.toFixed(3)+h.toFixed(2)+n;vloz(mat,valce[k]??=new T.CylinderGeometry(r1,r2,h,n),lok(M,x,y,z,o),c,{uv:o.uv||Math.max(1,Math.round(h/2)),...o});if(o.solid){const r=Math.max(r1,r2)*.88;zed(M,x,y-h/2,z,r*2,h,r*2)}}
const STIT=(()=>{const s=new T.Shape();s.moveTo(-.5,0);s.lineTo(.5,0);s.lineTo(0,1);const g=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false});g.translate(0,0,-.5);return g})();
const napisy={};
function cedule(M,text,x,y,z,w,h){const t=napisy[text]??=(()=>{const c=document.createElement('canvas');c.width=512;c.height=112;const g=c.getContext('2d');g.fillStyle='#2b1d14';g.fillRect(0,0,512,112);g.globalAlpha=.25;for(let i=0;i<60;i++){g.fillStyle=i%2?'#000':'#6b4a30';g.fillRect(0,Math.random()*112,512,1.4)}g.globalAlpha=1;g.strokeStyle='#b08a45';g.lineWidth=5;g.strokeRect(8,8,496,96);g.fillStyle='#e2cf9f';g.font='58px "Alfa Slab One",Rubik,serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,60,460);g.globalAlpha=.3;g.globalCompositeOperation='destination-over';const q=new T.CanvasTexture(c);q.colorSpace=T.SRGBColorSpace;q.anisotropy=4;return new T.MeshStandardMaterial({map:q,roughness:.85})})();
 const m=new T.Mesh(new T.PlaneGeometry(w,h),t);m.applyMatrix4(lok(M,x,y,z,{}));mapaG.add(m);return m}

/* ---------- STAVBY ---------- */
const DR=0x8d6b4b,TM=0x4e3626,BILA=0xe9e0cd;
function okno(M,x,y,z,w,h,trim,bok){const q=bok?1:0,k=(dx,yy,dz,a,b,c,col,mat='drevo')=>q?K(M,mat,x+bok*dz,yy,z+dx,c,b,a,col):K(M,mat,x+dx,yy,z+dz,a,b,c,col);
 k(0,y,.02,w,h,.05,0x2b3a44,'sklo');k(0,y-.1,.07,w+.3,.1,.2,trim);k(0,y+h,.06,w+.26,.13,.14,trim);for(const s of[-1,1])k(s*(w/2+.05),y,.06,.11,h,.1,trim);k(0,y,.055,.05,h,.05,trim);k(0,y+h/2-.025,.055,w,.05,.05,trim);
 for(const s of[-1,1])k(s*(w/2+.1+w*.24),y,.045,w*.44,h,.05,0x5d5a48)}
function dum(x,z,k,w,d,o){const y=o.y??hAt(x,z),M=mist(x,y,z,k),c=o.c,t=o.t??BILA,v=o.patro?6.4:3.7,f=d/2;
 K(M,'skala',0,-.6,0,w+.25,.85,d+.25,0x9c8f80);K(M,'drevo',0,.2,0,w,v-.2,d,c,{solid:1});
 for(const a of[-1,1])for(const b of[-1,1])K(M,'drevo',a*(w/2-.02),.2,b*(d/2-.02),.2,v-.2,.2,t);
 const rh=w*.24,u=Math.atan2(rh,w/2),L=Math.hypot(w/2,rh)+.45;for(const s of[-1,1])K(M,'drevo',s*(w/4+.17),v+rh/2-.05,-.25,L,.12,d+.5,o.str??0x5f5148,{rz:-s*u});vloz('drevo',STIT,lok(M,0,v,-.15,{}),c,{s:[w,rh,d-.4],uv:.5});zed(M,0,v,-.1,w*.5,rh*.7,d-.6);
 if(!o.stodola){K(M,'drevo',0,v-.15,f+.1,w+.35,2.1,.2,c,{ao:0});zed(M,0,v-.15,f+.1,w+.3,2.1,.25);K(M,'drevo',0,v+1.9,f+.16,w+.75,.2,.5,t);K(M,'drevo',0,v+1.68,f+.13,w+.5,.22,.32,t);for(let i=-2;i<=2;i++)K(M,'drevo',i*(w/4.4),v+1.4,f+.24,.14,.3,.16,t);
  if(o.n)cedule(M,o.n,0,v+.82,f+.215,Math.min(w-1,o.n.length*.72+1),1.05);
  // veranda
  K(M,'drevo',0,-.4,f+1.3,w+.1,.62,2.4,0x86674a,{solid:1});K(M,'drevo',0,3.02,f+1.38,w+.4,.1,2.75,o.str??0x5f5148,{rx:.13});zed(M,0,3,f+1.35,w+.3,.2,2.6);K(M,'drevo',0,2.72,f+2.4,w,.18,.14,t);
  const px=[-w/2+.12,-w/6,w/6,w/2-.12];for(const a of px){K(M,'drevo',a,.22,f+2.4,.15,2.6,.15,t);zed(M,a,.22,f+2.4,.16,2.6,.16);for(const s of[-1,1])K(M,'drevo',a+s*.2,2.46,f+2.4,.42,.07,.08,t,{rz:s*.8})}
  for(const s of[-1,1]){const a=s*(w/3-.06),l=w/3-.25;K(M,'drevo',a,.98,f+2.4,l,.08,.1,t);K(M,'drevo',a,.42,f+2.4,l,.06,.07,t);for(let i=-3;i<=3;i++)K(M,'drevo',a+i*l/7,.46,f+2.4,.05,.54,.05,t,{ao:0});zed(M,a,.22,f+2.4,l,.86,.12)}
  if(o.patro){for(const s of[-1,0,1])okno(M,s*w/3.4,3.9,f,.95,1.35,t);K(M,'drevo',0,3.95,f+2.5,w,.08,.1,t);for(let i=-7;i<=7;i++)K(M,'drevo',i*w/14.6,3.15,f+2.5,.05,.82,.05,t,{ao:0});zed(M,0,3.1,f+2.5,w,.95,.12)}
 }else{for(const s of[-1,1])K(M,'drevo',s*w*.21,.2,f+.07,w*.06,3.1,.08,t);K(M,'drevo',0,3.25,f+.07,w*.48,.2,.08,t);for(const s of[-1,1])K(M,'drevo',0,1.65,f+.09,.18,Math.hypot(w*.4,3),.05,t,{rz:s*Math.atan2(w*.4,3)});K(M,'drevo',0,v+rh*.25,f-.32,1.3,1.4,.12,t)}
 if(!o.stodola){// dveře
  K(M,'drevo',0,.22,f+.03,1.25,2.3,.1,t);K(M,'drevo',0,.22,f+.07,.98,2.14,.08,o.dv??0x6a4027);for(const b of[.45,1.4])K(M,'drevo',0,b,f+.12,.66,.72,.03,0x53311e,{ao:0});K(M,'kov',.36,1.2,f+.14,.06,.06,.06,0xd0a040);
  for(const s of[-1,1])okno(M,s*w*.31,1.15,f,Math.min(1.15,w*.14),1.3,t)}
 for(const s of[-1,1]){okno(M,s*w/2,1.2,-d*.2,.9,1.2,t,s);if(o.patro)okno(M,s*w/2,4.1,d*.12,.9,1.25,t,s)}
 if(!o.stodola)K(M,'skala',w*.3,v,-d*.25,.65,rh+1.1,.65,0x8b6a58,{solid:1});return M}
function bedna(x,z,s=1.1,y){const g=y??hAt(x,z)-.03,M=mist(x,g,z),c=sp([0xb08558,0x9c7348,0x8a6a4a]);K(M,'drevo',0,0,0,s-.08,s,s-.08,c,{solid:1,ao:0});for(const a of[-1,1])for(const b of[-1,1])K(M,'drevo',a*(s/2-.05),0,b*(s/2-.05),.13,s+.02,.13,0x6e5236,{ao:0});for(const q of[0,s-.1])for(const a of[-1,1]){K(M,'drevo',0,q,a*(s/2-.03),s,.12,.09,0x6e5236);K(M,'drevo',a*(s/2-.03),q,0,.09,.12,s,0x6e5236)}return g+s}
function sud(x,z,y){const M=mist(x,y??hAt(x,z)-.02,z),c=sp([0x7d4f30,0x8a5a38,0x6a4630]);let q=0;for(const[r1,r2]of[[.37,.31],[.4,.37],[.37,.4],[.31,.37]]){V(M,'drevo',0,q+.125,0,r1,r2,.25,c,{n:14,uv:1});q+=.25}for(const h of[.12,.34,.66,.88]){const r=h<.2||h>.8?.35:.405;V(M,'kov',0,h,0,r,r,.05,0x4a4440,{n:14})}zed(M,0,0,0,.72,1,.72)}
function seno(x,z,k,n=1){const M=mist(x,hAt(x,z)-.05,z,k);for(let i=0;i<n;i++){K(M,'drevo',0,i*.8,sr(-.1,.1),1.7,.8,1,0xd8b765,{solid:1,ao:0});for(const s of[-.5,.5])K(M,'drevo',s,i*.8,0,.05,.82,1.03,0x8a6a3a,{ao:0})}}
// plot vede vždy rovně podle osy x, nebo z
function plot(x0,z0,x1,z1){const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/2.6)),l=L/n,osaX=x0!==x1;for(let i=0;i<=n;i++){const x=lerp(x0,x1,i/n),z=lerp(z0,z1,i/n),y=hAt(x,z);V(mist(x,y,z),'drevo',0,.55,0,.075,.09,1.4,0x8b7355,{n:7});if(i===n)break;const X=lerp(x0,x1,(i+1)/n),Z=lerp(z0,z1,(i+1)/n),Y=hAt(X,Z),M=mist((x+X)/2,(y+Y)/2,(z+Z)/2),u=Math.atan2(Y-y,osaX?X-x:Z-z);for(const h of[.45,.98])osaX?K(M,'drevo',0,h,0,l+.2,.1,.06,0x94795a,{rz:x1>x0?u:u-PI,ao:0}):K(M,'drevo',0,h,0,.06,.1,l+.2,0x94795a,{rx:z1>z0?-u:-(u-PI),ao:0});pevny(Math.min(x,X)-.08,Math.max(x,X)+.08,Math.min(y,Y)-.5,Math.max(y,Y)+1.12,Math.min(z,Z)-.08,Math.max(z,Z)+.08)}}
function vodojem(x,z,c=0x8c4a34){const M=mist(x,hAt(x,z),z);for(const a of[-1,1])for(const b of[-1,1]){K(M,'drevo',a*1.7,-.3,b*1.7,.3,6.4,.3,0x6b5038);zed(M,a*1.7,0,b*1.7,.34,6,.34)}for(const s of[0,1])for(const a of[-1,1])for(const b of[-1,1])s?K(M,'drevo',0,2.9,a*1.7,.12,4.6,.1,0x6b5038,{rz:b*.72,ao:0}):K(M,'drevo',a*1.7,2.9,0,.1,4.6,.12,0x6b5038,{rx:b*.72,ao:0});K(M,'drevo',0,6,0,4.7,.2,4.7,0x7a5c40,{solid:1});V(M,'drevo',0,7.9,0,2.05,2.15,3.4,c,{n:22,uv:2});for(const h of[6.5,7.4,8.3,9.2])V(M,'kov',0,h,0,2.17,2.17,.08,0x3f3a38,{n:22});V(M,'drevo',0,10.3,0,.05,2.55,1.5,0x5f5148,{n:22});zed(M,0,6.2,0,3.8,3.4,3.8)}
function vuz(x,z,k){const M=mist(x,hAt(x,z),z,k),pl=0xe4dac4;K(M,'drevo',0,.75,0,1.6,.7,3.4,DR,{solid:1,ao:0});for(const a of[-1,1])for(const b of[-1,1])kolo(M,a*.95,b>0?.62:.55,b*1.2,b>0?.62:.55);for(let i=0;i<6;i++){const a=-PI/2+PI*(i+.5)/6;K(M,'latka',Math.sin(a)*.95,1.5+Math.cos(a)*1.05-.27,0,.05,.56,3.3,pl,{rz:PI/2-a+PI/2,ao:0})}zed(M,0,1.4,0,1.7,1.2,3.2);K(M,'drevo',0,.6,2.6,.1,.1,2,0x6b5038)}
function kolo(M,x,y,z,r){V(M,'kov',x,y,z,r,r,.07,0x3a332e,{rz:PI/2,n:18});V(M,'drevo',x,y,z,r*.9,r*.9,.09,0x8d6b4b,{rz:PI/2,n:18});V(M,'drevo',x,y,z,r*.2,r*.2,.2,0x5a4230,{rz:PI/2,n:8})}
function stan(x,z,k,c=0xd9ceb4){const M=mist(x,hAt(x,z),z,k);for(const s of[-1,1])K(M,'latka',s*.82,-.12,0,.05,2.55,3.4,c,{rz:s*.7,ao:.75});vloz('latka',STIT,lok(M,0,0,-1.55,{}),0xb9ad92,{s:[3.1,1.9,.04]});K(M,'drevo',0,0,1.7,.08,2.15,.08,0x6b5038);K(M,'drevo',0,2.02,0,.07,.07,3.7,0x6b5038);zed(M,0,0,0,1.9,1.5,3.3)}
const KAM=[0,1,2,3].map(q=>{const g=new T.SphereGeometry(1,16,11),P=g.attributes.position;for(let i=0;i<P.count;i++){let x=P.getX(i),y=P.getY(i),z=P.getZ(i);const s=(mriz(x*1.6+q*9,z*1.6+y*1.9)+mriz(x*3.1+q*5,z*3.1-y*3))*.2+1,b=Math.round((y*s)*3.2)/3.2;P.setXYZ(i,x*s*1.02,lerp(y*s,b,.55),z*s*.96)}g.computeVertexNormals();const N=g.attributes.normal;for(let j=0;j<=11;j++){const a=j*17,b=a+16;const v=new T.Vector3(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize();N.setXYZ(a,v.x,v.y,v.z);N.setXYZ(b,v.x,v.y,v.z)}return g});
function kamen(...a){jeSkala=1;kamenJ(...a);jeSkala=0}
function kamenJ(x,z,a,b,c,sol=1){const y=hAt(x,z),g=KAM[sr(4)|0],M=mist(x,y+b*.3,z),ry=sr(6.28);vloz('skala',g,lok(M,0,0,0,{ry}),sp([0xc4a288,0xb59478,0xccb196]),{s:[a,b,c],uv:Math.max(1,Math.round(Math.max(a,b)*.8))});if(sol&&b>.45){const r=Math.min(a,c)*.78;pevny(x-r,x+r,y-1,y+b*1.02,z-r,z+r)}}
// skalní věž / stolová hora
function hora(...a){jeSkala=1;horaJ(...a);jeSkala=0}
function horaJ(x,z,r,h,sol,bar=0xbf8d6c){const n=36,m=18,g=new T.CylinderGeometry(1,1,1,n,m),P=g.attributes.position,q=sr(50),y0=sol?hAt(x,z)-1:0,tel=(n+1)*(m+1);for(let i=0;i<P.count;i++){const a=Math.atan2(P.getX(i),P.getZ(i)),t=P.getY(i)+.5,R0=Math.hypot(P.getX(i),P.getZ(i)),st=t<.42?lerp(1.28,1,t/.42):t<.5?lerp(1,.86,(t-.42)/.08):lerp(.86,.78,(t-.5)/.5),w=1+mriz(Math.sin(a)*2.1+q,Math.cos(a)*2.1+q)*.2+mriz(Math.sin(a)*5+q,Math.cos(a)*5+t*2.4)*.1+mriz(q,t*11)*.05;P.setXYZ(i,Math.sin(a)*R0*r*st*w,y0+t*h*(1+(R0<.5?.02:0)+mriz(Math.sin(a)*2+q,Math.cos(a)*2)*.05*t),Math.cos(a)*R0*r*st*w)}
 g.computeVertexNormals();const N=g.attributes.normal;for(let j=0;j<=m;j++){const a=j*(n+1),b=a+n,v=new T.Vector3(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize();N.setXYZ(a,v.x,v.y,v.z);N.setXYZ(b,v.x,v.y,v.z)}
 const U=g.attributes.uv,dl=sol?13:24,zb=[];for(let i=0;i<U.count;i++){const t=U.getY(i),a=U.getX(i)*PI*2;zb.push(clamp(.9+.16*Math.sin(t*h*.55+mriz(q+Math.sin(a)*2,Math.cos(a)*2+t*3)*2.4)+.07*Math.sin(t*h*1.9)-.22*(1-hladce(0,.16,t)),.45,1.15),0,0);U.setXY(i,U.getX(i)*Math.max(1,Math.round(r*PI*2/dl)),t*h/dl)}g.setAttribute('color',new T.Float32BufferAttribute(zb,3));vloz('skala',g,mist(x,0,z).m,bar,{uv:1});if(sol){const R=r*.92;for(const[a,b]of[[1,.62],[.62,1],[.85,.85]])pevny(x-R*a,x+R*a,y0,y0+h*.98,z-R*b,z+R*b)}}
const KAK=(()=>{const cl=(r,h)=>{const g=new T.CylinderGeometry(r*.93,r,h,24,3),P=g.attributes.position;const c=new T.SphereGeometry(r*.93,24,6,0,PI*2,0,PI/2);c.translate(0,h/2,0);for(const G of[g,c]){const Q=G.attributes.position;const zb=[];for(let i=0;i<Q.count;i++){const a=Math.atan2(Q.getX(i),Q.getZ(i)),k=Math.cos(a*12);zb.push(k>0?1.12:.52,0,0);Q.setX(i,Q.getX(i)*(1+.1*k));Q.setZ(i,Q.getZ(i)*(1+.1*k))}G.setAttribute('color',new T.Float32BufferAttribute(zb,3));G.computeVertexNormals()}return[g,c]};return{t:cl(.27,1),r:cl(.17,1)}})();
function kaktus(x,z,h,k){const M=mist(x,hAt(x,z)-.15,z),c=sp([0x6d7a55,0x77825c,0x5f6c4c]),A=(g,px,py,pz,l,rx,rz)=>{const o={rx,rz,ry:0};vloz('plain',g[0],lok(M,px,py,pz,o),c,{s:[1,l,1]});const d=new T.Vector3(0,l/2-.5,0).applyEuler(new T.Euler(rx||0,0,rz||0));vloz('plain',g[1],lok(M,px+d.x,py+d.y,pz+d.z,o),c)};
 A(KAK.t,0,h/2,0,h);const s=Math.sin(k),q=Math.cos(k);for(const[i,y,l]of[[1,.42,.9],[-1,.55,.7]].slice(0,h>2.4?2:h>1.8?1:0)){const X=s*i,Z=q*i;A(KAK.r,X*.36,h*y,Z*.36,.6,Z*PI/2,-X*PI/2);A(KAK.r,X*.62,h*y+l/2,Z*.62,l)}zed(M,0,0,0,.52,h+.2,.52)}
const TRS=(()=>{const g=new T.BufferGeometry(),p=[],n=[],u=[],ix=[];for(let i=0;i<3;i++){const a=i*PI/3,c=Math.cos(a)*.5,s=Math.sin(a)*.5,b=i*4;p.push(-c,0,-s,c,0,s,c,1,s,-c,1,-s);for(let j=0;j<4;j++)n.push(0,1,0);u.push(0,0,1,0,1,1,0,1);ix.push(b,b+1,b+2,b,b+2,b+3)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);const mk=o=>{const q=g.clone();const U=q.attributes.uv;for(let i=0;i<U.count;i++)U.setX(i,U.getX(i)*.5+o);return q};return[mk(0),mk(.5)]})();
const trs=(x,z,s,ker)=>vloz('trava',TRS[ker?1:0],lok(mist(x,hAt(x,z)-.04,z),0,0,0,{ry:sr(3)}),ker?sp([0xc9c6a8,0xb6b592,0xaaa07c]):sp([0xdcccab,0xc9b790,0xb8a478]),{s:[s*1.3,s,s*1.3]});
function strom(x,z,h){const M=mist(x,hAt(x,z)-.1,z),v=(p,d,l,r,n)=>{const e=p.clone().addScaledVector(d,l),m=p.clone().add(e).multiplyScalar(.5),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d),g=new T.CylinderGeometry(r*.62,r,l*1.04,n?7:5);vloz('drevo',g,new T.Matrix4().multiplyMatrices(M.m,new T.Matrix4().compose(m,q,new T.Vector3(1,1,1))),0x8f7f6c,{uv:1});if(n>0)for(let i=0;i<(n>1?3:2);i++)v(e,d.clone().add(new T.Vector3(sr(-.9,.9),sr(-.1,.5),sr(-.9,.9))).normalize(),l*sr(.55,.8),r*.55,n-1)};v(new T.Vector3(),new T.Vector3(sr(-.12,.12),1,sr(-.12,.12)).normalize(),h*.4,.2,3);zed(M,0,0,0,.4,h*.5,.4)}

const svt=(M,x,z)=>{_p.set(x,0,z).applyMatrix4(M.m);return[_p.x,_p.z]};
const truhlaSem=(M,x,z,y)=>{const[X,Z]=svt(M,x,z);mistaTruhel.push([X,y??M.y,Z])};
// budova, do které se dá vejít: vrata vpředu i vzadu, po stranách okna, kterými jde střílet
function hala(x,z,k,w,d,h,o={}){const y=o.y??hAt(x,z),M=mist(x,y,z,k),m=o.mat||'drevo',c=o.c??0x86705a,t=o.t??TM,g=o.vrata||3.2,q=.22;
 K(M,o.pod||'skala',0,-.6,0,w+.3,.72,d+.3,o.podC??0x9c8f80,{solid:1});
 for(const s of[-1,1]){const f=s*(d/2-q/2),l=(w-g)/2;for(const a of[-1,1]){K(M,m,a*(g/2+l/2),.12,f,l,h-.12,q,c,{solid:1});K(M,'drevo',a*(g/2+.06),.12,s*(d/2+.02),.16,2.9,.1,t)}K(M,m,0,2.9,f,g,h-2.9,q,c,{solid:1,ao:0});K(M,'drevo',0,2.9,s*(d/2+.02),g+.5,.18,.12,t)}
 const n=Math.max(1,Math.round(d/4.6)),L=d/n,ok=1.5;for(const s of[-1,1]){const X=s*(w/2-q/2);K(M,m,X,.12,0,q,1,d,c,{solid:1});K(M,m,X,2.35,0,q,h-2.35,d,c,{solid:1,ao:0});for(let i=0;i<=n;i++){const kr=!i||i===n,p=kr?(L-ok)/2:L-ok,zz=-d/2+i*L+(i?kr?-p/2:0:p/2);K(M,m,X,1.12,zz,q,1.23,p,c,{solid:1,ao:0})}K(M,'drevo',s*(w/2+.02),1.06,0,.12,.1,d,t);K(M,'drevo',s*(w/2+.02),2.32,0,.12,.1,d,t)}
 if(o.plocha){K(M,o.strM||'skala',0,h,0,w+.5,.28,d+.5,o.str??0x8b8680,{solid:1,ao:0});for(const s of[-1,1]){K(M,m,s*(w/2+.1),h+.28,0,.24,.55,d+.5,c,{solid:1,ao:0});K(M,m,0,h+.28,s*(d/2+.1),w+.5,.55,.24,c,{solid:1,ao:0})}}
 else{const rh=w*.24,u=Math.atan2(rh,w/2),D=Math.hypot(w/2,rh)+.5;for(const s of[-1,1]){K(M,o.strM||'drevo',s*(w/4+.17),h+rh/2-.05,0,D,.14,d+.7,o.str??0x5f5148,{rz:-s*u,uv:o.strUv||'box'});vloz(m,STIT,lok(M,0,h,s*(d/2-q/2),{}),c,{s:[w,rh,q],uv:.5})}zed(M,0,h,0,w,.25,d);zed(M,0,h+.25,0,w*.5,rh*.6,d)}
 for(let i=1;i<n;i++){K(M,'drevo',0,h-.3,-d/2+i*L,w-.3,.2,.2,t,{ao:0})}
 for(const[a,b]of[[-1,-1],[1,1],[-1,1]])truhlaSem(M,a*(w/2-1.1),b*(d/2-1.3),y+.12);
 if(o.n)cedule(M,o.n,0,h-.42,d/2+.03,Math.min(w-1,o.n.length*.62+1),.95);return M}
// schody z pevných stupňů: začínají v [x, z] a stoupají ve směru +z
function schody(M,x,z,w,vys,hl,mat,c,y0=0){const n=Math.ceil(vys/.4),s=vys/n,d=hl/n;for(let i=0;i<n;i++)K(M,mat,x,y0,z+d*(i+.5),w,s*(i+1),d+.02,c,{solid:1,ao:0})}
const skokan=(x,z,v,y)=>{const q=y??hAt(x,z);skokani.push({x,z,y:q,v});MP.skokan(x,z,q)};
const volno=(x,z,m)=>{for(const b of bunka(x,z))if(x>b.x0-m&&x<b.x1+m&&z>b.z0-m&&z<b.z1+m)return false;return true};
const vMiste=(x,z,k=1)=>MISTA.find(m=>Math.hypot(x-m.x,z-m.z)<m.r*k);

/* ---------- PAPRSKY A POHYB ---------- */
function rayBox(o,d,b){let a=0,z=1e9;for(let i=0;i<3;i++){const O=i?i>1?o.z:o.y:o.x,D=i?i>1?d.z:d.y:d.x,l=i?i>1?b.z0:b.y0:b.x0,h=i?i>1?b.z1:b.y1:b.x1;if(Math.abs(D)<1e-7){if(O<l||O>h)return 1e9;continue}let t=(l-O)/D,u=(h-O)/D;if(t>u){const q=t;t=u;u=q}if(t>a)a=t;if(u<z)z=u;if(a>z)return 1e9}return a}
function rayWorld(o,d,max){let t=max;
 for(let s=1.2,p=0;p<t;p=s,s+=1.6){const q=Math.min(s,t);if(o.y+d.y*q<hAt(o.x+d.x*q,o.z+d.z*q)){let a=p,b=q;for(let i=0;i<6;i++){const m=(a+b)/2;if(o.y+d.y*m<hAt(o.x+d.x*m,o.z+d.z*m))b=m;else a=m}t=b;break}if(o.y+d.y*q>MP.strop&&d.y>=0)break}
 const st=++razitko;let i=iB(o.x),j=iB(o.z);const sx=d.x>0?1:-1,sz=d.z>0?1:-1,ex=Math.abs(BU/(d.x||1e-9)),ez=Math.abs(BU/(d.z||1e-9));let tx=((i+(d.x>0?1:0))*BU-DOSAH-o.x)/(d.x||1e-9),tz=((j+(d.z>0?1:0))*BU-DOSAH-o.z)/(d.z||1e-9);if(Math.abs(d.x)<1e-9)tx=1e9;if(Math.abs(d.z)<1e-9)tz=1e9;
 for(let c=0,k=0;k<80&&c<=t;k++){if(i<0||j<0||i>=NB||j>=NB)break;for(const b of bunky[j*NB+i])if(b.s!==st){b.s=st;const r=rayBox(o,d,b);if(r<t)t=r}if(tx<tz){c=tx;tx+=ex;i+=sx}else{c=tz;tz+=ez;j+=sz}}
 return Math.max(0,t)}
const GRAV=21;
// skrčení: e.dr = chce být skrčený, e.drp = jak moc už je (0 až 1)
const SNIZ=.5,niz=e=>SNIZ*(e.drp||0);
function vstane(e){for(const b of bunka(e.x,e.z)){if(b.y0<=e.y+.6||b.y0>=e.y+1.8)continue;const dx=e.x-clamp(e.x,b.x0,b.x1),dz=e.z-clamp(e.z,b.z0,b.z1);if(dx*dx+dz*dz<.36*.36)return false}return true}
// výška hladiny v daném místě: jezírka mají vlastní, jinak platí hladina celé mapy
function vodaV(x,z){for(const j of MP.jezera||PRAZDNO){const a=(x-j.x)/j.a,b=(z-j.z)/j.b;if(a*a+b*b<1)return j.y}return MP.voda??-1e9}
function floorAt(x,z,y){let g=hAt(x,z);for(const b of bunka(x,z))if(x>b.x0-.22&&x<b.x1+.22&&z>b.z0-.22&&z<b.z1+.22&&b.y1<=y+.45&&b.y1>g)g=b.y1;return g}
function move(e,dt){if(e.spl)return krokVylezu(e,dt);const ox=e.x,oz=e.z,r=.36,vy=1.8-niz(e);e.x=clamp(e.x+e.vx*dt,-H,H);e.z=clamp(e.z+e.vz*dt,-H,H);
 const B=bunka(e.x,e.z);for(const b of B){if(e.y>=b.y1-.44||e.y+vy<=b.y0)continue;const cx=clamp(e.x,b.x0,b.x1),cz=clamp(e.z,b.z0,b.z1),dx=e.x-cx,dz=e.z-cz,q=dx*dx+dz*dz;if(q>=r*r)continue;if(q>1e-6){const l=Math.sqrt(q);e.x=cx+dx/l*r;e.z=cz+dz/l*r}else{const p=[[e.x-b.x0,-1,0],[b.x1-e.x,1,0],[e.z-b.z0,0,-1],[b.z1-e.z,0,1]].sort((m,n)=>m[0]-n[0])[0];e.x+=p[1]*(p[0]+r);e.z+=p[2]*(p[0]+r)}}
 e.x=clamp(e.x,-H,H);e.z=clamp(e.z,-H,H);const g=floorAt(e.x,e.z,e.y),byl=e.gr&&e.vy<=0;if(vodaNese(e,dt,g))return Math.hypot(e.x-ox,e.z-oz);e.vy-=GRAV*dt;e.y+=e.vy*dt;
 if(e.vy>0)for(const b of B)if(e.x>b.x0&&e.x<b.x1&&e.z>b.z0&&e.z<b.z1&&e.y+vy+.05>b.y0&&e.y+vy+.05<b.y0+.5)e.vy=0;
 if(e.y<=g||(byl&&e.y-g<.34)){e.y=e.y<g-.02&&byl?Math.min(g,e.y+Math.max(5*dt,(g-e.y)*Math.min(1,dt*18))):g;e.vy=0;e.gr=1}else e.gr=0;return Math.hypot(e.x-ox,e.z-oz)}
// hory za okrajem mapy: v kruhu kolem čtverce, a metrů od kraje
const zaOkraj=(u,a)=>{const d=(H+a)/Math.max(Math.abs(Math.cos(u)),Math.abs(Math.sin(u)));return[Math.cos(u)*d,Math.sin(u)*d]};
const free=(x,z,m=.8)=>{if(Math.abs(x)>H-2||Math.abs(z)>H-2)return false;const y=hAt(x,z);for(const b of bunka(x,z))if(b.y1>y+.45&&b.y0<y+1.9&&x>b.x0-m&&x<b.x1+m&&z>b.z0-m&&z<b.z1+m)return false;return true};

/* ---------- TERÉN A SLOŽENÍ ---------- */
const MT={};
// materiály i jejich textury vznikají, až když je nějaká mapa potřebuje
const listi=(m,v)=>{m.onBeforeCompile=s=>{stinuj(s,0,v);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};m.customProgramCacheKey=()=>'listi'+v;return m}; // svítí se shora z obou stran
const FASM=[[.55,.16],[0,.85],[0,.8],[.15,.45]];
function mat(k){if(MT[k])return MT[k];const S0=o=>{const m=new T.MeshStandardMaterial({vertexColors:true,...o});m.onBeforeCompile=s=>stinuj(s,0,0);m.customProgramCacheKey=()=>'stin';return m};if(k.startsWith('fas')){const i=+k[3],f=fasada(i);return MT[k]=S0({map:f.map,normalMap:f.normalMap,emissiveMap:f.svit,emissive:0xffffff,emissiveIntensity:.8,metalness:FASM[i][0],roughness:FASM[i][1]})}
 return MT[k]=({drevo:()=>S0({...TX.drevo,roughness:.88}),skala:()=>S0({...TX.skala,roughness:.96}),latka:()=>S0({map:TX.latka.map,normalMap:TX.latka.normalMap,roughness:.95,side:T.DoubleSide}),kov:()=>S0({metalness:.72,roughness:.46}),travnik:()=>{if(!TX.hlina)texHlina();return S0({...TX.hlina,roughness:1})},lak:()=>S0({metalness:.25,roughness:.3}),plech:()=>S0({metalness:.35,roughness:.36,side:T.DoubleSide}),sklo:()=>S0({metalness:.2,roughness:.07,envMapIntensity:1.7}),plain:()=>S0({roughness:.82}),
  omitka:()=>{texOmitka();return S0({...TX.omitka,roughness:.93})},svit:()=>new T.MeshBasicMaterial({vertexColors:true}),trava:()=>listi(S0({map:TX.trava,alphaTest:.42,side:T.DoubleSide,roughness:1}),'.035'),list:()=>listi(S0({map:texList(),alphaTest:.4,side:T.DoubleSide,roughness:.86}),'.045'),
  voda:()=>new T.MeshStandardMaterial({color:0x4d7d78,transparent:true,opacity:.84,roughness:.07,metalness:.1,normalMap:texVlnky(),normalScale:new T.Vector2(.35,.35)}),pad:()=>new T.MeshStandardMaterial({color:0xdff3f2,transparent:true,map:texProud(),roughness:.4,side:T.DoubleSide,depthWrite:false})})[k]()}
function teren(){const n=NG*NG,p=new Float32Array(n*3),u=new Float32Array(n*2),c=new Float32Array(n*3),q=new T.Color(),z=MP.zem;
 for(let j=0;j<NG;j++)for(let i=0;i<NG;i++){const k=j*NG+i,x=i*KROK-DOSAH,y=j*KROK-DOSAH;p[k*3]=x;p[k*3+1]=VY[k];p[k*3+2]=y;u[k*2]=x/z.dil;u[k*2+1]=y/z.dil;const sk=Math.hypot(VY[k+(i<NG-1?1:0)]-VY[k-(i?1:0)],VY[Math.min(n-1,k+NG)]-VY[Math.max(0,k-NG)])/(KROK*2);z.barva(q,x,y,VY[k],sk);c[k*3]=q.r;c[k*3+1]=q.g;c[k*3+2]=q.b}
 const g0=new T.BufferGeometry(),ix=[];g0.setAttribute('position',new T.BufferAttribute(p,3));g0.setAttribute('uv',new T.BufferAttribute(u,2));g0.setAttribute('color',new T.BufferAttribute(c,3));for(let j=0;j<NG-1;j++)for(let i=0;i<NG-1;i++){const a=j*NG+i,b=a+NG;ix.push(a,b,a+1,b,b+1,a+1)}g0.setIndex(ix);g0.computeVertexNormals();
 z.tex==='hlina'&&!TX.hlina&&texHlina();z.tex==='asfalt'&&!TX.asfalt&&texAsfalt();const mt=new T.MeshStandardMaterial({...TX[z.tex],vertexColors:true,roughness:z.hrub??1,normalScale:new T.Vector2(.9,.9)});mt.onBeforeCompile=s=>{stinuj(s,1,0);s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','vec4 ta=texture2D(map,vMapUv),tb=texture2D(map,vMapUv*.17+vec2(.31,.7));diffuseColor*=vec4(mix(ta.rgb,tb.rgb,.42),1.);')};
 // terén je rozdělený na 8 × 8 dílů, ať se kreslí jen to, co je vidět
 const D=8,kr=Math.ceil((NG-1)/D);for(let b=0;b<D;b++)for(let a=0;a<D;a++){const i2=[];let lo=1e9,hi=-1e9;for(let j=b*kr;j<Math.min(NG-1,(b+1)*kr);j++)for(let i=a*kr;i<Math.min(NG-1,(a+1)*kr);i++){const k=(j*(NG-1)+i)*6;for(let t=0;t<6;t++)i2.push(ix[k+t]);lo=Math.min(lo,VY[j*NG+i]);hi=Math.max(hi,VY[j*NG+i])}
  const g=new T.BufferGeometry();for(const t of['position','normal','uv','color'])g.setAttribute(t,g0.attributes[t]);g.setIndex(i2);const s=kr*KROK;g.boundingSphere=new T.Sphere(new T.Vector3((a+.5)*s-DOSAH,(lo+hi)/2,(b+.5)*s-DOSAH),Math.hypot(s*.71,(hi-lo)/2)+2);const q=new T.Mesh(g,mt);q.receiveShadow=true;q.matrixAutoUpdate=false;mapaG.add(q)}
 const d=new T.Mesh(new T.RingGeometry((DOSAH-12)*Math.SQRT2,1500,4,1,PI/4),new T.MeshStandardMaterial({color:z.okoli,roughness:1}));d.rotation.x=-PI/2;d.position.y=z.okoliY??1;mapaG.add(d);
 if(MP.voda!==undefined){const g=new T.PlaneGeometry(MP.vodaVel||H*2+140,MP.vodaVel||H*2+140);g.rotateX(-PI/2);const U=g.attributes.uv;for(let i=0;i<U.count;i++)U.setXY(i,U.getX(i)*(MP.vodaVel||H*2+140)/9,U.getY(i)*(MP.vodaVel||H*2+140)/9);const v=new T.Mesh(g,mat('voda'));MT.voda.color.set(MP.vodaC||0x4d7d78);v.position.y=MP.voda;v.renderOrder=1;mapaG.add(v)}}
let trojuh=0,dilky=[];
function slozMapu(){trojuh=0;dilky=[];
 for(const k in davky){const D=davky[k],g=new T.BufferGeometry(),[m,ix,iz]=k.split('|');g.setAttribute('position',new T.Float32BufferAttribute(D.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(D.u,2));{const n=D.p.length/3,N=new Int8Array(n*4),C=new Uint16Array(n*4);for(let i=0;i<n;i++){for(let j=0;j<3;j++){N[i*4+j]=Math.round(D.n[i*3+j]*127);C[i*4+j]=Math.round(clamp(D.c[i*3+j],0,1)*65535)}C[i*4+3]=65535}g.setAttribute('normal',new T.BufferAttribute(N,4,true));g.setAttribute('color',new T.BufferAttribute(C,4,true))}g.setIndex(D.i);const q=new T.Mesh(g,mat(m));q.castShadow=!['trava','sklo','svit','pad'].includes(m);q.receiveShadow=true;q.matrixAutoUpdate=false;trojuh+=D.i.length/3;mapaG.add(q);dilky.push({q,x:(+ix-.5)*CH-H,z:(+iz-.5)*CH-H,m,okraj:+ix<1||+iz<1||+ix>NC-2||+iz>NC-2});delete davky[k]}
 for(let x=-H+4;x<H-3;x+=5)for(let z=-H+4;z<H-3;z+=5)if(free(x,z)&&!(hAt(x,z)<vodaV(x,z)-.3))spots.push([x,z])}
// drobnosti v dálce se nekreslí
function omezDalku(){const x=cam.position.x,z=cam.position.z,k=dohled,M0=Math.min(420,MP.svetlo.mlha[2]+40);for(const d of dilky){const l=Math.hypot(d.x-x,d.z-z);d.q.visible=d.okraj&&d.m!=='trava'||l<(d.m==='trava'?125:d.m==='sklo'||d.m==='kov'||d.m==='list'?300:M0)*k}}

/* ---------- MAPKA ---------- */
let mapka=null,mapkaT=0;const MR=2; // body na metr
// podrobná mapa je hotový obrázek světa shora (vyrábí ho t2/mapy_gen.js); než se stáhne, je vidět jednoduchá kreslená
function nactiMapku(i){const o=new Image(),n=++mapkaT;o.src=`img/mapy/${MAPY[i].id}.webp`;o.decode().then(()=>{if(n!==mapkaT)return;const c=document.createElement('canvas');c.width=c.height=o.naturalWidth;c.getContext('2d').drawImage(o,0,0);mapka=c;if(mode==='volba')nahled()}).catch(()=>{})}
// jen cesty, voda, domy a zdi; skály, bedny, kaktusy a auta by na mapce byly samé tečky
function kresliMapku(){const n=H*2*MR,c=mapka=document.createElement('canvas'),b=MP.mapka;c.width=c.height=n;const g=c.getContext('2d'),q=x=>(x+H)*MR;g.fillStyle=b.zem;g.fillRect(0,0,n,n);
 for(let j=0;j<H/2;j++)for(let i=0;i<H/2;i++){const h=hAt(i*4-H+2,j*4-H+2);g.fillStyle=h<(MP.voda??-1e9)?b.voda:h>0?`rgba(${b.svetla},${Math.min(.5,h*.07)})`:`rgba(${b.tma},${Math.min(.4,-h*.09)})`;g.fillRect(i*4*MR,j*4*MR,4*MR,4*MR)}
 for(const j of MP.jezera||PRAZDNO){g.fillStyle=b.voda;g.beginPath();g.ellipse(q(j.x),q(j.z),j.a*MR,j.b*MR,0,0,7);g.fill()}
 g.strokeStyle=b.cesta;g.lineWidth=b.sire||8;g.lineCap='round';for(const p of CESTY){g.beginPath();g.moveTo(q(p[0]),q(p[1]));g.lineTo(q(p[2]),q(p[3]));g.stroke()}b.navic?.(g,q,n);
 for(const s of solids){if(s.pr)continue;const w=s.x1-s.x0,d=s.z1-s.z0;if(s.y1-hAt(clamp((s.x0+s.x1)/2,-H,H),clamp((s.z0+s.z1)/2,-H,H))<.9||w*d<=20&&(Math.max(w,d)<4.9||Math.min(w,d)>1.2))continue;g.fillStyle=w*d>20?b.dum:b.mala;g.fillRect(q(s.x0),q(s.z0),Math.max(2,w*MR),Math.max(2,d*MR))}}

/* ---------- PŘEPNUTÍ MAPY ---------- */
let mapaI=-1;
function postavMapu(i){if(i===mapaI)return;if(mapaG){scene.remove(mapaG);const nech=new Set(Object.values(MT).concat(Object.values(napisy)));mapaG.traverse(q=>{if(q.isMesh){q.geometry.dispose();if(!nech.has(q.material))q.material.dispose()}})}
 mapaG=new T.Group();scene.add(mapaG);for(const b of bunky)b.length=0;solids=[];spots=[];mistaTruhel=[];skokani=[];pary=[];for(const k in davky)delete davky[k];
 mapaI=i;MP=DEF[MAPY[i].id];seed=MP.seed;MISTA=MP.mista;CESTY=MP.cesty;for(let j=0;j<NG;j++)for(let q=0;q<NG;q++)VY[j*NG+q]=MP.vyska(q*KROK-DOSAH,j*KROK-DOSAH);
 obloha(MP.svetlo);MP.stav();teren();slozMapu();mapaG.updateMatrixWorld(true);kresliMapku();nactiMapku(i);nactiStiny(i);const bk='#'+MP.bourka.b.toString(16).padStart(6,'0'),st=$('boure').style;st.setProperty('--bz',bk);st.setProperty('--bt','#'+MP.bourka.a.toString(16).padStart(6,'0'))}
