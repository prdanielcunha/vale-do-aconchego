(() => {
 const Wm=ValeWaters,L=Wm.lake;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const pond=Array.from({length:48},(_,i)=>{const a=i*Math.PI/24;return [L.x+Math.cos(a)*L.rx,L.y+Math.sin(a)*L.ry];});
 const neck=Wm.neck;
 function poly(g,p,c){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill();}
 function line(g,p,c,w){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.stroke();}
 function oval(g,x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill();}
 function channel(m=0){return [...neck.map(([x,y,w])=>[x,y-w-m]),...neck.slice().reverse().map(([x,y,w])=>[x,y+w+m])];}
 const decoratedPond=(m)=>pond.map(([x,y])=>[L.x+(x-L.x)*(1+m/L.rx),L.y+(y-L.y)*(1+m/L.ry)]);
 let mask;
 function basin(g){
   poly(g,channel(10).map(([x,y],i)=>i===neck.length-1||i===neck.length?[x-22,y]:[x,y]),'#748c63');
   poly(g,channel(5),'#d4bb87');
   poly(g,decoratedPond(14),'#748d63');poly(g,decoratedPond(7),'#d5bb8a');
   poly(g,channel(),'#198ed0');poly(g,pond,'#165cb2');
   g.save();
   g.beginPath();
   for(const p of [channel(),pond]){
     p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();
   }
   g.clip('nonzero');
   const hues=['#139ccd','#259ddd','#2fc8e9','#2156ae','#56d8e8','#237bc4','#24a9d9'];
   for(let j=0;j<13;j++)for(let i=0;i<31;i++){
     const x=87+i*33+j%2*14, y=2408+j*24;
     const p=[[x,y],[x+32,y-5],[x+47,y+20],[x+14,y+25]];
     poly(g,p,hues[(i*3+j*4)%7]);poly(g,[p[0],p[2],p[3]],hues[(i+j*3+4)%7]+'b8');
     if((i+j)%3===0)line(g,[[x+8,y+10],[x+19,y+8]],'#b7f9f3a0',1.1);
     if((i+j)%5===0)line(g,[[x+32,y-5],[x+47,y+20]],'#a5ecf664',.9);
   }g.restore();
   const edges=pond.filter((_,i)=>i%4===0);
   for(let j=0;j<edges.length;j++){
     const [x,y]=edges[j];if(x>382&&Math.abs(y-2539)<59)continue;
     const a=Math.atan2(y-L.y,x-L.x);
     for(let i=0;i<4;i++){
       const nx=x+Math.cos(a)*8+i*4,ny=y+Math.sin(a)*7-i*2;
       line(g,[[nx,ny+7],[nx+((i%2)*2-1)*4,ny-5-(i%3)*3]],i%2?'#56734f':'#92a65d',2.2);
       if(i===2)oval(g,nx,ny-8,2,3,'#b78f57');
     }
     if(j%3===0){oval(g,x-6*Math.cos(a),y-6*Math.sin(a),10,4,'#6aae84');oval(g,x-6*Math.cos(a)-2,y-6*Math.sin(a)-1,2.6,2,'#e6c991');}
   }
 }
 function dock(g,b){
   const {x1,x2,y1,y2}=b,w=x2-x1,h=y2-y1,vertical=h>w;
   g.fillStyle='#26394f50';g.fillRect(x1+5,y1+6,w,h+5);
   g.fillStyle='#5d4433';g.fillRect(x1-3,y1-2,w+6,h+4);
   for(let a=0;a<(vertical?h:w);a+=9){
     const z=(a/9)%3,col=['#bd8750','#cf9b63','#af774a'][z];
     g.fillStyle=col;g.fillRect(x1+(vertical?0:a),y1+(vertical?a:0),vertical?w:Math.min(8,w-a),vertical?Math.min(8,h-a):h);
     g.fillStyle='#efc18b8c';g.fillRect(x1+(vertical?0:a),y1+(vertical?a:0),vertical?w:1,vertical?1:h);
   }
   for(const x of [x1+3,x2-3])for(const y of [y1+4,y2-4]){
      g.fillStyle='#6b4a35';g.fillRect(x-3,y-12,6,16);
      poly(g,[[x-4,y-12],[x,y-16],[x+5,y-12],[x,y-9]],'#eac285');
   }
 }
 function visible(x,y,ox,oy,r){return x-ox>-r&&y-oy>-r&&x-ox<VWg+r&&y-oy<VHg+r;}
 function draw(ox,oy){
   const g=ctx;g.save();g.translate(-ox,-oy);
   if(visible(568,2535,ox,oy,520)){
     if(!mask){mask=document.createElement('canvas');mask.width=1020;mask.height=300;const c=mask.getContext('2d');c.translate(-65,-2382);basin(c);}
     g.drawImage(mask,65,2382);
     for(let i=0;i<16;i++){
       const t=reduce.matches?i/16:(tGlobal*.10+i/16)%1,x=392+t*636,b=Wm.creek(x);
       if(!b)continue;const y=b[0]+Math.sin(i*4.3)*b[1]*.41;
       line(g,[[x-7,y],[x+3,y-1],[x+13,y-1]],'#b8f6ffad',1.7);
     }
   }
   for(const b of Wm.crossings.slice(2)){
     if(visible((b.x1+b.x2)/2,(b.y1+b.y2)/2,ox,oy,130))dock(g,b);
   }
   for(const s of Wm.spots){
     const t=reduce.matches?0:tGlobal;
     if(!visible(s.fx,s.fy,ox,oy,55)||!Wm.shoal(s,tGlobal))continue;
     for(let i=0;i<3;i++){
       const phase=(t*.85+i*.34)%1,xx=s.fx+Math.cos(i*2.4+t*1.6)*12,yy=s.fy+Math.sin(i*2.4)*8;
       g.strokeStyle='rgba(221,251,232,'+(.94-phase*.90)+')';g.lineWidth=1.5;g.beginPath();
       g.ellipse(xx,yy,5+phase*19,3+phase*10,0,0,7);g.stroke();
       if(phase<.3)oval(g,xx,yy-1,2,2,'#e3fff0');
     }
     const u=t*.45+s.phase, x=s.fx+Math.cos(u)*24, y=s.fy+Math.sin(u)*11;
     poly(g,[[x-7,y],[x-4,y-3],[x+4,y-2],[x+9,y-4],[x+7,y],[x+8,y+3],[x+2,y+2],[x-5,y+3]],'#194b647d');
   }
   g.restore();
 }
 function minimap(g,sx,sy){
   g.save();g.scale(sx,sy);poly(g,pond,'#2d98ba');poly(g,channel(),'#2d98ba');
   for(const [a,c] of [[ValeTerrain.points.map(p=>p[0]),ValeTerrain.points.map(p=>p[1])]])line(g,a.map((x,i)=>[x,c[i]]),'#289ac0',64);
   for(const s of Wm.spots){oval(g,s.x,s.y,23,25,'#f6e4a4');oval(g,s.x,s.y,11,14,'#176680');}
   g.restore();
 }
 window.ValeWaterArt={draw,minimap};
})();
