'use strict';
/* Parta v menu: dva lidé se najdou ještě před hrou, stojí v menu vedle sebe a do boje jdou spolu.
   Spojení platí, až si ruku podají oba: já o sobě říkám p = ten druhý a on p = já. Kdo dá Do boje, vezme druhého s sebou. */
const PA={s:'',ok:0,od:0,bez:0,n:'',l:1,k:0,j:0,vmenu:0,ved:'',ne:new Set(),poz:new Set(),odm:'',od2:'',text:''};
let parCh=null,parKl='',menT=0,menKl='',menOd=0,srT=0,dvaK='';
const paC=()=>PA.s?lide.get(PA.s)||null:null,paClovek=()=>!!PA.ok,paHraje=c=>!!c&&(c.m===2||zije(c)),paPryc=c=>!c||c.w||performance.now()-c.zivy>9000;
// parťák, na kterého má ve hře smysl čekat nebo za kterým jdu
const paVeHre=()=>{const c=PA.ok?paC():null;return c&&zije(c)&&c.p===MOJE_ID?c:null};

/* ---------- SPOJENÍ ---------- */
const menuData=m=>({v:PROT,i:MOJE_ID,n:S.name||'Hráč',l:S.lvl,k:Math.max(0,SKINS.findIndex(s=>s.id===S.skin)),j:Math.max(0,DANCES.findIndex(d=>d.id===S.dance)),m,p:PA.s,x:PA.odm,w:document.hidden?1:0,sk:null,t:null,z:null,H:null,q:null,o:null,b:null,T:null,r:null,a:null,e:null,d:null,f:null,N:null});
function posliMenu(dt,m){if(!room)return;if((srT-=dt)<0){srT=.15;srovnejPartu()}if(!S.jm||(menT-=dt)>0)return;menT=.15;const p=menuData(m),k=JSON.stringify(p),ted=performance.now();if(k===menKl&&ted-menOd<2000)return;menKl=k;menOd=ted;p.c=++tep%1e6;vysli(p)}
function srovnejPartu(){const ted=performance.now();
 for(const M of[PA.ne,PA.poz])for(const i of M){const c=lide.get(i);if(!c||c.p!==MOJE_ID)M.delete(i)}
 if(PA.odm&&lide.get(PA.odm)?.p!==MOJE_ID)PA.odm='';
 if(PA.s){const c=paC();if(!c){PA.bez||=ted;if(ted-PA.bez>(PA.ok?60000:5000))rozejdi(PA.n+' už tu není.')}
  else{PA.bez=0;PA.n=c.n;PA.l=c.l;PA.k=c.k;PA.j=c.j;if(c.p===MOJE_ID){if(!PA.ok){PA.ok=1;S.set.rezim='on';S.set.tym=2;S.set.sit=1;save();SFX.pick();$('dva').classList.remove('on');zavriKam();if(mode==='volba')volba();else zmenMenu()}}
   else if(PA.ok)rozejdi(PA.n+' už hraje bez tebe.');else if(ted-PA.od>1500&&c.x===MOJE_ID)rozejdi(c.n+' teď nechce.');else if(c.p&&ted-PA.od>800)rozejdi(c.n+' už má parťáka.');else if(ted-PA.od>300000)rozejdi(c.n+' neodpovídá.')}}
 const c=PA.ok?paC():null;
 if(mode==='play')PA.vmenu=0;else if(c){if(c.m===1){PA.vmenu=1;PA.od2=0}else if(PA.vmenu&&zije(c)){PA.od2||=ted;if(ted-PA.od2>35000)PA.vmenu=0;else if(roomStav==='ok'&&S.jm&&!document.hidden&&!document.body.classList.contains('uprava')&&!$('load').classList.contains('on')){PA.vmenu=0;PA.ved=c.i;zacni()}}}
 kresliDva()}
function rozejdi(t){if(PA.s)PA.ne.add(PA.s);const byl=PA.ok;PA.s='';PA.ok=PA.vmenu=0;PA.bez=0;PA.ved='';PA.text=t||'';menT=0;if(byl&&t&&mode==='menu'&&!$('kam').classList.contains('on'))$('dva').classList.add('on');if(byl){S.set.tym=0;save();if(mode==='volba')volba()}zmenMenu();kresliDva()}
function pozvi(i){const c=lide.get(i);if(!c)return;PA.s=i;PA.ok=0;PA.od=performance.now();PA.bez=0;PA.n=c.n;PA.text='';PA.ne.delete(i);if(PA.odm===i)PA.odm='';menT=srT=0;kresliDva()}
const zveMe=()=>PA.ok||!S.jm||mode==='play'?null:[...lide.values()].find(c=>c.p===MOJE_ID&&c.m===1&&!PA.ne.has(c.i)&&!PA.poz.has(c.i)&&c.i!==PA.s&&!paPryc(c))||null;

