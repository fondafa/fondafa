'use strict';
/* Hráči, boti, útoky, smrt a odměny. Střelné zbraně mají zásobník a přebíjejí se. */
let ents=[],me=null,projs=[],mode='menu',time=0,killsM=0,mirim=0,divam=null;
const G={online:0,diff:0,hraci:MAX_HRACU,mapa:0,seed:1,t:0,stav:0,konecT:0,tym:0,hledany:null}; // pravidla a stav právě běžící hry
const _a=new T.Vector3(),_b=new T.Vector3(),_d=new T.Vector3(),_e=new T.Vector3(),_f=new T.Vector3(),NAHORU=new T.Vector3(0,1,0);
const OCI=1.5,eye=(e,v=new T.Vector3())=>v.set(e.x,e.y+OCI-niz(e),e.z),fwd=(y,p,v=new T.Vector3())=>v.set(Math.sin(y)*Math.cos(p),Math.sin(p),Math.cos(y)*Math.cos(p));
function los(a,b){eye(a,_a);_b.set(b.x,b.y+1.2-niz(b),b.z);_d.subVectors(_b,_a);const l=_d.length();_d.divideScalar(l||1);return rayWorld(_a,_d,l)>=l-.05}
function rayEnt(o,d,max,kdo,fat=0){let best=null,t=max;const A=d.x*d.x+d.z*d.z;for(const e of ents){if(e===kdo||e.dead)continue;const r=.38+fat,x=o.x-e.x,z=o.z-e.z,b=x*d.x+z*d.z,c=x*x+z*z-r*r,D=b*b-A*c;if(D<0||A<1e-6)continue;const s=Math.sqrt(D),q=Math.max(0,(-b-s)/A);if(q>t||(-b+s)<0)continue;const y=o.y+d.y*q-e.y,n=e.plave&&e.plM===2?.3:niz(e);if(y<-.1||y>1.92-n+fat*.5)continue;t=q;best={e,t:q,head:y>1.5-n*(e.plave?.5:1)}}return best}
const vzdal=(x,z)=>me?Math.hypot(x-me.x,z-me.z):0,hlasit=(x,z)=>{const k=clamp(1-vzdal(x,z)/110,0,1);return k*k*.75};
let zvTok=0;function zvuk(k,g){if(g<.012||zvTok>7)return;zvTok++;SFX[k](g)}


function tag(e){const c=document.createElement('canvas');c.width=256;c.height=64;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,fog:false,toneMapped:false}));s.visible=false;e.tag={c,t,s,k:''};scene.add(s)}
function drawTag(e){const h=e===G.hledany,k='|'+h+e.name;if(e.tag.k===k)return;e.tag.k=k;const g=e.tag.c.getContext('2d');g.clearRect(0,0,256,64);g.font='600 23px Rubik,sans-serif';g.textAlign='center';g.lineWidth=5;g.strokeStyle='rgba(28,17,11,.85)';g.lineJoin='round';const s=(h?'★ ':'')+e.name;g.strokeText(s,128,42,250);g.fillStyle=h?'#ffd35a':e.rem?'#9fe8dc':'#fff';g.fillText(s,128,42,250);e.tag.t.needsUpdate=true}
function drop(e){if(e.ch)uklid(e.ch);if(e.tag){scene.remove(e.tag.s);e.tag.t.dispose();e.tag.s.material.dispose()}if(divam===e)divam=null;for(const q of ents)if(q.ai?.tg===e)q.ai.tg=null}
function ent(o){return{x:0,y:0,z:0,vx:0,vy:0,vz:0,yaw:0,pitch:0,hp:100,stit:0,bat:novyBat(),cd:0,sw:0,gr:1,dance:0,danceId:'vlna',ph:rnd(6),inv:0,hurtT:9,kills:0,dead:0,deadT:0,dr:0,drp:0,lvl:1,cur:'ruce',uziva:null,uzT:0,posl:-9,...o}}
function obleceni(e,sk){if(e.ch?.sk===sk)return;if(e.ch)uklid(e.ch);e.ch=person(sk);scene.add(e.ch.root)}
function postav(e,x,z){e.sk2=0;e.saT=undefined;e.spl=null;e.kl=0;e.x=x;e.z=z;e.y=floorAt(x,z,hAt(x,z)+.1);e.vx=e.vy=e.vz=0;e.gr=1;const m=MISTA.reduce((p,q)=>Math.hypot(q.x-e.x,q.z-e.z)<Math.hypot(p.x-e.x,p.z-e.z)?q:p);e.yaw=Math.atan2(m.x-e.x,m.z-e.z);e.pitch=0}
function place(e,u){let b=null,bs=1e9;for(let i=0;i<(u?spots.length:18);i++){const s=u?spots[i]:pick(spots);let o=60;const du=u?Math.hypot(u[0]-s[0],u[1]-s[1]):0;if(u&&du>=bs)continue;for(const q of ents)if(q!==e&&!q.dead)o=Math.min(o,Math.hypot(q.x-s[0],q.z-s[1]));const c=u?(o<9?999:0)+du:-o;if(c<bs){bs=c;b=s;if(!u&&o>=38)break}}b??=pick(spots);postav(e,b[0],b[1])}
// v každé hře je míchanina úrovní 1 až 50; s úrovní bot líp míří, rychleji běhá a dá víc peněz a XP
const botLevel=()=>1+(Math.pow(rnd(),1.2)*MAX_LVL|0),sila=e=>Math.min(e.lvl/6,8);
const skinBota=(i,l)=>SKINS[(l-1+(i%3?0:1+i%4)+(i%5===4?3:0))%BOTU_SKINU];
const novaHlava=()=>({t:rnd(.6),wp:null,typ:'',co:null,tg:null,see:0,str:rnd()<.5?1:-1,side:0,d:0,zak:new Set(),odv:rnd(),stN:0});
function vybava(e){e.coins=e.lvl===1&&rnd()<.6?0:Math.round(rnd(8,20)+e.lvl*rnd(1.2,2.1));e.ai=novaHlava()}
function spawnBot(e){e.lvl=jeDvoj()&&e.i<MAX_PART?PAR_LVL[e.i]||20+(rnd(31)|0):botLevel();vybava(e);e.hp=100;e.stit=0;e.dead=0;e.deadT=0;e.inv=2;obleceni(e,skinBota(e.i,e.lvl));place(e);e.danceId=DANCES[e.i%DANCES.length].id}
function novyBot(i){const e=ent({bot:1,i,id:'b'+i,name:jmenoBota(i)});tag(e);ents.push(e);return e}

