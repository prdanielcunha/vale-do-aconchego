/* Whole-character raster animation player. Never warps or reconstructs anatomy.
 * A deliberately opt-in adapter: unapproved art cannot enter the live renderer. */
(function(root){
'use strict';
const M=typeof module==='object'&&module.exports?require('../v6/catalog.js'):root.VitralMotionLab;
const reviewKeys=M.checklist;
function validate(manifest,{candidate=false}={}){
 if(!manifest||manifest.version!==1||!Array.isArray(manifest.sequences))throw Error('Manifesto inválido');
 const byKey=new Map();
 for(const s of manifest.sequences){
  const key=M.key(s.character,s.direction,s.action),a=M.byId[s.action];
  if(byKey.has(key))throw Error('Sequência duplicada: '+key);
  if(!Array.isArray(s.frames)||s.frames.length<2)throw Error('Sequência incompleta: '+key);
  let prev=-1;
  for(const f of s.frames){
   if(!Number.isInteger(f.tick)||f.tick<=prev||f.tick>a.duration)throw Error('Tick inválido: '+key);prev=f.tick;
   if(typeof f.file!=='string'||!/^assets\/[\w.-]+\.(png|webp)$/.test(f.file))throw Error('Arquivo inválido');
   for(const n of ['x','y','w','h','anchorX','anchorY','bodyHeight'])if(!Number.isFinite(f[n]))throw Error('Quadro inválido: '+n);
   if(f.x<0||f.y<0||f.w<=0||f.h<=0||f.anchorX<0||f.anchorX>f.w||f.anchorY<0||f.anchorY>f.h||f.bodyHeight<=0||f.bodyHeight>f.h)throw Error('Âncora inválida');
   if(!candidate&&(f.bodyHeight<512||f.w<512||f.h<512))throw Error('Arte insuficiente para produção');
  }
  if(s.frames[0].tick!==0||s.frames.at(-1).tick!==a.duration||a.event&&!s.frames.some(f=>f.tick===M.eventTick(a)))throw Error('Falta início, fim ou quadro do evento: '+key);
  const unique=new Set(s.frames.map(f=>[f.file,f.x,f.y,f.w,f.h].join(':')));
  if(unique.size<2)throw Error('Quadros repetidos: '+key);
  if(!candidate&&(!s.approved||!reviewKeys.every(k=>s.review?.[k]===true)))throw Error('Arte não aprovada: '+key);
  byKey.set(key,s);
 }
 return byKey;
}
class Player{
 constructor(manifest,{candidate=false,imageFactory=()=>new Image(),baseURL=''}={}){
  this.sequences=validate(manifest,{candidate});this.images=new Map();this.imageFactory=imageFactory;this.baseURL=baseURL;this.current=null;this.time=0;this.candidate=candidate;
 }
 async preload(){
  const files=new Set([...this.sequences.values()].flatMap(s=>s.frames.map(f=>f.file)));
  await Promise.all([...files].map(file=>new Promise((resolve,reject)=>{
   const image=this.imageFactory();image.onload=()=>{
    const w=image.naturalWidth||image.width,h=image.naturalHeight||image.height;
    for(const s of this.sequences.values())for(const f of s.frames)if(f.file===file&&(f.x+f.w>w||f.y+f.h>h)){reject(Error('Recorte fora da textura: '+file));return;}
    this.images.set(file,image);resolve();
   };image.onerror=()=>reject(Error('Textura ausente: '+file));image.src=this.baseURL+file;
  })));
 }
 has(character,direction,action){return this.sequences.has(M.key(character,direction,action))}
 play(character,direction,action,{loop=false}={}){
  const s=this.sequences.get(M.key(character,direction,action));if(!s)return false;
  if(s.frames.some(f=>!this.images.has(f.file)))return false;
  this.current=s;this.time=0;this.loop=loop;this.done=false;return true;
 }
 advance(dt){
  if(!Number.isFinite(dt)||dt<0)throw Error('Tempo inválido');
  if(!this.current||this.done)return [];
  const a=M.byId[this.current.action],events=[];let left=dt*60;
  // 60 ticks/s, emit each event once per crossed cycle, even if frames are skipped.
  while(left>1e-9&&!this.done){
   const step=Math.min(a.duration-this.time,left),n=Math.min(a.duration,this.time+step);
   if(n===this.time&&step>0)break;
   events.push(...M.eventsBetween(a,this.time,n));left=Math.max(0,left-step);this.time=n;
   if(this.time>=a.duration){if(this.loop){this.time=0;}else this.done=true;}
  }
  return events;
 }
 frame(){
  if(!this.current)return null;
  let f=this.current.frames[0];for(const next of this.current.frames){if(next.tick>this.time)break;f=next;}return f;
 }
 draw(ctx,x,y,bodyHeight){
  const f=this.frame();if(!f||!Number.isFinite(bodyHeight)||bodyHeight<=0)return false;
  const img=this.images.get(f.file);if(!img)return false;
  // Uniform scale, common ground anchor; no individual limb scaling, mirroring or deformation.
  const scale=bodyHeight/f.bodyHeight;
  ctx.drawImage(img,f.x,f.y,f.w,f.h,x-f.anchorX*scale,y-f.anchorY*scale,f.w*scale,f.h*scale);return true;
 }
}
function coverage(manifest){
 const ready=validate(manifest,{candidate:true});
 let approved=0;for(const s of ready.values())try{validate({version:1,sequences:[s]});approved++;}catch{}
 return {required:M.actions.length*M.variants.length*M.directions.length,candidates:ready.size,approved};
}
const api={Player,validate,coverage};if(typeof module==='object'&&module.exports)module.exports=api;else root.VitralCharacterPlayer=api;
})(typeof window==='object'?window:globalThis);
