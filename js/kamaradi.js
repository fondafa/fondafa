'use strict';
/* Kamarádi na webu: hledají se podle jména, ale poznají se podle kódu (S.kam: k = kód, n = jméno, o = potvrzeno oběma, v/y/l = výhry, měsíc a level).
   Koho jsem ještě nenašel, má k = 'j:' a jméno.
   Spojení řeší sit.js. Zvaní do menu jde stejnou cestou jako tlačítko + Parťák. */
const KAM_MAX=30,KAM_CEKA=600000;
let kamT='',kamK='',kamPoz=null,kamSm='',kamVi=new Set();
const kamary=()=>Array.isArray(S.kam)?S.kam:S.kam=[],mamKam=k=>kamary().find(f=>f.k===k),kamJm=f=>f.n||jz`Kamarád`;
const kamC=k=>[...lide.values()].find(c=>c.P===k&&(c.m||c.a)&&!paPryc(c))||null;
// stejné jméno pod novým kódem: starý záznam, který tu není, nahradí ten, kdo se teď potvrdil
const kamStary=(j,k)=>kamary().find(f=>f.k!==k&&!f.k.startsWith('j:')&&klicJmena(f.n)===j&&!jeTady(f.k));
function kamNahrad(f){const j=klicJmena(f.n);if(!JMK.test(j))return;const pryc=S.kam.filter(x=>x!==f&&klicJmena(x.n)===j&&(x.k.startsWith('j:')||!jeTady(x.k)));if(!pryc.length)return;S.kam=S.kam.filter(x=>!pryc.includes(x));for(const x of pryc)oni.delete(x.k);sitKdo()}
// kdo má v seznamu mě: kód → jméno
const kamOni=()=>new Map([...oni].map(([k,u])=>[k,u.n]));
const kamZadosti=o=>[...o].filter(([k])=>!mamKam(k)&&!sitNe(k)).slice(0,20);
function kamPotvrd(k,n){if(mamKam(k))return;if(kamary().length>=KAM_MAX&&!kamStary(klicJmena(n),k)){kamT=jz`Víc než `+KAM_MAX+jz` kamarádů se sem nevejde.`;return}const u=oni.get(k),j=k.startsWith('j:');if(j){const z=[...oni].find(([q,u])=>'j:'+klicJmena(u.n)===k&&!mamKam(q));if(z){kamPotvrd(z[0],z[1].n);return}}
 kamary().push({k,n:upravJmeno(n||''),o:u?1:0,...(u||{})});if(u)kamNahrad(S.kam.at(-1));S.kamNe=(S.kamNe||[]).filter(q=>q!==k);save();menT=0;SFX.pick();kdyZas.delete(k);kdyVol.delete(k);if(!j)sitPozdrav(k,1);sitTik();kamT=u?jz`${u.n} a ty jste teď kamarádi.`:j?jz`Hledám hráče ${n}…`:jz`Žádost je odeslaná.`}
function kamKod(o){if(o===mujKod())return jz`To je tvůj vlastní odkaz.`;const f=mamKam(o);if(f)return kamJm(f)+jz` už mezi kamarády je.`;kamPotvrd(o,oni.get(o)?.n||'');return''}
function kamPridej(t){const o=kodZ(t);if(o)return kamKod(o);
 const n=upravJmeno(t),j=klicJmena(n);if(!JMK.test(j))return jz`Napiš jméno, které má kamarád ve hře.`;if(j===klicJmena(S.name))return jz`Tak se jmenuješ ty. Napiš jméno kamaráda.`;if(kamary().some(f=>f.k==='j:'+j||klicJmena(f.n)===j&&jeTady(f.k)))return n+jz` už mezi kamarády je.`;kamPotvrd('j:'+j,n);return''}
function kamOdeber(k){S.kam=kamary().filter(f=>f.k!==k);if(k.startsWith('j:'))hledam.delete(k.slice(2));else{sitPozdrav(k,0);S.kamNe=[...(S.kamNe||[]).filter(q=>q!==k),k].slice(-60);oni.delete(k)}if(kamPoz?.k===k)kamPoz=null;const vp=PA.C.find(r=>lide.get(r.i)?.P===k);if(vp)PA.v?PA.v===vp.i&&rozejdi(''):vyrad(vp,'');save();menT=0;kamT='';sitTik()}
function kamPozvi(f){const c=kamC(f.k);PA.text=kamT='';if(!muzuZvat())return;if(c&&c.m===1&&!c.p){kamPoz=null;pozvi(c.i)}else{kamPoz={k:f.k,t:Date.now()};kdyZas.delete(f.k)}if(roomStav==='nejde')roomStav='nic';pripoj();kresliKam()}

