/* Real pixel regression with local Canvas, using the same test matrix as Chromium. */
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
 const root=path.resolve(__dirname,'..'),images={};
 for(const key of ['hero-front','hero-side','hero-back','luna-front','luna-side','luna-back'])images[key]=await loadImage(path.join(root,'assets',key+'.webp'));
 // Returning real decoded images lets Canvas draw actual art, not mocks.
 // Native Canvas requires its own Image type; use a preallocated image for each known key in constructor order.
 images.equipmentSheet=await loadImage(path.join(root,'art-v2/candidates/lote-01/02-cinco-classes-pecas.png'));
 const ordered=['cottage','mill','tree','portal','lamp','crystals','hero-front','hero-side','hero-back','luna-front','luna-side','luna-back','gota','folha','guardiao','bram','lina','teo','flora','rui','asinha','equipmentSheet'];let next=0;
 const matrix=createCanvas(1120,2050);
 const c={console,Image:function(){const im=images[ordered[next++]];if(!im)return {};Object.defineProperty(im,'src',{set(){},configurable:true});Object.defineProperty(im,'complete',{value:true,configurable:true});Object.defineProperty(im,'naturalWidth',{value:im.width,configurable:true});return im},matchMedia:()=>({matches:false}),document:{createElement:()=>createCanvas(1,1),querySelector:()=>matrix}};
 c.window=c;if(process.env.PROOF)c.onRenderFail=canvas=>fs.writeFileSync(process.env.PROOF+'.failed.png',canvas.toBuffer('image/png'));
 for(const f of ['action-core.js','original-limbs.js','arms.js','wardrobe-parts.js','class-art.js','vitral.js'])vm.runInNewContext(fs.readFileSync(path.join(root,f),'utf8'),c);
 if(process.env.GUARD_PROOF){
  const poses=vm.runInNewContext('('+require('./render-guard.cjs').toString()+')()',c);
  assert.equal(poses,56);fs.writeFileSync(process.env.GUARD_PROOF,matrix.toBuffer('image/png'));
  matrix.width=1120;matrix.height=2050;
  console.log('56 guard poses rendered');
  if(process.env.GUARD_ONLY)return;
 }
 if(process.env.GESTURE_PROOF){
  const poses=vm.runInNewContext('('+require('./render-gestures.cjs').toString()+')()',c);
  assert.equal(poses,60);fs.writeFileSync(process.env.GESTURE_PROOF,matrix.toBuffer('image/png'));
  matrix.width=1120;matrix.height=2050;
  console.log('60 continuous gesture frames rendered');
  if(process.env.GESTURE_ONLY)return;
 }
 if(process.env.SKILL_PROOF){
  const poses=vm.runInNewContext('('+require('./render-skills.cjs').toString()+')()',c);
  assert.equal(poses,40);fs.writeFileSync(process.env.SKILL_PROOF,matrix.toBuffer('image/png'));
  matrix.width=1120;matrix.height=2050;
  console.log('40 skill release poses rendered');
  if(process.env.SKILL_ONLY)return;
 }
 if(process.env.CLASS_PROOF){
  const poses=vm.runInNewContext('('+require('./render-class-poses.cjs').toString()+')()',c);
  assert.equal(poses,80);fs.writeFileSync(process.env.CLASS_PROOF,matrix.toBuffer('image/png'));
  matrix.width=1120;matrix.height=2050;
  console.log('80 class poses rendered');
  if(process.env.CLASS_ONLY)return;
 }
 if(process.env.RANGER_PROOF){
  const poses=vm.runInNewContext('('+require('./render-ranger.cjs').toString()+')()',c);
  assert.equal(poses,32);fs.writeFileSync(process.env.RANGER_PROOF,matrix.toBuffer('image/png'));
  matrix.width=1120;matrix.height=2050;
  console.log('32 ranger poses rendered');
  if(process.env.RANGER_ONLY)return;
 }
 const result=vm.runInNewContext('('+require('./render-matrix.cjs').toString()+')()',c);
 console.log(JSON.stringify(result));assert.equal(result.count,2280);assert.equal(result.changed,40);assert.deepEqual(Array.from(result.fail),[]);
 if(process.env.PROOF)fs.writeFileSync(process.env.PROOF,matrix.toBuffer('image/png'));
})().catch(e=>{console.error(e);process.exitCode=1});
