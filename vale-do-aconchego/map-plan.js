/* The map's authored coordinates and clearances. Neither a prop nor its footprint
   may be scattered into a route, under a facade, or onto water. */
(() => {
 const n=typeof module==='object'&&module.exports,T=n?require('./terrain-config'):window.ValeTerrain;
 const W=n?require('./water-model'):window.ValeWaters,C=n?require('./cover'):window.ValeCover;
 const B=n?require('./bosque'):window.ValeBosque;
 const size=[2400,3120],bridge=T.bridge;
 const buildings=[
  {id:'home',x:276,y:1630,w:270,h:174,spriteW:1.34,spriteH:1.30,roof:'#e2607e',wall:'#fff3d6',player:true,sign:'♥ Sua casinha'},
  {id:'mill',x:1076,y:1101,w:205,h:155,spriteW:1.22,spriteH:1.45,roof:'#c94f38',wall:'#f7e3bd',sign:'Moinho do Vale'},
  {id:'rui',x:1155,y:1765,w:157,h:119,artW:235,artH:174,artY:7,roof:'#578fbf',wall:'#f7e3bd',sign:'Casa do Rui'},
  {id:'lina',x:1432,y:1171,w:230,h:160,spriteW:1.22,spriteH:1.45,roof:'#3f7fbf',wall:'#fdf3d8',sign:'🌱 Sementes da Lina'},
  {id:'flora',x:1463,y:1621,w:200,h:133,spriteW:1.22,spriteH:1.40,roof:'#7c4dff',wall:'#f7e3bd',sign:'🥐 Padaria da Flora'},
  {id:'teo',x:1710,y:1362,w:190,h:140,spriteW:1.22,spriteH:1.45,roof:'#2e9e6b',wall:'#fdf3d8',sign:'🛋 Móveis do Téo'},
  {id:'cida',x:1978,y:1475,w:180,h:135,spriteW:1.22,spriteH:1.45,roof:'#e08a2e',wall:'#f7e3d8',sign:'Casa da vovó Cida'},
  {id:'ruin',x:1920,y:760,w:205,h:155,spriteW:1.22,spriteH:1.45,roof:'#6b5a7a',wall:'#d8cfc0',sign:'🏚 Casa abandonada',ruin:true}
 ];
 const market={x:716,y:1650,useY:1680,w:160,h:111},mail={x:906,y:1738},cart={x:674,y:1739,cityX:1439,cityY:1378},workshop={x:163,y:1813};
 const companions={x:94,y:1614,w:158,h:140};
 const npc={
   Lina:[[1516,1376],[1435,1393],[1572,1414]],
   Téo:[[1799,1541],[1748,1570],[1849,1538]],
   Flora:[[1571,1790],[1494,1782],[1647,1798]],
   Rui:[[1198,1940],[1155,1942],[1243,1943]]
 };
 const routes=[
  {id:'sitio-ponte',width:47,p:[[405,1842],[501,1856],[603,1841],[711,1797],[813,1774],[842,1703],[841,1580],[836,1467],[833,1358],[846,1314],[871,1284],[977,1284],[1082,1284],[1148,1300],[1247,1337]]},
  {id:'entrada-poente',width:31,p:[[841,1580],[822,1541],[791,1497],[766,1440],[733,1405],[656,1388],[594,1355],[554,1326]]},
  {id:'trilha-do-bosque',width:29,p:[[554,1326],[484,1306],[429,1297],[381,1288],[341,1296]]},
  {id:'trilha-do-ambar',width:28,p:[[554,1326],[605,1304],[649,1265],[647,1210],[609,1183],[549,1174]]},
  {id:'vendinha',width:32,p:[[842,1703],[800,1700],[756,1681],[716,1673]]},
  {id:'vila-norte',width:46,p:[[1247,1337],[1310,1318],[1345,1267],[1352,1196],[1350,1125],[1357,1074],[1343,1014],[1240,995],[1206,932],[1205,766],[1205,637],[1200,582]]},
  {id:'vila-rui',width:40,p:[[1247,1337],[1312,1398],[1354,1478],[1368,1562],[1363,1654],[1384,1730],[1396,1814],[1387,1889],[1347,1935],[1277,1943],[1233,1926]]},
  {id:'vila-lojas',width:28,p:[[1368,1562],[1462,1531],[1547,1525],[1636,1535],[1730,1536],[1801,1534]]},
  {id:'pesca-rio',width:30,p:[[1363,1654],[1315,1652],[1247,1645],[1170,1646]]},
  {id:'trilha-lago',width:28,p:[[405,1842],[362,1871],[315,1918],[310,1994],[311,2070],[316,2161],[325,2269],[298,2321],[259,2348]]},
  {id:'ruinas-norte',width:34,p:[[1200,582],[1199,557],[1200,518]]},
  {id:'pesca-lago',width:31,p:[[259,2348],[261,2382],[260,2410]]},
  {id:'passarela',width:29,p:[[628,2428],[628,2465],[628,2600],[622,2634]]}
 ];
 const plaza=[[1080,1270],[1248,1268],[1323,1263],[1379,1293],[1411,1350],[1400,1419],[1335,1454],[1251,1448],[1153,1405],[1092,1363]];
 const pads=[plaza,[[377,1823],[444,1821],[462,1858],[412,1872],[374,1858]],[[1203,1910],[1258,1908],[1272,1955],[1210,1967],[1186,1943]]];
 const sweeps=routes.map(r=>({...r,samples:curve(r.p)}));
 function curve(points){
  const p=[points[0]];
  for(let i=0;i<points.length-1;i++){
    const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],d=points[Math.min(points.length-1,i+2)],m=Math.max(4,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/6));
    for(let j=1;j<=m;j++){
      const t=j/m,t2=t*t,t3=t2*t;
      p.push(b.map((v,k)=>.5*(2*v+(-a[k]+c[k])*t+(2*a[k]-5*v+4*c[k]-d[k])*t2+(-a[k]+3*v-3*c[k]+d[k])*t3)));
    }
  }
  return p;
 }
 function segmentDist(x,y,a,b){
  const dx=b[0]-a[0],dy=b[1]-a[1],q=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));
  return Math.hypot(x-a[0]-q*dx,y-a[1]-q*dy);
 }
 function insidePoly(x,y,p){
   let inside=false;for(let i=0,j=p.length-1;i<p.length;j=i++){
     const [a,b]=p[i],[c,d]=p[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside;
   }return inside;
 }
 const compiled=sweeps.map(r=>{
   const xs=r.samples.map(p=>p[0]),ys=r.samples.map(p=>p[1]);
   return {...r,l:Math.min(...xs),r:Math.max(...xs),t:Math.min(...ys),b:Math.max(...ys)};
 });
 function onRoad(x,y,pad=0,includeCourts=true){
   for(const r of compiled){
     const reach=r.width/2+pad;if(x<r.l-reach||x>r.r+reach||y<r.t-reach||y>r.b+reach)continue;
     for(let i=1;i<r.samples.length;i++)if(segmentDist(x,y,r.samples[i-1],r.samples[i])<=reach)return true;
   }
   return includeCourts&&pads.some(p=>insidePoly(x,y,p)||(pad>0&&p.some((a,i)=>segmentDist(x,y,a,p[(i+1)%p.length])<=pad)));
 }
 const artGround=buildings.map(h=>{
   const cy=h.y+h.h+(h.artY||0),height=h.artH||h.h*h.spriteH,w=h.artW||h.w*h.spriteW,x=h.x+h.w/2;
   return {id:h.id,l:x-w/2,r:x+w/2,t:cy-height,b:cy};
 });
 const slots=artGround.concat([
   {id:'market',l:market.x-market.w/2,r:market.x+market.w/2,t:market.y-market.h,b:market.y},
   {id:'workshop',l:99,r:226,t:1704,b:1818},
   {id:'cart',l:622,r:737,t:1696,b:1761},
   {id:'mail',l:878,r:936,t:1684,b:1753},
   {id:'companions',l:85,r:263,t:1550,b:1772}
 ]);
 function belowBuilding(x,y,pad=0,onlyHouses=false){
    return (onlyHouses?artGround:slots).some(b=>x>=b.l-pad&&x<=b.r+pad&&y>=b.t-pad&&y<=b.b+pad);
 }
 function crossing(x,y,m=0){
   return W.crossings.some(b=>x>=b.x1-m&&x<=b.x2+m&&y>=b.y1-m&&y<=b.y2+m);
 }
 function dryDisk(x,y,r){
   if(W.waterAt(x,y,3))return false;
   for(let i=0;i<12;i++){const a=i*Math.PI/6;if(W.waterAt(x+Math.cos(a)*r,y+Math.sin(a)*r,3))return false;}
   return true;
 }
 function accepts(x,y,r,{bank=false,road=true}={}){
   return x-r>=0&&y-r>=0&&x+r<=size[0]&&y+r<=size[1]&&
    dryDisk(x,y,r)&&!crossing(x,y,Math.max(8,r))&&!C.inside(x,y,r)&&
    !belowBuilding(x,y,r)&&(!road||!onRoad(x,y,r+5))&&(!bank||!onRoad(x,y,r+9));
 }
 function decorate(source,radius,max=96,existing=[]){
   const all=existing.slice(),kept=[];
   for(const q of source){
     const [x,y]=q,r=radius(q);let match;
     for(let d=0;d<=max&&!match;d+=8){
       for(let j=0;j<(d?12:1);j++){
         const a=j*Math.PI/6,nx=Math.round(x+Math.cos(a)*d),ny=Math.round(y+Math.sin(a)*d);
         if(accepts(nx,ny,r)&&!all.some(([px,py,pr])=>Math.hypot(nx-px,ny-py)<r+pr+7)){match=[nx,ny,...q.slice(2)];all.push([nx,ny,r]);break;}
       }
     }
     if(match)kept.push(match);
   }
   return kept;
 }
 function banks(){
   const stones=[];
   let i=0;for(const y of [1020,1110,1200,1393,1533,1722,1887,2050,2215,2378,2650,2820,2990]){
     const side=(i++%2)?1:-1;
     for(const flip of [side,-side]){
       let ok=false;
       for(let d=27;d<=45;d+=3){
         const x=Math.round(T.riverX(y)+flip*(T.width(y)+d));
         if(accepts(x,y,23,{bank:true})){stones.push([x,y,flip]);ok=true;break;}
       }
       if(ok)break;
     }
   }
   return stones;
 }
 const treeHints=[
  [39,1516,220],[137,1557,182],[242,1520,222],[403,1528,226],[590,1478,206],[696,1530,171],[717,1612,160],
  [58,1774,152],[44,2002,159],[59,2244,174],[42,2380,170],[45,2668,165],[76,2986,175],[410,3060,200],[837,3068,210],[933,2520,185],
  [909,1830,137],[739,1380,130],[675,1319,172],[771,1057,128],[1066,1120,128],[1297,1063,150],[1217,1508,109],[1770,1270,136]
 ];
 const propHints=[
    [247,1790,'flowers',1],[554,1770,'banner',.78],[456,1898,'lantern',.74],
    [630,1851,'flowers',.92],[895,1680,'blue',.67],[785,1472,'banner',.72],
    [815,1292,'lantern',.74],[1129,1234,'banner',.78],[1421,1439,'blue',.75],
    [1176,1990,'blue',.77],[1385,1940,'flowers',.82],[1431,1810,'banner',.70],
    [327,2423,'lantern',.72],[1196,1689,'blue',.69],[675,2461,'lantern',.67]
 ];
 const treeRadius=q=>Math.max(15,q[2]*.105),propRadius=q=>q[2]==='flowers'?30:q[2]==='banner'?23:16;
 let placed;
 function scenery(){
   if(placed)return placed;
   const stones=banks(),fixed=stones.map(([x,y])=>[x,y,23]).concat([[cart.cityX,cart.cityY,14]]);
   const base=decorate(treeHints,treeRadius,104,fixed);
   const trees=base.concat(decorate(B.canopy,treeRadius,28,fixed.concat(base.map(([x,y,h])=>[x,y,treeRadius([x,y,h])]))).filter(([x,y])=>B.bounds(x,y)&&!B.glade(x,y,1)));
   const reserved=fixed.concat(trees.map(q=>[q[0],q[1],treeRadius(q)]));
   const props=decorate(propHints,propRadius,72,reserved);
   placed={stones,trees,props,reserved:reserved.concat(props.map(q=>[q[0],q[1],propRadius(q)]))};
   return placed;
 }
 function allowScatter(x,y,r){
   return accepts(x,y,r)&&!scenery().reserved.some(([u,v,d])=>Math.hypot(x-u,y-v)<d+r+7);
 }
 // Future construction must ask about the ENTIRE footprint, including entry
 // space. Occupied ground is different from stone used as a floor material.
 function placement(site,{occupied=[],groundAt=()=> 'grass',buffer=6}={}){
   const {x,y,w,h}=site||{};
   if(![x,y,w,h,buffer].every(Number.isFinite)||w<=0||h<=0||w>480||h>480||buffer<0||buffer>40)return {ok:false,reason:'invalid'};
   const l=x-buffer,r=x+w+buffer,t=y-buffer,b=y+h+buffer;
   if(l<0||t<0||r>size[0]||b>size[1])return {ok:false,reason:'bounds'};
   const intersects=o=>o.l<r&&l<o.r&&o.t<b&&t<o.b;
   if(slots.some(intersects)||occupied.some(intersects))return {ok:false,reason:'occupied'};
   const nearDisk=(u,v,d)=>Math.hypot(u-Math.max(l,Math.min(u,r)),v-Math.max(t,Math.min(v,b)))<=d+1;
   if(scenery().reserved.some(([u,v,d])=>nearDisk(u,v,d)))return {ok:false,reason:'occupied'};
   const nx=Math.ceil((r-l)/5),ny=Math.ceil((b-t)/5);
   for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
     const u=l+i*(r-l)/nx,v=t+j*(b-t)/ny;
     if(W.waterAt(u,v,4)||crossing(u,v,3))return {ok:false,reason:'water'};
     if(onRoad(u,v,4))return {ok:false,reason:'road'};
     if(C.inside(u,v,4)||!['grass','soil','stone'].includes(groundAt(u,v)))return {ok:false,reason:'foundation'};
   }
   return {ok:true,reason:null};
 }
 const api={size,buildings,companions,market,mail,cart,workshop,npc,routes,sweeps,pads,slots,artGround,onRoad,belowBuilding,segmentDist,crossing,dryDisk,accepts,decorate,banks,scenery,allowScatter,placement};
 if(n)module.exports=api;else window.ValeMap=api;
})();
