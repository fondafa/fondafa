'use strict';
/* Ovládání: klávesnice s myší, dotyk a ovladač. Všechno jde přes stejný seznam akcí, který si hráč přenastaví. */
let drz={},yaw=0,pitch=0,fire=0,tuk=0,touch=matchMedia('(pointer:coarse)').matches,zarizeni=touch?'dotyk':'mys',wasLock=0,joy={id:null,x:0,y:0},look={id:null},fireId=null,paused=0,vBatohu=0,nastZ=0;
const jeHra=()=>mode==='play'&&!paused&&!vBatohu&&!nastZ,muze=()=>jeHra()&&me&&!me.dead;
const setTouch=v=>{touch=v;document.body.classList.toggle('touch',v);if(W0)size();if(v)zarizeni='dotyk';else if(zarizeni==='dotyk')zarizeni='mys';listaK='';napoveda()};
function lock(){if(touch||zarizeni==='pad')return;try{const p=cv.requestPointerLock?.();p?.catch?.(()=>{})}catch(e){}}
const unlock=()=>{try{document.exitPointerLock?.()}catch(e){}};
document.addEventListener('pointerlockchange',()=>{const l=document.pointerLockElement===cv;if(!l&&wasLock&&muze())pause();wasLock=l});
// citlivost v procentech zvlášť pro každé ovládání: do stran, nahoru a dolů, při zamíření, se snipou
const CIT={dotyk:['dSen','dSenY','dSenM','dSenS'],mys:['sen','senY','senM','senS'],pad:['padSen','padSenY','padSenM','padSenS']};
const cit=(d,i)=>S.set[CIT[d][i]]??(i===1?cit(d,0):i===3?cit(d,2):i===2&&d!=='mys'?cit('mys',2):100);
const turn=(dx,dy)=>{yaw-=dx;pitch=clamp(pitch-dy,-1.25,1.25)};
const toc=(d,dx,dy)=>{const w=W[me.cur],m=mirim?cit(d,w.zoom?3:2)/100*1.15/(w.zam||1.2):1;turn(dx*cit(d,0)/100*m,dy*cit(d,1)/100*m)};

/* ---------- AKCE ---------- */
const hluboko=e=>e.y<vodaV(e.x,e.z)-.35;
function vstan(){if(!me.dr)return true;if(!vstane(me)){toast(jz`Tady se nejde narovnat.`);return false}me.dr=0;return true}
function skrc(){if(me.leti>0)return; // při letu drží skrčení dolů a skok nahoru
 if(!me.dr&&zkusKlouzat(me))return;
 if(S.set.drDrz&&!hluboko(me)){me.dr=1;me.dance=0;return}if(me.dr){vstan();return}if(hluboko(me))return;me.dr=1;me.dance=0}
const jump=()=>{if(me.plave&&!(me.leti>0)){skokZVody(me);return}if(!(me.leti>0))skocit(me)};
function zamir(v){if(v&&(W[me.cur].melee||HAZ[me.cur]||me.uziva))v=0;if(mirim!==v){mirim=v;me.dance=0}}
function dalsiZbran(o){const L=[0,1,2].filter(i=>me.bat.z[i]);if(!L.length)return;const i=L.indexOf(me.bat.s);vyber(me,L[i<0?0:(i+o+L.length)%L.length])}
function tanec(){if(me.nese||me.plave||!vstan())return;me.dance=me.dance>0?0:999;me.danceId=S.dance;me.yaw=yaw+PI;mirim=0;prerus(me)}
function start1(a){if(a==='pauza'){if(mode!=='play')return;if(vBatohu)zavriBatoh();else if(nastZ)zavriNast();else paused?resume():pause();return}if(a==='batoh'&&mode==='play'&&!paused&&!nastZ&&!me?.dead){vBatohu?zavriBatoh():otevriBatoh();return}
 if(mode==='play'&&me?.dead&&!paused&&(a==='utok'||a==='skok'||a==='dalsi')&&!$('konec').classList.contains('on')){$('divD').click();return}
 if(!muze())return;if(zarizeni==='pad'){const i=['tanec','zahodit'].indexOf(a);if(i>=0&&sily[i]&&silAkce(i)===a)a='sila'+(i+1)}drz[a]=1;
 if(a==='utok')tuk=.25;else if(a==='skok')jump();else if(a==='drep')skrc();else if(a==='sprint')vstan();else if(a==='mirit')zamir(S.set.mirTog||touch?mirim?0:1:1);else if(a==='akce')nabidka||zarizeni!=='pad'?akce():nabij(me);else if(a==='nabit')nabij(me);else if(a==='zada')zada();else if(a==='z1'||a==='z2'||a==='z3')vyber(me,+a[1]-1);else if(a==='dalsi')dalsiZbran(1);else if(a==='predchozi')dalsiZbran(-1);else if(a==='jablko'||a==='lekarna')pouzij(me,a);else if(a==='ruce'){me.bat.s=-1;srovnejRuku(me);mirim=0;listaK=''}else if(a==='zahodit'){if(me.bat.s>=0)zahodSlot(me,me.bat.s)}else if(a==='sila1'||a==='sila2')pouzijSilu(+a[4]-1);else if(a==='oznac')oznac();else if(a==='tanec')tanec()}
