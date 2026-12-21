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

 // Authored outfit pieces over the base body: same class clothes on the
 // creation screen, in the world and on the gallery stage.
 const outfitRows={guard:0,rogue:1,ranger:2,mage:3,weaver:4};
 function drawOutfit(g,key,id){
   const im=window.ValeOutfitImage,row=outfitRows[id];
   if(!im?.complete||!im.naturalWidth||row===undefined)return false;
   const female=key.startsWith('luna'),side=key.endsWith('side'),back=key.endsWith('back');
   const view=side?1:back?2:0,cw=144,ch=176;
   const piece=(col,cx,top,width)=>{
     const h=width*ch/cw;
     g.drawImage(im,(col*3+view)*cw,row*ch,cw,ch,cx-width/2,top,width,h);
   };
   const cx=side?(female?80:78):(female?72:89),k=female?.9:1;
   if(side){
     piece(1,cx,206,82*k);            // pants
     piece(0,cx,124,94*k);            // chest
     piece(2,cx+10,280,66*k);         // boot
   }else{
     piece(1,cx,206,104*k);
     piece(0,cx,124,126*k);
     piece(2,cx-26*k,284,48*k);
     piece(2,cx+26*k,284,48*k);
   }
   return true;
 }
 function base(art,key,id,active,outfit,dual=false,attire=id){
   const k=refs[key];if(!gems[id]||!k)return art;
   const L=palette(attire,outfit);
   let versions=bases.get(art);if(!versions){versions=new Map();bases.set(art,versions);}
   const variant='outfit2/'+id+'/'+attire+(active?(dual?"/dual/":"/action/"):"/rest/")+String(outfit||outfitDefault);if(versions.has(variant))return versions.get(variant);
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
     const both=!!gems[id];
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
   const dressed=drawOutfit(g,key,attire);
   if(dressed)versions.set(variant,c);
   return c;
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
   sword:[850,0,86,159,36,130,114,.25],
   shield:[950,0,125,153,62,78,118,0],
   dagger:[872,165,89,132,67,31,100,-2.70],
   magic:[962,443,124,143,40,105,210,.59],
   book:[807,486,148,78,74,60,53,0],
   lantern:[857,585,238,148,104,75,170,1.0]
 };
 function loadEquipment(){
   if(!equipmentSheet&&typeof Image!=='undefined'){
     equipmentSheet=new Image();
     equipmentSheet.src='./art-v2/candidates/lote-01/02-cinco-classes-pecas.png';
   }
   return equipmentSheet;
 }
 function authored(g,name,p,angle,L){
   if(L.customWeapon&&name!=='shield'&&name!=='book')return false;
   const im=loadEquipment();if(!im?.complete||!im.naturalWidth)return false;
   const [x,y,w,h,ax,ay,extent,rotation]=equipmentArt[name],k=im.naturalWidth/1100,scale=extent/h;
   g.save();g.translate(...p);g.rotate(angle-rotation);
   // Isolate a single object even where adjacent art nearly touches the crop.
   const outline=name==='dagger'?[[929,167],[960,170],[958,192],[943,222],[935,244],[920,265],[880,293],[872,286],[891,260],[910,237],[910,218],[925,198]]:
      name==='magic'?[[1009,441],[1086,441],[1088,496],[1066,514],[1044,525],[1010,555],[991,584],[962,586],[963,562],[983,540],[997,508],[1002,490],[999,465]]:null;
   if(outline){g.beginPath();outline.forEach(([px,py],i)=>{const a=(px-x-ax)*scale,b=(py-y-ay)*scale;i?g.lineTo(a,b):g.moveTo(a,b);});g.closePath();g.clip();}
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
 function bowShape(g,p,pull,arrow,pointRight=true,angle=0,squeeze=1,L={},gripNock=null){
   g.save();g.translate(...p);g.rotate(angle);g.scale(squeeze,1.42);if(!pointRight)g.scale(-1,1);
   const t=-43,b=43,nock=gripNock||[-12-pull*29,-1];
   // Baked bowstring is excluded from the original item crop. The only
   // visible cord is the live one connecting the painted tips and draw hand.
   const im=loadEquipment();
   if(im?.complete&&im.naturalWidth&&!L.customWeapon){
     const k=im.naturalWidth/1100;
     g.save();g.translate(6,0);g.scale(.86,.86/1.42);g.rotate(.283);g.scale(-1,1);g.translate(-905,-384);
     const body=[[914,300],[950,300],[958,325],[940,344],[921,362],[911,380],[907,397],[909,412],[914,438],[917,452],[908,468],[883,472],[879,454],[889,445],[871,444],[866,425],[873,412],[865,404],[875,385],[884,382],[876,367],[880,352],[878,340],[901,329],[920,316]];
     g.beginPath();body.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.clip();
     g.drawImage(im,865*k,292*k,101*k,182*k,865,292,101,182);g.restore();
     line(g,[[-13,-45],nock,[-10,40]],'#fff1ce',1.65);
   }else{
     g.beginPath();g.moveTo(-11,t);g.bezierCurveTo(0,-36,13,-13,6,0);g.bezierCurveTo(13,14,0,36,-11,b);
     g.strokeStyle='#302b31';g.lineWidth=11;g.stroke();g.strokeStyle=L.wood||'#a16a42';g.lineWidth=7.9;g.stroke();
     g.strokeStyle=L.trim||'#ffd290';g.lineWidth=3;g.stroke();
     line(g,[[-11,t],nock,[-11,b]],'#fff1ce',1.65);
     poly(g,[[0,-9],[9,-8],[11,8],[3,10]],L.grip||'#805242','#301f2b',2);
   }
   if(arrow){
     line(g,[[nock[0]-6,nock[1]],[33,-1]],'#3b2829',3.3);
     line(g,[[nock[0]-5,nock[1]-1],[32,-2]],'#d7ab68',1.7);
     poly(g,[[29,-6],[41,-1],[29,5]],'#d2ece6','#55596c',2);
     poly(g,[[nock[0]-9,nock[1]-6],[nock[0]-2,nock[1]-1],[nock[0]-10,nock[1]+4],[nock[0]-15,nock[1]-1]],'#b5dfac','#4e7554',1.9);
   }
   g.restore();
 }
 function staff(g,p,angle,L,glow){
   if(authored(g,'magic',p,angle,L))return;
   g.save();g.translate(...p);g.rotate(angle);g.scale(1,1.7);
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
   g.save();g.translate(...p);g.rotate(angle);g.scale(1,1.65);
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
 // Stable anatomical ownership: physical right hand (sword, staff and
 // drawing hand) never changes during a clip, regardless of viewing angle.
 const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
 function actionPhase(cast){
   if(!cast)return {u:0,recover:1,peak:0,release:false};
   const r=Math.max(.001,cast.release||.14),d=Math.max(r+.001,cast.duration||.4),e=cast.elapsed||0;
   const u=Math.min(1,e/r),recover=e>r?ease((e-r)/(d-r)):0;
   return {u,recover,peak:e<r?ease(u):1-recover,release:e>=r};
 }
 function owner(key,dir){
   return key.endsWith('front')?'far':key.endsWith('back')?'near':dir==='left'?'far':'near';
 }
 function plan(key,id,cast,dir='right',walk=0){
   const k=refs[key],side=key.endsWith('side'),back=key.endsWith('back'),female=key.startsWith('luna');
   const right=owner(key,dir),left=right==='near'?'far':'near',a=actionPhase(cast),gesture=cast?.visualKind,t=a.peak;
   const shoulders={near:[...k.near],far:[...k.far]};
   if(side&&cast){const advancing=id==='ranger'&&gesture!=='stride'?left:id==='guard'&&gesture==='shield'?left:id==='mage'||id==='weaver'?right:null;if(advancing)shoulders[advancing][0]+=t*(id==='ranger'?18:id==='guard'?13:8);}
   const cap=(slot,p)=>{const S=shoulders[slot],dx=p[0]-S[0],dy=p[1]-S[1],dist=Math.hypot(dx,dy),max=side&&slot==='far'?(female?58:65):(female?70:79);return dist>max?[S[0]+dx*max/dist,S[1]+dy*max/dist]:p;};
   const rel=(slot,x,y)=>{const S=shoulders[slot];return cap(slot,[S[0]+x,S[1]+y]);};
   const outward=slot=>side?1:k[slot][0]>k.w/2?1:-1;
   const rest=(slot,dx=8,dy=59)=>rel(slot,(side?dx:outward(slot)*dx),dy+walk);
   const reach=(slot,x,y)=>rel(slot,side?x:outward(slot)*x,y);
   const move=(slot,ready,hit,resting)=>{
     if(!cast)return resting;
     if(a.release)return vMix(hit,resting,a.recover);
     return a.u<.35?vMix(resting,ready,ease(a.u/.35)):vMix(ready,hit,ease((a.u-.35)/.65));
   };
   const hand=(slot,p,object,angle,front=true,elbow=null)=>{
     const S=shoulders[slot];return {slot,socket:S,p:cap(slot,p),object,angle,front,elbow:elbow||[S[0]+(side?-9:outward(slot)*13),Math.max(S[1]+25,p[1]+13)]};
   };
   const hands={},add=v=>hands[v.slot]=v;
   let origin=null,raised=false,bow=null;
   if(id==='guard'){
     const shieldAction=['shield','guard-taunt','guard-ward'].includes(gesture);
     raised=shieldAction;
     // In profile the sword rests behind the shield's projected silhouette.
     // Use distinct depth planes as well as distinct grip coordinates.
     const p0=side?rel(right,-25,61+walk):rest(right,24,57);
     const q0=side?reach(left,49,47):reach(left,25,41);
     const swordReady=reach(right,side?-25:22,side?-29:15);
     const swordHit=reach(right,side?70:44,side?-29:13);
     // Retract the sword above the shield before dropping it to the hip;
     // a straight diagonal recovery would drag the sword grip behind the shield.
     const p=shieldAction?p0:side&&cast&&a.release
       ?a.recover<.5?vMix(swordHit,swordReady,ease(a.recover*2)):vMix(swordReady,p0,ease(a.recover*2-1))
       :move(right,swordReady,swordHit,p0);
     const shieldHit=gesture==='shield'?reach(left,side?63:45,side?27:21):gesture==='guard-taunt'?reach(left,side?54:27,side?24:6):reach(left,side?54:26,side?32:18);
     const q=shieldAction?move(left,reach(left,side?39:23,side?34:31),shieldHit,q0):q0;
     const idle=side?-2.82:outward(right)*2.82, strike=side?1.48:outward(right)*1.62;
     let swordAngle=idle;
     if(cast&&!shieldAction)swordAngle=a.release?mix(strike,idle,a.recover):a.u<.35?mix(idle,side?-1.0:outward(right)*.5,ease(a.u/.35)):mix(side?-1.0:outward(right)*.5,strike,ease((a.u-.35)/.65));
     // A distant upper arm lies behind the painted torso; only its exposed
     // cuff, grip and equipment are composited in front, beyond the silhouette.
     add(hand(right,p,'sword',swordAngle,true));
     add(hand(left,q,'shield',0,!side));
     origin=q;
     return {hands,origin,raised,p,q,e:hands[right].elbow,ef:hands[left].elbow,swordAngle,right,left};
   }
   if(id==='ranger'){
     const support=left,draw=right,angle=side?.02:back?-.92:.86,squeeze=side?1:.74;
     const s0=reach(support,side?38:13,49),d0=rest(draw,side?-18:5,63);
     const shot=cast&&gesture!=='stride';
     const centerOf=(p,ang)=>[p[0]-6*squeeze*Math.cos(ang),p[1]-6*squeeze*Math.sin(ang)];
     const target=reach(support,side?64:35,side?8:21);
     const held=shot?move(support,reach(support,side?42:23,22),target,s0):s0;
     const tilt=shot?mix(.18,angle,a.release?1-a.recover:ease(a.u/.35)):.18;
     const center=centerOf(held,tilt);
     const nockAt=(center,amount,ang)=>[center[0]+(-12-amount*29)*squeeze*Math.cos(ang)+1.42*Math.sin(ang),center[1]+(-12-amount*29)*squeeze*Math.sin(ang)-1.42*Math.cos(ang)];
     const tension=shot&&!a.release?ease((a.u-.30)/.70):0;
     const free=shot?(a.release?vMix([target[0]-54*squeeze,target[1]-3],d0,a.recover):vMix(d0,nockAt(center,tension,tilt),ease(a.u/.42))):d0;
     let drawGrip=cap(draw,free);
     const sep=Math.hypot(drawGrip[0]-held[0],drawGrip[1]-held[1]);
     if(sep<20){drawGrip=cap(draw,[drawGrip[0]-(side?1:outward(support))*(20-sep),drawGrip[1]+(20-sep)*.65]);}
     // Keep both elbows below the shoulder line except the real rearward
     // draw elbow, which points backward; let the hand remain at the nock.
     add(hand(support,held,'bow',tilt,!side||support==='near', [k[support][0]+(side?24:outward(support)*10),held[1]+21]));
     add(hand(draw,drawGrip,null,0,true,[k[draw][0]-(side?36:outward(draw)*18),k[draw][1]+26]));
     const engaged=!!shot&&!a.release&&a.u>=.42;
     const delta=[drawGrip[0]-center[0],drawGrip[1]-center[1]],co=Math.cos(tilt),si=Math.sin(tilt);
     const gripNock=engaged?[(delta[0]*co+delta[1]*si)/squeeze,(-delta[0]*si+delta[1]*co)/1.42]:null;
     bow={p:center,angle:tilt,squeeze,pull:tension,arrow:engaged,gripNock};
     origin=[center[0]+41*squeeze*Math.cos(tilt),center[1]+41*squeeze*Math.sin(tilt)];
     return {hands,bow,origin,right,left};
   }
   if(id==='rogue'){
     const striking=cast&&gesture!=='cloak';
     // The shadow skill uses the left dagger; the normal strike uses the
     // right. Investida extends both with a deliberately offset cross-cut.
     const attacking=gesture==='rogue-shadow'?left:right;
     for(const slot of [right,left]){
       const active=striking&&(slot===attacking||gesture==='rogue-dash');
       const p0=rest(slot,side?(slot==='near'?-21:29):23,slot==='near'?62:55);
       const ready=reach(slot,side?(slot==='near'?-14:33):24,slot==='near'?25:2);
       const hit=reach(slot,side?(slot==='near'?55:63):43,side?(slot==='near'?31:-12):slot===attacking?13:33);
       const p=active?move(slot,ready,hit,p0):p0;
       const idle=side?(slot==='near'?-2.72:2.72):outward(slot)*2.75;
       const angle=active?(a.release?mix(side?1.54:outward(slot)*1.58,idle,a.recover):mix(idle,side?1.54:outward(slot)*1.58,ease(a.u))):idle;
       add(hand(slot,p,'dagger',angle,true));
     }
     origin=hands[attacking].p;return {hands,origin,right,left};
   }
   const ritual=['arcane-pulse','arcane-barrier','weave-circle','weave-bond'].includes(gesture);
   const p0=reach(right,side?58:35,50);
   const p=move(right,reach(right,side?49:29,49),reach(right,side?67:39,ritual?34:39),p0);
   const tilt=cast?(ritual?mix(.24,.31,t):mix(.24,.43,t)):.24;
   const angle=side?tilt:outward(right)*(tilt+(id==='weaver'?.25:.10));
   add(hand(right,p,id==='mage'?'magic':'lantern',angle,true));
   const q0=id==='mage'?reach(left,side?-28:25,52):rest(left,side?-25:25,58);
   const q=id==='mage'?move(left,reach(left,side?-30:27,43),reach(left,side?-28:33,ritual?26:42),q0):
      move(left,reach(left,side?-30:24,35),reach(left,side?-31:35,ritual?8:27),q0);
   add(hand(left,q,id==='mage'?'book':null,0,true));
   origin=tip(id,p,angle);
   return {hands,origin,right,left};
 }
 // The emission position is transformed with the exact same crop and
 // handle anchor as the drawn staff/lantern, not a generic player's chest.
 function tip(id,p,angle){
   const name=id==='mage'?'magic':'lantern',spec=equipmentArt[name];
   const [x,y,w,h,ax,ay,extent,rotation]=spec,center=name==='magic'?[1046,471]:[1046,633],scale=extent/h;
   const dx=(center[0]-x-ax)*scale,dy=(center[1]-y-ay)*scale,theta=angle-rotation;
   return [p[0]+dx*Math.cos(theta)-dy*Math.sin(theta),p[1]+dx*Math.sin(theta)+dy*Math.cos(theta)];
 }
 function socket(id,gender,dir,cast,height){
   const key=(gender==='menina'?'luna':'hero')+'-'+(dir==='up'?'back':dir==='left'||dir==='right'?'side':'front');
   const k=refs[key],p=plan(key,id,cast,dir).origin;if(!p)return null;
   const u=height/340;return {x:(p[0]-k.w/2)*u*(dir==='left'?-1:1),y:(p[1]-340)*u};
 }
 function guardPose(key,cast,dir='right'){return plan(key,'guard',cast,dir);}
 function paint(g,w,h,o,key,id,layer='front',source,opposite){
   const k=refs[key];if(!k||!gems[id])return;
   const L=weaponPalette(id,o.equip?.weapon,o.outfit),side=key.endsWith('side'),back=key.endsWith('back'),u=h/340;
   const P=plan(key,id,o.cast,o.dir,o.moving&&!o.cast?Math.sin(o.walk||0)*3.7:0);
   g.save();if(o.dir==='left')g.scale(-1,1);g.translate(-w/2,-h);g.scale(u,u);
   function limb(H,part){
     const far=H.slot==='far',s=H.socket;
     if(far&&side){if(opposite)window.ValeOriginalLimbs?.draw(g,opposite,key.replace(/-side$/,'-front'),1,s,H.elbow,H.p,part,true);}
     else window.ValeOriginalLimbs?.draw(g,source,key,far?1:0,s,H.elbow,H.p,part);
   }
   if(id==='ranger'&&layer===(side||back?'front':'rear')){
     const cx=k.w*.5,q0=back?[cx+30,194]:side?[cx-34,177]:[cx-34,181];
     g.save();g.translate(...q0);g.rotate(back?.47:-.26);
     poly(g,[[-9,-39],[10,-40],[9,22],[1,28],[-7,24]],'#845a3b','#352f2b',3);
     for(let j=0;j<3;j++){line(g,[[j*5-6,-39],[j*5-5,-60-j*3]],'#f5d88f',2.1);poly(g,[[j*5-10,-59-j*3],[j*5-3,-56-j*3],[j*5-4,-67-j*3]],'#d6e69f','#4c6142',1.2);}
     g.restore();
   }
   const show=H=>H.front===(layer==='front');
   // One source arm and one rigid glove per anatomical owner. On the bow
   // the distant arm can sit behind the torso, but its grip is always above
   // the actual bow, which is drawn once in the front pass.
   if(id==='ranger'){
     const support=P.hands[P.left],draw=P.hands[P.right];
     if(show(support))limb(support,'limb');
     if(show(draw))limb(draw,'limb');
     if(layer==='front'){
       const b=P.bow;bowShape(g,b.p,b.pull,b.arrow,true,b.angle,b.squeeze,L,b.gripNock);
       limb(support,'hand');limb(draw,'hand');
     }
   }else{
     const drawOrder=[P.hands.far,P.hands.near].filter(Boolean);
     // A shield is in front of its own glove, never around the sword hand.
     // Draw the weapon hand first, the shield/its owner last.
     drawOrder.sort((a,b)=>Number(a.object==='shield')-Number(b.object==='shield'));
     for(const H of drawOrder){
       const hiddenArm=side&&H.slot==='far';
       if(hiddenArm&&id==='guard'&&H.object==='shield'){
         if(layer!=='rear')continue;
         limb(H,'limb');
       }else if(hiddenArm){
         if(layer!=='rear')continue;
         limb(H,'limb');
       }else{
         if(!show(H))continue;
         limb(H,'limb');
       }
       if(H.object==='shield'){limb(H,'hand');shield(g,H.p,L);continue;}
       if(H.object==='sword')steel(g,H.p,H.angle,L);
       else if(H.object==='dagger')dagger(g,H.p,H.angle,L);
       else if(H.object==='magic')staff(g,H.p,H.angle,L,phase(o.cast).draw);
       else if(H.object==='lantern')lantern(g,H.p,H.angle,L,phase(o.cast).draw);
       else if(H.object==='book')grimoire(g,H.p,L);
       limb(H,'hand');
     }
   }
   g.restore();
 }
 window.ValeClassArt={base,paint,phase,guardPose,plan,socket,weaponPalette};
})();

