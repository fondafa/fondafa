'use strict';
/* Kouř, prach, jiskry, stopy střel, výbuchy a čísla zásahů. */
const NP=900,cast=Array.from({length:NP},()=>({l:0,m:1,x:0,y:0,z:0,vx:0,vy:0,vz:0,s:0,r:0,g:0,o:0,a:0,c:[1,1,1]}));let ci=0;
const cg=new T.BufferGeometry(),cpA=new Float32Array(NP*3),ccA=new Float32Array(NP*4),csA=new Float32Array(NP*2);cg.setAttribute('position',new T.BufferAttribute(cpA,3).setUsage(T.DynamicDrawUsage));cg.setAttribute('bar',new T.BufferAttribute(ccA,4).setUsage(T.DynamicDrawUsage));cg.setAttribute('vel',new T.BufferAttribute(csA,2).setUsage(T.DynamicDrawUsage));
const cm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{k:{value:600}},vertexShader:'attribute vec4 bar;attribute vec2 vel;varying vec4 b;varying float ad;uniform float k;void main(){b=bar;ad=vel.y;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(vel.x*k/max(.1,-p.z),0.,420.);}',fragmentShader:'varying vec4 b;varying float ad;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.||b.a<=0.)discard;float a=b.a*pow(1.-r,mix(1.1,.6,ad));vec3 c=b.rgb*mix(.72+.42*(-q.y*.5+.5),1.,ad);gl_FragColor=vec4(c*a,a*(1.-ad));}'});
const cbody=new T.Points(cg,cm);cbody.frustumCulled=false;cbody.renderOrder=5;scene.add(cbody);
// ad 0 = kouř a prach, ad 1 = svítící jiskra nebo oheň
function castice(x,y,z,vx,vy,vz,zivot,vel,rust,tize,odpor,c,a,ad){const p=cast[ci++%NP];p.l=p.m=zivot;p.x=x;p.y=y;p.z=z;p.vx=vx;p.vy=vy;p.vz=vz;p.s=vel;p.r=rust;p.g=tize;p.o=odpor;p.c=c;p.a=a;p.ad=ad}
const PRACH=[.72,.58,.42],KOUR=[.42,.39,.37],JISK=[1,.72,.3],OHEN=[1,.5,.16];
const daleko=(x,z)=>Math.hypot(x-cam.position.x,z-cam.position.z);
function prach(x,y,z,n,sp=1.4,vel=.35,c=PRACH,a=.5){if(daleko(x,z)>110)return;for(let i=0;i<n;i++)castice(x+rnd(-.1,.1),y+rnd(.1),z+rnd(-.1,.1),rnd(-1,1)*sp,rnd(.2,1)*sp,rnd(-1,1)*sp,rnd(.45,1),vel*rnd(.6,1.2),vel*2.2,.6,2.4,c,a,0)}
function jiskry(x,y,z,n,sp=5,c=JISK){if(daleko(x,z)>110)return;for(let i=0;i<n;i++)castice(x,y,z,rnd(-1,1)*sp,rnd(-.2,1)*sp,rnd(-1,1)*sp,rnd(.12,.36),.055,0,12,.6,c,1,1)}
function zablesk(x,y,z,d,s=1){if(daleko(x,z)>150)return;for(let i=0;i<3;i++)castice(x+d.x*i*.09,y+d.y*i*.09,z+d.z*i*.09,d.x*2,d.y*2,d.z*2,.055,(.34-.08*i)*s,0,0,0,OHEN,1,1);castice(x+d.x*.2,y+d.y*.2,z+d.z*.2,d.x*1.6,.5+d.y,d.z*1.6,.5,.16*s,.7*s,-.4,2,KOUR,.26,0)}
const trg=new T.CylinderGeometry(.011,.011,1,4);trg.rotateX(PI/2);trg.translate(0,0,.5);const stopy=Array.from({length:40},()=>{const m=new T.Mesh(trg,new T.MeshBasicMaterial({color:0xffdf9a,transparent:true,opacity:.75,blending:T.AdditiveBlending,depthWrite:false}));m.visible=false;m.d=new T.Vector3();m.a=new T.Vector3();scene.add(m);return m});let ti=0;
function tracer(a,b,l=5){const m=stopy[ti++%40];m.a.copy(a);m.d.subVectors(b,a);m.len=m.d.length();if(m.len<1.5)return;m.d.divideScalar(m.len);m.p=rnd(1.5);m.dl=l;m.lookAt(0,0,0);m.position.copy(a);m.lookAt(b);m.visible=true;stopa(m)}
function stopa(m){const z=Math.min(m.len,m.p),k=Math.min(m.len,m.p+m.dl);m.position.copy(m.a).addScaledVector(m.d,z);m.scale.set(1,1,Math.max(.01,k-z));if(z>=m.len)m.visible=false}
const zar=Array.from({length:3},()=>{const l=new T.PointLight(0xffa04a,0,26,1.6);l.t=0;scene.add(l);return l});let zi=0;
function bilyZablesk(x,y,z){const B=[1,.99,.94];castice(x,y+.3,z,0,0,0,.2,4,26,0,0,B,1,1);castice(x,y+.3,z,0,0,0,.34,2.4,9,0,0,B,1,1);jiskry(x,y+.2,z,30,11,B);for(let i=0;i<9;i++)castice(x,y+.2,z,rnd(-1,1)*2.2,rnd(.2,1.4),rnd(-1,1)*2.2,rnd(.8,1.6),.7,1.7,-.3,2.2,[.92,.92,.9],.4,0);const l=zar[zi++%3];l.color.set(0xfffaf0);l.position.set(x,y+1.2,z);l.t=.4}
function vybuch(x,y,z,r){const k=r/5;for(let i=0;i<30;i++)castice(x,y+.4,z,rnd(-1,1)*8*k,rnd(0,1.2)*7*k,rnd(-1,1)*8*k,rnd(.22,.5),1.5*k,3*k,0,5,i%3?OHEN:[1,.78,.4],.9,1);for(let i=0;i<26;i++)castice(x+rnd(-.6,.6),y+rnd(.8),z+rnd(-.6,.6),rnd(-1,1)*5*k,rnd(.3,1.3)*4*k,rnd(-1,1)*5*k,rnd(1.1,2.5),1.1*k,2.4*k,-.5,2.2,[.27,.24,.22],.62,0);for(let i=0;i<16;i++)castice(x,y+.1,z,Math.sin(i*.4)*9*k,rnd(.4,1.2),Math.cos(i*.4)*9*k,rnd(.7,1.4),.8*k,2.6*k,0,3.4,PRACH,.5,0);jiskry(x,y+.4,z,26,13,JISK);const l=zar[zi++%3];l.color.set(0xffa04a);l.position.set(x,y+1.4,z);l.t=.34}
/* kouř, pára a ohně z mapy */
let paryT=0;function dymy(dt){if((paryT-=dt)>0)return;paryT=S.set.gfx?.07:.14;for(const p of pary){const d=daleko(p.x,p.z);if(p.sopka){if(Math.random()<.5)castice(p.x+rnd(-14,14),p.y,p.z+rnd(-14,14),rnd(1,4),rnd(5,9),rnd(-1,1),rnd(5,8),rnd(14,22),7,-.5,.2,[.3,.28,.28],.4,0);continue}if(d>75)continue;
  if(p.ohen){castice(p.x+rnd(-.14,.14),p.y,p.z+rnd(-.14,.14),rnd(-.2,.2),rnd(.8,1.7),rnd(-.2,.2),rnd(.3,.6),rnd(.25,.42),-.3,-.6,.6,OHEN,.8,1);if(Math.random()<.3)castice(p.x,p.y+.6,p.z,rnd(-.2,.3),rnd(.7,1.2),rnd(-.2,.2),rnd(1.4,2.4),.2,.5,-.2,.4,KOUR,.24,0)}
  else if(p.pad){if(d<60)castice(p.x+rnd(-.5,.5),p.y,p.z+rnd(-.8,.8),rnd(-1.2,.6),rnd(.8,2),rnd(-.8,.8),rnd(.8,1.5),rnd(.5,.9),1.2,.6,1,[.86,.92,.94],.3,0)}
  else if(p.kour){if(Math.random()<.6)castice(p.x+rnd(-.3,.3),p.y,p.z+rnd(-.3,.3),rnd(.1,.6),rnd(1,1.8),rnd(-.2,.2),rnd(2.5,4),.5,.9,-.2,.2,[.2,.19,.18],.42,0)}
  else if(p.sila){castice(p.x+rnd(-.8,.8),p.y,p.z+rnd(-.8,.8),rnd(-.2,.2),rnd(6,9),rnd(-.2,.2),rnd(.4,.7),.22,.7,0,.6,[.9,.9,.92],.28,0)}
  else if(Math.random()<.7)castice(p.x+rnd(-.12,.12),p.y,p.z+rnd(-.12,.12),rnd(-.1,.4),rnd(1.1,2),rnd(-.2,.2),rnd(1.6,2.8),.3,.8,-.1,.4,[.88,.88,.9],.3,0)}}
