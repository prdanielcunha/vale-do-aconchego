'use strict';
// Actual rendered frames at rest, preparation, release and recovery.
module.exports=()=>{
 const canvas=document.querySelector('#matrix');canvas.width=1120;canvas.height=1900;
 const g=canvas.getContext('2d');g.fillStyle='#f1e8d4';g.fillRect(0,0,1120,1900);
 const choices=[['guard','shield'],['rogue','rogue-shadow'],['ranger','arrow'],['mage','arcane-pulse'],['weaver','weave-circle']];
 const times=[null,.21,.44,.50,.72,.98];let count=0;
 for(const [gi,gender] of ['menino','menina'].entries())for(const [ci,[id,gesture]] of choices.entries())for(const [i,t] of times.entries()){
  const x=i*185,y=(gi*5+ci)*190;
  g.fillStyle='#3b3e38';g.font='13px sans-serif';g.fillText((gi?'Luna':'Kael')+' '+id+' '+(t===null?'idle':Math.round(t*100)+'%'),x+4,y+16);
  const cast=t===null?null:{name:id==='ranger'?'arrow':'bubble',visualKind:gesture,duration:.6,release:.3,elapsed:t*.6};
  if(!VitralArt.hero(g,x+85,y+178,1.47,{gender,dir:'right',sword:true,previewClass:id,avatarPreview:true,outfit:'#315ca0',cast}))throw Error('sprite ausente');
  count++;
 }
 return count;
};
