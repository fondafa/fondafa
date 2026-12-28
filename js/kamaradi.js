'use strict';
/* Kamarádi: seznam jmen si každý nosí u svého postupu (S.kam). Kamarádi jsou dva, kteří se mají navzájem.
   Že si mě někdo přidal, zjistím z databáze (pole p u jeho jména), a když tam zapisovat nesmí, tak z místnosti (pole q).
   Zvaní do menu jde stejnou cestou jako tlačítko + Parťák. */
const KAM_MAX=30,KAM_CEKA=600000,KLIC=/^[a-z0-9]{2,20}$/;
let kamDb=new Map(),kamT='',kamK='',kamPoz=null,kamSm='',kamZap='',kamVi=new Set(),kamHraje=0;
const mujKlic=()=>klicJmena(S.name),kamary=()=>Array.isArray(S.kam)?S.kam:S.kam=[],mamKam=k=>kamary().find(f=>f.k===k);
const kamC=k=>[...lide.values()].find(c=>(c.m||c.a)&&!paPryc(c)&&klicJmena(c.n)===k)||null;
// kdo má v seznamu mě: klíč → jméno
function kamOni(){const o=new Map(kamDb),j=mujKlic();for(const c of lide.values())if(c.q?.includes(j)){const k=klicJmena(c.n);if(KLIC.test(k)&&k!==j)o.set(k,c.n)}return o}
const kamZadosti=o=>[...o].filter(([k])=>!mamKam(k)&&!(S.kamNe||[]).includes(k)).slice(0,20);
// databáze dostane jen klíče jmen; zápis čeká, až doběhne předchozí
function kamZapis(){if(!jmDb||!S.jm)return;const p=kamary().map(f=>f.k),t=p.join();if(t===kamZap)return;kamZap=t;zapisJm({p}).catch(()=>{kamZap='?'})}
function kamPotvrd(k,n){if(!KLIC.test(k)||mamKam(k))return;if(kamary().length>=KAM_MAX){kamT='Víc než '+KAM_MAX+' kamarádů se sem nevejde.';return}const z=kamOni().has(k);kamary().push({k,n:upravJmeno(n)||'Hráč',o:z?1:0});S.kamNe=(S.kamNe||[]).filter(q=>q!==k);save();kamZapis();menT=0;SFX.pick();kamT=z?`${n} a ty jste teď kamarádi.`:`Žádost je odeslaná. ${n} ji uvidí v menu u kamarádů.`}
async function kamPridej(jm){const n=upravJmeno(jm),k=klicJmena(n);if(!KLIC.test(k))return'Napiš jméno, které má kamarád ve hře.';if(k===mujKlic())return'To jsi ty. Napiš jméno kamaráda.';if(mamKam(k))return n+' už mezi kamarády je.';
 let j=kamC(k)?.n||kamOni().get(k);if(!j&&jmDb)try{const s=await Promise.race([jmDb.collection('jmena').where('k','==',k).get(),new Promise((_,x)=>setTimeout(x,12000))]),d=s.docs.find(d=>d.data().n);if(d)j=upravJmeno(d.data().n)}catch(e){return'Nepovedlo se to ověřit. Zkontroluj internet a zkus to znovu.'}
 if(!j)return jmDb?`${n} tu není. Kamarád musí hru nejdřív otevřít a pojmenovat se.`:`${n} teď není ve hře. Bez přihlášení do Claude jde přidat jen ten, kdo má hru zrovna otevřenou.`;kamPotvrd(k,j);return''}
function kamOdeber(k){S.kam=kamary().filter(f=>f.k!==k);S.kamNe=[...(S.kamNe||[]).filter(q=>q!==k),k].slice(-60);if(kamPoz?.k===k)kamPoz=null;save();kamZapis();menT=0;kamT=''}
function kamPozvi(f){const c=kamC(f.k);PA.text=kamT='';if(PA.s)rozejdi('');if(c&&c.m===1&&(!c.p||c.p===MOJE_ID)){kamPoz=null;pozvi(c.i)}else kamPoz={k:f.k,n:f.n,t:Date.now()};if(roomStav==='nejde')roomStav='nic';pripoj();kresliKam()}

