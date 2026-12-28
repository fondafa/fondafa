'use strict';
/* Parta v menu: až čtyři lidé se najdou ještě před hrou, stojí v menu vedle sebe a do boje jdou spolu.
   Partu vede ten, kdo zve: g = koho zve nebo už má v partě. Kdo pozvání přijme, hlásí p = kdo ho vede.
   V partě je jen ten, kdo je v seznamu vedoucího a sám se k němu hlásí. Kdo dá Do boje, vezme ostatní s sebou. */
const PARTA_MAX=4,PAR_LVL=[35,31,37];
// v: kdo mě vede (prázdné = vedu já, nebo jsem bez party) · C: ostatní lidé, r.ok = potvrzeno · ok: jsme aspoň dva
const PA={v:'',n:'',ok:0,C:[],od:0,bez:0,ved:'',ne:new Set(),poz:new Set(),odm:'',text:''};
let menT=0,menKl='',menOd=0,srT=0,dvaK='';
const vyjmenuj=L=>L.length<2?L[0]||'':L.slice(0,-1).join(', ')+jz` a `+L[L.length-1];
const paKdo=i=>PA.C.find(r=>r.i===i),paCl=()=>PA.C.filter(r=>r.ok),paPocet=()=>paCl().length+1,paJmena=()=>vyjmenuj(paCl().map(r=>r.n)),paG=()=>PA.v?[]:PA.C.map(r=>r.i);
const muzuZvat=()=>!PA.v&&PA.C.length<PARTA_MAX-1,paHraje=c=>!!c&&(c.m===2||zije(c)),paPryc=c=>!c||c.w||performance.now()-c.zivy>9000;
// kdo vede partu, ve které je hráč i, a kdo všechno do ní patří
const paVud=i=>{if(i===MOJE_ID)return PA.ok?PA.v||MOJE_ID:'';const c=lide.get(i);if(!c)return'';if(c.p)return(c.p===MOJE_ID?paG():lide.get(c.p)?.g||[]).includes(i)?c.p:'';return c.g.length?i:''};
const paLide=v=>[v,...(v===MOJE_ID?paG():lide.get(v)?.g||[]).filter(i=>(i===MOJE_ID?PA.v:lide.get(i)?.p)===v)];
// lidé z party, kteří jsou právě ve hře
const paVeHre=()=>{const v=paVud(MOJE_ID);return v?paCl().map(r=>lide.get(r.i)).filter(c=>c&&zije(c)&&paVud(c.i)===v):[]};

/* ---------- SPOJENÍ ---------- */
const menuData=m=>({v:PROT,i:MOJE_ID,n:S.name||jz`Hráč`,l:S.lvl,k:Math.max(0,SKINS.findIndex(s=>s.id===S.skin)),j:Math.max(0,DANCES.findIndex(d=>d.id===S.dance)),m,p:PA.v,g:paG().join(),y:S.set.tym|0,x:PA.odm,w:document.hidden?1:0,sk:null,t:null,z:null,H:null,q:null,o:null,b:null,T:null,r:null,a:null,e:null,D:null,f:null,N:null});
function posliMenu(dt,m){if(!room)return;if((srT-=dt)<0){srT=.15;srovnejPartu()}if(!S.jm||(menT-=dt)>0)return;menT=.15;const p=menuData(m),k=JSON.stringify(p),ted=performance.now();if(k===menKl&&ted-menOd<2000)return;menKl=k;menOd=ted;p.c=++tep%1e6;vysli(p)}
const paNovy=(i,ok)=>({i,n:'',l:1,k:0,j:0,ok,od:performance.now(),bez:0,vm:0,od2:0}),paZapis=(r,c)=>{r.n=c.n;r.l=c.l;r.k=c.k;r.j=c.j;return r};
const paObnov=()=>{if(mode==='volba')volba();else zmenMenu()};
function srovnejPartu(){const ted=performance.now(),zve=i=>!!lide.get(i)?.g.includes(MOJE_ID);
 for(const M of[PA.ne,PA.poz])for(const i of M)if(!zve(i))M.delete(i);
 if(PA.odm&&!zve(PA.odm))PA.odm='';
 if(PA.v)srovnejClena(ted);else srovnejVudce(ted);
 // někdo z party spustil hru: jdu s ním
 if(mode==='play')for(const r of PA.C)r.vm=0;
 else for(const r of paCl()){const c=lide.get(r.i);if(!c)continue;if(c.m===1){r.vm=1;r.od2=0}else if(r.vm&&zije(c)){r.od2||=ted;if(ted-r.od2>35000)r.vm=0;else if(roomStav==='ok'&&S.jm&&!document.hidden&&!document.body.classList.contains('uprava')&&!$('load').classList.contains('on')){for(const q of PA.C)q.vm=0;PA.ved=c.i;zacni();break}}}
 kresliDva()}
