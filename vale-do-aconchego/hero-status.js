/* Pure helpers: display real gameplay state, never invent an effect. */
(() => {
 const percent=(n,max)=>Number.isFinite(n)&&Number.isFinite(max)&&max>0?Math.max(0,Math.min(100,n/max*100)):0;
 function effects(s){
   const list=[];
   if(s.resistance>0)list.push({id:'resist',kind:'buff',icon:'⛨',short:'Resistência',detail:'Recebe menos dano.',time:Math.ceil(s.resistance)+'s'});
   if(s.wind)list.push({id:'wind',kind:'buff',icon:'≋',short:'Vento',detail:'A próxima entrega do Asinha leva metade do tempo.'});
   if(s.windTrip)list.push({id:'wind-trip',kind:'buff',icon:'≋',short:'Vento em uso',detail:'A entrega do Asinha está acelerada.',time:Math.ceil(s.windTrip)+'s'});
   if(s.guarded>.20)list.push({id:'guard',kind:'buff',icon:'✧',short:'Proteção',detail:'Proteção breve depois de esquivar ou receber um golpe.'});
   if(s.energy<=0)list.push({id:'tired',kind:'alert',icon:'!',short:'Sem energia',detail:'Descanse ou use uma poção para voltar a trabalhar.'});
   return list;
 }
 const api={percent,effects};
 if(typeof module==='object'&&module.exports)module.exports=api;else window.ValeHeroStatus=api;
})();
