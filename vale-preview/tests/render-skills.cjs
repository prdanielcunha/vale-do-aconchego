'use strict';
module.exports=()=>{
 const canvas=document.querySelector('#matrix');canvas.width=1000;canvas.height=10*185;
 const g=canvas.getContext('2d');g.fillStyle='#e9dfcc';g.fillRect(0,0,canvas.width,canvas.height);
 const profiles={guard:['blade','guard-taunt','shield','guard-ward'],rogue:['blade','blade','rogue-dash','cloak'],ranger:['arrow','arrow','arrow','stride'],mage:['magic','arcane-pulse','magic','arcane-barrier'],weaver:['magic','weave-circle','magic','weave-bond']};
 let count=0;
 for(const [gi,gender] of ['menino','menina'].entries())for(const [ci,[id,gestures]] of Object.entries(profiles).entries())for(const [i,visualKind] of gestures.entries()){
  const x=i*250,y=(gi*5+ci)*185,name=i?['','petals','bubble','heal'][i]:gestures[0];
  const [duration,release]=ValeAction.timing[name];
  g.fillStyle='#3e3c38';g.font='13px sans-serif';g.fillText((gi?'Luna':'Kael')+' '+id+' '+visualKind,x+8,y+15);
  const cfg={gender,dir:'right',sword:true,previewClass:id,avatarPreview:true,outfit:'#315ca0',cast:{name,visualKind,elapsed:release,duration,release}};
  if(!VitralArt.hero(g,x+115,y+173,1.42,cfg))throw Error('sprite ausente');
  count++;
 }
 return count;
};