function srovnejVudce(ted){for(const r of[...PA.C]){const c=lide.get(r.i);if(!c){r.bez||=ted;if(ted-r.bez>(r.ok?60000:5000))vyrad(r,r.n+jz` už tu není.`);continue}
  r.bez=0;paZapis(r,c);const obe=c.g.includes(MOJE_ID)&&!PA.ne.has(c.i),jeho=paLide(c.i).length>1;
  if(c.p===MOJE_ID){if(!r.ok){r.ok=1;paSpojeno()}}
  else if(r.ok)vyrad(r,r.n+jz` už hraje bez tebe.`);
  // pozvali jsme se navzájem: vede ten, kdo už partu má, jinak ten s menším číslem
  else if(obe&&!(PA.ok&&jeho)){if(!PA.ok&&(jeho||c.i<MOJE_ID)){paPrijmi(c.i);return}}
  else if(ted-r.od>1500&&c.x===MOJE_ID)vyrad(r,c.n+jz` teď nechce.`);
  else if(ted-r.od>800&&(c.p||jeho))vyrad(r,c.n+jz` už má partu.`);
  else if(ted-r.od>300000)vyrad(r,c.n+jz` neodpovídá.`)}}
function srovnejClena(ted){const c=lide.get(PA.v);if(!c){PA.bez||=ted;if(ted-PA.bez>(PA.ok?60000:5000))rozejdi(PA.n+jz` už tu není.`);return}
 PA.bez=0;PA.n=c.n;if(!c.g.includes(MOJE_ID)){if(PA.ok||ted-PA.od>2500)rozejdi(c.n+jz` už hraje bez tebe.`);return}
 PA.C=[c.i,...c.g.filter(i=>i!==MOJE_ID&&i!==c.i&&(lide.has(i)?lide.get(i).p===c.i:paKdo(i)))].slice(0,PARTA_MAX-1).map(i=>{const r=paKdo(i)||paNovy(i,1),q=lide.get(i);return q?paZapis(r,q):r});
 const t=clamp(Math.max(c.y,paPocet()),2,PARTA_MAX);if(!PA.ok){S.set.tym=t;paSpojeno()}else if(S.set.tym!==t){S.set.tym=t;save();paObnov()}}
function paSpojeno(){PA.ok=1;const s=S.set;s.rezim='on';s.tym=Math.max(2,s.tym|0,paPocet());s.sit=1;save();SFX.pick();if(!PA.C.some(r=>!r.ok)){$('dva').classList.remove('on');zavriKam()}paObnov()}
const paOkno=t=>{if(t&&mode==='menu'&&!$('kam').classList.contains('on'))$('dva').classList.add('on')};
// vedoucí někoho pustí z party nebo zruší pozvánku
function vyrad(r,t){const n=paPocet();PA.C=PA.C.filter(q=>q!==r);PA.text=t||'';menT=0;if(r.ok){const m=paPocet();if(S.set.tym<=n)S.set.tym=m>1?m:0;if(m<2){PA.ok=0;PA.ved=''}save();paOkno(t);if(mode==='volba')volba()}zmenMenu();kresliDva()}
function rozejdi(t){if(PA.v)PA.ne.add(PA.v);const byl=PA.ok;PA.v='';PA.C=[];PA.ok=PA.bez=0;PA.ved='';PA.text=t||'';menT=0;if(byl){paOkno(t);S.set.tym=0;save();if(mode==='volba')volba()}zmenMenu();kresliDva()}
function pozvi(i){const c=lide.get(i);if(!c||paKdo(i))return;if(!PA.ok&&c.g.includes(MOJE_ID)){paPrijmi(i);return}if(!muzuZvat())return;PA.C.push(paZapis(paNovy(i,0),c));PA.text='';menT=srT=0;kresliDva()}
function paPrijmi(i){const c=lide.get(i);if(!c||PA.ok)return;PA.C=[];PA.v=i;PA.n=c.n;PA.od=performance.now();PA.bez=0;PA.text='';PA.ne.delete(i);if(PA.odm===i)PA.odm='';menT=srT=0;kresliDva()}
const kdoZve=()=>PA.ok||PA.v||!S.jm?[]:[...lide.values()].filter(c=>c.m===1&&c.g.includes(MOJE_ID)&&!PA.ne.has(c.i)&&!paKdo(c.i)&&!paPryc(c)),zveMe=()=>mode==='play'?null:kdoZve().find(c=>!PA.poz.has(c.i))||null;

