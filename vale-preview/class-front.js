/* Vitral Vivo – articulated original-art training rig.
   A sleeve is a two-bone skinned mesh. The painted hand and its equipment
   form ONE rigid wrist attachment. No whole-character angle is used as
   a substitute for a gesture. All coordinates are in the approved atlas. */
(() => {
 const ids=['guard','rogue','ranger','mage','weaver'];
 const ranges=[[55,415],[425,780],[793,1140],[1155,1535],[1555,1920]];
 const sheet=new Image();sheet.src='./art-v2/candidates/lote-01/04-kael-luna-cinco-classes.png';
 const cache=new Map();
 const arm=(S,E,W,grip,sleeve,held,extra={})=>({S,E,W,grip,sleeve,held,...extra});
 // R/L are the character's right and left, never the camera's.
 const rigs={
 guard:[
  {foot:[190,375],
   R:arm([132,190],[122,215],[108,235],[87,241],[[115,191],[141,193],[141,210],[130,230],[111,246],[100,230],[100,213]],[[0,65],[86,65],[87,172],[101,176],[115,194],[111,221],[110,241],[106,262],[109,281],[67,282],[35,234],[0,187]],{patch:[148,254,12,35]}),
   L:arm([236,181],[248,210],[260,238],[281,245],null,[[218,190],[235,186],[253,177],[275,157],[284,166],[300,175],[314,177],[329,171],[335,188],[340,219],[337,245],[329,269],[316,288],[300,305],[285,322],[276,324],[259,313],[243,298],[231,281],[222,260],[216,238],[213,213],[215,197]],{shield:true,restore:[[215,189],[241,184],[255,207],[253,251],[261,274],[296,302],[313,330],[313,359],[280,363],[255,346],[231,326],[214,316]]})},
  {foot:[207,391],center:207,
   R:arm([153,202],[140,226],[117,245],[100,251],[[134,205],[161,209],[160,228],[143,245],[121,258],[111,243],[115,223]],[[0,83],[73,84],[72,123],[84,160],[93,188],[110,189],[128,207],[122,230],[118,249],[115,268],[115,290],[59,292],[14,247],[0,188]],{patch:[161,269,12,36]}),
   L:arm([249,194],[258,220],[269,251],[294,260],null,[[232,199],[252,197],[269,188],[284,173],[297,183],[312,189],[331,191],[343,187],[350,200],[354,226],[350,255],[342,282],[329,303],[313,322],[303,330],[294,331],[274,319],[260,307],[247,288],[238,270],[232,248],[229,223]],{shield:true,restore:[[231,196],[251,192],[267,219],[266,272],[279,299],[316,335],[328,366],[308,377],[280,370],[254,344],[230,329]]})}
 ],
 rogue:[
  {foot:[177,375],
   R:arm([121,187],[102,215],[86,238],[74,243],[[106,186],[133,186],[125,208],[114,231],[93,244],[73,227],[84,208]],[[67,212],[89,214],[101,237],[91,263],[86,280],[68,318],[25,343],[8,343],[22,307],[49,266],[54,239]],{patch:[122,240,12,38]}),
   L:arm([228,187],[250,216],[268,239],[277,242],[[218,185],[241,187],[255,202],[267,221],[281,234],[263,250],[243,231],[233,213]],[[258,218],[277,217],[291,231],[300,257],[306,281],[335,336],[354,344],[311,341],[278,300],[261,276],[252,246]],{patch:[223,239,12,39]})},
  {foot:[191,394],
   R:arm([147,199],[128,229],[106,251],[93,250],[[133,198],[161,200],[153,226],[138,245],[114,259],[94,242],[105,224]],[[83,229],[108,229],[119,250],[115,276],[101,300],[71,335],[38,354],[24,355],[43,319],[65,282],[72,253]],{patch:[150,259,11,33]}),
   L:arm([239,200],[260,228],[286,250],[296,252],[[228,198],[251,200],[267,219],[281,231],[295,247],[279,263],[260,247],[247,232]],[[280,230],[299,229],[313,248],[319,277],[334,307],[355,345],[355,355],[333,347],[302,315],[282,279],[272,254]],{patch:[239,257,12,34]})}
 ],
 ranger:[
  {foot:[171,375],
   R:arm([137,192],[119,226],[108,250],[106,263],[[134,183],[149,191],[143,210],[132,229],[124,250],[90,252],[92,231],[102,204],[118,190]],[[92,242],[124,243],[124,271],[111,280],[92,273],[86,255]],{cape:[73,245,19,57]}),
   L:arm([216,195],[236,218],[254,235],[268,239],null,null),cord:[[274,124],[236,202],[234,240],[229,330]]},
  {foot:[190,394],
   R:arm([161,205],[140,238],[128,262],[129,274],[[158,198],[174,205],[167,224],[154,244],[146,261],[112,263],[114,242],[126,221],[142,204]],[[114,253],[147,255],[145,285],[132,290],[116,282],[110,266]],{cape:[96,267,18,63]}),
   L:arm([227,209],[246,231],[261,247],[276,252],null,null),cord:[[282,146],[246,218],[245,254],[242,342]]}
 ],
 mage:[
  {foot:[204,376],
   R:arm([163,181],[135,211],[103,218],[89,220],[[153,178],[173,184],[161,207],[151,233],[139,260],[123,281],[108,276],[98,250],[99,206],[119,200]],[[25,51],[91,48],[113,56],[125,80],[128,109],[125,124],[121,129],[127,148],[108,153],[97,152],[98,165],[94,179],[91,199],[102,199],[108,212],[106,231],[99,236],[104,335],[113,348],[105,377],[86,379],[80,351],[83,335],[79,235],[70,234],[69,204],[80,197],[78,191],[68,180],[68,172],[49,177],[44,159],[47,143],[28,141],[25,124],[30,110],[31,81]],{staff:true,gem:[78,98],restore:[[117,185],[161,179],[171,200],[158,231],[151,269],[123,304],[109,328],[96,324],[99,280],[111,250]]}),
   L:arm([249,178],[270,218],[296,241],[310,237],[[245,183],[265,181],[276,206],[296,228],[311,243],[305,270],[290,292],[273,270],[261,244],[253,226]],[[247,165],[271,163],[298,173],[315,164],[336,159],[345,163],[354,173],[358,225],[336,229],[324,241],[318,249],[304,249],[287,242],[267,231],[246,228]],{restore:[[246,179],[274,183],[282,222],[293,265],[302,298],[280,313],[252,283],[245,233]]})},
  {foot:[216,394],
   R:arm([171,194],[145,224],[108,231],[96,234],[[161,190],[183,197],[171,224],[157,254],[143,280],[127,291],[112,281],[102,253],[103,218],[125,211]],[[24,59],[83,55],[99,58],[107,67],[111,85],[114,105],[110,124],[119,135],[120,148],[113,152],[104,150],[97,148],[96,162],[95,177],[91,211],[105,209],[112,222],[110,241],[104,247],[119,350],[132,365],[121,396],[102,397],[96,371],[99,353],[85,246],[77,242],[77,212],[83,205],[78,192],[69,181],[66,171],[49,181],[44,171],[44,153],[54,143],[47,143],[31,141],[26,131],[29,111],[28,81]],{staff:true,gem:[75,107],restore:[[131,197],[172,190],[183,219],[163,257],[157,292],[132,323],[115,342],[102,335],[110,290],[122,260]]}),
   L:arm([260,191],[280,234],[302,249],[319,249],[[257,193],[279,191],[292,225],[308,243],[326,251],[319,278],[304,299],[290,283],[274,259],[264,235]],[[256,175],[274,175],[301,185],[320,175],[341,171],[353,175],[359,185],[361,236],[340,238],[328,249],[324,257],[309,259],[293,252],[275,243],[255,239]],{restore:[[260,193],[288,196],[299,232],[315,286],[315,313],[291,331],[269,300],[258,257]]})}
 ],
 weaver:[
  {foot:[199,376],
   R:arm([158,198],[139,232],[110,235],[95,235],[[151,196],[170,201],[165,221],[151,250],[138,277],[125,293],[111,292],[102,276],[104,235],[120,218]],[[18,78],[66,77],[96,80],[117,93],[130,104],[131,119],[125,124],[138,140],[142,154],[133,180],[119,190],[116,217],[123,221],[115,239],[110,251],[104,256],[109,335],[116,347],[104,373],[85,373],[83,348],[87,335],[82,250],[78,249],[76,224],[84,219],[78,208],[65,193],[55,184],[47,196],[36,194],[37,178],[26,171],[28,149],[20,145],[18,131],[41,112],[46,88]],{staff:true,gem:[113,162],restore:[[137,199],[167,196],[179,218],[155,257],[142,284],[127,312],[114,337],[89,337],[91,287],[113,253]]}),
   L:arm([246,207],[261,236],[279,249],[288,264],[[241,202],[254,202],[275,217],[286,233],[291,246],[278,261],[270,284],[257,289],[253,266],[247,243]],[[276,238],[292,237],[300,250],[302,274],[290,281],[278,273],[274,252]],{restore:[[249,216],[269,222],[281,253],[287,281],[277,305],[256,286],[246,259]]})},
  {foot:[209,393],
   R:arm([173,213],[153,245],[119,248],[98,248],[[166,210],[186,215],[177,244],[159,275],[143,300],[130,306],[118,299],[109,280],[110,248],[128,228]],[[11,94],[67,91],[101,100],[119,109],[125,121],[121,136],[130,147],[135,162],[127,184],[115,198],[114,224],[126,231],[120,254],[112,260],[118,354],[131,369],[120,395],[100,395],[95,369],[101,354],[91,263],[82,261],[80,237],[87,231],[81,219],[62,202],[54,204],[49,214],[37,210],[39,190],[23,191],[18,177],[27,153],[12,150],[13,135],[37,119],[45,99]],{staff:true,gem:[110,174],restore:[[151,212],[184,209],[190,236],[166,276],[145,305],[133,334],[116,354],[93,352],[96,310],[118,271]]}),
   L:arm([259,217],[279,246],[291,262],[307,271],[[255,215],[270,218],[293,232],[303,249],[308,260],[291,275],[288,294],[273,305],[264,280],[259,249]],[[290,249],[308,248],[317,260],[321,278],[312,286],[300,281],[291,269]],{restore:[[262,230],[287,237],[303,266],[313,299],[291,321],[272,297],[260,268]]})}
 ]
 };
 const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 const rad=d=>d*Math.PI/180;
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],add=(a,b)=>[a[0]+b[0],a[1]+b[1]],mul=(a,k)=>[a[0]*k,a[1]*k];
 const rotate=(p,o,a)=>{const [x,y]=sub(p,o);return add(o,[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)])};
 function phase(move,time){
  if(!move||!Number.isFinite(time)||time<0||time>=move.duration)return {wind:0,drive:0,hold:0,active:false};
  const r=move.release,w=r*.52;
  return {wind:time<r?smooth(time/w)*(1-smooth((time-w)/(r-w))):0,drive:time<r?smooth((time-w)/(r-w)):1-smooth((time-r)/(move.duration-r)),hold:smooth(time/(r*.82))*(1-smooth((time-r)/(move.duration-r))),active:true};
 }
 // Three independently keyed joint angles, in degrees, shoulder / elbow / wrist.
 // Deliberate anticipation then acceleration; recovery returns exactly to rest.
 function motion(id,move,time){
  const p=phase(move,time),{wind:w,drive:d,hold:h}=p,f=move?.fx;
  const v=(a,b,c)=>[rad(a),rad(b),rad(c)];
  let R=v(0,0,0),L=v(0,0,0),tilt=0,step=0,lift=0;
  switch(f){
   case 'blade': R=v(12*w+14*d,-12*w+26*d,14*w-88*d);step=-13*d;break;
   case 'taunt': L=v(-20*h,-24*h,34*h);break;
   case 'shield': L=v(-16*w-30*d,-12*w-22*d,16*w+40*d);step=-5*w+26*d;break;
   case 'ward': L=v(-33*h,-35*h,47*h);break;
   case 'knife': R=v(8*w+21*d,-17*w+28*d,-13*w+14*d);step=-12*d;break;
   case 'shadow': L=v(-12*w-22*d,18*w-28*d,8*w-18*d);R=v(11*d,-9*d,3*d);step=12*d;break;
   case 'rush': R=v(23*d,26*d,10*d);L=v(-26*d,-29*d,-10*d);step=28*d;break;
   case 'veil': R=v(15*h,17*h,-10*h);L=v(-15*h,-18*h,10*h);break;
   case 'arrow':case 'precise':case 'repel':
    R=v(-28*h,-68*h,7*h);step=f==='repel'?-7*d:0;break;
   case 'stride': R=v(24*h,-19*h,-5*h);step=-25*d;lift=3*h;break;
   case 'spark': R=v(-10*w+23*d,10*w+17*d,-8*w-57*d);L=v(-5*h,-12*h,7*h);break;
   case 'pulse': R=v(22*h,21*h,-47*h);L=v(-19*h,-23*h,27*h);break;
   case 'orb': R=v(-13*w+22*d,11*w+26*d,-12*w-72*d);L=v(-8*h,-17*h,18*h);break;
   case 'barrier': R=v(10*h,15*h,-26*h);L=v(-20*h,-32*h,26*h);break;
   case 'seed': R=v(-9*w+18*d,11*w+15*d,-8*w-46*d);L=v(-10*h,-20*h,12*h);break;
   case 'circle': R=v(13*h,21*h,-37*h);L=v(-24*h,-38*h,24*h);break;
   case 'thread': R=v(-11*w+20*d,8*w+21*d,-8*w-56*d);L=v(-16*h,-26*h,9*h);break;
   case 'bond': R=v(9*h,16*h,-28*h);L=v(-31*h,-36*h,23*h);break;
  }
  return {R,L,tilt,step,lift,p};
 }
 function joint(a,angles){
  const [u,e,w]=angles;
  const E=rotate(a.E,a.S,u);
  const W=add(E,sub(rotate(a.W,a.E,u+e),a.E));
  const heldAngle=u+e+w;
  const grip=add(W,sub(rotate(a.grip,a.W,heldAngle),a.W));
  return {E,W,grip,heldAngle,upper:u,lower:u+e,active:angles.some(x=>Math.abs(x)>.001)};
 }
 function heldPoint(a,j,p){return add(j.W,sub(rotate(p,a.W,j.heldAngle),a.W))}
 function skinPoint(a,j,p){
  const upper=rotate(p,a.S,j.upper),lower=add(j.E,sub(rotate(p,a.E,j.lower),a.E));
  const axis=sub(a.W,a.S),len=Math.hypot(...axis),n=mul(axis,1/len),q=sub(p,a.E),t=smooth((q[0]*n[0]+q[1]*n[1]+11)/22);
  return add(mul(upper,1-t),mul(lower,t));
 }
 const path=(g,poly)=>{g.beginPath();poly.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()};
 function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 function cut(src,poly,w,h){if(!poly)return null;const c=canvas(w,h),g=c.getContext('2d');path(g,poly);g.clip();g.drawImage(src,0,0);return c}
 function erase(g,poly){if(!poly)return;g.save();g.globalCompositeOperation='destination-out';path(g,poly);g.fill();g.restore()}
 // Remove isolated extraction flecks from alpha masks without changing
 // the painted pixels on the actual connected silhouette.
 function cleanIslands(c){
  const g=c.getContext('2d'),{width:w,height:h}=c,im=g.getImageData(0,0,w,h),d=im.data,seen=new Uint8Array(w*h),groups=[];let largest=0;
  for(let i=0;i<w*h;i++){
   if(seen[i]||d[i*4+3]<24)continue;
   const q=[i];seen[i]=1;
   for(let n=0;n<q.length;n++){
    const k=q[n],x=k%w,y=(k/w)|0;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
     const xx=x+dx,yy=y+dy;if(xx<0||xx>=w||yy<0||yy>=h)continue;
     const j=yy*w+xx;if(!seen[j]&&d[j*4+3]>=24){seen[j]=1;q.push(j)}
    }
   }
   groups.push(q);largest=Math.max(largest,q.length);
  }
  const keep=new Uint8Array(w*h);
  for(const q of groups)if(q.length>=Math.min(175,largest*.035))for(const i of q)keep[i]=1;
  for(let i=0;i<w*h;i++)if(d[i*4+3]&&!keep[i]){
   let near=false;const x=i%w,y=(i/w)|0;
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=x+dx,yy=y+dy;if(xx>=0&&xx<w&&yy>=0&&yy<h&&keep[yy*w+xx])near=true}
   if(!near)d[i*4+3]=0;
  }
  g.putImageData(im,0,0);
 }
 function model(id,gender){
  const i=ids.indexOf(id),s=gender==='menina'?1:0;if(i<0||!sheet.complete||!sheet.naturalWidth)return null;
  const key=id+s;if(cache.has(key))return cache.get(key);
  const [x,r]=ranges[i],w=r-x,h=s?407:386,y=s?386:0,rig=rigs[id][s],src=canvas(w,h);src.getContext('2d').drawImage(sheet,x,y,w,h,0,0,w,h);
  const parts={};
  for(const side of ['R','L']){
   const a=rig[side],limb=cut(src,a.sleeve,w,h),held=cut(src,a.held,w,h);
   // The two masks can overlap at the cuff, but only the wrist layer owns
   // the hand/equipment pixels. Sleeve is guaranteed to contain no second hand.
   if(limb)erase(limb.getContext('2d'),a.held);
   if(held)cleanIslands(held);
   parts[side]={limb,held};
  }
  const m={src,w,h,rig,parts,bodies:new Map()};cache.set(key,m);return m;
 }
 function cleanCord(g,m){
  const [a,b,c,d]=m.rig.cord;g.save();g.globalCompositeOperation='destination-out';g.lineWidth=10;g.lineCap='round';g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();g.restore();
  g.save();path(g,[[c[0]-4,c[1]],[c[0]+4,c[1]],[d[0]+4,d[1]],[d[0]-4,d[1]]]);g.clip();g.drawImage(m.src,-8,0);g.restore();
 }
 function restoreUnder(g,m,a){
  // Limit restoration to the *removed area*, never paint over untouched
  // armor. The torso mirror keeps the same belt and gemstone alignment.
  g.save();
  g.beginPath();
  for(const poly of [a.sleeve,a.held])if(poly){poly.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()}
  g.clip('nonzero');
  if(a.cape){
   const ps=[...a.sleeve,...a.held],xs=ps.map(p=>p[0]),ys=ps.map(p=>p[1]);
   g.drawImage(m.src,...a.cape,Math.min(...xs),Math.min(...ys),Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys));
  }else if(a.patch){
   // Small dark cloth sample only underneath the sleeve; no weapon-area fill.
   g.save();path(g,a.sleeve);g.clip();const xs=a.sleeve.map(p=>p[0]),ys=a.sleeve.map(p=>p[1]);
   g.drawImage(m.src,...a.patch,Math.min(...xs),Math.min(...ys),Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys));g.restore();
  }
  if(a.restore){
   g.save();if(!a.shield){path(g,a.restore);g.clip()}
   const cx=m.rig.center||m.rig.foot[0];
   if(a.shield){
    const clean=canvas(m.w,m.h),cg=clean.getContext('2d');cg.drawImage(m.src,0,0);
    erase(cg,m.rig.R.held);
    // Reconstruct the little missing cape corner beneath the sword pommel.
    // Sample the same painted red lining, not a new or generic armor sprite.
    cg.save();cg.globalCompositeOperation='destination-over';cg.beginPath();cg.moveTo(cx-44,188);cg.lineTo(cx-66,220);cg.lineTo(cx-92,280);cg.lineTo(cx-110,306);cg.lineTo(cx-114,326);cg.lineTo(cx-92,348);cg.lineTo(cx-68,347);cg.lineTo(cx-51,290);cg.closePath();cg.clip();cg.drawImage(m.src,cx-63,275,12,25,cx-115,188,74,165);cg.restore();
    g.save();
    g.translate(2*cx,0);g.scale(-1,1);g.drawImage(clean,0,0);g.restore();
    // The original bottom cape border was visible below the static shield.
    // Replace the whole outer right cape panel so two borders cannot overlap.
    g.restore();g.restore();
    g.save();g.beginPath();
    g.moveTo(cx+38,252);g.lineTo(m.w,252);g.lineTo(m.w,m.h);
    g.lineTo(cx+61,m.h);g.lineTo(cx+61,336);g.lineTo(cx+47,305);g.closePath();g.clip();
    g.clearRect(0,0,m.w,m.h);g.translate(2*cx,0);g.scale(-1,1);g.drawImage(clean,0,0);g.restore();
    // Cape continues behind the raised shield; use its own red lining to
    // cover the previously hidden seam between the arm and lower cape.
    g.save();g.globalCompositeOperation='destination-over';path(g,[[cx+35,215],[cx+64,225],[cx+98,272],[cx+117,307],[cx+107,328],[cx+78,333],[cx+39,296]]);g.clip();g.drawImage(m.src,cx-64,279,13,26,cx+32,213,90,123);g.restore();return;
   }else{
    const left=a.S[0]<cx,sw=left?cx-30:cx+12;
    const xs=a.restore.map(p=>p[0]),ys=a.restore.map(p=>p[1]);
    if(a.staff){g.beginPath();g.moveTo(a.S[0]-17,a.S[1]);g.lineTo(a.S[0]+15,a.S[1]);g.lineTo(a.S[0]+10,m.h-50);g.lineTo(a.S[0]-54,m.h-50);g.lineTo(a.S[0]-43,m.h-76);g.lineTo(a.S[0]-24,m.h-115);g.lineTo(a.S[0]-15,m.h-152);g.closePath();g.clip()}
    g.drawImage(m.src,sw,253,28,65,Math.min(...xs),Math.min(...ys),Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys));
   }
   g.restore();
  }
  g.restore();
 }
 function body(m,key){
  if(m.bodies.has(key))return m.bodies.get(key);
  const c=canvas(m.w,m.h),g=c.getContext('2d');g.drawImage(m.src,0,0);
  if(key.includes('C'))cleanCord(g,m);
  for(const side of ['R','L']){
   if(!key.includes(side))continue;const a=m.rig[side];
   erase(g,a.sleeve);erase(g,a.held);restoreUnder(g,m,a);
  }
  cleanIslands(c);m.bodies.set(key,c);return c;
 }
 // Affine triangle texture mapping over small mesh cells. The two angular
 // transforms are blended across the elbow; the hand/weapon is not skinned.
 function triangle(g,im,p,q){
  const [p0,p1,p2]=p,[q0,q1,q2]=q;
  const x1=p1[0]-p0[0],y1=p1[1]-p0[1],x2=p2[0]-p0[0],y2=p2[1]-p0[1],det=x1*y2-x2*y1;
  if(Math.abs(det)<1e-6)return;
  const dx1=q1[0]-q0[0],dy1=q1[1]-q0[1],dx2=q2[0]-q0[0],dy2=q2[1]-q0[1];
  const a=(dx1*y2-dx2*y1)/det,b=(dy1*y2-dy2*y1)/det,c=(dx2*x1-dx1*x2)/det,d=(dy2*x1-dy1*x2)/det;
  // Slight overlap removes subpixel cracks in the textured mesh.
  const mid=mul(add(add(q0,q1),q2),1/3),expanded=q.map(v=>{const diff=sub(v,mid),l=Math.hypot(...diff)||1;return add(v,mul(diff,.38/l))});
  g.save();path(g,expanded);g.clip();g.transform(a,b,c,d,q0[0]-a*p0[0]-c*p0[1],q0[1]-b*p0[0]-d*p0[1]);const xs=p.map(v=>v[0]),ys=p.map(v=>v[1]),sx=Math.max(0,Math.min(...xs)-1),sy=Math.max(0,Math.min(...ys)-1),sw=Math.min(im.width-sx,Math.max(...xs)-sx+1),sh=Math.min(im.height-sy,Math.max(...ys)-sy+1);if(sw>0&&sh>0)g.drawImage(im,sx,sy,sw,sh,sx,sy,sw,sh);g.restore();
 }
 function drawSleeve(g,m,a,j,im){
  if(!im||!a.sleeve)return;
  const xs=a.sleeve.map(p=>p[0]),ys=a.sleeve.map(p=>p[1]),x0=Math.floor(Math.min(...xs)/20)*20,y0=Math.floor(Math.min(...ys)/20)*20,x1=Math.max(...xs),y1=Math.max(...ys);
  for(let y=y0;y<y1;y+=20)for(let x=x0;x<x1;x+=20){
   const p=[[x,y],[x+20,y],[x+20,y+20],[x,y+20]],q=p.map(v=>skinPoint(a,j,v));
   triangle(g,im,[p[0],p[1],p[2]],[q[0],q[1],q[2]]);triangle(g,im,[p[0],p[2],p[3]],[q[0],q[2],q[3]]);
  }
 }
 function visibleShieldArm(g,m,a,j){
  // Left wrist is covered by the shield; the original right sleeve texture
  // supplies a mirrored shoulder/forearm without importing a painted hand.
  const r=m.rig.R,im=m.parts.R.limb;if(!im)return;
  
  // Draw an actual original sleeve on the line from shoulder to wrist.
  const v=sub(j.W,a.S),from=sub(r.W,r.S),angle=Math.atan2(v[1],v[0])-Math.atan2(from[1],-from[0]);
  g.save();g.translate(...a.S);g.rotate(angle);g.scale(-1,1);g.translate(-r.S[0],-r.S[1]);g.drawImage(im,0,0);g.restore();
 }
 function geometry(id,gender,move,time,x,y,size){
  const rig=rigs[id]?.[gender==='menina'?1:0];if(!rig)return null;
  const o=motion(id,move,time),R=joint(rig.R,o.R),L=joint(rig.L,o.L),k=size/rig.foot[1],[fx,fy]=rig.foot;
  const world=p=>({x:x+o.step+(p[0]-fx)*k,y:y-o.lift+(p[1]-fy)*k});
  let socket=id==='weaver'&&move?.fx==='bond'?L.grip:id==='ranger'?[rig.L.grip[0]+21,rig.L.grip[1]-7]:rig.R.gem?heldPoint(rig.R,R,rig.R.gem):id==='guard'&&move?.fx!=='blade'?L.grip:id==='rogue'&&['shadow','rush'].includes(move?.fx)?L.grip:R.grip;
  return {socket:world(socket),right:world(R.grip),left:world(L.grip),rightElbow:world(R.E),leftElbow:world(L.E),rightWrist:world(R.W),leftWrist:world(L.W),x:x+o.step,y:y-o.lift,active:o.p.active,source:id+(gender==='menina'?1:0)};
 }
 function draw(g,x,y,size,{id,gender,move,time}){
  const m=model(id,gender);if(!m)return null;
  const {rig}=m,o=motion(id,move,time),R=joint(rig.R,o.R),L=joint(rig.L,o.L),k=size/rig.foot[1],[fx,fy]=rig.foot;
  const bow=id==='ranger'&&o.p.active&&R.active&&move.fx!=='stride',pull=bow&&time<move.release;
  const key=(R.active&&m.parts.R.held?'R':'')+(L.active&&m.parts.L.held?'L':'')+(bow?'C':'');
  g.save();g.translate(x+o.step,y-o.lift);g.scale(k,k);g.translate(-fx,-fy);
  g.drawImage(key?body(m,key):m.src,0,0);
  if(bow){
   const [top,,,bottom]=rig.cord,nock=R.grip;
   g.save();g.lineCap='round';g.lineWidth=3.3;g.strokeStyle='#30271b';g.beginPath();g.moveTo(...top);if(pull){g.lineTo(...nock);g.lineTo(...bottom)}else{g.lineTo(...rig.cord[1]);g.moveTo(...rig.cord[2]);g.lineTo(...bottom)}g.stroke();g.lineWidth=1.6;g.strokeStyle='#f5dea0';g.stroke();
   if(pull&&o.p.hold>.67){const end=[rig.L.grip[0]+21,rig.L.grip[1]-7],v=sub(end,nock),len=Math.hypot(...v);g.translate(...nock);g.rotate(Math.atan2(v[1],v[0]));g.strokeStyle='#e6c18a';g.lineWidth=3;g.beginPath();g.moveTo(0,0);g.lineTo(len,0);g.stroke();g.fillStyle='#f5ead3';g.beginPath();g.moveTo(len+12,0);g.lineTo(len-1,-4);g.lineTo(len-1,4);g.closePath();g.fill()}
   g.restore();
  }
  for(const [side,j] of [['R',R],['L',L]]){
   if(!key.includes(side))continue;const a=rig[side],p=m.parts[side];
   if(a.shield)visibleShieldArm(g,m,a,j);else drawSleeve(g,m,a,j,p.limb);
   g.save();g.translate(...j.W);g.rotate(j.heldAngle);g.translate(-a.W[0],-a.W[1]);g.drawImage(p.held,0,0);g.restore();
  }
  g.restore();return geometry(id,gender,move,time,x,y,size);
 }
 window.ValeClassFront={draw,motion,phase,geometry,joint,rigs,ready:()=>sheet.complete&&!!sheet.naturalWidth};
})();
