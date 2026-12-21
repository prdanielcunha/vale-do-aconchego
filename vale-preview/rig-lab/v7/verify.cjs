const assert=require('node:assert/strict'),{Player,validate,coverage}=require('./player.js'),M=require('../v6/catalog.js');
const a=M.byId['guard.basic'], review=Object.fromEntries(M.checklist.map(x=>[x,true]));
const f=(tick,x)=>({tick,file:'assets/test.png',x,y:0,w:600,h:620,anchorX:300,anchorY:600,bodyHeight:512});
const frames=[f(0,0),f(M.eventTick(a),600),f(a.duration,1200)];
const sequence={character:'kael',direction:'right',action:a.id,approved:true,review,frames};
const manifest={version:1,sequences:[sequence]};
assert.equal(validate(manifest).size,1);
assert.throws(()=>validate({version:1,sequences:[{...sequence,approved:false}]}),/não aprovada/);
assert.throws(()=>validate({version:1,sequences:[{...sequence,frames:[frames[0],frames[2]]}]}),/evento/);
assert.throws(()=>validate({version:1,sequences:[{...sequence,frames:frames.map(x=>({...x,bodyHeight:400}))}]}),/insuficiente/);
assert.equal(coverage(manifest).approved,1);
class FakeImage{set src(s){this.naturalWidth=1800;this.naturalHeight=620;queueMicrotask(()=>this.onload());}}
(async()=>{
 const p=new Player(manifest,{imageFactory:()=>new FakeImage()});
 assert.equal(p.play('kael','right',a.id),false);await p.preload();
 assert.equal(p.play('luna','right',a.id),false);
 assert(p.play('kael','right',a.id));let calls=[];let ctx={drawImage:(...args)=>calls.push(args)};
 assert(p.draw(ctx,100,200,100));assert.equal(calls[0][7],600*100/512);assert.equal(calls[0][6],200-600*100/512);
 assert.equal(p.advance(a.duration/60+1).length,1);assert.equal(p.frame().tick,a.duration);
 assert.equal(p.advance(3).length,0);p.play('kael','right',a.id,{loop:true});
 assert.equal(p.advance(a.duration/60*2+.001).length,2);
 p.play('kael','right',a.id);let irregular=[];
 for(let i=0;i<100;i++)irregular.push(...p.advance((13+(i%7)*1.314159)/1000));
 assert.equal(irregular.length,1);assert(p.done);
 assert.equal(p.play('kael','front',a.id),false);assert.throws(()=>p.advance(-1));
 console.log('Player de quadros inteiros: validação, carregamento, escala uniforme, eventos, loop e bloqueio de ausências OK.');
})().catch(e=>{console.error(e);process.exitCode=1});
