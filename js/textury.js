'use strict';
/* Povrchy (písek, dřevo, skála…) se počítají při startu, nic se nestahuje. */
const cv=$('c'),R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.CustomToneMapping;
// vlastní podání barev: syté, světlé, s měkkým koncem ve světlech a stíny do modra
T.ShaderChunk.tonemapping_pars_fragment=T.ShaderChunk.tonemapping_pars_fragment.replace(/vec3 CustomToneMapping\(\s*vec3 color\s*\)\s*{[^}]*}/,`vec3 CustomToneMapping(vec3 color){vec3 c=color*toneMappingExposure;float l=dot(c,vec3(.2126,.7152,.0722));c=max(mix(vec3(l),c,1.24),0.);c=mix(c*vec3(.96,.99,1.07),c,smoothstep(0.,.3,l));c=min(c*(1.+c*.18)/(.64+c*.74),1.);return clamp(c*c*(3.-2.*c)*.3+c*.7,0.,1.);}`);
R.toneMappingExposure=1.02;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.08,1400);
scene.fog=new T.Fog(0xd9c3a3,70,560);
const SMER=new T.Vector3(.52,.56,.42).normalize(); // odkud svítí slunce (každá mapa si nastaví svoje)

function sumPole(n,px,py,okt,sd){const o=new Float32Array(n*n);let a=1,s=0,r=sd;const rn=()=>{r=(r*16807)%2147483647;return r/2147483647};
 for(let k=0;k<okt&&px<=n&&py<=n;k++){const L=new Float32Array(px*py);for(let i=0;i<L.length;i++)L[i]=rn();
  const x0=new Int32Array(n),x1=new Int32Array(n),fx=new Float32Array(n);for(let x=0;x<n;x++){const u=x/n*px,i=u|0,f=u-i;x0[x]=i;x1[x]=(i+1)%px;fx[x]=f*f*(3-2*f)}
  for(let y=0;y<n;y++){const v=y/n*py,j=v|0,g=v-j,f=g*g*(3-2*g),r0=j*px,r1=((j+1)%py)*px;for(let x=0;x<n;x++){const p=L[r0+x0[x]],q=L[r0+x1[x]],c=L[r1+x0[x]],d=L[r1+x1[x]],t=p+(q-p)*fx[x],b=c+(d-c)*fx[x];o[y*n+x]+=a*(t+(b-t)*f)}}
  s+=a;a*=.5;px*=2;py*=2}
 for(let i=0;i<o.length;i++)o[i]/=s;return o}
// malba: rozbije šum na plošky jako tahy štětcem (Kuwaharův filtr přes součtové tabulky)
function malba(D,n,r){const M=n+2*r,W=M+1,S=[0,1,2,3].map(()=>new Float64Array(W*W));for(let y=0;y<M;y++){let a=0,b=0,c=0,q=0;const Y=((y-r+n)%n)*n;for(let x=0;x<M;x++){const i=(Y+(x-r+n)%n)*4,R0=D[i],G0=D[i+1],B0=D[i+2],l=R0*.3+G0*.59+B0*.11;a+=R0;b+=G0;c+=B0;q+=l*l;const o=(y+1)*W+x+1,u=o-W;S[0][o]=S[0][u]+a;S[1][o]=S[1][u]+b;S[2][o]=S[2][u]+c;S[3][o]=S[3][u]+q}}
 const N=(r+1)*(r+1),d=r+1;for(let y=0;y<n;y++)for(let x=0;x<n;x++){let nej=1e18,A=0,B=0,C=0;for(let k=0;k<4;k++){const o=(y+(k>1?r:0))*W+x+(k&1?r:0),p=o+d,s=o+d*W,t=s+d,a=(S[0][t]-S[0][p]-S[0][s]+S[0][o])/N,b=(S[1][t]-S[1][p]-S[1][s]+S[1][o])/N,c=(S[2][t]-S[2][p]-S[2][s]+S[2][o])/N,l=a*.3+b*.59+c*.11,v=(S[3][t]-S[3][p]-S[3][s]+S[3][o])/N-l*l;if(v<nej){nej=v;A=a;B=b;C=c}}const i=(y*n+x)*4;D[i]=A;D[i+1]=B;D[i+2]=C}}
