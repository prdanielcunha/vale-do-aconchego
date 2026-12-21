const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const M=require('../v6/catalog.js'),P=require('./player.js'),R=require('./runtime.js');
const review=Object.fromEntries(M.checklist.map(k=>[k,true]));
const f=(tick,x)=>({tick,file:'assets/test.png',x,y:0,w:640,h:640,anchorX:320,anchorY:600,bodyHeight:560});
function seq(character,direction,action){const a=M.byId[action],ticks=[...new Set([0, M.eventTick(a)??Math.floor(a.duration/2),a.duration])];return {character,direction,action,approved:true,review,frames:ticks.map((t,i)=>f(t,i*640))}}
class ImageStub{set src(s){this.naturalWidth=1920;this.naturalHeight=640;queueMicrotask(()=>this.onload())}}
const box={window:{}};vm.runInNewContext(fs.readFileSync(__dirname+'/manifest.js','utf8'),box);const pilot=JSON.parse(JSON.stringify(box.window.VitralCandidate));
test('original pilot is preserved: two candidates and zero production actions',()=>{
 const all=R.inventory(pilot);assert.equal(all.length,3648);assert.equal(all.filter(x=>x.status==='candidate').length,2);assert.equal(R.expand(pilot).sequences.length,0);
});
test('exact compatibility and event retiming for all 20 class skills, both characters and all four directions',()=>{
 for(const a of M.actions.filter(x=>x.cls))for(const c of M.variants)for(const d of M.directions){
  const src='motion.'+a.item+'.'+a.clip,s=seq(c,d,src);
  const m={version:1,sequences:[s],reuse:[{character:c,direction:d,source:src,action:a.id,approved:true,review,...(M.eventTick(M.byId[src])===null?{sourceEventTick:s.frames[1].tick}:{})}]};
  const out=R.expand(m).sequences[1];assert(out, a.id);assert.equal(out.frames.at(-1).tick,a.duration);assert(out.frames.some(x=>x.tick===M.eventTick(a)));assert.equal(out.frames.length,s.frames.length);
  assert.deepEqual(out.frames.map(R.exactFrame),s.frames.map(R.exactFrame)); assert.equal(P.validate({version:1,sequences:[out]}).size,1);
 }
});
test('aliases cannot substitute other grip, item, character, direction or motion',()=>{
 const s=seq('kael','front','motion.bow.shoot'),m={version:1,sequences:[s]};
 for(const l of [{character:'luna',direction:'front',action:'ranger.basic'},{character:'kael',direction:'back',action:'ranger.basic'},{character:'kael',direction:'front',action:'guard.basic'}])
 assert.throws(()=>R.expand({...m,reuse:[{...l,source:s.action}]}),/incompatível/);
 const l={character:'kael',direction:'front',source:s.action,action:'ranger.basic',approved:true,review};
 assert.equal(R.expand({...m,sequences:[{...s,approved:false}],reuse:[l]}).sequences.length,0);
 assert.equal(R.expand({...m,reuse:[{...l,approved:false}]}).sequences.length,1);
});
test('technical player exercises every catalog combination without treating synthetic frames as actual art',async()=>{
 for(const c of M.variants)for(const d of M.directions){
  const sequences=M.actions.map(a=>seq(c,d,a.id));const p=new R.Runtime({version:1,sequences},{imageFactory:()=>new ImageStub()});await p.preload();
  for(const a of M.actions){assert(p.play(c,d,a.id));const ev=p.advance(a.duration/60+0.01);assert.equal(ev.length,a.event?1:0,a.id);assert.equal(ev[0]?.id,a.event||undefined);assert(p.done);assert.equal(p.advance(1).length,0);}
 }
});
test('layered outfit must match identity, direction, pose, anchor, resolution and full timeline',async()=>{
 const s=seq('luna','back','mage.basic');
 const outfit={id:'robe',character:s.character,direction:s.direction,action:s.action,approved:true,review,frames:s.frames.map(b=>({tick:b.tick,base:R.exactFrame(b),layers:[{role:'body',slot:'skin',file:'assets/body.png',x:b.x,y:b.y,w:b.w,h:b.h},{role:'clothes',slot:'robe',file:'assets/robe.png',x:b.x,y:b.y,w:b.w,h:b.h}]}))};
 assert.throws(()=>R.validateOutfit({...outfit,direction:'front'},s),/incompatível/);
 assert.throws(()=>R.validateOutfit({...outfit,frames:outfit.frames.slice(1)},s),/incompatível/);
 assert.throws(()=>R.validateOutfit({...outfit,frames:outfit.frames.map(f=>({...f,base:'wrong'}))},s),/sincronia/);
 assert.throws(()=>R.validateOutfit({...outfit,approved:false},s),/aprovado/);
 const p=new R.Runtime({version:1,sequences:[s],outfits:[outfit]},{imageFactory:()=>new ImageStub()});
 assert.equal(p.play(s.character,s.direction,s.action,{outfit:'robe'}),false);await p.preload();
 assert.equal(p.play(s.character,s.direction,s.action,{outfit:'missing'}),false);
 assert(p.play(s.character,s.direction,s.action,{outfit:'robe'}));
 const calls=[];assert(p.draw({drawImage:(...a)=>calls.push(a)},100,200,280));assert.equal(calls.length,2);assert.deepEqual(calls[0].slice(1),calls[1].slice(1));
});
test('equip transfers only at contact; missing art cannot change state or interrupt the actor',async()=>{
 const c='kael',d='right',draw='equip.sword.short.draw',sheath='equip.sword.short.sheath',hit='guard.basic';
 const p=new R.Runtime({version:1,sequences:[draw,sheath,hit].map(a=>seq(c,d,a))},{imageFactory:()=>new ImageStub()});await p.preload();
 const actor=new R.Actor(p,{character:c,direction:d});assert(!actor.request(hit));assert(actor.request(draw));assert(!actor.request(hit));
 actor.advance((M.eventTick(M.byId[draw])-1)/60);assert.equal(actor.equipped,'unarmed');actor.advance(2/60);assert.equal(actor.equipped,'sword.short');
 actor.advance(1);assert(actor.request(hit));assert(!actor.request(sheath));actor.advance(1);assert(actor.request(sheath));actor.advance(1);assert.equal(actor.equipped,'unarmed');
 assert(!actor.request('motion.pickaxe.mine'));assert.equal(actor.equipped,'unarmed');
});
