'use strict';
/* Označení místa a spoluhráči: značka, kterou vidí celý tým, jména nad parťáky a bílý obrys, když jsou za stěnou. */
const ZN_BARVY=['#59e0cf','#ffc83a','#ff8ad8','#a6e04f'],ZN_CAS=180; // moje, prvního, druhého a třetího parťáka
const znSloupy=[paprsek,...ZN_BARVY.slice(1).map(c=>svetSloup(new T.Color(c).getHex(),.55))];
let znParty=new Map(),znT=0; // id parťáka → místo, které ukazuje
const _zn=new T.Vector3();

/* ---------- ZNAČKA ---------- */
function dejZnacku(x,y,z){znacka={x:clamp(x,-H,H),y,z:clamp(z,-H,H)};if(G.online&&!me.ceka)udalost(7,me.id,[znacka.x,znacka.y,znacka.z].map(v=>Math.round(v*10)))}
function zrusZnacku(){if(!znacka)return;znacka=null;if(G.online&&!me.ceka)udalost(7,me.id,0)}
// označí místo, na které mířím; když mířím na svou značku, zruší ji
function oznac(){if(time-znT<.25)return;znT=time;const c=cam.position,f=fwd(yaw,pitch),sk=Math.max(0,(me.x-c.x)*f.x+(me.y+OCI-niz(me)-c.y)*f.y+(me.z-c.z)*f.z)+.3,o=c.clone().addScaledVector(f,sk);
 if(znacka){_zn.set(znacka.x-o.x,znacka.y+.6-o.y,znacka.z-o.z);const d=_zn.length();if(d<1||_zn.divideScalar(d).dot(f)>Math.cos(Math.max(.03,.7/d))){zrusZnacku();SFX.klik();return}}
 const w=rayWorld(o,f,600),h=rayEnt(o,f,w,me,.2),t=h?h.t:w;if(t>=600){toast(jz`Namiř na místo, které chceš označit.`);return}
 if(h)dejZnacku(h.e.x,h.e.y,h.e.z);else{const x=o.x+f.x*(t-.15),y=o.y+f.y*(t-.15),z=o.z+f.z*(t-.15);dejZnacku(x,y,z)}SFX.pick()}
// parťák něco označil nebo svou značku zrušil
function znackaOd(q,m){if(!spolu(me,q))return;if(!Array.isArray(m)){znParty.delete(q.id);return}const nova=!znParty.has(q.id);znParty.set(q.id,{x:cis(m[0],-H*10,H*10)/10,y:cis(m[1],-200,900)/10,z:cis(m[2],-H*10,H*10)/10,od:time});SFX.pick();if(nova)feed2(q.name+jz` ukazuje místo`)}
const znackyPryc=()=>{znacka=null;znParty.clear()};
// všechny značky, které mám vidět: [místo, barva, jméno]
function znacky(){const L=[];if(znacka)L.push([znacka,0,'']);if(znParty.size&&me){const P=partaci();for(const[id,z]of znParty){const i=P.findIndex(q=>q.id===id);if(i<0||time-z.od>ZN_CAS){znParty.delete(id);continue}L.push([z,1+i%3,P[i].name])}}return L}
const znMapa=(g,X,Z,r,a=-1e9,b=1e9)=>{for(const[z,c]of znacky()){g.fillStyle=ZN_BARVY[c];g.strokeStyle='#123';g.lineWidth=2.2;g.beginPath();g.arc(clamp(X(z.x),a,b),clamp(Z(z.z),a,b),r,0,7);g.fill();g.stroke()}};
const znPrvky=ZN_BARVY.map(c=>{const d=document.createElement('div');d.className='znk';d.style.setProperty('--b',c);d.append(document.createElement('i'),document.createElement('span'));$('znacky').append(d);return d});
// kreslí se v každém snímku: světelný sloup ve světě a štítek se vzdáleností přes všechno
function kresliZnacky(){const L=mode==='play'&&me?znacky():[],S0=me&&divany();for(let i=0;i<4;i++){const m=L.find(q=>q[1]===i),s=znSloupy[i],e=znPrvky[i];s.visible=!!m;let vid=false;
  if(m){const z=m[0],k=daleko(z.x,z.z),d=Math.hypot(z.x-S0.x,z.z-S0.z);s.position.set(z.x,z.y-1,z.z);s.scale.set(.5+k*.006,40,.5+k*.006);
   _zn.set(z.x,z.y+.6,z.z).project(cam);vid=_zn.z<1&&Math.abs(_zn.x)<1&&Math.abs(_zn.y)<1;if(vid){e.style.transform=`translate(${((_zn.x+1)/2*W0).toFixed(1)}px,${((1-_zn.y)/2*H0).toFixed(1)}px)`;const t=(m[2]?m[2]+' ':'')+Math.round(d)+' m';if(e.t!==t)e.lastChild.textContent=e.t=t}
   if(!i&&!me.dead){if(d>8)z.dal=1;else if(z.dal&&d<4)zrusZnacku()}} // došel jsem tam
  if(e.vid!==vid){e.vid=vid;e.style.display=vid?'flex':'none'}}}

