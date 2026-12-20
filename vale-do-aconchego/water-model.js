(function(){
  const T=typeof module==='object'&&module.exports?require('./terrain-config'):window.ValeTerrain;
  const north=[[697,714],[740,716],[835,693],[942,709],[1054,703],[1170,690],[1290,698],[1400,667],[1520,664],[1640,682],[1760,687],[1880,657],[2000,672],[2140,642],[2310,650],[2500,635]];
  function northY(x){
    if(x<north[0][0])return null;
    for(let i=1;i<north.length;i++)if(x<=north[i][0]){
      const [a,b]=north[i-1],[c,d]=north[i];return b+(d-b)*(x-a)/(c-a);
    }return null;
  }
  const lake={x:263,y:2535,rx:161,ry:113};
  const neck=[[366,2539,31],[431,2535,29],[510,2505,26],[590,2527,30],[660,2552,29],[725,2531,32],[810,2508,29],[915,2535,30],[1044,2514,28]];
  const crossings=[
    {id:'norte',x1:1148,x2:1262,y1:628,y2:758},
    {id:'moinho',x1:870,x2:1083,y1:1250,y2:1319},
    {id:'salgueiros',x1:607,x2:651,y1:2458,y2:2600},
    {id:'deck-lago',x1:236,x2:285,y1:2393,y2:2490,wood:true},
    {id:'deck-rio',x1:1086,x2:1170,y1:1624,y2:1668,wood:true}
  ];
  const spots=[
    {id:'lake',name:'Lago dos Salgueiros',spot:'Lago calmo', x:261,y:2470, fx:265,fy:2506,range:59,cycle:8,phase:1, stock:['lambari','carpa','lua']},
    {id:'river',name:'Riacho do Moinho',spot:'Correnteza',x:1121,y:1646,fx:1076,fy:1646,range:60,cycle:9,phase:5,stock:['lambariRio','truta','dourado']},
    {id:'rill',name:'Braço dos Salgueiros',spot:'Água rasa',x:633,y:2523,fx:658,fy:2548,range:41,cycle:8,phase:4,stock:['lambariRio','truta','dourado']}
  ];
  const fish={
    lambari:{name:'Lambari do lago',price:17,weight:62},carpa:{name:'Carpa-dos-juncos',price:28,weight:29},lua:{name:'Peixe-lua de vitral',price:48,weight:9},
    lambariRio:{name:'Piau do riacho',price:19,weight:63},truta:{name:'Truta-prateada',price:31,weight:29},dourado:{name:'Dourado-da-correnteza',price:52,weight:8}
  };
  function creek(x){
    if(x<neck[0][0]||x>neck.at(-1)[0])return null;
    for(let i=1;i<neck.length;i++){
      const [a,b,w]=neck[i-1],[c,d,W]=neck[i];
      if(x<=c){const t=(x-a)/(c-a);return [b+(d-b)*t,w+(W-w)*t];}
    }
    return null;
  }
  function rim(x,y,l,margin=0){return Math.hypot((x-l.x)/(l.rx+margin),(y-l.y)/(l.ry+margin))<=1;}
  function waterAt(x,y,margin=0){
    if(rim(x,y,lake,margin)||rim(x,y,{x:430,y:760,rx:300,ry:190},margin))return true;
    const c=creek(x),n=northY(x);
    if(n!==null&&Math.abs(y-n)<=35+margin)return true;
    return !!(c&&Math.abs(y-c[0])<=c[1]+margin||y>=790&&Math.abs(x-T.riverX(y))<=T.width(y)+margin);
  }
  function support(x,y,edge=0){return crossings.some(o=>x>=o.x1+edge&&x<=o.x2-edge&&y>=o.y1+edge&&y<=o.y2-edge);}
  const impassable=(x,y)=>waterAt(x,y,3)&&!support(x,y,4);
  function nearestDry(x,y){
    if(!impassable(x,y))return [x,y];
    for(let d=7;d<=230;d+=7)for(let a=0;a<16;a++){
      const u=x+Math.cos(a*Math.PI/8)*d,v=y+Math.sin(a*Math.PI/8)*d;
      if(!impassable(u,v))return [u,v];
    }
    return [x,y];
  }
  function sweep(x0,y0,x,y){
    if(impassable(x0,y0))return nearestDry(x0,y0);
    const n=Math.max(1,Math.ceil(Math.hypot(x-x0,y-y0)/4));
    let a=x0,b=y0;
    for(let j=1;j<=n;j++){
      const u=a+(x-x0)/n,v=b+(y-y0)/n;
      if(!impassable(u,v)){a=u;b=v;continue;}
      if(!impassable(u,b))a=u;
      else if(!impassable(a,v))b=v;
      else break;
    }
    return [a,b];
  }
  function shoal(s,time){return (time+s.phase)%s.cycle<s.cycle*.54;}
  function catchFish(s,good,rand){
    const list=s.stock.map((k,i)=>[k,good?(i===0?48:i===1?34:18):fish[k].weight]);
    let v=rand()*100;for(const [k,w] of list){v-=w;if(v<0)return k;}return list.at(-1)[0];
  }
  const api={lake,neck,creek,north,northY,crossings,spots,fish,waterAt,support,impassable,nearestDry,sweep,shoal,catchFish};
  if(typeof module==='object'&&module.exports)module.exports=api;else window.ValeWaters=api;
})();