/* ---------- ÚTOKY ---------- */
const mojeRizeni=q=>q.me||(q.bot&&!q.pup); // o tohohle hráče se stará tento počítač
// kdo patří k sobě: tym 0 každý sám, 1 všichni lidé proti botům, 2 dvojice (dva lidé, nebo člověk a bot)
const spolu=(a,b)=>!!G.tym&&!!a&&!!b&&a!==b&&!!a.tm&&a.tm===b.tm;
/* Týmy: G.tym = kolik lidí je v týmu (0 každý sám, 1 všichni lidé spolu, 2 až 4). G.T = týmy, ve kterých je aspoň jeden člověk,
   lidé jsou napřed a volná místa doplní boti. Ostatní boti hrajou každý za sebe. Online týmy rozděluje správce. */
const jeDvoj=()=>G.tym>=2,partaci=(e=me)=>jeDvoj()&&e?.tm&&e.tm!==e.id?ents.filter(q=>q!==e&&q.tm===e.tm):[];
const blizsi=(e,L)=>{let b=null,bd=1e9;for(const q of L){const d=Math.hypot(q.x-e.x,q.z-e.z);if(d<bd){bd=d;b=q}}return b};
// nejbližší parťák: napřed živý, pak ten, co leží
const partak=(e=me)=>{const L=partaci(e);return L.length<2?L[0]||null:blizsi(e,L.filter(q=>!q.dead))||blizsi(e,L.filter(q=>q.lez))||L[0]};
const MAX_PART=9,jeLid=i=>i.length===6; // tolik botů může být parťákem
let tymT=0,znamTym=new Set(),tymPresun=0;
function rozdelTymy(){const n=G.tym,je=new Map(ents.map(e=>[e.id,e])),otev=!G.online||G.t<SVEZI+25,pustBota=i=>{const b=je.get(i);if(b&&!b.dead)place(b)},lidi=t=>t.filter(jeLid).length;
 // místa pro lidi z party, kteří jsou ještě na cestě
 const rez=t=>{const s=new Set();if(G.online&&G.t<25)for(const i of t)if(jeLid(i)){const v=paVud(i);if(v)for(const j of paLide(v))if(!t.includes(j))s.add(j)}return s.size};
 for(const t of G.T){t.od??=time;t.bez??=new Map();for(const i of[...t])if(je.has(i))t.bez.delete(i);else if(!jeLid(i))t.splice(t.indexOf(i),1);else if(otev){if(!t.bez.has(i))t.bez.set(i,time);else if(time-t.bez.get(i)>6)t.splice(t.indexOf(i),1)}}
 for(const t of G.T)if(!lidi(t))t.forEach(pustBota);G.T=G.T.filter(lidi);
 const kdy=e=>e.me?{t:vstup,i:MOJE_ID}:lide.get(e.id),L=ents.filter(e=>e.me?!me.ceka:e.rem&&(lide.get(e.id)?.r??-1)>=0).sort((a,b)=>poradiH(kdy(a),kdy(b)));
 for(const e of L){if(G.T.some(t=>t.includes(e.id)))continue;const v=paVud(e.id),P=v?paLide(v):[e.id];let t=v&&G.T.find(t=>lidi(t)<n&&t.some(i=>P.includes(i)));if(!t&&otev)t=G.T.find(t=>lidi(t)+rez(t)+P.length<=n);if(!t){t=[];t.od=time;t.bez=new Map();G.T.push(t)}t.splice(lidi(t),0,e.id)}
 for(const t of G.T){while(t.length>n)pustBota(t.pop());if(otev&&(!G.online||time-t.od>2.5&&!rez(t)))while(t.length<n){const b=ents.find(e=>e.bot&&!e.dead&&e.i<MAX_PART&&!G.T.some(t=>t.includes(e.id)));if(!b)break;t.push(b.id)}}}
function tymy(){tymT=.25;if(!G.tym)return;if(G.tym===1){for(const e of ents)e.tm=jeClovek(e)?'lide':e.id;return}
 if(!G.online||spravuji)rozdelTymy();const M=new Map();for(const t of G.T)for(const i of t)M.set(i,'t'+t[0]);for(const e of ents)e.tm=M.get(e.id)||e.id;if(G.online&&!me.ceka)noviPartaci()}
// přesune e kousek od toho, ke komu patří
function kPartakovi(e,x,z){let b=null,bs=1e9;for(const s of spots){const d=Math.abs(Math.hypot(s[0]-x,s[1]-z)-3.5);if(d<bs&&!ents.some(q=>q!==e&&!q.dead&&Math.hypot(q.x-s[0],q.z-s[1])<1.2)){bs=d;b=s}}if(!b||bs>14)return false;const y=e.yaw;postav(e,b[0],b[1]);if(e.me){yaw=e.yaw;e.ky=e.y}else e.yaw=y;if(e.ai){e.ai.wp=null;e.ai.typ=''}return true}
function usti(e,dir,v){const s=Math.sin(e.yaw),c=Math.cos(e.yaw),b=OBOUR[e.cur];return v.set(e.x-c*(b?.12:.2)+dir.x*.95,e.y+(b?1.46:1.44)-niz(e)+dir.y*.95,e.z+s*(b?.12:.2)+dir.z*.95)}
function attack(e,dir){const w=W[e.cur],k=e.cur;if(e.dead||e.cd>0||e.nabT>0)return;const nz=w.zas?zbran(e):null;if(nz){nz.m??=w.zas;if(nz.m<=0){e.cd=.3;nabij(e);return}nz.m--}prerus(e);e.dance=0;e.cd=w.cd*(e.me?1:[1.9,1.5,1.15][G.diff]*(k==='snipa'?1.6:1));e.inv=0;vystrel(e,k,dir,1);if(G.online)hlasUtok(e,k,dir);if(e.me){kick=Math.min(.05,kick+(w.auto?k==='ak47'?.0095:.007:w.melee?0:.024)*(mirim?.6:1)*(e.drp>.5?.65:1));if(!w.melee)vibruj(w.auto?.25:.7,w.auto?50:120)}
 if(nz&&nz.m<=0&&(e.bot||e.bat.n[w.nab]))nabij(e);
 if(HAZ[k]){const z=zbran(e);if(z&&--z.n<=0){e.bat.z[e.bat.s]=null;e.bat.s=nejSlot(e);srovnejRuku(e)}if(e.me)listaK=''}}
