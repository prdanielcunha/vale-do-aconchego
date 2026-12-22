const vm=require('node:vm'),fs=require('node:fs'),A=require('node:assert/strict');
const calls=[];
const g=new Proxy({getImageData:()=>({data:new Uint8ClampedArray(0)})},{
 get(o,k){return o[k]??((...args)=>{calls.push([k,args]);});},
 set(o,k,v){calls.push(['set',k,v]);o[k]=v;return true;}
});
const t={document:{createElement:()=>({getContext:()=>g})}};t.window=t;
for(const f of ['original-limbs.js','class-art.js'])vm.runInNewContext(fs.readFileSync('vale-do-aconchego/'+f,'utf8'),t);
const img={width:178,height:340},opposite={width:178,height:340},V=t.ValeClassArt,AR=t.ValeOriginalLimbs;
const a=[77,161],b=[105,192],c=[146,177];
A(AR.draw(g,img,'hero-side',0,a,b,c,'limb'));
A.equal(calls.filter(x=>x[0]==='drawImage'&&x[1][0]===img).length,3,'three pieces cropped directly from original');
const n=calls.length;A(AR.draw(g,img,'hero-side',0,a,b,c,'hand'));
A(!calls.slice(n).some(x=>x[0]==='drawImage'&&x[1][0]===img),'uses cached original pieces');
A.notEqual(V.base(img,'hero-front','ranger',true,'#306cca'),img);
A(calls.some(row=>row[1]==='globalCompositeOperation'&&row[2]==='destination-out'));
for(const id of ['guard','rogue','ranger','mage','weaver']){
 const kind=id==='ranger'?'arrow':id==='guard'?'shield':id==='rogue'?'blade':'magic';
 const cfg={outfit:'#306cca',dir:'right',cast:{name:kind,visualKind:kind,elapsed:.117,release:.14,duration:.39,dir:{x:1,y:0}}};
 const parts=[];const actual=AR.draw;AR.draw=(...p)=>{parts.push([p[1],p[3],p[7]]);return actual(...p);};
 V.paint(g,50,105,cfg,'hero-side',id,'rear',img,opposite);V.paint(g,50,105,cfg,'hero-side',id,'front',img,opposite);
 A(parts.length>=1);A(parts.every(p=>p[0]===img||p[0]===opposite),'never switches to generic limb art');
 if(id==='ranger')A.deepEqual(parts.filter(p=>p[2]==='hand').map(p=>p[1]).sort(),[0,1]);
 AR.draw=actual;
}
console.log('Cinco classes reutilizam a arte original; arco ancora duas mãos originais.');
for(const [split,wrist] of [[207,235],[201,232],[204,232],[190,215],[193,215],[189,210]]){
 const used=t.ValeOriginalLimbs.bands(340,split,wrist);
 A.deepEqual(JSON.parse(JSON.stringify(used)),[[0,split],[split,wrist],[wrist,340]]);
 for(let y=0;y<340;y++)A.equal(used.filter(([a,b])=>y>=a&&y<b).length,1);
}
console.log('Manga, antebraço e luva não compartilham pixels; punho e bracelete usam o mesmo encaixe.');


for(const key of ['hero-front','hero-side','hero-back','luna-front','luna-side','luna-back']){
 for(const visualKind of ['shield','guard-taunt','guard-ward']){
   const cast={visualKind,elapsed:.13,release:.13,duration:.4};
   const pose=V.guardPose(key,cast);
   A(pose.raised);A(Math.abs(pose.swordAngle)>2.6,'rest the sword downward during shield gesture');
   A(Math.hypot(pose.p[0]-pose.q[0],pose.p[1]-pose.q[1])>30,'distinct grip anchors');
   const parts=[],actual=AR.draw;AR.draw=(...args)=>{if(args[7]==='hand')parts.push(args[3]);return actual(...args)};
   for(const layer of ['rear','front'])V.paint(g,50,105,{dir:'right',cast},key,'guard',layer,img,opposite);
   A.deepEqual(parts.sort(),[0,1],'one draw per hand');
   AR.draw=actual;
 }
}
A(V.phase({elapsed:.20,release:.13,duration:.4}).draw>.6,'shield and casting gestures recover smoothly');
