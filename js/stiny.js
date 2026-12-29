'use strict';
/* Stíny, které nic nestojí: slunce se nehýbe, tak jsou stíny domů, stromů a skal spočítané dopředu v jednom obrázku pro celou mapu
   (vyrábí ho t2/stiny_gen.js) a položí se na zem. Postavy mají jednoduchý stín pod nohama a tráva s listím se vlní ve větru. */
const STU=(()=>{const bila=new T.DataTexture(new Uint8Array([255]),1,1,T.RedFormat);bila.needsUpdate=true;return{bila,m:{value:bila},v:{value:null},o:{value:new T.Vector4(0,0,-2,-1)},t:{value:0},k:{value:400}}})();
// na zemi platí stín z obrázku celý, na nízkých věcech u země slábne s výškou; kde kreslí stíny karta naživo, obrázek ustoupí
// síla stínu se počítá ve vrcholech, takže v bodech obrazu zbude jedno čtení obrázku (a na vysokých věcech žádné)
const stinuj=(s,zem,vitr)=>{s.uniforms.stM=STU.m;s.uniforms.stO=STU.o;s.uniforms.stV=STU.v;s.uniforms.stT=STU.t;s.uniforms.stK=STU.k;
 s.vertexShader=`varying vec3 stP;uniform vec4 stO;uniform float stK;${zem?'':'uniform sampler2D stV;'}${vitr?'uniform float stT;':''}\n`+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
{vec3 q=(modelMatrix*vec4(transformed,1.)).xyz;vec2 u=q.xz/${(DOSAH*2).toFixed(1)}+.5,k=abs(q.xz-stO.xy);stP=vec3(u,smoothstep(stO.z,stO.w,max(k.x,k.y))*(1.-smoothstep(stK*.75,stK,distance(q,cameraPosition))));${zem?'':'stP.z*=clamp(1.4-(q.y-textureLod(stV,u,0.).r)*1.5,-9.,1.);'}
${vitr?`float a=stT*1.7+q.x*.35+q.z*.28,b=sin(a)+.5*sin(a*2.3+q.y);transformed+=vec3(b,sin(a*1.6+q.x)*.4,cos(a*.8)*.7)*${vitr};`:''}}`);
 s.fragmentShader='uniform sampler2D stM;varying vec3 stP;\n'+s.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
${zem?'{float q=mix(1.,.16+.84*texture2D(stM,stP.xy).r,stP.z);':'if(stP.z>.01){float q=mix(1.,.16+.84*textureLod(stM,stP.xy,0.).r,min(1.,stP.z));'}reflectedLight.directDiffuse*=q;reflectedLight.directSpecular*=q;}`)};
// výška země jako malá textura, ať shader pozná, co stojí nízko
let stinV=null,stinT=0,stinD=null;
function vyskaZeme(){const d=new Uint16Array(NG*NG),f=T.DataUtils.toHalfFloat;for(let i=0;i<d.length;i++)d[i]=f(VY[i]);stinV?.dispose();stinV=new T.DataTexture(d,NG,NG,T.RedFormat,T.HalfFloatType);stinV.magFilter=stinV.minFilter=T.LinearFilter;stinV.needsUpdate=true;STU.v.value=stinV}
function nactiStiny(i){const n=++stinT,o=new Image(),st=STU.m.value;STU.m.value=STU.bila;if(st!==STU.bila)st.dispose();stinD=null;vyskaZeme();o.src=`img/stiny/${MAPY[i].id}.webp`;
 o.decode().then(()=>{if(n!==stinT)return;const t=new T.Texture(o);t.format=T.RedFormat;t.colorSpace=T.NoColorSpace;t.flipY=false;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4;t.needsUpdate=true;R.initTexture(t);STU.m.value=t;
  const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(o,0,0,512,512);const p=g.getImageData(0,0,512,512).data;stinD=new Uint8Array(512*512);for(let k=0;k<stinD.length;k++)stinD[k]=p[k*4]}).catch(()=>{})}