function textura(n,barva,v,sila,tah=n>256?5:3){if(barva)sila*=.5;const mk=(d,srgb)=>{const c=document.createElement('canvas');c.width=c.height=n;c.getContext('2d').putImageData(d,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=6;if(srgb)t.colorSpace=T.SRGBColorSpace;return t};
 const a=new ImageData(n,n),b=new ImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,c=barva?barva(i,x,y):[255,255,255];a.data.set([c[0],c[1],c[2],255],i*4);
  const dx=(v[y*n+(x+n-1)%n]-v[y*n+(x+1)%n])*sila,dy=(v[((y+1)%n)*n+x]-v[((y+n-1)%n)*n+x])*sila,l=1/Math.hypot(dx,dy,1);b.data.set([dx*l*127+128,dy*l*127+128,l*127+128,255],i*4)}
 if(barva&&tah){malba(a.data,n,tah);malba(b.data,n,tah>3?3:2)}
 return{map:barva?mk(a,1):null,normalMap:mk(b)}}
const TX={};
function texPisek(){const n=512,a=sumPole(n,4,4,6,11),b=sumPole(n,64,64,3,5),h=new Float32Array(n*n);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x;h[i]=(.5+.5*Math.sin(y/n*PI*2*16+a[i]*22))*.32*hladce(.42,.62,a[i])+b[i]*.4}
 const kam=new Float32Array(n*n);let r=99;const rn=()=>{r=(r*16807)%2147483647;return r/2147483647};for(let k=0;k<130;k++){const cx=rn()*n|0,cy=rn()*n|0,q=1.5+rn()*rn()*6;for(let y=-q|0;y<=q;y++)for(let x=-q|0;x<=q;x++){const d=(x*x+y*y)/q/q;if(d<1){const i=((cy+y+n)%n)*n+(cx+x+n)%n;kam[i]=Math.max(kam[i],Math.sqrt(1-d))}}}
 for(let i=0;i<h.length;i++)h[i]+=kam[i]*.9;
 TX.pisek=textura(n,i=>{const s=.72+.3*a[i]+.22*(b[i]-.5),k=kam[i];return[lerp(240*s,176,k*.6),lerp(214*s,150,k*.6),lerp(176*s,126,k*.6)]},h,2.6)}
function texDrevo(){const n=512,g=sumPole(n,64,2,4,21),m=sumPole(n,4,6,4,8),h=new Float32Array(n*n),t=[.92,1.05,.86,1,1.08,.9,1.02,.95];
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const f=x%64,e=Math.min(f,63-f);h[y*n+x]=(e<2?-.9:e<4?-.25:0)+g[y*n+((x+(x>>6)*37)%n)]*.45}
 TX.drevo=textura(n,(i,x,y)=>{const k=x>>6,f=x%64,e=Math.min(f,63-f),G=g[((y+k*97)%n)*n+((x+k*37)%n)],s=(.5+.62*G)*t[k]*(.8+.4*m[i])*(e<2?.28:e<3?.7:1),hr=(y%256>18&&y%256<23&&(f>10&&f<14||f>50&&f<54))?.4:1;return[232*s*hr,214*s*hr,192*s*hr]},h,3.2)}
function texSkala(){const n=512,a=sumPole(n,3,3,6,31),b=sumPole(n,16,16,5,41),c=sumPole(n,5,2,5,77),h=new Float32Array(n*n),v=new Float32Array(n*n);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,q=y/n+(a[i]-.5)*.22,s=.5+.3*Math.sin(q*PI*2*5)+.2*Math.sin(q*PI*2*13+c[i]*6);v[i]=s;const p=Math.abs(c[i]-.5)*2,sp=1-hladce(0,.05,p);h[i]=s*.8+b[i]*1.3+a[i]*1.6-sp*.5}
 TX.skala=textura(n,i=>{const s=.6+.3*(b[i]-.5)*1.4+.5*(a[i]-.3)*.7+.12*v[i],k=v[i];return[lerp(226,240,k)*s,lerp(202,222,k)*s,lerp(180,202,k)*s]},h,2.8)}