// real = 0 jen obrázek a zvuk (střílí někdo, koho řídí jiný počítač)
function vystrel(e,k,dir,real){const w=W[k];e.sw=.28;e.strilel=.2;if(!w.melee)e.posl=time;zvuk(k,e.me?.9:hlasit(e.x,e.z)*.8);
 if(w.melee){if(!real)return;let hit=null,bd=w.range;const sx=Math.sin(e.yaw),sz=Math.cos(e.yaw);for(const q of ents){if(q===e||q.dead||spolu(e,q))continue;const dx=q.x-e.x,dz=q.z-e.z,d=Math.hypot(dx,dz);if(d<bd&&Math.abs(q.y-e.y)<1.6&&(dx*sx+dz*sz)/(d||1)>.45&&los(e,q)){bd=d;hit=q}}if(hit){prach(hit.x,hit.y+1.2-niz(hit),hit.z,4,1.2,.2);zasah(hit,w.dmg,e,0,k)}return}
 const o=eye(e),m=usti(e,dir,new T.Vector3());if(k!=='bomba'&&vzdal(e.x,e.z)<200)zablesk(m.x,m.y,m.z,dir,w.auto?.75:k==='brokovnice'?1.5:1);
 if(w.gun){const fat=e.me&&zarizeni!=='mys'?.16:0,n=w.broku||1,souc=new Map();for(let i=0;i<n;i++){const v=_e.copy(dir);if(w.rozptyl){const r=w.rozptyl*(e.me&&mirim?.55:1)*(e.drp>.5?.7:1);v.x+=rnd(-r,r);v.y+=rnd(-r,r)*.8;v.z+=rnd(-r,r);v.normalize()}const wd=rayWorld(o,v,w.range),h=rayEnt(o,v,wd,e,fat),t=h?h.t:wd;_f.copy(o).addScaledVector(v,t);if(i<4&&(!w.auto||rnd()<.6))tracer(m,_f,k==='snipa'?14:n>1?2.5:5);if(h){prach(_f.x,_f.y,_f.z,n>1?1:3,1.3,.16);if(real&&!spolu(e,h.e)){const s=souc.get(h.e)||[0,0,0];s[0]+=w.dmg;s[1]+=h.head?1:0;s[2]++;souc.set(h.e,s)}}else if(strelaDoVody(o,v,_f));else if(t<w.range-.1){prach(_f.x,_f.y,_f.z,n>1?1:4,1.1,.2);if(n===1)jiskry(_f.x,_f.y,_f.z,2,3)}}
  for(const[q,s]of souc){const hl=s[1]>0&&s[1]*2>=s[2];zasah(q,hl?w.hlava||s[0]+HLAVA_NAVIC:s[0],e,hl?1:0,k)}}
 else{const g=new T.Group();if(HAZ[k]){const b=weapon(k);if(k==='bomba')b.scale.setScalar(2.4);g.add(b)}else{const r=new T.Mesh(ZB.raketa??=slep([[tr(val(.04,.04,.4,12),0,0,0,PI/2),0x59633f],[tr(val(0,.04,.13,12),0,0,.26,PI/2),0x8a3a2a],[tr(kva(.16,.006,.08),0,0,-.17),0x3a4230],[tr(kva(.006,.16,.08),0,0,-.17),0x3a4230]]),mDrv??=new T.MeshStandardMaterial({vertexColors:true,roughness:.6}));r.castShadow=true;g.add(r)}g.position.copy(o).addScaledVector(dir,.7);g.lookAt(_f.copy(g.position).add(dir));scene.add(g);const v=dir.clone().multiplyScalar(w.speed);if(HAZ[k])v.y+=4.2;projs.push({o:g,v,e,k,l:k==='granat'?1.8:k==='oslep'?1.35:k==='bomba'?6:4.5,real,kour:0})}}
// oslepovák: kdo ho má na očích nebo u nohou, tři sekundy nic nevidí. Kdo se otočí, vidí dál. Parťákům nic neudělá.
function oslni(p,e){const w=W.oslep;p.y+=.25;zvuk('zablesk',hlasit(p.x,p.z)*1.1+.02);bilyZablesk(p.x,p.y,p.z);let n=0;
 for(const q of ents){if(q.dead||q.ceka||q!==e&&spolu(e,q))continue;const o=eye(q,_a),d=_d.subVectors(p,o).length();if(d>w.rad)continue;_d.divideScalar(d||1);if(d>.6&&rayWorld(o,_d,d)<d-.35)continue;
  if(d>2&&Math.abs(uhel(Math.atan2(_d.x,_d.z)-(q.me?yaw:q.yaw)))>1.2)continue;const t=w.doba;q.oslep=Math.max(q.oslep||0,t);if(q!==e)n++;if(q.uziva)prerus(q);if(q.me){mirim=0;SFX.piskani(1);vibruj(.6,200)}}
 if(e.me&&n)toast(n===1?jz`Soupeř je oslepený!`:jz`Oslepených soupeřů: `+n)}
function boom(p,k,e,real){if(k==='oslep')return oslni(p,e);const w=W[k],h=hlasit(p.x,p.z);zvuk('boom',h*1.2+.02);vybuch(p.x,p.y,p.z,w.rad);if(me&&!me.dead)shake=Math.max(shake,clamp(1-vzdal(p.x,p.z)/26,0,1)*.7);if(!real)return;
 for(const q of[...ents]){if(q.dead)continue;const d=Math.hypot(q.x-p.x,q.y+.9-p.y,q.z-p.z);if(d>w.rad)continue;_b.set(q.x,q.y+1,q.z);_d.subVectors(_b,p);const l=_d.length();_d.divideScalar(l||1);_a.copy(p);_a.y+=.2;if(rayWorld(_a,_d,l)<l-.45)continue;let g=w.plno?w.dmg:w.dmg*(1-d/w.rad*.65);if(spolu(e,q))continue;if(q===e)g*=.35;if(mojeRizeni(q)){q.vy=Math.max(q.vy,5*(1-d/w.rad));q.gr=0}zasah(q,g,e,0,k)}}
