/* Runtime compositor verification (optional local dependency @napi-rs/canvas). */
const assert=require('node:assert/strict'),path=require('node:path'),{createCanvas,loadImage}=require('@napi-rs/canvas');require('./rig.js');const V=globalThis.VitralWardrobe;
(async()=>{const imgs={};for(const k of Object.keys(require('./assets.json')))imgs[k]=await loadImage(path.join(__dirname,'assets',k+'.webp'));let tests=0;
for(const ch of V.CHARACTERS)for(const dir of V.DIRECTIONS){const a=createCanvas(512,540),b=createCanvas(512,540),g=a.getContext('2d'),h=b.getContext('2d'),e=V.empty();V.render(g,imgs,ch,dir,e);V.render(h,imgs,ch,dir,e,{},'base');assert.ok(Buffer.from(g.getImageData(0,0,512,540).data).equals(Buffer.from(h.getImageData(0,0,512,540).data)));tests++;
for(const cls of V.options('chest',dir)){const w=V.empty();w.chest=w.shoulderR=w.shoulderL=cls;if(dir==='front'){w.pants=cls==='mage'?'mage':'leather';w.bootsR=w.bootsL=cls}
assert.deepEqual(V.render(h,imgs,ch,dir,w),[]);assert.ok(Buffer.from(g.getImageData(0,0,512,192).data).equals(Buffer.from(h.getImageData(0,0,512,192).data)));tests++}
if(dir!=='front'){const w=V.empty();w.chest='ranger';assert.deepEqual(V.render(h,imgs,ch,dir,w),['chest']);assert.ok(Buffer.from(g.getImageData(0,0,512,540).data).equals(Buffer.from(h.getImageData(0,0,512,540).data)));tests++}
}
for(const ch of V.CHARACTERS){const a=createCanvas(512,540),g=a.getContext('2d');for(const [chest,right,left,pants] of [['guard','ranger','mage','leather'],['ranger','mage','guard','mage'],['mage','guard','ranger','leather']]){const w=V.empty();Object.assign(w,{chest,shoulderR:right,shoulderL:left,pants,bootsR:'guard',bootsL:'ranger'});assert.deepEqual(V.render(g,imgs,ch,'front',w),[]);tests++}}
console.log(JSON.stringify({tests,assets:Object.keys(imgs).length,bodyGeometry:'original raster; translation and left mirror only',headPixels:'unchanged in tested top region',missingDirection:'blocked'}));})().catch(e=>{console.error(e);process.exit(1)});
