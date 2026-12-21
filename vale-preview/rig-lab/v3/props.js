/* Existing Vitral weapon candidates reused, with additional book and pickaxe studies. */
(function(root){'use strict';const P=Math.PI,L={dark:'#2e2437',gem:'#b4f2ed'};
 function poly(g,p,fill,stroke,width=2.7){
  g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();
  g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.lineJoin='round';g.stroke();}
 }
 function oval(g,x,y,w,h,color,edge,width=2){
  g.beginPath();g.ellipse(x,y,w,h,0,0,2*P);g.fillStyle=color;g.fill();
  if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke();}
 }
 function line(g,p,color,width){
  g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
  g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.stroke();
 }

 function steel(g,p,angle,L){
   g.save();g.translate(...p);g.rotate(angle);
   poly(g,[[-4,18],[-5,-9],[5,-9],[5,18],[0,24]],'#936849',L.dark,2.7);
   for(let j=0;j<3;j++)line(g,[[-3,7+4*j],[3,5+4*j]],'#edbf84',1.5);
   poly(g,[[-18,-9],[-13,-19],[-5,-16],[0,-20],[6,-16],[14,-19],[19,-10],[10,-7],[-10,-7]],'#d9a55c',L.dark,2.9);
   poly(g,[[-9,-17],[-10,-78],[-6,-99],[0,-114],[8,-96],[12,-77],[10,-18]],'#8bb8cc',L.dark,3.1);
   poly(g,[[0,-109],[0,-25],[-7,-21],[-7,-77],[-4,-97]],'#f0fcfa');
   poly(g,[[1,-108],[8,-94],[10,-77],[8,-22],[1,-25]],'#6d97b6');
   poly(g,[[0,-53],[6,-42],[0,-23],[-6,-41]],'#a5e9e5','#578b9c',1.9);
   poly(g,[[0,-19],[6,-12],[0,-7],[-6,-12]],'#baf7e8','#8b6547',1.7);
   g.restore();
 }
 function shield(g,p,L){
   g.save();g.translate(...p);
   const shape=[[-19,-25],[19,-25],[24,-17],[23,8],[14,21],[0,30],[-16,19],[-24,7],[-24,-17]];
   poly(g,shape,'#dfad5f',L.dark,3.4);
   poly(g,shape.map(([x,y])=>[x*.80,y*.80]),'#32678e','#7f533b',2);
   poly(g,[[0,-17],[11,0],[0,17],[-10,0]],'#efcc7d','#664541',2);
   poly(g,[[0,-14],[8,0],[0,7],[-6,0]],'#b4f2ed');
   line(g,[[-18,-19],[-20,-2],[-16,8]],'#ffefbd',2);
   g.restore();
 }
 function bowShape(g,p,pull,arrow,pointRight=true,angle=0,squeeze=1,stringGrip=null){
   g.save();g.translate(...p);g.rotate(angle);g.scale(squeeze,1);if(!pointRight)g.scale(-1,1);
   g.translate(-6,0);
   const t=-43,b=43,nock=stringGrip?[stringGrip[0]+6,stringGrip[1]]:[-12-pull*29,-1];
   g.beginPath();g.moveTo(-11,t);g.bezierCurveTo(0,-36,13,-13,6,0);g.bezierCurveTo(13,14,0,36,-11,b);
   g.strokeStyle='#302b31';g.lineWidth=9;g.stroke();g.strokeStyle='#a16a42';g.lineWidth=5.9;g.stroke();
   g.strokeStyle='#ffd290';g.lineWidth=2.5;g.stroke();
   line(g,[[-11,t],nock,[-11,b]],'#fff1ce',1.65);
   poly(g,[[0,-9],[9,-8],[11,8],[3,10]],'#805242','#301f2b',2);
   if(arrow){
     line(g,[[nock[0]-6,-1],[33,-1]],'#3b2829',3.3);
     line(g,[[nock[0]-5,-2],[32,-2]],'#d7ab68',1.7);
     poly(g,[[29,-6],[41,-1],[29,5]],'#d2ece6','#55596c',2);
     poly(g,[[nock[0]-9,-7],[nock[0]-2,-2],[nock[0]-10,3],[nock[0]-15,-2]],'#b5dfac','#4e7554',1.9);
   }
   g.restore();
 }
 function staff(g,p,angle,L,glow){
   g.save();g.translate(...p);g.rotate(angle);
   poly(g,[[-4,49],[-4,-43],[4,-45],[4,49],[0,57]],'#99664a','#362b37',3);
   line(g,[[1,-29],[1,48]],'#d5a56e',2);
   poly(g,[[-9,-40],[0,-54],[12,-42],[8,-26],[-7,-25]],'#ad8853','#443641',3);
   poly(g,[[-6,-47],[1,-62],[11,-51],[8,-41],[0,-35],[-7,-41]],L.gem,L.dark,2.7);
   poly(g,[[1,-59],[8,-51],[0,-44],[-5,-47]],'#f0f9ed');
   if(glow>0){g.globalAlpha=.63*glow;oval(g,1,-48,14,14,L.gem);g.globalAlpha=1;}
   g.restore();
 }
 function dagger(g,p,angle,L){
   g.save();g.translate(...p);g.rotate(angle);
   poly(g,[[-4,14],[-5,-11],[4,-11],[4,13],[0,18]],'#704f65','#2b2235',2.6);
   line(g,[[-3,5],[3,1],[-3,0],[3,-5]],'#bc93a8',1.8);
   poly(g,[[-11,-8],[-15,-16],[-6,-14],[2,-19],[9,-13],[13,-14],[9,-7]],'#b38bae','#2b2235',2.8);
   poly(g,[[-6,-14],[-9,-30],[-5,-46],[10,-62],[19,-67],[11,-50],[6,-28],[5,-15]],'#9a9bc5','#30223b',3.1);
   poly(g,[[19,-67],[7,-47],[1,-29],[2,-17],[-5,-20],[-5,-31],[-1,-47]],'#eadbeb');
   line(g,[[4,-27],[6,-39],[11,-50]],'#ef9ed5',1.9);
   poly(g,[[0,-16],[5,-11],[0,-7],[-5,-11]],'#ffc9de','#5f3e5e',1.6);
   g.restore();
 }

