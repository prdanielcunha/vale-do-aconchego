'use strict';
// Real renderer at four moments of the bow action, both heroes, four directions.
// Shared by native Canvas and browser; does not alter original sprites.
module.exports=()=>{
 const canvas=document.querySelector('#matrix'),g=canvas.getContext('2d');
 canvas.width=1120;canvas.height=1600;
 g.fillStyle='#f5eedc';g.fillRect(0,0,1120,1600);
 const times=[.035,.13,.16,.30],dirs=['right','left','up','down'];
 let count=0;
 for(const [gi,gender] of ['menino','menina'].entries())for(const [di,dir] of dirs.entries())for(const [ti,elapsed] of times.entries()){
   const x=ti*280,y=(gi*4+di)*200;
   g.fillStyle='#30443c';g.font='15px sans-serif';g.fillText((gi?'Luna':'Kael')+' · '+dir+' · '+elapsed+'s',x+8,y+17);
   if(!VitralArt.hero(g,x+140,y+187,1.55,{gender,dir,sword:true,avatarPreview:true,previewClass:'ranger',outfit:'#2563eb',equip:{weapon:'arcoFloresta'},cast:{name:'arrow',visualKind:'arrow',elapsed,release:.14,duration:.4}}))throw Error('Original ausente: '+gender+'/'+dir);
   count++;
 }
 return count;
};
