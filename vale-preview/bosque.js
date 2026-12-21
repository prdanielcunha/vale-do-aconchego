/* Bosque do Poente: authored region, editable clearings, two local creatures. */
(() => {
 const glades=[{x:239,y:1274,rx:162,ry:112,title:'Clareira dos Cedros'}, {x:548,y:1085,rx:125,ry:104,title:'Clareira do Âmbar'}];
 const inside=(x,y,c,p=0)=>((x-c.x)/(c.rx-p))**2+((y-c.y)/(c.ry-p))**2<=1;
 const glade=(x,y,p=0)=>glades.find(c=>inside(x,y,c,p));
 const bounds=(x,y)=>x>40&&x<819&&y>951&&y<1442;
 const creatures=[
  [133,1095,'musgo'],[371,1048,'ambar'],[478,1210,'musgo'],[681,1184,'ambar'],
  [115,1368,'musgo'],[357,1371,'ambar']
 ];
 const canopy=[
  [81,1042,176],[155,989,196],[230,990,184],[295,1025,166],[318,1118,205],[394,967,174],[466,974,185],
  [539,957,175],[612,959,194],[683,976,181],[718,1010,175],[651,1131,166],[743,1091,186],
  [60,1147,174],[63,1238,194],[71,1338,189],[107,1410,171],[165,1394,181],[233,1425,171],
  [325,1421,170],[425,1387,197],[492,1418,183],[572,1418,183],[661,1430,192],[706,1391,179],
  [716,1287,168],[752,1210,179],[461,1144,151],[540,1231,161],[594,1266,189],[648,1361,176],[436,1250,186],[385,1203,184]
 ];
 const nodes=[[2,22,'pine'],[5,23,'pine'],[2,24,'pine'],[7,19,'pine'],[9,20,'pine']];
 const shelter=(x,y)=>({l:x-43,r:x+43,t:y-41,b:y+18});
 function poly(g,p,c){g.beginPath();g.moveTo(...p[0]);for(let i=1;i<p.length;i++)g.lineTo(...p[i]);g.closePath();g.fillStyle=c;g.fill();}
 function el(g,x,y,w,h,c){g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fillStyle=c;g.fill();}
 function shade(g,x,y,r,c){
   const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(1,c.slice(0,-2)+'00');el(g,x,y,r,r,a);
 }
 function floor(g,clear){
   for(const l of [[260,1130,276,'#256b6079'],[634,1265,266,'#2774577a'],[123,1414,178,'#244e3e6a']])shade(g,...l);
   for(const v of glades)shade(g,v.x,v.y,v.rx*1.18,'#efe09c80');
   for(let i=0;i<220;i++){
     const x=46+(i*193)%743,y=958+(i*101)%468;
     if(!clear(x,y)||glade(x,y,1)&&i%3!==0)continue;
     el(g,x,y,2+i%6,1.2+i%3,i%4===0?'#e7c587b0':['#4b886b98','#697f4a92','#b5cd8197'][i%3]);
     if(i%9===0){
       poly(g,[[x-6,y],[x-2,y-19],[x+1,y-8],[x+5,y-17],[x+5,y]],'#416c50');
       poly(g,[[x-2,y-7],[x+6,y-12],[x+2,y-3]],'#8eb651');
     }
     if(i%14===0){el(g,x+9,y-5,4,3,'#ec997b');el(g,x+3,y-8,3,2,'#ffe1ad');}
   }
 }
 function pine(g,x,y,h,variant=0,sw=0){
   g.save();g.translate(x,y);const sign=variant%2?-1:1;g.scale(h/175,h/175);
   el(g,3,4,29,9,'#143d3961');
   poly(g,[[-9,3],[-3,-102],[5,-105],[10,2],[2,7]],'#69463c');
   poly(g,[[0,2],[1,-99],[5,-105],[7,2]],'#bd8653');
   g.transform(1,0,sw,1,0,0);
   for(let j=0;j<3;j++){
     const t=-105-j*33,w=59-j*11,b=-30-j*46;
     poly(g,[[0,t],[w*.43,t+30],[w,b-16],[w*.52,b-4],[w*.13,b-6],[-w*.1,b],[-w*.53,b-10],[-w,b-16],[-w*.48,t+30]],'#274d48');
     poly(g,[[0,t+5],[w*.43,t+30],[w*.90,b-16],[w*.5,b-8],[w*.17,b-10],[1,b-14]],j===2?'#529e83':'#37856e');
     poly(g,[[0,t+5],[-w*.43,t+30],[-w*.85,b-16],[-w*.48,b-14],[-w*.13,b-8],[1,b-14]],j===2?'#83b67b':'#60a46d');
     poly(g,[[sign*w*.45,b-27],[sign*w*.57,b-17],[sign*w*.21,b-13],[sign*w*.05,b-19]],j%2?'#b2c878':'#87bea2');
     if(j!==2)poly(g,[[0,t+32],[w*.25,b-22],[w*.08,b-9],[-w*.17,b-9]],'#3f6e66');
   }
   g.restore();
 }
 function paintShelter(g){
   el(g,0,9,46,12,'#244a3e55');
   poly(g,[[-43,6],[41,6],[45,15],[-42,15]],'#84674e');
   poly(g,[[-34,5],[-33,-52],[34,-52],[34,5]],'#caa57d');
   poly(g,[[-34,4],[-34,-49],[-26,-49],[-27,4]],'#946b51');
   for(let j=1;j<6;j++)poly(g,[[-32,-j*8],[33,-j*8],[33,-j*8+1.9],[-32,-j*8+1.9]],'#a87e62');
   poly(g,[[-46,-48],[-20,-81],[15,-91],[45,-54],[37,-41],[-38,-40]],'#3d4f59');
   poly(g,[[-43,-49],[-17,-78],[14,-86],[15,-64],[-35,-44]],'#bd8a56');
   poly(g,[[15,-86],[42,-55],[37,-46],[16,-62]],'#40847c');
   poly(g,[[-42,-49],[16,-64],[35,-46],[-35,-42]],'#72ad90');
   poly(g,[[-13,5],[-13,-28],[-9,-33],[10,-33],[15,-26],[14,5]],'#4e4c49');
   poly(g,[[18,-28],[29,-29],[29,-17],[18,-17]],'#415957');
   poly(g,[[20,-27],[27,-27],[27,-19],[20,-19]],'#fcd67b');
 }
 function animal(g,type,color,t){
   const eyes=(x,y)=>{el(g,x,y,2.5,3.7,'#28424a');el(g,x+.4,y-.9,.8,.9,'#fff5cc');};
   el(g,0,2,27,7,'#294b4049');
   if(type==='musgo'){
     el(g,-2,-20,25,21,'#2f6358');el(g,-3,-22,23,18,color);
     poly(g,[[-20,-31],[-24,-53],[-13,-51],[-6,-35]],'#66967a');
     poly(g,[[9,-35],[15,-53],[25,-52],[20,-30]],'#66967a');
     poly(g,[[-19,-43],[-21,-51],[-15,-46],[-13,-37]],'#ffc99b');
     poly(g,[[16,-43],[22,-49],[20,-42],[15,-36]],'#ffc99b');
     el(g,3,-13,19,11,'#f3e4b1');el(g,2,-14,8,5,'#b78573');el(g,4,-13,2.2,1.8,'#6e5562');
     eyes(-9,-23);eyes(14,-23);
     poly(g,[[-15,-42],[-8,-49],[-2,-44],[3,-57],[9,-54],[16,-40]],'#a6c95b');
   }else{
     const open=.84+Math.sin(t*12)*.15;g.save();g.translate(0,-33);g.scale(open,1);
     for(const sign of [-1,1]){
       g.save();g.scale(sign,1);
       poly(g,[[0,7],[8,-21],[29,-27],[36,-15],[28,1],[20,16],[4,18]],'#644452');
       poly(g,[[4,6],[10,-19],[27,-24],[33,-14],[25,1],[17,11]],color);
       poly(g,[[10,-11],[28,-18],[25,-6],[17,-2]],'#ffe4a4');el(g,20,6,4,3,'#f39b70');g.restore();
     }g.restore();
     el(g,0,-32,9,15,'#76514e');el(g,0,-39,10,9,'#fff0bc');eyes(-4,-41);eyes(4,-41);
     poly(g,[[-9,-45],[-14,-55],[-10,-54],[-4,-45]],'#6d4b54');poly(g,[[4,-45],[10,-54],[14,-55],[9,-45]],'#6d4b54');
   }
 }
 const api={glades,glade,bounds,canopy,nodes,creatures,shelter,floor,pine,paintShelter,animal};
 if(typeof module==='object'&&module.exports)module.exports=api;else window.ValeBosque=api;
})();
