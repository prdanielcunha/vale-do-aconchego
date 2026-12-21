'use strict';
// Pixel audit: neither hand may disappear into the other equipment's silhouette.
module.exports=()=>{
 const canvas=document.querySelector('#matrix');canvas.width=1400;canvas.height=8*255;
 const g=canvas.getContext('2d');g.fillStyle='#f5eedc';g.fillRect(0,0,canvas.width,canvas.height);
 const cases=[['Idle',null,0],['Sword prepare','blade',.25],['Sword release','blade',.5],['Shield prepare','shield',.25],['Shield release','shield',.5],['Taunt','guard-taunt',.5],['Ward','guard-ward',.5]];
 for(const [gi,gender] of ['menino','menina'].entries())for(const [di,dir] of ['down','right','up','left'].entries())for(const [i,[label,kind,t]] of cases.entries()){
   const x=i*200,y=(gi*4+di)*255;
   g.font='15px sans-serif';g.fillStyle='#33423e';g.fillText((gi?'Luna':'Kael')+' '+dir+' '+label,x+3,y+17);
   const cast=kind?{name:'blade',visualKind:kind,elapsed:t*.6,release:.3,duration:.6}:null;
   if(!VitralArt.hero(g,x+95,y+238,1.96,{gender,dir,sword:true,previewClass:'guard',avatarPreview:true,outfit:'#315ca0',cast}))throw Error('sprite missing');
 }
 return 56;
};
