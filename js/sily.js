'use strict';
/* Odměny za zabití v jednom zápase: za 5 bomba, za 10 létání, za 20 tři tisíce životů a pak zase od bomby.
   Čekají na dvou tlačítkách nad střelbou. Co se tam nevejde, přijde, až se jedno uvolní. Dostávají je jen lidé, ne boti. */
const SILY={bomba:{n:jz`Bomba`,po:5},leti:{n:jz`Létání`,po:10},zivoty:{n:jz`3000 životů`,po:20}},SILY_KOLO=20;
const LET_CAS=30,LET_STROP=35,LET_V=8,OBR_CAS=60,OBR_HP=3000;
let sily=[null,null],silyC=[],silyK='';
const maxHp=e=>e.obr>0?OBR_HP:100;
const silAkce=i=>zarizeni==='pad'&&padT('sila'+(i+1))==null?['tanec','zahodit'][i]:'sila'+(i+1); // na ovladači je kříž nahoru a dolů
function silyZnovu(){sily=[null,null];silyC=[];silyK='';if(me)me.leti=me.obr=me.snes=me.lv=0}
function silaZaZabiti(){const k=Object.keys(SILY).find(k=>SILY[k].po===(killsM-1)%SILY_KOLO+1);if(!k)return;const i=sily.indexOf(null),n=SILY[k].n;SFX.sila();
 if(i<0){silyC.push(k);toast(killsM+jz` zabití! `+n+(k==='zivoty'?jz` přijdou`:jz` přijde`)+jz`, až něco použiješ.`,'lvl2');return}
 sily[i]=k;toast(killsM+jz` zabití! `+n+(touch&&zarizeni==='dotyk'?'':': '+popisek(silAkce(i))),'lvl2')}
function pouzijSilu(i){const k=sily[i];if(!k||!muze())return;if(k==='bomba')hodBombu();else if(k==='leti'){if(!vstan())return;vzletni()}else obrni();sily[i]=silyC.shift()||null;vibruj(.6,160)}

/* ---------- BOMBA ---------- */
function hodBombu(){if(me.nese)polozPartu();prestanZvedat();prerus(me);if(!me.vyhra)me.dance=0;me.inv=0;const d=kamMirim(me);vystrel(me,'bomba',d,1);if(G.online)hlasUtok(me,'bomba',d)}

/* ---------- LÉTÁNÍ: skok drží nahoru, skrčení dolů, jinak se vznáší ---------- */
function vzletni(){me.dance=0;me.leti=Math.max(0,me.leti||0)+LET_CAS;me.snes=0;me.vzlet=.75;SFX.vzlet();prach(me.x,me.y+.1,me.z,12,2.4,.4,[.95,.93,.88]);toast(touch&&zarizeni==='dotyk'?jz`Letíš! Drž Nahoru nebo Dolů.`:jz`Letíš! Nahoru `+popisek('skok')+jz`, dolů `+popisek('drep')+'.','lvl2')}
// před pohybem: nastaví svislou rychlost tak, aby ji tíha srovnala
function krokLetu(e,dt){if(!(e.leti>0)){if(e.snes)e.vy=Math.max(e.vy,-8+GRAV*dt);return}
 let v=muze()?((drz.skok?1:0)-(drz.drep?1:0))*LET_V:0;if(e.vzlet>0){e.vzlet-=dt;v=Math.max(v,5.5)}const s=Math.min(hAt(e.x,e.z)+LET_STROP,56);if(e.y>s+.6)v=Math.min(v,-3);else if(e.y>=s)v=Math.min(v,0);
 e.lv=lerp(e.lv||0,v,Math.min(1,dt*7));e.vy=e.lv+GRAV*dt}
function krokSil(e,dt){if(e.leti>0){const z=e.leti;e.leti-=dt;if(z>5&&e.leti<=5)toast(jz`Za 5 sekund přestaneš létat.`);if(e.leti<=0){e.leti=e.lv=0;e.snes=1;toast(jz`Létání skončilo.`)}}
 if(e.snes&&(e.gr||hluboko(e)))e.snes=0;
 if(e.obr>0){const z=e.obr;e.obr-=dt;if(z>5&&e.obr<=5)toast(jz`Za 5 sekund ti 3000 životů zmizí.`);if(e.obr<=0){e.obr=0;e.hp=Math.min(e.hp,100);listaK='';toast(jz`3000 životů skončilo.`)}}}

