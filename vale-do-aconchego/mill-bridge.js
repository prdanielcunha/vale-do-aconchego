/* Bridge art only: structure drawn on both sides of the walk-layer; crossings remain in ValeWaters. */
(() => {
 const b=ValeTerrain.bridge,l=b.left,r=b.right,y=b.y,m=b.x;
 const wood='#5a4341',rim='#775755',stone='#d5aa82',light='#ffe0a4',iron='#2d5363';
 const seats=[l+19,l+51,m-24,m+24,r-51,r-19];
 const base=y+76, inner=58, spring=y+72, crown=29;
 const colors=['#cba67f','#bb9778','#dbb991','#b58d71','#efd1a4'];
 function p(g,v,c,stroke=null,w=1){
  g.beginPath();v.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill();
  if(stroke){g.lineJoin='round';g.strokeStyle=stroke;g.lineWidth=w;g.stroke();}
 }
 function line(g,v,c,w){g.beginPath();v.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.lineJoin='round';g.lineCap='round';g.strokeStyle=c;g.lineWidth=w;g.stroke();}
 function ellipse(g,x,y,a,b,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill();}
 function arc(u,rad,high){return [m+Math.cos(u)*rad,spring-Math.sin(u)*high];}
 function archPoints(radius,height){
  return Array.from({length:25},(_,i)=>arc(Math.PI-i*Math.PI/24,radius,height));
 }
 function archLane(x){
  return Math.sin(Math.PI*Math.min(1,Math.max(0,(x-l)/(r-l))));
 }
 function glass(g,x,v,sz){
  p(g,[[x,v-sz],[x+sz*.88,v],[x,v+sz],[x-sz*.88,v]],iron,'#ddb385',1);
  p(g,[[x,v-sz+2],[x+sz*.66,v],[x,v+sz-2],[x-sz*.66,v]],'#42bac2');
  p(g,[[x,v-sz+2],[x,v+1],[x-sz*.66,v]],'#c1f4e3');
  p(g,[[x,v+1],[x+sz*.66,v],[x,v+sz-2]],'#3c80a5');
  line(g,[[x-1,v-3],[x-1,v+1]],'#fff4cc',.75);
 }
 function capstone(g,x,v,tip=false){
  const w=tip?10:6,h=tip?27:20;
  p(g,[[x-w,v-h],[x+w,v-h],[x+w,v+2],[x+4,v+7],[x-w,v+5]],'#a27a63',wood,1.3);
  p(g,[[x-w,v-h],[x+w-4,v-h],[x+w-4,v+2],[x-w,v+5]],'#cfaa80');
  p(g,[[x-w-2,v-h],[x-w+3,v-h-6],[x+w-1,v-h-6],[x+w+2,v-h-1],[x+w-4,v-h+3]],light,wood,1.15);
  line(g,[[x-w+1,v-h+9],[x+w-4,v-h+8]],'#b58973',1);
  if(tip)glass(g,x-1,v-11,5.1);
 }
 function rail(g,near){
  const Y=y+(near?27:-24),pos=x=>Y-4*archLane(x);
  // Blue enamel is inset between pillars, not scattered into the walking lane.
  for(let i=1;i<seats.length;i++){
   const x1=seats[i-1],x2=seats[i],v1=pos(x1),v2=pos(x2);
   p(g,[[x1,v1-14],[x2,v2-14],[x2,v2+1],[x1,v1+1]],'#506977',wood,1.3);
   line(g,[[x1,v1-15],[x2,v2-15]],light,4.4);
   line(g,[[x1,v1+2],[x2,v2+2]],near?'#ba9278':'#a0806a',2.5);
   for(let xx=x1+10;xx<x2-7;xx+=11){
     const t=(xx-x1)/(x2-x1),v=v1+(v2-v1)*t;
     line(g,[[xx,v-10],[xx,v-2]],'#80aeb0',1.5);
   }
   glass(g,(x1+x2)/2,(v1+v2)/2-6,4.6);
  }
  seats.forEach((x,i)=>capstone(g,x,pos(x),i===0||i===seats.length-1));
 }
 function deck(g,ox,oy){
  g.save();g.translate(-ox,-oy);
  // Reflection shadow is clipped to the opening, leaving shore and river legible.
  g.save();const curve=archPoints(inner,crown);
  g.beginPath();g.moveTo(m-inner,spring+20);curve.forEach(([x,v])=>g.lineTo(x,v));g.lineTo(m+inner,spring+20);g.closePath();g.clip();
  ellipse(g,m,y+55,79,27,'#102b536d');ellipse(g,m,y+64,53,10,'#164e746b');
  for(let j=0;j<6;j++){
   const t=(tGlobal*.39+j*.166)%1,u=m-34+j*13,v=y+48+t*38;
   line(g,[[u-3,v-4],[u,v-1],[u-2,v+2]],'rgba(164,240,235,'+(.13+(1-t)*.24)+')',1.5);
  }
  g.restore();
  // Stone thresholds provide a visible start and finish, instead of blending into the street.
  for(const s of [-1,1]){
   const x=s<0?l:r;
   const xy=d=>x+s*d;
   p(g,[[xy(-3),y-25],[xy(13),y-20],[xy(13),y+21],[xy(-3),y+25]],'#b59779',rim,1.5);
   for(const d of [0,6,12])line(g,[[xy(d),y-23+Math.abs(d)*.20],[xy(d),y+21-Math.abs(d)*.15]],d===0?'#715952':'#f9d7a3aa',d===0?2.8:1.45);
  }
  const outline=[[l+4,y-24],[l+16,y-31],[r-16,y-31],[r-4,y-24],[r-4,y+25],[r-16,y+31],[l+16,y+31],[l+4,y+25]];
  p(g,outline,'#9a7865',wood,2.8);g.save();
  g.beginPath();outline.forEach(([x,v],i)=>i?g.lineTo(x,v):g.moveTo(x,v));g.closePath();g.clip();
  for(let j=0;j<5;j++)for(let i=-1;i<=12;i++){
   const x=l+10+i*18+(j%2)*8,v=y-29+j*12-3*archLane(x+9);
   const col=colors[(Math.abs(i)*3+j*5)%colors.length];
   p(g,[[x+1,v+1],[x+16,v],[x+17,v+3],[x+16,v+11],[x+2,v+10],[x,v+7]],col,'#967361',.74);
   if((i+j)%3===0)line(g,[[x+3,v+3],[x+12,v+2]],'#ffe3ae88',.8);
  }
  g.restore();
  line(g,[[l+9,y-24],[l+21,y-29],[r-21,y-29],[r-9,y-24]],'#f9d29b',2.2);
  line(g,[[l+9,y+24],[l+21,y+29],[r-21,y+29],[r-9,y+24]],'#ab795d',2.7);
  rail(g,false);g.restore();
 }
 function front(g,ox,oy){
  g.save();g.translate(-ox,-oy);
  const top=y+30,arch=archPoints(inner,crown);
  // A real aperture: river stays visible through it rather than being painted over.
  const face=[[l+11,top],[r-11,top],[r-15,base+7],[m+inner,base+3],...arch.slice().reverse(),[m-inner,base+3],[l+15,base+7]];
  p(g,face,'#996b60',wood,1.6);
  g.save();g.beginPath();face.forEach(([x,v],i)=>i?g.lineTo(x,v):g.moveTo(x,v));g.closePath();g.clip();
  for(let j=0;j<4;j++)for(let i=-1;i<=11;i++){
   const x=l+12+i*19+(j%2)*9,v=top+j*13;
   p(g,[[x+1,v+1],[x+17,v],[x+18,v+8],[x+16,v+12],[x+1,v+11]],colors[(Math.abs(i)+j*2)%5],'#9b7664',.95);
   if((i+j)%3===0)line(g,[[x+4,v+3],[x+12,v+2]],'#ffe2aa83',.85);
  }
  g.restore();
  line(g,archPoints(inner-.5,crown-.4),'#304355',4.6);
  for(let i=0;i<11;i++){
   const v=Math.PI-i*Math.PI/11,u=v-Math.PI/11+.022;
   p(g,[arc(v,inner,crown),arc(v,inner+10,crown+9),arc(u,inner+10,crown+9),arc(u,inner,crown)],
     i===5?'#fbd59b':colors[(i+2)%5],wood,.85);
   line(g,[arc(v-.028,inner+8,crown+7),arc(u+.03,inner+8,crown+7)],'#ffe5ae',.9);
  }
  glass(g,m,spring-crown-5,4.9);
  for(const x of [l+20,r-20]){
   p(g,[[x-7,base+4],[x+8,base+4],[x+12,base+8],[x-10,base+8]],'#b68e73',wood,1.15);
   line(g,[[x-5,base-2],[x+5,base-2]],'#e5bb93',1);
  }
  rail(g,true);g.restore();
 }
 window.ValeMillBridge={deck,front,depth:y+31,extents:{left:l,right:r,top:y-63,base:base+9}};
})();