// jak moc je místo na slunci: 1 celé, 0 ve stínu
const naSlunci=(x,z)=>stinD?stinD[clamp((z+DOSAH)/(DOSAH*2)*512|0,0,511)*512+clamp((x+DOSAH)/(DOSAH*2)*512|0,0,511)]/255:1;

/* ---------- STÍN POD POSTAVOU, když karta stíny nekreslí ---------- */
const NSP=26;let stinyP=null;
function udelejStinyP(){const c=document.createElement('canvas');c.width=64;c.height=128;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,64,128);g.fillStyle='#fff';g.filter='blur(2.6px)';
 // silueta: dole nohy, nahoře hlava
 g.fillRect(20,72,11,50);g.fillRect(34,72,11,50);g.fillRect(19,36,27,40);g.fillRect(12,40,8,34);g.fillRect(45,40,8,34);g.beginPath();g.arc(32,23,11,0,7);g.fill();
 if(!('filter'in g)){const d=document.createElement('canvas');d.width=16;d.height=32;d.getContext('2d').drawImage(c,0,0,16,32);g.imageSmoothingEnabled=true;g.drawImage(d,0,0,64,128)}
 const p=new T.PlaneGeometry(1,1);p.rotateX(-PI/2);p.translate(0,0,-.5);const m=new T.MeshBasicMaterial({color:0x0a0a18,alphaMap:new T.CanvasTexture(c),transparent:true,depthWrite:false,opacity:.5,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});stinyP=new T.InstancedMesh(p,m,NSP);stinyP.instanceMatrix.setUsage(T.DynamicDrawUsage);stinyP.frustumCulled=false;stinyP.renderOrder=1;stinyP.count=0;scene.add(stinyP)}
udelejStinyP();const _sM=new T.Matrix4(),_sX=new T.Vector3(),_sY=new T.Vector3(),_sZ=new T.Vector3();
function kresliStiny(){STU.t.value=time%1e4;STU.k.value=(MP.id==='dzungle'?300:Math.min(420,MP.svetlo.mlha[2]+40))*dohled;const zive=sun.castShadow,c=cam.position;if(zive){const s=sun.target.position;STU.o.value.set(s.x,s.z,30,42)}else STU.o.value.set(0,0,-2,-1);stinyP.visible=!zive;if(zive)return;let n=0;const l=Math.hypot(SMER.x,SMER.z),dx=-SMER.x/l,dz=-SMER.z/l,L=Math.min(1.75,l/SMER.y);
 const dej=(x,y,z,v,sir,sila)=>{const f=floorAt(x,z,y),h=y-f;if(h>7||n>=NSP)return;const ox=x+dx*h*L,oz=z+dz*h*L,s=naSlunci(ox,oz);if(s<.3)return;const y0=floorAt(ox,oz,y),d=v*L,y1=clamp(floorAt(ox+dx*d,oz+dz*d,y0),y0-.5,y0+.5);if(y0<vodaV(ox,oz)-.05)return;const k=sir*sila*(1-h/9);
  // osa Z obrázku míří od hlavy k nohám, proto se obrací
  _sZ.set(-dx*d,y0-y1,-dz*d);_sX.set(-dz*k,0,dx*k);_sY.set(0,1,0);_sM.makeBasis(_sX,_sY,_sZ).setPosition(ox-dx*.32,y0+.025,oz-dz*.32);stinyP.setMatrixAt(n++,_sM)};
 if(mode==='play'){for(const e of ents){if(e.ceka||e.nesen||e.plave||!e.ch?.root.visible&&!e.me||Math.hypot(e.x-c.x,e.z-c.z)>48||e.dead&&e.deadT>3.2)continue;const m=e.dead?hladce(0,.5,e.deadT):0;dej(e.x,e.y,e.z,lerp(1.85-.62*(e.drp||0),.75,m),lerp(1.15,1.7,m),1)}}
 else for(const p of[menuCh,...(parCh||[])])if(p?.root.visible)dej(p.root.position.x,menuY,p.root.position.z,1.85,1.15,1);
 stinyP.count=n;stinyP.instanceMatrix.needsUpdate=true}
