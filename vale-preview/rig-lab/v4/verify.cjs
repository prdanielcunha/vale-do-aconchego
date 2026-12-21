/* Run from repo: node vale-preview/rig-lab/v4/verify.cjs */
global.window=global;require('./motion.js');require('../v3/skin.js');require('../v3/props.js');require('./rig.js');
const A=VitralAnatomy,V=ValeV4,assert=require('node:assert/strict');
let samples=0,issues=0,stretch=0,grip=0,ground=0;const used=new Set(),by={};
for(const character of ['hero','luna'])for(const dir of A.DIRS)for(const item of Object.values(A.ITEMS))for(const clip of item.allowedActions)for(const terrain of Object.keys(A.TERRAIN))for(const t of [0,.125,.25,.375,.48,.625,.75,.875,1]){
used.add(clip);const s=V.sample(character,dir,item.id,clip,Math.round(A.CLIPS[clip].durationTicks*t),terrain,V.makeWardrobe('linen')),m=V.checks(s);
samples++;stretch=Math.max(stretch,m.stretch);grip=Math.max(grip,m.grip);ground=Math.max(ground,m.ground,m.contact);
if(!m.finite||m.stretch>.001||m.grip>2||m.contact>2||m.ground>2){issues++;by[clip]=(by[clip]||0)+1}}
assert.equal(used.size,Object.keys(A.CLIPS).length);
const gradient={addColorStop(){}},ctx=new Proxy({createLinearGradient(){return gradient}},{get(o,k){return k in o?o[k]:()=>{}},set(o,k,v){o[k]=v;return true}});
let renderCalls=0;for(const ch of ['hero','luna'])for(const dir of A.DIRS)for(const item of Object.values(A.ITEMS))for(const cls of V.classes){let clip=item.allowedActions.at(-1),s=V.sample(ch,dir,item.id,clip,Math.round(A.CLIPS[clip].durationTicks*.48),'flat',V.makeWardrobe(cls));V.paint(ctx,s,{});for(const layer of V.layerOrder(s.r))V.paint(ctx,s,{},layer);renderCalls++}
for(const c of Object.values(A.CLIPS)){const ev=A.eventsBetween(c,-1,c.durationTicks),mid=Math.floor(c.durationTicks/2);assert.deepEqual([...A.eventsBetween(c,-1,mid),...A.eventsBetween(c,mid,c.durationTicks)],ev)}
console.log(JSON.stringify({samples,issues,stretch,grip,ground,items:Object.keys(A.ITEMS).length,clips:used.size,renderCalls,by},null,2));assert.equal(issues,0);