function konec1(a){delete drz[a];if(a==='mirit'&&!S.set.mirTog&&!touch&&me)mirim=0}
const pustVse=()=>{drz={};fire=0;fireId=null;if(me)mirim=0};

/* ---------- KLÁVESNICE A MYŠ ---------- */
let ceka=null; // když se nastavuje, čeká se na novou klávesu nebo tlačítko
const najdi=kod=>AKCE.filter(q=>klavesa(q[0])===kod).map(q=>q[0]);
const SIPKY={ArrowUp:'vpred',ArrowDown:'vzad',ArrowLeft:'vlevo',ArrowRight:'vpravo'};
function stisk(kod){if(ceka?.t==='klav'){nastavKlavesu(ceka.a,kod);return true}let n=0;for(const a of najdi(kod)){start1(a);n=1}if(!n&&SIPKY[kod]){start1(SIPKY[kod]);n=1}return n}
function pusteni(kod){for(const a of najdi(kod))konec1(a);if(SIPKY[kod])konec1(SIPKY[kod])}
addEventListener('keydown',e=>{if(e.code==='Escape'){for(const i of['vyb','kamN','kam','zeb','odm','dva','znovu'])if($(i).classList.contains('on')){$(i).classList.remove('on');if(i==='kamN')size();return}if(ceka){ceka=null;kresliNast();return}if(mode==='shop'){$('shopX').click();return}if(mode==='play'){if(vBatohu)zavriBatoh();else if(nastZ)zavriNast();else if(!paused)pause();else if(performance.now()-pauzaOd>350)resume()}else if(mode==='nast')zavriNast();return}
 if(ceka?.t==='klav'){e.preventDefault();if(!e.repeat)stisk(e.code);return}if(e.target.matches?.('input,select')||mode!=='play')return;if(!paused&&!nastZ&&(e.code==='Tab'||e.code==='Space'||e.code.startsWith('Arrow')||najdi(e.code).length&&!e.ctrlKey&&!e.metaKey))e.preventDefault();if(e.repeat)return;if(!touch&&zarizeni!=='mys'){zarizeni='mys';listaK=''}stisk(e.code)});
addEventListener('keyup',e=>pusteni(e.code));addEventListener('blur',pustVse);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&muze())pause()});
addEventListener('mousemove',e=>{if(muze()&&!touch&&document.pointerLockElement===cv)toc('mys',e.movementX*.0024,e.movementY*.0024);else if(jeHra()&&me?.dead&&!touch&&document.pointerLockElement===cv)turn(e.movementX*.0024,e.movementY*.0024)});
// levé tlačítko se nastaví klepnutím na čekající políčko, ostatní tlačítka kdekoli
let ceka2=0;addEventListener('mousedown',e=>{ceka2=0;if(ceka?.t!=='klav'||performance.now()-ceka.od<250)return;if(e.button===0&&e.target.closest?.('.kl button')?.dataset.a!==ceka.a)return;e.preventDefault();ceka2=e.button===0;stisk('Mouse'+e.button)},{capture:true});
addEventListener('wheel',e=>{if(ceka?.t==='klav'){stisk(e.deltaY>0?'WheelDown':'WheelUp');return}if(muze())stisk(e.deltaY>0?'WheelDown':'WheelUp')},{passive:true});
// v otočené hře by systémový výběr vyskočil na výšku, proto má vlastní
document.addEventListener('click',e=>{if(!otoc)return;const s=e.target.closest?.('label.row')?.querySelector('select');if(!s||s.disabled)return;e.preventDefault();$('vybH').textContent=s.closest('label').firstChild.textContent.trim();$('vybL').replaceChildren(...[...s.options].filter(o=>!o.hidden&&!o.disabled).map(o=>{const b=document.createElement('button');b.className='btn'+(o.value===s.value?' red':'');b.textContent=o.textContent;b.onclick=()=>{$('vyb').classList.remove('on');if(s.value!==o.value){s.value=o.value;s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}))}SFX.klik()};return b}));$('vyb').classList.add('on')},{capture:true});
// posuvníky v otočené hře: hodnota podle prstu
let posuv=null;const posunPrstem=e=>{const s=posuv,r=obd(s),k=clamp((PX(e)-r.left-9)/(r.width-18),0,1),st=+s.step||1,v=+s.min+Math.round(k*(s.max-s.min)/st)*st;if(+s.value!==v){s.value=v;s.dispatchEvent(new Event('input',{bubbles:true}))}};
document.addEventListener('touchstart',e=>{if(otoc&&e.target.matches?.('input[type=range]'))e.preventDefault()},{passive:false,capture:true});
document.addEventListener('pointerdown',e=>{if(otoc&&e.target.matches?.('input[type=range]')){posuv=e.target;posunPrstem(e)}},{capture:true});addEventListener('pointermove',e=>{if(posuv)posunPrstem(e)});for(const u of['pointerup','pointercancel'])addEventListener(u,()=>posuv=null);
$('vyb').addEventListener('click',e=>{if(e.target===$('vyb'))$('vyb').classList.remove('on')});
addEventListener('contextmenu',e=>e.preventDefault());
// iPhone po zavření klávesnice nechá stránku posunutou a pak by se klepalo vedle
document.addEventListener('focusout',e=>{if(e.target.matches?.('#jmI,#kamI,#prI'))for(const t of[60,400])setTimeout(()=>{if(document.activeElement?.tagName!=='INPUT'){scrollTo(0,0);size()}},t)});