/* ---------- OKNO ---------- */
function kamRadek(n,t,tl,tr){const li=document.createElement('li'),s=document.createElement('span'),b=document.createElement('b'),m=document.createElement('small');if(tr)li.className=tr;b.textContent=n;m.textContent=t;s.append(b,m);li.append(s);for(const[x,f,c,a]of tl){const q=document.createElement('button');q.className='btn '+(c||'');q.textContent=x;if(a)q.setAttribute('aria-label',a);q.onclick=()=>{SFX.klik();f();kamK='';kresliKam()};li.append(q)}return li}
function kresliKam(){const O=kamOni(),Z=kamZadosti(O);let zm=0;for(const f of kamary())if(!f.o&&O.has(f.k)){f.o=1;zm=1;kamT=`${f.n} a ty jste teď kamarádi.`;SFX.pick()}if(zm)save();
 for(const[k]of Z)if(!kamVi.has(k)){kamVi.add(k);if(mode==='menu')SFX.pick()}
 // pozvaný, který hru teprve otevře nebo dohraje, dostane pozvánku, jakmile bude v menu
 if(kamPoz){if(Date.now()-kamPoz.t>KAM_CEKA)kamPoz=null;else if(mode==='menu'&&!PA.s){const c=kamC(kamPoz.k);if(c&&c.m===1&&!c.p){const i=c.i;kamPoz=null;pozvi(i);return}}}
 const F=kamary().map(f=>{const c=kamC(f.k),moje=!!c&&c.i===PA.s,s=moje?PA.ok?0:1:c?c.m===1?2:3:f.o?4:5;return{f,c,moje,s}}).sort((a,b)=>a.s-b.s||a.f.n.localeCompare(b.f.n,'cs')),tu=F.filter(q=>q.s<4).length,B=$('kamB'),bt=Z.length||tu||'';
 if(B.textContent!==String(bt))B.textContent=bt;B.className=Z.length?'zad':'';if(!$('kam').classList.contains('on')){kamK='';return}
 const cizi=PA.ok?[]:vMenu().filter(c=>{const k=klicJmena(c.n);return KLIC.test(k)&&k!==mujKlic()&&!mamKam(k)&&!O.has(k)}).slice(0,8),kl=JSON.stringify([roomStav,PA.s,PA.ok,PA.text,kamT,kamPoz?.k,kamSm,Z,F.map(q=>[q.f.k,q.s,q.f.o,q.c?.p,q.c?.l]),cizi.map(c=>[c.i,c.n])]);if(kl===kamK)return;kamK=kl;
 $('kamP').textContent=PA.text||kamT||(roomStav==='nejde'?'Připojení se nepovedlo, takže teď nevidím, kdo je ve hře.':Z.length?'Máš novou žádost.':F.length?'Pozvi někoho k sobě do menu a do boje půjdete spolu.':'Zatím tu nikoho nemáš. Přidej si kamaráda podle jména, které má ve hře.');
 const L=[];for(const[k,n]of Z)L.push(kamRadek(n,'chce být mezi tvými kamarády',[['Přidat',()=>kamPotvrd(k,n)],['Ne',()=>{S.kamNe=[...(S.kamNe||[]),k].slice(-60);save()},'dark']],'zad'));
 for(const{f,c,moje,s}of F){const p=kamPoz?.k===f.k,T=[],volny=c&&c.m===1&&!(c.p&&c.p!==MOJE_ID);if(!PA.ok)if(moje||p)T.push(['Zrušit',()=>{if(p)kamPoz=null;else rozejdi('')},'dark']);else if(f.o||c)T.push(['Pozvat',()=>kamPozvi(f)]);
  T.push(kamSm===f.k?['Odebrat?',()=>{kamSm='';kamOdeber(f.k)},'red']:['×',()=>{kamSm=f.k;setTimeout(()=>{if(kamSm===f.k){kamSm='';kresliKam()}},4000)},'dark kr','Odebrat: '+f.n]);
  L.push(kamRadek(f.n,p?'pozvu, jakmile bude v menu':moje?PA.ok?'stojí vedle tebe':'čekám na odpověď':volny?'je v menu, level '+c.l:c?c.m===1?'v menu s někým jiným':'právě hraje':f.o?'nemá hru otevřenou':'čeká na potvrzení',T,s<3?'tu':''))}
 if(cizi.length){const h=document.createElement('li');h.className='nad';h.textContent='Další hráči ve hře';L.push(h);for(const c of cizi)L.push(kamRadek(c.n,'level '+c.l,[['Přidat',()=>kamPotvrd(klicJmena(c.n),c.n)]]))}
 $('kamL').replaceChildren(...L)}
function otevriKam(){PA.text=kamT=kamSm=kamK='';$('kam').classList.add('on');if(roomStav==='nejde')roomStav='nic';pripoj();kresliKam()}
const zavriKam=()=>$('kam').classList.remove('on');
$('goKam').onclick=otevriKam;$('kamX').onclick=zavriKam;
// psaní jména je zvlášť: telefon kvůli klávesnici ukáže okno na výšku
function zavriPsani(){$('kamN').classList.remove('on');$('kamI').blur();size()}
$('kamA').onclick=()=>{$('kamI').value='';$('kamS').textContent='';$('kamN').classList.add('on');size();if(!touch)$('kamI').focus()};$('kamZ').onclick=zavriPsani;
$('kamO').onclick=async()=>{const b=$('kamO');if(b.disabled)return;b.disabled=true;$('kamS').textContent='Hledám…';const t=await kamPridej($('kamI').value);b.disabled=false;$('kamS').textContent=t;if(!t&&$('kamN').classList.contains('on')){zavriPsani();kamK='';kresliKam()}};
$('kamI').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('kamO').click()}};
// žádosti z databáze chodí samy, i když jsem hru zrovna neměl otevřenou
let kamStop=null,kamPosl='';function kamSleduj(){const j=mujKlic();if(!jmDb||!S.jm||kamPosl===j||!KLIC.test(j))return;kamStop?.();kamPosl=j;try{kamStop=jmDb.collection('jmena').where('p','array-contains',j).limit(100).onSnapshot(s=>{kamDb=new Map(s.docs.map(d=>d.data()).filter(d=>d&&d.n&&KLIC.test(d.k)&&d.k!==j).map(d=>[d.k,upravJmeno(d.n)||'Hráč']));kresliKam()},()=>{})}catch(e){}if(kamary().length)kamZapis()}
