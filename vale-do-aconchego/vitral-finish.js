/* Render-only materials. Keep the grid, depth sorting and collision owned by the game. */
(() => {
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const facet=(g,p,c)=>{
   g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill();
 };
 const line=(g,p,c,w)=>{
   g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.strokeStyle=c;g.stroke();
 };
 const oval=(g,x,y,a,b,col)=>{g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fillStyle=col;g.fill();};
 function shadow(g,x,y,rx,ry){
   g.save();g.translate(x,y);g.scale(1,ry/rx);
   const sm=g.createRadialGradient(3,0,0,3,0,rx);sm.addColorStop(0,'#333c3d80');sm.addColorStop(.65,'#28393b4c');sm.addColorStop(1,'#23333300');
   oval(g,0,0,rx,rx,sm);
   g.restore();
 }
 function gem(g,x,y,r,kind='blue'){
   g.save();g.translate(x,y);g.scale(r,r);
   facet(g,[[0,-1.19],[.70,0],[0,1.16],[-.72,0]],'#583a31');
   facet(g,[[0,-1.07],[.61,0],[0,1.03],[-.60,0]],'#d9a34b');
   facet(g,[[0,-.80],[.44,0],[0,.77],[-.43,0]],kind==='blue'?'#227a9a':'#d58d2e');
   facet(g,[[0,-.80],[0,.08],[-.43,0]],kind==='blue'?'#80f2f2':'#ffe38b');
   facet(g,[[0,-.80],[.44,0],[0,.08]],kind==='blue'?'#35c4df':'#f0bb52');
   facet(g,[[0,.08],[.44,0],[0,.77]],kind==='blue'?'#3d98c5':'#de9a2f');
   line(g,[[0,-1.03],[-.59,0]],'#f6d791',.08);
   g.restore();
 }
 function stone(g,x,y,w,h,seed,edge=true){
   const x1=x+w,y1=y+h,s=seed%4,p=[[x+2,y+3],[x+6,y],[x1-5,y],[x1,y+4],[x1-1,y1-1],[x1-7,y1+1],[x+2,y1],[x,y1-4]];
   facet(g,p,['#eaca99','#e0b17e','#edd4a8','#d9b388'][s]);
   facet(g,[p[2],p[3],p[4],p[5],p[6],[x+3,y1-4],[x1-6,y1-4]],['#b98d75','#b98562','#c49a7b','#af846c'][s]);
   line(g,[p[0],p[1],p[2]],['#fff0c4','#fbe3b5','#fff1cb','#f9d9ae'][s],.95);
   if(seed%3===0)line(g,[[x+w*.54,y+3],[x+w*.51,y+5],[x+w*.60,y+8]],'#98705e77',.8);
   if(seed%4===1)line(g,[[x+w*.2,y1-3],[x+w*.29,y1-4]],'#89934d',1.55);
   if(edge)line(g,[[x+.9,y+5],[x+2,y1-1]],'#9c745f8a',.85);
 }
 function bloom(g,x,y,scale,seed){
   g.save();g.translate(x,y);g.scale(scale,scale);
   shadow(g,0,4,17,5);
   const t=seed%2?-1:1,col=seed%4===0?'#a789e7':seed%4===1?'#fff2cf':seed%4===2?'#f9d058':'#ff98b6';
   for(let j=0;j<3;j++){
      const dx=(j-1)*10, h=8+((j+seed)%3)*5;
      line(g,[[0,6],[dx*.63,-h*.40],[dx,-h]],'#4c703c',1.35);
      facet(g,[[dx*.58,1],[dx*.2,-3],[dx+8*t,-7],[dx+3*t,-1]],j%2?'#82a84b':'#9db84c');
      for(let a=0;a<5;a++)oval(g,dx+3.3*Math.cos(a*1.257),-h+2.5*Math.sin(a*1.257),2.4,1.9,col);
      oval(g,dx,-h,1.55,1.3,'#bd7434');
   }g.restore();
 }
 function lantern(g,x,y,s=1,blue=false,active=true){
   g.save();g.translate(x,y);g.scale(s,s);
   shadow(g,9,5,24,7);
   const p='#67432f';
   facet(g,[[-4,1],[-5,-52],[4,-54],[5,1],[0,5]],p);
   line(g,[[-2,-46],[-1,-4]],'#bc8752',1.8);
   facet(g,[[-11,-40],[12,-41],[11,-46],[-10,-45]],'#a06d48');
   if(active){
     const k=motion.matches?.70:.69+Math.sin(tGlobal*2.2+(x+y)*.09)*.10;
     const glow=g.createRadialGradient(0,-64,3,0,-64,24);
     glow.addColorStop(0,blue?'#86fdfeaa':'#ffcf669d');
     glow.addColorStop(1,'#ffeda000');g.globalAlpha*=k;oval(g,0,-64,25,25,glow);g.globalAlpha/=k;
   }
   facet(g,[[-13,-75],[0,-90],[14,-76],[10,-53],[-10,-53]],'#483a3b');
   facet(g,[[-8,-74],[0,-80],[9,-74],[7,-57],[-7,-57]],blue?'#6fd0dc':'#ffd478');
   facet(g,[[0,-80],[1,-68],[7,-57],[-7,-57]],blue?'#4e94b5':'#f5a136');
   line(g,[[0,-78],[0,-57]],'#513944',1.7);line(g,[[-7,-67],[7,-67]],'#6b4642',1.6);
   line(g,[[-11,-76],[0,-87],[11,-76]],'#d0a164',2);
   oval(g,0,-91,2.6,2.7,'#f2cf7d');
   g.restore();
 }
 function banner(g,x,y,scale=1){
   g.save();g.translate(x,y);g.scale(scale,scale);shadow(g,4,5,20,6);
   facet(g,[[-4,0],[-4,-67],[3,-67],[4,0],[0,5]],'#754937');
   line(g,[[-2,-64],[-2,-5]],'#bd8654',2);
   const t=motion.matches?0:Math.sin(tGlobal*2.8+x*.004)*3.5;
   const A=[[-3,-63],[33,-64],[31+t,-30],[14+t*.5,-21],[-3,-32]];
   facet(g,A,'#47334a');
   facet(g,[[-1,-60],[31,-61],[29+t,-33],[14+t*.5,-25],[-1,-34]],'#2851a2');
   facet(g,[[-1,-60],[15,-60],[14+t*.5,-25],[-1,-34]],'#416dc3');
   line(g,[[2,-58],[2,-35],[14,-28],[26+t,-34],[27,-58]],'#ffd278',1.3);
   gem(g,14+t*.3,-44,8,'blue');
   line(g,[[-6,-65],[34,-66]],'#c99a54',4);
   oval(g,-2,-73,5,5,'#f2cb7c');
   g.restore();
 }
 function trellis(g,x,y){
   g.save();g.translate(x,y);shadow(g,5,3,35,10);
   facet(g,[[-30,-11],[22,-11],[30,-2],[25,11],[-26,11],[-33,1]],'#6c4437');
   facet(g,[[-30,-11],[22,-11],[24,-3],[-28,-3]],'#d19a5d');
   for(const sx of [-26,-11,5,22])line(g,[[sx,-1],[sx,9]],'#9d6746',1.5);
   for(let i=0;i<5;i++)bloom(g,-22+i*10,-9,.52,i);
   g.restore();
 }
 function depth(items,ox,oy){
   for(const [x,y,type,k] of ValeMap.scenery().props){
     const u=x-ox,v=y-oy;
     if(u< -100||v<-32||u>VWg+100||v>VHg+110)continue;
     items.push({y,f(){
       ctx.save();
       const dist=Math.hypot(player.x-x,player.y-y);
       if(dist<35&&player.y<=y+9&&type!=='flowers')ctx.globalAlpha=.32;
       if(type==='flowers')trellis(ctx,u,v);
       else if(type==='banner')banner(ctx,u,v,k);
       else lantern(ctx,u,v,k,type==='blue');
       ctx.restore();
     }});
   }
 }
 window.VitralFinish={shadow,gem,stone,bloom,depth};
})();