/* ---------- DOTYK A TLAČÍTKA MYŠI NA PLOŠE ---------- */
const naChuzi=x=>S.set.dStr?x>W0*.55:x<W0*.45;
cv.addEventListener('pointerdown',e=>{audio();if(!jeHra())return;if(e.pointerType==='touch'){if(!touch)setTouch(true);zarizeni='dotyk';e.preventDefault();if(naChuzi(PX(e))&&joy.id===null&&!me.dead){joy={id:e.pointerId,ox:PX(e),oy:PY(e),x:0,y:0};stick()}else if(look.id===null)look={id:e.pointerId,x:PX(e),y:PY(e)};return}
 if(touch)setTouch(false);if(zarizeni!=='mys'){zarizeni='mys';listaK=''}if(document.pointerLockElement!==cv)lock()});
// pointerdown přijde jen u prvního tlačítka myši, mousedown u každého: jinak by při míření nešlo střílet
cv.addEventListener('mousedown',e=>{if(touch||!jeHra())return;if(e.button===1)e.preventDefault();stisk('Mouse'+e.button)});
addEventListener('pointermove',e=>{if(e.pointerId===joy.id){let dx=PX(e)-joy.ox,dy=PY(e)-joy.oy,l=Math.hypot(dx,dy),m=52;joy.plno=l>m*1.15&&dy<-Math.abs(dx)*.6;if(l>m){dx*=m/l;dy*=m/l}joy.x=dx/m;joy.y=dy/m;stick()}else if(e.pointerId===look.id&&jeHra()&&me){const k=.0062;toc('dotyk',(PX(e)-look.x)*k,(PY(e)-look.y)*k);look.x=PX(e);look.y=PY(e)}});
const up=e=>{if(e.pointerId===joy.id){joy={id:null,x:0,y:0};stick()}if(e.pointerId===look.id)look={id:null};if(e.pointerType==='touch'){if(e.pointerId===fireId){fire=0;fireId=null}}else pusteni('Mouse'+Math.max(0,e.button))};addEventListener('pointerup',up);addEventListener('pointercancel',up);addEventListener('mouseup',e=>pusteni('Mouse'+e.button));
$('bFire').addEventListener('pointerdown',e=>{e.preventDefault();if(uprava)return;audio();if(!muze())return;fire=1;tuk=.25;fireId=e.pointerId;$('bFire').releasePointerCapture?.(e.pointerId);if(look.id===null)look={id:e.pointerId,x:PX(e),y:PY(e)}});
const tb=(i,a)=>$(i).addEventListener('pointerdown',e=>{e.preventDefault();if(!uprava)start1(a),delete drz[a]});
// skok a skrčení se při letu drží
const tbD=(i,a,kdy)=>{let id=null;$(i).addEventListener('pointerdown',e=>{e.preventDefault();if(uprava)return;start1(a);if(kdy()){id=e.pointerId;if($(i).hasPointerCapture?.(id))$(i).releasePointerCapture(id)}else delete drz[a]});for(const u of['pointerup','pointercancel'])addEventListener(u,e=>{if(e.pointerId===id){id=null;delete drz[a]}})};
tbD('bJump','skok',()=>me?.leti>0);tbD('bDrep','drep',()=>S.set.drDrz||me?.leti>0);tb('bSil0','sila1');tb('bSil1','sila2');tb('bAim','mirit');tb('bDance','tanec');tb('bOzn','oznac');tb('bUse','akce');tb('bZad','zada');tb('bNab','nabit');tb('zas','nabit');$('bBag').addEventListener('click',()=>{if(!uprava)start1('batoh')});
function stick(){const s=$('stick'),b=joy.id===null,n=H0<500,x=b?S.set.dStr?W0-78:78:joy.ox,y=b?H0-(n?140:256):joy.oy;s.style.left=x-60+'px';s.style.top=y-60+'px';s.style.opacity=b?.55:1;s.classList.toggle('bezi',!!joy.plno);s.firstElementChild.style.transform=`translate(${joy.x*40}px,${joy.y*40}px)`}

