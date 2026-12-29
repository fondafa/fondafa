'use strict';
/* Hra uložená i na serveru (náš Worker): postup každého hráče, přenos na jiné zařízení a žebříček všech hráčů.
   V prohlížeči zůstává všechno jako dřív, server je záloha. Když neběží nebo je to starší verze, hra jede dál bez něj.
   Hráč je náhodný kód a tajný klíč ze sit.js. Nastavení se neposílá, to patří k zařízení. */
const ZAL_ADR=SIT_ADR.replace(/^ws/,'http'),ZAL_NE=new Set(['web','set','rev','zal']);
let zalUmi=0,zalBezi=null,zalKdy=-1e9,zalCo='',zalPad=0,zalPing=0;
const zalData=()=>({...Object.fromEntries(Object.entries(S).filter(([k])=>!ZAL_NE.has(k))),kamZap:sitZap()?1:0});
async function zalVolej(cesta,z,odchod){const a=new AbortController(),c=setTimeout(()=>a.abort(),12000);try{const r=await fetch(ZAL_ADR+cesta,{method:z?'POST':'GET',body:z?JSON.stringify(z):undefined,signal:a.signal,keepalive:!!odchod});return{...(await r.json().catch(()=>({}))),st:r.status}}catch(e){return{st:0}}finally{clearTimeout(c)}}
// server jen vrací, co hra kdysi poslala, ale stejně si beru jen to, co dává smysl
function zalCisti(o){const v=novyPostup(),z={};if(!o||typeof o!=='object')return null;for(const k in o)if(!ZAL_NE.has(k)&&['number','string','boolean'].includes(typeof o[k])&&(!(k in v)||typeof v[k]===typeof o[k]))z[k]=o[k];delete z.kamZap;
 const n=(k,b,a=0)=>{z[k]=cis(o[k],a,b,v[k])};for(const k of['coins','xp','kills','her','vyher','nej','truhel'])n(k,1e9);n('lvl',MAX_LVL,1);z.lvl|=0;z.name=upravJmeno(typeof o.name==='string'?o.name:'')||v.name;z.jm=o.jm&&z.name!==v.name?1:0;
 const ma=(k,L,d)=>{const m=new Set(L.map(x=>x.id));z[k]=[...new Set([d,...(Array.isArray(o[k])?o[k]:[])])].filter(x=>m.has(x))};ma('skins',SKINS,'poutnik');ma('dances',DANCES,'vlna');if(!z.skins.includes(z.skin))z.skin='poutnik';if(!z.dances.includes(z.dance))z.dance='vlna';
 const m=o.vyhryM;if(m&&typeof m==='object'&&/^\d{4}-\d\d$/.test(m.m))z.vyhryM={m:m.m,n:cis(m.n,0,99999)|0};
 z.kam=(Array.isArray(o.kam)?o.kam:[]).filter(f=>f&&typeof f.k==='string'&&(KOD.test(f.k)||/^j:[a-z0-9]{2,20}$/.test(f.k))).slice(0,KAM_MAX).map(f=>({...sitUdaje(f),k:f.k,o:f.o?1:0}));z.kamNe=(Array.isArray(o.kamNe)?o.kamNe:[]).filter(k=>typeof k==='string'&&KOD.test(k)).slice(-60);return z}
function zalVezmi(r){const z=zalCisti(r.s);if(!z)return 0;const w=S.web;adopt(z);S.rev=cis(r.rev,0,1e9)|0;S.web=w;zalCo=JSON.stringify(zalData());try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}return 1}

/* ---------- UKLÁDÁNÍ ---------- */
// pošlu hru, jen když se něco změnilo; když má server novější z jiného zařízení, vezmu si ji
async function zalUloz(odchod){if(!zalUmi||!S.jm)return;if(zalBezi)return zalBezi;const v=vyhryM(),d=zalData(),j=JSON.stringify(d);if(j===zalCo)return;const w=sitUcet();zalKdy=performance.now();
 zalBezi=zalVolej('/postup',{k:w.kod,t:w.tok,rev:S.rev,s:d,n:S.name,l:S.lvl,m:v.m,v:v.n|0},odchod);const r=await zalBezi;zalBezi=null;zalPad=r.st===200?0:Math.min(6,zalPad+1);
 if(r.ok){zalCo=j;if(!S.zal){S.zal=1;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}if(mode==='menu')toast(jz`Hra se ti teď ukládá i na server. V žebříčku uvidí tvoje jméno všichni hráči.`)}}
 else if(r.starsi){if(mode==='menu'&&zalVezmi(r)){newChar();refresh();$('sName').textContent=S.name;sitTik()}}
 else if(r.chyba==='kod'){w.kod=sitNahoda(8);w.tok=sitNahoda(20);save()}
 else if(r.st===413||r.st===400)zalCo=j}
