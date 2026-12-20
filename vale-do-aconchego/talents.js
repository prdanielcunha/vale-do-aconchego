/* Talent paths, weapon engravings and short-lived combat state. No save-format bump. */
(() => {
 const tiers=[2,4,7];
 const trees={
 guard:{passive:['Guarda de Ferro','Receber um golpe fora da área segura dá 1 carga de Guarda (máx. 3). Impacto de Escudo gasta as cargas para golpear mais forte.'],
 paths:[['Vanguarda',['Desafio','Provocação bem-sucedida dá 1 carga.'],['Quebra-Postura','Impacto com cargas interrompe a preparação de golpes de inimigos comuns.'],['Resposta Solar','Impacto com 3 cargas recupera 8 de mana.']],
 ['Bastião',['Muralha','Bastião gasta as cargas para prolongar a proteção: 0,7 s por carga.'],['Abrigo','Bastião cura 7% da vida dos Luminhos próximos.'],['Última Vigília','Com 3 cargas, Bastião também restaura 10% da sua vida.']]],
 runes:{sun:['Selo Solar','Impacto com pelo menos 2 cargas devolve 1 carga.','blade','pedra']}},
 rogue:{passive:['Instinto Predador','Básico e Investida deixam Fendas no alvo por 6 s (máx. 3); Investida dá 2. Lâmina da Sombra gasta as Fendas daquele alvo. Véu Noturno prepara uma emboscada: o próximo básico ou Investida que acertar dá 1 Fenda extra.'],
 paths:[['Umbra',['Passo Silencioso','No Véu, monstros que ainda não te viram só percebem você bem de perto. A emboscada dura 1,5 s a mais.'],['Ponto Cego','A emboscada deixa 2 Fendas extras em vez de 1.'],['Sumir na Névoa','Lâmina em alvo isolado com 3 Fendas reduz a recarga do Véu em 4 s.']],
 ['Peçonha',['Lâmina Tóxica','Básico e Investida que deixarem 2 ou mais Fendas aplicam 3 pulsos de veneno.'],['Sangue Amargo','Alvo envenenado se move 18% mais devagar.'],['Ferida Aberta','Lâmina com 3 Fendas adianta os pulsos restantes do veneno.']]],
 runes:{night:['Runa Penumbra','Investida a partir do Véu marca por mais 3 s e recupera 5 de mana.','blade','tecido'],thorn:['Espinho Violeta','Lâmina da Sombra em alvo envenenado com 3 Fendas deixa 1 Fenda nova.','blade','cristal']}},
 ranger:{passive:['Olho do Bosque','Flecha básica marca a presa por 6 s. Tiro Preciso gasta essa marca ao acertar e ganha dano.'],
 paths:[['Caçador',['Linha Limpa','Marcas duram mais 3 s.'],['Presa Certa','Tiro Preciso que gasta uma marca devolve 6 de mana.'],['Caçada Contínua','Gastar a marca em um Tiro Preciso reduz o próprio tempo de recarga em 2 s.']],
 ['Batedor',['Primeira Flecha','Passo do Bosque prepara a próxima flecha básica: ela empurra mais.'],['Espaço Seguro','Disparo Repulsor contra presa marcada empurra mais.'],['Fôlego da Trilha','Disparo Repulsor que acerta uma presa marcada reduz a recarga de Passo do Bosque em 3 s.']]],
 runes:{leaf:['Ponta Frondosa','Disparo Repulsor aplica a marca da presa mesmo sem um ataque básico antes.','arrow','madeira']}},
 mage:{passive:['Faceta Instável','Magia básica e Orbe deixam facetas por 6 s (máx. 2). Pulso Prismático consome as facetas dos inimigos atingidos.'],
 paths:[['Prisma',['Segunda Faceta','Orbe deixa 2 facetas em vez de uma.'],['Ressonância','Pulso recupera 3 de mana por alvo com faceta, no máximo 9.'],['Poliedro','Alvo com 2 facetas detonadas sofre dano adicional no Pulso.']],
 ['Égide',['Vidro Temperado','Barreira Arcana dura mais 1,5 s.'],['Refração','O primeiro golpe recebido com a Barreira devolve 8 de mana.'],['Casca Prismática','Esse primeiro golpe na Barreira tem o dano reduzido mais uma vez.']]],
 runes:{prism:['Prisma Lapidado','Pulso que consome duas facetas de um alvo devolve uma faceta a ele.','magic','cristal']}},
 weaver:{passive:['Fio de Retorno','Sua cura passiva cresce quando sua vida cai. Fio Luminoso que acerta gera 1 Trama (máx. 3). O próximo Laço ou Círculo que realmente curar gasta as Tramas e fica mais forte.'],
 paths:[['Vínculo',['Nó de Jade','Tramas ampliam mais a cura em alvo único.'],['Entrelaçar','Laço que gasta 2 Tramas ou mais reduz a recarga do Círculo em 2 s.'],['Refúgio','Laço com 3 Tramas também cura você em 10% da vida se o alvo for um aliado.']],
 ['Coro',['Pulso Verde','Cada Trama amplia mais o Círculo.'],['Trama Dupla','Círculo que cura no mínimo dois recupera 7 de mana.'],['Roda Viva','Círculo que cura no mínimo dois devolve 1 Trama.']]],
 runes:{jade:['Jade de Vínculo','Um Laço que cura um aliado marcado devolve 1 Trama, se você gastou alguma.','magic','tecido']}}
 };
 const inputs={blade:['espada','espadaCristal','adaga','adagaQuartzo'],arrow:['arco','arcoFloresta'],magic:['cajado','cajadoAurora']};
 const max=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 function sanitize(raw,lvl){
   const paths={},forged={},slots={};
   for(const [cl,p] of Object.entries(trees)){
     const v=raw?.paths?.[cl];
     if(v&&(v.lane===0||v.lane===1)&&Number.isInteger(v.rank)&&v.rank>0){
       const rank=max(v.rank,0,tiers.filter(x=>lvl>=x).length);
       if(rank)paths[cl]={lane:v.lane,rank};
     }
     const list=Object.keys(p.runes).filter(k=>Array.isArray(raw?.forged?.[cl])&&raw.forged[cl].includes(k));
     if(lvl>=3){const usable=list.filter(k=>k!=='thorn'||lvl>=4);if(usable.length)forged[cl]=usable;}
     const bind={};
     for(const w of Object.values(inputs).flat()){
       const k=raw?.slots?.[cl]?.[w];
       if(forged[cl]?.includes(k)&&inputs[p.runes[k][2]].includes(w)&&lvl>=(k==='thorn'?4:3))bind[w]=k;
     }
     if(Object.keys(bind).length)slots[cl]=bind;
   }
   return {paths,forged,slots};
 }
 let data=sanitize(null,1),mark=new WeakMap(),poison=new Set(),counts={},hidden=0,ready=0,barrier=0,shotStep=0,serial=0,clock=0;
 const cl=()=>window.ValeClasses?.id;
 const level=()=>Number.isFinite(player?.level)?player.level:1;
 const getPath=(c=cl())=>data.paths[c]||null;
 const has=(lane,rank,c=cl())=>getPath(c)?.lane===lane&&getPath(c).rank>=rank;
 const currentWeapon=()=>window.ValeClasses?.weapon();
 const rune=(c=cl(),w=currentWeapon())=>data.slots[c]?.[w]||null;
 const safe=()=>scene==='world'&&state==='play'&&inSafeZone(player.x,player.y)&&!player.cast&&!engagedNearby();
 const smith=()=>{const f=window.ValeQuarry?.foundry;return !!f&&state==='play'&&scene==='world'&&!player.cast&&!engagedNearby()&&Math.hypot(player.x-f.x,player.y-f.y)<=92;};
 function select(lane,step){
   const c=cl(),old=getPath(c),rank=old?.rank||0;
   if(!safe()||!trees[c]||!(lane===0||lane===1)||step!==rank+1||level()<tiers[step-1]||old&&old.lane!==lane)return false;
   data.paths[c]={lane,rank:step};return true;
 }
 function resetPath(){if(!safe()||!getPath())return false;delete data.paths[cl()];resetFight();return true;}
 function engrave(key){
   const c=cl(),w=currentWeapon(),p=trees[c]?.runes[key];
   if(!p||!smith()||level()<(key==='thorn'?4:3)||!inputs[p[2]].includes(w))return false;
   const owns=data.forged[c]?.includes(key);
   if(!owns){
     if(essence<2||(mats[p[3]]||0)<2)return false;
     essence-=2;mats[p[3]]-=2;(data.forged[c]??=[]).push(key);
   }
   (data.slots[c]??={})[w]=key;updateHUD();return true;
 }
 function unbind(){
   if(!smith()||!rune())return false;delete data.slots[cl()][currentWeapon()];return true;
 }
 function resetFight(){mark=new WeakMap();poison.clear();counts={};hidden=ready=barrier=shotStep=0;serial++;}
 function load(raw){data=sanitize(raw,level());resetFight();}
 function sc(c,name){return counts[c]?.[name]||0;}
 function set(c,name,n){(counts[c]??={})[name]=max(n,0,3);}
 function add(c,name,n=1){set(c,name,sc(c,name)+n);}
 function manaBack(n){mana=Math.min(typeof manaMax==='number'?manaMax:100,mana+n);}
 function reduce(slot,n){skillCd[slot]=Math.max(0,(skillCd[slot]||0)-n);}
 function tagHit(kind,bonus={}){return {c:cl(),kind,stamp:serial,w:currentWeapon(),rune:rune(),...bonus};}
 function slotOf(e){if(!mark.has(e))mark.set(e,{});return mark.get(e);}
 function read(e,k){const q=slotOf(e)[k];return q?.until>clock?q.n:0;}
 function put(e,k,n,d){slotOf(e)[k]={n,until:clock+d};}
 function smoke(){hidden=1.35;ready=has(0,1)?4.5:3;}
 function barrierOn(){barrier=1;}
 function stride(){shotStep=has(1,1)?5:0;}
 function guardTaunt(){if(cl()==='guard'&&has(0,1))add('guard','guard');}
 function guardSpend(n){
   const k=sc('guard','guard');if(n==='bastion'&&!has(1,1))return 0;
   set('guard','guard',0);
   if(n==='impact'&&k>=2&&rune()==='sun')add('guard','guard');
   if(n==='impact'&&k===3&&has(0,3))manaBack(8);return k;
 }
 function incoming(n,guarded=true){
   const c=cl();
   if(c==='guard')add(c,'guard');
   if(c==='mage'&&barrier>0&&guarded){barrier=0;if(has(1,2))manaBack(8);if(has(1,3))return Math.max(1,Math.ceil(n*.65));}
   return n;
 }
 function beforeAction(kind){
   if(cl()==='rogue'&&kind!=='heal')hidden=0;
   const token=tagHit(kind);
   if(cl()==='rogue'&&kind!=='heal'&&kind!=='petals'&&ready>0){token.ambush=true;}
   if(cl()==='ranger'&&kind==='basic'&&shotStep>0){token.step=true;shotStep=0;}
   return token;
 }
 function hit(e,dmg,token){
   const c=cl();
   if(!token||token.stamp!==serial||token.c!==c||!trees[c]||!e||e.dead||e.behavior==='return'||inSafeZone(player.x,player.y)||inSafeZone(e.x,e.y))return {dmg,push:1};
   const {kind}=token,r=token.rune;let push=1;
   if(c==='rogue'){
     const n=read(e,'fenda');
     if(kind==='petals'){
       const v=slotOf(e).venom;
       dmg*=1+.17*n;put(e,'fenda',0,0);
       if(n===3&&token.isolated&&has(0,3))reduce('heal',4);
       if(n===3&&v?.hits>0&&r==='thorn')put(e,'fenda',1,6);
       if(n===3&&v?.hits>0&&has(1,3)){dmg+=v.hits*v.dmg;v.hits=0;poison.delete(e);}
     }else if(kind==='basic'||kind==='bubble'){
       if(token.used)return {dmg,push};token.used=true;if(token.ambush)ready=0;
       const stack=Math.min(3,n+(kind==='bubble'?2:1)+(token.ambush?(has(0,2)?2:1):0));
       put(e,'fenda',stack,r==='night'&&token.ambush&&kind==='bubble'?9:6);
       if(r==='night'&&token.ambush&&kind==='bubble')manaBack(5);
       if(stack>=2&&has(1,1)){
         slotOf(e).venom={hits:3,dmg:Math.max(1,Math.round(dmg*.13)),at:clock+1};poison.add(e);
       }
     }
   }else if(c==='guard'&&kind==='bubble'&&token.charges>0){
     dmg*=1+token.charges*.14;
     if(has(0,2)&&e!==boss){e.windup=0;e.hitCd=Math.max(e.hitCd||0,.68);}
   }else if(c==='ranger'){
     const n=read(e,'presa'),life=has(0,1)?9:6;
     if(kind==='basic'){put(e,'presa',1,life);if(token.step)push=1.55;}
     if(kind==='bubble'){push=n&&has(1,2)?1.72:1.32;if(n&&has(1,3))reduce('heal',3);if(r==='leaf')put(e,'presa',1,life);}
     if(kind==='petals'&&n){put(e,'presa',0,0);dmg*=1.28;if(has(0,2))manaBack(6);if(has(0,3))reduce('petals',2);}
   }else if(c==='mage'){
     const n=read(e,'faceta');
     if(kind==='basic'||kind==='bubble')put(e,'faceta',Math.min(2,n+(kind==='bubble'&&has(0,1)?2:1)),6);
     if(kind==='petals'&&n){
       dmg*=1+(has(0,3)&&n===2?.44:.16*n);
       put(e,'faceta',r==='prism'&&n===2?1:0,6);
       if(has(0,2)&&(token.refunds||0)<3){token.refunds=(token.refunds||0)+1;manaBack(3);}
     }
   }else if(c==='weaver'&&kind==='bubble')add(c,'trama');
   return {dmg:Math.max(1,Math.round(dmg)),push};
 }
 function weave(n,applied,other){
   const k=sc('weaver','trama');if(!applied)return;
   set('weaver','trama',0);
   if(n==='heal'){
     if(k>=2&&has(0,2))reduce('petals',2);
     if(k&&other&&rune()==='jade')add('weaver','trama');
   }else if(applied>=2){
     if(has(1,2))manaBack(7);
     if(has(1,3))add('weaver','trama');
   }
 }
 function step(dt,inflict){
   clock+=dt;hidden=Math.max(0,hidden-dt);ready=Math.max(0,ready-dt);shotStep=Math.max(0,shotStep-dt);
   if(scene!=='world'||inSafeZone(player.x,player.y)){for(const e of poison){const v=slotOf(e).venom;if(v)v.hits=0;}poison.clear();return;}
   for(const e of poison){
     const v=slotOf(e).venom;
     if(!v?.hits||e.dead||e.behavior==='return'||inSafeZone(e.x,e.y)){poison.delete(e);continue;}
     if(clock>=v.at){v.hits--;v.at=clock+1;inflict(e,v.dmg);}
   }
 }
 function clear(e){mark.delete(e);poison.delete(e);}
 function marks(e){return read(e,'fenda')||read(e,'presa')||read(e,'faceta');}
 window.ValeTalents={trees,tiers,inputs,select,resetPath,engrave,unbind,getPath,has,rune,safe,smith,load,
 pack:()=>sanitize(data,level()),snapshot:()=>data,resetFight,beforeAction,tagHit,hit,step,clear,marks,guardTaunt,guardSpend,incoming,smoke,stride,barrierOn,sc,weave,
 get hidden(){return hidden>0&&has(0,1);},get veil(){return hidden>0;},get ambush(){return ready>0;}, slow:e=>poison.has(e)&&slotOf(e).venom?.hits>0&&has(1,2)?.82:1};
})();