/* rozmístění tlačítek na dotyk */
const TLAC=['bFire','bJump','bDrep','bAim','bUse','bZad','bNab','bSil0','bSil1','bDance','bBag','bOzn'];let uprava=0;const orient=()=>H0>W0?'v':'s';
function rozmisti(){document.body.classList.toggle('levak',!!S.set.dStr);$('hud').style.setProperty('--dv',(S.set.dVel||100)/100);for(const i of TLAC){const p=S.set.dPoz[i+orient()],s=$(i).style;if(Array.isArray(p)){s.left=clamp(p[0],.04,.96)*100+'%';s.top=clamp(p[1],.06,.96)*100+'%';s.right=s.bottom='auto';s.transform='translate(-50%,-50%)'}else s.left=s.top=s.right=s.bottom=s.transform=''}stick()}
let tah=null;for(const i of TLAC)$(i).addEventListener('pointerdown',e=>{if(!uprava)return;e.stopPropagation();tah={i,id:e.pointerId}});
addEventListener('pointermove',e=>{if(tah&&e.pointerId===tah.id){S.set.dPoz[tah.i+orient()]=[PX(e)/W0,PY(e)/H0].map(v=>Math.round(v*1000)/1000);rozmisti()}});addEventListener('pointerup',e=>{if(tah?.id===e.pointerId){tah=null;save()}});
function upravuj(v){uprava=v;document.body.classList.toggle('uprava',!!v);document.body.classList.toggle('touch',v||touch);$('settings').classList.toggle('on',!v);$('hud').classList.toggle('on',v||mode==='play');$('bUse').textContent=jz`Otevřít`;$('bJump').textContent=jz`Skok`;$('bDrep').textContent=jz`Skrčit`;$('bDrep').s=null;$('bDrep').classList.remove('on');$('letB').hidden=true;kresliSily();if(v)listaDolu();rozmisti()}
$('uprav').onclick=()=>upravuj(1);$('uprH').onclick=()=>{upravuj(0);save()};$('uprV').onclick=()=>{for(const i of TLAC)delete S.set.dPoz[i+orient()];rozmisti();save()};

