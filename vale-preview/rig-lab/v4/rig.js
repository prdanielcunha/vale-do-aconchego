/* Vale Anatomy V4 — independent articulated parts, canvas, no game storage. */
(function(root){'use strict';
const A=root.VitralAnatomy, S=root.VitralSkin, P=root.VitralProps;
const W=480,H=440,OX=240,OY=55,edge='#352633';
const palettes={
 linen:['#fff0ce','#c7a97c','#82694c','#f4dfae'],
 guard:['#5475ad','#293f72','#172643','#dda94f'],
 ranger:['#82a568','#42694e','#29473b','#d5b36c'],
 mage:['#a092d2','#67528d','#423358','#e0ba77'],
 rogue:['#806e90','#41394d','#282533','#b6a1bc'],
 weaver:['#75c5bd','#347d80','#254b5f','#eac17b']
};
const slots=['chest','shoulderR','shoulderL','gloveR','gloveL','legs','bootR','bootL','belt','cape','neck','ringR','ringL'];
const classes=['linen','guard','ranger','mage','rogue','weaver'];
const makeWardrobe=k=>Object.fromEntries(slots.map(s=>[s,k==='linen'&&['cape','neck','ringR','ringL','shoulderR','shoulderL'].includes(s)?'none':k]));
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],rot=(p,a)=>[p[0]*Math.cos(a)-p[1]*Math.sin(a),p[0]*Math.sin(a)+p[1]*Math.cos(a)],angle=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
function canvas(){const c=document.createElement('canvas');c.width=W;c.height=H;return c;}
function path(g,p,fill,stroke=edge,lw=2.5){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.lineJoin='round';g.stroke()}}
function line(g,p,c,w=2){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke()}
function ellipse(g,x,y,rx,ry,fill,stroke=edge,w=2){g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}}
function grad(g,x1,y1,x2,y2,colors){let q=g.createLinearGradient(x1,y1,x2,y2);colors.forEach((c,i)=>q.addColorStop(i/(colors.length-1),c));return q}
function textile(g,w,h,p){g.save();g.globalAlpha=.13;for(let y=5;y<h;y+=5)for(let x=-w+3;x<w-2;x+=5){if((x+y)%3===0)line(g,[[x,y],[x+2,y+1]],p[0],.7)}g.restore()}
const skin=['#ffe1a0','#e6a26c','#a95e49','#ffe9b9'];
function capsule(g,a,b,w0,w1,p,trim=false){const L=A.dist(a,b);g.save();g.translate(...a);g.rotate(angle(a,b)-Math.PI/2);const f=grad(g,-w0,0,w0,0,[p[2],p[1],p[0],p[1]]);g.beginPath();g.moveTo(-w0,2);g.quadraticCurveTo(-w0,-w0,0,-w0*.65);g.quadraticCurveTo(w0,-w0,w0,2);g.lineTo(w1,L-2);g.quadraticCurveTo(w1,L+w1*.7,0,L+w1*.7);g.quadraticCurveTo(-w1,L+w1*.7,-w1,L-2);g.closePath();g.fillStyle=f;g.fill();g.strokeStyle=edge;g.lineWidth=2.3;g.stroke();g.save();g.clip();textile(g,w0,L,p);line(g,[[-w0*.5,4],[-w1*.45,L*.7]],p[0],1.7);g.restore();if(trim){line(g,[[-w1,L-4],[w1,L-4]],p[3],3);line(g,[[-w1,L-8],[w1,L-8]],p[2],1)}g.restore()}
function body(g,q,r,wardrobe){const side=/left|right/.test(r.dir),w=side?21:r.character==='hero'?32:27;g.save();g.translate(...q.chest);g.rotate(angle(q.chest,q.pelvis)-Math.PI/2);const L=A.dist(q.chest,q.pelvis),k=wardrobe.chest,p=palettes[k]||palettes.linen;
// Profile views use an asymmetric sagittal silhouette, NOT compressed front art.
// Back views have dorsal seams only; front-only heraldry never appears here.
if(side){const sign=r.dir==='left'?-1:1;g.scale(sign,1);const w=r.character==='hero'?24:21;
 path(g,[[-w+2,-4],[-w-3,15],[-w+1,L*.56],[-w+3,L+12],[w-2,L+12],[w+1,L*.68],[w+5,L*.38],[w+3,16],[w-5,0],[9,-6]],grad(g,-w,0,w+5,0,[p[2],p[1],p[0],p[1]]));
 if(k!=='linen'&&k!=='none'){path(g,[[-w+4,15],[-5,19],[5,31],[w-1,32],[w+1,L*.65],[8,L*.84],[-w+5,L*.75]],grad(g,-w,0,w,0,[p[2],p[1],p[0]]),p[3],1.8);
 line(g,[[w-3,10],[w+1,29],[w+1,L*.53],[w-4,L*.75]],p[3],2.7);
 for(let y=32;y<L*.8;y+=15)line(g,[[-w+7,y],[-4,y+4],[w-4,y]],p[2],1.5);
 if(k==='ranger'||k==='rogue')path(g,[[-w+3,8],[-w+12,9],[8,L*.7],[-1,L*.8]],p[2],p[3],1.4);
 if(k==='mage')path(g,[[-w+4,36],[-w+11,44],[-w+12,L+26],[w-9,L+15],[w-10,L*.64]],p[1],p[3],2);
 if(k==='weaver'){for(let y=35;y<L*.7;y+=17)path(g,[[w-8,y-5],[w-2,y],[w-7,y+6],[w-12,y]],p[0],p[3],1.3)}
 }else{line(g,[[-w+7,12],[-w+9,35],[-w+7,L+4]],p[2],1.5);line(g,[[w-3,12],[w,28],[w-2,L*.54]],p[0],2)}
 line(g,[[-w+3,L+6],[w-2,L+6]],p[3],3);g.restore();return}
if(r.dir==='back'){
 path(g,[[-w,-3],[-w-3,14],[-w+4,L*.48],[-w+1,L+12],[w-1,L+12],[w-4,L*.48],[w+3,14],[w,-3]],grad(g,-w,0,w,0,[p[2],p[1],p[0],p[1]]));
 line(g,[[-w+4,4],[0,12],[w-4,4]],p[3],2.4);line(g,[[0,15],[0,L+5]],p[2],2);
 if(k!=='linen'&&k!=='none'){path(g,[[-w+7,16],[-w+5,L*.6],[0,L*.82],[w-5,L*.6],[w-7,16],[0,20]],p[1],p[3],1.8);line(g,[[0,20],[0,L*.77]],p[2],2);for(let y=36;y<L*.7;y+=12)line(g,[[-w+9,y],[0,y+4],[w-9,y]],p[0],1.4)}
 line(g,[[-w+2,L+6],[w-2,L+6]],p[3],3);g.restore();return}

path(g,[[-w,-3],[-w-3,13],[-w+4,L*.48],[-w+1,L+12],[w-1,L+12],[w-4,L*.48],[w+3,13],[w,-3],[0,6]],grad(g,-w,0,w,0,[p[2],p[1],p[0],p[1]]));
g.save();g.clip();textile(g,w,L,p);g.restore();
path(g,[[-w+4,8],[0,20],[w-4,8],[w-8,17],[0,30],[-w+8,17]],p[3],edge,1.4);
line(g,[[-w+8,32],[-w+10,L-1]],p[0],1.8);line(g,[[w-7,34],[w-10,L-1]],p[2],2);
if(k!=='linen'&&k!=='none'){path(g,[[-w+7,35],[0,22],[w-7,35],[w-6,L*.72],[0,L*.87],[-w+6,L*.72]],grad(g,-w,0,w,0,[p[2],p[0],p[1]]),p[3],2);if(r.dir!=='back')path(g,[[0,34],[8,43],[0,55],[-8,43]],'#a4e6de',p[3],2);}
// Distinct tailoring, not simply palette-swapped armor.
if(k==='ranger'){path(g,[[-w+4,10],[w-5,12],[w-8,32],[-w+7,L*.78],[-w+3,L*.44]],p[2],p[3],1.7);for(let y=25;y<L*.62;y+=9)line(g,[[-w+8,y],[-w+15,y+3]],p[3],1.6)}
if(k==='mage'){path(g,[[-w+4,18],[-w+10,37],[-w+8,L+24],[-4,L+16],[-2,24]],p[1],p[3],2);path(g,[[2,24],[4,L+16],[w-8,L+24],[w-10,37],[w-4,18]],p[1],p[3],2);for(let y=47;y<L+10;y+=13)path(g,[[0,y-4],[4,y],[0,y+4],[-4,y]],p[3],null)}
if(k==='rogue'){path(g,[[-w+3,4],[6,18],[w-5,L*.67],[-w+5,L*.48]],p[2],p[3],2);line(g,[[-w+6,19],[w-5,L*.76]],p[0],3);for(let y=43;y<64;y+=10)line(g,[[-8,y],[4,y+3]],p[3],2)}
if(k==='weaver'){for(let n=-1;n<=1;n++)path(g,[[n*12,31],[n*12+8,46],[n*12,62],[n*12-8,46]],n===0?'#d4f1d8':p[0],p[3],1.7);path(g,[[-w+6,L*.72],[0,L*.95],[w-6,L*.72],[0,L*.58]],p[2],p[3],2)}
line(g,[[-w+2,L+6],[w-2,L+6]],p[3],3);g.restore()}
function cape(g,q,r,k){if(!palettes[k]||k==='linen')return;const p=palettes[k],side=/left|right/.test(r.dir),sign=r.dir==='left'?-1:1;g.save();g.translate(...q.chest);let d=side?-sign*22:0;path(g,[[-23,0],[23,0],[34+d,60],[27+d,105],[5+d,97],[-7+d,110],[-35+d,101],[-29,26]],grad(g,-30,0,30,90,[p[2],p[1],p[0]]));line(g,[[-24,15],[-25+d,92]],p[3],3);line(g,[[17,15],[17+d,94]],p[0],2);g.restore()}
function boot(g,q,s,r,k){let p=palettes[k]||palettes.linen,a=q['ankle'+s],f=q['foot'+s],side=/left|right/.test(r.dir),d=side?(r.dir==='left'?-1:1):(s==='R'?1:-1);g.save();g.translate(...f);g.scale(d,1);const dx=(a[0]-f[0])*d,dy=a[1]-f[1];g.beginPath();g.moveTo(dx-12,dy-16);g.quadraticCurveTo(dx,dy-19,dx+12,dy-16);g.lineTo(dx+13,-13);g.quadraticCurveTo(22,-10,22,-4);g.quadraticCurveTo(21,0,15,0);g.lineTo(-14,0);g.quadraticCurveTo(-19,-1,-17,-6);g.lineTo(dx-13,-13);g.closePath();g.fillStyle=grad(g,-16,-12,20,-4,[p[2],p[1],p[0],p[1]]);g.fill();g.strokeStyle=edge;g.lineWidth=2.7;g.stroke();line(g,[[-14,-4],[15,-4],[19,-6]],p[3],3);line(g,[[dx-9,dy-13],[dx+9,dy-13]],p[3],3);line(g,[[dx-7,dy-8],[dx+8,dy-8]],p[0],1.8);g.restore()}
function shoulder(g,a,b,k){if(k==='none'||k==='linen')return;let p=palettes[k];g.save();g.translate(...a);g.rotate(angle(a,b)-Math.PI/2);const shapes={guard:[[-14,0],[-10,-12],[5,-14],[15,-5],[17,11],[7,15],[-14,9]],ranger:[[-13,0],[-4,-9],[12,-7],[18,2],[8,15],[-7,10]],mage:[[-12,-7],[0,-18],[14,-5],[10,12],[-8,12]],rogue:[[-11,-2],[1,-8],[13,1],[11,12],[-11,10]],weaver:[[-12,0],[0,-15],[14,-3],[16,9],[0,18],[-14,9]]};path(g,shapes[k],grad(g,-16,0,17,0,[p[2],p[0],p[1]]),edge,2.5);line(g,[[-12,6],[6,11],[14,8]],p[3],3);g.restore()}
function hand(g,q,s,k,profile,front,objAngle){const a=q['forearm'+s],b=q['hand'+s],p=k==='linen'||k==='none'?skin:palettes[k],closed=['fist','cylinder','two','hook','claw','sphere','pinch'].includes(profile);
g.save();g.translate(...b);g.rotate(closed && Number.isFinite(objAngle)?objAngle+Math.PI/2:angle(a,b)-Math.PI/2);
if(!front){ellipse(g,0,-2,9,10,grad(g,-9,-5,9,5,[p[2],p[1],p[0]]));if(!closed){path(g,[[-7,1],[-9,8],[-6,12],[-3,9],[-1,13],[2,11],[4,12],[7,9],[8,2]],p[1]);}else ellipse(g,7,0,4,6,p[1]);}
else if(closed){path(g,[[-8,-3],[-4,-6],[2,-5],[7,-4],[9,1],[7,7],[2,9],[-6,7],[-9,3]],grad(g,0,-6,0,9,[p[0],p[1],p[2]]));for(let x=-4;x<=4;x+=4)line(g,[[x,-3],[x+1,3]],p[2],1.1);ellipse(g,-6,2,3,5,p[0],edge,1.2)}
g.restore()}
function accessory(g,q,r,w){const side=/right|left/.test(r.dir),sign=r.dir==='left'?-1:1;if(w.belt!=='none'){const p=palettes[w.belt]||palettes.linen,[x,y0]=q.pelvis,y=y0-9,d=side?20:24;path(g,[[x-d,y-3],[x+d,y-3],[x+d-1,y+6],[x-d+1,y+6]],'#765039',edge,2);line(g,[[x-d+2,y-1],[x+d-2,y-1]],'#b68856',1.5);if(r.dir==='front')path(g,[[x-7,y-5],[x+7,y-5],[x+7,y+8],[x-7,y+8]],p[3],edge,2);else if(side){const m=x+sign*(d-3);path(g,[[m-2,y-4],[m+3,y-4],[m+3,y+7],[m-2,y+7]],p[3],edge,1.5)}}
if(w.neck!=='none'&&r.dir==='front'){let [x,y]=q.chest;line(g,[[x-15,y],[x,y+22],[x+15,y]],'#e9be6b',2);path(g,[[x,y+17],[x+5,y+23],[x,y+29],[x-5,y+23]],'#8bded9','#784b3b',1.3);}
if(w.neck!=='none'&&side){let [x,y]=q.chest;line(g,[[x-sign*5,y-3],[x+sign*14,y+8],[x+sign*19,y+18]],'#e9be6b',2);ellipse(g,x+sign*19,y+18,2.5,4,'#8bded9',edge,1)}
for(const s of ['R','L'])if(w['ring'+s]!=='none'){let [x,y]=q['hand'+s];ellipse(g,x+3,y+4,3.5,2,'#efc879',edge,1)}}
function extraProp(g,id,p,theta,t){const a=theta+Math.PI/2,metal=grad(g,-15,-30,13,-60,['#638499','#e2f1ee','#8aa8ba']),gold='#eac078';g.save();g.translate(...p);g.rotate(a);const shaft=(l=68)=>{path(g,[[-4,23],[-4,-l],[4,-l],[4,23]],'#9f704c');line(g,[[0,19],[0,-l]],'#dfad75',1.6)};
switch(id){
case 'spear':shaft(88);path(g,[[0,-117],[12,-90],[0,-78],[-12,-90]],metal);break;
case 'axe':case 'hoe':case 'shovel':case 'hammer':case 'scythe':shaft(id==='hammer'?44:64);if(id==='axe')path(g,[[0,-69],[23,-78],[38,-69],[34,-46],[13,-49],[0,-55]],metal);if(id==='hoe')path(g,[[0,-68],[25,-68],[31,-43],[21,-42],[16,-59],[0,-59]],metal);if(id==='shovel')path(g,[[-14,-65],[-15,-91],[0,-106],[15,-91],[14,-65]],metal);if(id==='hammer')path(g,[[-21,-59],[23,-59],[23,-38],[-21,-38]],metal);if(id==='scythe')path(g,[[0,-72],[25,-82],[52,-77],[38,-68],[15,-64],[2,-61]],metal);break;
case 'crossbow':shaft(32);path(g,[[-35,-25],[-17,-40],[0,-32],[17,-40],[35,-25],[20,-26],[0,-18],[-20,-26]],metal);line(g,[[-35,-25],[0,5],[35,-25]],'#fff2c5',1.5);break;
case 'orb':ellipse(g,0,-17,14,14,'#60b9b7');ellipse(g,-3,-21,7,7,'#d8fff3',null);break;
case 'chain':for(let j=0;j<8;j++)ellipse(g,Math.sin(j*.8+t*6)*7,-10-j*8,5,7,'#7f91a0',edge,1.4);break;
case 'gauntlet':case 'claws':ellipse(g,0,-3,12,13,metal);if(id==='claws')for(let x=-7;x<=7;x+=7)path(g,[[x-2,-7],[x+1,-26],[x+4,-8]],metal);break;
case 'watering':ellipse(g,0,-15,17,13,'#75a6a6');path(g,[[12,-18],[32,-33],[38,-29],[19,-10]],metal);ellipse(g,-17,-15,8,9,'#a4bcb2');break;
case 'seeds':case 'basket':case 'chest':path(g,[[-21,-24],[21,-24],[18,6],[-18,6]],'#aa7543');for(let n=-17;n<18;n+=7)line(g,[[n,-20],[n,3]],gold,2);if(id==='chest'){path(g,[[-23,-24],[-18,-38],[18,-38],[23,-24]],'#745240');path(g,[[-4,-24],[4,-24],[4,-14],[-4,-14]],gold)}if(id==='seeds')for(let n=-10;n<12;n+=8)ellipse(g,n,-24,4,5,'#9bad5c');break;
case 'rod':shaft(90);line(g,[[0,-90],[24,-52],[24,-15]],'#efe4b3',1);ellipse(g,24,-13,3,4,'#ef8269');break;
case 'net':shaft(45);ellipse(g,0,-60,22,25,'rgba(220,230,192,.22)',gold,3);for(let n=-14;n<15;n+=7){line(g,[[n,-80],[n,-40]],'#bcb797',1);line(g,[[-19,-60+n],[19,-60+n]],'#bcb797',1)}break;
case 'torch':shaft(37);path(g,[[-10,-32],[-15,-50],[-4,-64],[0,-75],[5,-60],[14,-52],[9,-32]],'#f2a34d');path(g,[[-5,-34],[-7,-49],[0,-58],[6,-43],[4,-34]],'#fff1a0',null);break;
case 'map':path(g,[[-24,-20],[-10,-25],[7,-20],[22,-25],[22,5],[7,10],[-10,5],[-24,10]],'#eed6a5');line(g,[[-17,-3],[-8,-11],[1,1],[13,-12]],'#6a9b75',2);break;
case 'saw':path(g,[[-7,-8],[-11,-65],[11,-65],[11,-8],[5,-13],[2,-7],[-1,-13]],metal);path(g,[[-8,7],[-8,-12],[8,-12],[8,7]],'#a77347');break;
case 'pan':ellipse(g,0,-21,21,15,'#505765');ellipse(g,0,-21,16,10,'#8b9599');shaft(9);break;
case 'potion':path(g,[[-7,-24],[-7,-34],[7,-34],[7,-24],[15,-13],[14,2],[0,8],[-14,2],[-15,-13]],'#92cbca');ellipse(g,0,-6,10,9,'#bc72a4');path(g,[[-7,-38],[7,-38],[7,-31],[-7,-31]],'#b78a58');break;
case 'food':ellipse(g,0,-8,16,12,'#d5a761');for(let n=-9;n<=9;n+=9)line(g,[[n,-15],[n+4,-8]],'#ffe0a6',2);break;
case 'cup':path(g,[[-12,-22],[12,-22],[9,6],[-9,6]],'#caa66c');ellipse(g,0,-22,12,4,'#714b3c');break;
default:throw Error('missing object art '+id);
}g.restore()}
function prop(g,id,q,theta,r,t){if(id==='unarmed')return;const p=q.handR,l=q.handL;if(P.supported.includes(id))P.draw(g,id,p,l,theta,false,t);else extraProp(g,id,p,theta,t)}
function layerOrder(r){const far=r.dir==='back'?'R':'L',near=far==='R'?'L':'R';return [...(r.dir==='back'?[]:['cape']),...['thigh','shin','boot'].map(x=>x+far),...['thigh','shin','boot'].map(x=>x+near),...['upperArm','forearm','shoulder'].map(x=>x+far),'chest',...(r.dir==='back'?['cape']:[]),...['upperArm','forearm','shoulder'].map(x=>x+near),'head','handBack'+far,'handBack'+near,'prop','handFront'+far,'handFront'+near,'belt','neck','ringR','ringL']}
const layers=layerOrder({dir:'front'});
function paint(g,state,head,only=null){let {r,pose,wardrobe:w,item}=state,q=pose.joints,rest=A.fk(r),far=r.dir==='back'?'R':'L',near=far==='R'?'L':'R',i=A.ITEMS[item];g.save();g.translate(OX-r.width/2,OY);
const draw=(name,fn)=>{if(!only||only===name)fn()};
const leg=s=>{draw('thigh'+s,()=>capsule(g,q['thigh'+s],q['shin'+s],17,13,palettes[w.legs]||palettes.linen));draw('shin'+s,()=>capsule(g,q['shin'+s],q['ankle'+s],13,10,palettes[w.legs]||palettes.linen));draw('boot'+s,()=>boot(g,q,s,r,w['boot'+s]))};
const arm=s=>{draw('upperArm'+s,()=>capsule(g,q['upperArm'+s],q['forearm'+s],12,8,skin));draw('forearm'+s,()=>capsule(g,q['forearm'+s],q['hand'+s],8,6,palettes[w['glove'+s]]||skin,w['glove'+s]!=='none'));draw('shoulder'+s,()=>shoulder(g,q['upperArm'+s],q['forearm'+s],w['shoulder'+s]))};
if(r.dir!=='back')draw('cape',()=>cape(g,q,r,w.cape));leg(far);leg(near);arm(far);draw('chest',()=>{const p=palettes[w.chest]||palettes.linen;for(const s of ['R','L'])capsule(g,q.chest,q['upperArm'+s],10,10,p,true);body(g,q,r,w);const profileView=/right|left/.test(r.dir),sgn=r.dir==='left'?-1:1;
const neckOffset=profileView?[sgn*(r.character==='luna'?17:13),r.character==='luna'?-15:-9]:[0,r.character==='luna'?-11:0];
const tilt=angle(q.chest,q.neck)-angle(rest.chest,rest.neck),neckAnchor=add(q.neck,rot(neckOffset,tilt)),shoulderAnchor=add(q.chest,rot(profileView?[sgn*7,-4]:[0,-5],tilt));
capsule(g,neckAnchor,shoulderAnchor,9,12,skin);
g.save();g.translate(...q.chest);g.rotate(angle(q.chest,q.pelvis)-Math.PI/2);if(profileView)g.translate(sgn*(r.character==='luna'?12:9),r.character==='luna'?-8:-5);else if(r.character==='luna')g.translate(0,-5);const profile=/right|left/.test(r.dir),c=profile?18:26;if(profile)g.scale(r.dir==='left'?-1:1,1);
const scarf=profile?[[-19,-22],[-12,-30],[7,-27],[19,-19],[18,-7],[8,2],[-14,-7],[-21,-14]]:[[-c,-19],[-c+4,-26],[0,-21],[c-4,-26],[c,-17],[c-5,-7],[0,1],[-c+5,-7]];
path(g,scarf,grad(g,-c,-26,c,1,['#6c2930','#b9453d','#ea7954','#8f3236']),edge,2.2);line(g,profile?[[-16,-21],[3,-19],[17,-12]]:[[-c+4,-19],[0,-11],[c-4,-19]],'#f0a270',1.6);g.restore()});if(r.dir==='back')draw('cape',()=>cape(g,q,r,w.cape));arm(near);
draw('head',()=>{if(!head)return;g.save();g.translate(...q.neck);g.rotate(angle(q.chest,q.neck)-angle(rest.chest,rest.neck));g.drawImage(head,-rest.neck[0],-rest.neck[1]);g.restore()});
const active=['idle','walk','run','turn','stop','jump','dodge','hurt'].includes(state.clip)?'relaxed':pose.grip;
const grips={R:i.hands?i.gripProfile:active,L:i.hands===2?'two':i.offItem?'support':item==='dagger.dual'?'cylinder':'relaxed'};
for(const s of [far,near])draw('handBack'+s,()=>hand(g,q,s,w['glove'+s],grips[s],false,i.hands&&s==='R'?pose.itemAngle:undefined));
draw('prop',()=>prop(g,item,q,pose.itemAngle,r,pose.t));
for(const s of [far,near])draw('handFront'+s,()=>hand(g,q,s,w['glove'+s],grips[s],true,i.hands&&s==='R'?pose.itemAngle:undefined));
for(const k of ['belt','neck','ringR','ringL'])draw(k,()=>accessory(g,q,r,{belt:'none',neck:'none',ringR:'none',ringL:'none',[k]:w[k]}));g.restore()}
function sample(character,dir,item,clip,tick,terrain,wardrobe,edit={}){const r=S.rig(character,dir),pose=A.sample(r,item,clip,tick,terrain,edit);return {r,pose,item,clip,terrain,wardrobe}};
const headCache=new Map();
const headPolygons={
'hero-front':[[0,0],[178,0],[178,137],[128,137],[110,146],[81,146],[64,137],[0,137]],
'hero-side':[[0,0],[152,0],[152,130],[131,131],[115,135],[83,128],[54,130],[0,135]],
'hero-back':[[0,0],[173,0],[173,130],[117,130],[87,132],[55,130],[0,130]],
'luna-front':[[0,0],[159,0],[159,147],[116,147],[111,128],[88,129],[61,128],[0,124]],
'luna-side':[[0,0],[157,0],[157,122],[122,124],[94,120],[67,120],[53,130],[46,150],[0,150]],
'luna-back':[[0,0],[140,0],[140,124],[95,124],[81,158],[62,158],[49,125],[0,124]]
};
async function head(r){const key=r.character+'-'+r.dir;if(headCache.has(key))return headCache.get(key);const im=new Image();im.src=r.source;await im.decode();const c=document.createElement('canvas');c.width=r.width;c.height=r.height;const g=c.getContext('2d');const side=/right|left/.test(r.dir),k=r.character+'-'+(side?'side':r.dir);if(r.dir==='left'){g.translate(r.width,0);g.scale(-1,1)}g.beginPath();headPolygons[k].forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.clip();g.drawImage(im,0,0,r.width,r.height);headCache.set(key,c);return c}
function checks(s){const {pose:p,r}=s,rest=A.fk(r);let stretch=0;for(const x of ['R','L'])for(const [a,b] of [['upperArm','forearm'],['forearm','hand'],['thigh','shin'],['shin','ankle']])stretch=Math.max(stretch,Math.abs(A.dist(p.joints[a+x],p.joints[b+x])-A.dist(rest[a+x],rest[b+x])));return {stretch,grip:p.gripError,ground:p.penetration,contact:Math.max(0,...p.contacts.filter(x=>x.locked).map(x=>x.error)),finite:Object.values(p.joints).every(p=>p.every(Number.isFinite))}}
root.ValeV4={W,H,OX,OY,slots,classes,palettes,makeWardrobe,sample,head,paint,checks,layers,layerOrder,canvas};})(window);
