(() => {
  const key='vale-vitral-options-v1', intervals=[0,1,2,5,10];
  function create(storage){
    function read(){
      try {
        const value=JSON.parse(storage.getItem(key));
        return {minutes:intervals.includes(value?.minutes)?value.minutes:2,muted:value?.muted===true,hud:value?.hud==='expanded'?'expanded':'compact'};
      } catch{return {minutes:2,muted:false,hud:'compact'};}
    }
    function set(patch){
      const next={...read(),...patch};
      if(!intervals.includes(next.minutes)||typeof next.muted!=='boolean'||!['expanded','compact'].includes(next.hud))throw Error('Configuração inválida.');
      storage.setItem(key,JSON.stringify(next));return next;
    }
    function due(minutes,last,now){
      return intervals.includes(minutes)&&minutes>0&&now-last>=minutes*60000;
    }
    return {read,set,due};
  }
  if(typeof module==='object'&&module.exports)module.exports={create,intervals};
  else window.ValeOptions={create,intervals};
})();