/* ---------- OVLADAČ ---------- */
let padDrz={},padStav='zadny',padId='',padPohyb={x:0,y:0},navT=0,padG=null;
const PAD_X=['A','B','X','Y','LB','RB','LT','RT',jz`Zobrazení`,'Menu',jz`Levá páčka`,jz`Pravá páčka`,jz`Kříž nahoru`,jz`Kříž dolů`,jz`Kříž vlevo`,jz`Kříž vpravo`],PAD_P=['✕','○','□','△','L1','R1','L2','R2','Create','Options','L3','R3',jz`Kříž nahoru`,jz`Kříž dolů`,jz`Kříž vlevo`,jz`Kříž vpravo`];
const jePS=()=>/playstation|dualsense|dualshock|054c/i.test(padId),padN=b=>b==null?jz`nenastaveno`:(jePS()?PAD_P:PAD_X)[b]||jz`Tlačítko `+(b+1);
function vibruj(s,ms){if(zarizeni!=='pad'||!S.set.padVib||!padG)return;try{padG.vibrationActuator?.playEffect?.('dual-rumble',{duration:ms,strongMagnitude:s,weakMagnitude:Math.min(1,s*1.2)})?.catch?.(()=>{})}catch(e){}}
function ctiPad(dt){let L=[];try{L=navigator.getGamepads?.()||[]}catch(e){padStav='blok';return}const g=[...L].find(p=>p&&p.connected&&p.buttons.length>=10);if(!g){if(padStav==='ok'){padStav='zadny';if(zarizeni==='pad'){zarizeni=touch?'dotyk':'mys';if(muze())pause()}}padPohyb.x=padPohyb.y=0;return}
 if(padStav!=='ok'||padId!==g.id){padStav='ok';padId=g.id;if(mode==='nast'||nastZ)kresliNast()}padG=g;
 const mz=(S.set.padMrt||14)/100,osa=(a,b)=>{const x=g.axes[a]||0,y=g.axes[b]||0,l=Math.hypot(x,y);if(l<mz)return[0,0];const k=Math.min(1,(l-mz)/(1-mz))/l;return[x*k,y*k]},[lx,ly]=osa(0,1),[rx,ry]=osa(2,3);let neco=Math.hypot(lx,ly,rx,ry)>.25;const hr=[];
 g.buttons.forEach((b,i)=>{const d=b.pressed||b.value>.45;if(d&&!padDrz[i]){hr.push(i);neco=1}else if(!d&&padDrz[i]&&mode==='play')for(const[a]of AKCE)if(padT(a)===i){delete drz[a];if(a==='mirit'&&me)mirim=0;}padDrz[i]=d});
 if(neco&&zarizeni!=='pad'){zarizeni='pad';listaK='';audio()}if(zarizeni!=='pad'){padPohyb.x=padPohyb.y=0;return}
 if(ceka?.t==='pad'){if(hr.length)nastavPad(ceka.a,hr[0]);return}
 if(muze()){padPohyb.x=lx;padPohyb.y=-ly;for(const i of hr)for(const[a]of AKCE)if(padT(a)===i&&!['vpred','vzad','vlevo','vpravo'].includes(a)){start1(a);if(a==='mirit')zamir(1);if(a==='batoh'||a==='pauza')break}
  if(!muze())return;const m=Math.hypot(rx,ry),kr=m*m*.75+m*.25,v=dt*3.3*kr*(brzdaMireni()?.55:1);if(m>0)toc('pad',rx/m*v,(S.set.padY?-1:1)*ry/m*v*.72);return}
 padPohyb.x=padPohyb.y=0;if(mode==='play'&&me?.dead&&!paused&&!nastZ&&!$('konec').classList.contains('on')){turn(rx*dt*2.4,ry*dt*1.6);for(const i of hr){if(i===0)$('divD').click();if(i===1)$('divV').click();if(i===9)pause()}return}
 // menu: páčka nebo kříž vybírá, A potvrdí, B vrací
 for(const i of hr){if(i===0)document.querySelector('.vyber')?.matches('select')?posunHodnotu(1):document.querySelector('.vyber')?.click();else if(i===1)zpet();else if(i===9&&mode==='play')start1('pauza');else if(i===8&&vBatohu)zavriBatoh();else if(i>11){vyberSmer(i===14?-1:i===15?1:0,i===12?-1:i===13?1:0);navT=.32}}
 if((navT-=dt)<=0&&Math.hypot(lx,ly)>.55){navT=.2;Math.abs(lx)>Math.abs(ly)?vyberSmer(Math.sign(lx),0):vyberSmer(0,Math.sign(ly))}}
function brzdaMireni(){if(!S.set.pomoc||!me)return false;const f=fwd(yaw,pitch,_d);for(const q of ents){if(q===me||q.dead)continue;_b.set(q.x-cam.position.x,q.y+1.1-cam.position.y,q.z-cam.position.z);const d=_b.length();if(d>60||d<1)continue;if(_b.divideScalar(d).dot(f)>Math.cos(Math.max(.035,.7/d)))return true}return false}
const okna=()=>['load','vyb','pozv','kamN','kam','zeb','odm','dva','batoh','settings','pause','konec','shop','volba','menu'].map($).find(s=>s.classList.contains('on'));
const zpet=()=>{if(ceka){ceka=null;kresliNast();return}const o=okna();if(!o)return;const x=o.querySelector('.x');if(x)x.click();else if(o.id==='vyb')o.classList.remove('on');else if(o.id==='pozv')$('pozN').click();else if(o.id==='dva')$('dvaX').click();else if(o.id==='pause')resume()};
function posunHodnotu(o){const e=document.querySelector('.vyber');if(!e)return false;if(e.matches('input[type=range]')){e.value=+e.value+(+e.step||1)*o;e.dispatchEvent(new Event('input',{bubbles:true}));return true}if(e.matches('select')){const n=e.options.length;e.selectedIndex=(e.selectedIndex+o+n)%n;e.dispatchEvent(new Event('input',{bubbles:true}));return true}return false}
function vyberSmer(x,y){const o=okna();if(!o)return;const L=[...o.querySelectorAll('button,input,select')].filter(e=>!e.disabled&&e.offsetParent!==null&&!e.closest('[hidden]'));let a=document.querySelector('.vyber');if(a&&!o.contains(a)){a.classList.remove('vyber');a=null}if(!L.length)return;if(a&&x&&posunHodnotu(x))return;let n=null;if(!a)n=o.querySelector('.btn.red:not(.x)')||L[0];else{const r=obd(a),cx=(r.left+r.right)/2,cy=(r.top+r.bottom)/2;let b=1e9;for(const e of L){if(e===a)continue;const q=obd(e),dx=(q.left+q.right)/2-cx,dy=(q.top+q.bottom)/2-cy,p=x?dx*x:dy*y,k=x?Math.abs(dy):Math.max(0,Math.abs(dx)-(q.width+r.width)/2);if(p<=4)continue;const c=p+k*2.4;if(c<b){b=c;n=e}}}
 if(!n)return;a?.classList.remove('vyber');n.classList.add('vyber');n.scrollIntoView({block:'nearest'});SFX.klik()}
