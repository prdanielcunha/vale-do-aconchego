const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),test=require('node:test');
const t={window:null,Image:function(){return {complete:true,naturalWidth:1983}},document:{createElement:()=>({})},$:()=>({setAttribute(){},querySelector(){return null}}),state:'create',scene:'world',player:{hp:30,maxHp:30}};t.window=t;vm.createContext(t);
for(const f of ['action-core.js','classes.js','class-front.js','class-stage.js','class-runtime.js'])vm.runInContext(fs.readFileSync('vale-do-aconchego/'+f,'utf8'),t);
const F=t.ValeClassFront,R=t.ValeClassRuntime,S=t.ValeClassStage;
const opts={dir:'down',sword:true,hair:0,hairColor:'#3b2a20',skin:'#f2c49b',eyes:'#3a2a4a',outfit:'#2563eb'};
test('production routes 40 frontal skills through the approved anatomical rig at their actual release',()=>{
 let drawn=0;const orig=F.draw;
 try{
  F.draw=(g,x,y,h,{id,gender,move,time})=>{
   const a=F.geometry(id,gender,move,time,x,y,h);
   assert(Math.abs(a.x-200)<1e-6);assert(Math.abs(a.y-300)<1e-6);drawn++;return a;
  };
  for(const id of Object.keys(t.ValeClasses.definitions))for(const gender of ['menino','menina'])for(const move of S.moves(id)){
   const o={...opts,gender,cast:{name:move.kind,duration:move.duration,release:move.release,elapsed:move.release},equip:{armor:'fazendeiro',hat:'nenhum',weapon:t.ValeClasses.definitions[id].weapon}};
   assert(R.eligible(o,id));
   assert(R.draw({save(){},restore(){}},200,300,.98,o,id));
   const a=R.socket(id,o,.98);assert(Number.isFinite(a.x)&&Number.isFinite(a.y));
  }
  assert.equal(drawn,40);
 }finally{F.draw=orig}
});
test('directional walking, custom identity and dropped equipment never become a static class sprite',()=>{
 for(const o of [{dir:'left'},{dir:'up'},{moving:true},{dashing:true},{sword:false},{hair:2},{skin:'#8d5524'},{equip:{armor:'couro'}},{equip:{weapon:'espadaCristal'}},{equip:{hat:'capuz'}},{equip:{parts:{gloves:'couro'}}}])assert.equal(R.eligible({...opts,...o},'guard'),false);
 assert.equal(R.eligible(opts,null),false);
});
test('class runtime only paints; official persistence and physical projectile origin are retained',()=>{
 const html=fs.readFileSync('vale-do-aconchego/index.html','utf8');
 assert(!html.includes('vale-preview:'));assert(html.includes('src="./desk.js?v=25.0.1"'));
 assert.match(html,/let src=ValeFX\.socket\(player\.x,player\.y,dir,kind\)/);
 assert.match(html,/coverBetween\(player\.x,player\.y,src\.x,src\.y,true\)/);
 assert.match(html,/shot\.visualDX=src\.visualX-src\.x/);
});
