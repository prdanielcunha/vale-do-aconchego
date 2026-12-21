const sharp=require('sharp'),fs=require('fs'),path=require('path');
const ref=process.argv[2]||path.join(__dirname,'reference'),out=path.join(__dirname,'assets');
const base='seis_vistas_de_kael_e_luna.png',armor='prancha_técnica_da_armadura_modular_de_kael.png',fiche='ficha_técnica_de_equipamentos_modulares.png',equip='equipamentos_modulares_de_vale_do_aconchego.png';
const manifest={};async function crop(id,src,rect,trim=true){const image=sharp(path.join(ref,src)).extract({left:rect[0],top:rect[1],width:rect[2],height:rect[3]}).ensureAlpha(),{data,info}=await image.raw().toBuffer({resolveWithObject:true});let x0=info.width,y0=info.height,x1=0,y1=0;for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++){if(data[(y*info.width+x)*4+3]>5){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}}if(!trim){x0=y0=0;x1=info.width-1;y1=info.height-1}else{x0=Math.max(0,x0-2);y0=Math.max(0,y0-2);x1=Math.min(info.width-1,x1+2);y1=Math.min(info.height-1,y1+2)}const w=x1-x0+1,h=y1-y0+1;await sharp(data,{raw:info}).extract({left:x0,top:y0,width:w,height:h}).webp({lossless:true,effort:4}).toFile(path.join(out,id+'.webp'));manifest[id]={source:src,rect:[rect[0]+x0,rect[1]+y0,w,h],w,h};}
(async()=>{for(const [j,c] of ['kael','luna'].entries())for(const [i,v] of ['front','right','back'].entries())await crop(c+'-'+v,base,[i*512,j*512,512,512],false);
for(const [i,v] of ['front','right','back','left'].entries()){
await crop('guard-chest-'+v,armor,[i*384,0,384,246]);
await crop('guard-shoulder-'+v,armor,[i*384,247,384,215]);}
await crop('ranger-chest-front',fiche,[307,0,307,255]);
await crop('mage-chest-front',fiche,[307,512,307,250]);
await crop('ranger-shoulder-front',fiche,[0,0,307,255]);
await crop('mage-shoulder-front',fiche,[0,512,307,250]);
await crop('leather-pants-front',fiche,[1228,0,308,255]);
await crop('mage-pants-front',fiche,[1228,512,308,250]);
// Front boot pairs are extracted individually to anchor each ankle without stretching legs.
for(const [id,b] of Object.entries({guard:[808,45,145,151],rogue:[804,266,175,148],ranger:[708,474,157,145],mage:[758,676,139,145],healer:[806,868,146,148]})){
const [x,y,w,h]=b;await crop(id+'-boots-front',equip,[x,y,w,h]);}
await crop('ring-front',fiche,[920,768,308,256]);await crop('necklace-front',fiche,[1228,768,308,256]);
fs.writeFileSync(path.join(__dirname,'assets.json'),JSON.stringify(manifest,null,2));console.log(manifest);
})().catch(e=>{console.error(e);process.exit(1)});
