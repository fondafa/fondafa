'use strict';
/* Jméno: bez něj se nehraje, každý účet má jen jedno a dva účty nemůžou mít stejné.
   Účet má v databázi jediný záznam jmena/<účet>, do cizího nikdo jiný nezapíše. Než si ho hráč vezme, jméno se na chvíli zamkne.
   V Nastavení si ho jde změnit: staré se tím uvolní, výhry i kamarádi zůstanou. */
// Pepa, pepa, PÉPA i Pe-pa je pořád to samé jméno
const klicJmena=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'');
const upravJmeno=s=>String(s).normalize('NFC').replace(/[^\p{L}\p{N} ._-]/gu,'').replace(/\s+/g,' ').trim().slice(0,14).trim();
const BOTI_JM=new Set(NAMES.map(klicJmena)),ZAKAZ=new Set(['hrac','host','ty','bot','claude']);
let zapisF=Promise.resolve();const zapisJm=v=>{const p=zapisF.then(()=>jmDb.doc('jmena/'+jmId).update(v));zapisF=p.catch(()=>{});return p}; // do záznamu se zapisuje postupně
let jmDb=null,jmId='',jmHotovo=0,jmBezi=0,jmZmena=0;
function vadaJmena(n){const k=klicJmena(n);return k.length<2?jz`Jméno musí mít aspoň 2 písmena nebo číslice.`:ZAKAZ.has(k)?jz`Tohle jméno použít nejde. Vymysli si vlastní.`:BOTI_JM.has(k)?jz`Tak se jmenuje jeden z botů. Vyber si jiné.`:''}
const maNekdo=n=>jz`Jméno ${n} už někdo má. Vyber si jiné.`;
// vrátí {n} se jménem, které teď hráči patří, nebo {t} s důvodem, proč to nejde
async function zaberJmeno(n,zmena){const v=vadaJmena(n),k=klicJmena(n);if(v)return{t:v};if([...lide.values()].some(c=>zije(c)&&klicJmena(c.n)===k))return{t:maNekdo(n),obs:1};if(!jmDb)return{n};
 const nejde={t:jz`Jméno se nepodařilo ověřit. Zkontroluj internet a zkus to znovu.`},lim=p=>Promise.race([p,new Promise((_,z)=>setTimeout(()=>z({code:'cas'}),12000))]);
 try{const muj=jmDb.doc('jmena/'+jmId),kdo=()=>lim(jmDb.collection('jmena').where('k','==',k).get()),cizi=s=>s.docs.some(d=>d.id!==jmId);const[m,drive]=await Promise.all([lim(muj.get()),kdo()]);if(m.exists&&m.data().n&&!zmena)return{n:String(m.data().n)};if(cizi(drive))return{t:maNekdo(n),obs:1};
  // kdo hru jen prohlíží, zapisovat nesmí: jméno se mu aspoň zkontroluje a zůstane v jeho zařízení
  let zamek=null;try{zamek=await lim(jmDb.doc('zamky/'+k).acquire({holder:jmId,ttlMs:20000}))}catch(e){if(e?.code!=='invalid_argument')return nejde}
  if(zamek&&!zamek.acquired)return{t:jz`O jméno ${n} si právě říká někdo jiný. Zkus to za chvilku.`};
  const s=await kdo();if(cizi(s))return{t:maNekdo(n),obs:1};if(m.metadata?.fromCache||s.metadata?.fromCache)return nejde;
  if(zamek)await lim(m.exists?zapisJm({n,k,t:Date.now()}):muj.set({n,k,t:Date.now()}));return{n}}catch(e){return nejde}}
