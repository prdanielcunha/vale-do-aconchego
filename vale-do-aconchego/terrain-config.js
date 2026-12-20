(() => {
  const points=[[545,786],[634,835],[712,949],[811,1030],[908,1102],[965,1199],[982,1285],[966,1386],[1005,1501],[1068,1595],[1038,1710],[1058,1810],[1018,1940],[1028,2030],[1100,2180],[1060,2330],[1004,2460],[1040,2680],[1033,2890],[1065,3135]];
  const bridge={x:977,y:1282,left:871,right:1082,top:1239,bottom:1331};
  function riverX(y){if(y<points[0][1])return points[0][0];for(let i=1;i<points.length;i++){
    const [x0,y0]=points[i-1],[x1,y1]=points[i];
    if(y<=y1)return x0+(x1-x0)*(y-y0)/(y1-y0);
  }return points.at(-1)[0];}
  function width(y){return 51+9*Math.sin(y*.017)+6*Math.sin(y*.033);}
  function isBridge(y){return y>=bridge.top+11&&y<=bridge.bottom-11;}
  function bank(x,y){
    if(y<points[0][1]||isBridge(y))return null;
    const mid=riverX(y),w=width(y)+8;
    if(Math.abs(x-mid)>=w)return null;
    return x<mid?mid-w:mid+w;
  }
  const beds=[
    {title:'Horta da Casa',x:378,y:2040,cols:4,rows:3,dx:64,dy:54},
    {title:'Terraço das Flores',x:109,y:2120,cols:3,rows:4,dx:64,dy:54},
    {title:'Horta do Rio',x:715,y:2145,cols:3,rows:4,dx:64,dy:54},
    {title:'Terras do Cedro',x:110,y:2420,cols:4,rows:4,dx:64,dy:54},
    {title:'Campo do Sol',x:136,y:2740,cols:6,rows:5,dx:64,dy:54},
    {title:'Várzea do Moinho',x:526,y:2686,cols:6,rows:6,dx:64,dy:54}
  ];
  function plots(tier){return beds.slice(0,1+tier).flatMap(t=>Array.from({length:t.cols*t.rows},(_,i)=>[t.x+(i%t.cols)*t.dx,t.y+Math.floor(i/t.cols)*t.dy]));}
  const migrateY=(x,y,layout)=>layout!==6&&x<910&&y>=1040&&y<1800?y+570:y;
  const prices=[0,110,230,365,540,760];
  // Ground footprint excluding planks, relative to a grid cell origin.
  const cell={width:64,height:54,soilWidth:59,soilHeight:47};
  const rails=[[68,248,2010],[331,444,1976],[530,635,1976],[675,882,2073],[70,291,2330],[321,468,2602],[547,900,2596],[76,395,3030],[530,910,3030]];
  // Rural rails are visual only. Movement uses the river and building footprints.
  const api={cell,rails,prices,migrateY,points,bridge,riverX,width,bank,plots,beds};
  if(typeof module==='object'&&module.exports)module.exports=api;else window.ValeTerrain=api;
})();
