process.chdir(__dirname);
const assert=require('node:assert/strict'),{chromium}=require('playwright'),core=require('./encaixe-core.js');
(async()=>{
 for(const dir of core.views)assert.equal(core.sprite({bases:{'kael-front':[1,1],'kael-back':[1,1],'kael-right':[1,1]}},'kael',dir).mirror,dir==='left');
 assert.equal(core.swap(core.presets.mage.fit,'main','root').off,undefined);
 assert.equal(core.swap(core.presets.ranger.fit,'off','book').off,undefined);
 assert.equal(core.swap(core.presets.guard.fit,'chest','tecido').glove,'placa');
 assert.equal(core.swap(core.presets.guard.fit,'glove','').glove,undefined);
 assert.equal(core.handSide('front').main,'west');assert.equal(core.handSide('back').main,'east');assert.notEqual(core.handSide('right').near,core.handSide('left').near);

 const b=await chromium.launch({executablePath:process.env.VALE_CHROMIUM || undefined,args:['--no-sandbox','--disable-gpu','--no-zygote']});
 for(const [w,h] of [[1200,900],[390,844],[844,390]]){
  const page=await b.newPage({viewport:{width:w,height:h},hasTouch:w!==1200,isMobile:w!==1200});const errors=[];page.on('pageerror',x=>errors.push(x.message));
  await page.route('https://vale.test/**',r=>r.fulfill({path:new URL(r.request().url()).pathname.slice(1)}).catch(()=>r.abort()));
  await page.goto('https://vale.test/oficina-equipamentos.html');await page.locator('body[data-ready=true]').waitFor();
  assert.equal(await page.locator('canvas').count(),4);
  const snaps=()=>page.locator('canvas').evaluateAll(els=>els.map(el=>el.toDataURL()));
  const before=await snaps();assert.equal(new Set(before).size,4);
  await page.locator('[data-hero=luna]').click();const after=await snaps();assert.ok(after.every((x,i)=>x!==before[i]));
  await page.locator('[data-kit=mage]').click();assert.equal(await page.locator('#offSlot').inputValue(),'book');
  
  await page.locator('[data-kit=ranger]').click();assert.ok(await page.locator('#offSlot').isDisabled());assert.equal(await page.locator('#offSlot').inputValue(),'');
  await page.locator('#mainSlot').selectOption('hoe');assert.ok(await page.locator('#offSlot').isDisabled());
  await page.locator('[data-hero=kael]').click();await page.locator('[data-kit=mixed]').click();
  const mixed=await snaps();await page.locator('#chestSlot').selectOption('tecido');assert.equal(await page.locator('#gloveSlot').inputValue(),'couro');
  assert.ok((await snaps()).every((x,i)=>x!==mixed[i]));
  await page.locator('#chestSlot').selectOption('placa');assert.deepEqual(await snaps(),mixed);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.deepEqual(errors,[]);
  
  console.log(w+'×'+h+': quatro vistas únicas; Kael/Luna, mistura, recolocação, grimório, cajado 2 mãos e enxada passaram');
  await page.close();
 }await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