// o zásahu rozhoduje ten, kdo střílí; zdraví odečítá ten, kdo zasaženého řídí
let cisloS=1,cisloN=0; // čísla poškození se střídají vlevo a vpravo od těla, aby se nepřekrývala
function zasah(q,d,by,head,k){if(q.dead||q.inv>0)return;if(by.bot)d*=q.bot?BOT_BOT:[.42,.62,.85][G.diff];d=Math.max(1,Math.round(d));
 if(by!==q&&maArte(by,'rubin')&&mojeRizeni(by)&&!by.dead&&!(by.obr>0))by.hp=Math.min(100,by.hp+d*.25);
 if(by.me&&q!==by){SFX.hit();statD+=d;{const s=(cisloS=-cisloS)*.32;float(q.x-Math.cos(yaw)*s,q.y+1.15+(cisloN=(cisloN+1)%4)*.22-niz(q),q.z+Math.sin(yaw)*s,(head?jz`Hlava! `:'')+d,head?'#ffd35a':q.stit>0?'#8ff3e6':'#fff',q)};$('cross').classList.add('hit');clearTimeout(crossT);crossT=setTimeout(()=>$('cross').classList.remove('hit'),110)}
 if(mojeRizeni(q))damage(q,d,by,k);else{q.hurtT=0;hlasZasah(by,q,d,k)}}
let crossT=0,hurt=0,kick=0,shake=0,BOT_BOT=.45;
function damage(q,d,by,k){if(q.dead||q.inv>0||G.stav&&G.t>3&&q.vyhra)return;if(by&&by!==q&&maArte(q,'hvezda'))d*=.8;const s=k==='boure'?0:Math.min(q.stit,d);q.stit-=s;d-=s;if(s&&q.stit<=.01){q.stit=0;if(vzdal(q.x,q.z)<45)jiskry(q.x,q.y+1.2-niz(q),q.z,10,3.4,[.4,.95,.9])}q.hp-=d;if(k!=='boure'){q.hurtT=0;q.zle=by}
 if(q.bot&&k!=='boure'){q.dance=0;if(by&&by!==q&&q.ai&&(!q.ai.tg||rnd()<.5)){q.ai.tg=by;q.ai.see=Math.max(q.ai.see,.25);q.ai.t=Math.min(q.ai.t,.3)}}
 if(q.me){if(k==='boure')SFX.boure(.6);else SFX.hurt();hurt=k==='boure'?Math.max(hurt,.45):.8;vibruj(.8,140);if(by&&by!==q)odkud={a:Math.atan2(by.x-q.x,by.z-q.z),t:1}}
 if(q.hp<=0&&maArte(q,'pero')){q.bat.a=null;q.obr=0;q.hp=50;q.stit=25;q.inv=1.6;jiskry(q.x,q.y+1,q.z,40,6,OHEN);if(q.me){SFX.pero();toast(jz`Fénixovo pero tě zachránilo!`,'lvl2');listaK=''}return}
 if(q.hp<=0){q.hp=0;const v=by&&by!==q?by:null,L=vsechno(q),i={lvl:q.lvl,coins:q.bot?q.coins||0:12+q.lvl*4,L,c:(koloC%30)*4096+(vecC++%4096),k:k||v?.cur||'ruce'};padne(q,v,i);if(G.online&&mojeRizeni(q))hlasSmrt(q,v,i)}}
let odkud=null;
function padne(q,k,i){const lez=!q.dead?muzeLezet(q):!!q.lez;if(!q.dead){q.dead=1;q.deadT=0;q.lez=lez?1:0;q.nese='';q.hp=q.stit=0;q.pad=rnd()<.7?1:-1;prach(q.x,q.y+.2,q.z,6,1.3,.35);if(vzdal(q.x,q.z)<50)noise(.16,1300,hlasit(q.x,q.z)*.5);vysyp(q,i.L,i.c)}q.bat=novyBat();prerus(q);
 const hl=q===G.hledany;if(k){if(mojeRizeni(k))k.kills++;if(k.me)odmena(q,i,hl)}
 if(spolu(me,q))toast(lez?jz`Parťák leží! Zvedni ho lékárnou.`:q.name+jz` už je mimo hru.`,'lvl2');
 if(q.me||k?.me||q.rem||k?.rem||spolu(me,k)||spolu(me,q)||vzdal(q.x,q.z)<70)feed(k?k.name:q.name,k?i.k:null,k?q.name:null,!!(q.me||k?.me),i.k,!!k?.me&&!q.me);
 if(q.me){mirim=0;otviram=null;zvedam=null;q.leti=q.obr=q.snes=0;q.sraz={k,i};document.body.classList.add('mrtvy');if(vBatohu)zavriBatoh();if(lez){divam=null;toast(jz`Ležíš! Parťák tě může zvednout.`,'lvl2')}else konecMuj()}else if(divam===q)divam=k&&!k.dead?k:null;rank()}