/* ---------- JMÉNA NAD PARŤÁKY ---------- */
// jsou na obrazovce, ne ve světě: vidět je přes stěny a zůstanou ostrá i na slabém telefonu
const jmPrvky=[0,1,2].map(()=>{const d=document.createElement('div');d.className='jmp';d.append(document.createElement('b'));$('znacky').append(d);return d});let jmN=0;
function jmenoParty(e){const d=jmPrvky[jmN];if(!d)return;_zn.set(e.x,e.y+(e.dead?.6:2.02)-niz(e),e.z).project(cam);if(_zn.z>=1)return;jmN++;d.style.transform=`translate(${((_zn.x+1)/2*W0).toFixed(1)}px,${((1-_zn.y)/2*H0).toFixed(1)}px)`;const k=(e.dead?'✚ ':'')+e.name;if(d.k!==k){d.firstChild.textContent=d.k=k;d.classList.toggle('lezi',!!e.dead)}if(!d.vid){d.vid=1;d.style.display='block'}}
const jmenaHotova=()=>{for(let i=jmN;i<3;i++)if(jmPrvky[i].vid){jmPrvky[i].vid=0;jmPrvky[i].style.display='none'}jmN=0};

/* ---------- OBRYS ZA STĚNOU ---------- */
// postava se nejdřív vyřízne do šablony a pak se nakreslí o kousek širší bílá všude kolem výřezu
const obPx={value:new T.Vector2()};let obMat=null;
const obMaterialy=()=>obMat??=[0,1].map(v=>{const m=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,transparent:true,depthTest:false,depthWrite:false,fog:false,toneMapped:false,colorWrite:!!v,stencilWrite:true,stencilRef:1,stencilFunc:v?T.NotEqualStencilFunc:T.AlwaysStencilFunc,stencilZPass:v?T.KeepStencilOp:T.ReplaceStencilOp});
 if(v){m.onBeforeCompile=s=>{s.uniforms.obPx=obPx;s.vertexShader='uniform vec2 obPx;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec4 obN=projectionMatrix*modelViewMatrix*vec4(objectNormal,0.);gl_Position.xy+=normalize(obN.xy+vec2(1e-5))*obPx*clamp(16./gl_Position.w,.45,1.)*gl_Position.w;')};m.customProgramCacheKey=()=>'obrys'}return m});
function obrysNa(r){return r.obrys??=obMaterialy().map((m,i)=>{const o=new T.SkinnedMesh(r.tela.b,m);o.bind(r.root.skeleton,r.root.bindMatrix);o.frustumCulled=false;o.renderOrder=10+i;o.visible=false;r.root.add(o);return o})}
const zaZdi=e=>{const c=cam.position;_zn.set(e.x-c.x,e.y+(e.dead?.35:1.25)-niz(e)-c.y,e.z-c.z);const d=_zn.length();return d>1.5&&rayWorld(c,_zn.divideScalar(d),d)<d-.7};
function obrys(e,r,vidim){if(!vidim){if(r.obrys)for(const o of r.obrys)o.visible=false;return}if(!(e.obT>time&&e.obT<time+1)){e.obT=time+.12;e.zdi=zaZdi(e)}if(!e.zdi&&!r.obrys)return;const p=clamp(H0*.011,4,8);obPx.value.set(2*p/W0,2*p/H0);for(const o of obrysNa(r))o.visible=e.zdi}
