/* Vitral Signature — opt-in art pilot, no changes to game state. */
(function(root){
'use strict';
const views=Object.freeze(['front','back','left','right']);
const slots=Object.freeze(['head','shoulderLeft','shoulderRight','chest','underlayer','waist','legs','gloveLeft','gloveRight','bootLeft','bootRight','cape','mainHand','offHand','ringLeft','ringRight','neck','trinket']);
const directionView=d=>({up:'back',down:'front',left:'left',right:'right'}[d]||'front');
const point=p=>Array.isArray(p)&&p.length===2&&p.every(n=>Number.isFinite(n)&&n>=0&&n<=1);
function validatePiece(p,rig){
 const e=[];if(!p||typeof p!=='object')return ['missing piece'];
 if(!slots.includes(p.slot))e.push('unknown slot');
 if(!rig||p.rig!==rig)e.push('rig mismatch');
 if(p.status!=='approved')e.push('not approved');
 if(!['visible','accessory-hidden'].includes(p.visibility))e.push('unknown visibility');
 if(p.visibility!=='accessory-hidden'||!['ringLeft','ringRight','neck','trinket'].includes(p.slot)){
  for(const v of views){const f=p.views?.[v];if(!f||typeof f.src!=='string'||!f.src||!point(f.anchor)||!Number.isFinite(f.width)||f.width<=0||!Number.isFinite(f.height)||f.height<=0)e.push('invalid '+v);}
 }return e;
}
function placement(f,socket,scale=1){
 if(!f||!point(f.anchor)||!Array.isArray(socket)||socket.length!==2||!socket.every(Number.isFinite)||!Number.isFinite(scale)||scale<=0||!Number.isFinite(f.width)||f.width<=0||!Number.isFinite(f.height)||f.height<=0)return null;
 const w=f.width*scale,h=f.height*scale;return {x:socket[0]-f.anchor[0]*w,y:socket[1]-f.anchor[1]*h,w,h};
}
function resolvePieces(pieces,rig,dir){
 const selected=new Map(),rejected=[];
 for(const p of pieces||[]){const errors=validatePiece(p,rig);if(errors.length||selected.has(p.slot)){rejected.push({id:p?.id,errors:errors.length?errors:['duplicate slot']});continue;}selected.set(p.slot,p);}
 if(selected.get('mainHand')?.hands===2&&selected.has('offHand')){rejected.push({id:selected.get('offHand').id,errors:['two-handed weapon conflict']});selected.delete('offHand');}
 return {chosen:[...selected.values()].map(p=>({piece:p,frame:p.views?.[directionView(dir)]||null})),rejected};
}
// No unapproved tree variants in the playable art direction.
const treeVariant=()=>null;
const GRID=Object.freeze({dx:64,dy:54,origin:Object.freeze([58,35])});
const terrainEdgeColors=Object.freeze({dirt:['#e2c38b','#80613e'],stone:['#f7dfb4','#8d7259'],soil:['#c69767','#4d3029'],wetSoil:['#986d58','#392b33']});
const enabledFromSearch=s=>/(?:^|[?&])vitral=signature(?:&|$)/.test(s);
const core={views,slots,directionView,validatePiece,placement,resolvePieces,treeVariant,enabledFromSearch,GRID,terrainEdgeColors};
if(typeof module==='object'&&module.exports)module.exports=core;
if(!root||!root.document)return;
root.ValeSignatureCore=core;
const enabled=!/(?:^|[?&])vitral=legacy(?:&|$)/.test(root.location.search),images={},listeners=[];
function load(name,src,cb){const img=new root.Image();images[name]=img;img.onload=()=>{if(cb)cb();};img.src=src;}
const ready=k=>images[k]?.complete&&images[k].naturalWidth>0;
if(enabled)load('grass','./art-v2/pilot/grass-vitral-192.png',()=>{for(const cb of listeners.splice(0))cb();});
function ground(g,w,h){if(!enabled||!ready('grass'))return false;const pat=g.createPattern(images.grass,'repeat');if(!pat)return false;g.save();g.globalAlpha=.20;g.fillStyle=pat;g.fillRect(0,0,w,h);g.restore();return true;}
function onGroundReady(cb){if(enabled&&!ready('grass'))listeners.push(cb);}
function tileEdge(g,x,y,kind,w=GRID.dx-4,h=GRID.dy-4){if(!enabled||!terrainEdgeColors[kind])return false;const [light,dark]=terrainEdgeColors[kind],a=x-w/2,b=y-h/2;g.save();g.globalAlpha=.55;g.fillStyle=light;g.fillRect(a+3,b,w-6,1);g.fillRect(a,b+3,1,h-6);g.fillStyle=dark;g.fillRect(a+3,b+h-1,w-6,1);g.fillRect(a+w-1,b+3,1,h-6);g.restore();return true;}
function heroShadow(g,x,y,s){if(!enabled||!Number.isFinite(s)||s<=0)return false;g.save();g.translate(x,y);g.scale(23*s,7*s);const grad=g.createRadialGradient(0,0,0,0,0,1);grad.addColorStop(0,'#211c2e73');grad.addColorStop(.4,'#29253359');grad.addColorStop(1,'#29253300');g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore();return true;}
root.ValeSignature={enabled,ground,onGroundReady,tileEdge,heroShadow};
})(typeof window==='object'?window:null);