const partaciZiji=()=>partaci().filter(p=>!p.dead),partakZije=()=>{const p=partak();return p&&!p.dead?p:null};
/* Level se ve hře nikde neukazuje, jen v menu. lvlNove = kolik levelů přibylo v posledním zápase. */
let lvlNove=0;
function dejXP(x,c,ticho){if(c){S.coins+=c;if(!ticho)SFX.coin()}S.xp+=x;while(S.lvl<MAX_LVL&&S.xp>=need(S.lvl)){S.xp-=need(S.lvl);S.lvl++;lvlNove++;if(me)me.lvl=S.lvl;S.coins+=25}if(S.lvl>=MAX_LVL)S.xp=Math.min(S.xp,need(S.lvl));save();refresh()}
function odmena(q,i,hl){const m=maArte(me,'zub')?2:1,nic=!i.L.length&&!i.coins,c=((nic?EMPTY_COINS:i.coins)+(hl?ODMENA_HLEDANY:0))*m,x=KILL_XP*i.lvl*m;S.kills++;killsM++;silaZaZabiti();toast((hl?jz`Hledaný dopaden! `:nic?jz`Nic neměl: `:'')+jz`+${c} peněz`);serie();dejXP(x,c)}
function feed(a,k,b,ja,proc,moje){const d=document.createElement('div');const jm=t=>{const s=document.createElement('span');s.textContent=t;return s};if(ja)d.className='me';if(!moje)d.append(jm(a));if(k){const m=document.createElement('img');m.src=thumbs['w_'+k]||thumbs.w_ruce;m.alt=W[k]?.n||'';d.append(m,jm(moje?jz`Máš zabití!`:b))}else d.append(jm(proc==='boure'?jz`neutekl před bouří`:jz`vyletěl do vzduchu`));$('feed').append(d);while($('feed').children.length>4)$('feed').firstChild.remove();setTimeout(()=>d.remove(),4500)}
function toast(s,c){const d=document.createElement('div');d.textContent=s;if(c)d.className=c;$('toast').append(d);while($('toast').children.length>4)$('toast').firstChild.remove();setTimeout(()=>d.remove(),c?3200:2400)}
let rankK='';function rank(){const z=zive().length,h=G.hledany,k=z+'|'+(me?.kills||0)+'|'+(h?h.name+h.kills:'')+'|'+ents.filter(jeClovek).length;if(k===rankK)return;rankK=k;$('zbyva').textContent=z;$('zabito').textContent=me?.kills||0;const L=ents.filter(jeClovek).length;$('hled').textContent=h?'★ '+(h.me?jz`Ty`:h.name)+' ('+h.kills+')':G.online?(L===1?jz`1 člověk`:L<5?L+jz` lidé`:L+jz` lidí`)+jz` ve hře`:'';$('hled').className=h?'z':''}

