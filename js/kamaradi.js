'use strict';
/* Kamarádi na webu: hledají se podle jména, ale poznají se podle kódu (S.kam: k = kód, n = jméno, o = potvrzeno oběma, v/y/l = výhry, měsíc a level).
   Koho jsem ještě nenašel, má k = 'j:' a jméno.
   Spojení řeší sit.js. Zvaní do menu jde stejnou cestou jako tlačítko + Parťák. */
const KAM_MAX=30,KAM_CEKA=600000;
let kamT='',kamK='',kamPoz=null,kamSm='',kamVi=new Set();
const kamary=()=>Array.isArray(S.kam)?S.kam:S.kam=[],mamKam=k=>kamary().find(f=>f.k===k),kamJm=f=>f.n||'Kamarád';
const kamC=k=>[...lide.values()].find(c=>c.P===k&&(c.m||c.a)&&!paPryc(c))||null;
// kdo má v seznamu mě: kód → jméno
const kamOni=()=>new Map([...oni].map(([k,u])=>[k,u.n]));
const kamZadosti=o=>[...o].filter(([k])=>!mamKam(k)&&!sitNe(k)).slice(0,20);
function kamPotvrd(k,n){if(mamKam(k))return;if(kamary().length>=KAM_MAX){kamT='Víc než '+KAM_MAX+' kamarádů se sem nevejde.';return}const u=oni.get(k),j=k.startsWith('j:');if(j){const z=[...oni].find(([q,u])=>'j:'+klicJmena(u.n)===k&&!mamKam(q));if(z){kamPotvrd(z[0],z[1].n);return}}
 kamary().push({k,n:upravJmeno(n||''),o:u?1:0,...(u||{})});S.kamNe=(S.kamNe||[]).filter(q=>q!==k);save();menT=0;SFX.pick();kdyZas.delete(k);kdyVol.delete(k);if(!j)sitPozdrav(k,1);sitTik();kamT=u?`${u.n} a ty jste teď kamarádi.`:j?`Hledám hráče ${n}…`:'Žádost je odeslaná.'}
function kamKod(o){if(o===mujKod())return'To je tvůj vlastní odkaz.';const f=mamKam(o);if(f)return kamJm(f)+' už mezi kamarády je.';kamPotvrd(o,oni.get(o)?.n||'');return''}
function kamPridej(t){const o=kodZ(t);if(o)return kamKod(o);
 const n=upravJmeno(t),j=klicJmena(n);if(!JMK.test(j))return'Napiš jméno, které má kamarád ve hře.';if(j===klicJmena(S.name))return'Tak se jmenuješ ty. Napiš jméno kamaráda.';if(kamary().some(f=>f.k==='j:'+j||klicJmena(f.n)===j))return n+' už mezi kamarády je.';kamPotvrd('j:'+j,n);return''}
function kamOdeber(k){S.kam=kamary().filter(f=>f.k!==k);if(k.startsWith('j:'))hledam.delete(k.slice(2));else{sitPozdrav(k,0);S.kamNe=[...(S.kamNe||[]).filter(q=>q!==k),k].slice(-60);oni.delete(k)}if(kamPoz?.k===k)kamPoz=null;if(PA.s&&lide.get(PA.s)?.P===k)rozejdi('');save();menT=0;kamT='';sitTik()}
function kamPozvi(f){const c=kamC(f.k);PA.text=kamT='';if(PA.s)rozejdi('');if(c&&c.m===1&&(!c.p||c.p===MOJE_ID)){kamPoz=null;pozvi(c.i)}else{kamPoz={k:f.k,t:Date.now()};kdyZas.delete(f.k)}if(roomStav==='nejde')roomStav='nic';pripoj();kresliKam()}

