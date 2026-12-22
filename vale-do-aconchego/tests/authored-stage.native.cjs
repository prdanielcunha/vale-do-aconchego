/* Real Canvas pixels; optional @napi-rs/canvas native dependency. Run from root.
   PROOFS optionally saves contact sheets outside the game. */
const {createCanvas,loadImage}=require('@napi-rs/canvas'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const atlas=await loadImage('vale-do-aconchego/art-v2/candidates/lote-01/04-kael-luna-cinco-classes.png');
 // Browser assigns src; the preloaded native image must not be reloaded.
 Object.defineProperty(atlas,'src',{set(){}});
 const t={window:null,document:{createElement:()=>createCanvas(1,1)},Image:function(){return atlas},$(){return {setAttribute(){},querySelector(){return null}}},state:'create',scene:'world',player:{hp:30,maxHp:30},matchMedia:()=>({matches:false})};t.window=t;vm.createContext(t);
 for(const f of ['action-core.js','classes.js','class-front.js','class-stage.js','effects.js'])vm.runInContext(fs.readFileSync('vale-do-aconchego/'+f,'utf8'),t);
 const proof=process.env.PROOFS;if(proof)fs.mkdirSync(proof,{recursive:true});let count=0;
 for(const id of (process.env.CLASS?[process.env.CLASS]:['guard','rogue','ranger','mage','weaver'])){
  const out=createCanvas(6*260,8*168),g=out.getContext('2d');g.fillStyle='#20364a';g.fillRect(0,0,out.width,out.height);
  for(const [i,move] of t.ValeClassStage.moves(id).entries())for(const [j,gender] of ['menino','menina'].entries())for(const [k,time] of [0,move.release*.57,move.release*.90,move.release,move.release+(move.duration-move.release)*.5,move.duration].entries()){
   const c=createCanvas(520,300),ctx=c.getContext('2d');
   t.ValeClassStage.render(ctx,520,300,{id,move,age:time/.34,look:{gender},actor:()=>{throw Error('Incorrect fallback')}});
   const rgba=ctx.getImageData(0,0,520,300).data;let pixels=0;for(let n=3;n<rgba.length;n+=4)if(rgba[n]>(move.fx==='veil'?60:160))pixels++;
   assert(pixels>7000,id+' '+gender+' '+move.name+': full artwork must be visible');
   const y=(i*2+j)*168;g.drawImage(c,k*260,y+17,260,150);g.font='11px sans-serif';g.fillStyle='white';g.fillText(move.name+' · '+gender+' · '+k,k*260+5,y+12);
   count++;
  }
  if(proof)fs.writeFileSync(path.join(proof,id+'.png'),out.toBuffer('image/png'));
 }
 console.log(count+' real rendered frames, '+(process.env.CLASS||'all classes')+' and both genders.');
})().catch(e=>{console.error(e);process.exit(1)});