/* ---------- BOTI ---------- */
function cesta(x0,z0,x1,z1){const l=Math.hypot(x1-x0,z1-z0),n=Math.ceil(l/1.1);for(let i=2;i<=n;i++)if(!free(lerp(x0,x1,i/n),lerp(z0,z1,i/n),.5))return false;return true}
// místa pro chůzi rozdělená do čtverců, ať se blízké najde hned
let mrizS=null,mrizSI=-1;const MS=24;
function blizkeMisto(x,z){if(mrizSI!==mapaI){mrizSI=mapaI;mrizS=new Map();for(const s of spots){const k=((s[0]+H)/MS|0)+'|'+((s[1]+H)/MS|0);mrizS.has(k)?mrizS.get(k).push(s):mrizS.set(k,[s])}}const L=mrizS.get(((clamp(x,-H,H-1)+H)/MS|0)+'|'+((clamp(z,-H,H-1)+H)/MS|0));return L?pick(L):null}
// další krok směrem k cíli: nejlepší z několika míst, kam se dá dojít rovně
function krokK(e,tx,tz){let b=null,bs=1e9;const D=Math.hypot(tx-e.x,tz-e.z);if(D<45&&cesta(e.x,e.z,tx,tz))return[tx,tz];const u=Math.atan2(tx-e.x,tz-e.z);for(let i=0;i<13;i++){const a=u+rnd(-1,1)*(i<6?.7:i<10?1.6:PI),d=rnd(10,i<6?55:32),s=blizkeMisto(e.x+Math.sin(a)*d,e.z+Math.cos(a)*d);if(!s)continue;const c=Math.hypot(s[0]-tx,s[1]-tz)+rnd(6);if(c>=bs||Math.hypot(s[0]-e.x,s[1]-e.z)<5||!cesta(e.x,e.z,s[0],s[1]))continue;bs=c;b=s}return b||blizkeMisto(e.x+rnd(-20,20),e.z+rnd(-20,20))||[tx,tz]}
const DOSTREL={ruce:1.4,nuz:1.5,mec:2,brokovnice:7,revolver:14,aerko:18,ak47:17,snipa:38,raketomet:18,granat:13,oslep:13};
// jak se zbraň hodí na danou vzdálenost
const hodiSe=(v,d)=>{const k=v.k,w=W[k];if(w.melee)return d<3.5?70:d<7?20:4;if(k==='brokovnice')return d<13?120:d<24?55:12;if(k==='granat')return d>8&&d<22&&rnd()<.12?160:3;if(k==='oslep')return d>6&&d<18&&rnd()<.09?155:2;if(k==='raketomet')return d>11&&d<48&&rnd()<.16?150:d>9?40:2;if(k==='snipa')return d>26?105:d>12?55:22;return(w.auto?93:70)*(d>70?.6:1)};
const vyberBot=(e,d)=>{let b=-1,bs=0;e.bat.z.forEach((v,i)=>{if(!v)return;const c=hodiSe(v,d)*(i===e.bat.s?1.15:1);if(c>bs){bs=c;b=i}});if(b!==e.bat.s){e.bat.s=b;srovnejRuku(e);e.cd=Math.max(e.cd,.25)}};
const ozbrojen=e=>e.bat.z.some(v=>v&&!W[v.k].melee&&!HAZ[v.k]);
function rozhodni(e){const a=e.ai,b=e.bat,k=K0,oz=ozbrojen(e),C=k.cil,dC=odKraje(e.x,e.z,C),tady=mimo(e.x,e.z);
 const ven=a.ven=tady||dC>0&&(k.zuzuje||k.zbyva<14+dC/4.6+a.odv*14);
 const L=[],sx=Math.sin(e.yaw),sz=Math.cos(e.yaw),vid=tady?14:oz?DOHLED:9;const pan=partaci(e),pz=blizsi(e,pan.filter(q=>!q.dead&&!q.bot))||blizsi(e,pan.filter(q=>!q.dead)),om=blizsi(e,pan.filter(q=>q.dead&&q.lez&&!q.nesen)),dP=pz?Math.hypot(pz.x-e.x,pz.z-e.z):0,nepr=pz&&pz.zle&&pz.hurtT<4&&!pz.zle.dead?pz.zle:null;
 for(const q of ents){if(q===e||q.dead||q.inv>.5||spolu(e,q))continue;const dx=q.x-e.x,dz=q.z-e.z,d=Math.hypot(dx,dz);if(d>(q===a.tg?vid*1.35:e.hurtT<1?vid*1.2:q.drp>.5&&time-q.posl>2.5?vid*.5:vid)||(q!==a.tg&&q!==nepr&&d>12&&(dx*sx+dz*sz)/d<.1))continue;L.push([d*(q===nepr?.3:q===a.tg?.6:q===e.zle&&e.hurtT<3?.3:1)*(q.bot?1:1.1),q,d])}
 L.sort((p,q)=>p[0]-q[0]);let t=null;for(let i=0;i<L.length&&i<3;i++)if(los(e,L[i][1])){t=L[i][1];break}
 if(t){const d=Math.hypot(t.x-e.x,t.z-e.z),msta=t===e.zle&&e.hurtT<3,kl=G.t<(a.klid||0),pomoz=pz&&oz&&(t===nepr||time-pz.posl<3&&d<34);
  if(G.t<(a.utek||0)&&d>4)t=null;                                                          // utíká a nestřílí
  else if(msta&&e.hp<42&&d>7&&oz&&!a.utikal&&rnd()<.6){a.utikal=1;a.utek=G.t+rnd(5,8);a.wp=krokK(e,e.x+(e.x-t.x)/d*38,e.z+(e.z-t.z)/d*38);a.typ='jdi';t=null}
  else if(pomoz)a.klid=0;                                                                  // parťák bojuje s tebou
  else if(t===a.tg){if(d>13&&e.hurtT>3.5&&a.see>6+a.odv*6){t=null;a.klid=G.t+rnd(7,13)}}    // dlouhou přestřelku na dálku vzdá
  else if(!msta){if(kl&&(d>4||a.klB))t=null;else if(rnd()>(d>(oz?4.5:2.5)?odvaha*(t.bot?1:1.7)*(oz?1:.3):.3+odvaha)){t=null;a.klB=d<4.5;a.klid=G.t+(a.klB?rnd(2,4):rnd(6,13))}else a.klB=0}} // ne každý hned střílí na každého
 if(t!==a.tg){if(!t&&a.tg&&!a.tg.dead&&oz&&!ven){a.wp=[a.tg.x,a.tg.z];a.typ='jdi'}a.tg=t;a.see=0}
 if(t){vyberBot(e,Math.hypot(t.x-e.x,t.z-e.z));if(rnd()<.22)a.str*=-1;a.typ=a.typ==='truhla'?'':a.typ;return}
 if(e.hp>60)a.utikal=0;if(e.uziva)return;if(e.hurtT>2.2&&!tady&&!(a.utek>G.t)){if(b.l>(om?1:0)&&e.hp<62)return pouzij(e,'lekarna');if(b.j&&e.stit<=75&&(e.stit<50||b.j>3))return pouzij(e,'jablko')}
 if(b.s<0||W[e.cur].melee||HAZ[e.cur])vyberBot(e,20);else if(e.hurtT>2&&b.z[b.s]?.m<W[e.cur].zas*.6)nabij(e);
 if(om&&(!ven||e.hp>45)&&zachranBot(e,om))return;
 if(pz&&!tady&&!mimo(pz.x,pz.z)&&(!ven||dP>16)){a.daleko=dP>20?a.daleko||G.t:0;if((dP>58||a.daleko&&G.t-a.daleko>9)&&pz.gr&&kPartakovi(e,pz.x,pz.z)){a.daleko=0;return}if(dP>8){a.wp=krokK(e,pz.x,pz.z);a.typ='parta';return}if(a.typ==='parta'){a.typ='';a.wp=null}}
 if(ven){if(!a.wp||a.typ!=='bour'||Math.hypot(a.wp[0]-e.x,a.wp[1]-e.z)<2.5){const u=Math.atan2(e.x-C.x,e.z-C.z)+rnd(-.6,.6),r=C.r*rnd(.1,.75);a.wp=krokK(e,C.x+Math.sin(u)*r,C.z+Math.cos(u)*r);a.typ='bour'}return}
 if(a.typ==='truhla'){const c=a.co;if(c.ot||(a.trp=(a.trp||0)+1)>70){a.zak.add(c.i);a.typ='';a.wp=null}else if(a.wp&&Math.hypot(a.wp[0]-e.x,a.wp[1]-e.z)<1.8&&Math.hypot(c.x-e.x,c.z-e.z)>2)a.wp=krokK(e,c.x,c.z);if(a.typ)return}
 if(a.typ==='vec'&&!veci.has(a.co?.id)){a.typ='';a.wp=null}
 const chce=om?1:pz?oz?b.l?0:.35:1:!oz?1:b.z.includes(null)?.75:b.j<4||b.l<1?.4:.12;
 if(a.typ!=='vec'){let n=null,nd=oz?16:32;for(const v of veci.values()){const d=Math.hypot(v.x-e.x,v.z-e.z);if(d<nd&&Math.abs(v.y-e.y)<2&&libiSe(e,v)&&!mimo(v.x,v.z)&&!(pz&&oz&&Math.hypot(v.x-pz.x,v.z-pz.z)<7)){nd=d;n=v}}if(n&&cesta(e.x,e.z,n.x,n.z)){a.typ='vec';a.co=n;a.wp=[n.x,n.z];return}}else return;
 if(!a.wp||Math.hypot(a.wp[0]-e.x,a.wp[1]-e.z)<2.2){a.wp=null;if(rnd()<chce){let n=null,nd=pz?24:oz?70:130;for(const c of truhly){if(c.ot||!c.zem&&Math.abs(c.y-e.y)>1.2||a.zak.has(c.i)||mimo(c.x,c.z)||mimo(c.x,c.z,k.cil)&&k.zbyva<40)continue;const d=Math.hypot(c.x-e.x,c.z-e.z)*(c.i>=POCET_TRUHEL?.5:1)+rnd(5);if(d<nd){nd=d;n=c}}if(n){a.typ='truhla';a.co=n;a.trp=0;a.ot=0;a.wp=krokK(e,n.x,n.z);return}}
  if(pz){if(rnd()<.25){const u=rnd(6.28);a.typ='jdi';a.wp=krokK(e,pz.x+Math.sin(u)*4,pz.z+Math.cos(u)*4)}return}
  const u=rnd(6.28),r=Math.sqrt(rnd())*Math.min(C.r*.85,150);a.typ='jdi';a.wp=Math.hypot(C.x-e.x,C.z-e.z)>C.r*.8||rnd()<.35?krokK(e,C.x+Math.sin(u)*r,C.z+Math.cos(u)*r):krokK(e,e.x+Math.sin(u)*45,e.z+Math.cos(u)*45);if(rnd()<.03)e.dance=rnd(1.5,3)}}
