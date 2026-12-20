/* Shared direction, attack and gait rules; used unchanged by the game and tests. */
(() => {
  const vectors={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};
  function input(keys,j){
    const x=Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft))+j.x;
    const y=Number(!!(keys.s||keys.arrowdown))-Number(!!(keys.w||keys.arrowup))+j.y;
    const n=Math.hypot(x,y),d=Math.max(1,n);
    return {x:x/d,y:y/d,n:Math.min(n,1)};
  }
  function aim(move,last,dir){
    if(move.n>.13)return {x:move.x/move.n,y:move.y/move.n};
    const n=Math.hypot(last?.x||0,last?.y||0);
    return n>.5?{x:last.x/n,y:last.y/n}:(vectors[dir]||vectors.down);
  }
  function direction(v,previous){
    const h=Math.abs(v.x),k=Math.abs(v.y),wasH=previous==='left'||previous==='right';
    if(wasH?h>=k*.87:h>k*1.14)return v.x>0?'right':'left';
    return v.y>0?'down':'up';
  }
  function hit(dx,dy,r,dir,range=91){
    const d=Math.hypot(dx,dy);
    if(d>range+r)return false;
    if(d<5)return true;
    const toward=(dx*dir.x+dy*dir.y)/d;
    return toward>=Math.cos((50+Math.min(18,Math.atan2(r,d)*180/Math.PI))*Math.PI/180);
  }
  function foot(phase,step,i){
    const f=((phase/(Math.PI*2)+i*.5)%1+1)%1, liftPhase=Math.max(0,(f-.60)/.40);
    return f<.60 ? {along:step*(.5-f/.60),lift:0}
      :{along:step*(-.5+.5-.5*Math.cos(Math.PI*liftPhase)),lift:Math.sin(liftPhase*Math.PI)};
  }
  const api={input,aim,direction,hit,foot};
  if(typeof module==='object'&&module.exports)module.exports=api;else window.ValeAction=api;
})();