function texOmitka(){const n=256,a=sumPole(n,6,6,6,51);TX.omitka=textura(n,i=>{const s=.66+.5*a[i];return[238*s,232*s,222*s]},a,2.4)}
function texLatka(){const n=256,a=sumPole(n,5,3,4,61),b=sumPole(n,64,64,2,3),c=sumPole(n,3,3,5,19),h=new Float32Array(n*n);for(let i=0;i<h.length;i++)h[i]=a[i]*2.6+b[i]*.14;TX.latka=textura(n,i=>{const s=255*clamp(.62+.42*c[i]+.3*(a[i]-.5)+.12*(b[i]-.5),.3,1);return[s,s*.985,s*.96]},h,2)}
function texTrava(){const mk=(f)=>{const c=document.createElement('canvas');c.width=c.height=128;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};let r=7;const rn=(a,b)=>{r=(r*16807)%2147483647;return a+(b-a)*r/2147483647};
 TX.trava=mk(g=>{for(let k=0;k<2;k++)for(let i=0;i<(k?26:20);i++){const x0=(k?64:0),x=x0+rn(16,48),s=rn(-24,24)*(k?1.1:1),h=k?rn(40,96):rn(56,116),w=k?rn(4,7):rn(3,5),G=g.createLinearGradient(0,128,0,128-h),j=rn(-14,14);G.addColorStop(0,k?`rgb(${62+j|0},${96+j|0},50)`:`rgb(${150+j|0},${112+j|0},58)`);G.addColorStop(1,k?`rgb(${168+j|0},${208+j|0},92)`:`rgb(${250+j*.3|0},${216+j|0},118)`);g.fillStyle=G;const tx=clamp(x+s,x0+2,x0+62);g.beginPath();g.moveTo(x-w/2,128);g.quadraticCurveTo(x-w/2+s*.2,128-h*.6,tx,128-h);g.quadraticCurveTo(x+w/2+s*.2,128-h*.55,x+w/2,128);g.fill()}})}
/* ---------- povrchy džungle ---------- */
function texHlina(){const n=512,a=sumPole(n,4,4,6,13),b=sumPole(n,40,40,4,9),h=new Float32Array(n*n),l=new Float32Array(n*n);let r=57;const rn=()=>{r=(r*16807)%2147483647;return r/2147483647};
 for(let k=0;k<900;k++){const cx=rn()*n,cy=rn()*n,u=rn()*6.3,d=5+rn()*9,w=d*(.28+rn()*.2),c=Math.cos(u),s=Math.sin(u),t=.35+rn()*.65;for(let y=-d|0;y<=d;y++)for(let x=-d|0;x<=d;x++){const p=(x*c+y*s)/d,q=(-x*s+y*c)/w;if(p*p+q*q<1-Math.abs(p)*.4){const i=((cy+y+n|0)%n)*n+(cx+x+n|0)%n;l[i]=t*(Math.abs(q)<.12?.6:1)}}}
 for(let i=0;i<h.length;i++)h[i]=a[i]*.9+b[i]*.5+l[i]*.3;
 TX.hlina=textura(n,i=>{const s=.62+.5*a[i]+.35*(b[i]-.5),t=l[i];return t?[lerp(150*s,196*t,.75),lerp(150*s,170*t,.75),lerp(96*s,92*t,.75)]:[176*s,180*s,122*s]},h,3)}
