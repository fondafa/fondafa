'use strict';
/* Jazyk hry. Základ je čeština, přepíná se v Nastavení a platí po novém načtení hry.
   Každý text v kódu je napsaný česky jako jz`text`; když je zapnutá angličtina, vezme se místo něj překlad ze slovníku EN. */
const JAZYKY={cs:'Čeština',en:'English'},JAZYK_KEY='fondafa-jazyk';
const jazyk=(()=>{try{const j=localStorage.getItem(JAZYK_KEY);return j in JAZYKY?j:'cs'}catch(e){return'cs'}})();
// překlad se rozloží jen jednou, pak už se jen skládá
const jzHotove=new Map();
function jzRozloz(s){const cs=s.reduce((a,x,i)=>a+`{${i-1}}`+x),t=(EN[cs]??cs).split(/\{(\d+)\}/);jzHotove.set(s,t);return t}
const jz=jazyk==='cs'?(s,...v)=>v.length?String.raw({raw:s},...v):s[0]:(s,...v)=>{const t=jzHotove.get(s)||jzRozloz(s);let o=t[0];for(let i=1;i<t.length;i+=2)o+=v[t[i]]+t[i+1];return o};
const jzn=s=>jazyk==='cs'?s:EN[s]??s; // text, který je v kódu zároveň klíčem
// texty napsané přímo na stránce
if(jazyk!=='cs'){document.documentElement.lang=jazyk;const uprav=s=>EN[s.replace(/\s+/g,' ').trim()],w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 while(w.nextNode()){const n=w.currentNode,p=uprav(n.data);if(p&&n.parentNode.nodeName!=='SCRIPT')n.data=n.data.replace(/\S[\s\S]*\S|\S/,()=>p)}
 for(const a of['aria-label','placeholder'])for(const e of document.querySelectorAll('['+a+']')){const p=uprav(e.getAttribute(a));if(p)e.setAttribute(a,p)}}
/* ---------- NASTAVENÍ ---------- */
function kresliJazyk(){const hraje=mode==='play';for(const b of $('jazV').children){b.setAttribute('aria-pressed',b.dataset.j===jazyk);b.disabled=hraje}$('jazP').textContent=hraje?jz`Jazyk jde změnit jen v hlavním menu. Teď hraješ.`:jz`Vyber si jazyk. Hra se hned načte znovu a nic z ní neztratíš.`}
function zmenJazyk(j){if(!(j in JAZYKY)||j===jazyk||mode==='play')return;save();try{localStorage.setItem(JAZYK_KEY,j)}catch(e){return}$('loadT').textContent=j==='cs'?'Načítám hru…':EN['Načítám hru…'];$('load').classList.add('on');
 setTimeout(()=>location.reload(),60);setTimeout(()=>{$('load').classList.remove('on');$('jazP').textContent=jz`Zavři hru a otevři ji znovu, pak se jazyk změní.`},9000)}
document.getElementById('jazV').onclick=e=>{const b=e.target.closest('button');if(b)zmenJazyk(b.dataset.j)};
