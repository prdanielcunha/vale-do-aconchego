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
const treeVariant=(x,y)=>{const n=((Math.imul(Math.floor(x),73856093)^Math.imul(Math.floor(y),19349663))>>>0)%10;return n===0?'flower':n===1||n===2?'vitral':null;};
const enabledFromSearch=s=>/(?:^|[?&])vitral=signature(?:&|$)/.test(s);
const core={views,slots,directionView,validatePiece,placement,resolvePieces,treeVariant,enabledFromSearch};
if(typeof module==='object'&&module.exports)module.exports=core;
if(!root||!root.document)return;
root.ValeSignatureCore=core;
const enabled=!/(?:^|[?&])vitral=legacy(?:&|$)/.test(root.location.search),images={},listeners=[];
function load(name,src,cb){const img=new root.Image();images[name]=img;img.onload=()=>{if(cb)cb();};img.src=src;}
const ready=k=>images[k]?.complete&&images[k].naturalWidth>0;
if(enabled){load('grass','./art-v2/pilot/grass-vitral-192.png',()=>{for(const cb of listeners.splice(0))cb();});load('flower','./art-v2/pilot/arvore-flor-branca.png');load('vitral','./art-v2/pilot/arvore-vitral.png');}
function ground(g,w,h){if(!enabled||!ready('grass'))return false;const pat=g.createPattern(images.grass,'repeat');if(!pat)return false;g.save();g.globalAlpha=.40;g.fillStyle=pat;g.fillRect(0,0,w,h);g.restore();return true;}
function onGroundReady(cb){if(enabled&&!ready('grass'))listeners.push(cb);}
function tree(g,sx,sy,w,h,x,y){const k=enabled&&treeVariant(x,y);if(!k||!ready(k))return false;const img=images[k],width=Math.min(w,h*img.naturalWidth/img.naturalHeight),height=width*img.naturalHeight/img.naturalWidth;g.drawImage(img,sx-width/2,sy-height,width,height);return true;}
function heroShadow(g,x,y,s){if(!enabled||!Number.isFinite(s)||s<=0)return false;g.save();g.translate(x,y);g.scale(23*s,7*s);const grad=g.createRadialGradient(0,0,0,0,0,1);grad.addColorStop(0,'#211c2e73');grad.addColorStop(.4,'#29253359');grad.addColorStop(1,'#29253300');g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore();return true;}
root.ValeSignature={enabled,ground,onGroundReady,tree,heroShadow};
})(typeof window==='object'?window:null);