// pozvánky od lidí: kdo mě zve k sobě do menu a kdo se chce kamarádit
let kamPo=0;const kamZvou=()=>PA.ok||!S.jm?[]:[...lide.values()].filter(c=>c.p===MOJE_ID&&c.m===1&&!PA.ne.has(c.i)&&c.i!==PA.s&&!paPryc(c)),kamKolik=()=>kamZvou().length+kamZadosti(kamOni()).length;
const kamPoT=n=>n?'Tady přijmeš pozvánku od člověka, kterého znáš.':'Teď tu nic není. Až tě někdo pozve k sobě nebo si tě bude chtít přidat, uvidíš to tady.';
const kamDal=()=>{if(!kamKolik())kamPo=0};
/* ---------- OKNO ---------- */
function kamRadek(n,t,tl,tr){const li=document.createElement('li'),s=document.createElement('span'),b=document.createElement('b'),m=document.createElement('small');if(tr)li.className=tr;b.textContent=n;m.textContent=t;s.append(b,m);li.append(s);for(const[x,f,c,a]of tl){const q=document.createElement('button');q.className='btn '+(c||'');q.textContent=x;if(a)q.setAttribute('aria-label',a);q.onclick=()=>{SFX.klik();f();kamK='';kresliKam()};li.append(q)}return li}
const KAM_UVOD='Přidej si kamaráda podle jména a hrajte spolu, i když každý sedí jinde. Hry propojí bezplatná služba PeerJS a žádost ti přes ni může poslat kdokoli. Potvrzuj jen lidi, které opravdu znáš: kamarád může zjistit internetovou adresu tvého připojení.';
function kresliKam(){const zap=sitZap(),O=kamOni(),Z=kamZadosti(O);let zm=0;for(const f of kamary())if(!f.o&&O.has(f.k)){f.o=1;Object.assign(f,oni.get(f.k));zm=1;kamT=`${f.n} a ty jste teď kamarádi.`;SFX.pick()}if(zm)save();
 for(const[k]of Z)if(!kamVi.has(k)){kamVi.add(k);if(mode==='menu')SFX.pick()}
 // pozvaný, který hru teprve otevře nebo dohraje, dostane pozvánku, jakmile bude v menu
 if(kamPoz){if(Date.now()-kamPoz.t>KAM_CEKA)kamPoz=null;else if(mode==='menu'&&!PA.s){const c=kamC(kamPoz.k);if(c&&c.m===1&&!c.p){const i=c.i;kamPoz=null;pozvi(i);return}}}
 const F=kamary().map(f=>{const c=kamC(f.k),moje=!!c&&c.i===PA.s,s=moje?PA.ok?0:1:c?c.m===1?2:3:f.o?4:5;return{f,c,moje,s}}).sort((a,b)=>a.s-b.s||kamJm(a.f).localeCompare(kamJm(b.f),'cs')),tu=F.filter(q=>q.s<4).length,B=$('kamB'),Q=kamZvou(),po=Z.length+Q.length,bt=po||tu||'';if($('kamEB').textContent!==String(po||''))$('kamEB').textContent=po||'';
 if(B.textContent!==String(bt))B.textContent=bt;B.className=po?'zad':'';if(!$('kam').classList.contains('on')){kamK='';return}
 const kde=f=>{const j=f.k.startsWith('j:');return j?hledam.get(f.k.slice(2))===''?'nemá hru otevřenou, nebo nemá zapnuté kamarády':'hledám…':!f.o?jeTady(f.k)?'má hru otevřenou, ještě tě nepotvrdil(a)':'potvrdí tě, až otevře hru':!jeTady(f.k)?'nemá hru otevřenou':(nejde.get(f.k)||0)>1?'hry se nespojily, zkuste stejnou Wi-Fi':'má hru otevřenou, spojuji vás…'},kl=JSON.stringify([kamPo,Q.map(c=>[c.i,c.n]),zap,S.name,majObs,sitChyba,sitOdkaz,roomStav,PA.s,PA.ok,PA.text,kamT,kamPoz?.k,kamSm,Z,F.map(q=>[q.f.k,q.f.n,q.s,q.f.o,kde(q.f),q.c?.p,q.c?.l])]);if(kl===kamK)return;kamK=kl;
 $('kamH').textContent=kamPo?'Pozvánky':'Kamarádi';$('kamE').hidden=!zap;$('kamE').setAttribute('aria-pressed',!!kamPo);$('kodR').hidden=$('kodD').hidden=!zap||!!kamPo;$('kodZ').hidden=zap;$('kodZ').textContent=sitOdkaz?'Zapnout a přidat kamaráda':'Zapnout kamarády';$('kodT').textContent=S.name;$('kodP').textContent=majObs?'Tohle jméno teď používá i někdo jiný. Pošli kamarádovi radši odkaz.':'Kamarádi tě najdou pod jménem';
 $('kamP').textContent=kamPo?kamPoT(po):!zap?(sitOdkaz?'Kamarád si tě chce přidat. ':'')+KAM_UVOD:PA.text||kamT||(sitOdkaz?'Otevřel(a) jsi odkaz od kamaráda.':sitChyba?sitChyba:roomStav==='nejde'?'Připojení se nepovedlo. Zkontroluj internet, zkouším to dál.':roomStav!=='ok'?'Připojuji se…':F.length?'Pozvi někoho k sobě do menu a do boje půjdete spolu.':'Zatím tu nikoho nemáš. Přidej si kamaráda podle jména, nebo mu pošli odkaz. Oba musíte mít kamarády zapnuté.');
 const L=[];if(zap){if(sitOdkaz){const k=sitOdkaz;L.push(kamRadek(oni.get(k)?.n||'Kamarád z odkazu','přidat mezi kamarády?',[['Přidat',()=>{sitOdkaz='';kamT=kamKod(k)||kamT}],['Ne',()=>{sitOdkaz=''},'dark']],'zad'))}
 if(kamPo){for(const c of Q)L.push(kamRadek(c.n,'zve tě k sobě do menu',[['Přijmout',()=>{pozvi(c.i);kamPo=0}],['Ne',()=>{PA.ne.add(c.i);PA.odm=c.i;menT=0;kamDal()},'dark']],'zad'));for(const[k,n]of Z)L.push(kamRadek(n,'chce být mezi tvými kamarády',[['Přijmout',()=>{kamPotvrd(k,n);kamDal()}],['Ne',()=>{S.kamNe=[...(S.kamNe||[]),k].slice(-60);save();sitTik();kamDal()},'dark']],'zad'));}else{if(po)L.push(kamRadek(po===1?'Máš novou pozvánku':'Máš nové pozvánky: '+po,'klepni na obálku nahoře',[['Ukázat',()=>{kamPo=1;PA.text=kamT=''}]],'zad'));
 for(const{f,c,moje,s}of F){const p=kamPoz?.k===f.k,T=[],volny=c&&c.m===1&&!(c.p&&c.p!==MOJE_ID);if(!PA.ok)if(moje||p)T.push(['Zrušit',()=>{if(p)kamPoz=null;else rozejdi('')},'dark']);else if(f.o||c)T.push(['Pozvat',()=>kamPozvi(f)]);
  T.push(kamSm===f.k?['Odebrat?',()=>{kamSm='';kamOdeber(f.k)},'red']:['×',()=>kamJiste(f.k),'dark kr','Odebrat: '+kamJm(f)]);
  L.push(kamRadek(kamJm(f),p?'pozvu, jakmile bude v menu':moje?PA.ok?'stojí vedle tebe':'čekám na odpověď':volny?'je v menu, level '+c.l:c?c.m===1?'v menu s někým jiným':'právě hraje':kde(f),T,s<3?'tu':''))}}}
 $('kamL').replaceChildren(...L)}
