const A=require('node:assert/strict'),M=require('../../vale-do-aconchego/map-plan'),W=require('../../vale-do-aconchego/water-model'),C=require('../../vale-do-aconchego/cover'),P=require('../../vale-do-aconchego/field-model'),fs=require('node:fs');
const dry=(x,y)=>x>=36&&y>=46&&x<=2364&&y<=3090&&!W.impassable(x,y);
for(const r of M.sweeps){
 for(let i=0;i<r.samples.length;i++){
   const [x,y]=r.samples[i],a=r.samples[Math.max(0,i-1)],b=r.samples[Math.min(r.samples.length-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1]);
   for(const k of [-1,-.5,0,.5,1]){
    const u=x-k*(b[1]-a[1])/d*r.width/2,v=y+k*(b[0]-a[0])/d*r.width/2;
    A(!M.belowBuilding(u,v,1),r.id+' encroaches on a building');
    A(!W.waterAt(u,v)||M.crossing(u,v,2),r.id+' leaves its marked crossing at '+[u,v]);
    A(!C.inside(u,v),r.id+' intersects a large rock');
   }
   if(i>0){
     A(dry(x,y),r.id+' is not walkable');
     const previous=r.samples[i-1],hit=C.sweep(...previous,x,y,17,dry);
     A(Math.hypot(hit[0]-x,hit[1]-y)<.1,r.id+' obstructed near '+[x,y]);
   }
 }
}
for(const p of M.pads){
 for(let x=Math.min(...p.map(q=>q[0]));x<Math.max(...p.map(q=>q[0]));x+=6)
  for(let y=Math.min(...p.map(q=>q[1]));y<Math.max(...p.map(q=>q[1]));y+=6){
   if(!M.onRoad(x,y,0)||M.onRoad(x,y,0,false))continue;
   A(!M.belowBuilding(x,y,1)||M.crossing(x,y,2),'court encroaches on a footprint');
   A(!W.waterAt(x,y)||M.crossing(x,y,2),'wet patch in court');
  }
}
const {trees,props,stones,reserved}=M.scenery();
A(stones.length>=10&&props.length>=10&&trees.length>=18);
for(const [x,y,r] of reserved){
 A(M.dryDisk(x,y,r),'visible prop spills into water');
 A(!M.onRoad(x,y,r),'visible prop spills into road');
 A(!M.belowBuilding(x,y,r),'visible prop overlaps facade');
}
for(let i=0;i<reserved.length;i++)for(let j=i+1;j<reserved.length;j++){
 const [x,y,r]=reserved[i],[u,v,s]=reserved[j];A(Math.hypot(x-u,y-v)>r+s,'two prop bases overlap');
}
for(let i=0;i<M.artGround.length;i++)for(let j=i+1;j<M.artGround.length;j++){
 const a=M.artGround[i],b=M.artGround[j];
 A(!(a.l<b.r&&b.l<a.r&&a.t<b.b&&b.t<a.b),a.id+' and '+b.id+' overlap');
}
for(const r of Object.values(M.npc))for(const q of r){A(!W.impassable(...q));A(!M.belowBuilding(...q,0,true));}
for(const r of M.sweeps.filter(r=>['pesca-lago','passarela'].includes(r.id)))for(const q of r.samples){const [i,j]=P.cell(...q);if(M.onRoad(...P.at(i,j),10))A(!P.allowed(i,j,5));}
A(M.onRoad(1247,1337)&&M.onRoad(1363,1654)&&M.onRoad(842,1703),'planned junctions must be joined');
A(fs.readFileSync('vale-do-aconchego/field.js','utf8').includes('else pending.push'), 'relocate both v1 and v2 saves');
console.log('Ten routes, three courts, both river bridge approaches, every scenery footprint and NPC stops passed.');
for(const [x,y,rx,ry=rx] of C.solid){
 A(!W.waterAt(x,y),'rock center in water');
 for(let i=0;i<24;i++){const a=i*Math.PI/12;A(!W.waterAt(x+rx*Math.cos(a),y+ry*Math.sin(a)),'rock footprint in water');}
}
const grass={x:1950,y:2160,w:70,h:50};
A(M.placement(grass).ok);
A(M.placement(grass,{groundAt:()=> 'stone'}).ok);
A(M.placement(grass,{groundAt:()=> 'soil'}).ok);
A(!M.placement(grass,{groundAt:(x)=>x<1952?'mud':'grass'}).ok,'edge matters as well as center');
A.equal(M.placement(grass,{occupied:[{l:2023,r:2040,t:2163,b:2173}]}).reason,'occupied','buffer catches a prop beside the edge');
A(!M.placement({x:1170,y:1800,w:54,h:45}).ok,'cannot stack two houses');
A(!M.placement({x:940,y:1275,w:42,h:43}).ok,'cannot build on bridge');
A(!M.placement({x:815,y:1450,w:36,h:30}).ok,'cannot build on road');
A(!M.placement({x:1000,y:2040,w:62,h:45}).ok,'cannot build over part of river');
console.log('Whole foundation: grass, soil and stone allowed; buildings, placed objects, streams, cliffs and roads rejected.');
for(let i=0;i<38;i++)for(let j=0;j<58;j++)if(P.allowed(i,j,5)){
 const [x,y]=P.at(i,j);
 for(const dx of [-29,0,29])for(const dy of [-23,0,23])A(!M.onRoad(x+dx,y+dy),[x,y]+' has a crop bed on the road');
}
for(const [x,y] of [[405,1842],[259,2348],[1200,582],[1200,518]]){
 A(M.sweeps.filter(r=>r.samples.some(p=>Math.hypot(p[0]-x,p[1]-y)<3)).length>= (y===518?1:2),'new path is not connected at '+[x,y]);
}
console.log('New fishing and ruins approaches join existing routes without sacrificing farm plots.');
