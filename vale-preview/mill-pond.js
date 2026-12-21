/* Keep the painted mill untouched. Only the little pool below the wheel moves. */
(function(root){
 const basin=[[138,219],[159,215],[181,214],[196,215],[207,211],[219,209],[235,211],[239,215],[233,222],[217,225],[196,226],[181,226],[162,225],[147,224]];
 function draw(g,x,y,w,h,t){
   if(t==null)return;
   g.save();g.translate(x-w/2,y-h);g.scale(w/260,h/234);
   g.beginPath();basin.forEach(([px,py],i)=>i?g.lineTo(px,py):g.moveTo(px,py));g.closePath();g.clip();
   for(let j=0;j<6;j++){
     const p=(t*.81+j*.173)%1,f=Math.sin(p*Math.PI);
     const tx=211-(j%2?1:-1)*(p*31+4),ty=217+((j%4)-1.5)*2.65;
     g.globalAlpha=f*(j%3?.46:.65);g.strokeStyle=j%3?'#b6f6f3':'#edfff7';g.lineWidth=j%2?.95:1.3;g.lineCap='round';
     g.beginPath();g.moveTo(tx-3-p*4,ty);g.quadraticCurveTo(tx,ty-1.6-p,tx+2.5+p*4,ty-.6);g.stroke();
   }
   g.restore();
 }
 const api={basin,draw};if(typeof module==='object'&&module.exports)module.exports=api;else root.ValeMillPond=api;
})(typeof window==='object'?window:globalThis);