// mazání chce druhé klepnutí
function kamJiste(k){kamSm=k;setTimeout(()=>{if(kamSm===k){kamSm='';kresliKam()}},4000)}
function otevriKam(){PA.text=kamT=kamSm=kamK='';kamPo=sitZap()&&!sitOdkaz&&kamKolik()?1:0;$('kam').classList.add('on');if(sitZap()&&roomStav==='nejde')roomStav='nic';pripoj();kresliKam()}
const zavriKam=()=>{$('kam').classList.remove('on');sitOdkaz=''};
$('kamE').onclick=()=>{SFX.klik();kamPo=kamPo?0:1;PA.text=kamT=kamK='';kresliKam()};$('goKam').onclick=otevriKam;$('kamX').onclick=zavriKam;
$('kodZ').onclick=()=>{SFX.klik();const k=sitOdkaz;sitOdkaz='';sitZapni();if(k)kamT=kamKod(k)||kamT;kamK='';kresliKam()};
$('kodS').onclick=()=>{SFX.klik();sitSdil()};$('kodV').onclick=()=>{SFX.klik();kamPo=0;sitVypni();kamT='';kamK='';kresliKam()};
// psaní jména je zvlášť: telefon kvůli klávesnici ukáže okno na výšku
function zavriPsani(){$('kamN').classList.remove('on');$('kamI').blur();size()}
$('kamA').onclick=()=>{$('kamI').value='';$('kamS').textContent='';$('kamN').classList.add('on');size();if(!touch)$('kamI').focus()};$('kamZ').onclick=zavriPsani;
$('kamO').onclick=()=>{const t=kamPridej($('kamI').value);$('kamS').textContent=t;if(!t){zavriPsani();kamK='';kresliKam()}};
$('kamI').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('kamO').click()}};
function kamSleduj(){}

/* ---------- ŽEBŘÍČEK ---------- */
function zebricek(){const m=mesic(),kdy='v '+VMESICI[+m.slice(5)-1],R=[{n:S.name,l:S.lvl,v:vyhryM().n|0,ja:1},...kamary().filter(f=>f.o).map(f=>({n:kamJm(f),l:f.l,v:f.y===m?f.v|0:0}))].sort((a,b)=>b.v-a.v||(b.ja|0)-(a.ja|0));let por=0;$('zeb').classList.add('on');
 $('zebL').replaceChildren(...R.map((d,i)=>{if(!i||d.v!==R[i-1].v)por=i+1;return zebRadek(por+'.',d.n,d.l,d.v,d.ja)}));$('zebP').textContent=R.length>1?`Výhry tvoje a tvých kamarádů ${kdy}. Prvního se začíná znovu.`:'Tady porovnáš výhry s kamarády. Přidej si je ikonkou vedle Nastavení.'}
$('goZeb').onclick=zebricek;
