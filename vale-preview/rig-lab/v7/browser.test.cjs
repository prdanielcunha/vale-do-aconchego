const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:1100}});const errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))errors.push(r.status()+' '+r.url())});
  await page.goto(process.env.LAB_URL||'http://127.0.0.1:8099/vale-preview/rig-lab/v7/');
  await page.waitForFunction(()=>document.querySelector('#status').textContent==='Pronto para testar');
  assert.match(await page.locator('#coverage').textContent(),/10 sequências candidatas de 3648/);
  const canvas=page.locator('#scene'); const pixels=()=>canvas.evaluate(c=>c.toDataURL());
  const before=await pixels();await page.locator('[data-action="motion.sword.short.stab"]').click();
  await page.waitForFunction(()=>document.querySelector('#status').textContent==='Evento técnico: impact');
  const strike=await pixels();assert.notEqual(strike,before);
  await page.locator('#pause').click();const paused=await pixels();await page.waitForTimeout(150);assert.equal(await pixels(),paused);
  await page.screenshot({path:process.env.PROOF||'/tmp/vitral-v7-browser.png',fullPage:true});
  await page.locator('#hero-luna').click();assert.match(await page.locator('#hero-title').textContent(),/Luna/);assert.notEqual(await pixels(),before);await page.locator('#action').selectOption('guard.basic');assert(await page.locator('#play-selected').isDisabled());assert.match(await page.locator('#availability').textContent(),/não disponível/);await page.locator('#action').selectOption('guard.heal');assert(!(await page.locator('#play-selected').isDisabled()));
  await page.locator('#character').selectOption('kael');await page.locator('#direction').selectOption('right');await page.locator('#action').selectOption('motion.sword.short.block');assert(!(await page.locator('#play-selected').isDisabled()));
  await page.locator('#play-selected').click();await page.waitForFunction(()=>document.querySelector('#status').textContent==='Sequência concluída');
  await page.setViewportSize({width:390,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.screenshot({path:process.env.MOBILE_PROOF||'/tmp/vitral-v7-mobile.png',fullPage:true});assert.deepEqual(errors,[]);
 }finally{await browser.close()}
 console.log('Chromium: arte original carregada, estocada/pausa/bloqueio, filtro de Kael/Luna, ausência bloqueada e mobile sem overflow.');
})().catch(e=>{console.error(e);process.exitCode=1});