const DOHLED=44;
// tempo zápasu: když jich zbývá míň, než má, jsou boti opatrnější, když víc, jdou do sebe
const TEMPO=[1,.84,.7,.6,.5,.41,.33,.26,.2,.15,.11,.075,.05,.03,.015];let odvaha=.13,odvT=0;
function krokTempa(dt){if((odvT-=dt)>0)return;odvT=1;const m=Math.min(13.99,G.t/60),i=m|0,o=Math.max(1.6,G.hraci*lerp(TEMPO[i],TEMPO[i+1],m-i));odvaha=clamp(.13*Math.pow(zive().length/o,6),.01,.95)}
const libiSe=(e,v)=>{if(vejde(e,v))return true;if(!W[v.k]||HAZ[v.k])return false;let m=1e9;for(const z of e.bat.z)m=Math.min(m,cenaZbrane(z));return cenaZbrane(v)>m+9&&!e.bat.z.some(z=>z.k===v.k)};
function vezmiBot(e,v){if(vejde(e,v)){seber(e,v);return}const s=e.bat.s;e.bat.s=e.bat.z.reduce((m,q,j)=>cenaZbrane(q)<cenaZbrane(e.bat.z[m])?j:m,0);vymen(e,v);e.bat.s=nejSlot(e);srovnejRuku(e)}
function otevriBot(e,c){const L=obsah(c.i);let m=0;L.forEach((v,j)=>{if(dej(e,{...v})===0)m|=1<<j});otevri(c,e,m);if(G.online)udalost(3,e.id,c.i,m);e.ai.typ='';e.ai.wp=null;e.ai.t=0;const s=nejSlot(e);if(s>=0&&e.bat.s!==s){e.bat.s=s;srovnejRuku(e)}}
const dParta=e=>{const p=partak(e);return p?Math.hypot(p.x-e.x,p.z-e.z):0};
function think(e,dt){const a=e.ai,D=G.diff,slepy=e.oslep>.2;if(slepy){a.tg=null;a.see=0;a.t=Math.max(a.t,.12)}a.t-=dt;if(a.t<=0){a.t=rnd(.26,.52)*(vzdal(e.x,e.z)>90?1.6:1);rozhodni(e)}krokLeceni(e,dt);krokZvedaniBot(e,dt);
 let mx=0,mz=0,sp=4.7+sila(e)*.09;if(a.tg&&spolu(e,a.tg))a.tg=null;const q=a.tg;
 if(q&&!q.dead){a.see+=dt;e.dance=0;if(e.uziva)prerus(e);const dx=q.x-e.x,dz=q.z-e.z,d=Math.hypot(dx,dz)||1,w=W[e.cur],dy=uhel(Math.atan2(dx,dz)-e.yaw);e.yaw+=clamp(dy,-dt*7,dt*7);e.pitch=lerp(e.pitch,Math.atan2(q.y+1.1-niz(q)*.8-e.y-OCI,d),Math.min(1,dt*10));
  const chci=DOSTREL[e.cur],f=d>chci+(w.melee?.2:3)?1:d<chci*.6&&!w.melee?-.8:0;mx=dx/d*f-dz/d*a.str*(w.melee?.2:.6);mz=dz/d*f+dx/d*a.str*(w.melee?.2:.6);if(a.ven){const C=K0.cil,l=Math.hypot(C.x-e.x,C.z-e.z)||1;mx=mx*.4+(C.x-e.x)/l;mz=mz*.4+(C.z-e.z)/l}
  if(a.pauza>0)a.pauza-=dt;else if(a.see>[.95,.62,.36][D]&&Math.abs(dy)<.22&&d<w.range*.92+(w.proj?60:0)&&(!w.melee||d<w.range-.2)){const er=[.085,.055,.03][D]*(1.25-sila(e)*.06)*(e.cur==='snipa'?.75:1)*(Math.hypot(q.vx,q.vz)>3?1.3:1),z=eye(e,_a),v=_f.set(q.x-z.x+rnd(-er,er)*d,q.y+1.1-niz(q)*.8-z.y+rnd(-er,er)*d*.7,q.z-z.z+rnd(-er,er)*d);if(HAZ[e.cur])v.y+=d*.05;if(e.cd<=0&&!(e.nabT>0)){const au=W[e.cur].auto;attack(e,v.normalize().clone());if(au&&(a.d=(a.d||5)-1)<=0){a.d=3+rnd(6)|0;a.pauza=rnd(.35,.9)}}}}
 // oslepený bot se jen motá na místě
 else if(slepy){const u=e.yaw+Math.sin(time*2.3+e.ph*7)*.9;e.dance=0;mx=Math.sin(u)*.38;mz=Math.cos(u)*.38;e.yaw+=Math.sin(time*1.9+e.ph*5)*dt*1.7}
 else if(a.wp&&!(e.dance>0)){const dx=a.wp[0]-e.x,dz=a.wp[1]-e.z,d=Math.hypot(dx,dz)||1;mx=dx/d;mz=dz/d;e.yaw+=clamp(uhel(Math.atan2(mx,mz)-e.yaw),-dt*5,dt*5);e.pitch=lerp(e.pitch,0,Math.min(1,dt*4));if(a.typ==='bour')sp=6.5;else if(a.typ==='parta')sp=dParta(e)>14?8.2:6.4;
  if(a.typ==='truhla'&&Math.hypot(a.co.x-e.x,a.co.z-e.z)<1.7&&Math.abs(a.co.y-e.y)<1.6){mx=mz=0;if((a.ot=(a.ot||0)+dt)>.95){a.ot=0;otevriBot(e,a.co)}}
  else if(a.typ==='vec'&&d<1.3){const v=veci.get(a.co.id);if(v&&libiSe(e,v))vezmiBot(e,v);a.typ='';a.wp=null}}
 if(e.uziva)sp*=.55;if(e.plave){sp*=e.nese?.7:.95;if(a.wp&&!a.tg&&rnd()<dt*.2)skokZVody(e)}else sp*=brod(e);
 if(a.side>0){a.side-=dt;const x=mx;mx=mx*.2-mz*a.str;mz=mz*.2+x*a.str}
 const l=Math.hypot(mx,mz);if(l>1){mx/=l;mz/=l}e.vx=lerp(e.vx,mx*sp,Math.min(1,dt*8));e.vz=lerp(e.vz,mz*sp,Math.min(1,dt*8));
 const m=move(e,dt);if(!e.gr&&l>.3&&e.vy<3)zkusVylezt(e,mx,mz);if(l>.3&&!e.spl&&m<sp*dt*.35){a.st=(a.st||0)+dt;if(a.st>.25){a.st=0;a.stN++;a.side=rnd(.5,1.3);if(rnd()<.6)a.str*=-1;if(e.gr&&rnd()<.6)e.vy=7.6;if(rnd()<.4){a.wp=null;a.typ=a.typ==='truhla'?'truhla':'';if(a.typ)a.wp=krokK(e,a.co.x,a.co.z)}
   // zaseknutý bot, kterého nikdo nevidí, se posune na volné místo
   if(a.stN>9&&vzdal(e.x,e.z)>55){const s=blizkeMisto(e.x+rnd(-14,14),e.z+rnd(-14,14));if(s){postav(e,s[0],s[1]);a.stN=0;a.wp=null;a.typ=''}}}}else{a.st=0;if(l>.3)a.stN=Math.max(0,a.stN-dt*.5)}
 naSkokan(e)}