/* ---------- OKNA ---------- */
const vMenu=()=>[...lide.values()].filter(c=>(c.m||c.a)&&!paPryc(c)).sort((a,b)=>(a.m===1?0:1)-(b.m===1?0:1)||a.n.localeCompare(b.n,'cs')).slice(0,30);
const tymVel=()=>S.set.tym>=2?Math.min(PARTA_MAX,S.set.tym):1,sBoty=()=>tymVel()>paPocet();
function kresliDva(){const z=zveMe(),b=$('pozv').classList.contains('on');if(z){if($('pozT').dataset.i!==z.i){$('pozT').dataset.i=z.i;$('pozT').textContent=z.n+jz` tě zve do party`}if(!b){$('pozv').classList.add('on');SFX.pick()}}else if(b){$('pozv').classList.remove('on');$('pozT').dataset.i=''}
 kresliKam();if(mode==='menu')cedulky();if(!$('dva').classList.contains('on')){dvaK='';return}
 const V=vMenu(),L=[...paCl().map(r=>({i:r.i,n:r.n,l:r.l,r})),...V.filter(c=>!paKdo(c.i)?.ok).map(c=>({i:c.i,n:c.n,l:c.l,r:paKdo(c.i),c}))],zv=muzuZvat(),k=JSON.stringify([roomStav,PA.v,PA.n,PA.ok,PA.text,tymVel(),zv,L.map(q=>[q.i,q.n,q.l,q.r?.ok,q.c?.m,q.c&&paVud(q.i)])]);if(k===dvaK)return;dvaK=k;
 $('dvaT').textContent=PA.text||(PA.ok?(PA.v?jz`Partu vede ${PA.n}.`:zv?jz`Můžeš pozvat další, vejdete se čtyři.`:jz`Parta je plná.`)+jz` Když jeden z vás dá Do boje, půjdete všichni.`:!sitZap()?jz`Vezmi si k sobě bota. Jestli chceš hrát s kamarádem, zapni si kamarády ikonkou vedle Nastavení.`:roomStav==='nejde'?jz`Připojení se nepovedlo. Zatím si můžeš vzít bota.`:roomStav!=='ok'?jz`Hledám ostatní hráče…`:L.length?jz`Koho si vezmeš k sobě? Vejdete se čtyři.`:jz`Žádný kamarád teď nemá hru otevřenou. Přidáš ho ikonkou kamarádů vedle Nastavení. Zatím si můžeš vzít bota.`);
 const U=$('dvaL');U.textContent='';for(const q of L){if(PA.v&&!q.r)continue;const li=document.createElement('li'),s=document.createElement('span'),n=document.createElement('b'),t=document.createElement('small'),volny=q.c?.m===1&&!paVud(q.i),bt=PA.v?'':q.r?q.r.ok?jz`Odebrat`:jz`Zrušit`:volny&&zv?jz`Pozvat`:'';n.textContent=q.n;t.textContent=q.r?q.r.ok?q.i===PA.v?jz`vede partu`:jz`v tvojí partě`:jz`čekám na odpověď`:volny?'level '+q.l:q.c.m===1?jz`už má partu`:jz`právě hraje`;s.append(n,t);li.append(s);if(bt){const e=document.createElement('button');e.className='btn'+(q.r?' dark':'');e.textContent=bt;e.onclick=()=>{const r=paKdo(q.i);if(r)vyrad(r,'');else pozvi(q.i);SFX.klik()};li.append(e)}U.append(li)}
 $('dvaB').hidden=!!PA.v||tymVel()>=PARTA_MAX;$('dvaS').hidden=!PA.ok&&tymVel()<2;$('dvaS').textContent=PA.ok?PA.v?jz`Odejít z party`:jz`Rozpustit partu`:jz`Hrát bez parťáka`}
