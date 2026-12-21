(function(){
  const water=typeof module==='object'&&module.exports?require('./water-model'):window.ValeWaters;
  const cover=typeof module==='object'&&module.exports?require('./cover'):window.ValeCover;
  const planned=typeof module==='object'&&module.exports?require('./map-plan'):window.ValeMap;
  const B=typeof module==='object'&&module.exports?require('./bosque'):window.ValeBosque;
  const dx=64,dy=54,origin=[58,35], pond={x:235,y:2520,rx:101,ry:77, dockX:365,dockY:2538};
  const names=['Sítio da Ponte','Prado do Salgueiro','Margem dos Cristais','Campo do Cedro','Terras do Sul','Campo dos Ipês','Prado Livre'];
  function cell(x,y){return [Math.round((x-origin[0])/dx),Math.round((y-origin[1])/dy)];}
  function at(i,j){return [origin[0]+i*dx,origin[1]+j*dy];}
  function zone(x,y){if(planned?.onRoad(x,y,38)||cover?.inside(x,y,13)||water.support(x,y,-22)||water.waterAt(x,y,40))return -1;
    if(B.glade(x,y,34))return 7;
    if(x>=1440&&x<=1838&&y>=2280&&y<=2860)return 6;
    if(x<69||x>908||y<1950||y>3055)return -1;
    if(Math.hypot((x-pond.x)/(pond.rx+32),(y-pond.y)/(pond.ry+31))<1.05||Math.hypot(x-pond.dockX,y-pond.dockY)<45)return -1;
    if(y>=2890)return 5;
    if(y>=2690)return 4;
    if(y>=2350)return 3;
    if(x>=666)return 2;
    if(x<=291)return 1;
    return 0;
  }
  function allowed(i,j,tier){const z=zone(...at(i,j));return z>=0&&(z>=6||z<=tier);}
  function count(tier){let n=0;for(let j=0;j<58;j++)for(let i=0;i<32;i++)if(allowed(i,j,tier))n++;return n;}
  function closed(i,j){const z=zone(...at(i,j));return z>=0&&z<6;}
  function spot(x,y,occupied,tier=5){
    const [i,j]=cell(x,y);
    for(let radius=0;radius<32;radius++){
      let best=null,score=Infinity;
      for(let u=i-radius;u<=i+radius;u++)for(let v=j-radius;v<=j+radius;v++){
        if(Math.max(Math.abs(u-i),Math.abs(v-j))!==radius||!allowed(u,v,tier)||occupied.has(u+','+v))continue;
        const [a,b]=at(u,v),d=Math.hypot(x-a,y-b);if(d<score){score=d;best=[u,v];}
      }
      if(best)return best;
    }return null;
  }
  const nodes=[[3,40,'oak'],[6,38,'oak'],[5,42,'oak'],[2,42,'pine'],[8,41,'oak'],[13,40,'pine'],[12,43,'oak'],[3,48,'oak'],[6,48,'pine'],[9,47,'oak'],[1,52,'oak'],[4,55,'pine'],[10,52,'oak'],[12,52,'pine'],[7,55,'oak'],[13,55,'oak'],[22,43,'oak'],[24,46,'oak'],[27,44,'pine'],[23,50,'oak'],[26,51,'pine']].concat(B.nodes).filter(([i,j])=>zone(...at(i,j))>=0);
  const kinds=['dirt','stone','fence','irrigator','flower','lamp','bench','shelter'];
  const api={dx,dy,names,pond,cell,at,zone,allowed,count,closed,spot,nodes,kinds};
  if(typeof module==='object'&&module.exports)module.exports=api;else window.ValeFieldModel=api;
})();