function texList(){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');let r=31;const rn=(a=0,b=1)=>{r=(r*16807)%2147483647;return a+(b-a)*r/2147483647};
 const list=(x,y,u,d,w,b)=>{g.save();g.translate(x,y);g.rotate(u);g.fillStyle=b;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(d*.45,-w,d,0);g.quadraticCurveTo(d*.45,w,0,0);g.fill();g.strokeStyle='rgba(235,245,190,.35)';g.lineWidth=1;g.beginPath();g.moveTo(0,0);g.lineTo(d*.9,0);g.stroke();g.restore()},zel=(l,s=1)=>`rgb(${(70+l*112)*s|0},${(122+l*104)*s|0},${(54+l*38)*s|0})`;
 const ram=(q,f)=>{g.save();g.beginPath();g.rect((q%2)*256+2,(q>>1)*256+2,252,252);g.clip();g.translate((q%2)*256,(q>>1)*256);f();g.restore()};
 ram(0,()=>{g.strokeStyle='#5a4a30';g.lineWidth=3;for(let i=0;i<9;i++){const a=rn(0,6.3);g.beginPath();g.moveTo(128,128);g.lineTo(128+Math.cos(a)*95,128+Math.sin(a)*95);g.stroke()}for(let i=0;i<120;i++){const l=i/120,a=rn(0,6.3),d=Math.sqrt(rn())*92*(1-l*.18);list(128+Math.cos(a)*d,128+Math.sin(a)*d,a+rn(-.8,.8),rn(30,48),rn(14,21),zel(l*rn(.75,1),.62+l*.42))}});
 ram(1,()=>{g.strokeStyle='#8a9a4a';g.lineWidth=6;g.beginPath();g.moveTo(128,254);g.lineTo(128,6);g.stroke();for(let i=0;i<46;i++){const t=i/45,y=250-t*240,d=(t<.12?t/.12*.6+.4:1)*(1-t*t*.72)*122;for(const q of[-1,1])list(128,y,q>0?-.42-t*.4:PI+.42+t*.4,d,11,zel(rn(.2,.9),.8+t*.25))}});
 ram(2,()=>{for(let i=0;i<44;i++){const x=rn(88,168),s=rn(-100,100),h=rn(80,244),l=rn();g.strokeStyle=zel(l,.6+l*.45);g.lineWidth=rn(7,13);g.lineCap='round';g.beginPath();g.moveTo(x,256);g.quadraticCurveTo(x+s*.15,256-h*.7,clamp(x+s,8,248),256-h);g.stroke()}});
 ram(3,()=>{for(let i=0;i<15;i++){const x=rn(16,240),h=rn(110,250);g.strokeStyle='#55602e';g.lineWidth=2.5;g.beginPath();g.moveTo(x,0);g.quadraticCurveTo(x+rn(-14,14),h/2,x+rn(-8,8),h);g.stroke();for(let y=6;y<h;y+=9)list(x,y,rn(.4,2.7),rn(18,30),rn(9,14),zel(rn(),.62+rn()*.4))}});
 const d=g.getImageData(0,0,512,512),D=d.data;for(let i=0;i<D.length;i+=4)if(D[i+3]<8){D[i]=96;D[i+1]=118;D[i+2]=52}g.putImageData(d,0,0);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function texVlnky(){const n=256,a=sumPole(n,6,6,5,71);return textura(n,null,a,7).normalMap}
function texProud(){const n=256,a=sumPole(n,28,3,4,17),c=document.createElement('canvas');c.width=c.height=n;const d=new ImageData(n,n);for(let i=0;i<n*n;i++){const v=clamp((a[i]-.3)*2.1,0,1);d.data.set([255,255,255,60+v*195],i*4)}c.getContext('2d').putImageData(d,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t}

/* ---------- povrchy města ---------- */
function texAsfalt(){const n=512,a=sumPole(n,5,5,5,23),b=sumPole(n,128,128,2,3),c=sumPole(n,3,3,6,81),h=new Float32Array(n*n),t=new Float32Array(n*n);for(let i=0;i<h.length;i++){t[i]=1-hladce(0,.018,Math.abs(c[i]-.5));h[i]=b[i]*.5-t[i]*.5}TX.asfalt=textura(n,i=>{const s=(.74+.3*(a[i]-.5)+.42*(b[i]-.5))*(1-t[i]*.35);return[240*s,232*s,222*s]},h,2)}
// 8 × 8 oken na dílek, některá svítí
function fasada(druh){const n=512,C=64,b=sumPole(n,5,5,5,druh*17+3),e=sumPole(n,64,64,3,druh+2),v=new Float32Array(n*n),sv=new Uint8ClampedArray(n*n*4),hs=(x,y)=>{const q=Math.sin(x*127.1+y*311.7+druh*74.7)*43758.5;return q-Math.floor(q)};
 const okno=druh===0?[2,2,62,62]:druh===1?[17,14,47,52]:druh===2?[20,8,44,54]:[1,20,63,50];
 const t=textura(n,(i,x,y)=>{const cx=x>>6,cy=y>>6,fx=x&63,fy=y&63,h=hs(cx,cy),ram=2.5;const vO=fx>=okno[0]&&fx<okno[2]&&fy>=okno[1]&&fy<okno[3],kr=Math.min(fx-okno[0],okno[2]-1-fx,fy-okno[1],okno[3]-1-fy),stred=druh===0?0:druh===3?(fx%21<2):Math.abs(fx-31.5)<1.2||Math.abs(fy-(okno[1]+okno[3])/2)<1.2;
   if(vO&&kr>=ram&&!stred){v[i]=-.6;const g=(fy-okno[1])/(okno[3]-okno[1]),l=h>.8;if(l){const k=(.55+.45*hs(cx+9,cy))*(1-.35*g);sv.set([255*k,(200+30*h)*k,(120+90*hs(cy,cx))*k,255],i*4)}const s=.8+.5*hs(cy+3,cx)-.35*g+.25*(b[i]-.5);return druh===0?[66*s,98*s,122*s]:[62*s,76*s,90*s]}
   if(vO){v[i]=.1;return druh===0?[120,128,134]:druh===3?[190,192,194]:[226,220,206]}
   if(druh===1){const r=fy>>3,sp=fy%8<1||((fx+(r%2)*8)%16)<1,s=(sp?.72:.86+.22*hs(x>>4,y>>3))*(.82+.36*b[i]);v[i]=sp?-.12:.1+e[i]*.1;return fy>=okno[3]&&fy<okno[3]+5&&fx>13&&fx<51?[232,224,208]:[236*s,226*s,218*s]}
   if(druh===2){const p=fx<8||fx>56,s=(p?1:.84)*(.8+.36*b[i])*(fy%32<1?.8:1);v[i]=p?.35:0;return[238*s,230*s,214*s]}
   const s=(.86+.26*b[i])*(fy===20||fy===50?.7:1);v[i]=.2;return[232*s,232*s,230*s]},v,druh?2.2:1,2);
 const c=document.createElement('canvas');c.width=c.height=n;const D=new ImageData(sv,n,n);for(let i=3;i<sv.length;i+=4)sv[i]=255;c.getContext('2d').putImageData(D,0,0);const q=new T.CanvasTexture(c);q.wrapS=q.wrapT=T.RepeatWrapping;q.colorSpace=T.SRGBColorSpace;q.anisotropy=4;return{...t,svit:q}}

/* obloha: pro každou mapu se jednou vykreslí do krychle a osvětluje i celou scénu */
let nebeRT=null,nebeEnv=null;
// pozadí: jeden trojúhelník přes celou obrazovku, směr pohledu se dopočítá z kamery
const nebeM=new T.ShaderMaterial({depthWrite:false,depthTest:false,uniforms:{t:{value:null},bo:{value:new T.Vector4()}},vertexShader:'varying vec3 v;void main(){vec4 q=inverse(projectionMatrix)*vec4(position.xy,1.,1.);v=transpose(mat3(viewMatrix))*(q.xyz/q.w);gl_Position=vec4(position.xy,1.,1.);}',fragmentShader:'varying vec3 v;uniform samplerCube t;uniform vec4 bo;void main(){vec3 d=normalize(v);gl_FragColor=vec4(mix(textureCube(t,d).rgb,bo.rgb*(1.-.55*smoothstep(0.,.7,d.y)),bo.w),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));const q=new T.Mesh(g,nebeM);q.frustumCulled=false;q.renderOrder=-1000;q.matrixAutoUpdate=false;scene.add(q)}
function obloha(o){SMER.set(...o.smer).normalize();const vel=S.set.gfx?1024:512,rt=new T.WebGLCubeRenderTarget(vel,{generateMipmaps:false}),s=new T.Scene(),v3=a=>({value:new T.Vector3(...a)}),m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{sl:{value:SMER},ob:v3(o.obzor),st:v3(o.stred),ze:v3(o.zenit),za:v3(o.zare),mt:v3(o.mrakT),ms:v3(o.mrakS),zm:v3(o.zem),mr:v3(o.mraky)},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 v;uniform vec3 sl,ob,st,ze,za,mt,ms,zm,mr;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n(p);p=p*2.03+17.1;a*=.5;}return s;}
void main(){vec3 d=normalize(v);float y=max(d.y,0.),c=max(dot(d,sl),0.);
vec3 k=mix(ob,st,smoothstep(0.,.2,y));k=mix(k,ze,smoothstep(.12,.85,y));
k+=za*(pow(c,5.)*.14+pow(c,40.)*.22+smoothstep(.9988,.9992,c)*2.2);
if(d.y>-.02){float el=asin(clamp(d.y,-1.,1.));
 float ri=fb(vec2(d.x*7.+d.z*3.,d.y*16.))-.5;float pr=smoothstep(.56,.72,fb(vec2(d.x*1.3+d.z*.5,d.z*4.-d.x*1.4)/(d.y+.3)*1.3))*smoothstep(.1,.3,d.y)*(1.-smoothstep(.6,.95,d.y));k=mix(k,ms,pr*.22*mr.z);
 for(int i=0;i<20;i++){float g=float(i),h1=h(vec2(g,1.7)),h2=h(vec2(g,5.3)),h3=h(vec2(g,9.1));float ca=(g+h1*.7)/20.*6.2832,ba=.045+h2*h2*.3,sz=(.055+.085*h3)*mr.x*2.;vec2 cd=vec2(sin(ca),cos(ca));if(dot(d.xz,cd)<0.)continue;float dx=d.x*cd.y-d.z*cd.x;float dy=el-ba;if(abs(dx)>sz*2.6||dy<-sz*.35||dy>sz*2.)continue;
  float zz=0.;vec3 N=vec3(0.);for(int j=0;j<8;j++){float u=(float(j)+.5)/8.,o=h(vec2(g*3.1+float(j),2.2)),r=sz*(.34+.62*sin(u*3.1416))*(.72+.5*o);vec2 q=vec2(dx-(u-.5)*3.9*sz,dy-r*.42*(.6+o))+ri*sz*.34;float w=r*r-dot(q,q);if(w>zz){zz=w;N=vec3(q,sqrt(w))/r;}}
  float ma=smoothstep(0.,sz*sz*.05,zz)*smoothstep(-sz*.12,sz*.04,dy+ri*sz*.25);if(ma>0.){float s0=sl.x*cd.y-sl.z*cd.x;vec3 L=normalize(vec3(s0*.9,.75,.45));float sv=smoothstep(-.25,.55,dot(N,L))*.75+.25*smoothstep(0.,sz*1.1,dy);vec3 bv=mix(mt,ms,sv);k=mix(k,mix(bv,k,.12+.3*(1.-smoothstep(.03,.16,ba))),ma*mr.z);}}}
if(d.y<0.)k=mix(ob,zm,smoothstep(0.,-.12,d.y));
gl_FragColor=vec4(k,1.);}`});
 const kr=new T.Mesh(new T.BoxGeometry(10,10,10),m);s.add(kr);new T.CubeCamera(.1,50,rt).update(R,s);nebeM.uniforms.t.value=rt.texture;const pg=new T.PMREMGenerator(R),env=pg.fromCubemap(rt.texture);scene.environment=env.texture;pg.dispose();kr.geometry.dispose();m.dispose();nebeRT?.dispose();nebeEnv?.dispose();nebeRT=rt;nebeEnv=env;
 sun.color.set(o.slunce[0]);sun.intensity=o.slunce[1];hemi.color.set(o.hemi[0]);hemi.groundColor.set(o.hemi[1]);hemi.intensity=o.hemi[2];scene.fog.color.set(o.mlha[0]);scene.fog.near=o.mlha[1];scene.fog.far=o.mlha[2];R.toneMappingExposure=o.exp||1.02}
const hemi=new T.HemisphereLight(0xdfeaf5,0xa89072,.42),sun=new T.DirectionalLight(0xffe9cb,3.15);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-46,right:46,top:46,bottom:-46,near:1,far:190});sun.shadow.bias=-.0004;sun.shadow.normalBias=.05;scene.add(hemi,sun,sun.target);
// stín jede s hráčem po celých bodech, aby neblikal
const _sv=new T.Vector3();function stinNa(x,y,z){const k=92/sun.shadow.mapSize.x,q=sun.quaternion;_sv.set(x,y,z);sun.position.copy(SMER).multiplyScalar(95).add(_sv);sun.target.position.copy(_sv);sun.target.updateMatrixWorld();sun.updateMatrixWorld();const c=sun.shadow.camera;c.position.copy(sun.position);c.lookAt(sun.target.position);const a=_sv.applyQuaternion(c.quaternion.clone().invert()),dx=Math.round(a.x/k)*k-a.x,dy=Math.round(a.y/k)*k-a.y,o=new T.Vector3(dx,dy,0).applyQuaternion(c.quaternion);sun.position.add(o);sun.target.position.add(o);sun.target.updateMatrixWorld()}
