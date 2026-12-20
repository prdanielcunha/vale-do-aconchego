const assert=require('node:assert/strict');
const M=require('../../vale-do-aconchego/town-market'), T=require('../../vale-do-aconchego/terrain-config'), C=require('../../vale-do-aconchego/cover');
const empty=()=>0, start=M.board(1,0,empty,()=>.99);
assert.equal(start[0].key,'crop:morango');assert.equal(M.quote(start[0],1,22),40);
assert.equal(M.quote(start[0],4,22),159);
const inventory=k=>k==='crop:abobora'?2:0;
assert.equal(M.board(2,1,inventory,()=>.1)[0].key,'crop:abobora');
assert.notEqual(M.board(3,5,inventory,()=>.99)[0].key,'crop:abobora');
assert.deepEqual(M.restore(start),start);
assert.equal(M.restore([start[0],start[0],start[2]]),null);
const capacity=[12,24,36,52,82,118];
for(let l=0;l<capacity.length;l++){
 const plots=T.plots(l);
 assert.equal(plots.length,capacity[l]);assert.equal(new Set(plots.map(q=>q.join(':'))).size,plots.length);
 assert(plots.every(([x,y])=>T.bank(x,y)===null&&y<3090));
 if(l)assert.deepEqual(plots.slice(0,capacity[l-1]),T.plots(l-1));
}
assert(C.intercept(0,0,100,0,[[50,0,10]])?.x===40);
assert(C.intercept(0,0,100,0,[[68,0,3],[15,0,5]])?.x===10);
assert.equal(C.intercept(0,30,100,30,[[50,0,12]]),null);
assert(C.occludes(100,200,110,132,[{x:100,y:140}]));
assert(!C.occludes(100,200,110,132,[{x:100,y:230}]));
console.log('Market demand, prices, expanding terraces, and swept cover geometry pass.');
