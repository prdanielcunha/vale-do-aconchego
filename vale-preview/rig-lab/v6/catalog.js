/* V6: technical motion catalog; never applies the rejected V4 skin to canonical art. */
(function(root){
'use strict';
const A=typeof module==='object'&&module.exports?require('../v4/motion.js'):root.VitralAnatomy;
const classes={guard:'Guardião',rogue:'Assassino',ranger:'Patrulheiro',mage:'Mago',weaver:'Tecelão'};
const skills=[
 ['guard','basic','Corte de espada','sword.short','slash',1,'impact'],
 ['guard','petals','Provocação','shield','block',1.4,'taunt'],
 ['guard','bubble','Impacto de Escudo','shield','heavy',.95,'impact'],
 ['guard','heal','Bastião','shield','block',1.8,'ward'],
 ['rogue','basic','Golpe de adaga','dagger.dual','stab',.85,'impact'],
 ['rogue','petals','Lâmina da Sombra','dagger.dual','dual',1.25,'impact'],
 ['rogue','bubble','Investida','dagger.dual','stab',.65,'dash-hit'],
 ['rogue','heal','Véu Noturno','unarmed','dodge',1.3,'cloak'],
 ['ranger','basic','Flecha','bow','shoot',1,'release'],
 ['ranger','petals','Tiro Preciso','bow','shoot',1.6,'release'],
 ['ranger','bubble','Disparo Repulsor','bow','shoot',.85,'release'],
 ['ranger','heal','Passo do Bosque','unarmed','dodge',.8,'haste'],
 ['mage','basic','Projétil mágico','staff','cast',1,'release'],
 ['mage','petals','Pulso Prismático','staff','cast',1.35,'pulse'],
 ['mage','bubble','Orbe de Cristal','orb','cast',1.1,'release'],
 ['mage','heal','Barreira Arcana','staffBook','cast',1.5,'ward'],
 ['weaver','basic','Fio de energia','staff','cast',.95,'release'],
 ['weaver','petals','Círculo de Cura','staff','cast',1.65,'heal-area'],
 ['weaver','bubble','Fio Luminoso','wand','cast',.85,'release'],
 ['weaver','heal','Laço Vital','staffBook','cast',1.25,'heal-target']
];
const timing={taunt:.34,ward:.58,cloak:.28,haste:.52,'dash-hit':.56,pulse:.62,'heal-area':.68,'heal-target':.56,release:.56,impact:.48};
const actions=skills.map(([cls,key,label,item,clip,speed,event])=>({id:cls+'.'+key,group:classes[cls],cls,key,label,item,clip,duration:Math.round(A.CLIPS[clip].durationTicks*speed),event,eventAt:timing[event]}));
for(const c of Object.values(A.CLIPS)){
 const items=Object.values(A.ITEMS).filter(i=>i.allowedActions.includes(c.id));
 for(const i of items){
  // All legal combinations, not only one example per clip.
  actions.push({id:'motion.'+i.id+'.'+c.id,group:c.group,label:c.label+' · '+i.label,item:i.id,clip:c.id,duration:c.durationTicks,event:c.events[0]?.id||null,eventAt:c.events[0]?c.events[0].tick/c.durationTicks:null,loop:c.loop});
 }
}
for(const i of Object.values(A.ITEMS).filter(x=>x.hands))for(const op of ['draw','sheath']){
 actions.push({id:'equip.'+i.id+'.'+op,group:'Equipar / guardar',label:(op==='draw'?'Sacar':'Guardar')+' · '+i.label,item:i.id,clip:'idle',duration:36,event:op,eventAt:.65,transition:op});
}
const byId=Object.fromEntries(actions.map(a=>[a.id,a]));
const variants=['kael','luna']; const directions=A.DIRS;
function key(character,direction,id){if(!variants.includes(character)||!directions.includes(direction)||!byId[id])throw Error('Seleção inválida');return [character,direction,id].join('|')}
function sample(character,direction,id,tick,terrain='flat'){
 key(character,direction,id);const a=byId[id];if(!A.TERRAIN[terrain])throw Error('Terreno inválido');
 const t=Math.max(0,Math.min(a.duration,Math.round(tick))),u=t/a.duration;
 const r=A.rig(character==='kael'?'hero':'luna',direction);
 const base=A.CLIPS[a.clip], phase=Math.round(u*base.durationTicks);
 // These are timing studies. A skill that shares a motion family still retains its own event and duration.
 const p=A.sample(r,a.item,a.clip,phase,terrain);
 const equip=a.transition?(a.transition==='draw'?u>=a.eventAt:u<a.eventAt):A.ITEMS[a.item].hands>0;
 let stow=null;
 if(a.transition){
  // Move the wrist to a reachable storage socket at the transfer event. No skin is warped.
  const j=p.joints, shoulder=j.upperArmR, elbow=j.forearmR, hand=j.handR;
  const l=A.dist(shoulder,elbow),k=A.dist(elbow,hand);
  const sign=direction==='left'?-1:1;
  const target=[j.chest[0]-sign*10,j.chest[1]+14];
  const reach=A.ik(shoulder,target,elbow,l,k);
  stow=reach.end;
  const phase=u<=a.eventAt?u/a.eventAt:(1-u)/(1-a.eventAt);
  const ease=phase*phase*(3-2*phase);
  const desired=[hand[0]+(stow[0]-hand[0])*ease,hand[1]+(stow[1]-hand[1])*ease];
  const solve=A.ik(shoulder,desired,elbow,l,k),delta=[solve.end[0]-hand[0],solve.end[1]-hand[1]];
  j.forearmR=solve.joint;j.handR=solve.end;p.main=solve.end;
  for(const id of Object.keys(j))if(/^(thumb|index|middle|ring|pinky)/.test(id)&&id.endsWith('R'))j[id]=[j[id][0]+delta[0],j[id][1]+delta[1]];
 }
 return {...p,rig:r,tick:t,t:u,equipped:equip,transition:a.transition||null,stow,event:a.event&&t===eventTick(a)?a.event:null};
}
function eventTick(a){return a.event?Math.round(a.duration*a.eventAt):null}
function eventsBetween(a,from,to){const tick=eventTick(a);return tick!==null&&tick>from&&tick<=to?[{tick,id:a.event}]:[]}
const checklist=['identity','hands','feet','grip','occlusion','silhouette','continuity','equipment'];
function inspectFrames(frames){const errors=[];if(!Array.isArray(frames)||frames.length<2)return ['Importe ao menos dois quadros distintos.'];const size=frames[0]?.width;let prior=-1;
 for(const f of frames){if(!Number.isInteger(f.tick)||f.tick<=prior)errors.push('Ticks não crescentes');prior=f.tick;if(!Number.isInteger(f.width)||f.width<512||f.width%512||f.height!==f.width/512*540||f.width!==size)errors.push('Resolução ou proporção incompatível');if(typeof f.src!=='string'||!/^data:image\/(png|webp);base64,/.test(f.src))errors.push('Formato inválido');}
 if(new Set(frames.map(f=>f.src)).size!==frames.length)errors.push('Quadros duplicados');
 return [...new Set(errors)];
}
function inspectSequence(action,frames){const errors=inspectFrames(frames);if(!Array.isArray(frames)||!frames.length)return errors;if(frames[0].tick!==0||frames.at(-1).tick!==action.duration)errors.push('A sequência deve cobrir início e fim');if(action.event&&!frames.some(f=>f.tick===eventTick(action)))errors.push('Falta quadro no evento');return errors}
function approved(action,frames,checks){return inspectSequence(action,frames).length===0&&checklist.every(k=>checks?.[k]===true)}
const api={classes,actions,byId,variants,directions,key,sample,eventTick,eventsBetween,checklist,inspectFrames,inspectSequence,approved};
if(typeof module==='object'&&module.exports)module.exports=api;root.VitralMotionLab=api;
})(typeof window==='object'?window:globalThis);
