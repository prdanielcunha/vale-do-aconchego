/* Authored training poses. The approved class illustration is the source of
   EVERY visible hand, weapon and costume pixel. The old modular world rig is
   intentionally separate. Each moving limb is cut once and carried with its
   held item, with a fixed shoulder/elbow pivot. No generic hands are added. */
(() => {
 const ids=['guard','rogue','ranger','mage','weaver'];
 const ranges=[[55,415],[425,780],[793,1140],[1155,1535],[1555,1920]];
 const art='./art-v2/candidates/lote-01/04-kael-luna-cinco-classes.png';
 const sheet=new Image(); sheet.src=art;
 const cache=new Map();
 // Coordinates in the original 1983×793 atlas crops, not screen pixels.
 // R/L refer to the character's anatomical right/left, NOT camera x.
 const limb=(pivot,grip,poly,extra={})=>({pivot,grip,poly,...extra});
 const rigs={
  guard:[
   {foot:[190,375],R:limb([127,211],[86,238],[[0,63],[85,64],[87,173],[101,193],[120,198],[135,213],[128,232],[111,244],[107,279],[54,282],[14,234],[0,181]]),shield:[281,245]},
   {foot:[193,391],R:limb([142,223],[100,249],[[0,79],[72,79],[72,122],[84,159],[93,189],[108,196],[127,209],[143,223],[133,243],[118,258],[113,287],[59,292],[13,245],[0,187]]),shield:[294,260]}
  ],
  rogue:[
   {foot:[177,375],R:limb([96,212],[77,243],[[95,202],[112,215],[96,238],[97,278],[57,337],[12,340],[19,276],[50,244],[63,218],[79,206]]),L:limb([240,215],[269,244],[[238,202],[258,213],[280,230],[305,279],[335,340],[293,342],[260,301],[247,269],[249,245],[224,220]])},
   {foot:[191,394],R:limb([127,228],[96,254],[[125,217],[141,230],[119,254],[117,287],[72,354],[24,359],[34,302],[66,261],[79,236],[106,222]]),L:limb([263,226],[296,256],[[262,213],[281,225],[306,245],[335,291],[355,352],[311,352],[281,303],[275,277],[277,252],[247,232]])}
  ],
  ranger:[
   {foot:[171,375],R:limb([136,192],[106,262],[[135,184],[149,192],[143,210],[133,226],[125,241],[124,274],[108,282],[88,273],[86,248],[97,222],[104,202],[118,190]],{cape:[73,245,19,57]}),L: {grip:[268,239]},cord:[[274,124],[236,202],[234,240],[229,330]]},
   {foot:[190,394],R:limb([161,205],[129,274],[[157,198],[174,205],[167,223],[155,244],[146,259],[145,287],[130,291],[112,281],[111,259],[120,236],[128,216],[143,203]],{cape:[96,267,18,63]}),L:{grip:[276,252]},cord:[[282,146],[246,218],[245,254],[242,342]]}
  ],
  mage:[
   {foot:[204,376],R:limb([133,220],[89,220],[[0,35],[128,35],[130,180],[149,197],[148,235],[140,263],[119,284],[112,317],[117,377],[81,380],[67,311],[70,243],[0,196]]),L:limb([274,232],[310,237],[[255,147],[356,154],[366,218],[338,246],[323,258],[309,284],[282,296],[270,267],[264,241],[249,226]]),gem:[78,98],book:[301,209]},
   {foot:[216,394],R:limb([148,228],[96,234],[[0,45],[117,45],[123,182],[163,204],[165,241],[150,284],[130,306],[128,394],[90,395],[77,312],[77,256],[0,204]]),L:limb([285,243],[319,249],[[268,163],[373,167],[378,235],[344,259],[328,269],[313,296],[286,304],[275,277],[278,251],[262,236]]),gem:[75,107],book:[313,222]}
  ],
  weaver:[
   {foot:[199,376],R:limb([130,237],[95,235],[[0,66],[132,64],[142,152],[126,192],[146,211],[146,247],[126,287],[115,305],[116,382],[79,383],[68,316],[71,247],[0,211]]),L:limb([251,235],[285,259],[[249,218],[272,226],[286,240],[302,249],[303,276],[283,284],[266,269],[261,252],[239,244]]),gem:[113,162]},
   {foot:[209,393],R:limb([150,243],[98,248],[[0,83],[131,78],[142,151],[135,201],[163,225],[165,258],[145,291],[127,315],[128,395],[93,396],[76,324],[78,255],[0,225]]),L:limb([268,248],[298,271],[[265,231],[288,239],[313,255],[320,277],[305,287],[286,282],[278,269],[255,255]]),gem:[110,174]}
  ]
 };
 const clamp=x=>Math.max(0,Math.min(1,x));
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 function phase(move,time){
  if(!move||!Number.isFinite(time)||time<0||time>=move.duration)return {wind:0,drive:0,hold:0,active:false};
  const r=move.release,w=r*.57;
  return {wind:time<r?smooth(time/w)*(1-smooth((time-w)/(r-w))):0,
   drive:time<r?smooth((time-w)/(r-w)):1-smooth((time-r)/(move.duration-r)),
   hold:smooth(time/(r*.8))*(1-smooth((time-r)/(move.duration-r))),active:true};
 }
 function motion(id,move,time){
  const p=phase(move,time),{wind:w,drive:d,hold:h}=p,f=move?.fx;
  let R=0,L=0,tilt=0,step=0,lift=0;
  switch(f){
   case 'blade': R=.16*w-.73*d;tilt=.07*w-.10*d;step=-32*d;break;
   case 'taunt': tilt=.07*h;step=10*d;lift=5*h;break;
   // Shield is already attached to the original LEFT forearm. Move the
   // body and shield as one mass; the sword is never redrawn or switched.
   case 'shield': tilt=-.08*w+.21*d;step=-7*w+43*d;break;
   case 'ward': tilt=.04*h;lift=3*h;break;
   case 'knife': R=-.24*w+.95*d;tilt=-.13*d;step=-34*d;break;
   case 'shadow': L=.20*w-1.01*d;R=.18*d;tilt=.13*d;step=29*d;break;
   case 'rush': R=.65*d;L=-.88*d;tilt=.19*d;step=49*d;break;
   case 'veil': R=.24*h;L=-.24*h;tilt=-.05*h;lift=3*h;break;
   case 'arrow':case 'precise':case 'repel':
    // Draw hand travels from relaxed hip to the actual bow nock.
    R=-1.42*h;tilt=-.045*h;step=f==='repel'?-10*d:0;break;
   case 'stride': tilt=-.11*h;step=-32*d;lift=7*h;break;
   case 'spark': R=.045*w-.19*d;L=.06*h;tilt=-.045*d;break;
   case 'pulse': R=-.10*h;L=-.23*h;lift=5*h;break;
   case 'orb': R=.08*w-.24*d;L=-.08*h;tilt=-.06*d;break;
   case 'barrier': R=-.08*h;L=-.18*h;lift=3*h;break;
   case 'seed': R=.05*w-.17*d;L=-.15*h;tilt=-.03*d;break;
   case 'circle': R=-.12*h;L=-.43*h;lift=4*h;break;
   case 'thread': R=.08*w-.19*d;L=-.29*h;tilt=-.03*d;break;
   case 'bond': R=-.08*h;L=-.56*h;tilt=.04*d;break;
  }
  // The staff and fingers overlap hair and cloth in the approved painting.
  // Keep that entire grip rigid, and transmit casting force through the
  // torso and free hand/book instead of cutting through the hair.
  if(id==='mage'||id==='weaver'){tilt+=R*.65;step-=Math.abs(R)*34;R=0;}
  return {R,L,tilt,step,lift,p};
 }
 const path=(g,poly)=>{g.beginPath();poly.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();};
 function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
 function model(id,gender){
  const i=ids.indexOf(id),s=gender==='menina'?1:0;
  if(i<0||!sheet.complete||!sheet.naturalWidth)return null;
  const key=id+s;if(cache.has(key))return cache.get(key);
  const [x,r]=ranges[i],w=r-x,h=s?407:386,y=s?386:0,rig=rigs[id][s];
  const src=canvas(w,h),g=src.getContext('2d');g.drawImage(sheet,x,y,w,h,0,0,w,h);
  const parts={};
  for(const side of ['R','L']){
   const b=rig[side];if(!b?.poly)continue;
   const im=canvas(w,h),c=im.getContext('2d');path(c,b.poly);c.clip();c.drawImage(src,0,0);parts[side]=im;
  }
  // Cache exact body variants. Only moving limb pixels are subtracted.
  const bodies=new Map();
  const entry={src,w,h,rig,parts,bodies};cache.set(key,entry);return entry;
 }
 function cleanCord(g,m){
  const [a,b,c,d]=m.rig.cord;
  // The upper cord hangs in air. The lower cord passes in front of the
  // cloak: restore its cloth from adjacent atlas pixels, not another hand.
  g.save();g.globalCompositeOperation='destination-out';g.lineWidth=10;g.lineCap='round';g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();g.restore();
  g.save(); // clip a narrow tapered strip
  path(g,[[c[0]-4,c[1]],[c[0]+4,c[1]],[d[0]+4,d[1]],[d[0]-4,d[1]]]);g.clip();
  g.drawImage(m.src,-8,0);g.restore();
 }
 function body(m,key){
  if(m.bodies.has(key))return m.bodies.get(key);
  const c=canvas(m.w,m.h),g=c.getContext('2d');g.drawImage(m.src,0,0);
  if(key.includes('C'))cleanCord(g,m);
  for(const side of ['R','L']){
   if(!key.includes(side))continue;
   const b=m.rig[side];
   if(!b?.poly)continue;
   g.save();g.globalCompositeOperation='destination-out';path(g,b.poly);g.fill();g.restore();
   if(b.cape){
    g.save();path(g,b.poly);g.clip();
    const xs=b.poly.map(p=>p[0]),ys=b.poly.map(p=>p[1]),x=Math.min(...xs),y=Math.min(...ys);
    g.drawImage(m.src,...b.cape,x,y,Math.max(...xs)-x,Math.max(...ys)-y);g.restore();
   }
  }
  m.bodies.set(key,c);return c;
 }
 function rotate(point,origin,a){
  const x=point[0]-origin[0],y=point[1]-origin[1],cos=Math.cos(a),sin=Math.sin(a);
  return [origin[0]+x*cos-y*sin,origin[1]+x*sin+y*cos];
 }
 function geometry(id,gender,move,time,x,y,size){
  const rig=rigs[id]?.[gender==='menina'?1:0];if(!rig)return null;
  const k=size/rig.foot[1],o=motion(id,move,time),[fx,fy]=rig.foot;
  const world=p=>{const [a,b]=rotate([(p[0]-fx)*k,(p[1]-fy)*k],[0,0],o.tilt);return{x:x+o.step+a,y:y-o.lift+b};};
  const held=side=>rotate(rig[side].grip,rig[side].pivot||rig[side].grip,o[side]);
  let socket=rig.gem?rotate(rig.gem,rig.R.pivot,o.R):id==='ranger'?[rig.L.grip[0]+21,rig.L.grip[1]-7]:id==='guard'&&move?.fx!=='blade'?rig.shield:id==='rogue'&&['shadow','rush'].includes(move?.fx)?held('L'):held('R');
  return {socket:world(socket),right:world(held('R')),left:world(id==='guard'?rig.shield:held('L')),x:x+o.step,y:y-o.lift,active:o.p.active,source:id+(gender==='menina'?1:0)};
 }
 function draw(g,x,y,size,{id,gender,move,time}){
  const m=model(id,gender);if(!m)return null;
  const {rig}=m,k=size/rig.foot[1],o=motion(id,move,time);
  const [fx,fy]=rig.foot;
  const bow=id==='ranger'&&o.p.active&&o.R<-.025;
  // First half: draw and aim. At release the cord snaps back, even while
  // the same arm is returning to rest. No phantom hand at the bow.
  const nock=bow?rotate(rig.R.grip,rig.R.pivot,o.R):null;
  const pull=bow&&time<move.release;
  let key=(Math.abs(o.R)>.003&&m.parts.R?'R':'')+(Math.abs(o.L)>.003&&m.parts.L?'L':'')+(bow?'C':'');
  g.save();g.translate(x+o.step,y-o.lift);g.rotate(o.tilt);g.scale(k,k);g.translate(-fx,-fy);
  g.drawImage(key?body(m,key):m.src,0,0);
  // String is between the two tips; it goes through the draw-hand grip,
  // not the elbow or a second drawing of that hand. Bow hand stays put.
  if(bow){
   const [top,,,bottom]=rig.cord;
   g.save();g.lineCap='round';g.lineWidth=3.3;g.strokeStyle='#30271b';g.beginPath();g.moveTo(...top);
   if(pull){g.lineTo(...nock);g.lineTo(...bottom);}else{g.lineTo(...rig.cord[1]);g.moveTo(...rig.cord[2]);g.lineTo(...bottom);}g.stroke();
   g.lineWidth=1.6;g.strokeStyle='#f5dea0';g.stroke();
   if(pull&&o.p.hold>.60){
    const end=rig.L.grip;const angle=Math.atan2((end[1]-7)-nock[1],(end[0]+21)-nock[0]);
    g.translate(...nock);g.rotate(angle);g.strokeStyle='#e6c18a';g.lineWidth=3;g.beginPath();g.moveTo(0,0);g.lineTo(Math.hypot(end[0]+21-nock[0],end[1]-7-nock[1]),0);g.stroke();
    const len=Math.hypot(end[0]+21-nock[0],end[1]-7-nock[1]);g.fillStyle='#f5ead3';g.beginPath();g.moveTo(len+12,0);g.lineTo(len-1,-4);g.lineTo(len-1,4);g.closePath();g.fill();
   }g.restore();
  }
  for(const side of ['R','L']){
   if(!key.includes(side))continue;
   const b=rig[side];g.save();g.translate(...b.pivot);g.rotate(o[side]);g.translate(-b.pivot[0],-b.pivot[1]);g.drawImage(m.parts[side],0,0);g.restore();
  }
  g.restore();
  return geometry(id,gender,move,time,x,y,size);
 }
 window.ValeClassFront={draw,motion,phase,geometry,rigs,ready:()=>sheet.complete&&!!sheet.naturalWidth};
})();
