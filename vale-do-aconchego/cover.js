(function(){
  // Shared ground footprints. Tiny pebbles and decorative grass never block movement.
  const stones=[[1036,393,26],[1340,426,29],[1505,584,30],[1630,540,26]];
  const cliffs=[[132,1532,269,123],[396,1539,292,133],[648,1508,251,123],[41,2170,160,99],[913,2410,111,95],[318,3108,289,107],[726,3121,327,98],[1554,1070,220,104],[1565,960,302,139]];
  const solid=stones.concat(cliffs.map(([x,y,w,h])=>[x,y-h*.37,w*.405,h*.37]));
  function inside(x,y,pad=0){
    return solid.some(([cx,cy,rx,ry=rx])=>((x-cx)/(rx+pad))**2+((y-cy)/(ry+pad))**2<1);
  }
  function intercept(x0,y0,x1,y1,props=solid,pad=0){
    let first=null;
    const dx=x1-x0,dy=y1-y0;
    if(!(dx||dy))return null;
    for(const [x,y,r,ry=r] of props){
      const u=(x0-x)/(r+pad),v=(y0-y)/(ry+pad),d=dx/(r+pad),e=dy/(ry+pad);
      const a=d*d+e*e,b=u*d+v*e,c=u*u+v*v-1,disc=b*b-a*c;
      const t=c<0?0:disc>=0?(-b-Math.sqrt(disc))/a:-1;
      if(t>=0&&t<=1&&(!first||t<first.t))first={t,x:x0+dx*t,y:y0+dy*t};
    }
    return first;
  }
  function nearest(x,y,pad,walkable){
    if(!inside(x,y,pad)&&walkable(x,y))return [x,y];
    for(let r=5;r<=450;r+=5)for(let i=0;i<36;i++){
      const a=Math.PI*2*i/36,u=x+Math.cos(a)*r,v=y+Math.sin(a)*r;
      if(!inside(u,v,pad)&&walkable(u,v))return [u,v];
    }
    return [x,y];
  }
  function sweep(x0,y0,x,y,pad,walkable){
    if(!walkable(x0,y0)||inside(x0,y0,pad))return nearest(x0,y0,pad,walkable);
    const n=Math.max(1,Math.ceil(Math.hypot(x-x0,y-y0)/4)),dx=(x-x0)/n,dy=(y-y0)/n;
    const clear=(a,b,u,v)=>walkable(u,v)&&!inside(u,v,pad)&&!intercept(a,b,u,v,solid,pad);
    let a=x0,b=y0;
    for(let j=0;j<n;j++){
      const u=a+dx,v=b+dy;
      if(clear(a,b,u,v)){a=u;b=v;}
      else if(dx&&clear(a,b,u,b)){a=u;}
      else if(dy&&clear(a,b,a,v)){b=v;}
      else break;
    }
    return [a,b];
  }
  function occludes(x,y,h,w,targets){
    return targets.some(t=>t.y<y+5&&t.y>y-h*.98&&Math.abs(t.x-x)<w*.46+14);
  }
  const api={stones,cliffs,solid,inside,sweep,nearest,intercept,occludes};
  if(typeof module==='object'&&module.exports)module.exports=api;else window.ValeCover=api;
})();
