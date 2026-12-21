'use strict';
module.exports=()=>{
   const cls={guard:['blade','espada','espadaCristal'],rogue:['blade','adaga','adagaQuartzo'],ranger:['arrow','arco','arcoFloresta'],mage:['magic','cajado','cajadoAurora'],weaver:['magic','cajado','cajadoAurora']};
   const dirs=['down','right','up','left'];const P=ValeWardrobeParts;
   let canvas,g;
   const main=document.querySelector('#matrix').getContext('2d');main.fillStyle='#f5eedc';main.fillRect(0,0,1120,2050);
   let count=0,fail=[],changed=0;
   function render(o){canvas=document.createElement('canvas');canvas.width=280;canvas.height=200;g=canvas.getContext('2d',{willReadFrequently:true});if(!VitralArt.hero(g,140,184,1.55,o))throw Error('Original ausente');const px=g.getImageData(0,0,280,200).data;let body=0;for(let y=10;y<170;y++)for(let x=50;x<230;x++)if(px[(y*280+x)*4+3]>80)body++;if(body<1000){globalThis.onRenderFail?.(canvas,body);throw Error('Personagem vazio ('+body+'): '+JSON.stringify(o));}count++;return canvas.toDataURL();}
   for(const [gi,gender] of ['menino','menina'].entries())for(const [ci,[id,[kind,base,variant]]] of Object.entries(cls).entries()){
    const row=gi*5+ci;
    for(const [di,dir] of dirs.entries()){
     const o={gender,dir,sword:true,previewClass:id,avatarPreview:true,outfit:'#2563eb',equip:{weapon:base,hat:'nenhum',parts:Object.fromEntries(P.slots.map(s=>[s,'couro']))}};
     const a=render(o);const upgraded={...o,equip:{...o.equip,weapon:variant}};const b=render(upgraded);if(a!==b)changed++;else fail.push(id+'/'+gender+'/'+dir+'/weapon');
     for(const armor of Object.keys(P.profiles)){
      const q={...upgraded,equip:{...upgraded.equip,parts:Object.fromEntries(P.slots.map(s=>[s,armor]))}};
      render(q);render({...q,moving:true,walk:2.4});
      for(const name of [kind,'petals','bubble','heal']){
       const visualKind=id==='guard'&&name!==kind?'shield':id==='ranger'&&name==='heal'?'stride':id==='rogue'&&name==='heal'?'cloak':name;
       render({...q,cast:{name,visualKind,elapsed:.13,release:.14,duration:.4}});
      }
     }
     render(upgraded);main.drawImage(canvas,di*280,row*205);
     main.fillStyle='#263b3c';main.font='bold 16px sans-serif';main.fillText((gender==='menino'?'Kael':'Luna')+' · '+id+' · '+dir,di*280+10,row*205+18);
    }
   }
   return {count,changed,fail};
  };
