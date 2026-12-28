'use strict';
/* Obchod: skiny za peníze ze hry. Koupený skin zůstane v uloženém postupu a hráč si ho může kdykoli obléct. */
let shopS=null,shopY=0;
const mamSkin=s=>!s.p||S.skins.includes(s.id),mujSkin=()=>SKINS.find(s=>s.id===S.skin)||SKINS[0];
const skinVMenu=()=>mode==='shop'&&SKINS.find(s=>s.id===shopS)||mujSkin();
// nejdřív skiny, které hráč odjinud má (základní a starší koupené), pak nové
const zboziVse=()=>SKINS.filter((s,i)=>i>=BOTU_SKINU||mamSkin(s));
const vObchode=()=>SKINS.find(s=>s.id===shopS)||SKINS[0];
function prevlec(){if(menuCh){shopY=menuCh.root.rotation.y;uklid(menuCh);menuCh=null}}
function kresliObchod(){const s=vObchode(),c=mujSkin();for(const b of $('zbozi').children){const q=SKINS.find(k=>k.id===b.dataset.i),m=mamSkin(q);b.setAttribute('aria-pressed',q===s);b.className=m?'ma':'';b.querySelector('span').innerHTML=q===c?jz`Na sobě`:m?jz`Máš`:'<i></i>'+fmt(q.p)}
 const k=$('koupit'),m=mamSkin(s);k.disabled=s===c||!m&&S.coins<s.p;k.textContent=s===c?jz`Máš ho na sobě`:m?jz`Obléct`:S.coins<s.p?jz`Chybí ti ${fmt(s.p-S.coins)} peněz`:jz`Koupit za `+fmt(s.p);$('cash').textContent=fmt(S.coins)}
function otevriObchod(){shopS=mujSkin().id;$('zbozi').innerHTML=zboziVse().map(s=>`<button data-i="${s.id}"><span></span><img src="img/skiny/${s.id}.webp" alt="" width="220" height="402"><b>${s.n}</b></button>`).join('');prevlec();shopY=.12;show('shop');kresliObchod();$('zbozi').scrollTop=0}
$('goShop').onclick=otevriObchod;$('shopX').onclick=()=>{shopS=null;prevlec();show('menu')};
$('zbozi').onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.i===shopS)return;shopS=b.dataset.i;SFX.klik();prevlec();kresliObchod()};
$('koupit').onclick=()=>{const s=vObchode();if(!mamSkin(s)){if(S.coins<s.p)return;S.coins-=s.p;S.skins.push(s.id);SFX.buy()}else SFX.klik();S.skin=s.id;save();kresliObchod()};
