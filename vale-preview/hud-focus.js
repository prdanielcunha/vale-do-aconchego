/* The same priority rules apply on touch and keyboard. Controls never jump slots. */
(() => {
 function choose({playing,blocked,editing,world,combat,context,lowHealth}){
   if(!playing)return 'title';
   if(blocked)return 'panel';
   if(editing)return 'edit';
   if(world&&(combat||lowHealth))return 'combat';
   return context?'action':'explore';
 }
 function objective({focus,style,shown}){
   return focus==='explore'&&(shown||style==='expanded');
 }
 const api={choose,objective};
 if(typeof module==='object'&&module.exports)module.exports=api;else window.ValeHUDFocus=api;
})();
