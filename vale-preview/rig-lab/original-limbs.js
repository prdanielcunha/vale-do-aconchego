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
   path(g,outline);g.clip();areas(g,lo,hi,c.width);g.drawImage(img,0,0);return c;
 }
 function get(img,key,i){
   let repo=bank.get(img);if(!repo){repo=new Map();bank.set(img,repo);}
   const orient=P[key];if(!orient)return null;
   const side=orient[i]?i:0,id=key+'/'+side;
   if(repo.has(id))return repo.get(id);
   const [a,b,c,p]=orient[side],L=length(a,b),K=length(b,c);
   const pieces=bands(img.height,b[1],cuffs[key][side]).map(([lo,hi])=>texture(img,p,lo,hi));
   const arm={a,b,c,L,K,upper:pieces[0],brace:pieces[1],hand:pieces[2]};
   repo.set(id,arm);return arm;
 }
 function affine(g,tex,a,b,x,y,width=1){
   const L=length(a,b)||1,N=Math.max(1,length(x,y));
   g.save();g.translate(...x);g.rotate(Math.atan2(y[1]-x[1],y[0]-x[0]));g.scale(N/L,width);
   g.rotate(-Math.atan2(b[1]-a[1],b[0]-a[0]));g.translate(-a[0],-a[1]);g.drawImage(tex,0,0);g.restore();
 }
 // Resolve one physical pose. Props and glove use the returned grip, not the requested target.
 function pose(key,side,socket,preferred,target){
   const orient=P[key];if(!orient||!socket||!preferred||!target)return null;
   const i=orient[side]?side:0,[a,b,c]=orient[i];
   if(![socket,preferred,target].every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)))return null;
   const projection=key.endsWith('side')&&side===1?.77:!key.endsWith('side')?.87:.98;
   const L=length(a,b)*projection,K=length(b,c)*projection;
   const dx=target[0]-socket[0],dy=target[1]-socket[1],raw=Math.hypot(dx,dy);
   const ux=raw>1e-6?dx/raw:0,uy=raw>1e-6?dy/raw:1;
   // Also prevent a completely folded elbow, which makes the glove overlap the shoulder.
   const min=Math.max(Math.abs(L-K)+2,(L+K)*.46),max=L+K-2;
   const d=Math.max(min,Math.min(max,raw)),grip=[socket[0]+ux*d,socket[1]+uy*d];
   const z=(L*L-K*K+d*d)/(2*d),h=Math.sqrt(Math.max(0,L*L-z*z));
   const px=socket[0]+z*ux,py=socket[1]+z*uy;
   const sign=(-uy*(preferred[0]-px)+ux*(preferred[1]-py))<0?-1:1;
   return {socket:[...socket],elbow:[px-uy*h*sign,py+ux*h*sign],grip,L,K,projection,clamped:Math.abs(d-raw)>1e-6};
 }
 function rigidHand(g,tex,a,b,e,grip,width,projection){
   // Rotate around the actual painted palm. The glove has the same projection as the
   // forearm, without deriving its size from how far the requested target was.
   g.save();g.translate(...grip);
   g.rotate(Math.atan2(grip[1]-e[1],grip[0]-e[0]));
   g.scale(projection,width);g.rotate(-Math.atan2(b[1]-a[1],b[0]-a[0]));
   g.translate(-b[0],-b[1]);g.drawImage(tex,0,0);g.restore();
 }
 function draw(g,img,key,side,socket,preferred,grip,part='limb'){
   if(!img)return false;
   const A=get(img,key,side),p=pose(key,side,socket,preferred,grip);if(!A||!p)return false;
   const width=side===1&&key.endsWith('side')?.92:1;
   if(part==='limb'){affine(g,A.upper,A.a,A.b,p.socket,p.elbow,width);affine(g,A.brace,A.b,A.c,p.elbow,p.grip,width);}
   if(part==='hand')rigidHand(g,A.hand,A.b,A.c,p.elbow,p.grip,width,p.projection);
   return true;
 }
 window.ValeOriginalLimbs={draw,bands,pose};
})();
