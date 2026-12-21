/* Each piece is cut from the original painted pose, never a substitute sleeve.
 * The original gold/blue bracer, gold binding, thumb, skin and line weight
 * travel with their joint. The source is split with overlap at the elbow. */
(() => {
 const P={
 'hero-front':[
  [[136,161],[149,207],[156,244],[[127,152],[135,145],[144,148],[151,157],[157,174],[158,187],[164,198],[171,204],[172,221],[177,232],[177,246],[166,256],[155,255],[146,250],[142,241],[144,227],[141,212],[138,201],[137,179],[130,173]]],
  [[56,159],[38,206],[33,244],[[47,148],[58,145],[67,151],[68,163],[62,177],[56,185],[54,197],[52,212],[51,227],[47,249],[38,258],[25,257],[20,248],[22,229],[24,217],[26,207],[30,193],[34,183],[35,172],[40,162]]]
 ],
 'hero-side':[
  [[80,155],[78,201],[84,243],[[62,148],[72,141],[86,143],[94,149],[101,158],[103,169],[99,177],[89,181],[87,194],[93,204],[96,214],[102,226],[104,237],[100,252],[90,258],[78,258],[68,251],[63,241],[65,219],[61,211],[64,201],[65,191],[65,179],[59,173],[60,162]]]
 ],
 'hero-back':[
  [[131,157],[147,204],[156,242],[[124,147],[136,150],[145,158],[151,168],[155,185],[161,195],[164,201],[170,213],[171,226],[173,238],[170,249],[159,258],[148,254],[141,246],[139,230],[137,214],[134,198],[134,183],[129,172]]],
  [[41,155],[24,205],[19,242],[[45,146],[53,151],[50,167],[47,182],[44,195],[40,209],[38,224],[38,240],[32,253],[20,256],[12,250],[8,242],[7,228],[10,218],[12,204],[18,193],[21,178],[30,157]]]
 ],
 'luna-front':[
  [[110,154],[126,190],[137,225],[[104,146],[112,143],[121,146],[128,153],[133,166],[132,176],[138,185],[141,193],[147,206],[151,216],[150,227],[144,235],[135,240],[126,237],[119,228],[120,213],[117,200],[112,182],[109,173]]],
  [[52,153],[35,191],[32,225],[[43,147],[52,143],[59,148],[61,155],[57,168],[53,180],[50,193],[46,209],[45,227],[38,237],[29,240],[20,234],[17,226],[22,215],[22,202],[27,192],[31,181],[35,168],[38,156]]]
 ],
 'luna-side':[
  [[96,151],[96,193],[98,226],[[85,144],[95,139],[107,145],[114,155],[117,169],[115,179],[112,189],[117,197],[118,210],[119,226],[115,236],[104,242],[94,241],[85,233],[83,226],[85,212],[84,199],[82,193],[84,178],[82,168],[81,155]]]
 ],
 'luna-back':[
  [[108,151],[119,190],[128,221],[[102,140],[114,143],[122,151],[126,169],[127,179],[131,194],[134,205],[138,218],[137,228],[132,237],[123,237],[114,230],[110,218],[108,203],[108,188],[106,168]]],
  [[42,150],[26,189],[17,221],[[39,141],[46,143],[46,155],[44,169],[38,184],[36,197],[31,211],[30,223],[25,234],[17,240],[8,233],[5,224],[5,214],[11,200],[13,188],[19,175],[24,159],[30,150]]]
 ]
 };
 const bank=new WeakMap();
 function path(g,poly){g.beginPath();poly.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();}
 function length(a,b){return Math.hypot(b[0]-a[0],b[1]-a[1]);}
 // A fixed line on each source pose marks where the single glove begins.
 // Half-open raster bands give each pixel exactly one owner: sleeve, forearm, or glove.
 const cuffs={'hero-front':[235,234],'hero-side':[232],'hero-back':[232,234],
   'luna-front':[215,215],'luna-side':[215],'luna-back':[210,210]};
 function bands(h,split,wrist){
   if(!(split>0&&wrist>split&&wrist<=h))return [];
   return [[0,split],[split,wrist],[wrist,h]];
 }
 function areas(g,low,high,w){g.beginPath();g.rect(0,low,w,high-low);g.clip();}
 function texture(img,outline,lo,hi){
   const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
   const g=c.getContext('2d');
   path(g,outline);g.clip();areas(g,lo,hi,c.width);g.drawImage(img,0,0);
   // The red original cape runs behind the arms. Do not drag its exposed
   // pixels around with the sleeve when articulating the arm.
   const px=g.getImageData(0,0,c.width,c.height),data=px.data;
   if(data.length===c.width*c.height*4){
     for(let i=0;i<data.length;i+=4){
       const [r,gg,b]=data.subarray(i,i+3);
       if(r>75&&r>gg*1.70&&r>b*1.42)data[i+3]=0;
     }
     g.putImageData(px,0,0);
   }
   return c;
 }
 function get(img,key,i){
   let repo=bank.get(img);if(!repo){repo=new Map();bank.set(img,repo);}
   const orient=P[key];if(!orient)return null;
   if(!orient[i])return null; // Never synthesize the opposite hand from the near limb.
   const side=i,id=key+'/'+side;
   if(repo.has(id))return repo.get(id);
   const [a,b,c,p]=orient[side],L=length(a,b),K=length(b,c);
   const pieces=bands(img.height,b[1],cuffs[key][side]).map(([lo,hi])=>texture(img,p,lo,hi));
   const cuff=cuffs[key][side],wr=(cuff-b[1])/(c[1]-b[1]),wrist=[b[0]+(c[0]-b[0])*wr,cuff];
   const arm={a,b,c,wrist,L,K,upper:pieces[0],brace:pieces[1],hand:pieces[2]};
   repo.set(id,arm);return arm;
 }
 function affine(g,tex,a,b,x,y,width=1){
   const L=length(a,b)||1,N=Math.max(1,length(x,y));
   g.save();g.translate(...x);g.rotate(Math.atan2(y[1]-x[1],y[0]-x[0]));g.scale(N/L,width);
   g.rotate(-Math.atan2(b[1]-a[1],b[0]-a[0]));g.translate(-a[0],-a[1]);g.drawImage(tex,0,0);g.restore();
 }
 function elbow(A,B,prefer,L,K){
   const dx=B[0]-A[0],dy=B[1]-A[1],d0=Math.hypot(dx,dy)||1,
      d=Math.max(Math.abs(L-K)+2,Math.min(L+K-2,d0)),ux=dx/d0,uy=dy/d0;
   const z=(L*L-K*K+d*d)/(2*d),h=Math.sqrt(Math.max(0,L*L-z*z)),px=A[0]+z*ux,py=A[1]+z*uy;
   const side=(-uy*(prefer[0]-px)+ux*(prefer[1]-py))<0?-1:1;
   return [px-uy*h*side,py+ux*h*side];
 }
 function draw(g,img,key,side,socket,preferred,grip,part='limb',profileFar=false){
   const A=get(img,key,side);if(!A)return false;
   // Shorten the far limb only in screen projection; never narrow its painted armor.
   const foreshorten=(profileFar||key.endsWith('side')&&side===1)?.77:!key.endsWith('side')?.87:.98;
   const e=elbow(socket,grip,preferred,A.L*foreshorten,A.K*foreshorten);
   const width=(profileFar||side===1&&key.endsWith('side'))?.92:1;
   if(part==='limb'){
     const dx=grip[0]-e[0],dy=grip[1]-e[1],len=Math.hypot(dx,dy)||1;
     const gap=length(A.wrist,A.c),wrist=[grip[0]-dx/len*gap,grip[1]-dy/len*gap];
     affine(g,A.upper,A.a,A.b,socket,e,width);affine(g,A.brace,A.b,A.wrist,e,wrist,width);
   }
   if(part==='hand'){
     // The glove is rigid, never stretched with the forearm. Its center
     // is pinned to the item socket even when the elbow folds.
     const angle=Math.atan2(grip[1]-e[1],grip[0]-e[0])-Math.atan2(A.c[1]-A.b[1],A.c[0]-A.b[0]);
     g.save();g.translate(...grip);g.rotate(angle);g.translate(-A.c[0],-A.c[1]);g.drawImage(A.hand,0,0);g.restore();
   }
   return true;
 }
 window.ValeOriginalLimbs={draw,bands};
})();
