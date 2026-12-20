const assert=require('node:assert/strict');
let v;try{v=require('./vault');}catch(e){v=require('../../vale-do-aconchego/vault');}
const mem=new Map(),s={getItem:k=>mem.get(k)??null,setItem:(k,val)=>mem.set(k,val)},d=v.create(s);
const old={code:'VALE4.legacy.check',name:'Luna',day:7,level:3,savedAt:123};
s.setItem(v.LEGACY,JSON.stringify(old));
assert.equal(d.read().active,0);assert.equal(d.read().slots[0].title,'Luna');assert.equal(s.getItem(v.KEY),null);
d.activate(0);d.rename(0,'  Fazenda da Luna  ');assert.equal(d.read().slots[0].title,'Fazenda da Luna');
d.save(1,{...old,code:'VALE4.new.check',name:'Kael',day:1},{newSlot:true,makeActive:true});
assert.equal(d.read().active,1);assert.equal(d.read().slots[0].day,7);
assert.throws(()=>d.save(0,old,{newSlot:true}),/ocupado/);
assert.throws(()=>d.save(0,old),/ocupado/);
assert.equal(d.read().slots[0].title,'Fazenda da Luna');
d.save(1,{...old,code:'VALE4.update.check',name:'Kael'},{replace:true});
assert.equal(d.read().slots[1].title,'Kael');assert.equal(d.read().slots[0].code,old.code);
d.remove(1);d.remove(0);assert.equal(d.read().slots.filter(Boolean).length,0);assert.equal(d.read().active,null);
assert.equal(s.getItem(v.LEGACY),JSON.stringify(old));
s.setItem(v.KEY,'{invalid json');assert.throws(()=>d.save(1,old),/conteúdo não foi substituído/);
assert.equal(s.getItem(v.KEY),'{invalid json');
console.log('Migration, naming, slot independence, overwrite guard, deletion/tombstone, and corruption guard passed.');