function book(g,p){g.save();g.translate(...p);poly(g,[[-28,-10],[-3,-17],[0,-12],[3,-17],[29,-10],[26,13],[0,18],[-26,13]],'#6d4963',L.dark,3);poly(g,[[-25,-11],[-3,-16],[0,-10],[0,14],[-24,8]],'#f4e5bd','#8e7659',1.6);poly(g,[[0,-10],[3,-16],[25,-11],[24,8],[0,14]],'#ffecc6','#8e7659',1.6);for(let j=0;j<3;j++){line(g,[[-20,-6+j*5],[-4,-8+j*5]],'#ad9472',1.2);line(g,[[4,-8+j*5],[20,-6+j*5]],'#ad9472',1.2)}poly(g,[[0,0],[4,4],[0,8],[-4,4]],'#a6e2d8','#577d78',1);g.restore()}
function pick(g,p,a){g.save();g.translate(...p);g.rotate(a);poly(g,[[-4,37],[-5,-42],[5,-42],[4,37],[0,43]],'#a57046','#412d31',2.7);line(g,[[0,33],[0,-36]],'#e5b480',2);poly(g,[[-37,-37],[-21,-56],[1,-61],[22,-54],[35,-39],[12,-49],[0,-49],[-12,-47]],'#86b1c4','#323b4a',3);poly(g,[[-30,-39],[-19,-53],[1,-57],[25,-47],[0,-53],[-13,-50]],'#ddf1e9');g.restore()}
const supported=['sword.short','sword.long','sword.two','shield','dagger.dual','bow','staff','scepter','wand','staffBook','book','pickaxe'];
function draw(g,item,p,q,theta,side,t){if(!supported.includes(item))return false;const a=theta+Math.PI/2;g.save();
if(item.startsWith('sword')){g.translate(...p);const s=item==='sword.short'?.55:item==='sword.long'?.8:1;g.scale(s,s);steel(g,[0,0],a,L)}
else if(item==='shield')shield(g,p,L);
else if(item==='dagger.dual'){dagger(g,p,a,L);if(!side)dagger(g,q,-a,L)}
else if(item==='bow'){const dx=q[0]-p[0],dy=q[1]-p[1],dir=dx<0?1:-1,ang=dir===1?0:Math.PI,nock=[dir*dx,dir*dy];bowShape(g,p,0,t<.48,true,ang,1,nock)}
else if(item==='book')book(g,p);
else if(item==='pickaxe')pick(g,p,a);
else{g.translate(...p);const s=item==='wand'?.43:item==='scepter'?.7:1;g.scale(s,s);staff(g,[0,0],a,L,0);g.restore();g.save();if(item==='staffBook'&&!side)book(g,q)}
g.restore();return true}
root.VitralProps={draw,supported};})(typeof window==='object'?window:globalThis);