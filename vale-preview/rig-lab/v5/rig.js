/* Paper-doll compositor. The original body is immutable. No mesh, FK, IK, body scaling or redrawing. */
(function(global){'use strict';
const DIRECTIONS=['front','right','back','left'];
const CHARACTERS=['kael','luna'];
const SLOTS=['cape','pants','bootsR','bootsL','chest','shoulderR','shoulderL','gloveR','gloveL','belt','necklace','ringR','ringL','head','weaponR','weaponL'];
const LABEL={cape:'Capa',pants:'Calças / saia',bootsR:'Bota direita',bootsL:'Bota esquerda',chest:'Peitoral',shoulderR:'Ombro direito',shoulderL:'Ombro esquerdo',gloveR:'Luva direita',gloveL:'Luva esquerda',belt:'Cinto',necklace:'Colar',ringR:'Anel direito',ringL:'Anel esquerdo',head:'Capuz / tiara',weaponR:'Mão direita',weaponL:'Mão esquerda'};
const FRAMES={
 kael:{front:{center:300,foot:476,chest:[252,211,96,105],shoulderR:[231,218,58,55],shoulderL:[311,218,58,55],pants:[231,296,138,128],bootsR:[216,405,64,73],bootsL:[319,405,64,73],necklace:[286,219,30,42],ringR:[176,307,12,12],ringL:[410,307,12,12]},
 right:{center:262,foot:473,chest:[222,211,76,102],shoulderR:[215,216,58,61],shoulderL:[215,216,58,61],arm:[[225,215],[240,215],[255,225],[257,238],[250,255],[245,267],[244,285],[253,303],[255,326],[247,344],[230,345],[214,336],[201,322],[203,305],[215,287],[220,266],[220,244],[220,226]]},
 back:{center:209,foot:473,chest:[162,211,95,104],shoulderR:[220,217,58,55],shoulderL:[139,217,58,55]}},
 luna:{front:{center:293,foot:498,chest:[247,216,92,103],shoulderR:[225,219,58,55],shoulderL:[303,219,58,55],pants:[222,305,144,135],bootsR:[208,428,64,72],bootsL:[318,428,64,72],necklace:[279,223,30,42],ringR:[165,319,12,12],ringL:[413,319,12,12],hair:[[0,0],[512,0],[512,239],[421,242],[400,240],[374,239],[354,230],[342,218],[330,211],[320,210],[313,215],[274,211],[243,212],[226,217],[205,217],[0,215]]},
 right:{center:286,foot:495,chest:[251,215,76,103],shoulderR:[252,220,58,61],shoulderL:[252,220,58,61],arm:[[267,219],[284,219],[298,228],[300,242],[293,256],[287,269],[284,287],[288,305],[290,321],[284,339],[268,347],[253,342],[233,324],[233,312],[246,298],[253,282],[257,263],[257,245],[259,229]]},
 back:{center:210,foot:495,chest:[161,216,98,104],shoulderR:[222,220,58,55],shoulderL:[139,220,58,55],hair:[[0,0],[512,0],[512,208],[308,220],[277,212],[252,205],[235,211],[226,222],[219,236],[211,251],[201,265],[188,274],[168,277],[156,273],[149,265],[146,257],[129,248],[121,233],[0,225]]}}};
function frame(character,dir){const f=FRAMES[character][dir==='left'?'right':dir];if(dir!=='left')return f;const out={center:512-f.center,foot:f.foot};for(const [k,v] of Object.entries(f)){if(!Array.isArray(v))continue;out[k]=typeof v[0]==='number'?[512-v[0]-v[2],v[1],v[2],v[3]]:v.map(([x,y])=>[512-x,y]);}return out}
function empty(){return Object.fromEntries(SLOTS.map(s=>[s,'none']))}
function options(slot,dir){const front=dir==='front';if(slot==='chest'||slot.startsWith('shoulder'))return front?['guard','ranger','mage']:['guard'];if(front&&slot==='pants')return ['leather','mage'];if(front&&slot.startsWith('boots'))return ['guard','rogue','ranger','mage','healer'];if(front&&slot==='necklace')return ['necklace'];if(front&&slot.startsWith('ring'))return ['ring'];return []}
function assetKey(slot,id,dir){if(id==='none'||!options(slot,dir).includes(id))return null;if(slot==='chest')return id+'-chest-'+dir;if(slot.startsWith('shoulder'))return id+'-shoulder-'+dir;if(slot==='pants')return id+'-pants-front';if(slot.startsWith('boots'))return id+'-boots-front';return id+'-front'}
function path(ctx,points){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()}
function blit(ctx,img,r,mirror=false,src=null){const [x,y,w,h]=r;ctx.save();if(mirror){ctx.translate(x+w,y);ctx.scale(-1,1);if(src)ctx.drawImage(img,...src,0,0,w,h);else ctx.drawImage(img,0,0,w,h)}else if(src)ctx.drawImage(img,...src,x,y,w,h);else ctx.drawImage(img,x,y,w,h);ctx.restore()}
function render(ctx,images,character,dir,wardrobe,custom={},only='all'){
 const f=frame(character,dir),offset=[256-f.center,512-f.foot],base=images[character+'-'+(dir==='left'?'right':dir)],unavailable=[];
 ctx.clearRect(0,0,512,540);ctx.save();ctx.translate(...offset);
 const drawBase=()=>{if(dir==='left'){ctx.save();ctx.translate(512,0);ctx.scale(-1,1);ctx.drawImage(base,0,0);ctx.restore()}else ctx.drawImage(base,0,0)};
 const visibleRect=slot=>{let id=wardrobe[slot];return id==='custom'?custom[character+'|'+dir+'|'+slot]?.rect:(assetKey(slot,id,dir)&&f[slot])};
 const occlude=(points,slots)=>{if(!points)return;const rs=slots.map(visibleRect).filter(Boolean);if(!rs.length)return;ctx.save();path(ctx,points);ctx.clip();ctx.beginPath();for(const r of rs)ctx.rect(...r);ctx.clip();drawBase();ctx.restore()};
 const equip=slot=>{
  const id=wardrobe[slot];if(!id||id==='none')return;
  const customAsset=custom[character+'|'+dir+'|'+slot];
  if(id==='custom'){if(customAsset){if(only==='all'||only===slot)blit(ctx,customAsset.image,customAsset.rect)}else unavailable.push(slot);return}
  const key=assetKey(slot,id,dir),r=f[slot],img=images[key];
  if(!key||!r||!img){unavailable.push(slot);return}
  if(only!=='all'&&only!==slot)return;
  if(slot.startsWith('boots')){const left=slot==='bootsR',half=Math.floor(img.width/2);blit(ctx,img,r,false,[left?0:half,0,left?half:img.width-half,img.height]);return}
  const mirror=slot.startsWith('shoulder')&&((dir==='front'&&slot==='shoulderL')||(dir==='back'&&slot==='shoulderL'));
  blit(ctx,img,r,mirror)
 };
 // No invisible-view substitution: only the near pauldron is visible in strict profile.
 if(dir!=='back'&&only!=='base')equip('cape');
 if(only==='all'||only==='base')drawBase();
 if(only==='base'){ctx.restore();return unavailable}
 for(const s of ['pants','bootsR','bootsL','chest'])equip(s);
 if(dir==='back')equip('cape');
 if(only==='all'&&f.arm)occlude(f.arm,['chest']);
 if(dir==='right'){equip('shoulderR');}else if(dir==='left'){equip('shoulderL');}else{equip('shoulderR');equip('shoulderL')}
 for(const s of ['gloveR','gloveL','belt','necklace','ringR','ringL','weaponR','weaponL'])equip(s);
 if(only==='all'&&f.hair)occlude(f.hair,['chest','shoulderR','shoulderL']);
 equip('head');ctx.restore();return unavailable;
}
global.VitralWardrobe={DIRECTIONS,CHARACTERS,SLOTS,LABEL,FRAMES,frame,empty,options,assetKey,render};
})(typeof window!=='undefined'?window:globalThis);
