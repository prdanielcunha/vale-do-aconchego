const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const T=require('../../vale-do-aconchego/terrain-config'),W=require('../../vale-do-aconchego/water-model'),M=require('../../vale-do-aconchego/map-plan'),C=require('../../vale-do-aconchego/cover');
const active=W.crossings.find(x=>x.id==='moinho');
const calls=[], noop=()=>{};
const g=new Proxy({translate:(...v)=>calls.push(v),fill:()=>calls.push('fill'),stroke:()=>calls.push('stroke')},{get:(o,k)=>o[k]??noop});
const s={ValeTerrain:T,tGlobal:3};s.window=s;vm.createContext(s);
vm.runInContext(fs.readFileSync('vale-do-aconchego/mill-bridge.js','utf8'),s);
const layer=s.ValeMillBridge;
A.equal(layer.extents.left,active.x1+1);A.equal(layer.extents.right,active.x2-1);A(active.y1<layer.depth&&layer.depth<=active.y2);
layer.deck(g,100,200);layer.front(g,100,200);
A(calls.filter(x=>x==='fill').length>=80);A(calls.filter(x=>x==='stroke').length>=55);
const route=M.sweeps.find(x=>x.id==='sitio-ponte');
for(const [x,y] of route.samples.filter(([x])=>x>=active.x1&&x<=active.x2)){
 A(!W.impassable(x,y));A(!C.inside(x,y,14));
}
const html=fs.readFileSync('vale-do-aconchego/index.html','utf8');
A(html.indexOf('src="./mill-bridge.js')<html.indexOf('src="./landscape.js'));
A(W.impassable(T.riverX(T.bridge.y+99),T.bridge.y+99));
console.log('Ponte: camadas ativas, travessia original preservada e água bloqueada fora da ponte.');