/* ---------- 3000 ŽIVOTŮ: po dobu trvání se nedá uzdravit ---------- */
function obrni(){prerus(me);me.obr=OBR_CAS;me.hp=OBR_HP;listaK='';SFX.pero();jiskry(me.x,me.y+1,me.z,40,6,[1,.82,.3]);toast(jz`Máš 3000 životů na minutu. Uzdravovat se teď nejde.`,'lvl2')}

/* ---------- CO JE VIDĚT ---------- */
let kriG=null,kriM=null;
function kridla(r,on,t,sp){let k=r.kridla;if(!k){if(!on)return;
  // křídlo z per: dlouhá letová dole a krátká krycí přes ně
  kriG??=(()=>{const D=[];for(let v=0;v<2;v++)for(let i=0;i<8;i++){const t=i/7,l=lerp(.2,.44,t)*(v?.5:1),f=t*1.2+.06,x=lerp(.06,.56,t),y=.09+.11*Math.sin(t*2.6);D.push([tr(kou(8,6),x+Math.sin(f)*l/2,y-Math.cos(f)*l/2,v?-.014:i%2*.006,0,0,f,v?.045:.052,l/2+.02,.012),v?0xfff3d2:i%2?0xe3b85a:0xf0d28c])}
   D.push([tr(new T.CapsuleGeometry(.024,.5,4,8),.3,.15,-.004,0,0,-PI/2+.1),0xfff8e6]);return slep(D)})();
  kriM??=new T.MeshStandardMaterial({vertexColors:true,roughness:.7,emissive:0x8a6a2a,emissiveIntensity:.22,side:T.DoubleSide});
  k=r.kridla=new T.Group();k.position.set(0,.2,-.16);k.scale.setScalar(.78);for(const s of[1,-1]){const q=new T.Group(),m=new T.Mesh(kriG,kriM);m.castShadow=true;m.scale.x=s;q.add(m);q.position.x=s*.04;q.rotation.order='YXZ';k.add(q)}r.tor.add(k)}
 // mávají nahoru a dolů, špičky míří trochu dozadu
 k.visible=on;if(on){const z=.02+Math.sin(t*(sp>2?12:8))*.4;k.children[0].rotation.set(0,.5,z);k.children[1].rotation.set(0,-.5,-z)}}
let silyT=0;function silyEfekty(dt){if((silyT-=dt)>0)return;silyT=.05;for(const e of ents){if(e.dead||!(e.obr>0||e.leti>0&&!e.gr)||daleko(e.x,e.z)>90)continue;
  if(e.obr>0){const u=rnd(6.28);castice(e.x+Math.sin(u)*.45,e.y+rnd(.1,1.7),e.z+Math.cos(u)*.45,0,rnd(.5,1.4),0,rnd(.4,.8),.09,0,0,0,[1,.8,.28],1,1)}
  if(e.leti>0&&!e.gr)castice(e.x+rnd(-.3,.3),e.y+rnd(0,.3),e.z+rnd(-.3,.3),rnd(-.3,.3),rnd(-1.6,-.6),rnd(-.3,.3),rnd(.4,.8),.16,.3,0,1,[1,.96,.85],.45,0)}}