function mojeJmeno(n){S.name=n;S.jm=1;save();$('jmeno').classList.remove('on');size();refresh();$('sName').textContent=n;if(jmHotovo){kamSleduj();if(mode==='menu'&&roomStav==='nic')pripoj()}}
function chciJmeno(t){if(S.jm&&!jmZmena)return;const i=$('jmI');$('jmH').textContent=jmZmena?jz`Nové jméno`:jz`Jak se jmenuješ?`;$('jmZ').hidden=$('jmN2').hidden=!jmZmena;$('jmN1').hidden=!!jmZmena;$('jmZ').disabled=!!jmBezi;if(!$('jmeno').classList.contains('on')){$('jmeno').classList.add('on');size();if(jmZmena)i.value=S.name;else if(!i.value&&S.name!=='Hráč')i.value=upravJmeno(S.name)}if(t!==undefined)$('jmS').textContent=t;$('jmOk').disabled=!jmHotovo||!!jmBezi;$('jmOk').textContent=!jmHotovo?jz`Připojuji se…`:jmBezi?jz`Ověřuji…`:jmZmena?jz`Změnit jméno`:jz`Tohle je moje jméno`}
function zmenJmeno(){if(!S.jm||mode==='play'||jmBezi)return;jmZmena=1;chciJmeno('')}
function zavriZmenu(){if(!jmZmena||jmBezi)return;jmZmena=0;$('jmeno').classList.remove('on')}
async function potvrdJmeno(){if(jmBezi||!jmHotovo||S.jm&&!jmZmena)return;const i=$('jmI'),n=upravJmeno(i.value);i.value=n;if(jmZmena&&n===S.name)return zavriZmenu();jmBezi=1;chciJmeno('');const r=await zaberJmeno(n,jmZmena);jmBezi=0;if(S.jm&&!jmZmena)return;if(r.n){const z=jmZmena;jmZmena=0;mojeJmeno(r.n);SFX.pick();if(z)toast(jz`Teď se jmenuješ `+r.n+'.')}else chciJmeno(r.t)}
$('jmOk').onclick=potvrdJmeno;$('jmZ').onclick=zavriZmenu;$('jmZm').onclick=zmenJmeno;$('jmI').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();potvrdJmeno()}else if(e.key==='Escape')zavriZmenu()};
// účet, který už jméno má, ho dostane zpátky i na jiném zařízení
async function srovnejJmeno(){try{const m=await jmDb.doc('jmena/'+jmId).get();if(m.exists&&m.data().n){const n=upravJmeno(m.data().n);zebZap=+m.data().r||-1;if(!S.jm||S.name!==n)mojeJmeno(n);zapisVyhry()}
  else if(!m.metadata?.fromCache&&S.jm){const n=S.name,r=await zaberJmeno(n);if(r.obs){S.jm=0;save();$('jmI').value='';if(mode==='menu')chciJmeno(r.t)}else if(r.n&&r.n!==n)mojeJmeno(r.n)}}catch(e){}}
/* Začít od začátku: level, peníze, skiny, tanečky a výhry na nulu. Jméno patří k účtu a ovládání k zařízení, ty zůstanou. */
function odZacatku(){S={...novyPostup(),rev:S.rev,name:S.name,jm:S.jm,kam:S.kam,kamNe:S.kamNe,web:S.web,set:S.set,vyhryM:{m:mesic(),n:0}};lvlNove=0;save();clearTimeout(cloudT);push();zapisVyhry();newChar();$('znovu').classList.remove('on');show('menu');SFX.pick()}
$('odZ').onclick=()=>$('znovu').classList.add('on');$('znNe').onclick=()=>$('znovu').classList.remove('on');$('znAno').onclick=odZacatku;
const jmPripraveno=()=>{jmHotovo=1;bootP.then(()=>{if(S.jm&&mode==='menu'&&roomStav==='nic')pripoj()});if($('jmeno').classList.contains('on'))chciJmeno()};
ucetP.then(async u=>{await bootP;if(u){jmDb=u.db;jmId=u.id;await Promise.race([srovnejJmeno(),new Promise(r=>setTimeout(r,8000))])}jmPripraveno();kamSleduj()});
setTimeout(jmPripraveno,window.claude?.use?15000:0);
