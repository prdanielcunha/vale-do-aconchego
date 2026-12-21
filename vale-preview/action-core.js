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
  const timing={blade:[.37,.115],heavy:[.49,.16],arrow:[.39,.14],magic:[.38,.13],petals:[.45,.14],bubble:[.40,.13],heal:[.51,.16]};
  function motion(kind,elapsed){
    const [duration,release]=timing[kind]||timing.blade;
    const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>x*x*(3-2*x);
    const windup=ease(clamp(elapsed/release)),follow=ease(clamp((elapsed-release)/(duration-release)));
    const lift=windup*(1-follow);
    return {lift,windup,follow,sweep:-1.13*windup+2.35*follow,done:elapsed>=duration,active:elapsed>=release};
  }
  // Directional skills share the same terrain clipping for damage and the visible wave.
  function radial(cover,x,y,r,n=40){
    return Array.from({length:n},(_,i)=>{
      const angle=i*Math.PI*2/n,dx=Math.cos(angle)*r,dy=Math.sin(angle)*r;
      return Math.min(1,Math.max(0,(cover(x,y,x+dx,y+dy)?.t??1)-.006));
    });
  }
  const api={input,aim,direction,hit,foot,timing,motion,radial};
  if(typeof module==='object'&&module.exports)module.exports=api;else window.ValeAction=api;
})();
