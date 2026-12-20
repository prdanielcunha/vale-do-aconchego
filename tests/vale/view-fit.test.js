const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const H=require('../../vale-do-aconchego/hero-status'),C=require('../../vale-do-aconchego/cover'),T=require('../../vale-do-aconchego/terrain-config'),W=require('../../vale-do-aconchego/water-model'),F=require('../../vale-do-aconchego/field-model'),M=require('../../vale-do-aconchego/map-plan');
A.equal(H.percent(39,156),25);A.equal(H.percent(110,100),100);A.equal(H.percent(3,0),0);
A.deepEqual(H.effects({energy:100}),[]);
A.deepEqual(H.effects({resistance:4.1,wind:true,energy:0}).map(e=>[e.id,e.kind,e.time??'']),[['resist','buff','5s'],['wind','buff',''],['tired','alert','']]);
A(!H.effects({resistance:0,energy:50,guarded:.05}).some(e=>e.id==='guard'));
const viewportCalls=[],surfaces=[],noop=()=>{},grad=()=>({addColorStop:noop});
function ctx(calls=[]){return new Proxy({fillRect:(...p)=>calls.push(['fill',...p]),drawImage:(...p)=>calls.push(p),createRadialGradient:grad,createLinearGradient:grad,measureText:()=>({width:90})},{get:(o,k)=>o[k]??noop});}
const world={w:2400,h:3120}, main=ctx(viewportCalls);
const s={WORLD:world,ValeTerrain:T,ValeCover:C,ValeWaters:W,ValeFieldModel:F,ValeMap:M,
  Image:class{complete=false;}, matchMedia:()=>({matches:true}),VWg:440,VHg:744,ctx:main,tGlobal:1,arena:{x:1200,y:330,r:270},
  rr:()=>{},document:{createElement(tag){A.equal(tag,'canvas');const calls=[];const surface={calls,getContext:()=>ctx(calls)};surfaces.push(surface);return surface;}}};
s.window=s;vm.createContext(s);
for(const f of ['vitral-finish.js','sunstone.js','landscape.js'])vm.runInContext(fs.readFileSync('./vale-do-aconchego/'+f,'utf8'),s,{filename:f});
const [land]=surfaces;
A.equal(land.width,world.w);A.equal(land.height,world.h);
A(land.calls.some(x=>x[0]==='fill'&&x[1]===0&&x[2]===0&&x[3]===world.w&&x[4]===world.h));
for(const [x,y] of [[0,0],[850,1260],[1520,1650],[1740,1860],[1960,2376]]){
 viewportCalls.length=0;s.ValeLandscape.draw(x,y);
 const l=viewportCalls.find(v=>v[0]===land);
 A(l,'missing terrain in '+x+','+y);A.deepEqual(l.slice(1),[x,y,440,744,0,0,440,744]);
}
const html=fs.readFileSync('./vale-do-aconchego/index.html','utf8'),css=fs.readFileSync('./vale-do-aconchego/view-fit.css','utf8');
for(const id of ['xpText','hpText','manaText','playerCard','heroEffects'])A(html.includes('id="'+id+'"'));
A.match(css,/#hudRail #menuBtn[^{}]+\{inset:auto/);
A.match(css,/max-height:min\(720px,calc\(var\(--view-h/);
console.log('Character status data, fixed rail rule, visible viewport cap and full-map terrain coverage passed.');
