/* Class profiles keep farming, inventory and the player's identity independent. */
(() => {
 const definitions={
  guard:{name:'Guardião',icon:'◇',weapon:'espada',kind:'blade',dmg:.93,def:2,speed:.96,color:'#ffe2a5',
   skills:{petals:['Provocação',19,7],bubble:['Impacto de Escudo',16,5],heal:['Bastião',22,13]}},
  rogue:{name:'Assassino',icon:'✧',weapon:'espada',kind:'blade',dmg:1.06,def:-1,speed:1.09,color:'#ecbcf1',
   skills:{petals:['Lâmina da Sombra',22,6],bubble:['Investida',17,7],heal:['Véu Noturno',21,12]}},
  ranger:{name:'Patrulheiro',icon:'➶',weapon:'arco',kind:'arrow',dmg:1,def:0,speed:1.04,color:'#d3f39d',
   skills:{petals:['Tiro Preciso',21,6],bubble:['Disparo Repulsor',17,5],heal:['Passo do Bosque',18,12]}},
  mage:{name:'Mago',icon:'✷',weapon:'cajado',kind:'magic',dmg:1.28,def:0,speed:1,color:'#e4b7fc',
   skills:{petals:['Pulso Prismático',23,6],bubble:['Orbe de Cristal',18,5],heal:['Barreira Arcana',24,13]}},
  weaver:{name:'Tecelão',icon:'✚',weapon:'cajado',kind:'magic',dmg:.78,def:0,speed:1,color:'#a9f7ce',
   skills:{petals:['Círculo de Cura',28,9],bubble:['Fio Luminoso',16,5],heal:['Laço Vital',24,7]}}
 };
 let id=null,ally=null,ward=0,haste=0,cloak=0,passive=0,lastUI='';
 const supportive=(k,n)=>['heal'].includes(n)||k==='weaver'&&n==='petals'||k==='guard'&&n==='petals'||k==='mage'&&n==='petals';
 const get=()=>definitions[id]||null;
 const units=()=>[player,...followingFriends().filter(f=>!f.resting&&f!==delivery?.bird)];
 const max=f=>f===player?player.maxHp:66+9*f.level;
 function life(f){return f===player?player.hp:Math.min(max(f),Number.isFinite(f.battleHp)?f.battleHp:max(f));}
 function lock(f){if(id!=='weaver'||!units().includes(f)||life(f)<=0)return false;ally=f;refresh();return true;}
 function nearby(f,r){return Math.hypot(player.x-f.x,player.y-f.y)<=r&&!coverBetween(player.x,player.y,f.x,f.y,true);}
 function heal(f,amount,dir,fx=true){
   const n=Math.min(max(f)-life(f),Math.max(0,amount));if(n<=0)return 0;
   if(f===player)player.hp+=n;else f.battleHp=life(f)+n;
   if(fx){ValeFX.begin('heal',f.x,f.y,dir);floater(f.x,f.y-66,'+'+Math.ceil(n),'#b5f8cd',17);}
   return n;
 }
 function hurtComp(f,amount){
   if(f===player||inSafeZone(f.x,f.y)||life(f)<=0)return;
   f.battleHp=Math.max(0,life(f)-Math.max(1,Math.round(amount*(ward>0?.51:1))));
   floater(f.x,f.y-47,'-'+amount,'#ffab9f',14);
   // No permanent pet loss: a fallen companion recovers back at the farm.
   if(f.battleHp===0){if(ally===f)ally=null;setAssignment(f,'descansando',true);toast(f.name+' recuou para a casinha para descansar.',1900);}
 }
 function petImpact(x,y,r,dmg){
   for(const f of units().slice(1))if(life(f)>0&&Math.hypot(x-f.x,y-f.y)<=r&&!coverBetween(x,y,f.x,f.y,true))hurtComp(f,dmg);
 }
 function rank(mult){return Math.max(4,Math.round((player.dmg+weaponDmgBonus())*mult));}
 function ready(n){return get()?.skills[n]||null;}
 function pick(k,fromSave=false){
   if(!definitions[k])k=null;
   if(!fromSave&&state==='play'&&(scene!=='world'||!inSafeZone(player.x,player.y)||player.cast))return false;
   if(id!==k||fromSave){id=k;ally=null;ward=haste=cloak=passive=0;if(!fromSave){for(const n in skillCd)skillCd[n]=0;}}
   refresh();
   return true;
 }
 function basicDmg(){return get()?.dmg||1;}
 function weapon(){
   const p=get();if(!p)return equip.weapon;
   const w=equip.weapon;
   return p.kind==='arrow'&&w.startsWith('arco')||p.kind==='magic'&&w.startsWith('cajado')||p.kind==='blade'&&w.startsWith('espada')?w:p.weapon;
 }
 function enemyNear(r){return slimes.concat(boss.awake&&!boss.dead?[boss]:[]).filter(e=>!e.dead&&nearby(e,r));}
 function swipe(dir,mult,r,limit=7){
   const enemies=enemyNear(r).filter(e=>ValeAction.hit(e.x-player.x,e.y-player.y,e.r,dir,r)).sort((a,b)=>Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(b.x-player.x,b.y-player.y));
   const blocked=(...p)=>coverBetween(...p,true);
   ValeFX.begin('blade',player.x,player.y,dir,{rays:ValeAction.radial(blocked,player.x,player.y,r)});
   for(const e of enemies.slice(0,limit))hit(e,rank(mult),dir);
 }
 function hit(e,n,dir){
   e.hp-=n;e.flash=.16;disturbMonster(e);
   ValeFX.begin('impact',e.x,e.y,dir,{tint:id==='mage'?'magic':'blade',z:e===boss?75:29});
   floater(e.x,e.y-(e===boss?150:60),String(n),get().color,18);
   if(e.hp<=0){if(e===boss)killBoss();else killSlime(e);}
 }
 function release(n,dir){
   if(!get())return false;
   const blocked=(...p)=>coverBetween(...p,true);
   const protect=()=>ValeFX.begin('heal',player.x,player.y,dir);
   if(id==='guard'){
     if(n==='petals'){ward=3;const pack=enemyNear(158);
        for(const e of pack){if(e!==boss){disturbMonster(e);e.provokedUntil=tGlobal+3;}if(!inSafeZone(player.x,player.y))hit(e,rank(.62),dir);}
        ValeFX.begin('petals',player.x,player.y,dir,{rays:ValeAction.radial(blocked,player.x,player.y,158)});gameSound('heavy');
     }else if(n==='bubble'){swipe(dir,1.22,112);gameSound('heavy');}
     else{ward=5;protect();gameSound('heal');}
   }else if(id==='rogue'){
     if(n==='petals'){const isolated=enemyNear(150).length===1;swipe(dir,isolated?2:1.2,114,1);gameSound('blade');}
     else if(n==='bubble'){
       const x=player.x,y=player.y;let j=1;
       for(;j<=12;j++){const a=player.x,b=player.y;player.x+=dir.x*8;player.y+=dir.y*8;collide(player,a,b);if(Math.hypot(player.x-a,player.y-b)<3)break;}
       ValeFX.begin('dash',x,y,dir);swipe(dir,1.18,98,1);gameSound('dash');
     }else{cloak=1.35;haste=3;protect();gameSound('heal');}
   }else if(id==='ranger'){
     if(n==='petals'){shoot('arrow',dir,680,.81,rank(1.58));gameSound('arrow');}
     else if(n==='bubble'){shoot('arrow',dir,590,.64,rank(1.04));gameSound('arrow');}
     else{haste=5;protect();gameSound('dash');}
   }else if(id==='mage'){
     if(n==='petals'){
       ValeFX.begin('petals',player.x,player.y,dir,{rays:ValeAction.radial(blocked,player.x,player.y,172)});
       for(const e of enemyNear(172))hit(e,rank(1.78),dir);
       gameSound('magic');
     }else if(n==='bubble'){shoot('magic',dir,472,.99,rank(1.68));gameSound('magic');}
     else{ward=3.5;protect();gameSound('heal');}
   }else{
     if(n==='bubble'){shoot('magic',dir,470,.94,rank(.83));gameSound('magic');}
     else{
       if(n==='petals'){
         protect();for(const f of units())if(life(f)>0&&nearby(f,175))heal(f,Math.ceil(max(f)*.24),dir);
       }else{
         const target=ally||player;
         if(!units().includes(target)||life(target)<=0||!nearby(target,355))toast('Aliado fora de alcance. A trava foi mantida.',1750);
         else if(!heal(target,Math.ceil(max(target)*.50),dir))protect();
       }
       gameSound('heal');
     }
   }
   if(!inSafeZone(player.x,player.y)&&!(id==='weaver'&&n!=='bubble'))combatCue();
   return true;
 }
 function validate(n){
    if(id!=='weaver'||n!=='heal')return true;
    const f=ally||player;
    if(units().includes(f)&&life(f)>0&&nearby(f,355))return true;
    toast('Aliado fora de alcance. A trava foi mantida.',1550);return false;
 }
 function update(dt){
   ward=Math.max(0,ward-dt);haste=Math.max(0,haste-dt);cloak=Math.max(0,cloak-dt);
   if(id==='weaver'){
     passive+=dt;
     if(passive>=1.25){passive=0;
       const lack=1-Math.max(0,player.hp)/player.maxHp;
       if(lack>0&&player.hp>0)heal(player,1+Math.round(6*lack* lack),null,false);
     }
   }
   if(inSafeZone(player.x,player.y))for(const f of friends){
     if(f.battleHp!=null&&f.battleHp<max(f))f.battleHp=Math.min(max(f),f.battleHp+dt*(f.assignment==='descansando'?20:9));
   }
   if(ally&&!units().includes(ally))ally=null;
   refresh();
 }
 function paint(g,ox,oy){
   if(id!=='weaver')return;
   const f=ally||player;if(!nearby(f,385))return;
   g.save();g.strokeStyle='#abf3c3';g.lineWidth=2.5;
   g.beginPath();g.ellipse(f.x-ox,f.y-oy+2,20,7,0,0,Math.PI*2);g.stroke();g.restore();
 }
 function petBar(g,f,x,y){
   if(id!=='weaver'&&f.battleHp==null)return;
   g.fillStyle='#20323c';g.fillRect(x-19,y-13,38,5);g.fillStyle=f===ally?'#b8ffcb':'#79dba9';g.fillRect(x-18,y-12,36*life(f)/max(f),3);
 }
 function tap(p){
   if(id!=='weaver')return false;
   const f=units().slice(1).filter(f=>life(f)>0&&nearby(f,355)&&Math.abs(f.x-p.x)<27&&p.y>=f.y-44&&p.y<f.y+12).sort((a,b)=>Math.hypot(a.x-p.x,a.y-15-p.y)-Math.hypot(b.x-p.x,b.y-15-p.y))[0];
   if(!f)return false;
   lock(ally===f?player:f);return true;
 }
 let page,menu,lockBtn,choice,desc;
 function refresh(){
   if(!lockBtn)return;
   const p=get(),a=ally||player;
   const key=[id,state,scene,a.id,a.name,Math.ceil(life(a))].join('/');
   if(lastUI===key)return;lastUI=key;
   lockBtn.hidden=id!=='weaver'||state!=='play'||scene!=='world';
   if(!lockBtn.hidden){lockBtn.textContent='✚ '+(a===player?'Eu':a.name);lockBtn.title='Alvo de cura · toque para trocar';lockBtn.setAttribute('aria-label','Alvo de cura: '+ (a===player?'você':a.name)+'. Toque para trocar.');}
   choice.value=id||'';menu.value=id||'';
   desc.textContent=p?p.skills.petals[0]+' · '+p.skills.bubble[0]+' · '+p.skills.heal[0]:'Ataques definidos pelo equipamento.';
   for(const [n,dom,old,num] of [['petals','skillPetals','Rajada de Pétalas',1],['bubble','skillBubble','Bolha d’Água',2],['heal','skillHeal','Luz do Lar',3]]){
     const b=$(dom),label=p?.skills[n][0]||old;
     b.title=num+' · '+label;b.setAttribute('aria-label',label);
     const visual=b.querySelector('span');if(visual)visual.textContent=label;
   }
 }
 function makeSelect(node,initial){
   for(const k of ['',...Object.keys(definitions)]){
     const o=document.createElement('option');o.value=k;o.textContent=k?definitions[k].icon+' '+definitions[k].name:'Aventureiro · clássico';node.append(o);
   }
   node.value=id||'';
   node.addEventListener('change',()=>{
      if(pick(node.value)){if(!initial){toast(get()?get().name+' equipado.':'Classe clássica equipada.',1850);window.ValeDesk?.checkpoint?.();}}
      else{node.value=id||'';toast('Troque de classe em área segura, fora de combate.',2000);}
      lastUI='';refresh();
   });
 }
 function mount(){
   menu=$('classMenu');choice=$('classChoice');desc=$('classDesc');lockBtn=$('allyChoice');
   makeSelect(choice,true);makeSelect(menu,false);
   lockBtn.onclick=()=>{const all=units().filter(f=>life(f)>0&&nearby(f,355));const i=all.indexOf(ally||player);lock(all[(i+1)%all.length]||player);};
   refresh();
 }
 window.ValeClasses={definitions,get,pick,ready,weapon,basicDmg,get id(){return id;},supportive,release,validate,update,paint,petBar,petImpact,tap,lock,life,
  mount,get def(){return get()?.def||0;},get speed(){return (get()?.speed||1)*(haste>0?1.28:1);},get guard(){return ward>0;},get dodging(){return cloak>0;}};
 mount();
})();