/* bouře: čtyři stěny kolem zóny */
const bourM=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t:{value:0},a:{value:new T.Color()},b:{value:new T.Color()},r:{value:100},bl:{value:new T.Vector2()},ml:{value:new T.Color()},al:{value:1}},vertexShader:'varying vec3 p;varying vec2 u;void main(){u=uv;vec4 q=modelMatrix*vec4(position,1.);p=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:`varying vec3 p;varying vec2 u;uniform float t,r;uniform vec3 a,b;uniform vec2 bl;uniform vec3 ml;uniform float al;
float h(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float z(float y,float s){float i=floor(y);return mix(h(vec2(i,s)),h(vec2(i+1.,s)),y-i)-.5;}
void main(){float k=max(6.,floor(r*.45)),x=u.x*k,d=distance(p,cameraPosition);vec2 q=vec2(mod(x+t*.07,k)*1.6,p.y*.085);
// valící se mraky: velké chuchvalce zkroucené jemnějšími proudy nahoru
vec2 w=vec2(n(q*1.7+vec2(0.,-t*.35)),n(q*1.7+vec2(31.,-t*.25)));q+=(w-.5)*.7;q=mat2(.82,.57,-.57,.82)*q;
float s0=n(q-vec2(0.,t*.3)),s1=n(q*2.3-vec2(3.,t*.7)),s=s0*.46+s1*.28+n(q*5.1-vec2(9.,t*1.3))*.16+n(q*11.-vec2(5.,t*2.))*.1,hrb=p.y+(s0*.7+s1*.3-.5)*62.,v=1.-smoothstep(44.,98.,hrb);
float zem=exp(-max(0.,p.y-.5)/(1.6+7.*w.x*w.x)),zar=smoothstep(.46,.86,s);
float o=max((.74+.24*smoothstep(.3,.6,s))*v,zem*.9);
vec3 c=mix(a*(.45+1.3*s),b,zar*.62);c=mix(c,b*1.2,zem*(.62+.22*sin(t*3.+x*2.)));
// blesk: občas v některém poli, klikatá dráha s jemnou září kolem
if(bl.y>.01){float e=floor(x),f=fract(x),j=step(.84,h(vec2(e,bl.x))),g=abs(f-.5-z(p.y*.11,bl.x+e)*.7-z(p.y*.37,bl.x-e)*.2);float l=(smoothstep(.02,.004,g)+smoothstep(.22,0.,g)*.35)*j*bl.y;c+=b*bl.y*.14*s;c=mix(c,vec3(1.,.97,.88),clamp(l,0.,1.));o=max(o,l*v);}
c=mix(c,ml,smoothstep(120.,620.,d)*.62);o*=smoothstep(.5,4.,d)*(1.-smoothstep(300.,760.,d)*.5)*al;gl_FragColor=vec4(c,clamp(o,0.,.95));
#include <colorspace_fragment>
}`});
const boure=new T.Mesh(new T.CylinderGeometry(Math.SQRT2,Math.SQRT2,130,4,1,true).rotateY(PI/4),bourM);boure.visible=false;boure.renderOrder=4;boure.frustumCulled=false;scene.add(boure);
// svislý paprsek nad místem na mapě: značka hráče a zlatá truhla
const sloupG=(()=>{const g=new T.CylinderGeometry(.5,.5,1,12,1,true);g.translate(0,.5,0);return g})(),svetSloup=(c,o)=>{const m=new T.Mesh(sloupG,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{c:{value:new T.Color(c)},o:{value:o}},vertexShader:'varying float y;void main(){y=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float y;uniform vec3 c;uniform float o;void main(){gl_FragColor=vec4(c,o*pow(1.-y,1.4));}'}));m.visible=false;m.renderOrder=4;scene.add(m);return m};
const paprsek=svetSloup(0x59e0cf,.55);
const fls=[],_fp=new T.Vector3();// e = u koho se text drží; když uteče nebo spadne, jde text s ním
function float(x,y,z,txt,col,e){if(fls.length>14){const f=fls.shift();f.d.remove()}const d=document.createElement('div');d.className='fl';d.textContent=txt;d.style.color=col;if(e&&!e.me)d.classList.add(cisloS>0?'vp':'vl');$('fls').append(d);fls.push({d,p:new T.Vector3(x,y,z),l:e?1:.8,e,ox:e?x-e.x:0,oy:e?y-e.y:0,oz:e?z-e.z:0,v:0})}
function fx(dt){for(let i=0;i<NP;i++){const p=cast[i],j=i*3;if(p.l>0){p.l-=dt;const o=Math.max(0,1-p.o*dt);p.vx*=o;p.vz*=o;p.vy=p.vy*o-p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.s+=p.r*dt;const f=Math.max(0,p.l/p.m);cpA[j]=p.x;cpA[j+1]=p.y;cpA[j+2]=p.z;ccA[i*4]=p.c[0];ccA[i*4+1]=p.c[1];ccA[i*4+2]=p.c[2];ccA[i*4+3]=p.a*Math.min(1,f*1.6)*(p.m>1&&!p.ad?Math.min(1,(1-f)*5):1);csA[i*2]=p.s;csA[i*2+1]=p.ad}else if(csA[i*2]){csA[i*2]=0;ccA[i*4+3]=0}}
 cg.attributes.position.needsUpdate=cg.attributes.bar.needsUpdate=cg.attributes.vel.needsUpdate=true;cm.uniforms.k.value=R.domElement.height/(2*Math.tan(cam.fov*PI/360));
 for(const m of stopy)if(m.visible){m.p+=dt*240;stopa(m)}for(const l of zar){l.t=Math.max(0,l.t-dt);l.intensity=l.t*l.t*1700}
 for(let i=fls.length;i--;){const f=fls[i];f.l-=dt;if(f.e){f.v+=dt*.55;const e=f.e;f.p.set(e.x+f.ox,e.y+f.oy+f.v,e.z+f.oz)}else f.p.y+=dt*1.1;if(f.l<=0){f.d.remove();fls.splice(i,1);continue}_fp.copy(f.p).project(cam);f.d.style.display=_fp.z>1?'none':'';f.d.style.left=(_fp.x*.5+.5)*W0+'px';f.d.style.top=(-_fp.y*.5+.5)*H0+'px';f.d.style.opacity=Math.min(1,f.l*3)}}
