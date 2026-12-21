/* Chromium regression for the actual existing renderer; no new game or lab.
   Run node vale-preview/tests/render-matrix.browser.cjs with Playwright/Chromium installed. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'..');
const scripts=['action-core.js','original-limbs.js','arms.js','wardrobe-parts.js','class-art.js','vitral.js'];
const server=http.createServer((req,res)=>{
 const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 if(name==='/'){res.setHeader('Content-Type','text/html');return res.end('<!doctype html><meta charset=utf-8><body style="margin:0;background:#f5eedc"><canvas id="matrix" width="1120" height="2050"></canvas>'+scripts.map(f=>'<script src="/'+f+'"></script>').join(''))}
 const f=path.resolve(root,'.'+name);if(!f.startsWith(root+path.sep)||!fs.existsSync(f)){res.statusCode=404;return res.end()}
 res.setHeader('Content-Type',f.endsWith('.js')?'text/javascript':f.endsWith('.webp')?'image/webp':'application/octet-stream');fs.createReadStream(f).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({headless:true,...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),args:['--no-sandbox']});
  const page=await browser.newPage({viewport:{width:1120,height:2050},reducedMotion:'no-preference'});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port+'/');
  await page.waitForFunction(()=>{const c=document.createElement('canvas');return ['menino','menina'].every(gender=>['up','down','right','left'].every(dir=>VitralArt.hero(c.getContext('2d'),100,100,1,{gender,dir,sword:true,avatarPreview:true,outfit:'#2563eb'})))});
  const result=await page.evaluate(require('./render-matrix.cjs'));
  console.log(JSON.stringify(result));assert.equal(result.count,2280);assert.equal(result.changed,40);assert.deepEqual(result.fail,[]);assert.deepEqual(errors,[]);
  if(process.env.PROOF)await page.screenshot({path:process.env.PROOF,fullPage:true});
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
