// Low-density render-only wildlife. Nothing here modifies collision or saves.
(() => {
 const reduced=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const skies=[[470,1512,67,21,3],[934,1170,72,30,2],[1320,1160,95,38,3],[1990,1250,113,52,2],[280,2370,71,27,3],[646,2364,64,29,2],[1084,2118,59,36,2],[1720,670,110,50,3],[463,719,97,28,4],[1560,2420,104,31,3],[2160,2070,85,31,3],[820,475,116,44,3]];
 const gardens=[[387,1858],[563,1956],[714,1850],[1264,1368],[1532,1503],[1243,1978],[1772,1555],[268,2300],[674,2314],[1191,2180],[885,694],[1531,919],[1998,1930],[533,1110],[1614,2182],[2240,896],[650,2740]];
 const palette=['#ffe192','#42abb3','#e18a87','#eeb7f0'];
 function wind(t,x){
   return .010*Math.sin(t*1.44+x*.017)+.011*Math.sin(t*.45+x*.003);
 }
 function draw(g,ox,oy,vw,vh,t,night,danger){
   if(reduced()||danger)return;
   const visible=(x,y,p)=>x+p>=ox&&x-p<=ox+vw&&y+p>=oy&&y-p<=oy+vh;
   g.save();g.lineCap='round';g.lineJoin='round';
   for(let i=0;i<skies.length;i++){
     const [x,y,a,b,n]=skies[i];if(!visible(x,y,a+100))continue;
     const phase=(t*.24+i*1.65)%(6.283),opacity=Math.max(0,Math.sin(t*.75+i))*.68;
     if(opacity<.08||phase>4.4)continue;
     for(let j=0;j<n;j++){
       const u=x+Math.cos(phase+j*.18)*a-ox-16*j,v=y+Math.sin(phase+j*.18)*b-oy+11*j;
       const flip=Math.sin(phase)<0?1:-1,wing=1.5+Math.sin(t*11+j*.6)*4;
       g.strokeStyle=night?'#546184':'#405a66';g.globalAlpha=opacity;g.lineWidth=1.7;
       g.beginPath();g.moveTo(u-7,v-wing);g.quadraticCurveTo(u-3,v-wing-1,u,v);g.quadraticCurveTo(u+4*flip,v-wing*.92,u+8,v-wing*.74);g.stroke();
     }
   }
   for(let i=0;i<gardens.length;i++){
     const [x,y]=gardens[i];if(!visible(x,y,46))continue;
     for(let j=0;j<(night?4:2);j++){
       const a=t*(night?.65:1.32)+i*1.8+j*2.72,u=x+Math.cos(a)*((j+1)*11+8)-ox;
       const v=y+Math.sin(a*1.16)*13-oy-j*8;
       if(night){
         g.globalAlpha=(.4+.32*Math.sin(a*3+j))*.85;
         g.shadowBlur=9;g.shadowColor='#d9f895';g.fillStyle='#fff8af';
         g.beginPath();g.arc(u,v,1.6,0,Math.PI*2);g.fill();g.shadowBlur=0;
       }else{
         const f=.75+Math.abs(Math.sin(t*13+i+j))*2.4;
         g.globalAlpha=.83;g.fillStyle=palette[(i+j)%4];g.strokeStyle='#614859';g.lineWidth=.5;
         g.beginPath();g.ellipse(u-f*.65,v-1,f,1.55,-.43,0,7);g.ellipse(u+f*.64,v-1,f*.88,1.45,.42,0,7);g.fill();g.stroke();
       }
     }
   }
   g.restore();
 }
 const api={wind,draw};
 if(typeof module==='object'&&module.exports)module.exports=api;else window.ValeLife=api;
})();
