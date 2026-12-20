'use strict';
const assert=require('node:assert/strict');
const m=require('../../vale-do-aconchego/action-core');
const correct=[['w',0,-1,'up'],['a',-1,0,'left'],['s',0,1,'down'],['d',1,0,'right']];
for (const [key,x,y,name] of correct){
  const facing=m.aim(m.input({[key]:true},{x:0,y:0}),{x:-x,y:-y},'down');
  assert.equal(facing.x,x); assert.equal(facing.y,y); assert.equal(m.direction(facing,'down'),name);
  assert(m.hit(75*x,75*y,12,facing),'one hit in '+name);
  assert(!m.hit(-65*x,-65*y,12,facing),'no hit behind '+name);
  assert(!m.hit(140*x,140*y,12,facing),'range respected');
  assert(m.hit(40*x-12*y,40*y+12*x,16,facing),'target at angle');
}
const diag=m.aim(m.input({w:true,d:true},{x:0,y:0}),null,'down');
assert(Math.abs(Math.hypot(diag.x,diag.y)-1)<1e-9);
assert(m.hit(55,-55,8,diag));assert(!m.hit(-55,55,8,diag));
assert.deepEqual(m.aim(m.input({},{x:0,y:0}),{x:-1,y:0},'up'),{x:-1,y:0});
assert.equal(m.direction({x:.72,y:-.70},'up'),'up');
assert.equal(m.direction({x:.72,y:-.70},'right'),'right');
for(let i=0;i<64;i++){const a=i*Math.PI*2/64;assert(m.foot(a,40,0).lift===0||m.foot(a,40,1).lift===0,'one foot always grounded');}
console.log('Directions, narrow reversal, opposing targets, range, diagonal and stance pass.');