function otevriDva(){PA.text='';dvaK='';$('dva').classList.add('on');if(roomStav==='nejde')roomStav='nic';pripoj();kresliDva()}
$('plus').onclick=otevriDva;const pLaby=['pLab','pLab1','pLab2'].map($);for(const e of pLaby)e.onclick=otevriDva;$('dvaX').onclick=()=>$('dva').classList.remove('on');
$('dvaB').onclick=()=>{S.set.tym=Math.min(PARTA_MAX,Math.max(tymVel(),paPocet())+1);save();menT=0;SFX.pick();$('dva').classList.remove('on');zmenMenu()};
$('dvaS').onclick=()=>{rozejdi('');S.set.tym=0;save();$('dva').classList.remove('on');zmenMenu()};
$('pozA').onclick=()=>{const c=zveMe();if(c)paPrijmi(c.i);kresliDva()};$('pozP').onclick=()=>{const c=zveMe();if(c)PA.poz.add(c.i);SFX.klik();kresliDva()};$('pozN').onclick=()=>{const c=zveMe();if(c){PA.ne.add(c.i);PA.odm=c.i;menT=0}kresliDva()};

/* ---------- POSTAVY VEDLE SEBE ---------- */
// kdo stojí v menu vedle mě: napřed lidé, zbytek týmu jsou boti
function vedleMe(){const L=paCl().map(r=>({r,n:r.n,sk:SKINS[r.k]||SKINS[0],d:(DANCES[r.j]||DANCES[0]).id}));for(let b=0;L.length<tymVel()-1;b++)L.push({n:jmenoBota(b),sk:skinBota(b,PAR_LVL[b]),d:DANCES[b*2%DANCES.length].id});return L}
const MISTA_MENU=[[0],[-.82,.82],[.1,-1.2,1.4],[-.3,.85,-1.4,1.95]];
let parCh=[],menuN=0;
function uklidPar(){for(const p of parCh)uklid(p);parCh=[]}
function zmenMenu(){if(mode==='menu')cedulky()}
function cedulky(){const L=vedleMe(),n=L.length,m=$('menu').classList;m.toggle('dva',n>0);m.toggle('vic',n>1);$('plus').hidden=n>=PARTA_MAX-1||!!PA.v;const zvu=PA.C.find(r=>!r.ok),t=n?'+':zvu?jz`Zvu: `+zvu.n:jz`+ Parťák`;if($('plus').textContent!==t)$('plus').textContent=t;$('plus').classList.toggle('maly',n>0);
 pLaby.forEach((e,i)=>{const q=L[i];e.hidden=!q;if(!q)return;const c=q.r&&lide.get(q.r.i),s=!q.r?'bot':paPryc(c)?jz`na chvíli pryč`:paHraje(c)?jz`ještě hraje`:'level '+q.r.l,[a,b]=e.children;if(a.textContent!==q.n)a.textContent=q.n;if(b.textContent!==s)b.textContent=s})}
// v obchodě stojí hráč sám
function postavyMenu(dt){const L=vedleMe(),M=MISTA_MENU[L.length],s=W0>=760?1:.83,o=W0<760&&W0>=500&&L.length===3?.38:0,k=dt?Math.min(1,dt*9):1;menuN=lerp(menuN,L.length,k);const na=(p,x,z)=>{p.mx=p.mx===undefined?x:lerp(p.mx,x,k);const y=hAt(p.mx,z);p.root.position.set(p.mx,floorAt(p.mx,z,Math.max(y,menuY)+.4),z)};na(menuCh,M[0]*s+o,0);
 while(parCh.length>L.length)uklid(parCh.pop());
 L.forEach((q,i)=>{if(parCh[i]?.sk.id!==q.sk.id){if(parCh[i])uklid(parCh[i]);const p=parCh[i]=person(q.sk);p.root.rotation.y=M[i+1]>0?-.12:.12;scene.add(p.root)}const p=parCh[i];na(p,M[i+1]*s+o,L.length>1&&(L.length<3||i)?-.45:0);dance(p,q.d,time+.35*(i+1))})}