const SIL_OBR={leti:'<svg viewBox="0 0 48 34" aria-hidden="true"><g fill="#fff4d6" stroke="#7a531a" stroke-width="1.6" stroke-linejoin="round"><path d="M22 27C22 14 15 5 2 3c1 4 2 6 4 8-1 0-2 0-3-.4 1 4 3 6 6 7.400-1 .3-2 .3-3 0 2 4 5 6 9 6.500 2 1.500 5 2.500 7 2.500z"/><path d="M26 27C26 14 33 5 46 3c-1 4-2 6-4 8 1 0 2 0 3-.4-1 4-3 6-6 7.400 1 .3 2 .3 3 0-2 4-5 6-9 6.500-2 1.500-5 2.500-7 2.500z"/></g></svg>',
 zivoty:'<svg viewBox="0 0 48 42" aria-hidden="true"><path d="M24 40C8 28 2 21 2 13 2 6 7 2 13 2c5 0 9 3 11 7 2-4 6-7 11-7 6 0 11 4 11 11 0 8-6 15-22 27z" fill="#d8452e" stroke="#ffd05e" stroke-width="2.6"/><text x="24" y="24" text-anchor="middle" font-family="Rubik,sans-serif" font-weight="800" font-size="14.500" fill="#fff">3000</text></svg>'};
// tlačítka a ukazatel létání; při rozmisťování tlačítek se ukážou obě
function kresliSily(){const L=[0,1].map(i=>sily[i]||(uprava?['bomba','leti'][i]:null)),k=L.join()+silyC.length+zarizeni+touch+uprava;if(k!==silyK){silyK=k;$('hud').classList.toggle('sily',L.some(Boolean));L.forEach((s,i)=>{const b=$('bSil'+i);b.classList.toggle('on',!!s);if(s){b.setAttribute('aria-label',jz`Použít: `+SILY[s].n);b.innerHTML=(s==='bomba'?`<img src="${thumbs.w_bomba}" alt="">`:SIL_OBR[s])+(touch?'':`<span class="kl2">${popisek(silAkce(i))}</span>`)}})}
 const l=me?.leti>0;if($('letB').hidden===l)$('letB').hidden=!l;if(l)pruh('letB',me.leti,jz`Létání`,LET_CAS,' s')}

/* ---------- POPIS V MENU: co která odměna umí a za kolik zabití je ---------- */
const silObr=k=>k==='bomba'?`<img src="${thumbs.w_bomba||''}" alt="">`:SIL_OBR[k];
const SIL_POPIS={bomba:[W.bomba.dmg+jz` poškození všem kolem`,jz`Hodíš ji, kam míříš, a při dopadu vybuchne. Každý soupeř do ${W.bomba.rad} metrů dostane ${W.bomba.dmg} poškození. Parťákům neublíží, tobě trochu ano.`],
 leti:[LET_CAS+jz` s ve vzduchu`,jz`Na ${LET_CAS} sekund ti narostou křídla. Když držíš skok, stoupáš, když držíš skrčení, klesáš. Můžeš u toho střílet.`],
 zivoty:[jz`na `+OBR_CAS+jz` s, bez léčení`,jz`Na ${OBR_CAS} sekund máš ${OBR_HP} životů, ale nemůžeš se uzdravovat. Potom ti zůstane nejvýš 100.`]};
function kresliOdmeny(){$('odmM').innerHTML=Object.keys(SILY).map(k=>`<span class="odC"><i class="odI">${silObr(k)}</i><span><b>${SILY[k].n}</b> <small>${SIL_POPIS[k][0]}</small></span><em>${jz`za ${SILY[k].po} zabití`}</em></span>`).join('')}
function otevriOdmeny(){$('odmL').innerHTML=Object.keys(SILY).map(k=>`<li><i class="odI">${silObr(k)}</i><div><b>${SILY[k].n}</b><em>${jz`za ${SILY[k].po} zabití`}</em><p>${SIL_POPIS[k][1]}</p></div></li>`).join('');
 const jak=zarizeni==='dotyk'&&touch?jz`Použiješ je tlačítkem nad Útokem.`:zarizeni==='pad'?jz`Použiješ je na ovladači: ${popisek(silAkce(0))} a ${popisek(silAkce(1))}.`:jz`Použiješ je klávesami ${popisek('sila1')} a ${popisek('sila2')}.`;
 $('odmP').textContent=jz`Počítají se zabití v jedné hře. ${jak} Najednou můžeš mít dvě, další přijde, až jednu použiješ. Po ${SILY_KOLO} zabitích to jde znovu od bomby.`;$('odm').classList.add('on')}
$('odmM').onclick=()=>{SFX.klik();otevriOdmeny()};$('odmX').onclick=()=>$('odm').classList.remove('on');
