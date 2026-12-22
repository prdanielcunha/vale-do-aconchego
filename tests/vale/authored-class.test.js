const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),test=require('node:test');
const image={complete:true,naturalWidth:1983,width:1983,height:793};
const g=new Proxy({}, {get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
const box=()=>({getContext:()=>g});
const t={window:null,Image:function(){return image},document:{createElement:box},$:()=>({setAttribute(){},querySelector(){return null}}),state:'create',scene:'world',player:{hp:30,maxHp:30}};t.window=t;vm.createContext(t);
for(const file of ['action-core.js','classes.js','class-front.js','class-stage.js'])vm.runInContext(fs.readFileSync('vale-do-aconchego/'+file,'utf8'),t);
const F=t.ValeClassFront,S=t.ValeClassStage;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),norm=(p,k)=>Math.hypot(p.x-k.x,p.y-k.y),flat=a=>a.every(v=>v===0);
const len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
test('40 class/sex/skill combinations use independent anatomical joints and never tilt the sprite',()=>{
 for(const id of ['guard','rogue','ranger','mage','weaver'])for(const gender of ['menino','menina'])for(const move of S.moves(id)){
  const rig=F.rigs[id][gender==='menina'?1:0],before=F.geometry(id,gender,move,0,260,255,222),after=F.geometry(id,gender,move,move.release,260,255,222);
  let max=0;
  for(let frame=0;frame<=100;frame++){
   const time=move.duration*frame/100,p=F.motion(id,move,time),a=F.geometry(id,gender,move,time,260,255,222);
   assert.equal(p.tilt,0);assert(Number.isFinite(a.socket.x)&&Number.isFinite(a.socket.y));
   for(const [side,cap] of [['R','right'],['L','left']]){
    const j=F.joint(rig[side],p[side]),r=rig[side];
    assert(Math.abs(len(j.E,r.S)-len(r.E,r.S))<1e-6);
    assert(Math.abs(len(j.W,j.E)-len(r.W,r.E))<1e-6);
    assert(Math.abs(len(j.grip,j.W)-len(r.grip,r.W))<1e-6,'equipment locked to wrist');
    assert(Math.abs(norm(a[cap],a[cap+'Wrist'])-norm(before[cap],before[cap+'Wrist']))<1e-6);
    max=Math.max(max,Math.hypot(a[cap+'Wrist'].x-a.x-(before[cap+'Wrist'].x-before.x),a[cap+'Wrist'].y-a.y-(before[cap+'Wrist'].y-before.y)));
   }
   if(id==='guard'&&move.fx!=='blade')assert(flat(p.R),'sword arm does not animate in shield skills');
   if(id==='ranger'&&move.fx!=='stride')assert(flat(p.L),'bow-holding arm remains fixed');
  }
  assert(max>4,id+' '+move.fx+' must move a wrist relative to the torso');
  const end=F.geometry(id,gender,move,move.duration,260,255,222);
  assert(dist(before.right,end.right)<1e-8&&dist(before.left,end.left)<1e-8);
 }
});
test('shield impact moves the left hand forward and sword belongs to the right',()=>{
 const [sword,,shield]=S.moves('guard');
 assert(F.motion('guard',shield,shield.release).step>=26);
 assert(flat(F.motion('guard',shield,shield.release).R));
 assert(!flat(F.motion('guard',shield,shield.release).L));
 assert(F.motion('guard',sword,sword.release).step<0);
 assert(!flat(F.motion('guard',sword,sword.release).R));
 assert(flat(F.motion('guard',sword,sword.release).L));
});
test('archer pulls with free right hand; magic has distinct long-staff and nature gestures',()=>{
 for(const gender of ['menino','menina']){
  const m=S.moves('ranger')[0],a=F.geometry('ranger',gender,m,0,260,255,222),b=F.geometry('ranger',gender,m,m.release,260,255,222);
  assert(b.right.x>a.right.x+20);assert(Math.abs(b.left.x-a.left.x)<1);
  assert(dist(b.left,b.right)<dist(a.left,a.right));
  for(const id of ['mage','weaver'])for(const move of S.moves(id)){
   const p=F.motion(id,move,move.release);
   assert(!flat(p.R),'staff moves with the hand');
   assert(!flat(p.L),'other arm makes its own gesture');
   assert.equal(t.ValeClasses.spellTheme(id),id==='mage'?'arcane':'nature');
  }
 }
});
