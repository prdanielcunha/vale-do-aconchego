/* Touch: tap to assist, drag to aim, return to center to cancel. */
(() => {
 const A=ValeAim,wrap=$('wrap'),lock=document.createElement('button');
 lock.id='combatLock';lock.type='button';lock.hidden=true;lock.textContent='◎';
 lock.setAttribute('aria-label','Trocar alvo; pressione para liberar');
 const clear=document.createElement('button');clear.id='combatClear';clear.type='button';clear.hidden=true;clear.textContent='×';clear.setAttribute('aria-label','Liberar alvo');wrap.append(lock,clear);
 let explicit=false,selected=null,aiming=null,tap=null,frameView=null,lockTimer=null,didHold=false,nextMessage=0,walk=null;
 const enabled=()=>state==='play'&&scene==='world'&&!dialogOpen&&!panelOpen&&!menuOpen&&!decorMode&&!window.ValeDesk?.isOpen()&&!window.ValeField?.active;
 const enemies=()=>slimes.concat(!boss.dead&&boss.awake?[boss]:[]).filter(A.alive);
 const blocked=e=>!!coverBetween(player.x,player.y,e.x,e.y,true);
 const shown=(e,m=56)=>frameView&&e.x>=frameView.x-m&&e.x<=frameView.x+frameView.w+m&&e.y>=frameView.y-m&&e.y<=frameView.y+frameView.h+m;
 const inRange=e=>A.near(player,e)<710;
 function usable(kind=weaponAction()){return A.retain(kind,player,enemies(),selected,e=>shown(e,14))?selected:null;}
 function mark(e,manual=false){walk=null;selected=e||null;explicit=!!(selected&&manual);lock.setAttribute('aria-pressed',selected?'true':'false');lock.title=selected?'Alvo selecionado · toque para trocar':'Selecionar alvo próximo';clear.hidden=!selected||!enabled();}
 clear.onclick=()=>mark(null);
 function cycle(){
   if(!enabled())return;
   const kind=weaponAction(),list=enemies();
   const ordered=list.filter(e=>A.retain(kind,player,list,e,m=>shown(m,14))&&!blocked(e)).sort((a,b)=>Number(A.status(kind,player,a,blocked)!=='clear')-Number(A.status(kind,player,b,blocked)!=='clear')||A.near(player,a)-A.near(player,b));
   const i=ordered.indexOf(usable(kind));mark(ordered.length&&!(ordered.length===1&&i===0)?ordered[(i+1)%ordered.length]:null,true);
 }
 function say(t){
   if(tGlobal>=nextMessage){toast(t,1250);nextMessage=tGlobal+.72;}
 }
 function available(){
   return enemies().filter(e=>shown(e,32)&&inRange(e)).sort((a,b)=>A.near(player,a)-A.near(player,b));
 }
 function choose(kind,manual){
   if(!enabled())return null;
   walk=null;
   const aim=currentAim();
   if(!A.directional(kind))return aim;
   if(manual)return A.dir(manual.x,manual.y,aim);
   const old=usable(kind),list=available();
   const e=A.selectAttack(kind,player,list.filter(m=>m===old||A.hostile(m)),aim,{selected:old,manual:explicit,visible:m=>shown(m,14),blocked});
   // Skills never enter the selection or approach state. The projectile can miss or meet cover.
   return e&&A.status(kind,player,e,blocked)==='clear'?A.dir(e.x-player.x,e.y-player.y,aim):aim;
 }
 function basic(kind,manual){
   if(!enabled())return null;
   if(manual){walk=null;return A.dir(manual.x,manual.y,currentAim());}
   const old=usable(kind),had=!!selected;
   const e=A.selectAttack(kind,player,enemies(),currentAim(),{selected:old,manual:explicit,visible:m=>shown(m,14),blocked});
   if(!e){if(selected)mark(null);say('Nenhum inimigo por perto.');return null;}
   if(e!==old){mark(e);if(!had&&!A.hostile(e)){say('Alvo selecionado. Toque de novo para atacar.');return null;}}
   const state=A.status(kind,player,e,blocked);
   if(state==='cover'){walk=null;say('Alvo atrás de um obstáculo.');return null;}
   if(state==='range'){
     if(kind==='blade'||kind==='heavy'){
       if(!walk||walk.e!==e)walk={e,until:tGlobal+2.65,stalled:0};
     }else{walk=null;say('Alvo fora do alcance.');}
     return null;
   }
   walk=null;return A.dir(e.x-player.x,e.y-player.y,currentAim());
 }
 function drive(move,dt){
   if(!walk)return null;
   if(!enabled()||move.n>.13||player.dashT>0){walk=null;return null;}
   const {e,until}=walk,kind=weaponAction();
   if(!A.alive(e)||e!==usable()||!shown(e,55)||!['blade','heavy'].includes(kind)){walk=null;return null;}
   if(tGlobal>until||blocked(e)){walk=null;say('Chegue mais perto por um caminho livre.');return null;}
   if(A.status(kind,player,e,blocked)==='clear'){
     if(!player.cast&&player.atkCd<=0){walk=null;attack(null,null);}
     return null;
   }
   if(player.cast)return null;
   const dx=e.x-player.x,dy=e.y-player.y,v=A.dir(dx,dy);
   return {x:v.x*.87,y:v.y*.87,n:.87};
 }
 function checkStep(distance,dt){
   if(!walk)return;
   walk.stalled=distance<.25?walk.stalled+dt:0;
   if(walk.stalled>.25){walk=null;say('Chegue mais perto por um caminho livre.');}
 }
 function cancelWalk(){walk=null;}
 function world(e){
   const r=cv.getBoundingClientRect(),f=frameView;
   if(!f||!r.width||!r.height)return null;
   return {x:f.x+(e.clientX-r.left)*f.w/r.width,y:f.y+(e.clientY-r.top)*f.h/r.height};
 }
 cv.addEventListener('pointerdown',e=>{
   if(tap&&tap.id!==e.pointerId){tap=null;return;}
   if(!enabled()||(e.pointerType!=="touch"&&!e.isPrimary)||e.button!==0)return;
   tap={id:e.pointerId,x:e.clientX,y:e.clientY};
 });
 cv.addEventListener('pointermove',e=>{if(tap?.id===e.pointerId&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>12)tap=null;});
 cv.addEventListener('pointercancel',()=>{tap=null;});
 cv.addEventListener('pointerup',e=>{
   if(!tap||tap.id!==e.pointerId)return;
   const p=world(e),t=tap;tap=null;
   if(!enabled()||!p||Math.hypot(e.clientX-t.x,e.clientY-t.y)>12)return;
   let best=null,score=Infinity;
   for(const mob of enemies()){
     if(!inRange(mob)||!shown(mob))continue;
     const dy=p.y-mob.y,dx=p.x-mob.x,r=mob===boss?52:Math.max(24,mob.r||0);
     if(Math.abs(dx)>r+10||dy>r*.48||dy<-(mob===boss?172:61))continue;
     const s=Math.hypot(dx,(dy+(mob===boss?69:21))*.69);
     if(s<score){best=mob;score=s;}
   }
   if(window.ValeClasses?.tap(p))return;
   if(best&&A.retain(weaponAction(),player,enemies(),best,m=>shown(m,14)))mark(best===selected?null:best,true);
   else if(selected)mark(null);
 });
 lock.addEventListener('pointerdown',e=>{
   if(e.button!==0)return;didHold=false;
   lockTimer=setTimeout(()=>{didHold=true;mark(null);},480);
 });
 function endLock(){if(lockTimer)clearTimeout(lockTimer);lockTimer=null;}
 for(const event of ['pointerup','pointercancel','pointerleave'])lock.addEventListener(event,endLock);
 lock.onclick=()=>{if(!didHold)cycle();didHold=false;};
 addEventListener('keydown',e=>{if(e.repeat||e.defaultPrevented||isTextField(e.target)||!enabled())return;if(e.key.toLowerCase()==='t')cycle();if(e.key==='Escape')mark(null);});
 function bind(id,kind,action){
   const b=$(id);
   const finish=(e,cancel)=>{
     if(aiming?.id!==e.pointerId||aiming.b!==b)return;
     const x=aiming;aiming=null;b.classList.remove('aiming');wrap.classList.remove('combat-aiming');
     if(cancel||!enabled())return;
     const r=A.press(x,{x:e.clientX,y:e.clientY},x.dragged);
     if(!r.cancel){audio();action(r.dir);}
   };
   b.addEventListener('pointerdown',e=>{
     if(!enabled()||e.button!==0||aiming)return;
     e.preventDefault();audio();b.setPointerCapture?.(e.pointerId);
     aiming={id:e.pointerId,b,kind,x:e.clientX,y:e.clientY,dragged:false,vector:null};
     b.classList.add('aiming');wrap.classList.add('combat-aiming');
   });
   b.addEventListener('pointermove',e=>{
     if(aiming?.id!==e.pointerId||aiming.b!==b)return;
     const r=A.press(aiming,{x:e.clientX,y:e.clientY},aiming.dragged);aiming.dragged=r.dragged;aiming.vector=r.cancel?null:r.dir;
   });
   b.addEventListener('pointerup',e=>finish(e,false));
   for(const event of ['pointercancel','lostpointercapture'])b.addEventListener(event,e=>finish(e,true));
   b.addEventListener('click',e=>{if(e.detail===0){audio();action(null);}});
 }
 bind('btnAtk',()=>weaponAction(),manual=>attack(null,manual));
 bind('skillBubble',()=> 'bubble',manual=>useSkill('bubble',manual));
 bind('skillPetals',()=> 'petals',manual=>useSkill('petals',manual));
 bind('skillHeal',()=> 'heal',manual=>useSkill('heal',manual));
 function removeAim(){if(aiming){aiming.b.classList.remove('aiming');aiming=null;wrap.classList.remove('combat-aiming');}}
 addEventListener('blur',()=>{removeAim();cancelWalk();endLock();tap=null;});
 function tick(){
   if(state!=='play'||scene!=='world'){mark(null);removeAim();lock.hidden=true;clear.hidden=true;return;}
   if(selected&&!usable())mark(null);
   if(!enabled())removeAim();
   const next=!enabled()||(!selected&&!enemies().some(e=>shown(e)&&A.near(e,player)<335));
   if(lock.hidden!==next)lock.hidden=next;clear.hidden=next||!selected;
 }
 function draw(g,ox,oy,w,h){
   frameView={x:ox,y:oy,w,h};
   const e=usable();
   if(e&&shown(e)){
     const k=weaponAction(),s=A.status(k,player,e,blocked);g.save();
     g.strokeStyle=s==='clear'?'#fff09a':'#ffd28caa';g.lineWidth=3;
     if(s!=='clear')g.setLineDash([6,5]);
     g.beginPath();g.ellipse(e.x-ox,e.y-oy+4,e===boss?52:28,e===boss?19:11,0,0,7);g.stroke();g.restore();
   }
   if(!aiming?.vector||!enabled())return;
   const k=aiming.kind(),d=aiming.vector,R=A.ranges[k];
   if(!R)return;
   const x=player.x-ox,y=player.y-oy;g.save();g.strokeStyle='#bdfaff';g.fillStyle='#a5eaf42a';g.lineWidth=2.7;
   if(k==='petals'){
     const rays=ValeAction.radial((...p)=>coverBetween(...p,true),player.x,player.y,R);
     g.beginPath();rays.forEach((q,i)=>{const a=i*Math.PI*2/rays.length;const u=x+Math.cos(a)*R*q,v=y+Math.sin(a)*R*q;i?g.lineTo(u,v):g.moveTo(u,v);});g.closePath();g.fill();g.stroke();
   }else if(R<100){
     const a=Math.atan2(d.y,d.x);
     g.beginPath();g.moveTo(x,y);g.arc(x,y,R,a-.87,a+.87);g.closePath();g.fill();g.stroke();
   }else{
     const hit=coverBetween(player.x,player.y,player.x+d.x*R,player.y+d.y*R,true);
     const u=hit?hit.x-ox:x+d.x*R,v=hit?hit.y-oy:y+d.y*R;
     if(hit)g.strokeStyle='#ffcf90';g.setLineDash([7,5]);g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();g.setLineDash([]);
     g.beginPath();g.arc(u,v,7,0,7);g.stroke();
   }
   g.restore();
 }
 window.ValeCombat={choose,basic,drive,checkStep,cancelWalk,draw,tick,cycle,clear:()=>mark(null),target:()=>usable()};
})();
