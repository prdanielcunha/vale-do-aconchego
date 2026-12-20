/* Stone, terraces and water use separate render layers so their motion and collision stay independent. */
(() => {
 const model=ValeTerrain,bridge=model.bridge;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const atlas={};for(const k of ['farmhouse','cliff','stall','bank-rocks','cottage','tree','rui-cabin']){
  const i=new Image();i.src='./assets/'+k+(k==='rui-cabin'?'.svg?v=12':'.webp');atlas[k]=i;
 }
 const ready=k=>atlas[k]?.complete&&atlas[k].naturalWidth>0;
 const im=(g,k,x,y,w,h,fallback)=>{
  if(!ready(k))k=fallback;if(!ready(k))return false;
  const img=atlas[k];g.drawImage(img,x-w/2,y-h,w,h);return true;
 };
 const palette=['#a6b66a','#759d61','#83a363','#acc873','#80a166','#b5bc72','#718f58','#96b873','#c5c893'];
 let roll=14309;
 const rnd=()=>((roll=roll*16807%2147483647)-1)/2147483646;
 function pts(g,path){
  g.beginPath();g.moveTo(...path[0]);for(let i=1;i<path.length;i++)g.lineTo(...path[i]);g.closePath();
 }
 function fill(g,path,col){pts(g,path);g.fillStyle=col;g.fill();}
 function ellipse(g,x,y,rx,ry,col,rad=0){g.beginPath();g.ellipse(x,y,rx,ry,rad,0,Math.PI*2);g.fillStyle=col;g.fill();}
 function line(g,p,c,w){g.beginPath();g.moveTo(...p[0]);for(let i=1;i<p.length;i++)g.lineTo(...p[i]);g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke();}

 const plan=ValeMap,riverRocks=plan.scenery().stones;
 const trees=plan.scenery().trees;
 const cliffs=ValeCover.cliffs;
 const decor=[
  [274,1811],[307,1846],[351,1918],[598,1916],[616,2110],[643,2243],[315,2264],[87,1903],[307,1900],[86,2190],[298,2229],
  [655,1923],[901,1950],[908,2189],[663,2237],[800,1830],[715,1721],[1028,1380],[1180,1388],[1400,1290],[1510,1350]
 ];
 function texture(g){
  const gg=g.createLinearGradient(130,945,1480,2560);
  for(const [i,c] of [[0,'#6d9e54'],[.24,'#97bd51'],[.47,'#abcd5d'],[.76,'#86ac53'],[1,'#6e9b56']])gg.addColorStop(i,c);
  g.fillStyle=gg;g.fillRect(0,0,WORLD.w,WORLD.h);
  // Larger light pools break repetition while keeping the playable foreground readable.
  for(const [x,y,r,color] of [[438,1811,600,'#ffeb8d7d'],[1215,1860,380,'#f7df8758'],[940,1300,480,'#8edc9461'],[622,2070,285,'#5691705e'],[340,1518,285,'#42766949'],[1290,1640,310,'#42745b68'],[2030,2040,490,'#4b855e76'],[1938,1230,500,'#aacb7d6b'],[400,550,638,'#42856268'],[1860,557,460,'#8fba7975'],[1530,2830,555,'#dbe58b7a']]){
    const glow=g.createRadialGradient(x,y,0,x,y,r);glow.addColorStop(0,color);glow.addColorStop(1,color.slice(0,-2)+'00');
    ellipse(g,x,y,r,r,glow);
  }
  // The footprint grid stays in the editor. Broad grass facets are offset and low contrast.
  let row=0;
  for(let y=-42;y<WORLD.h+48;y+=54,row++)for(let x=-105;x<WORLD.w+42;x+=73){
    const a=x+(row%2)*37,b=y+(rnd()-.5)*7,c=rnd();
    const tile=[[a,b],[a+73,b-3],[a+108,b+50],[a+31,b+54]];
    if(c<.52)fill(g,tile,c<.24?'#eef2aa35':'#3d765531');
    else fill(g,[tile[0],tile[1],tile[2]],c<.75?'#d0dc5d35':'#4b8d4c25');
    if(c>.56&&c<.8)line(g,[[a+39,b+53],[a+54,b+51],[a+68,b+52]],'#dce99030',.8);
    for(let k=0;k<13;k++){
      const u=rnd(),v=rnd(),xx=a+u*68+v*33,yy=b+v*47,q=.8+rnd()*2.6;
      ellipse(g,xx,yy,q*1.1,q*.42,k%2?'#fae99569':'#4e742a70',-.22);
      if(k%3===0)line(g,[[xx-3,yy-2],[xx,yy],[xx+2,yy-5],[xx+4,yy-4]],k%2?'#c8d970':'#678e3c',.95);
    }
  }
  for(let j=0;j<228;j++){
    const x=15+rnd()*(WORLD.w-30),y=15+rnd()*(WORLD.h-30);
    if((window.ValeFieldModel?.zone(x,y)>=0&&j%3)||!plan.accepts(x,y,12)||Math.hypot(x-arena.x,y-arena.y)<arena.r+8)continue;
    grassPatch(g,x,y,j%5);
  }
 }
 function bedInfo(t){
  return {l:t.x-37,r:t.x+(t.cols-1)*t.dx+37,n:t.y-32,s:t.y+(t.rows-1)*t.dy+29};
 }
 function terrace(g,t,i,open){
  const q=bedInfo(t),{l,r,n,s}=q;
  const shape=[[l+9,n],[r-9,n],[r,n+10],[r,s-6],[r-18,s+8],[l+12,s+8],[l,s-4],[l,n+6]];
  g.save();
  fill(g,shape.map(([x,y])=>[x+2,y+11]),'#34453066');
  fill(g,shape.map(([x,y])=>[x,y+15]),'#8a786b');
  for(let xx=l+4;xx<r-11;xx+=25){
    fill(g,[[xx,s-2],[xx+21,s-2],[xx+20,s+16],[xx-1,s+16]],'#aa9185');
    line(g,[[xx,s+10],[xx+19,s+8]],'#c1a894',2);
  }
  fill(g,shape,'#cfb88d');
  fill(g,[[l+7,n+6],[r-8,n+6],[r-7,s-9],[r-21,s+1],[l+15,s+1],[l+7,s-7]],open?'#715440':'#708b4b');
  for(let x=l+9,j=0;x<r-14;x+=22,j++){
   fill(g,[[x,s-3],[x+20,s-3],[x+20,s+6],[x,s+6]],j%2?'#e1c5a0':'#bda587');
   line(g,[[x,s-3],[x+17,s-3]],'#f4ddae',1);
  }
  for(let y=n+12;y<s-14;y+=18){
   fill(g,[[l,y],[l+7,y-4],[l+7,y+10],[l,y+13]],'#dec39a');
   fill(g,[[r-7,y-4],[r,y],[r,y+13],[r-7,y+9]],'#a99077');
  }
  if(open){
    for(let i=0;i<24;i++){
      const x=l+12+(i*41)%(r-l-25),y=n+11+(i*23)%(s-n-27);
      ellipse(g,x,y,2.2+i%4,1.5,i%2?'#b98657':'#472f2d',.22);
    }
  }
  if(!open){
   for(let c=0;c<41;c++){
    const x=l+21+(c*83)%(r-l-42),y=n+23+(c*57)%(s-n-44);
    ellipse(g,x,y,8+c%4*4,4+c%4*2,'#4a793d7b',c*.17);
    ellipse(g,x+2,y-3,6+c%3*3,4,'#a0b75e93',c*.1);
   }
  }
  g.restore();
  return q;
 }
 function label(g,x,y,text,accent=false){
  g.save();g.font='700 14px Georgia';g.textAlign='center';let w=g.measureText(text).width+23;
  g.fillStyle=accent?'#3c4231':'#213b47';rr(g,x-w/2,y-18,w,23,7);g.fill();
  g.strokeStyle='#d3b97f';g.lineWidth=1;g.stroke();
  g.fillStyle='#fff3ce';g.fillText(text,x,y-1);g.restore();
 }
 function grassPatch(g,x,y,seed){
  for(let j=0;j<11;j++){
   const z=j*2.399+seed,xx=x+Math.cos(z)*(8+j*2),yy=y+Math.sin(z)*(4+j),h=6+j%3*4;
   line(g,[[xx,yy],[xx+2,yy-h]],'#496d46',1.5);
   ellipse(g,xx-3,yy-4,6,2,'#648648',-.37);ellipse(g,xx+3,yy-6,5,2,'#a3b963',.32);
   if(j<9){
    const p=j%2?'#faebcf':'#aa88c2';
    for(let k=0;k<4;k++)ellipse(g,xx+2+3*Math.cos(k*1.57),yy-h+2.8*Math.sin(k*1.57),2.6,2.6,p);
    ellipse(g,xx+2,yy-h,1.5,1.5,'#eab75f');
   }
  }
 }
 const yMin=550,WORLD_CACHE=1930,H_CACHE=2585;
 const land=document.createElement('canvas'),wet=document.createElement('canvas');
 land.width=WORLD.w;land.height=WORLD.h;
 wet.width=WORLD_CACHE;wet.height=H_CACHE;
 const lg=land.getContext('2d',{alpha:false}),wg=wet.getContext('2d');
 wg.translate(0,-yMin);
 texture(lg);
 window.ValeBosque?.floor(lg,(x,y)=>plan.accepts(x,y,9));
 Sunstone.network(lg,plan.sweeps,plan.pads);
 for(const [x,y] of decor)if(plan.accepts(x,y,15))grassPatch(lg,x,y,(x*2+y)%5);
 // A quiet home court, a distinct roadside market court, and planted verges between fields.
 const zones=[
  [365,1862,144,71,'#a89c69'],[164,1836,96,52,'#b5a074'],[798,1730,123,57,'#c1ad7b'],
  [507,2354,96,47,'#a8ad68'],[744,2509,126,62,'#83a866'],[478,3064,146,37,'#a3af70']
 ];
 for(const [x,y,rx,ry,c] of zones){
  if(plan.onRoad(x,y,Math.min(rx,ry)/2))continue;
  ellipse(lg,x,y,rx,ry,c+'40',-.09);
  for(let i=0;i<27;i++){
   const a=i*2.399963,r=Math.sqrt(i/27)*.94,s=2+i%5;
   ellipse(lg,x+Math.cos(a)*rx*r,y+Math.sin(a)*ry*r,s,s*.35,['#e1cb95a0','#637b4a82','#edf1ad8c'][i%3],-.13);
  }
 }
 for(const [x,y] of [[58,2578],[65,2609],[418,2612],[533,2549],[661,2551],[917,2700],[906,2790],[917,2900],[94,3072]])grassPatch(lg,x,y,(x+y)%5);

 function sampled(edge=0){
  const a=[],b=[];
  for(let y=786;y<=3138;y+=12){let c=model.riverX(y),w=model.width(y)+edge;a.push([c-w,y]);b.push([c+w,y]);}
  return [...a,...b.reverse()];
 }
 const waterShape=sampled(0);
 fill(wg,sampled(16),'#527f5e');
 fill(wg,sampled(8),'#ae986f');
 fill(wg,sampled(2),'#79bbc0');
 const water=wg.createLinearGradient(756,900,1091,1730);water.addColorStop(0,'#176bb4');water.addColorStop(.56,'#159aab');water.addColorStop(1,'#163a7c');
 fill(wg,waterShape,water);
 wg.save();pts(wg,waterShape);wg.clip();
 const blues=['#29bdd4','#168ec8','#68dce1','#195dab','#194480','#1cafda','#1f77b4'];
 for(let y=825;y<3135;y+=38)for(let k=-1;k<=1;k++){
  const c=model.riverX(y)+k*36,s=Math.sin(y*.09)*17;
  fill(wg,[[c-36,y+15],[c-8+s,y-12],[c+44,y+7],[c+17,y+39]],blues[Math.floor(rnd()*6)]);
  fill(wg,[[c-36,y+15],[c+17,y+39],[c-29,y+46]],blues[Math.floor(rnd()*6)]+'c2');
 }
 // Shallows at the banks fade into the dark cobalt channel.
 for(let side of [-1,1]){
   const rim=[];
   for(let y=800;y<=3144;y+=12)rim.push([model.riverX(y)+side*(model.width(y)-5),y]);
   line(wg,rim,'#79e8de72',7);line(wg,rim,'#d9f8cf6e',1.25);
 }
 wg.restore();
 // The head of the tributary blends into the existing lake rather than ending at a straight seam.
 wg.save();wg.globalCompositeOperation='destination-in';
 const head=wg.createLinearGradient(0,788,0,909);head.addColorStop(0,'#0000');head.addColorStop(1,'#000');
 wg.fillStyle=head;wg.fillRect(0,yMin,WORLD_CACHE,H_CACHE);wg.restore();
 function visible(x,y,gap=170){return x>-gap&&y>-gap&&x<VWg+gap&&y<VHg+gap;}
 function cull(g,node,ox,oy,top=0){
  if(ox>=node.width||oy>=top+node.height||ox+VWg<=0||oy+VHg<=top)return;
  const x=Math.max(0,ox),y=Math.max(top,oy),w=Math.min(node.width,ox+VWg)-x,h=Math.min(top+node.height,oy+VHg)-y;
  if(w>0&&h>0)g.drawImage(node,x,y-top,w,h,x-ox,y-oy,w,h);
 }
 function waterMotion(ox,oy){
  const g=ctx;g.save();g.translate(-ox,-oy);pts(g,waterShape);g.clip();
  for(let j=0;j<56;j++){
   const y=797+((j*91+(reduce.matches?0:tGlobal*44*(1+j%4*.07)))%2330);
   const x=model.riverX(y)+Math.sin(j*1.61)*model.width(y)*.83,l=14+j%5*6;
   if(!visible(x-ox,y-oy,36))continue;
   g.beginPath();g.moveTo(x-9,y-l*.35);g.bezierCurveTo(x+2,y-l*.35,x-3,y+l*.33,x+6,y+l*.57);
   g.globalAlpha=Math.max(0,Math.min(1,(y-800)/100));g.strokeStyle=j%3===0?'#b0f0eac2':'#74d6e6a8';g.lineWidth=j%3===0?2.2:1.5;g.stroke();
  }
  g.globalAlpha=1;
  for(const [,y,side] of riverRocks){
   const x=model.riverX(y)+side*(model.width(y)-14);
   if(!visible(x-ox,y-oy,52))continue;
   for(let t=0;t<2;t++){
    const k=reduce.matches?.40:((tGlobal*.48+t*.49+y*.005)%1);
    g.save();g.globalAlpha=.52*(1-k);g.strokeStyle='#d1f8ed';g.lineWidth=1.3;g.beginPath();g.ellipse(x,y+3,3+9*k,5+10*k,.14,0,Math.PI*1.76);g.stroke();g.restore();
   }
  }
  g.restore();
 }
 function fence(g,x,y,vertical=false,cap=true){
  g.save();g.translate(x,y);if(vertical)g.scale(.75,1);
  ellipse(g,3,6,12,5,'#3b412e70');
  // Ochre-cut wooden post. A dark iron collar and bevel echo the illustration.
  const dark='#68412e',outline='#4d392f';
  fill(g,[[-11,-29],[2,-25],[12,-32],[11,4],[1,10],[-10,6]],outline);
  fill(g,[[-9,-28],[1,-24],[1,7],[-8,4]],'#b87f4e');
  fill(g,[[1,-24],[10,-30],[9,3],[1,7]],'#794d34');
  if(cap){
    fill(g,[[-11,-28],[-2,-38],[12,-32],[1,-24]],'#dba867');
    fill(g,[[-10,-28],[-2,-36],[9,-32],[0,-27]],'#f4cd88');
    line(g,[[-9,-21],[1,-17],[10,-23]],dark,3);
  }
  line(g,[[-6,-16],[-6,-3],[-5,0]],'#d5a36b',1.3);
  line(g,[[5,-15],[5,-3]],'#a46b48',1);
  g.restore();
 }
 function railing(g,x1,x2,y){
  const parts=Math.ceil((x2-x1)/46),w=(x2-x1)/parts;
  for(let i=0;i<parts;i++){
    const x=x1+i*w,b=x+w,h=((i*11)%5)-2;
    for(const z of [-20,-8]){
      fill(g,[[x,y+z+h],[b,y+z-h],[b,y+z+6-h],[x,y+z+6+h]],'#794e33');
      fill(g,[[x,y+z+h],[b,y+z-h],[b,y+z+1-h],[x,y+z+2+h]],'#d19d60');
      line(g,[[x+3,y+z+3+h],[b-2,y+z+2-h]],'#a87651',.9);
    }
  }
  for(let i=0;i<=parts;i++)fence(g,x1+i*w,y);
 }
 function bridgeBack(g){
  const {left:l,right:r,y}=bridge;
  ellipse(g,(l+r)/2,y+30,(r-l)*.56,32,'#124f6d88');
  const p=[[l,y+23],[l+10,y-32],[l+26,y-42],[r-24,y-42],[r-9,y-29],[r,y+23],[r-17,y+33],[l+17,y+33]];
  fill(g,p.map(([x,y])=>[x,y+12]),'#a37a60');fill(g,p,'#c8aa80');
  for(let j=0;j<12;j++){
    const xx=l+10+j*16;
    line(g,[[xx,y+25],[xx-1,y+39]],'#7864599a',1.7);
  }
  Sunstone.masonry(g,p,[l-15,y-47,r+15,y+34]);
  for(let xx=l+17;xx<=r-12;xx+=43)pilaster(g,xx,y-41);
  line(g,[[l+12,y-45],[r-13,y-45]],'#d8b68a',8);
 }
 function pilaster(g,x,y){
  fill(g,[[x-8,y-20],[x+9,y-20],[x+9,y+9],[x-8,y+9]],'#a98973');
  fill(g,[[x-8,y-20],[x-4,y-24],[x+13,y-24],[x+9,y-20]],'#f5ddb6');
  fill(g,[[x-8,y-20],[x+9,y-20],[x+9,y-15],[x-8,y-15]],'#e8c89e');
  VitralFinish.gem(g,x+1,y-5,5.5,'gold');
 }
 function draw(ox,oy){
  cull(ctx,land,ox,oy);cull(ctx,wet,ox,oy,yMin);waterMotion(ox,oy);
  ctx.save();ctx.translate(-ox,-oy);
  if(visible(bridge.x-ox,bridge.y-oy,145)){
    if(window.ValeMillBridge){ctx.restore();window.ValeMillBridge.deck(ctx,ox,oy);ctx.save();ctx.translate(-ox,-oy);}
    else bridgeBack(ctx);
  }
  for(const [x,y,title] of [[197,1879,'Oficina'],[450,1925,'Seu sítio ↓'],[258,2374,'Lago dos Salgueiros'],[1167,1611,'Pesca no Riacho'],[1638,2254,'Prado Livre ↓'],[786,1470,'Bosque do Poente ↖'],[250,1261,'Clareira dos Cedros'],[553,1084,'Clareira do Âmbar']]){
    if(visible(x-ox,y-oy,130))label(ctx,x,y,title,true);
  }
  ctx.restore();
 }
 function fixtures(g){
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
  g.save();g.translate(163,1800);
  ellipse(g,6,13,63,19,'#39473766');
  box(-48,-57,98,59,'#ad7248');box(-46,-52,92,49,'#694b43');
  for(let x=-44;x<47;x+=11)box(x,-53,9,46,'#8f603e');
  fill(g,[[-60,-59],[-34,-95],[29,-95],[59,-59]],'#233c62');
  for(let h=0;h<4;h++)for(let k=0;k<6;k++){
    const a=-31-h*6+k*(10+h*2),y=-92+h*8;
    fill(g,[[a,y],[a+9+h*2,y],[a+10+h*2,y+7],[a-1,y+7]],['#305bba','#557ed0','#294d9f'][(h+k)%3]);
  }
  line(g,[[-60,-59],[59,-59]],'#dcbc8b',5);
  box(-54,-14,7,27,'#66412f');box(43,-14,7,27,'#66412f');box(-58,-21,112,9,'#784831');box(-60,-24,113,5,'#e1ae67');
  fill(g,[[4,-38],[28,-38],[33,-34],[25,-30],[22,-24],[13,-24],[11,-31],[1,-34]],'#aebac4');
  box(-17,-30,20,3,'#8d6340');box(-21,-32,8,8,'#c8d6d9');box(-45,-31,14,7,'#df955f');
  for(const k of [-.3,.45]){
    g.save();g.translate(k*51,-45);g.rotate(k);box(-2,-7,3,14,'#d1a379');box(-5,-9,10,4,'#bbc4cc');g.restore();
  }
  label(g,0,26,'Oficina • bancada de fabricação');
  g.restore();
 }
 function mail(g){
  g.save();g.translate(plan.mail.x,plan.mail.y);
  ellipse(g,2,13,24,8,'#3b492e6b');
  line(g,[[0,-11],[0,13]],'#78492c',7);
  fill(g,[[-23,-19],[-18,-39],[14,-40],[24,-25],[24,-11],[-23,-11]],'#b25c44');
  fill(g,[[-23,-19],[-18,-39],[14,-40],[21,-29],[-16,-27]],'#de8e57');
  line(g,[[-13,-23],[8,-23]],'#592e31',3);
  line(g,[[16,-40],[16,-54],[29,-53]],'#edb05a',3);
  label(g,0,22,'Entregas');g.restore();
 }
 function cart(g){
  g.save();g.translate(plan.cart.x,plan.cart.y);
  ellipse(g,0,8,45,10,'#3e48306a');
  for(const x of [-22,25]){
    ellipse(g,x,3,16,17,'#6b4632');ellipse(g,x,3,12,13,'#c0925b');ellipse(g,x,3,9,10,'#553e33');
    for(let j=0;j<6;j++){const a=j*Math.PI/3;line(g,[[x,3],[x+Math.cos(a)*10,3+Math.sin(a)*10]],'#d3a76c',1.6);}
  }
  fill(g,[[-39,-37],[39,-37],[36,-12],[-33,-12]],'#8e613e');
  fill(g,[[-39,-37],[-28,-45],[46,-45],[39,-37]],'#d3a46c');
  line(g,[[-35,-27],[37,-27]],'#d19751',3);line(g,[[38,-28],[62,-24]],'#77553a',5);
  label(g,0,30,'Carroça para a vila');g.restore();
 }
 function citySign(g){
  const {cityX:x,cityY:y}=plan.cart;
  g.save();g.translate(x,y);
  VitralFinish.shadow(g,0,4,20,6);
  line(g,[[0,-26],[0,3]],'#79563b',5);
  fill(g,[[-24,-25],[17,-25],[24,-18],[17,-12],[-24,-12]],'#b8834c');
  line(g,[[-20,-24],[13,-24]],'#f1d397',1.3);
  label(g,0,19,'Carroça para o sítio');g.restore();
 }
 function depth(list,ox,oy){
  const add=(y,f)=>list.push({y,f});
  for(const [x,y,paint] of [[163,1813,fixtures],[plan.mail.x,plan.mail.y,mail],[plan.cart.x,plan.cart.y,cart],[plan.cart.cityX,plan.cart.cityY,citySign]]){
    if(visible(x-ox,y-oy,120))add(y,()=>{ctx.save();ctx.translate(-ox,-oy);ctx.globalAlpha=buildingAlpha({x:x-54,y:y-85,w:109,h:90});paint(ctx);ctx.restore();});
  }
  for(const [x,y,w,h] of cliffs)if(visible(x-ox,y-oy,230))
   add(y,()=>{
     const a=x-ox,b=y-oy;
     VitralFinish.shadow(ctx,a+7,b-3,w*.44,h*.19);
     im(ctx,'cliff',a,b,w,h);
     for(let i=0;i<6;i++){
       const px=a+(i-2.5)*w*.145,py=b-2-Math.abs(i-2.5)*2;
       ellipse(ctx,px,py,5+i%3*2,2+i%2,'#68724b68',.15);
       line(ctx,[[px-2,py],[px-3,py-5],[px,py-3],[px+2,py-8]],i%2?'#78904c':'#626f3c',.8);
     }
   });
  for(const [x,y,h] of trees)if(visible(x-ox,y-oy,h)){
    add(y,()=>{
      VitralFinish.shadow(ctx,x-ox+9,y-oy+2,49,15);
      ctx.save();ctx.globalAlpha=window.ValeCoverView?.alpha(x,y,h,h*.83)??1;
      if(window.ValeBosque?.bounds(x,y))window.ValeBosque.pine(ctx,x-ox,y-oy,h,x|0,reduce.matches?0:(window.ValeLife?.wind(tGlobal,x)||0));
      else im(ctx,'tree',x-ox,y-oy,h*.83,h);
      ctx.restore();
    });
  }
  for(const [x,y] of riverRocks)if(visible(x-ox,y-oy,112)){
    add(y,()=>im(ctx,'bank-rocks',x-ox,y-oy+6,45,26));
  }
  if(visible(bridge.x-ox,bridge.y-oy,145)&&window.ValeMillBridge)
    add(window.ValeMillBridge.depth,()=>window.ValeMillBridge.front(ctx,ox,oy));
  else if(visible(bridge.x-ox,bridge.y-oy,145))add(bridge.y+47,()=>{
    const {left:l,right:r,y}=bridge;ctx.save();ctx.translate(-ox,-oy);
    // The facade is drawn below the deck so the arch reads in the world camera.
    const mid=(l+r)*.5,imR=43,base=y+70;
    const curve=[];
    for(let a=0;a<=18;a++){const angle=Math.PI-(a/18)*Math.PI;curve.push([mid+Math.cos(angle)*imR,base-Math.sin(angle)*27]);}
    ctx.save();
    ctx.beginPath();ctx.moveTo(l+9,y+28);ctx.lineTo(r-9,y+28);ctx.lineTo(r-14,base+9);
    ctx.lineTo(mid+imR,base+6);curve.slice().reverse().forEach(([x,z])=>ctx.lineTo(x,z));
    ctx.lineTo(mid-imR,base+6);ctx.lineTo(l+15,base+12);ctx.closePath();ctx.clip();
    const face=ctx.createLinearGradient(0,y+28,0,base+12);
    face.addColorStop(0,'#e8bf94');face.addColorStop(.46,'#c39370');face.addColorStop(1,'#967668');
    ctx.fillStyle=face;ctx.fillRect(l+5,y+28,r-l,59);
    for(let row=0;row<3;row++)for(let col=0;col<12;col++){
       const x=l+12+col*19+(row%2)*10,z=y+42+row*13;
       VitralFinish.stone(ctx,x,z,17,12,row*17+col,true);
    }
    ctx.restore();
    for(let a=0;a<10;a++){
       const u=Math.PI-a*Math.PI/10,v=u-Math.PI/10+.023;
       const p=(f,r,h)=>[mid+Math.cos(f)*r,base-Math.sin(f)*h];
       fill(ctx,[p(u,imR,27),p(u,imR+8,36),p(v,imR+8,36),p(v,imR,27)],['#dca579','#f3c79a','#bd8e70'][a%3]);
       line(ctx,[p(u,imR+8,36),p(v,imR+8,36)],'#fae0ac',1);
    }
    line(ctx,[[l+17,y+37],[r-16,y+37]],'#a48669',10);
    line(ctx,[[l+17,y+33],[r-16,y+33]],'#dfbd8c',7);
    for(let xx=l+17;xx<=r-12;xx+=43)pilaster(ctx,xx,y+38);
    label(ctx,(l+r)/2,y-63,'Ponte do Moinho');
    ctx.restore();
  });
 }
 function collide(e,priorX,priorY){
  if(scene!=='world')return;
  const bank=model.bank(e.x,e.y);if(bank!==null)e.x=bank;

 }
 function farmhouse(h,ox,oy){
  const x=h.x+h.w/2-ox,y=h.y+h.h-oy;
  if(!visible(x,y,270))return true;
  VitralFinish.shadow(ctx,x+10,y+7,h.w*.68,30);
  if(!im(ctx,'farmhouse',x,y,h.w*1.34,h.h*1.30,'cottage'))return false;
  ValleyGlass.facade(ctx,'farmhouse',x,y,h.w*1.34,h.h*1.30);
  label(ctx,x,y+21,'Casa do Vale');return true;
 }
 function stall(ox,oy){
  const x=plan.market.x-ox,y=plan.market.y-oy;
  if(!visible(x,y,180))return true;
  if(!im(ctx,'stall',x,y,160,111))return false;
  label(ctx,x,y+15,'Vendinha da Lina');return true;
 }
 function wheel(x,y){
  if(!visible(x,y,80))return;
  const g=ctx;g.save();g.translate(x,y);
  ellipse(g,0,0,34,37,'#3e3028');
  g.save();g.scale(.89,1);g.rotate(reduce.matches?0:tGlobal*.94);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,u=Math.cos(a),v=Math.sin(a);
    line(g,[[u*5,v*5],[u*33,v*33]],'#a47640',6);
    line(g,[[u*5-1,v*5-1],[u*31-1,v*31-1]],'#e1ae61',2);
    g.save();g.rotate(a);fill(g,[[32,-5],[38,-5],[38,6],[32,6]],'#cd995b');g.restore();
  }
  g.beginPath();g.arc(0,0,34,0,Math.PI*2);g.lineWidth=5;g.strokeStyle='#bb8650';g.stroke();
  ellipse(g,0,0,9,9,'#f0c887');ellipse(g,0,0,4,4,'#90633d');
  g.restore();
  // One feed: the wooden flume falls onto the wheel, then into one tailrace.
  const t=reduce.matches?0:tGlobal;
  const inlet=[11,-43], exit=[33,-41], toe=[44,42];
  fill(g,[[10,-47],[31,-48],[37,-42],[36,-36],[11,-40]],'#553625');
  fill(g,[[12,-47],[32,-48],[37,-43],[22,-39],[12,-41]],'#c48b4d');
  line(g,[inlet,[27,-43],exit],'#5ee4e0',3);
  g.save();
  g.beginPath();g.moveTo(28,-39);g.bezierCurveTo(35,-31,31,8,36,43);g.lineTo(48,44);
  g.bezierCurveTo(42,19,42,-27,35,-40);g.closePath();
  const water=g.createLinearGradient(30,0,48,0);
  water.addColorStop(0,'#0b6f85');water.addColorStop(.45,'#32d3dc');water.addColorStop(.69,'#a1faf1');water.addColorStop(1,'#39aebc');
  g.fillStyle=water;g.fill();g.clip();
  for(let i=0;i<10;i++){
    const p=(t*1.6+i*.183)%1, x=31+9*p+(i%4)*2.7+Math.sin(p*12+i)*1.1, y=-42+88*p;
    line(g,[[x,y],[x+.9,y+7+(i%3)*3]],i%3===0?'#e4fff1bb':'#87e6eaa3',1.45);
  }
  g.restore();
  for(let i=0;i<7;i++){
    const q=(t*.92+i*.153)%1;
    ellipse(g,toe[0]-q*49,toe[1]+q*15,4+q*8,1+q*2,'rgba(194,250,246,'+(.68*(1-q))+')',-.13);
  }
  for(let i=0;i<7;i++){
    const q=(t*1.9+i*.143)%1, v=(i-3)*4;
    ellipse(g,toe[0]+v*q,toe[1]-23*q*(1-q)*4,1.2+q,1.45,'rgba(223,255,242,'+(.64*(1-q))+')');
  }
  g.restore();
 }
 function ruiCabin(h,ox,oy){
  const x=h.x+h.w/2-ox,y=h.y+h.h-oy;
  if(!visible(x,y,160))return true;
  VitralFinish.shadow(ctx,x+8,y+6,h.w*.77,24);
  if(!im(ctx,'rui-cabin',x,y+7,235,174,'cottage'))return false;
  label(ctx,x,y+22,'Cabana do Rui');return true;
 }
 window.ValeLandscape={draw,depth,collide,trees,farmhouse,stall,wheel,ruiCabin};
})();
