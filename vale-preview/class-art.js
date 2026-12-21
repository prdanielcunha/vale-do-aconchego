/* Sprite-authored wardrobe and articulated, hand-anchored props.
   Coordinates are local to the six painted poses; game release remains authoritative. */
(() => {
 const gems={guard:'#f2d486',ranger:'#d3f3a4',rogue:'#f5add8',mage:'#e0bbff',weaver:'#c6fff0'};
 const dyes={rogue:{cloth:[70,45,85],cloak:[49,26,62]},ranger:{cloth:[73,105,61],cloak:[54,89,58]},mage:{cloth:[85,61,128],cloak:[72,37,113]},weaver:{cloth:[48,110,102],cloak:[41,119,106]}};
 const outfitDefault='#315ca0';
 const palette=(id,outfit)=>{
   const match=String(outfit||'').match(/^#([0-9a-f]{6})$/i);
   const old=(match?.[1]||outfitDefault.slice(1)).match(/../g).map(x=>parseInt(x,16));
   const rgb=dyes[id]?dyes[id].cloth.map((x,i)=>Math.round(.87*x+.13*old[i])):old;
   const tone=(mul,light)=>'rgb('+rgb.map(x=>Math.min(255,Math.round(x*mul+light))).join(',')+')';
   return {mid:tone(.72,15),shadow:tone(.52,11),light:tone(.60,104),dark:'#2e2437',gem:gems[id]||'#f4dc93'};
 };
 const masks={
  'hero-front':[
   [[126,147],[133,140],[145,146],[155,161],[163,173],[162,187],[169,200],[173,215],[177,228],[178,253],[163,266],[147,262],[140,252],[142,238],[144,222],[140,198],[136,180],[130,177]],
   [[50,144],[65,140],[70,148],[68,168],[60,186],[57,203],[54,217],[54,241],[51,252],[40,261],[27,256],[19,239],[19,222],[23,202],[31,185],[35,168],[42,154]]
  ],
  'hero-side':[
   [[57,147],[74,138],[92,145],[104,155],[106,178],[91,183],[89,198],[98,205],[109,222],[108,241],[103,257],[83,262],[66,256],[61,243],[61,223],[57,211],[62,193],[62,179],[55,170]]
  ],
  'hero-back':[
   [[128,148],[141,151],[149,163],[154,180],[161,199],[170,215],[174,238],[169,255],[157,262],[145,255],[140,242],[134,223],[133,208],[128,190]],
   [[39,149],[50,150],[52,161],[45,185],[42,204],[40,224],[39,244],[29,259],[17,256],[7,246],[4,229],[7,207],[17,188],[25,168]]
  ],
  'luna-front':[
   [[110,143],[121,145],[130,151],[137,166],[138,179],[145,191],[152,210],[156,229],[146,241],[133,246],[122,238],[119,223],[119,207],[113,185],[110,171]],
   [[45,146],[54,143],[62,148],[61,160],[55,181],[52,201],[50,224],[48,234],[39,241],[26,237],[18,224],[20,206],[24,188],[34,166]]
  ],
  'luna-side':[
   [[80,143],[91,138],[106,147],[119,156],[120,170],[113,185],[116,194],[122,212],[122,229],[116,242],[102,247],[89,242],[83,235],[82,214],[83,197],[80,182],[76,165]]
  ],
  'luna-back':[
   [[105,141],[118,146],[124,158],[128,175],[133,197],[140,211],[141,227],[134,242],[120,240],[109,232],[106,211],[104,190],[100,170]],
   [[38,141],[48,141],[48,155],[44,169],[39,187],[38,205],[34,222],[30,237],[17,241],[6,233],[3,221],[6,201],[13,182],[21,158]]
  ]
 };
 const refs={
 'hero-front':{w:178,near:[132,162],far:[53,164],crest:[40,166,10,24],sword:[[132,175],[150,175],[153,219],[139,239],[124,220],[123,191]]},
 'hero-side':{w:152,near:[81,162],far:[72,170],crest:[38,184,25,48],sword:[[100,168],[150,170],[147,234],[120,253],[100,218]]},
 'hero-back':{w:173,near:[130,154],far:[49,154],crest:[86,183,49,52]},
 'luna-front':{w:159,near:[113,157],far:[53,155],crest:[34,165,12,33]},
 'luna-side':{w:157,near:[96,164],far:[81,170],crest:[44,185,26,49]},
 'luna-back':{w:140,near:[108,152],far:[42,150],crest:[72,178,44,53]}
 };
 const bases=new WeakMap(), P=Math.PI;
 const mix=(a,b,u)=>a+(b-a)*u, vMix=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)];
 function poly(g,p,fill,stroke,width=2.7){
  g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();
  g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.lineJoin='round';g.stroke();}
 }
 function oval(g,x,y,w,h,color,edge,width=2){
  g.beginPath();g.ellipse(x,y,w,h,0,0,2*P);g.fillStyle=color;g.fill();
  if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke();}
 }
 function line(g,p,color,width){
  g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
  g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.stroke();
 }
 function removeDust(g,w,h){
   const pixels=g.getImageData(0,0,w,h),a=pixels.data;
   if(a.length!==w*h*4)return; // Canvas stubs have no pixel buffer.
   const visited=new Uint8Array(w*h),queue=new Int32Array(w*h);
   for(let i=0;i<w*h;i++){
     if(visited[i]||a[i*4+3]<32)continue;
     let head=0,end=1;queue[0]=i;visited[i]=1;
     for(;head<end;head++){
       const k=queue[head],x=k%w,y=k/w|0;
       const around=[x>0?k-1:-1,x<w-1?k+1:-1,y>0?k-w:-1,y<h-1?k+w:-1];
       for(const p of around)if(p>=0&&!visited[p]&&a[p*4+3]>=32){visited[p]=1;queue[end++]=p;}
     }
     if(end<34)for(let j=0;j<end;j++)a[queue[j]*4+3]=0;
   }
   g.putImageData(pixels,0,0);
 }
 // Tailored accessories use the same portrait coordinates as the painted cloth.
 function wardrobe(g,key,k,id,L){
   const side=key.endsWith('side'),back=key.endsWith('back'),n=k.near,f=k.far;
   const x=side?n[0]:k.w*.5,y=(n[1]+f[1])*.5;
   const coats={
     rogue:['#422d50','#241d2e','#715476','#dfa9b8'],
     ranger:['#405a43','#283b31','#78925d','#ecce91'],
     mage:['#554271','#332b4c','#8f72ae','#f0c1ff'],
     weaver:['#356761','#234643','#75a59a','#ebd6a5']
   };
   if(!coats[id])return;
   const [fabric,shade,fold,trim]=coats[id];
   const left=side?x-27:x-37,right=side?x+18:x+37;
   // Deliberately stop away from the face; the actual shoulder and original metal arm remain distinct.
   if(id==='rogue'){
     poly(g,[[left,y-3],[x-10,y-9],[right,y+6],[right-6,y+38],[x+9,y+57],[x-6,y+44],[left+7,y+53],[left+8,y+21]],fabric,shade,3);
     if(side){
       const q=key.startsWith('luna')?17:0;
       poly(g,[[x+3,y-28],[x+24-q*.22,y-22],[x+35-q*.18,y-19],[x+30-q*.15,y-9],[x+15,y-4],[x+2,y-11]],'#38253e','#241d2e',2.6);
       line(g,[[x+7,y-22],[x+23-q*.19,y-17],[x+28-q*.19,y-12]],'#835b7a',1.8);
     }
     poly(g,[[left+4,y+9],[x-2,y+12],[right-5,y+4],[x+14,y+21],[x-8,y+27]],fold,shade,2);
     line(g,[[left+9,y+10],[x-8,y+17],[x+10,y+12]],trim,2.3);
     poly(g,[[x+10,y+11],[x+17,y+17],[x+10,y+26],[x+5,y+20]],'#d5b6cb',shade,2);
   }else if(id==='ranger'){
     poly(g,[[left,y+1],[x+7,y-8],[right-2,y+2],[x+8,y+33],[x-10,y+27],[left+1,y+35]],fabric,shade,3);
     poly(g,[[left+7,y+4],[x+3,y-2],[x+9,y+4],[x-1,y+11],[left+10,y+27]],fold);
     line(g,[[left+6,y+18],[x-7,y+16],[x+4,y+7]],trim,2);
     for(const [dx,dy] of [[-15,13],[-8,10],[0,6]])poly(g,[[x+dx-6,y+dy],[x+dx,y+dy-5],[x+dx+5,y+dy],[x+dx,y+dy+5]],'#b5cc89',shade,1.4);
   }else{
     poly(g,[[left+7,y+12],[x-12,y+2],[x+11,y+2],[right-4,y+13],[x+10,y+43],[x+3,y+65],[x-3,y+63],[x-15,y+40]],fabric,shade,3);
     line(g,[[left+10,y+14],[x-12,y+17],[x,y+33],[x+13,y+15],[right-6,y+14]],trim,2.4);
     line(g,[[x,y+33],[x+3,y+58]],fold,4);
     poly(g,[[x,y+20],[x+9,y+29],[x,y+39],[x-8,y+29]],L.gem,shade,2.3);
   }
 }
 function dyeCostume(g,w,h,id){
   const pal=dyes[id];if(!pal)return;
   const pixels=g.getImageData(0,0,w,h),a=pixels.data;
   if(a.length!==w*h*4)return;
   for(let y=132;y<h;y++)for(let x=0;x<w;x++){
     const p=(y*w+x)*4,r=a[p],gg=a[p+1],b=a[p+2];if(a[p+3]<24)continue;
     const red=r>74&&gg<r*.45&&b<r*.45;
     const navy=y>151&&b>57&&b>gg+10&&b>r+15;
     if(!red&&!navy)continue;
     const rgb=red?pal.cloak:pal.cloth,l=red?r/170:b/111;
     for(let i=0;i<3;i++)a[p+i]=Math.min(255,rgb[i]*l*.91+a[p+i]*.09);
   }
   g.putImageData(pixels,0,0);
 }
 // The cape silhouette is anchored to the painted torso, not to the glove.
 // Fill only erased garment pixels behind the surviving original art.
 function repairGarment(g,key,L){
   const female=key.startsWith('luna'),back=key.endsWith('back'),front=key.endsWith('front');
   if(!back&&!front)return;
   g.save();g.globalCompositeOperation='destination-over';
   const p=back?(female?[[39,142],[53,134],[91,134],[109,145],[120,211],[129,250],[104,266],[75,271],[47,260],[12,250],[24,210]]:[[43,143],[61,136],[118,137],[136,152],[148,229],[161,261],[129,276],[90,281],[56,267],[12,264],[26,218]]):
      female?[[31,146],[49,150],[67,174],[51,213],[46,245],[23,265],[4,250],[12,213]]:[[37,149],[57,149],[75,177],[54,219],[45,253],[23,276],[2,260],[13,222]];
   poly(g,p,L.shadow,L.dark,3);
   g.restore();
 }
 function base(art,key,id,active,outfit,dual=false,attire=id){
   const k=refs[key];if(!gems[id]||!k)return art;
   const L=palette(attire,outfit);
   let versions=bases.get(art);if(!versions){versions=new Map();bases.set(art,versions);}
   const variant=id+'/'+attire+(active?(dual?"/dual/":"/action/"):"/rest/")+String(outfit||outfitDefault);if(versions.has(variant))return versions.get(variant);
   const c=document.createElement('canvas');c.width=art.width;c.height=art.height;
   const g=c.getContext('2d');g.drawImage(art,0,0);dyeCostume(g,c.width,c.height,attire);
   const [x,y,rx,ry]=k.crest;
   // Paint the class garment over the baked shield, preserving the face, legs and costume trim.
   if(key.endsWith('back')){
     poly(g,[[x-rx-4,y-26],[x-rx+12,y-43],[x-10,y-50],[x+15,y-46],[x+rx-9,y-39],[x+rx+4,y-19],[x+rx-4,y+28],[x+rx-2,y+51],[x+9,y+60],[x-17,y+56],[x-rx+2,y+50],[x-rx-5,y+15]],L.mid,L.dark,4);
     poly(g,[[x-19,y-44],[x+9,y-42],[x+19,y+49],[x+6,y+57],[x-18,y+53]],L.shadow);
     line(g,[[x-32,y-27],[x-25,y+6],[x-30,y+42]],L.light,3.5);
     line(g,[[x+23,y-35],[x+28,y+10],[x+34,y+39]],L.light,2);
     poly(g,[[x,y-22],[x+12,y-10],[x,y+5],[x-12,y-10]],L.gem,L.dark,3);
   }else if(key.endsWith('side')){
     poly(g,[[x+17,y-47],[x+24,y-33],[x+16,y+9],[x+8,y+42],[x-10,y+63],[x-rx-5,y+72],[x-rx-2,y+19],[x-rx-1,y-8],[x-18,y-33]],L.mid,L.dark,4);
     poly(g,[[x-3,y-36],[x+13,y-25],[x+2,y+21],[x-14,y+58],[x-24,y+63]],L.shadow);
     line(g,[[x-13,y-27],[x-20,y+5],[x-24,y+40]],L.light,3.3);
   }else{
     line(g,[[x+5,y-19],[x-2,y-6],[x-7,y+14]],L.dark,12);
     line(g,[[x+4,y-20],[x-2,y-6],[x-7,y+13]],L.mid,6);
   }
   wardrobe(g,key,k,attire,L);
   if(k.sword){
     if(key.endsWith('side')){
       // The hilt extends outside this pose; remove it rather than hiding it with another prop.
       g.save();g.globalCompositeOperation='destination-out';
       poly(g,[[119,162],[151,165],[152,250],[121,250],[115,226],[119,211]],'#000');
       g.restore();
     }else{
       poly(g,[[128,175],[140,179],[150,204],[147,218],[136,229],[126,212],[126,190]],L.shadow,'#3a3336',2);
       line(g,[[131,181],[135,194],[142,207]],L.light,2.2);
     }
   }
   if(active){
     // Clear the complete source limb, including the cream sleeve and gold cuff.
     g.save();g.globalCompositeOperation='destination-out';
     const parts=masks[key]||[];
     const both=(id==='ranger'&&dual)||id==='guard'||id==='mage'||id==='rogue';
     for(const p of (both?parts:parts.slice(0,1)))poly(g,p,'#000');
     // Remove the residual outer ink of the baked arms, including pixels
     // outside the sleeve polygons. The separately articulated arms own it now.
     if(key.endsWith('back')){
       const female=key.startsWith('luna'),w=k.w;
       if(both)poly(g,[[0,144],[female?36:42,144],[female?25:31,205],[female?12:16,242],[0,266]],'#000');
       poly(g,[[w,144],[female?109:131,144],[female?118:142,202],[female?130:158,246],[w,266]],'#000');
     }
     g.restore();
     // Reconstruct the fabric under the old arm so cutting a low hand never cuts a hole in the torso.
     repairGarment(g,key,L);
     if(key.endsWith('side')){
       const d=key.startsWith('luna')?16:0;
       g.save();g.globalCompositeOperation='destination-over';g.translate(d,0);
       poly(g,[[66,153],[87,148],[104,160],[113,182],[111,208],[113,231],[109,256],[88,256],[76,261],[66,249],[60,226],[62,199],[61,177]],L.mid,L.dark,4.5);
       g.globalCompositeOperation='source-atop';
       line(g,[[68,199],[80,199],[96,201],[110,200]],'#62423d',10);
       line(g,[[68,248],[81,252],[103,252],[110,246]],'#d7a35b',3.6);
       g.restore();
     }
   }
   if(active)removeDust(g,c.width,c.height);
   versions.set(variant,c);return c;
 }
 // Same original grip, blade outline and animation; owned upgrade changes material.
 function weaponPalette(id,key,outfit){
   const L=palette(id,outfit);
   const variants={espadaCristal:{blade:'#a68ce2',edge:'#7656ba',bladeLight:'#f5e7ff',weaponGem:'#e6c5ff'},adagaQuartzo:{blade:'#a077cb',bladeLight:'#f2d9ff',weaponGem:'#bba0ff'},arcoFloresta:{wood:'#547749',trim:'#c7e9a5',grip:'#41633d'},cajadoAurora:{wood:'#c69a43',trim:'#ffe1a2',gem:'#fff1ab'}};
   return {...L,...variants[key],customWeapon:!!variants[key]};
 }
 // Original class equipment sheet already contains a transparent alpha
 // channel. Crop the separate authored objects rather than drawing new
 // silhouettes. Gameplay upgrades retain their own palette until their
 // individual painted variants are available.
 let equipmentSheet;
 const equipmentArt={
   sword:[850,0,86,159,27,137,114,.25],
   shield:[950,0,125,153,62,78,90,0],
   dagger:[872,165,89,132,67,31,69,-2.70],
   magic:[958,435,134,148,43,102,121,.68],
   book:[807,486,148,78,74,60,53,0],
   lantern:[857,585,238,148,104,75,118,1.0]
 };
 function authored(g,name,p,angle,L){
   if(L.customWeapon&&name!=='shield'&&name!=='book')return false;
   if(!equipmentSheet&&typeof Image!=='undefined'){
     equipmentSheet=new Image();
     equipmentSheet.src='./art-v2/candidates/lote-01/02-cinco-classes-pecas.png';
   }
   const im=equipmentSheet;if(!im?.complete||!im.naturalWidth)return false;
   const [x,y,w,h,ax,ay,extent,rotation]=equipmentArt[name],k=im.naturalWidth/1100,scale=extent/h;
   g.save();g.translate(...p);g.rotate(angle-rotation);
   g.drawImage(im,x*k,y*k,w*k,h*k,-ax*scale,-ay*scale,w*scale,extent);
   g.restore();return true;
 }
 function steel(g,p,angle,L){
   if(authored(g,'sword',p,angle,L))return;
   g.save();g.translate(...p);g.rotate(angle);
   poly(g,[[-4,18],[-5,-9],[5,-9],[5,18],[0,24]],'#936849',L.dark,2.7);
   for(let j=0;j<3;j++)line(g,[[-3,7+4*j],[3,5+4*j]],'#edbf84',1.5);
   poly(g,[[-18,-9],[-13,-19],[-5,-16],[0,-20],[6,-16],[14,-19],[19,-10],[10,-7],[-10,-7]],'#d9a55c',L.dark,2.9);
   poly(g,[[-9,-17],[-10,-78],[-6,-99],[0,-114],[8,-96],[12,-77],[10,-18]],L.blade||'#8bb8cc',L.dark,3.1);
   poly(g,[[0,-109],[0,-25],[-7,-21],[-7,-77],[-4,-97]],L.bladeLight||'#f0fcfa');
   poly(g,[[1,-108],[8,-94],[10,-77],[8,-22],[1,-25]],L.edge||'#6d97b6');
   poly(g,[[0,-53],[6,-42],[0,-23],[-6,-41]],L.weaponGem||'#a5e9e5','#578b9c',1.9);
   poly(g,[[0,-19],[6,-12],[0,-7],[-6,-12]],'#baf7e8','#8b6547',1.7);
   g.restore();
 }
 function shield(g,p,L){
   if(authored(g,'shield',p,0,L))return;
   g.save();g.translate(...p);
   const shape=[[-19,-25],[19,-25],[24,-17],[23,8],[14,21],[0,30],[-16,19],[-24,7],[-24,-17]];
   poly(g,shape,'#dfad5f',L.dark,3.4);
   poly(g,shape.map(([x,y])=>[x*.80,y*.80]),'#32678e','#7f533b',2);
   poly(g,[[0,-17],[11,0],[0,17],[-10,0]],'#efcc7d','#664541',2);
   poly(g,[[0,-14],[8,0],[0,7],[-6,0]],'#b4f2ed');
   line(g,[[-18,-19],[-20,-2],[-16,8]],'#ffefbd',2);
   g.restore();
 }
 function bowShape(g,p,pull,arrow,pointRight=true,angle=0,squeeze=1,L={}){
   g.save();g.translate(...p);g.rotate(angle);g.scale(squeeze,1.24);if(!pointRight)g.scale(-1,1);
   const t=-43,b=43,nock=[-12-pull*29,-1];
   g.beginPath();g.moveTo(-11,t);g.bezierCurveTo(0,-36,13,-13,6,0);g.bezierCurveTo(13,14,0,36,-11,b);
   g.strokeStyle='#302b31';g.lineWidth=9;g.stroke();g.strokeStyle=L.wood||'#a16a42';g.lineWidth=5.9;g.stroke();
   g.strokeStyle=L.trim||'#ffd290';g.lineWidth=2.5;g.stroke();
   line(g,[[-11,t],nock,[-11,b]],'#fff1ce',1.65);
   poly(g,[[0,-9],[9,-8],[11,8],[3,10]],L.grip||'#805242','#301f2b',2);
   if(arrow){
     line(g,[[nock[0]-6,-1],[33,-1]],'#3b2829',3.3);
     line(g,[[nock[0]-5,-2],[32,-2]],'#d7ab68',1.7);
     poly(g,[[29,-6],[41,-1],[29,5]],'#d2ece6','#55596c',2);
     poly(g,[[nock[0]-9,-7],[nock[0]-2,-2],[nock[0]-10,3],[nock[0]-15,-2]],'#b5dfac','#4e7554',1.9);
   }
   g.restore();
 }
 function staff(g,p,angle,L,glow){
   if(authored(g,'magic',p,angle,L))return;
   g.save();g.translate(...p);g.rotate(angle);
   poly(g,[[-4,49],[-4,-43],[4,-45],[4,49],[0,57]],L.wood||'#99664a','#362b37',3);
   line(g,[[1,-29],[1,48]],L.trim||'#d5a56e',2);
   poly(g,[[-9,-40],[0,-54],[12,-42],[8,-26],[-7,-25]],'#ad8853','#443641',3);
   poly(g,[[-6,-47],[1,-62],[11,-51],[8,-41],[0,-35],[-7,-41]],L.gem,L.dark,2.7);
   poly(g,[[1,-59],[8,-51],[0,-44],[-5,-47]],'#f0f9ed');
   if(glow>0){g.globalAlpha=.63*glow;oval(g,1,-48,14,14,L.gem);g.globalAlpha=1;}
   g.restore();
 }
 function dagger(g,p,angle,L){
   if(authored(g,'dagger',p,angle,L))return;
   g.save();g.translate(...p);g.rotate(angle);
   poly(g,[[-4,14],[-5,-11],[4,-11],[4,13],[0,18]],'#704f65','#2b2235',2.6);
   line(g,[[-3,5],[3,1],[-3,0],[3,-5]],'#bc93a8',1.8);
   poly(g,[[-11,-8],[-15,-16],[-6,-14],[2,-19],[9,-13],[13,-14],[9,-7]],'#b38bae','#2b2235',2.8);
   poly(g,[[-6,-14],[-9,-30],[-5,-46],[10,-62],[19,-67],[11,-50],[6,-28],[5,-15]],L.blade||'#9a9bc5','#30223b',3.1);
   poly(g,[[19,-67],[7,-47],[1,-29],[2,-17],[-5,-20],[-5,-31],[-1,-47]],L.bladeLight||'#eadbeb');
   line(g,[[4,-27],[6,-39],[11,-50]],'#ef9ed5',1.9);
   poly(g,[[0,-16],[5,-11],[0,-7],[-5,-11]],L.weaponGem||'#ffc9de','#5f3e5e',1.6);
   g.restore();
 }
 function grimoire(g,p,L){
   if(authored(g,'book',p,0,L))return;
   g.save();g.translate(...p);g.rotate(-.12);
   poly(g,[[-24,-17],[-6,-20],[0,-15],[7,-20],[24,-17],[23,13],[6,12],[0,17],[-7,12],[-24,13]],L.shadow,L.dark,2.5);
   poly(g,[[-21,-14],[-7,-17],[0,-11],[0,13],[-7,8],[-21,9]],'#f0dfae',L.dark,1.2);
   poly(g,[[0,-11],[7,-17],[21,-14],[20,9],[7,8],[0,13]],'#f8eac9',L.dark,1.2);
   for(let j=0;j<3;j++){line(g,[[-16,-8+j*5],[-5,-6+j*5]],'#9a795b',1.3);line(g,[[5,-6+j*5],[16,-8+j*5]],'#9a795b',1.3);}
   g.restore();
 }
 function lantern(g,p,angle,L,glow){
   if(authored(g,'lantern',p,angle,L))return;
   g.save();g.translate(...p);g.rotate(angle);
   line(g,[[0,35],[0,-32]],L.dark,7);line(g,[[0,34],[0,-32]],L.trim||'#ddbe79',4);
   poly(g,[[-10,-34],[0,-48],[10,-34],[14,-15],[0,-7],[-14,-15]],'#416b65',L.dark,2.8);
   poly(g,[[-8,-31],[0,-39],[8,-31],[9,-18],[0,-13],[-9,-18]],L.gem,L.dark,1.8);
   if(glow){g.globalAlpha=.5*glow;oval(g,0,-25,18,18,L.gem);}
   g.restore();
 }
 function phase(cast){
   if(!cast)return {draw:0,follow:0,active:false};
   const e=cast.elapsed||0, release=Math.max(.001,cast.release||.14),d=cast.duration||.4;
   const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>x*x*(3-2*x);
   const follow=e>release?ease(clamp((e-release)/(d-release))):0;
   const pull=e<release?ease(e/release):Math.max(0,1-(e-release)/.035);
   return {draw:e<release?pull:1-follow,pull,follow,active:true,shot:e>=release};
 }
 // Independent ownership and attack poses for the shield and sword.
 function guardPose(key,cast){
   const k=refs[key],n=k.near,f=k.far,side=key.endsWith('side'),m=phase(cast),t=m.draw;
   const raised=['shield','guard-taunt','guard-ward'].includes(cast?.visualKind);
   const impact=cast?.visualKind==='shield';
   const p=raised?[n[0]+4,n[1]+48]:[n[0]+14+t*29,n[1]+40-t*39+m.follow*19];
   const q=raised?(side?[f[0]+24+t*(impact?42:17),f[1]+31-t*44]:[f[0]-5-t*(impact?19:9),f[1]+38-t*43]):[f[0]-5+t*10,f[1]+38-t*17];
   const e=[n[0]+9,p[1]+13],ef=[f[0]-8,f[1]+25];
   return {p,q,e,ef,raised,swordAngle:raised?2.91:m.active?-.62+t*.21+m.follow*1.94:side?.49:.63};
 }
 function paint(g,w,h,o,key,id,layer='front',source,opposite){
   const k=refs[key];if(!k||!gems[id])return;const L=weaponPalette(id,o.equip?.weapon,o.outfit);
   
   const pose=key.split('-').at(-1),mirror=o.dir==='left',u=h/340,m=phase(o.cast),t=m.draw;
   const moving=o.moving&&!o.cast;
   g.save();if(mirror)g.scale(-1,1);g.translate(-w/2,-h);g.scale(u,u);
   const n=k.near,f=k.far,cx=k.w*.5,side=pose==='side',back=pose==='back';
   const bob=moving?Math.sin(o.walk||0)*3.7:0;
   const limb=(a,b,c,far=false,part='limb')=>{
     // The profile sprite only has one painted arm. Its opposite is taken
     // from the same hero's frontal art, never from the bow hand's crop.
     if(far&&side){
       if(opposite) return window.ValeOriginalLimbs?.draw(g,opposite,key.replace(/-side$/,'-front'),1,a,b,c,part,true);
       return false;
     }
     return window.ValeOriginalLimbs?.draw(g,source,key,far?1:0,a,b,c,part);
   };
   const hand=(p,a,b,far=false)=>limb(a,b,p,far,'hand');
   // Rear resting pose already contains both painted arms. Do not cut and
   // reassemble them merely to show a held item: use the original wrist anchors.
   if(back&&!m.active&&id!=='ranger'){
     const grips=key.startsWith('luna')?[[128,221],[17,221]]:[[156,242],[19,242]];
     if(layer==='front'){
       if(id==='guard'){shield(g,grips[1],L);steel(g,grips[0],.24,L);}
       else if(id==='rogue'){dagger(g,grips[0],2.82,L);dagger(g,grips[1],-2.82,L);}
       else if(id==='mage'){staff(g,grips[0],.10,L,0);grimoire(g,grips[1],L);}
       else lantern(g,grips[0],.1,L,0);
     }
     g.restore();return;
   }
   if(id==='guard'){
     const G=guardPose(key,o.cast);
     const {p,q,e,ef,raised,swordAngle}=G;
     const shieldFront=raised||(!side&&!back);
     // Each arm owns exactly one glove. During a shield action the shield
     // crosses in front of the body, while the sword stays lowered.
     if(layer==='rear'){
       if(!shieldFront){limb(f,ef,q,true);hand(q,f,ef,true);shield(g,q,L);}
     }else{
       limb(n,e,p);steel(g,p,swordAngle,L);hand(p,n,e);
       if(shieldFront){limb(f,ef,q,true);hand(q,f,ef,true);shield(g,q,L);}
     }
   }else if(id==='ranger'){
     const q0=pose==='back'?[cx+30,194]:pose==='side'?[cx-34,177]:[cx-34,181];
     if(layer==='front'){
       g.save();g.translate(...q0);g.rotate(pose==='back'?.47:-.26);
       poly(g,[[-9,-39],[10,-40],[9,22],[1,28],[-7,24]],'#845a3b','#352f2b',3);
       poly(g,[[-7,-36],[8,-37],[6,18],[-3,22]],'#9f754b','#604c39',2);
       for(let j=0;j<3;j++){line(g,[[j*5-6,-39],[j*5-5,-60-j*3]],'#f5d88f',2.1);poly(g,[[j*5-10,-59-j*3],[j*5-3,-56-j*3],[j*5-4,-67-j*3]],'#d6e69f','#4c6142',1.2);}
       line(g,[[-8,-33],[8,-33]],'#ead395',3);line(g,[[-7,11],[7,11]],'#e0b77b',2);
       g.restore();
     }
     if(!m.active||o.cast?.visualKind==='stride'){
       if(layer==='rear'){g.restore();return;}
       if(pose==='back') bowShape(g,[q0[0]-18,q0[1]+5+bob],0,false,true,-.47,.88,L);
       else{
         const p=[n[0]+21,n[1]+70+bob],e=[n[0]-2,p[1]-19];
         limb(n,e,p);bowShape(g,p,0,false,true,.27,.91,L);hand(p,n,e);
       }
     }else{
       const angle=side?.03:back?-.85:.63,squeeze=side?1:.74;
       const target=side?[k.w+7,153]:back?[cx+40,145]:[cx+52,182];
       const p=vMix([n[0]+13,210],target,Math.max(t,.64*(1-m.follow)));
       const pull=m.pull;
       const stringLocal=(-12-pull*29)*squeeze;
       const bowPoint=(x,y)=>[p[0]+x*Math.cos(angle)-y*Math.sin(angle),p[1]+x*Math.sin(angle)+y*Math.cos(angle)];
       const string=bowPoint(Math.min(-23*squeeze,stringLocal),-1);
       // Nock with the free hand; after release it follows through toward the
       // shoulder, not through the bow grip. Both anchors share bow rotation.
       const pulled=m.shot?bowPoint((-44-6*m.follow)*squeeze,-1+7*m.follow):string;
       const rearElbow=[mix(f[0],pulled[0],.30)-18,pulled[1]+19];
       if(side){
         const support=bowPoint(4*squeeze,0),supportElbow=[mix(f[0],support[0],.5),support[1]+15];
         const drawElbow=[n[0]-24,pulled[1]+15];
         if(layer==='rear')limb(f,supportElbow,support,true);
         else{
           limb(n,drawElbow,pulled);
           bowShape(g,p,pull,!m.shot,true,angle,squeeze,L);
           hand(support,f,supportElbow,true);hand(pulled,n,drawElbow);
         }
       }else if(layer==='rear'){
         if(side||back)limb(f,rearElbow,pulled,true);
       }else{
         if(!side&&!back)limb(f,rearElbow,pulled,true);
         const elbow=[mix(n[0],p[0],.49),p[1]+(1-t)*11+12];
         limb(n,elbow,bowPoint(4*squeeze,0));
         bowShape(g,p,pull,!m.shot,true,angle,squeeze,L);
         hand(pulled,f,rearElbow,true);hand(bowPoint(4*squeeze,0),n,elbow);
       }

     }
   }else if(id==='rogue'){
     const q=[f[0]-9-t*15,f[1]+48-t*18],ef=[f[0]-12,q[1]-10];
     if(layer==='rear'){
       if(side||back){limb(f,ef,q,true);dagger(g,q,-2.75,L);hand(q,f,ef,true);}
       g.restore();return;
     }
     if(!side&&!back){limb(f,ef,q,true);dagger(g,q,-2.75,L);hand(q,f,ef,true);}
     const striking=m.active&&o.cast?.visualKind!=='cloak';
     const p=striking?[n[0]+14+t*38+m.follow*12,n[1]+42-t*24]:[n[0]+5,n[1]+61+bob];
     const e=[n[0]+6,p[1]+13];
     limb(n,e,p);dagger(g,p,striking?(-.48+t*1.65+m.follow*1.15):2.82,L);hand(p,n,e);
   }else{
     const ritual=['arcane-pulse','arcane-barrier','weave-circle','weave-bond'].includes(o.cast?.visualKind);
     const q=[f[0]-(ritual?3:18)-t*(ritual?0:8),f[1]+45-t*(ritual?24:19)],ef=[f[0]-14,q[1]+7];
     const bookFront=id==='mage'&&(ritual||(!side&&!back));
     if(layer==='rear'){
       if(id==='mage'&&!bookFront){limb(f,ef,q,true);grimoire(g,q,L);hand(q,f,ef,true);}
       g.restore();return;
     }
     if(bookFront){limb(f,ef,q,true);grimoire(g,q,L);hand(q,f,ef,true);}
     const p=m.active?[n[0]+9+t*(ritual?35:29),n[1]+47-t*(ritual?26:31)]:[n[0]+10,n[1]+57+bob];
     const e=[n[0]+4,p[1]+12];
     limb(n,e,p);(id==='weaver'?lantern:staff)(g,p,m.active?(ritual?.05:.16+t*.79-m.follow*.46):.10,L,m.active?t:0);hand(p,n,e);
   }
   g.restore();
 }
 window.ValeClassArt={base,paint,phase,guardPose,weaponPalette};
})();

