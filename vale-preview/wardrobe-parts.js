/* Vale: modular appearance on the existing painted character renderer.
 * No new skeletal system, no moving equipment independently of the source limb.
 * Existing armor unlocks its visual pieces; appearance has no gameplay stats.
 */
(function(root){
'use strict';
const slots=['chest','shoulders','gloves','pants','boots','belt','cape'];
const labels={chest:'Peitoral / túnica',shoulders:'Ombreiras',gloves:'Luvas e braçadeiras',pants:'Calças / saia',boots:'Botas',belt:'Cinto',cape:'Capa / lenço'};
const allSlots=['head',...slots,'necklace','ringR','ringL','weaponR','weaponL','shield','back'];
const profile=(name,style,cloth,metal,leather,cape)=>Object.freeze({name,style,cloth,metal,leather,cape});
const profiles=Object.freeze({
 fazendeiro:profile('Fazendeiro','guard','#527a63','#caab73','#a48258','#a86538'),
 aventalColheita:profile('Colheita','weaver','#c88135','#edc67a','#805435','#ae552c'),
 couro:profile('Couro','rogue','#805737','#c8a273','#674831','#57394d'),
 armaduraCavaleiro:profile('Cavaleiro','guard','#365b8c','#b6ccda','#635648','#a9363e'),
 tunicaFloresta:profile('Floresta','ranger','#467448','#c3c787','#5a633e','#496b44'),
 manto:profile('Mago','mage','#7960a4','#c0a0df','#594a72','#6f4e99'),
 cristalArmadura:profile('Cristal','guard','#737dbb','#d0c7ef','#75688e','#7c65ab'),
 vesteAurora:profile('Veste Aurora','weaver','#ce9850','#fbe0a1','#8e5a36','#bf6747'),
 armaduraAurora:profile('Armadura Aurora','guard','#966c3b','#f4cb68','#705145','#b54442')
});
const own=(obj,k)=>Object.prototype.hasOwnProperty.call(obj||{},k);
function validArmor(key,catalog){
 return typeof key==='string'&&own(profiles,key)&&own(catalog,key)&&catalog[key].slot==='armor';
}
function sanitize(raw,owned,catalog){
 const safe={};for(const slot of slots){
  const k=raw?.[slot];if(validArmor(k,catalog)&&own(owned,k)&&owned[k])safe[slot]=k;
 }
 return safe;
}
function resolve(equipment,raw,owned,catalog){
 const base=validArmor(equipment?.armor,catalog)?equipment.armor:'fazendeiro';
 const overrides=sanitize(raw,owned,catalog);
 return Object.fromEntries(slots.map(s=>[s,overrides[s]||base]));
}
const classWeapons=Object.freeze({guard:['espada','espadaCristal'],rogue:['adaga','adagaQuartzo'],ranger:['arco','arcoFloresta'],mage:['cajado','cajadoAurora'],weaver:['cajado','cajadoAurora']});
function compatibleWeapon(id,key){return !id||!!classWeapons[id]?.includes(key)}
function chooseWeapon(id,desired,actual,owned,catalog){
 return compatibleWeapon(id,desired)&&own(catalog,desired)&&catalog[desired].slot==='weapon'&&own(owned,desired)&&owned[desired]?desired:actual;
}
function signature(parts){return slots.map(s=>parts?.[s]||'').join('|')}
function style(parts,fallback){return profiles[parts?.chest]?.style||fallback}
const hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
const parseCache=new Map();function rgb(s){if(!parseCache.has(s))parseCache.set(s,hex(s));return parseCache.get(s)}
// Slot bands follow the existing painted male/female anatomy; they classify
// existing clothing pixels only, not new geometry. Keep neck, hair, face, skin,
// cyan gems, transparent pixels and linework intact.
function partAt(key,w,h,x,y,r,g,b,a){
 if(a<40)return null;
 const Y=y*340/h,X=x/w, female=key.startsWith('luna'),side=key.endsWith('side');
 if(Y<(female?147:143))return null;
 const hi=Math.max(r,g,b),lo=Math.min(r,g,b),sat=hi-lo;
 if(hi<40||sat<16)return null;
 // Exclude skin and the auburn hair, also cyan crystal inlays.
 const skin=r>100&&r>g&&g>b&&g>r*.61&&b>r*.37&&r-b<110;
 const hair=r>g*1.22&&g>b*1.28&&Y<(female?178:151);
 const cyan=b>r+30&&g>r+25&&b-g<60;
 if(skin||hair||cyan)return null;
 const red=r>g*1.45&&r>b*1.28&&r>78;
 const gold=r>g&&g>b*1.26&&g>65&&r>105&&r-b>50;
 const cloth=(b>r+12||g>r+8||r>b+12)&&sat>20;
 if(!cloth&&!gold)return null;
 if(red)return ['cape','cape'];
 if(Y>= (female?292:286))return ['boots',gold?'metal':'cloth'];
 if(Y>= (female?251:258))return ['pants',gold?'metal':'leather'];
 // Front/back arms are lateral; profile near arm occupies the center in the original raster.
 const nearArm=side?(X>(female?.48:.37)&&X<(female?.79:.73)):X<.30||X>.70;
 if(nearArm&&Y>=(female?190:199))return ['gloves',gold?'metal':'cloth'];
 if(nearArm&&Y<(female?178:181))return ['shoulders',gold?'metal':'cloth'];
 if(!nearArm&&Y>=(female?199:207)&&Y<(female?218:230)&&gold)return ['belt','metal'];
 return ['chest',gold?'metal':'cloth'];
}
function recolorPixels(data,w,h,key,parts){
 if(data.length!==w*h*4)return data;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4,r=data[i],g=data[i+1],b=data[i+2];
  const match=partAt(key,w,h,x,y,r,g,b,data[i+3]);if(!match)continue;
  const prof=profiles[parts?.[match[0]]];if(!prof)continue;
  const target=rgb(prof[match[1]]);
  // Preserve painted local brightness, highlight, outline and source transparency.
  const luminance=.2126*r+.7152*g+.0722*b,light=Math.min(1.8,Math.max(.3,luminance/125));
  const blend=.74;
  for(let j=0;j<3;j++)data[i+j]=Math.round(data[i+j]*(1-blend)+Math.min(255,target[j]*light)*blend);
 }
 return data;
}
const bank=new WeakMap();
function tint(source,key,parts){
 if(!parts||!source||!source.width||!source.height)return source;
 const sig=key+'|'+signature(parts);
 let versions=bank.get(source);if(!versions){versions=new Map();bank.set(source,versions)}
 if(versions.has(sig))return versions.get(sig);
 const canvas=root.document.createElement('canvas');canvas.width=source.width;canvas.height=source.height;
 const g=canvas.getContext('2d',{willReadFrequently:true});g.drawImage(source,0,0);
 const px=g.getImageData(0,0,canvas.width,canvas.height);recolorPixels(px.data,canvas.width,canvas.height,key,parts);g.putImageData(px,0,0);
 // Limit variation memory while preserving cache across frames of the same outfit.
 if(versions.size>=24)versions.delete(versions.keys().next().value);
 versions.set(sig,canvas);return canvas;
}
// Reuse the already-authored legacy headwear artwork, at the painted rig's
// head anchor. The cap follows the same torso sway, not the foot swing.
function drawHeadwear(c,w,h,o,pose){
 const eq=o.equip;if(!eq||!eq.hat||eq.hat==='nenhum')return false;
 const scale=h/109,side=pose==='side',phase=o.walk||0;
 const sway=o.moving&&!o.dashing&&!side?Math.sin(phase)*w*.016:0;
 const drop=o.moving&&!o.dashing?.55*Math.cos(phase*2):0;
 const tGlobal=Number(o.walk)||0;
 c.save();c.translate(sway,drop);if(o.dir==='left')c.scale(-1,1);c.scale(scale,scale);
 if(side)c.translate(4.5,0);
  /* chapéus equipados por cima do cabelo */
  if(eq.hat==='chapeuPalha'){
    c.fillStyle='#f2d38a';c.beginPath();c.ellipse(0,-87,28,8.5,0,0,7);c.fill();
    c.fillStyle='#e8c268';c.beginPath();c.ellipse(0,-90,15.5,10.5,0,Math.PI,0);c.fill();
    c.fillStyle='#e2607e';c.fillRect(-15.5,-90,31,5);
  }else if(eq.hat==='capuz'){
    c.fillStyle='#2e7d4f';
    c.beginPath();c.moveTo(-19,-62);c.quadraticCurveTo(-22,-99,0,-101);
    c.quadraticCurveTo(22,-99,19,-62);c.lineTo(13,-66);c.quadraticCurveTo(15,-90,0,-91);
    c.quadraticCurveTo(-15,-90,-13,-66);c.closePath();c.fill();
    c.fillStyle='#ffd95e';c.beginPath();c.arc(0,-97,3.4,0,7);c.fill();
  }else if(eq.hat==='capaceteCristal'){
    c.fillStyle='#b9a7e8';
    c.beginPath();c.ellipse(0,-82,19,15.5,0,Math.PI,0);c.fill();
    c.fillRect(-19,-84,38,7);
    c.fillStyle='#e9d5ff';
    c.beginPath();c.moveTo(0,-114);c.lineTo(7,-93);c.lineTo(-7,-93);c.closePath();c.fill();
    c.fillStyle='#fff';c.font='900 11px Trebuchet MS';c.textAlign='center';
    c.fillText('✦',15,-93+Math.sin(tGlobal*3.6)*2);
  }else if(eq.hat==='elmoCavaleiro'){
    c.fillStyle='#aebfca';
    c.beginPath();c.ellipse(0,-82,19,15.5,0,Math.PI,0);c.fill();
    c.fillRect(-19,-84,38,7);
    c.fillStyle='#7f9bb3';c.fillRect(-3,-84,6,13);
    c.fillStyle='#e2604e';
    c.beginPath();c.moveTo(0,-97);c.quadraticCurveTo(-14,-106,-20,-96);
    c.quadraticCurveTo(-10,-94,0,-92);c.closePath();c.fill();
  }else if(eq.hat==='chapeuFesta'){
    c.save();c.translate(6,-92);c.rotate(0.22);
    c.fillStyle='#ff6fa5';
    c.beginPath();c.moveTo(-11,4);c.lineTo(0,-26);c.lineTo(11,4);c.closePath();c.fill();
    c.strokeStyle='#ffd95e';c.lineWidth=3;
    c.beginPath();c.moveTo(-7,-8);c.lineTo(7,-8);c.stroke();
    c.fillStyle='#ffd95e';c.beginPath();c.arc(0,-28,4.6,0,7);c.fill();
    c.restore();
  }else if(eq.hat==='coroaAurora'){
    c.fillStyle='#f5b921';
    c.beginPath();c.moveTo(-15,-84);c.lineTo(-15,-96);c.lineTo(-7,-88);c.lineTo(0,-100);
    c.lineTo(7,-88);c.lineTo(15,-96);c.lineTo(15,-84);c.closePath();c.fill();
    c.fillStyle='#ff6fa5';c.beginPath();c.arc(0,-88,3.2,0,7);c.fill();
    c.fillStyle='#38bdf8';c.beginPath();c.arc(-9,-87,2.4,0,7);c.fill();
    c.beginPath();c.arc(9,-87,2.4,0,7);c.fill();
    c.fillStyle='#fff3b0';c.font='900 11px Trebuchet MS';c.textAlign='center';
    c.fillText('✦',18,-98+Math.sin(tGlobal*3.6)*2);
  }else if(eq.hat==='coroaFlores'){
    var fcols=['#ff6fa5','#ffd95e','#c084fc','#ffffff','#ff8a5c'];
    for(var fi=0;fi<7;fi++){
      var fa=Math.PI*(0.08+fi*0.14);
      var fx3=Math.cos(fa)*17,fy3=-86-Math.sin(fa)*9.5;
      c.fillStyle=fcols[fi%5];
      for(var fk=0;fk<4;fk++){var fp=fk*Math.PI*2/4;
        c.beginPath();c.arc(fx3+Math.cos(fp)*3.4,fy3+Math.sin(fp)*3.4,2.9,0,7);c.fill();}
      c.fillStyle='#fff3b0';c.beginPath();c.arc(fx3,fy3,2.2,0,7);c.fill();
    }
  }

 c.restore();return true;
}
const api={slots,allSlots,labels,profiles,classWeapons,validArmor,sanitize,resolve,signature,style,compatibleWeapon,chooseWeapon,partAt,recolorPixels,tint,drawHeadwear};
if(typeof module==='object'&&module.exports)module.exports=api;else root.ValeWardrobeParts=api;
})(typeof window==='object'?window:globalThis);