/* ---------- OKNA ---------- */
const vMenu=()=>[...lide.values()].filter(c=>(c.m||c.a)&&!paPryc(c)).sort((a,b)=>(a.m===1?0:1)-(b.m===1?0:1)||a.n.localeCompare(b.n,'cs')).slice(0,30);
function kresliDva(){const z=zveMe(),b=$('pozv').classList.contains('on');if(z){if($('pozT').dataset.i!==z.i){$('pozT').dataset.i=z.i;$('pozT').textContent=z.n+' tě zve do dvojice'}if(!b){$('pozv').classList.add('on');SFX.pick()}}else if(b){$('pozv').classList.remove('on');$('pozT').dataset.i=''}
 kresliKam(); if(mode==='menu')cedulky();if(!$('dva').classList.contains('on')){dvaK='';return}
 const L=vMenu(),ja=PA.ok?PA.n:S.set.tym===2?'bot':'',k=JSON.stringify([roomStav,PA.s,PA.ok,PA.text,ja,L.map(c=>[c.i,c.n,c.l,c.m,c.p])]);if(k===dvaK)return;dvaK=k;
 $('dvaT').textContent=PA.text||(PA.ok?`Hraješ ve dvou, tvůj parťák je ${PA.n}. Když jeden z vás dá Do boje, půjdete oba.`:!sitZap()?'Vezmi si k sobě bota. Jestli chceš hrát s kamarádem, zapni si kamarády ikonkou vedle Nastavení.':roomStav==='nejde'?'Připojení se nepovedlo. Zatím si můžeš vzít bota.':roomStav!=='ok'?'Hledám ostatní hráče…':L.length?'Koho si vezmeš k sobě?':'Žádný kamarád teď nemá hru otevřenou. Přidáš ho ikonkou kamarádů vedle Nastavení. Zatím si můžeš vzít bota.');
 const U=$('dvaL');U.textContent='';if(!PA.ok)for(const c of L){const li=document.createElement('li'),s=document.createElement('span'),n=document.createElement('b'),t=document.createElement('small'),moje=c.i===PA.s,volny=c.m===1&&!(c.p&&c.p!==MOJE_ID);n.textContent=c.n;t.textContent=moje?'čekám na odpověď':volny?'level '+c.l:c.m===1?'už má parťáka':'právě hraje';s.append(n,t);li.append(s);if(moje||volny){const q=document.createElement('button');q.className='btn'+(moje?' dark':'');q.textContent=moje?'Zrušit':'Pozvat';q.onclick=()=>{if(moje)rozejdi('');else pozvi(c.i);SFX.klik()};li.append(q)}U.append(li)}
 $('dvaB').hidden=ja==='bot';$('dvaS').hidden=!ja}
function otevriDva(){PA.text='';dvaK='';$('dva').classList.add('on');if(roomStav==='nejde')roomStav='nic';pripoj();kresliDva()}
$('plus').onclick=$('pLab').onclick=otevriDva;$('dvaX').onclick=()=>$('dva').classList.remove('on');
$('dvaB').onclick=()=>{if(PA.s)rozejdi('');S.set.tym=2;save();SFX.pick();$('dva').classList.remove('on');zmenMenu()};
$('dvaS').onclick=()=>{if(PA.s)rozejdi('');S.set.tym=0;save();$('dva').classList.remove('on');zmenMenu()};
$('pozA').onclick=()=>{const c=zveMe();if(c)pozvi(c.i);kresliDva()};$('pozP').onclick=()=>{const c=zveMe();if(c)PA.poz.add(c.i);SFX.klik();kresliDva()};$('pozN').onclick=()=>{const c=zveMe();if(c){PA.ne.add(c.i);PA.odm=c.i;menT=0}kresliDva()};

/* ---------- POSTAVY VEDLE SEBE ---------- */
const veDvou=()=>PA.ok||S.set.tym===2,PAR_BOT=35;
function parSkin(){return PA.ok?SKINS[PA.k]||SKINS[0]:skinBota(0,PAR_BOT)}
function uklidPar(){if(parCh){uklid(parCh);parCh=null}parKl=''}
function zmenMenu(){if(mode==='menu')cedulky()}
let menuX=0;
function cedulky(){const d=veDvou(),c=paC();$('menu').classList.toggle('dva',!!d);$('plus').hidden=!!d;$('pLab').hidden=!d;const t=!d&&PA.s&&!PA.ok?'Zvu: '+PA.n:'+ Parťák';if($('plus').textContent!==t)$('plus').textContent=t;if(!d)return;
 const n=PA.ok?PA.n:jmenoBota(0),s=!PA.ok?'bot':paPryc(c)?'na chvíli pryč':paHraje(c)?'ještě hraje':'level '+PA.l;if($('pLn').textContent!==n)$('pLn').textContent=n;if($('pLs').textContent!==s)$('pLs').textContent=s}
// obě postavy v menu; v obchodě stojí hráč sám
function postavyMenu(dt){const d=veDvou()&&mode!=='shop',x=d?(W0>=760?.82:.68):0;menuX=dt?lerp(menuX,x,Math.min(1,dt*9)):x;const na=(r,x)=>{const y=hAt(x,0);r.root.position.set(x,floorAt(x,0,Math.max(y,menuY)+.4),0)};na(menuCh,-menuX);
 if(!d){uklidPar();return}const sk=parSkin(),kl=sk.id;if(kl!==parKl||!parCh){uklidPar();parCh=person(sk);parKl=kl;parCh.root.rotation.y=-.12;scene.add(parCh.root)}na(parCh,menuX);dance(parCh,PA.ok?(DANCES[PA.j]||DANCES[0]).id:DANCES[0].id,time+.35)}
