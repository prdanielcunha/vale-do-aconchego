const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),test=require('node:test');
const image={complete:true,naturalWidth:1983,width:1983,height:793};
const g=new Proxy({}, {get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
const box=()=>({getContext:()=>g});
const t={window:null,Image:function(){return image},document:{createElement:box},$:()=>({setAttribute(){},querySelector(){return null}}),state:'create',scene:'world',player:{hp:30,maxHp:30}};t.window=t;vm.createContext(t);
for(const file of ['action-core.js','classes.js','class-front.js','class-stage.js'])vm.runInContext(fs.readFileSync('vale-preview/'+file,'utf8'),t);
const F=t.ValeClassFront,S=t.ValeClassStage;
test('40 authored class/sex combinations never fall back to the old world actor',()=>{
 for(const id of ['guard','rogue','ranger','mage','weaver'])for(const gender of ['menino','menina'])for(const move of S.moves(id)){
  for(let frame=0;frame<=100;frame++){
   const time=move.duration*frame/100;
   const a=F.geometry(id,gender,move,time,260,255,222);
   assert(Number.isFinite(a.socket.x)&&Number.isFinite(a.socket.y));
   assert(Math.hypot(a.right.x-a.left.x,a.right.y-a.left.y)>23,'two distinct anatomical grips');
   if(id==='guard'&&move.fx!=='blade')assert.equal(F.motion(id,move,time).R,0,'sword arm does not animate in the shield skills');
   if(id==='ranger'&&move.fx!=='stride')assert.equal(F.motion(id,move,time).L,0,'the bow hand remains fixed');
  }
  for(const frac of [0,.35,.65,1])S.render(g,520,300,{id,move,age:move.duration*frac/S.playbackSpeed(false),look:{gender},actor(){assert.fail('generic rig in authored stage')}});
 }
});
test('guard shield contact moves toward the left-hand shield, and sword strike goes toward the right hand',()=>{
 const [sword,,shield]=S.moves('guard');
 assert(F.motion('guard',shield,shield.release).step>30);
 assert.equal(F.motion('guard',shield,shield.release).R,0);
 assert(F.motion('guard',sword,sword.release).step<0);
 assert(F.motion('guard',sword,sword.release).R<-.5);
});
test('archer pulls toward bow with its free right hand; magic uses original staff and distinct themes',()=>{
 for(const gender of ['menino','menina']){
  const m=S.moves('ranger')[0],a=F.geometry('ranger',gender,m,0,260,255,222),b=F.geometry('ranger',gender,m,m.release,260,255,222);
  assert(b.right.x>a.right.x+30);assert(Math.abs(b.left.x-a.left.x)<8);
  assert(Math.hypot(b.left.x-b.right.x,b.left.y-b.right.y)<Math.hypot(a.left.x-a.right.x,a.left.y-a.right.y));
  for(const id of ['mage','weaver'])for(const move of S.moves(id)){
   const p=F.motion(id,move,move.release);
   assert.equal(p.R,0,'long staff and fingers stay together in original artwork');
   assert.equal(t.ValeClasses.spellTheme(id),id==='mage'?'arcane':'nature');
  }
 }
});
