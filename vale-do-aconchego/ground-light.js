(function(root){
 const duration=.32;
 function create(){
   let cell=null, entered=-Infinity,last=-Infinity, wasMoving=false;
   return {tick(frame){
     if(!frame.legal||frame.blocked){cell=null;entered=last=-Infinity;wasMoving=false;return null;}
     const {i,j,moving,time}=frame;
     if(moving){
       if(!cell||!wasMoving||i!==cell[0]||j!==cell[1])entered=time;
       last=time;
     }
     cell=[i,j];wasMoving=moving;
     const age=time-last;if(age<0||age>=.22||(frame.reduced&&!moving))return null;
     const pulse=frame.reduced?0:Math.max(0,1-(time-entered)/duration);
     return {i,j,alpha:(.67+.30*pulse)*(1-age/.22)**1.55};
   }};
 }
 function corners(g,x,y,halfW,halfH,length,color,width,all){
   g.strokeStyle=color;g.lineWidth=width;g.lineJoin='round';g.lineCap='round';g.beginPath();
   for(const sx of [-1,1])for(const sy of [-1,1]){
     if(!all&&sx!==sy)continue;
     g.moveTo(x+sx*(halfW-length),y+sy*halfH);
     g.lineTo(x+sx*halfW,y+sy*halfH);
     g.lineTo(x+sx*halfW,y+sy*(halfH-length));
   }
   g.stroke();
 }
 const api={create,corners,duration};
 if(typeof module==='object'&&module.exports)module.exports=api;else root.ValeGroundLight=api;
})(typeof window==='object'?window:globalThis);
