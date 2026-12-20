const assert=require('node:assert/strict');let m;try{m=require('./terrain-config');}catch{m=require('../../vale-do-aconchego/terrain-config');}
const starter=m.plots(0),west=m.plots(1),east=m.plots(2);
assert.equal(starter.length,12);assert.equal(west.length,24);assert.equal(east.length,36);assert.equal(new Set(east.map(x=>x.join(','))).size,36);
assert.deepEqual(west.slice(0,12),starter);assert.deepEqual(east.slice(0,24),west);
assert.equal(m.bank(m.riverX(m.bridge.y),m.bridge.y),null);
for(const y of [1000,1200,1380,1520,1770]){const x=m.riverX(y);assert(m.bank(x-1,y)<x);assert(m.bank(x+1,y)>x);assert.equal(m.bank(x+100,y),null);}
assert(east.every(([x,y])=>m.bank(x,y)===null));
console.log('Plot index/persistence mapping, new farm capacity, banks and bridge corridor pass.');
const cedar=m.plots(3);
assert.equal(cedar.length,52);
assert.deepEqual(cedar.slice(0,36),east);
assert.equal(new Set(cedar.map(x=>x.join(','))).size,52);
assert.equal(m.migrateY(474,1280,5),1850);
assert.equal(m.migrateY(1220,1280,5),1280);
assert.equal(m.migrateY(474,1850,6),1850);
assert(cedar.every(([x,y])=>y>1900&&m.bank(x,y)===null));
assert.equal(m.prices[3],365);
assert.deepEqual(m.cell,{width:64,height:54,soilWidth:59,soilHeight:47});
for(const b of m.beds){assert.equal(b.dx,m.cell.width);assert.equal(b.dy,m.cell.height);}

assert.equal(m.plots(5).length,118);
assert(m.rails.every(([left,right])=>right>left));
