const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{test}=require('node:test'),path=require('node:path');
const M=require('../v6/catalog.js'),R=require('./runtime.js');
const ctx={window:{}};for(const f of ['manifest.js','luna-candidate.js'])vm.runInNewContext(fs.readFileSync(path.join(__dirname,f),'utf8'),ctx);
const manifest=JSON.parse(JSON.stringify(ctx.window.VitralCandidate));
const sizes=new Map();
for(const s of manifest.sequences)for(const f of s.frames)if(!sizes.has(f.file)){const b=fs.readFileSync(path.join(__dirname,f.file));assert.equal(b.subarray(1,4).toString(),'PNG');sizes.set(f.file,[b.readUInt32BE(16),b.readUInt32BE(20)]);}
class HeaderImage{set src(s){[this.naturalWidth,this.naturalHeight]=sizes.get(s);queueMicrotask(()=>this.onload())}}
test('partial actual atlas geometry, candidate coverage and production guard',async()=>{
 assert.deepEqual(sizes.get('assets/luna-guard-candidate.png'),[1254,1254]);assert.equal(R.inventory(manifest).filter(x=>x.status==='candidate').length,10);
 assert.equal(R.expand(manifest).sequences.length,0);
 const p=new R.Runtime(manifest,{candidate:true,imageFactory:()=>new HeaderImage()});await p.preload();
 for(const c of ['kael','luna'])for(const action of ['motion.sword.short.stab','motion.sword.short.block','motion.shield.block','guard.petals','guard.heal']){
  assert(p.play(c,'right',action));const drawn=[];assert(p.draw({drawImage:(...x)=>drawn.push(x)},480,550,425));assert.equal(drawn.length,1);
  const event=p.advance(M.byId[action].duration/60+.01);assert.equal(event.length,1);assert.equal(event[0].id,M.byId[action].event);assert.equal(event[0].tick,M.eventTick(M.byId[action]));assert(p.done);
 }
 assert(!p.play('luna','front','motion.sword.short.stab'));assert(!p.play('luna','right','guard.basic'));assert(!p.play('kael','right','guard.bubble'));
});
