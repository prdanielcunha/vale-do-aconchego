const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs');require('./rig.js');const V=globalThis.VitralWardrobe;
(async()=>{const imgs={};for(const k of Object.keys(require('./assets.json')))imgs[k]=await loadImage(require('path').join(__dirname,'assets',k)+'.webp');
const board=createCanvas(4*260,2*280),g=board.getContext('2d');g.fillStyle='#f8f5ec';g.fillRect(0,0,board.width,board.height);let n=0;
for(const c of V.CHARACTERS)for(const d of V.DIRECTIONS){const canvas=createCanvas(512,540),ctx=canvas.getContext('2d'),w=V.empty();w.chest=w.shoulderR=w.shoulderL='guard';V.render(ctx,imgs,c,d,w);const x=(n%4)*260,y=Math.floor(n/4)*280;g.drawImage(canvas,x,y,260,274);n++}
fs.writeFileSync('./proof.png',board.toBuffer('image/png'));
const board2=createCanvas(3*260,2*280),g2=board2.getContext('2d');g2.fillStyle='#f8f5ec';g2.fillRect(0,0,board2.width,board2.height);n=0;for(const c of V.CHARACTERS)for(const cls of ['guard','ranger','mage']){const cv=createCanvas(512,540),w=V.empty();w.chest=w.shoulderR=w.shoulderL=cls;w.pants=cls==='mage'?'mage':'leather';w.bootsR=w.bootsL=cls;V.render(cv.getContext('2d'),imgs,c,'front',w);g2.drawImage(cv,(n%3)*260,Math.floor(n/3)*280,260,274);n++}fs.writeFileSync('./proof2.png',board2.toBuffer('image/png'));
})()