addEventListener('pointerdown',()=>document.querySelector('.vyber')?.classList.remove('vyber'),{capture:true});

/* ---------- NÁZVY KLÁVES ---------- */
const KN={Space:jz`Mezerník`,ShiftLeft:jz`Levý Shift`,ShiftRight:jz`Pravý Shift`,ControlLeft:jz`Levý Ctrl`,ControlRight:jz`Pravý Ctrl`,AltLeft:jz`Levý Alt`,AltRight:jz`Pravý Alt`,Tab:'Tab',Enter:'Enter',Backspace:'Backspace',CapsLock:'Caps Lock',Mouse0:jz`Levé tlačítko`,Mouse1:jz`Prostřední tlačítko`,Mouse2:jz`Pravé tlačítko`,Mouse3:jz`Boční tlačítko 1`,Mouse4:jz`Boční tlačítko 2`,WheelDown:jz`Kolečko dolů`,WheelUp:jz`Kolečko nahoru`,ArrowUp:jz`Šipka nahoru`,ArrowDown:jz`Šipka dolů`,ArrowLeft:jz`Šipka vlevo`,ArrowRight:jz`Šipka vpravo`,Backquote:jz`Klávesa pod Esc`,Minus:'-',Equal:'=',Comma:',',Period:'.',Slash:'/',Semicolon:jz`Ů`,Quote:jz`§`,BracketLeft:jz`Ú`,BracketRight:jz`)`,Backslash:'\\',IntlBackslash:'< >'};
let rozl=null;try{navigator.keyboard?.getLayoutMap?.().then(m=>{rozl=m}).catch(()=>{})}catch(e){}
const nazevKl=k=>!k?jz`nenastaveno`:KN[k]||(k.startsWith('Digit')?k[5]:k.startsWith('Numpad')?'Num '+k.slice(6):rozl?.get(k)?.toUpperCase()||(k.startsWith('Key')?k[3]:k));
const kratce=k=>({Mouse0:'LTM',Mouse1:'STM',Mouse2:'PTM',Space:jz`Mez.`,ShiftLeft:'Shift',ControlLeft:'Ctrl',AltLeft:'Alt'})[k]||nazevKl(k);
const PAD_K=['A','B','X','Y','LB','RB','LT','RT','⧉','☰','L3','R3','↑','↓','←','→'],PAD_KP=['✕','○','□','△','L1','R1','L2','R2','⧉','☰','L3','R3','↑','↓','←','→'],popisek=a=>zarizeni==='pad'?(jePS()?PAD_KP:PAD_K)[padT(a)]||'':kratce(klavesa(a));
// když je klávesa už obsazená, obě akce si ji prohodí
function nastavKlavesu(a,kod){const st=klavesa(a),j=AKCE.find(q=>q[0]!==a&&klavesa(q[0])===kod);S.set.klav[a]=kod;let t='';if(j){S.set.klav[j[0]]=st;t=nazevKl(kod)+jz` měla akce `+j[1]+jz`, dostala za ni `+nazevKl(st)+'.'}ceka=null;save();kresliNast();if(t)toast2(t);listaK='';napoveda()}
function nastavPad(a,b){const st=padT(a),j=AKCE.find(q=>q[0]!==a&&padT(q[0])===b);S.set.padT[a]=b;let t='';if(j){S.set.padT[j[0]]=st;t=padN(b)+jz` měla akce `+j[1]+jz`, dostala za ni `+padN(st)+'.'}ceka=null;save();kresliNast();if(t)toast2(t);listaK=''}
let t2T=0;function toast2(s){const e=$(nastT==='pad'?'padS':'resK');clearTimeout(t2T);if(nastT==='pad'){e.textContent=s;t2T=setTimeout(kresliNast,3500)}else{e.textContent=s;t2T=setTimeout(()=>{e.textContent=jz`Vrátit výchozí klávesy`},3500)}}

