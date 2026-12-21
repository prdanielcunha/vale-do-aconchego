/* Mobile targeting is independent from movement and from enemy aggro. */
(() => {
 const radius=e=>Math.min(38,e.r||18);
 const ranges={blade:91,heavy:91,arrow:536,magic:456,bubble:453,petals:172,heal:0};
 const directional=k=>!['heal','petals'].includes(k);
 const dir=(x,y,fallback={x:0,y:1})=>{const n=Math.hypot(x,y);return n>.001?{x:x/n,y:y/n}:fallback;};
 const alive=e=>e&&!e.dead&&e.hp>0;
 const near=(p,e)=>Math.hypot(p.x-e.x,p.y-e.y);
 function status(kind,p,e,blocked){
   if(!alive(e))return 'gone';
   if(near(p,e)>ranges[kind]+radius(e))return 'range';
   if(blocked(e))return 'cover';
   return 'clear';
 }
 const hostile=e=>e.behavior==='chase'||e.awake===true;
 function smart(kind,p,list,aim,blocked,previous=null){
   let best=null,score=Infinity;
   const closeBand=Math.min(112,ranges[kind]+10);
   for(const e of list){
     if(status(kind,p,e,blocked)!=='clear')continue;
     const d=near(p,e),a=dir(e.x-p.x,e.y-p.y,aim),dot=d<5?1:a.x*aim.x+a.y*aim.y;
     const close=d<=closeBand;
     if(!close&&dot<.28&&!(hostile(e)&&d<285))continue;
     // Within melee range the joystick may be retreating, so direction is only a tie-breaker.
     // An active enemy in the short threat band beats a passive one unless much farther away.
     const s=d*.90+(1-dot)*(close?13:138)-(hostile(e)?(close?65:34):0)-(e===previous?20:0);
     if(s<score){score=s;best=e;}
   }
   return best;
 }
 function resolve(kind,p,list,aim,{locked=null,manual=null,previous=null,blocked=()=>false}={}){
   if(!directional(kind))return {dir:aim,target:null};
   if(manual)return {dir:dir(manual.x,manual.y,aim),target:null};
   const e=locked||smart(kind,p,list,aim,blocked,previous);
   if(!e)return {dir:aim,target:null};
   const s=status(kind,p,e,blocked);
   return s==='clear'?{dir:dir(e.x-p.x,e.y-p.y,aim),target:e}:{reason:s,target:e};
 }
 // A target can never survive leaving the camera or the current enemy collection.
 function retain(kind,p,list,e,visible=()=>true){
   if(!alive(e)||!list.includes(e)||!visible(e))return false;
   const reach=ranges[kind]||0,extra=kind==='blade'||kind==='heavy'?130:72;
   return near(p,e)<=reach+radius(e)+extra;
 }
 function selectAttack(kind,p,list,aim,{selected=null,manual=false,visible=()=>true,blocked=()=>false}={}){
   const candidates=list.filter(e=>retain(kind,p,list,e,visible)&&!blocked(e));
   const old=retain(kind,p,list,selected,visible)?selected:null;
   const clear=candidates.filter(e=>status(kind,p,e,blocked)==='clear');
   const ranked=clear.sort((a,b)=>near(p,a)-near(p,b));
   const close=ranked.find(e=>near(p,e)<=Math.min(112,ranges[kind]+10));
   const best=close||smart(kind,p,ranked,aim,blocked)||ranked[0]||null;
   if(old){
     const state=status(kind,p,old,blocked);
     if(state==='clear'&&(manual||!best||near(p,old)<=near(p,best)+55))return old;
     if(best&&best!==old&&(state==='range'||!manual))return best;
     // Preserve a deliberate visible, nearby cover lock; it can be cleared explicitly.
     if(manual&&state==='cover'&&near(p,old)<=ranges[kind]+radius(old))return old;
     if(best)return best;
     if(!blocked(old))return old;
   }
   if(best)return best;
   return candidates.sort((a,b)=>near(p,a)-near(p,b))[0]||null;
 }
 function press(start,point,wasDragged=false){
   const dx=point.x-start.x,dy=point.y-start.y,d=Math.hypot(dx,dy);
   const dragged=wasDragged||d>=14;
   return {dragged,cancel:dragged&&d<10,dir:dragged&&d>=10?dir(dx,dy):null};
 }
 function aggro({mode,dt,playerDistance,homeDistance,playerHomeDistance,safe,sight,notice,leash}){
   const old=mode||'idle';
   if(safe||homeDistance>leash||playerHomeDistance>leash+95||playerDistance>leash+140)
     return {mode:old==='idle'?'idle':homeDistance>18?'return':'idle',notice:0};
   if(old==='return')return {mode:homeDistance<19?'idle':'return',notice:0};
   if(old==='chase')return {mode:'chase',notice:0};
   if(old==='alert'){
     if(!sight||playerDistance>280)return {mode:'idle',notice:0};
     const t=notice-dt;return {mode:t>0?'alert':'chase',notice:Math.max(0,t)};
   }
   return playerDistance<235&&sight?{mode:'alert',notice:.54}:{mode:'idle',notice:0};
 }
 const api={alive,near,dir,status,resolve,smart,retain,selectAttack,press,aggro,ranges,directional,hostile};
 if(typeof module==='object'&&module.exports)module.exports=api;else window.ValeAim=api;
})();
