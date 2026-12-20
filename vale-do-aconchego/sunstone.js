/* Bridge-derived masonry. Rendered on the landscape cache, never changes collision. */
(() => {
 const palette=['#ebcf9c','#f1dab3','#ddb991','#ecd2a4','#f7e4be','#d1b28b','#e4c59d'];
 const wall=['#b99172','#c8a486','#af886c','#c19b7b'];
 const grain=(n)=>((Math.sin(n*17.61+7.46)*27318.47)%1+1)%1;
 function poly(g,p,c){
   g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill();
 }
 function line(g,p,c,w){
   g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke();
 }
 function spine(points){
   const samples=[points[0]];
   for(let i=0;i<points.length-1;i++){
     const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],d=points[Math.min(points.length-1,i+2)];
     const n=Math.max(5,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/7));
     for(let k=1;k<=n;k++){
       const t=k/n,t2=t*t,t3=t2*t;
       samples.push(b.map((v,j)=>.5*(2*v+(-a[j]+c[j])*t+(2*a[j]-5*v+4*c[j]-d[j])*t2+(-a[j]+3*v-3*c[j]+d[j])*t3)));
     }
   }
   let s=0;
   const ribbon=samples.map(([x,y],i)=>{
     const p=samples[Math.max(0,i-1)],q=samples[Math.min(samples.length-1,i+1)],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1;
     if(i)s+=Math.hypot(x-samples[i-1][0],y-samples[i-1][1]);
     return [s,x,y,-(q[1]-p[1])/l,(q[0]-p[0])/l];
   });
   function at(s,offset){
     s=Math.min(ribbon.at(-1)[0],Math.max(0,s));
     let i=1,j=ribbon.length-1;
     while(i<j){const m=(i+j)>>1;if(ribbon[m][0]<s)i=m+1;else j=m;}
     const a=ribbon[i-1],b=ribbon[i],t=(s-a[0])/Math.max(1e-6,b[0]-a[0]);
     return [a[1]+(b[1]-a[1])*t+offset*(a[3]+(b[3]-a[3])*t),
             a[2]+(b[2]-a[2])*t+offset*(a[4]+(b[4]-a[4])*t)];
   }
   return {length:ribbon.at(-1)[0],ribbon,at};
 }
 function path(g,points,width){
   const {length,ribbon,at}=spine(points),lanes=width>57?4:3,rowW=width/lanes;
   const bounds=(margin)=>ribbon.map(([s])=>at(s,-width/2-margin)).concat(ribbon.slice().reverse().map(([s])=>at(s,width/2+margin)));
   poly(g,bounds(8),'#425e4538');poly(g,bounds(5),'#717e5155');poly(g,bounds(3),'#c2a98a');poly(g,bounds(.2),'#a58871');
   g.save();
   const P=bounds(0);g.beginPath();P.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.clip();
   let seed=42;
   for(let row=0;row<lanes;row++){
     const lo=-width*.5+row*rowW+1.15,hi=lo+rowW-2.25;
     for(let s=row%2?-11:0;s<length-.75;){
       const n=seed++,len=20+6*grain(n),a=Math.max(0,s+.6),b=Math.min(length,s+len-1);
       s+=len;if(b-a<2)continue;
       const Q=[at(a,lo+2),at(a+2,lo),at(b-2,lo),at(b,lo+2),at(b,hi-1),at(b-2,hi),at(a+2,hi),at(a,hi-2)];
       poly(g,Q,palette[(n+row*4)%palette.length]);
       poly(g,[Q[4],Q[5],Q[6],at(a+2,hi-2.4),at(b-2.5,hi-2.5)],wall[n%4]);
       line(g,[Q[0],Q[1],Q[2]],'#fff2cea7',1.15);
       if(n%3===0){
         const x=a+(b-a)*.43;line(g,[at(x,lo+4),at(x+4,lo+4.5)],'#fff8e178',.65);
         line(g,[at(x+3,hi-4),at(x+5,hi-4)],'#96736662',.9);
       }
       if(n%5===0){
         const x=a+(b-a)*.64;line(g,[at(x,lo+4),at(x-1,lo+6),at(x+2,lo+9)],'#a0856972',.8);
       }
       if((row===0||row===lanes-1)&&n%11===0){
         const u=row===0?lo+1:hi-1;line(g,[at(a+3,u),at(a+5,u-1.4),at(a+9,u)],'#7d934e',1.8);
       }
     }
   }
   g.restore();
   for(let d=15;d<length-10;d+=14+grain(d)*13)for(const side of [-1,1]){
     const off=side*(width/2+3+7*grain(d+side)),[x,y]=at(d,off);
     if(grain(d*2+side)<.48)continue;
     line(g,[[x-3,y+1],[x,y],[x+1,y-3],[x+3,y-4]],side>0?'#526b45b0':'#99aa69cd',1.2);
   }
 }
 function courtyard(g,x,y,cols=4,rows=2){
   poly(g,[[x-5,y-2],[x+cols*19+2,y-2],[x+cols*19+7,y+rows*13+2],[x-8,y+rows*13+2]],'#af957a');
   for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
     let a=x+col*19+(row%2?2:-2);
     VitralFinish.stone(g,a,y+row*13,17,12,row*9+col);
   }
 }
 // A continuous masonry bed. All branches, junctions and plaza use the same
 // world-aligned joints; clip their union once so there are no double edges.
 function section(g,p){
   const area=p.reduce((a,q,i)=>{const n=p[(i+1)%p.length];return a+q[0]*n[1]-n[0]*q[1];},0);
   (area>=0?p:p.slice().reverse()).forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
   g.closePath();
 }
 function course(g,box){
   const [l,t,r,b]=box;
   g.fillStyle='#aa8d71';g.fillRect(l,t,r-l,b-t);
   for(let row=Math.floor(t/15);row<=Math.ceil(b/15);row++){
     const shift=(row&1)*11;
     for(let col=Math.floor((l-shift)/22);col<=Math.ceil((r-shift)/22);col++){
       const x=col*22+shift,y=row*15,seed=Math.abs(row*37+col*71)%840;
       const p=[[x+1,y+3],[x+3,y+1],[x+19,y+1],[x+21,y+3],[x+21,y+12],[x+19,y+14],[x+3,y+14],[x+1,y+12]];
       poly(g,p,palette[seed%palette.length]);
       poly(g,[p[4],p[5],p[6],p[7],[x+3,y+11],[x+20,y+11]],wall[seed%4]);
       line(g,[p[0],p[1],p[2]],'#fff4d3c9',.9);
       if(seed%4===0)line(g,[[x+8,y+6],[x+12,y+7],[x+14,y+8]],'#94746066',.65);
     }
   }
 }
 function masonry(g,polygon,box){
   g.save();g.beginPath();section(g,polygon);g.clip();course(g,box);g.restore();
 }
 function network(g,paths,pads){
   const strips=paths.map(({samples,width})=>({ribbon:samples.map(([x,y],i)=>{
     const a=samples[Math.max(0,i-1)],b=samples[Math.min(samples.length-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
     return [x,y,-(b[1]-a[1])/d,(b[0]-a[0])/d];
   }),width}));
   function whole(g,pad){
     g.beginPath();
     for(const {ribbon,width} of strips){
       const d=width/2+pad,side=(p,k)=>[p[0]+p[2]*k,p[1]+p[3]*k];
       section(g,ribbon.map(p=>side(p,d)).concat(ribbon.slice().reverse().map(p=>side(p,-d))));
     }
     for(const p of pads){
       let x=0,y=0;for(const q of p){x+=q[0]/p.length;y+=q[1]/p.length;}
       section(g,p.map(([u,v])=>{const d=Math.hypot(u-x,v-y)||1;return [u+(u-x)*pad/d,v+(v-y)*pad/d];}));
     }
   }
   whole(g,5);g.fillStyle='#526a4970';g.fill();
   whole(g,2.2);g.fillStyle='#c3a786';g.fill();
   // Course computation only inside coarse blocks intersecting the reserved lane.
   const bins=new Set(),S=104;
   const add=(x,y,r)=>{for(let u=Math.floor((x-r)/S);u<=Math.floor((x+r)/S);u++)for(let v=Math.floor((y-r)/S);v<=Math.floor((y+r)/S);v++)bins.add(u+','+v);};
   for(const r of paths)for(const [x,y] of r.samples)add(x,y,r.width/2+3);
   for(const p of pads){
     const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);
     for(let i=Math.floor(Math.min(...xs)/S);i<=Math.floor(Math.max(...xs)/S);i++)for(let j=Math.floor(Math.min(...ys)/S);j<=Math.floor(Math.max(...ys)/S);j++)bins.add(i+','+j);
   }
   g.save();whole(g,0);g.clip();
   for(const key of bins){
     const [i,j]=key.split(',').map(Number),x=i*S,y=j*S;
     g.save();g.beginPath();g.rect(x,y,S,S);g.clip();course(g,[x,y,x+S,y+S]);g.restore();
   }
   g.restore();
 }
 window.Sunstone={path,courtyard,masonry,network};
})();
