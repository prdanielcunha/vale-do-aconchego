'use strict';
// Contact sheet of the current animation renderer, not concept art.
module.exports=()=>{
 const canvas=document.querySelector('#matrix');canvas.width=1120;canvas.height=2000;
 const g=canvas.getContext('2d');g.fillStyle='#f5eedc';g.fillRect(0,0,1120,2000);
 const classes={guard:['Guardião','blade'],rogue:['Assassino','blade'],ranger:['Patrulheiro','arrow'],mage:['Mago','magic'],weaver:['Tecelão','magic']};
 let count=0;
 for(const [gi,gender] of ['menino','menina'].entries())for(const [ci,[id,[name,kind]]] of Object.entries(classes).entries())for(const [di,dir] of ['down','right','up','left'].entries()){
   const x=di*280,y=(gi*5+ci)*200;
   g.fillStyle='#30443c';g.font='15px sans-serif';g.fillText((gi?'Luna':'Kael')+' · '+name+' · '+dir,x+8,y+18);
   const o={gender,dir,sword:true,previewClass:id,avatarPreview:true,outfit:'#315ca0'};
   if(!VitralArt.hero(g,x+65,y+184,1.43,o)||!VitralArt.hero(g,x+205,y+184,1.43,{...o,cast:{name:kind,visualKind:kind,elapsed:.13,release:.14,duration:.4}}))throw Error('sprite ausente '+gender+'/'+id+'/'+dir);
   count+=2;
 }
 return count;
};
