/* Quick access uses the real potion counts; no additional items or weight. */
(() => {
 if(!window.ValeSignature?.enabled||!window.ValeItemIcons)return;
 const keys=['vida','mana','energia'],bar=document.createElement('div');bar.id='valeQuickItems';bar.setAttribute('aria-label','Poções rápidas');bar.hidden=true;
 const buttons={};let last='';
 const why=k=>k==='vida'&&player.hp>=player.maxHp?'Vida cheia':k==='mana'&&mana>=100?'Mana cheia':k==='energia'&&energy>=energyMax?'Energia cheia':'';
 const usable=()=>state==='play'&&scene==='world'&&!panelOpen&&!menuOpen&&!dialogOpen&&!decorMode&&!window.ValeField?.active&&!window.ValeDesk?.isOpen();
 for(const k of keys){const b=document.createElement('button');b.type='button';const c=document.createElement('canvas');ValeItemIcons.render(c,'potion:'+k);const q=document.createElement('span');b.append(c,q);b.title=POTIONS[k].name;b.onclick=()=>{if(!usable()||!potions[k]||why(k))return;audio();usePotion(k);sync();};buttons[k]={b,q};bar.append(b);}
 $('wrap').append(bar);
 function sync(){const show=usable();bar.hidden=!show;if(!show)return;const sig=keys.map(k=>potions[k]+':'+why(k)).join('|');if(sig===last)return;last=sig;for(const k of keys){const {b,q}=buttons[k],n=potions[k]||0;b.disabled=!n||!!why(k);q.textContent=n;b.setAttribute('aria-label',POTIONS[k].name+', '+n+' disponíveis'+(why(k)?', '+why(k):''));}}
 window.ValeQuickItems={sync};sync();
})();