function naSkokan(e){if(!e.gr||e.vy>0)return;for(const s of skokani)if(Math.abs(s.x-e.x)<1.15&&Math.abs(s.z-e.z)<1.15&&Math.abs(e.y-s.y)<.9){if(e.bot&&!(e.ai?.typ==='bour'&&rnd()<.02))return;e.vy=s.v;e.gr=0;const d=vzdal(s.x,s.z);if(d<50){zvuk('skoc',e.me?.8:hlasit(s.x,s.z)*.6);prach(s.x,s.y+.2,s.z,10,2.4,.3,[.9,.88,.82])}if(e.me)vibruj(.5,120);return}}

/* ---------- STŘELY A KROK SVĚTA ---------- */
function strely(dt){for(let i=projs.length;i--;){const p=projs[i],P=p.o.position;p.l-=dt;let end=p.l<=0;if(HAZ[p.k])p.v.y-=17*dt;const l=p.v.length()*dt,d=_e.copy(p.v).normalize(),t=rayWorld(P,d,l),h=rayEnt(P,d,l,p.e);
  if(h&&h.t<=t){P.addScaledVector(d,h.t);end=1}else if(t<l){P.addScaledVector(d,Math.max(0,t-.1));if(p.k==='raketomet'||p.k==='bomba')end=1;else if(floorAt(P.x,P.z,P.y+.3)>P.y-.3){p.v.y=Math.abs(p.v.y)*.35;p.v.x*=.45;p.v.z*=.45}else{p.v.x*=-.4;p.v.z*=-.4}}else P.addScaledVector(d,l);
  {const w=vodaV(P.x,P.z);if(P.y<w&&hAt(P.x,P.z)<w-.1){if(!p.voda){p.voda=1;cakanec(P.x,w,P.z,p.k==='bomba'?.7:.3);zvuk('cak',hlasit(P.x,P.z)*.7)}if(HAZ[p.k]&&p.k!=='bomba'){P.y=w;p.v.y=Math.max(0,p.v.y);p.v.x*=.86;p.v.z*=.86}else end=1}}P.y=Math.max(P.y,hAt(P.x,P.z)+.08);if(HAZ[p.k]){p.o.rotation.x+=dt*8;if(p.k==='bomba')castice(P.x,P.y+.2,P.z,rnd(-.6,.6),rnd(.4,1.4),rnd(-.6,.6),rnd(.2,.45),.09,0,2,.5,JISK,1,1)}else castice(P.x-d.x*.3,P.y-d.y*.3,P.z-d.z*.3,rnd(-.3,.3),rnd(.1,.5),rnd(-.3,.3),.9,.22,.8,-.2,1.5,[.62,.58,.54],.5,0);if(Math.abs(P.x)>H+30||Math.abs(P.z)>H+30)end=1;
  if(end){boom(P.clone(),p.k,p.e,p.real);scene.remove(p.o);projs.splice(i,1)}}}
let krokC=0;
function svet(dt){if((tymT-=dt)<=0)tymy();krokTempa(dt);krokC++;zvTok=0;krokKola(dt);for(const e of[...ents]){e.cd-=dt;krokNabijeni(e,dt);e.sw-=dt;e.inv-=dt;e.hurtT+=dt;if(e.oslep>0){e.oslep=e.dead?0:e.oslep-dt;if(!e.me&&e.oslep>.2&&(krokC+(e.i||0))%9===0){const u=time*5;castice(e.x+Math.sin(u)*.32,e.y+2-niz(e),e.z+Math.cos(u)*.32,0,.15,0,.5,.11,0,0,0,[1,.96,.62],1,1)}}if(e.strilel>0)e.strilel-=dt;if(e.dance>0)e.dance-=dt;const dc=e.dr&&!e.dead?1:0;e.drp=dc>e.drp?Math.min(dc,e.drp+dt*5.5):Math.max(dc,e.drp-dt*5.5);
  if(e.dead){e.deadT=e.lez?Math.min(3,e.deadT+dt):e.deadT+dt;continue}
  if(e.me)player(dt);else if(e.rem||e.pup)dohon(e,dt);else if(vzdal(e.x,e.z)>85){e.sk=(e.sk||0)+dt;if((krokC+e.i)%2)continue;think(e,Math.min(.1,e.sk));e.sk=0}else{think(e,dt);e.sk=0}}
 krokZachrany(dt);krokVody(dt);strely(dt);silyEfekty(dt)}
