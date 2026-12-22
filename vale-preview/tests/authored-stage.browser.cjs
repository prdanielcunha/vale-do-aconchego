/* Actual Chromium mobile gallery, all five classes, Kael + Luna, four skills.
   Run from root: node vale-preview/tests/authored-stage.browser.cjs
   CHROMIUM and PROOFS optional. FIXTURE_OVERLAY tests reconciled deployment files. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs/promises'),path=require('node:path');
const root=path.resolve(__dirname,'../..'),origin='http://vale.test';
const types={'.js':'text/javascript','.html':'text/html','.css':'text/css','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json','.jpg':'image/jpeg'};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.route('**/*',async r=>{
   const u=new URL(r.request().url());if(u.origin!==origin)return r.abort();
   const p=path.join(root,u.pathname.endsWith('/')?u.pathname+'index.html':u.pathname);
   if(!p.startsWith(root+path.sep))return r.abort();
   try{
    let b;if(process.env.FIXTURE_OVERLAY&&u.pathname.startsWith('/vale-preview/'))try{b=await fs.readFile(path.join(process.env.FIXTURE_OVERLAY,path.basename(p)));}catch{}
    return r.fulfill({body:b||await fs.readFile(p),contentType:types[path.extname(p)]||'application/octet-stream'});
   }catch{return r.fulfill({status:404,body:''});}
  });
  await page.goto(origin+'/vale-preview/?laboratorio=classes&inspecao=1',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.ValeClassFront?.ready()&&document.querySelector('#classGallery').open);
  const proof=process.env.PROOFS;if(proof)await fs.mkdir(proof,{recursive:true});
  let count=0;
  for(const id of ['guard','rogue','ranger','mage','weaver'])for(const gender of ['menino','menina']){
   await page.locator('[data-class="'+id+'"]').click();
   await page.locator('[data-model="'+gender+'"]').click();
   const c=page.locator('#galleryHero');
   for(const slot of ['basic','petals','bubble','heal']){
    await page.locator('[data-move="'+slot+'"]').click();
    // Inspect the exact release frame rather than race a slow screenshot.
    const result=await page.evaluate(({id,slot,gender})=>{
     const m=ValeClassStage.moves(id).find(m=>m.slot===slot),s=document.querySelector('#galleryInspection input[type=range]');
     s.value=String(Math.round(100*m.release/m.duration));s.dispatchEvent(new Event('input'));
     const ctx=document.querySelector('#galleryHero').getContext('2d'),rgba=ctx.getImageData(0,0,520,300).data;
     let painted=0;for(let i=3;i<rgba.length;i+=4)if(rgba[i]>(m.fx==='veil'?60:160))painted++;
     return {painted,cast:ctx.canvas.dataset.stageCast};
    },{id,slot,gender});
    assert.equal(result.cast,id+':'+slot+':'+gender);assert(result.painted>7000,'full class pixels rendered');
    if(proof)await c.screenshot({path:path.join(proof,id+'-'+gender+'-'+slot+'.png')});
    count++;
   }
  }
  assert.equal(errors.length,0,errors.join('\n'));console.log(count+' gallery skill/gender frames validated in mobile Chromium; no page exceptions.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