function zalTik(){const ted=performance.now();if(!zalUmi){if(zalUmi===0&&ted>zalPing){zalPing=ted+(zalPing?600000:60000);zalPta()}return}if(document.hidden||ted-zalKdy<(mode==='play'?90000:8000)*2**zalPad)return;zalUloz()}
// umí to server? starší verze nemá kam ukládat, pak se nic nenabízí
async function zalPta(){const r=await zalVolej('/');if(r.st!==200)return;zalUmi=r.verze>=2?1:null;document.body.classList.toggle('zal',!!zalUmi);if(zalUmi)zalUloz()}
bootP.then(()=>setInterval(zalTik,2500));document.addEventListener('visibilitychange',()=>{if(document.hidden)zalUloz(1);else zalKdy=-1e9});

/* ---------- PŘENOS NA JINÉ ZAŘÍZENÍ ---------- */
let prJiste=0;const prP=t=>{$('prP').textContent=t},prNova=()=>!S.jm||S.lvl<2&&!S.coins&&!S.her;
function otevriPrenos(){prJiste=0;$('prK').textContent=$('prI').value='';$('prU').hidden=!S.jm;$('prN').textContent=jz`Načíst hru sem`;prP(jz`Na zařízení, kde hru máš, klepni v Nastavení na Hrát i na jiném zařízení a na Ukázat kód. Tady ten kód opiš.`);$('prenos').classList.add('on');size()}
function zavriPrenos(){$('prenos').classList.remove('on');$('prI').blur();size()}
async function prUkaz(){$('prU').disabled=true;prP(jz`Připravuji kód…`);await zalUloz();const w=sitUcet(),r=await zalVolej('/prenos',{k:w.kod,t:w.tok});$('prU').disabled=false;if(!r.klic)return prP(jz`Nepovedlo se to. Zkontroluj internet a zkus to znovu.`);$('prK').textContent=(r.klic.slice(0,4)+' '+r.klic.slice(4)).toUpperCase();prP(jz`Opiš tenhle kód na druhém zařízení. Platí ${r.minut} minut a jen jednou. Nikomu cizímu ho neříkej, dostal by tvoji hru.`)}
async function prNacti(){const klic=$('prI').value.toLowerCase().replace(/[^a-z0-9]/g,'');if(klic.length!==8)return prP(jz`Kód má 8 písmen a číslic.`);if(!prNova()&&!prJiste){prJiste=1;$('prN').textContent=jz`Ano, přepsat`;return prP(jz`Tady už hru máš: ${S.name}, level ${S.lvl}. Přepíše se hrou z druhého zařízení a vrátit to nejde.`)}
 $('prN').disabled=true;prP(jz`Načítám…`);const w=sitS(),t=sitNahoda(20),r=await zalVolej('/prenos/vezmi',{klic,t,stary:KOD.test(w.kod)&&w.tok?{k:w.kod,t:w.tok}:null});$('prN').disabled=false;
 if(!KOD.test(r.k||''))return prP(r.chyba==='neplati'?jz`Tenhle kód neplatí. Nech si na druhém zařízení ukázat nový.`:r.chyba==='moc'?jz`Moc pokusů. Zkus to za hodinu.`:jz`Nepovedlo se to. Zkontroluj internet a zkus to znovu.`);
 S.web={on:r.s?.kamZap?1:0,kod:r.k,tok:t};S.zal=1;if(!r.s||!zalVezmi(r))save();location.reload()}
$('odP').onclick=$('jmP').onclick=()=>{SFX.klik();otevriPrenos()};$('prZ').onclick=zavriPrenos;$('prU').onclick=()=>{SFX.klik();prUkaz()};$('prN').onclick=()=>{SFX.klik();prNacti()};$('prI').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();prNacti()}};

/* ---------- ŽEBŘÍČEK VŠECH ---------- */
async function zebVsichni(){const c=++zebC,kdy=jz`v `+VMESICI[+mesic().slice(5)-1],p=t=>{$('zebP').textContent=t};$('zebL').replaceChildren();p(jz`Načítám…`);await zalUloz();const r=await zalVolej('/zebricek',{m:mesic(),k:mujKod()});if(c!==zebC)return;
 if(!Array.isArray(r.lide))return p(jz`Žebříček se nenačetl. Zkontroluj internet a zkus to znovu.`);let por=0,mam=0;const L=r.lide.filter(Array.isArray).slice(0,50),R=L.map(([n,l,v,ja],i)=>{if(!i||v!==L[i-1][2])por=i+1;if(ja)mam=1;return zebRadek(por+'.',upravJmeno(String(n)),cis(l,0,MAX_LVL),cis(v,0,99999),ja)});
 if(!mam)R.push(zebRadek(r.misto>0?r.misto+'.':'',S.name,S.lvl,vyhryM().n|0,1));$('zebL').replaceChildren(...R);p(L.length?jz`Nejvíc výher `+kdy+jz`. Prvního se začíná znovu.`:jz`Zatím tu ${kdy} nikdo nevyhrál. Buď první!`)}
