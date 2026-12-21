/* Pose-specific cutouts retain the original sprite paint; the hand and held weapon share a pivot. */
(() => {
 const cuts={
  'hero-front':[[139,181],[155,224],[[122,151],[138,148],[159,166],[166,193],[178,226],[172,250],[149,258],[139,240],[137,203],[127,178]]],
  'hero-side':[[80,171],[85,237],[[68,145],[89,147],[104,164],[100,182],[104,217],[106,252],[89,264],[73,253],[62,220],[61,193],[61,168]]],
  'hero-back':[[145,177],[160,231],[[136,153],[155,151],[159,171],[165,197],[173,219],[172,246],[162,257],[150,254],[154,238],[146,221],[144,194]]],
  'luna-front':[[111,176],[132,217],[[102,145],[116,147],[128,162],[135,185],[143,209],[143,228],[131,239],[118,233],[117,208],[112,188],[103,168]]],
  'luna-side':[[98,165],[101,223],[[85,142],[105,144],[116,161],[115,176],[114,197],[116,224],[113,239],[100,244],[85,239],[80,221],[80,196],[81,168]]],
  'luna-back':[[115,167],[127,218],[[104,145],[115,144],[124,163],[126,182],[136,208],[140,224],[134,238],[123,241],[116,234],[119,211],[113,188]]]
 };
 const cache=new Map();
 function layer(art,key){
   if(cache.has(art))return cache.get(art);
   const spec=cuts[key];if(!spec)return null;
   function make(arm){
     const c=document.createElement('canvas');c.width=art.width;c.height=art.height;const g=c.getContext('2d');
     g.drawImage(art,0,0);g.globalCompositeOperation=arm?'destination-in':'destination-out';
     // destination-in needs a full opaque/transparent mask, not only a filled path.
     const m=document.createElement('canvas');m.width=c.width;m.height=c.height;
     const mg=m.getContext('2d');mg.beginPath();spec[2].forEach(([x,y],i)=>i?mg.lineTo(x,y):mg.moveTo(x,y));mg.closePath();mg.fill();
     g.drawImage(m,0,0);return c;
   }
   const v={base:make(false),arm:make(true),spec};
   if(cache.size>32)cache.delete(cache.keys().next().value);cache.set(art,v);return v;
 }
 function shape(c,p,color,edge){
   c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
   c.fillStyle=color;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=1.3;c.stroke();}
 }
 function weapon(c,x,y,theta,kind,sprite,lit){
   c.save();c.translate(x,y);c.rotate(theta);
   const weaponShown=['blade','heavy','magic','arrow','shield'].includes(kind);
   if(!weaponShown){
     const color={bubble:'#a3edff',petals:'#ffbfdc',heal:'#ffdc81'}[kind];
     if(color){
       c.globalAlpha=.35+lit*.65;
       shape(c,[[0,-6-lit*5],[7+lit*4,0],[0,7+lit*4],[-7-lit*4,0]],color,'#fff3d0');
       shape(c,[[0,-4],[4,0],[0,4],[-4,0]],'#fffae6');
     }
   }else if(kind==='shield'){
     c.rotate(-theta*.67);
     shape(c,[[-14,-18],[15,-18],[16,5],[9,16],[0,21],[-9,16],[-16,5]],'#c89450','#4f3d3e');
     shape(c,[[-12,-15],[12,-15],[12,4],[5,14],[0,16],[-6,12],[-12,3]],'#366da1','#f6d48a');
     shape(c,[[0,-12],[7,0],[0,11],[-7,0]],'#f0cf7c','#684e55');
   }else if(kind==='arrow'){
     c.rotate(Math.PI/2);
     c.beginPath();c.moveTo(1,-21);c.quadraticCurveTo(-19,0,1,20);
     c.strokeStyle='#382e42';c.lineWidth=4.8;c.stroke();c.strokeStyle='#e5ac5d';c.lineWidth=2.4;c.stroke();
     c.beginPath();c.moveTo(1,-21);c.lineTo(5,1);c.lineTo(1,20);c.strokeStyle='#fff0c8';c.lineWidth=1;c.stroke();
   }else if(kind==='magic'){
     shape(c,[[-8,-2],[29,-2],[30,2],[-9,2]],'#b48753','#503455');
     shape(c,[[28,-8],[38,-5],[42,0],[38,6],[28,8],[26,0]],'#c398e6','#5b457c');
     shape(c,[[29,-7],[38,-5],[34,0],[27,0]],'#ffcffc');
   }else if(kind==='heavy'){
     shape(c,[[-9,-2],[31,-2],[31,2],[-9,2]],'#bc8751','#523943');
     shape(c,[[24,-11],[36,-12],[41,-8],[41,10],[26,12],[22,8]],'#8fa2c6','#484459');
     shape(c,[[24,-11],[36,-12],[41,-8],[27,-6]],'#e6e9f6');
   }else{
     const sapphire=String(sprite||'').toLowerCase().includes('cristal');
     shape(c,[[-8,-2],[5,-2],[5,2],[-8,2]],'#996d54','#422d40');
     shape(c,[[4,-4],[27,-5],[44,0],[27,5],[4,4]],sapphire?'#69c9e3':'#b6dce4','#3d5068');
     shape(c,[[4,-3],[28,-4],[43,0],[16,0],[5,1]],'#faffee');
     shape(c,[[2,-7],[5,-6],[6,0],[5,6],[2,7],[1,0]],'#e9bc65','#684039');
   }
   c.restore();
 }
 function draw(c,d,w,h,cast,pose,front){
   const [[u,v],[q,r]]=d.spec,unit=h/d.base.height;
   const ax=-w/2+u*unit,ay=-h+v*unit;
   const hw=(q-u)*unit,hh=(r-v)*unit;
   const m=ValeAction.motion(cast.name,cast.elapsed);
   const raise=(pose==='side'?-2.02:-1.57)*m.windup+(pose==='side'?1.51:1.09)*m.follow;
   const kind=cast.visualKind||cast.name;
   const n=(cast.dir.y<0?-.38:cast.dir.y>0?.43:0);
   // Draw the same shoulder joint and held item, even while the legs continue their gait.
   c.save();
   if(pose==='side')c.translate(ax+2*m.lift,ay-1);
   else c.translate(ax,ay-1.5*m.lift);
   c.rotate(raise);
   if(front||pose!=='back')weapon(c,hw,hh,n+(.95*m.sweep+.05)-raise,kind,cast.weapon,m.lift);
   c.drawImage(d.arm,-u*unit,-v*unit,w,h);
   if(!front&&pose==='back'){
     c.globalAlpha*=.80;
     weapon(c,hw,hh,n+(.95*m.sweep+.05)-raise,kind,cast.weapon,m.lift);
   }
   c.restore();
 }
 window.ValeArms={layer,draw};
})();
