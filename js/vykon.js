'use strict';
/* Aby se hra necukala: co zařízení zvládne, se změří při načítání, a všechno, co se ve hře objeví až později,
   se kartě připraví dopředu. Za hry se pak ubírá jen tehdy, když to opravdu pomáhá. */
// [rozlišení, velikost stínů (0 bez nich), světlo výbuchů, dohled]; první je nejhezčí
const UROVNE=[[[1,2048,1,1],[.85,1024,1,1],[.7,1024,0,.8],[.62,0,0,.62],[.5,0,0,.5],[.45,0,0,.42]],
 [[1,0,1,.62],[1,0,0,.62],[.85,0,0,.5],[.7,0,0,.42],[.55,0,0,.42]]];
const CENA=[[1,.72,.52,.3,.23,.19],[1,.85,.68,.54,.44]],VYK_KEY='fondafa-vykon',NA_SNIMEK=9; // tolik ms smí karta kreslit prázdnou mapu
const vyk={l:touch?(navigator.deviceMemory||4)<=3||(navigator.hardwareConcurrency||4)<=4?3:1:0,hra:0,dobre:0};
try{const q=JSON.parse(localStorage.getItem(VYK_KEY));if(q&&q.g===(S.set.gfx?1:0)){vyk.l=clamp(q.l|0,0,5);vyk.hra=clamp(q.hra|0,0,5);vyk.dobre=clamp(q.dobre|0,0,5);vyk.znam=q.z|0}}catch(e){}
const druh=()=>S.set.gfx?0:1,uroven=()=>UROVNE[druh()][Math.min(vyk.l,UROVNE[druh()].length-1)];
let dohled=1,zahrato='',stinVel=2048;
// mapa stojí na místě a schované postavy nikdo nevidí, tak se jejich poloha zbytečně nepočítá v každém snímku
scene.updateMatrixWorld=function(){for(const c of this.children)if(c.visible&&c!==mapaG)c.updateMatrixWorld()};
const ulozVykon=()=>{try{localStorage.setItem(VYK_KEY,JSON.stringify({l:vyk.l,hra:vyk.hra,dobre:vyk.dobre,z:vyk.znam|0,g:S.set.gfx?1:0}))}catch(e){}};
function nastavUroven(){const u=uroven();kvalita=u[0];dohled=u[3];bezStinu=0;for(const l of zar)l.visible=!!u[2];if(u[1]&&u[1]!==stinVel){stinVel=u[1];sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(stinVel,stinVel)}mer.n=mer.s=mer.j=mer.k=mer.zbyt=mer.dolu=mer.stop=mer.marne=mer.nahoru=mer.p=0;size()}

/* ---------- PŘÍPRAVA DOPŘEDU ---------- */
// po jednom kusu od všeho, co se jinak poprvé nakreslí až uprostřed hry; zůstanou schované, ať je karta nezapomene
let vzorky=null;
function udelejVzorky(){const g=vzorky=new T.Group(),p=o=>{g.add(o);return o};for(const s of SKINS.slice(0,BOTU_SKINU))for(const lo of[0,1]){const r=person(s);r.detail(lo);if(!lo)kridla(r,true,0,0);p(r.root)}
 for(const k of[...WK,'jablko','lekarna',...AK,...NK]){p(weapon(k));p(modelVeci({k,n:1,t:0}))}for(const o of[0,1]){p(truhlaM(o));p(truhlaM(o,1))}p(svetSloup(0xffc23a,.5));
 obrysNa(person(SKINS[0])).forEach((o,i)=>{if(!i)p(o.parent)});const e={name:'x'};tag(e);scene.remove(e.tag.s);e.tag.t.needsUpdate=true;p(e.tag.s)}
// skin z obchodu se chystá, až když ho nějaký hráč opravdu má: po kouscích, jeden za pár snímků, ať se hra necukne
const nachystano=new Set(SKINS.slice(0,BOTU_SKINU)),chysta=[];let chKrok=0,chCeka=0,chR=null;
function chystej(s){if(s&&!nachystano.has(s)&&!chysta.includes(s))chysta.push(s)}
const skinHrace=k=>{const s=SKINS[k]||SKINS[0];if(nachystano.has(s))return s;chystej(s);return SKINS[0]};
function chystejSkiny(){if(chCeka-->0)return;chCeka=5;const s=chysta[0];if(!s){chCeka=40;for(const c of lide.values())chystej(SKINS[c.k]);return}
 if(!chKrok){chR=person(s);chR.root.scale.setScalar(1e-4);chR.root.frustumCulled=false;chR.root.castShadow=false}
 else if(chKrok===1)chR.tela.b;else if(chKrok===2)scene.add(chR.root);else if(chKrok===3)chR.detail(1);
 else{uklid(chR);chR=null;chysta.shift();nachystano.add(s);chKrok=0;return}
 if(chR)chR.root.position.copy(cam.position);chKrok++}
