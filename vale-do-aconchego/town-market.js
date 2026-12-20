(function(){
  const requests=[
    ['Flora','crop:morango','Para cobrir as tortas da padaria',4,7],
    ['Lina','crop:abobora','Para as cestas da feira',2,5],
    ['Flora','crop:flor','Para decorar as mesas da vila',3,6],
    ['Téo','mat:madeira','Para consertar as bancadas da vila',4,8],
    ['Téo','mat:pedra','Para restaurar o caminho da praça',4,8],
    ['Rui','mat:cristal','Para restaurar as lanternas do rio',2,4],
    ['Rui','essencia','Para preparar um lote de tintas',3,6]
  ];
  function opening(){
    return requests.slice(0,3).map(([npc,key,why],i)=>({npc,key,why,left:i===0?4:2,pct:i===0?180:155}));
  }
  function board(day,visits,count,rng=Math.random){
    if(visits===0)return opening();
    const progress=visits>=3?7:5;
    const pool=requests.slice(0,progress);
    const accessible=pool.filter(p=>count(p[1])>0);
    const candidates=accessible.length&&rng()<(visits<=2?.73:.31)?accessible:pool;
    const favored=candidates[Math.floor(rng()*candidates.length)];
    const found=[favored];
    while(found.length<3){
      const other=pool.filter(p=>!found.includes(p));
      found.push(other[Math.floor(rng()*other.length)]);
    }
    return found.map(([npc,key,why,lo,hi],i)=>({npc,key,why,
      left:lo+Math.floor(rng()*(hi-lo+1)),pct: (i===0?170:155)+(day%4===0?5:0)}));
  }
  function quote(row,qty,unit){return Math.ceil(qty*unit*row.pct/100);}
  function restore(rows){
    if(!Array.isArray(rows)||rows.length!==3||new Set(rows.map(r=>r?.key)).size!==3)return null;
    const clean=rows.map(row=>{
      const p=requests.find(x=>x[1]===row?.key);if(!p)return null;
      return {npc:p[0],key:p[1],why:p[2],left:Math.max(0,Math.min(8,row.left|0)),pct:Math.max(155,Math.min(180,row.pct|0))};
    });
    return clean.includes(null)?null:clean;
  }
  const api={board,quote,restore};
  if(typeof module==='object'&&module.exports)module.exports=api;else window.ValeMarket=api;
})();
