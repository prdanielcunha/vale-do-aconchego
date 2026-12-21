/* V7 continuation: reuse original raster motion without bending or mirroring art.
 * The catalog is a technical specification, not proof that artwork exists. */
(function(root){
'use strict';
const M=typeof module==='object'&&module.exports?require('../v6/catalog.js'):root.VitralMotionLab;
const P=typeof module==='object'&&module.exports?require('./player.js'):root.VitralCharacterPlayer;
const family=a=>[a.item,a.clip,a.transition||''].join('|');
const exactFrame=f=>[f.file,f.x,f.y,f.w,f.h,f.anchorX,f.anchorY,f.bodyHeight].join('|');
const completeReview=r=>M.checklist.every(k=>r?.[k]===true);
function retime(frames,source,target,sourceEventTick){
 const from=M.eventTick(source)??sourceEventTick??null,to=M.eventTick(target);
 if(sourceEventTick!==undefined&&(M.eventTick(source)!==null||!Number.isInteger(sourceEventTick)||sourceEventTick<=0||sourceEventTick>=source.duration||!frames.some(f=>f.tick===sourceEventTick)))throw Error('Marcador de evento inválido');
 if((from===null)!==(to===null))throw Error('Eventos incompatíveis');
 // Piecewise clock: anticipation and recovery retain their own pace, and the
 // original contact/release drawing lands on the destination action's event.
 const map=t=>from===null?t*target.duration/source.duration:
 t<=from?(from===0?0:t*to/from):
 (from===source.duration?target.duration:to+(t-from)*(target.duration-to)/(source.duration-from));
 const result=frames.map(f=>({...f,tick:Math.round(map(f.tick))}));
 if(result.some((f,i)=>i&&f.tick<=result[i-1].tick))throw Error('Retiming perderia quadros; revise a sequência');
 return result;
}
function expand(manifest,{candidate=false}={}){
 // Exact controls check before any reuse. Aliases cannot chain or change anatomy,
 // angle, grip, held item, or transition; each artwork still has a single source.
 const original=P.validate(manifest,{candidate:true}), all=new Map(original);
 for(const link of manifest.reuse||[]){
  const key=M.key(link.character,link.direction,link.action),src=M.key(link.character,link.direction,link.source);
  if(all.has(key))throw Error('Destino já existe: '+key);
  const base=original.get(src),a=M.byId[link.source],b=M.byId[link.action];
  if(!base||family(a)!==family(b))throw Error('Reuso incompatível: '+key);
  const seq={...base,action:b.id,frames:retime(base.frames,a,b,link.sourceEventTick),approved:base.approved===true&&link.approved===true&&completeReview(link.review),review:link.review||{},source:src};
  // An unapproved source may never be promoted by a target review.
  try{P.validate({version:1,sequences:[base]});}catch{seq.approved=false;}
  P.validate({version:1,sequences:[seq]},{candidate:true});
  all.set(key,seq);
 }
 const sequences=[...all.values()];
 if(candidate)return {...manifest,sequences};
 // Fail closed for each sequence but allow other approved actions to load.
 return {...manifest,sequences:sequences.filter(s=>{
  try{P.validate({version:1,sequences:[s]});return true;}catch{return false;}
 })};
}
function inventory(manifest){
 const expanded=expand(manifest,{candidate:true}), ready=expand(manifest), exact=new Set(manifest.sequences.map(s=>M.key(s.character,s.direction,s.action)));
 const c=P.validate(expanded,{candidate:true}), p=P.validate(ready);
 return M.variants.flatMap(character=>M.directions.flatMap(direction=>M.actions.map(action=>{
  const key=M.key(character,direction,action.id);
  return {key,character,direction,action:action.id,family:family(action),group:action.group,status:p.has(key)?'approved':c.has(key)?'candidate':'missing',source:exact.has(key)?'original':c.has(key)?'reuse':null};
 })));
}
// Clothing is drawn from synchronized full-frame transparent layers, NEVER a
// stretched frontal chest over a side image. Each outfit is an explicitly
// reviewed complete combination. An outfit needs ALL frames of an action.
function validateOutfit(outfit,sequence,{candidate=false}={}){
 if(!outfit||outfit.character!==sequence.character||outfit.direction!==sequence.direction||outfit.action!==sequence.action||!Array.isArray(outfit.frames)||outfit.frames.length!==sequence.frames.length)throw Error('Traje incompatível');
 if(!candidate&&(!outfit.approved||!completeReview(outfit.review)))throw Error('Traje não aprovado');
 for(let i=0;i<sequence.frames.length;i++){
  const base=sequence.frames[i], f=outfit.frames[i];
  if(f.tick!==base.tick||f.base!==exactFrame(base)||!Array.isArray(f.layers)||!f.layers.length)throw Error('Camada fora de sincronia');
  // First layer is a reviewed body without baked-in clothing; later layers are
  // ordered by the artist (back gear, skin, clothes, hair masks, held gear...).
  if(f.layers[0].role!=='body')throw Error('Falta corpo modular');
  const ids=new Set();
  for(const l of f.layers){
   if(typeof l.slot!=='string'||!l.slot||ids.has(l.slot)||!/^assets\/[\w.-]+\.(png|webp)$/.test(l.file)||![l.x,l.y].every(n=>Number.isInteger(n)&&n>=0)||l.w!==base.w||l.h!==base.h)throw Error('Camada inválida');
   ids.add(l.slot);
  }
 }
 return outfit;
}
class Runtime extends P.Player{
 constructor(manifest,{candidate=false,...options}={}){
  super(expand(manifest,{candidate}),{candidate,...options});
  this.outfits=new Map();this.selected=null;
  for(const o of manifest.outfits||[]){
   const key=M.key(o.character,o.direction,o.action),s=this.sequences.get(key);
   if(!s)continue;
   if(!candidate&&!o.approved)continue;
   validateOutfit(o,s,{candidate});
   if(typeof o.id!=='string'||!o.id)throw Error('Identificador do traje inválido');
   const k=key+'|'+o.id;
   if(this.outfits.has(k))throw Error('Traje duplicado');
   this.outfits.set(k,o);
  }
 }
 async preload(){
  await super.preload();
  const byFile=new Map();
  for(const o of this.outfits.values())for(const f of o.frames)for(const l of f.layers){
   if(!byFile.has(l.file))byFile.set(l.file,[]);
   byFile.get(l.file).push(l);
  }
  await Promise.all([...byFile].map(([file,layers])=>new Promise((resolve,reject)=>{
   const check=image=>{
    const w=image.naturalWidth||image.width,h=image.naturalHeight||image.height;
    if(layers.some(l=>l.x+l.w>w||l.y+l.h>h)){reject(Error('Camada fora da textura: '+file));return;}
    this.images.set(file,image);resolve();
   };
   if(this.images.has(file)){check(this.images.get(file));return;}
   const image=this.imageFactory();image.onload=()=>check(image);image.onerror=()=>reject(Error('Camada ausente: '+file));image.src=this.baseURL+file;
  })));
 }
 play(character,direction,action,{outfit=null,...options}={}){
  const key=M.key(character,direction,action);
  const o=outfit===null?null:this.outfits.get(key+'|'+outfit);
  if(outfit!==null&&(!o||o.frames.some(f=>f.layers.some(l=>!this.images.has(l.file)))))return false;
  if(!super.play(character,direction,action,options))return false;
  this.selected=o;return true;
 }
 draw(ctx,x,y,height){
  if(!this.selected)return super.draw(ctx,x,y,height);
  const f=this.frame();if(!f||!Number.isFinite(height)||height<=0)return false;
  const layers=this.selected.frames[this.current.frames.indexOf(f)]?.layers;
  if(!layers||layers.some(l=>!this.images.has(l.file)))return false;
  const k=height/f.bodyHeight;
  for(const l of layers)ctx.drawImage(this.images.get(l.file),l.x,l.y,l.w,l.h,x-f.anchorX*k,y-f.anchorY*k,f.w*k,f.h*k);
  return true;
 }
}
// Game-side event adapter. A failed request leaves the running action intact.
// Equipment changes only on the exact drawn transfer event.
class Actor{
 constructor(runtime,{character,direction='front',equipped='unarmed',outfit=null}){
  if(!M.variants.includes(character)||!M.directions.includes(direction))throw Error('Ator inválido');
  this.runtime=runtime;this.character=character;this.direction=direction;this.equipped=equipped;this.outfit=outfit;this.action=null;
 }
 request(action,{direction=this.direction,loop=false,outfit=this.outfit}={}){
  const a=M.byId[action];if(!a||!M.directions.includes(direction))return false;
  if(this.action&&this.runtime.current&&!this.runtime.done)return false;
  if(a.transition==='draw'&&this.equipped!=='unarmed'||a.transition==='sheath'&&this.equipped!==a.item||!a.transition&&this.equipped!==a.item)return false;
  if(loop&&(!a.loop||a.transition))return false;
  if(!this.runtime.play(this.character,direction,action,{loop,outfit}))return false;
  this.action=a;this.direction=direction;this.outfit=outfit;return true;
 }
 stopLoop(){if(this.runtime.loop){this.runtime.loop=false;return true;}return false;}
 advance(dt){
  return this.runtime.advance(dt).map(e=>{
   if(this.action?.transition==='draw'&&e.id==='draw')this.equipped=this.action.item;
   if(this.action?.transition==='sheath'&&e.id==='sheath')this.equipped='unarmed';
   return {...e,action:this.action.id,item:this.action.item,character:this.character,direction:this.direction};
  });
 }
}
const api={Runtime,Actor,expand,inventory,family,retime,exactFrame,validateOutfit};
if(typeof module==='object'&&module.exports)module.exports=api;else root.VitralRuntime=api;
})(typeof window==='object'?window:globalThis);