/* ---------- OBRAZOVKA NASTAVENÍ ---------- */
let nastT='hra';
const POLE=[['sVol','vol'],['sGfx','gfx'],['sPom','pomoc'],['sDrz','drDrz'],['sTog','mirTog'],['sPMr','padMrt'],['sPY','padY'],['sPVi','padVib'],['sDVe','dVel'],['sDSt','dStr'],['sCel','cela']];
function kresliNast(){for(const b of document.querySelectorAll('.seg4 .btn'))b.setAttribute('aria-selected',b.dataset.n===nastT);for(const p of document.querySelectorAll('.pan'))p.classList.toggle('on',p.id==='n-'+nastT);$('sName').textContent=S.name;$('jmZm').hidden=!!nastZ||!S.jm;$('odZ').hidden=!!nastZ;$('odU').hidden=!!nastZ&&!!me?.dead;for(const[i,k]of POLE)$(i).value=S.set[k]??({mirTog:0,drDrz:0})[k];kresliCit();kresliSloty();kresliJazyk();
 const radky=(L,t,f)=>L.map(q=>`<div class="kl"><span>${q[1]}</span><button data-a="${q[0]}" data-t="${t}" class="${ceka?.a===q[0]&&ceka.t===t?'ceka':''}">${ceka?.a===q[0]&&ceka.t===t?jz`Stiskni…`:f(q[0])}</button></div>`).join('');
 $('mapK').innerHTML=radky(AKCE,'klav',a=>nazevKl(klavesa(a)).replace('<','&lt;'));$('mapP').innerHTML=radky(AKCE.filter(q=>!['vpred','vzad','vlevo','vpravo'].includes(q[0])),'pad',a=>padN(padT(a)));
 const vz=Object.keys(PAD_VZORY).find(k=>JSON.stringify(PAD_VZORY[k])===JSON.stringify(S.set.padT));$('padV').innerHTML=Object.keys(PAD_VZORY).map(k=>`<button class="btn" data-v="${k}" aria-pressed="${k===vz}">${jzn(k)}</button>`).join('');
 $('padS').textContent=padStav==='ok'?jz`Připojeno: `+(jePS()?jz`ovladač PlayStation`:/xbox|045e|xinput/i.test(padId)?jz`ovladač Xbox`:jz`herní ovladač`)+jz`. Levá páčka chodí, pravá míří.`:padStav==='blok'?jz`Tahle aplikace hře ovladač nepovolila. Zkus ji otevřít v prohlížeči na počítači.`:jz`Ovladač nevidím. Připoj ho kabelem nebo přes Bluetooth a zmáčkni na něm libovolné tlačítko.`}