const klicVykonu=()=>[mapaI,druh(),uroven()[1]?1:0,uroven()[2]].join();
// kdyby příprava na nějakém zařízení selhala, hra se spustí i bez ní
function zahrej(){const k=klicVykonu();if(k===zahrato||!mapaG)return;zahrato=k;try{zahrejVse()}catch(e){console.warn(e)}size();omezDalku()}
function zahrejVse(){if(!vzorky)udelejVzorky();kresliVeciPriprav();scene.add(vzorky);
 const zpet=[],tvary=new Map();try{scene.traverse(o=>{if(o.isLight||o===scene)return;const g=o.geometry;if(g&&!tvary.has(g)){tvary.set(g,[g.drawRange.start,g.drawRange.count]);g.setDrawRange(g.drawRange.start,3)} // od každého tvaru stačí jeden trojúhelník, do karty se nahraje celý
 zpet.push([o,o.visible,o.frustumCulled]);o.visible=true;o.frustumCulled=false});vzorky.updateMatrixWorld(true);
 cam.updateMatrixWorld();try{R.compile(scene,cam)}catch(e){}R.setViewport(0,0,24,24);R.shadowMap.needsUpdate=true;R.render(scene,cam)}finally{
 for(const[g,r]of tvary)g.setDrawRange(...r);for(const[o,v,f]of zpet){o.visible=v;o.frustumCulled=f}scene.remove(vzorky);R.shadowMap.needsUpdate=true}}

/* ---------- MĚŘENÍ PŘI NAČÍTÁNÍ ---------- */
const _bod=new Uint8Array(4),dokresli=()=>{const g=R.getContext();g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,_bod)};
function zmerKartu(){const P=cam.position.clone(),Q=cam.quaternion.clone();let s=0,n=0;cam.clearViewOffset();
 for(const i of[200,3531]){const q=spots[i%spots.length];if(!q)continue;cam.position.set(q[0],hAt(...q)+2.6,q[1]);cam.lookAt(0,hAt(0,0)+6,0);cam.updateMatrixWorld();omezDalku();stinNa(q[0],hAt(...q),q[1]);let t=1e9;for(let j=0;j<3;j++){R.shadowMap.needsUpdate=true;const a=performance.now();R.render(scene,cam);dokresli();if(j)t=Math.min(t,performance.now()-a);if(t<1e9&&t>45)break}s+=t;n++;if(t>30)break}
 cam.position.copy(P);cam.quaternion.copy(Q);cam.updateMatrixWorld();omezDalku();return n?s/n:0}
// podle změřeného času vybere nejhezčí úroveň, která bude plynulá; příště už ji zná a měřit nemusí
function pripravVykon(){nastavUroven();if(!vyk.znam)vyberUroven();zahrej()}
function vyberUroven(){const C=CENA[druh()],l0=Math.min(vyk.l,C.length-1),ms=vyk.ms=zmerKartu(),cil=l=>NA_SNIMEK*(l<l0?.75:1);let l=0;while(l<C.length-1&&ms*C[l]/C[l0]>cil(l))l++;l=Math.max(l,Math.min(vyk.hra,C.length-1));vyk.l=l;vyk.znam=1;ulozVykon();if(l!==l0)nastavUroven()}

/* ---------- HLÍDÁNÍ ZA HRY ---------- */
// ubírá po větších krocích a hned; přidává nejvýš jednou za hru, aby to neskákalo sem a tam
function hlidej(dt,vypocet){if(mode!=='play'||document.hidden||paused||G.t<1){mer.n=mer.s=mer.j=0;return}if(dt>.18){if(++mer.dl<3)return;dt=Math.min(dt,.4)}else mer.dl=0; // jeden dlouhý snímek nic neznamená, několik za sebou ano
 mer.n++;mer.s+=dt;mer.j+=vypocet;if(mer.n<40&&(mer.s<1.5||mer.n<6))return;const p=mer.s/mer.n,j=mer.j/mer.n/1000;mer.n=mer.s=mer.j=0;R.shadowMap.autoUpdate=p<1/50&&stinVel>1024;
 if(mer.p){if(p>mer.p*.95){if(++mer.zbyt>=2){[kvalita,dohled]=mer.puv;mer.stop=15*4**mer.marne++;mer.zbyt=0;size()}}else{mer.zbyt=0;mer.dolu++}mer.p=0} // nepomohlo to, brzdí něco jiného (třeba úspora baterie)
 if(mer.stop){mer.stop--;return}
 if(p>1/42){if(j>p*.55){dohled=Math.max(.42,dohled*.85);return}if(kvalita>.45||dohled>.42){if(!mer.zbyt)mer.puv=[kvalita,dohled];mer.p=p;mer.k=0;kvalita=Math.max(.45,kvalita*clamp(Math.sqrt(.018/p),.72,.92));dohled=Math.max(.42,dohled*.85);size()}else if(p>1/24&&sun.castShadow){bezStinu=1;mer.dolu+=2;size()}}
 else if(p<1/57&&mer.dolu&&!mer.nahoru&&++mer.k>12){mer.nahoru=1;mer.k=0;const u=uroven();kvalita=Math.min(u[0],kvalita*1.25);dohled=u[3];size()}}
// na konci hry si zapamatuje, jestli musela ubírat, a příště začne rovnou níž; hezčí obraz zkusí až po pěti dobrých hrách
function zapisVykon(){if(G.t<25||mer.kolo===koloC)return;mer.kolo=koloC;vyk.hra=mer.dolu>=2?Math.min(5,Math.min(vyk.l,UROVNE[druh()].length-1)+1):vyk.dobre>=4?(vyk.znam=0,Math.max(0,vyk.hra-1)):vyk.hra;vyk.dobre=mer.dolu>=2||vyk.dobre>=4?0:vyk.dobre+1;vyk.l=Math.max(vyk.l,vyk.hra);ulozVykon()}
