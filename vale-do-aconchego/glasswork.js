/* Light & faceted glass drawn as geometry, independent of low-resolution sprites. */
(() => {
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const fill=(g,p,c)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill();};
 const stroke=(g,p,c,w)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.stroke();};
 function frame(g,inset=0){
   g.beginPath();g.moveTo(-14+inset,12-inset);g.lineTo(-14+inset,-4+inset);
   g.quadraticCurveTo(-13+inset,-19+inset,0,-21+inset);
   g.quadraticCurveTo(13-inset,-19+inset,14-inset,-4+inset);
   g.lineTo(14-inset,12-inset);g.closePath();
 }
 function windowPane(g,x,y,w,hh,kind='blue',far=false){
   g.save();g.translate(x,y);g.scale(w/28,hh/33);
   const a=kind==='blue'?['#42dfe8','#245db3','#d3fbec','#204f92','#ffd885','#65c9e7']:['#ffdc70','#ee8f32','#fff6c3','#9e5345','#75f1dc','#ffd37a'];
   frame(g);g.fillStyle='#3e3142';g.fill();
   g.save();frame(g,2);g.clip();
   g.fillStyle=a[3];g.fillRect(-15,-24,30,39);
   fill(g,[[-13,-13],[0,-19],[0,-5],[-11,1]],a[0]);fill(g,[[0,-19],[13,-11],[11,1],[0,-5]],a[1]);
   fill(g,[[-13,-13],[-11,1],[-13,11],[0,10],[0,6]],a[5]);fill(g,[[11,1],[13,-13],[13,11],[0,11],[0,6]],a[0]);
   fill(g,[[0,-12],[8,-2],[0,8],[-8,-2]],a[4]);
   fill(g,[[0,-12],[0,6],[-8,-2]],a[2]);
   for(const line of [[[-11,1],[-8,-2]],[[8,-2],[11,1]],[[0,-19],[0,-12]],[[0,8],[0,11]],[[0,-12],[8,-2],[0,8],[-8,-2],[0,-12]]])stroke(g,line,'#654739',1.25);
   stroke(g,[[-10,-10],[-7,-15],[-3,-17]],a[2],1.2);
   if(!far){
     const k=reduce.matches?.56:.46+.16*Math.sin(tGlobal*2.0+x*.07);
     const glow=g.createRadialGradient(0,-4,1,0,-4,14);
     glow.addColorStop(0,kind==='blue'?'#f5ffe884':'#fff8d5a8');glow.addColorStop(1,'#e7fbd600');
     g.save();g.globalAlpha*=k;g.fillStyle=glow;g.fillRect(-15,-21,30,33);g.restore();
   }
   g.restore();
   frame(g);g.strokeStyle='#d9a557';g.lineWidth=1.55;g.stroke();
   stroke(g,[[-16,13],[16,13]],'#edc27d',3);g.restore();
 }
 const windows={
  farmhouse:[[.511,.390,.075,.085,'blue'],[.188,.634,.073,.111,'warm'],[.796,.633,.069,.108,'blue']],
  cottage:[[.201,.788,.105,.115,'blue']],
  mill:[[.216,.635,.091,.125,'blue'],[.706,.327,.068,.094,'warm']],
 };
 function facade(g,key,center,base,w,h){
   for(const [x,y,u,v,color] of windows[key]||[]){
      windowPane(g,center+(x-.5)*w,base+(y-1)*h,u*w,v*h,color,w<180);
   }
 }
 window.ValleyGlass={facade,windowPane};
})();