// citlivost
let citD='';const CI=['cX','cY','cM','cS'];
function kresliCit(){const d=CIT[citD]?citD:zarizeni;$('citD').value=d;CI.forEach((i,j)=>{const e=$(i);e.value=cit(d,j);e.nextElementSibling.textContent=cit(d,j)+' %'})}
const citPevne=()=>{const L=Object.keys(CIT).flatMap(d=>CIT[d].map((k,i)=>[k,cit(d,i)]));for(const[k,v]of L)S.set[k]=v}; // co hráč ještě nenastavil, přestane kopírovat sousední hodnotu
$('citD').oninput=e=>{citD=e.target.value;kresliCit()};
CI.forEach((i,j)=>$(i).oninput=e=>{citPevne();S.set[CIT[CIT[citD]?citD:zarizeni][j]]=+e.target.value;save();kresliCit()});
$('citR').onclick=()=>{citPevne();for(const k of CIT[CIT[citD]?citD:zarizeni])S.set[k]=100;save();SFX.klik();kresliCit()};
// kam se má která zbraň v batohu dát
const SL=['brokovnice','aerko','ak47','snipa','revolver','raketomet','granat','oslep','nuz','mec'];
function kresliSloty(){const c=$('slZ');if(!c.children.length)c.innerHTML=SL.map(k=>`<div class="sl"><img src="${thumbs['w_'+k]}" alt=""><span>${W[k].n}</span><div>${[[0,jz`Kamkoli`],[1,'1'],[2,'2'],[3,'3'],[-1,jz`Nebrat`]].map(([n,t])=>`<button data-k="${k}" data-n="${n}" aria-label="${W[k].n}: ${n>0?jz`místo `+n:t.toLowerCase()}">${t}</button>`).join('')}</div></div>`).join('');for(const b of c.querySelectorAll('button'))b.setAttribute('aria-pressed',prani(b.dataset.k)===+b.dataset.n)}
const slZmena=()=>{save();SFX.klik();kresliSloty();if(mode==='play'&&me&&!me.dead)srovnejBatoh(me)};
$('slZ').onclick=e=>{const b=e.target.closest('button');if(!b)return;(S.set.sloty??={})[b.dataset.k]=+b.dataset.n;slZmena()};$('slR').onclick=()=>{S.set.sloty={};slZmena()};
function otevriNast(){citD='';nastT=nastT==='hra'&&zarizeni==='pad'?'pad':nastT;if(mode==='play'){nastZ=1;$('settings').classList.add('on');$('pause').classList.remove('on')}else show('nast');kresliNast()}
function zavriNast(){ceka=null;save();if(nastZ){nastZ=0;$('settings').classList.remove('on');if(paused)$('pause').classList.add('on')}else show('menu')}
document.querySelector('.seg4').onclick=e=>{const b=e.target.closest('button');if(b){ceka=null;nastT=b.dataset.n;kresliNast()}};
for(const i of['mapK','mapP'])$(i).onclick=e=>{if(ceka2){ceka2=0;return}const b=e.target.closest('button');if(!b)return;ceka=ceka?.a===b.dataset.a?null:{t:b.dataset.t,a:b.dataset.a,od:performance.now()};kresliNast()};
$('padV').onclick=e=>{const b=e.target.closest('button');if(b){S.set.padT={...PAD_VZORY[b.dataset.v]};save();kresliNast()}};
$('resK').onclick=()=>{S.set.klav={};save();kresliNast();napoveda()};
for(const[i,k]of POLE)$(i).oninput=e=>{S.set[k]=+e.target.value;vol();if(k==='gfx'){vyk.l=touch?1:0;vyk.hra=vyk.dobre=vyk.znam=0;nacti(jz`Zkouším, co tvoje zařízení zvládne…`,pripravVykon)}rozmisti();save()};
$('goSet').onclick=$('pSet').onclick=otevriNast;$('setX').onclick=zavriNast;
function napoveda(){const k=a=>nazevKl(klavesa(a)),t=touch?jz`Jedním palcem chodíš, druhým míříš. Tlačítkem Útok bojuješ (drž pro dávku), tlačítkem Přebít nabiješ zbraň, tlačítkem Skrčit se schováš, zbraně a léčení máš dole, tlačítkem Označit ukážeš týmu místo, klepnutím na mapku otevřeš batoh. Za 5, 10 a 20 zabití se nad tlačítkem Útok objeví odměna.`:zarizeni==='pad'?jz`Útok ${padN(padT('utok'))}, míření ${padN(padT('mirit'))}, skok ${padN(padT('skok'))}, skrčení ${padN(padT('drep'))}, nabít, otevřít truhlu nebo zvednout parťáka ${padN(padT('akce'))}, parťák na záda ${padN(padT('zada'))}, jablko ${padN(padT('jablko'))}, lékárnička ${padN(padT('lekarna'))}, batoh ${padN(padT('batoh'))}, odměny za zabití ${padN(padT(silAkce(0)))} a ${padN(padT(silAkce(1)))}.`:jz`Chůze ${k('vpred')} ${k('vlevo')} ${k('vzad')} ${k('vpravo')}, sprint ${k('sprint')}, skok ${k('skok')}, skrčení ${k('drep')}. Útok ${k('utok')}, zamíření ${k('mirit')}, přebití ${k('nabit')}. Truhly, věci a zvednutí parťáka ${k('akce')}, parťák na záda ${k('zada')}, jablko ${k('jablko')}, lékárnička ${k('lekarna')}, batoh a mapa ${k('batoh')}, označení místa ${k('oznac')}. Odměny za 5, 10 a 20 zabití ${k('sila1')} a ${k('sila2')}.`;$('hlp').textContent=$('hlp2').textContent=t+' '+jz`Dvojím stiskem skoku skočíš ještě jednou ve vzduchu. Když se skrčíš ve sprintu, klouzneš se. Skokem k překážce se na ni vytáhneš.`}