// pozvánky od lidí: kdo mě zve k sobě do menu a kdo se chce kamarádit
let kamPo=0;const kamZvou=()=>kdoZve(),kamKolik=()=>kamZvou().length+kamZadosti(kamOni()).length;
const kamPoT=n=>n?jz`Tady přijmeš pozvánku od člověka, kterého znáš.`:jz`Teď tu nic není. Až tě někdo pozve k sobě nebo si tě bude chtít přidat, uvidíš to tady.`;
const kamDal=()=>{if(!kamKolik())kamPo=0};
/* ---------- OKNO ---------- */
function kamRadek(n,t,tl,tr){const li=document.createElement('li'),s=document.createElement('span'),b=document.createElement('b'),m=document.createElement('small');if(tr)li.className=tr;b.textContent=n;m.textContent=t;s.append(b,m);li.append(s);for(const[x,f,c,a]of tl){const q=document.createElement('button');q.className='btn '+(c||'');q.textContent=x;if(a)q.setAttribute('aria-label',a);q.onclick=()=>{SFX.klik();f();kamK='';kresliKam()};li.append(q)}return li}
const KAM_UVOD=jz`Přidej si kamaráda podle jména a hrajte spolu, i když každý sedí jinde. Hry propojí naše služba na Cloudflare. Uloží si tvoje jméno ve hře, náhodný kód a postup. Žádost ti přes ni může poslat kdokoli, potvrzuj jen lidi, které opravdu znáš.`;
function kresliKam(){const zap=sitZap(),O=kamOni(),Z=kamZadosti(O);let zm=0;for(const f of[...kamary()])if(!f.o&&O.has(f.k)){f.o=1;Object.assign(f,oni.get(f.k));kamNahrad(f);zm=1;kamT=jz`${f.n} a ty jste teď kamarádi.`;SFX.pick()}if(zm)save();
 for(const[k]of Z)if(!kamVi.has(k)){kamVi.add(k);if(mode==='menu')SFX.pick()}
 // pozvaný, který hru teprve otevře nebo dohraje, dostane pozvánku, jakmile bude v menu
 if(kamPoz){if(Date.now()-kamPoz.t>KAM_CEKA)kamPoz=null;else if(mode==='menu'&&muzuZvat()){const c=kamC(kamPoz.k);if(c&&c.m===1&&!c.p){const i=c.i;kamPoz=null;pozvi(i);return}}}
 const F=kamary().map(f=>{const c=kamC(f.k),moje=c&&paKdo(c.i),s=moje?moje.ok?0:1:c?c.m===1?2:3:f.o?4:5;return{f,c,moje,s}}).sort((a,b)=>a.s-b.s||kamJm(a.f).localeCompare(kamJm(b.f),'cs')),tu=F.filter(q=>q.s<4).length,B=$('kamB'),Q=kamZvou(),po=Z.length+Q.length,bt=po||tu||'';if($('kamEB').textContent!==String(po||''))$('kamEB').textContent=po||'';
 if(B.textContent!==String(bt))B.textContent=bt;B.className=po?'zad':'';if(!$('kam').classList.contains('on')){kamK='';return}
 const kde=f=>{const j=f.k.startsWith('j:');return j?hledam.get(f.k.slice(2))===''?jz`nemá hru otevřenou, nebo nemá zapnuté kamarády`:jz`hledám…`:!f.o?jeTady(f.k)?jz`má hru otevřenou, ještě tě nepotvrdil(a)`:jz`potvrdí tě, až otevře hru`:!jeTady(f.k)?jz`nemá hru otevřenou`:jz`má hru otevřenou, spojuji vás…`},kl=JSON.stringify([kamPo,Q.map(c=>[c.i,c.n]),zap,S.name,majObs,majV,sitChyba,sitOdkaz,roomStav,PA.v,PA.C.map(r=>r.i+r.ok),PA.text,kamT,kamPoz?.k,kamSm,Z,F.map(q=>[q.f.k,q.f.n,q.s,q.f.o,kde(q.f),q.c?.p,q.c?.l])]);if(kl===kamK)return;kamK=kl;
 $('kamH').textContent=kamPo?jz`Pozvánky`:jz`Kamarádi`;$('kamE').hidden=!zap;$('kamE').setAttribute('aria-pressed',!!kamPo);$('kodR').hidden=$('kodD').hidden=!zap||!!kamPo;$('kodZ').hidden=zap;$('kodZ').textContent=sitOdkaz?jz`Zapnout a přidat kamaráda`:jz`Zapnout kamarády`;$('kodT').textContent=S.name;$('kodP').textContent=majObs?jz`Tohle jméno teď používá i někdo jiný. Pošli kamarádovi radši odkaz.`:majV?jz`Kamarádi tě najdou pod jménem. Kdyby ne, pošli jim odkaz.`:jz`Kamarádi tě najdou pod jménem`;
 $('kamP').textContent=kamPo?kamPoT(po):!zap?(sitOdkaz?jz`Kamarád si tě chce přidat. `:'')+KAM_UVOD:PA.text||kamT||(sitOdkaz?jz`Otevřel(a) jsi odkaz od kamaráda.`:sitChyba?sitChyba:roomStav==='nejde'?jz`Připojení se nepovedlo. Zkontroluj internet, zkouším to dál.`:roomStav!=='ok'?jz`Připojuji se…`:F.length?jz`Pozvi někoho k sobě do menu a do boje půjdete spolu.`:jz`Zatím tu nikoho nemáš. Přidej si kamaráda podle jména, nebo mu pošli odkaz. Oba musíte mít kamarády zapnuté.`);
 const L=[];if(zap){if(sitOdkaz){const k=sitOdkaz;L.push(kamRadek(oni.get(k)?.n||jz`Kamarád z odkazu`,jz`přidat mezi kamarády?`,[[jz`Přidat`,()=>{sitOdkaz='';kamT=kamKod(k)||kamT}],[jz`Ne`,()=>{sitOdkaz=''},'dark']],'zad'))}
 if(kamPo){for(const c of Q)L.push(kamRadek(c.n,jz`zve tě k sobě do menu`,[[jz`Přijmout`,()=>{paPrijmi(c.i);kamPo=0}],[jz`Ne`,()=>{PA.ne.add(c.i);PA.odm=c.i;menT=0;kamDal()},'dark']],'zad'));for(const[k,n]of Z)L.push(kamRadek(n,kamStary(klicJmena(n),k)?jz`známé jméno, ale jiné zařízení než minule`:jz`chce být mezi tvými kamarády`,[[jz`Přijmout`,()=>{kamPotvrd(k,n);kamDal()}],[jz`Ne`,()=>{S.kamNe=[...(S.kamNe||[]),k].slice(-60);save();sitTik();kamDal()},'dark']],'zad'));}else{if(po)L.push(kamRadek(po===1?jz`Máš novou pozvánku`:jz`Máš nové pozvánky: `+po,jz`klepni na obálku nahoře`,[[jz`Ukázat`,()=>{kamPo=1;PA.text=kamT=''}]],'zad'));
 for(const{f,c,moje,s}of F){const p=kamPoz?.k===f.k,T=[],volny=c&&c.m===1&&!(c.p&&c.p!==MOJE_ID);if(p||moje&&!moje.ok)T.push([jz`Zrušit`,()=>{if(p)kamPoz=null;else vyrad(moje,'')},'dark']);else if(!moje&&muzuZvat()&&(f.o||c))T.push([jz`Pozvat`,()=>kamPozvi(f)]);
  T.push(kamSm===f.k?[jz`Odebrat?`,()=>{kamSm='';kamOdeber(f.k)},'red']:['×',()=>kamJiste(f.k),'dark kr',jz`Odebrat: `+kamJm(f)]);
  L.push(kamRadek(kamJm(f),p?jz`pozvu, jakmile bude v menu`:moje?moje.ok?jz`stojí vedle tebe`:jz`čekám na odpověď`:volny?jz`je v menu, level `+c.l:c?c.m===1?jz`v menu v jiné partě`:jz`právě hraje`:kde(f),T,s<3?'tu':''))}}}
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
let zebV=1;function zebricek(){$('zeb').classList.add('on');const vse=zalUmi&&zebV;for(const b of $('zebS').children)b.setAttribute('aria-pressed',+b.dataset.v===(vse?1:0));if(vse)return zebVsichni();zebC++;const m=mesic(),kdy=jz`v `+VMESICI[+m.slice(5)-1],R=[{n:S.name,l:S.lvl,v:vyhryM().n|0,ja:1},...kamary().filter(f=>f.o).map(f=>({n:kamJm(f),l:f.l,v:f.y===m?f.v|0:0}))].sort((a,b)=>b.v-a.v||(b.ja|0)-(a.ja|0));let por=0;$('zeb').classList.add('on');
 $('zebL').replaceChildren(...R.map((d,i)=>{if(!i||d.v!==R[i-1].v)por=i+1;return zebRadek(por+'.',d.n,d.l,d.v,d.ja)}));$('zebP').textContent=R.length>1?jz`Výhry tvoje a tvých kamarádů ${kdy}. Prvního se začíná znovu.`:jz`Tady porovnáš výhry s kamarády. Přidej si je ikonkou vedle Nastavení.`}
$('goZeb').onclick=zebricek;$('zebS').onclick=e=>{const b=e.target.closest('button');if(b){SFX.klik();zebV=+b.dataset.v;zebricek()}};
