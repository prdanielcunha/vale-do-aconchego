/* Browser validation against actual project assets, without touching production or real saves.
   Run from the repository root with Playwright Chromium (CHROMIUM optional).
   LAB_ORIGIN can target a deployed preview instead of the local fixture. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs/promises');
const ROOT=path.resolve(__dirname,'../..'),PROOFS=process.env.PROOFS;
const origin=process.env.LAB_ORIGIN||'http://vale.test';
async function localRoute(page){
  if(process.env.LAB_ORIGIN)return;
  const types={'.js':'text/javascript','.html':'text/html','.css':'text/css','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json','.jpg':'image/jpeg'};
  await page.route('**/*',async r=>{
    const u=new URL(r.request().url());
    if(u.origin!==origin)return r.abort();
    const p=path.join(ROOT,u.pathname.endsWith('/')?u.pathname+'index.html':u.pathname);
    if(!p.startsWith(ROOT+path.sep))return r.abort();
    try{return r.fulfill({body:await fs.readFile(p),contentType:types[path.extname(p)]||'application/octet-stream'});}
    catch{return r.fulfill({status:p.endsWith('favicon.ico')?204:404,body:''});}
  });
}
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
 const page=await browser.newPage({viewport:{width:1280,height:900},deviceScaleFactor:1});await localRoute(page);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
 await page.goto(origin+'/vale-preview/rig-lab/v7/');
 await page.waitForFunction(()=>document.querySelector('#status')?.textContent==='Pronto para testar');
 assert.match(await page.locator('#coverage').textContent(),/10 sequências candidatas de 3648.*0 aprovadas/);
 for(const who of ['kael','luna']){
   await page.locator('#hero-'+who).click();
   for(const a of ['motion.sword.short.stab','motion.sword.short.block']){
     await page.locator('[data-action="'+a+'"]').click();
     await page.waitForFunction(()=>document.querySelector('#status')?.textContent==='Sequência concluída');
   }
   if(PROOFS)await page.screenshot({path:path.join(PROOFS,'v7-'+who+'.png')});
 }
 assert.equal(await page.locator('[data-pose="stowed"]').isDisabled(),true);
 await page.getByRole('link',{name:'Abrir galeria das cinco classes'}).click();
 await page.locator('#classGallery').waitFor();
 await page.evaluate(()=>{
   const render=window.ValeClassStage.render;
   window.labFrame={};
   window.ValeClassStage.render=(g,w,h,o)=>{
     const actual=o.actor;
     render(g,w,h,{...o,actor:(...args)=>{
       const cast=args[4].cast;
       if(cast)window.labFrame={id:o.id,slot:o.move.slot,model:o.look.gender};
       actual(...args);
     }});
   };
 });
 for(const model of ['menino','menina']){
   await page.locator('[data-model="'+model+'"]').click();
   for(const id of ['guard','rogue','ranger','mage','weaver']){
     await page.locator('#classCards [data-class="'+id+'"]').click();
     for(const slot of ['basic','petals','bubble','heal']){
       await page.evaluate(()=>{window.labFrame={};});
       await page.locator('[data-move="'+slot+'"]').click();
       await page.waitForFunction(([i,s,m])=>labFrame.id===i&&labFrame.slot===s&&labFrame.model===m,[id,slot,model]);
       assert.equal(await page.locator('[data-move="'+slot+'"]').getAttribute('aria-pressed'),'true');
     }
     if(PROOFS)await page.locator('.gallery-stage').screenshot({path:path.join(PROOFS,'palco-'+model+'-'+id+'.png')});
   }
 }
 assert.equal(await page.evaluate(()=>look.gender),'menino');
 await page.setViewportSize({width:390,height:844});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 assert.equal(await page.locator('#classGallery').evaluate(el=>el.scrollWidth<=el.clientWidth+2),true);
 if(PROOFS)await page.screenshot({path:path.join(PROOFS,'galeria-mobile.png')});
 await page.locator('#classGalleryClose').click();
 await page.locator('#startBtn').click();await page.waitForFunction(()=>state==='play');
 // Browser uses a clean temporary profile. Position fixtures only; actions are
 // the actual current preview runtime, not separate or synthesized skills.
 const result=await page.evaluate(()=>{
   const must=(ok,label)=>{if(!ok)throw Error(label);};
   const casted=[], tested=[];
   const oldA=releaseAttack,oldS=releaseSkill;
   const released=[];
   releaseAttack=(name,dir)=>{released.push(name);return oldA(name,dir);};
   releaseSkill=(name,dir)=>{released.push(name);return oldS(name,dir);};
   for(const gender of ['menino','menina']){
     look.gender=gender;
     for(const role of Object.keys(ValeClasses.definitions)){
       must(ValeClasses.pick(role,true),role);
       for(const slot of ['basic','petals','bubble','heal']){
         player.cast=null;player.dashT=0;player.atkCd=0;skillCd.petals=skillCd.bubble=skillCd.heal=0;mana=100;
         if(slot==='basic')attack({x:1,y:0});
         else useSkill(slot,{x:1,y:0});
         must(!!player.cast,role+' '+slot+' did not start');
         const expected=slot==='basic'?ValeClasses.definitions[role].kind:slot;
         must(player.cast.name===expected,expected+' did not match cast');
         for(let n=0;n<14;n++)advanceAction(.06);
         must(player.cast===null&&released.length===casted.length+1&&released.at(-1)===expected,expected+' did not release and finish once');
         casted.push(gender+':'+role+':'+slot);
       }
     }
   }
   // Repeat gathering against real state and assert resources and effects.
   flags.talked=true;energy=100;farmTier=5;
   const vein=ValeQuarry.veins[0];player.x=vein.x-42;player.y=vein.y;
   const stone=mats.pedra;must(ValeQuarry.use()&&mats.pedra>stone,'mineração');tested.push('mineração');
   const M=ValeFieldModel,tree=M.nodes.find(([i,j])=>M.allowed(i,j,farmTier));must(!!tree,'árvore');
   [player.x,player.y]=M.at(...tree.slice(0,2));const wood=mats.madeira;
   ValeField.choose('axe');must(ValeField.act(...tree.slice(0,2))&&mats.madeira===wood+3,'corte');
   must(ValeField.act(...tree.slice(0,2))&&mats.madeira===wood+4,'toco');tested.push('árvore');
   ValeField.choose('hoe');must(ValeField.act(...tree.slice(0,2)),'arar');
   const before=harvest[selectedSeed];
   ValeField.choose('cultivar');must(ValeField.act(...tree.slice(0,2)),'plantar');
   const plot=plots.find(p=>p.i===tree[0]&&p.j===tree[1]);
   must(plot?.crop===selectedSeed,'semente');must(ValeField.act(...tree.slice(0,2))&&plot.watered,'regar');
   for(let i=0;i<90&&plot.stage<3;i++)updatePlots(.5);
   must(plot.stage===3&&ValeField.act(...tree.slice(0,2))&&harvest[selectedSeed]===before+1,'colher');
   tested.push('arar, plantar, regar e colher');ValeField.choose('');
   const spot=ValeWaters.spots.find(p=>!ValeWaters.impassable(p.x,p.y));must(!!spot,'ponto de pesca');
   [player.x,player.y]=[spot.x,spot.y];const count=ValeField.catches;
   const random=Math.random;Math.random=()=>0;
   try{must(ValeField.fishing(),'lançar linha');tGlobal+=2.05;must(ValeField.fishing()&&ValeField.catches===count+1,'recolher peixe');}finally{Math.random=random;}
   tested.push('pesca');
   // Try each independent clothing slot through its actual UI handler.
   gainEquip('couro',1,false,'Teste: ');
   gainEquip('fazendeiro',1,false,'Teste: ');
   const fixture=document.createElement('div');
   fixture.hidden=true;document.body.append(fixture);
   const title=document.createElement('h3'),sub=document.createElement('p'),body=document.createElement('div');
   fixture.append(title,sub,body);renderWardrobe(title,sub,body);
   const defense=totalDef(),damage=player.dmg+weaponDmgBonus();
   const selectors=[...fixture.querySelectorAll('[data-wardrobe-part]')];
   must(selectors.length===7,'sete slots');
   for(const [i,el] of selectors.entries()){
     const id=i%2?'couro':'fazendeiro';el.value=id;el.dispatchEvent(new Event('change'));
     must(wardrobeParts[el.dataset.wardrobePart]===id,'slot '+el.dataset.wardrobePart);
   }
   fixture.remove();
   must(totalDef()===defense&&player.dmg+weaponDmgBonus()===damage,'roupa alterou atributos');
   const saved=makeSaveCode();wardrobeParts={};must(loadSaveCode(saved)&&Object.keys(wardrobeParts).length===7,'restauração do traje');
   tested.push('troca e salvamento dos sete slots');
   [player.x,player.y]=[1200,1780];keys={arrowright:true};
   const startX=player.x;update(.04);keys={};
   must(player.x>startX&&player.dir==='right','deslocamento');
   player.dashCd=0;dash();must(player.dashT>0,'esquiva');
   tested.push('caminhada e esquiva');
   return {casted:casted.length,tested};
 });
 assert.deepEqual(errors,[]);
 assert.equal(result.casted,40);
 console.log('Chromium: 40 ações renderizadas no palco, '+result.casted+' conjuradas no jogo de teste, '+result.tested.join(', ')+'. Kael/Luna V7, bloqueios de arte e viewport mobile verificados.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
