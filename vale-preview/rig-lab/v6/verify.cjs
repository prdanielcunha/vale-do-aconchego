const assert=require('node:assert/strict'),M=require('./catalog.js'),A=require('../v4/motion.js');
let samples=0,events=0,contactIssues=0;
assert.equal(new Set(M.actions.map(a=>a.id)).size,M.actions.length);
for(const cls of Object.keys(M.classes))assert.equal(M.actions.filter(a=>a.cls===cls).length,4);
for(const c of Object.keys(A.CLIPS))assert(M.actions.some(a=>a.clip===c));
for(const i of Object.values(A.ITEMS))for(const c of i.allowedActions)assert(M.byId['motion.'+i.id+'.'+c]);
for(const i of Object.values(A.ITEMS).filter(i=>i.hands))for(const op of ['draw','sheath'])assert(M.byId['equip.'+i.id+'.'+op]);
for(const hero of M.variants)for(const dir of M.directions)for(const a of M.actions){
 assert.equal(M.key(hero,dir,a.id),[hero,dir,a.id].join('|'));
 for(const terrain of Object.keys(A.TERRAIN))for(const tick of [...new Set([0,Math.floor(a.duration/2),M.eventTick(a)??0,a.duration])]){
  const p=M.sample(hero,dir,a.id,tick,terrain);assert(Object.values(p.joints).every(q=>q.every(Number.isFinite)));assert.equal(p.tick,tick);
  if(p.gripError>2||p.penetration>2||p.contacts.some(f=>f.locked&&f.error>2))contactIssues++;
  samples++;
 }
 const t=M.eventTick(a);const all=M.eventsBetween(a,-1,a.duration);assert.equal(all.length,a.event?1:0);if(a.event){assert.deepEqual(M.eventsBetween(a,-1,t).concat(M.eventsBetween(a,t,a.duration)),all);events++}
 if(a.transition){const first=M.sample(hero,dir,a.id,0),last=M.sample(hero,dir,a.id,a.duration);assert.notEqual(first.equipped,last.equipped);assert.equal(last.equipped,a.transition==='draw')}
}
assert.equal(contactIssues,0);
const a=M.byId['guard.basic'],make=(tick,index)=>({tick,width:512,height:540,src:'data:image/png;base64,'+index});
const frames=[make(0,1),make(M.eventTick(a),2),make(a.duration,3)],checks=Object.fromEntries(M.checklist.map(k=>[k,true]));
assert(M.approved(a,frames,checks));assert(!M.approved(a,frames,{}));assert(!M.approved(a,[frames[0],frames[2]],checks));assert(!M.approved(a,[frames[0],{...frames[1],src:frames[0].src},frames[2]],checks));assert.throws(()=>M.key('bad','front',a.id));
console.log(JSON.stringify({actions:M.actions.length,skills:20,combinations:M.actions.length*8,samples,events,contactIssues,illustratedSequencesApproved:0}));
