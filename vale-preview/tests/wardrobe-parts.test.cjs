const assert=require('node:assert/strict'),test=require('node:test'),fs=require('node:fs'),vm=require('node:vm'),P=require('../wardrobe-parts.js');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const raw=html.match(/var EQUIP=\{[\s\S]*?\n\};/)[0];const ctx={};vm.runInNewContext(raw,ctx);const catalog=ctx.EQUIP;
test('all existing armor drops unlock the same seven visual slots for every class and sex',()=>{
 const armor=Object.keys(catalog).filter(k=>catalog[k].slot==='armor');
 assert.deepEqual(armor.sort(),Object.keys(P.profiles).sort());
 for(const key of armor){const out=P.resolve({armor:key},{},{[key]:{}},catalog);assert(P.slots.every(s=>out[s]===key));}
 assert.equal(P.allSlots.length,15);assert.equal(P.slots.length,7);
});
test('mix owned pieces; reject unknown, locked, weapon and prototype slots; retain inherited defaults',()=>{
 const owned={couro:{},manto:{},fazendeiro:{}},raw={chest:'manto',boots:'couro',cape:'armaduraAurora',pants:'espada',belt:'__proto__',necklace:'manto'};
 assert.deepEqual(P.sanitize(raw,owned,catalog),{chest:'manto',boots:'couro'});
 const resolved=P.resolve({armor:'fazendeiro'},raw,owned,catalog);assert.equal(resolved.chest,'manto');assert.equal(resolved.boots,'couro');assert.equal(resolved.cape,'fazendeiro');assert.equal(P.style(resolved,'guard'),'mage');
 assert.deepEqual(P.sanitize(JSON.parse(JSON.stringify(raw)),owned,catalog),{chest:'manto',boots:'couro'});
});
test('cloth recoloring preserves transparent pixels, outlines, skin, hair and cyan crystal; slots have independent palettes',()=>{
 const w=178,h=340,data=new Uint8ClampedArray(w*h*4),set=(x,y,p)=>data.set(p,(y*w+x)*4),get=(x,y)=>Array.from(data.slice((y*w+x)*4,(y*w+x)*4+4));
 const navy=[38,67,132,255],skin=[226,174,127,255],gem=[24,174,210,255],red=[153,35,39,255],transparent=[38,67,132,0];
 set(89,80,navy);set(89,150,skin);set(89,180,gem);set(89,183,navy);set(45,160,navy);set(35,226,navy);set(89,269,navy);set(55,315,navy);set(25,275,red);set(30,295,transparent);
 const before=data.slice();const parts=P.resolve({armor:'fazendeiro'},{chest:'manto',boots:'armaduraAurora'},{manto:{},armaduraAurora:{}},catalog);
 P.recolorPixels(data,w,h,'hero-front',parts);
 for(const [x,y] of [[89,80],[89,150],[89,180],[30,295]])assert.deepEqual(get(x,y),Array.from(before.slice((y*w+x)*4,(y*w+x)*4+4)));
 for(const [x,y] of [[89,183],[45,160],[35,226],[89,269],[55,315],[25,275]])assert.notDeepEqual(get(x,y),Array.from(before.slice((y*w+x)*4,(y*w+x)*4+4)));
 for(let i=3;i<data.length;i+=4)assert.equal(data[i],before[i]);
 assert.notDeepEqual(get(89,183),get(55,315));
});
test('actual preview hooks use same animation source and persist validated appearance independently of combat stats',()=>{
 const v=fs.readFileSync(require('node:path').join(__dirname,'../vitral.js'),'utf8'),a=fs.readFileSync(require('node:path').join(__dirname,'../class-art.js'),'utf8');
 assert.match(v,/gear\.tint\(painted,key,parts\)/);assert.match(v,/rig\(c,movingArt\?\.base\|\|art/);
 assert.match(v,/nativeRole\.paint\(c,w,h,o,key,cls,'front',limbSource,opposite\)/);
 assert.match(a,/function base\(art,key,id,active,outfit,dual=false,attire=id\)/);
 assert.match(html,/wardrobeParts:wardrobeParts/);assert.match(html,/sanitize\(d\.wardrobeParts,ownedEquip,EQUIP\)/);assert.match(html,/data-wardrobe-part/);
 assert.match(html,/function totalDef\(\)\{\s*return Math\.round\(\(EQUIP\[equip\.armor\]/);
});
test('class-compatible visual weapon honors only owned skins; gameplay weapon remains separate',()=>{
 const owned={espadaCristal:{},adagaQuartzo:{},arcoFloresta:{},cajadoAurora:{},martelo:{}};
 for(const [id,base,variant] of [['guard','espada','espadaCristal'],['rogue','adaga','adagaQuartzo'],['ranger','arco','arcoFloresta'],['mage','cajado','cajadoAurora'],['weaver','cajado','cajadoAurora']]){
  assert.equal(P.chooseWeapon(id,variant,base,owned,catalog),variant);
  assert.equal(P.chooseWeapon(id,variant,base,{},catalog),base);
  assert.equal(P.chooseWeapon(id,'martelo',base,owned,catalog),base);
 }
 assert.equal(P.chooseWeapon('mage','__proto__','cajado',owned,catalog),'cajado');
 assert.match(html,/chooseWeapon\(window\.ValeClasses\.id,transmog\.weapon,window\.ValeClasses\.weapon\(\)/);
 assert.match(html,/function weaponDmgBonus\(\)\{const w=window\.ValeClasses\?\.weapon\(\)\|\|equip\.weapon/);
});

test('Patrulheiro uses distinct source arms and separate grip anchors in both profiles',()=>{
 const vm=require('node:vm'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
 const near={},far={},calls=[];
 const window={ValeOriginalLimbs:{draw:(_g,source,key,side,socket,_e,hand,part)=>{if(part==='hand')calls.push({source,key,side,hand});}}};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../class-art.js'),'utf8'),{window,ValeAction:{timing:{arrow:[.6,.3]}}});
 const g=new Proxy({},{get:()=>()=>{},set:()=>true});
 for(const key of ['hero','luna'])for(const dir of ['left','right'])for(const elapsed of [0,.12,.27,.31,.59]){
   calls.length=0;
   const o={dir,cast:{name:'arrow',duration:.6,release:.3,elapsed,visualKind:'arrow'}};
   window.ValeClassArt.paint(g,160,340,o,key+'-side','ranger','rear',near,far);
   window.ValeClassArt.paint(g,160,340,o,key+'-side','ranger','front',near,far);
   assert.equal(calls.length,2);
   const support=dir==='left'?near:far,draw=dir==='left'?far:near;
   assert.equal(calls[0].source,support);
   assert.equal(calls[1].source,draw);
   assert.equal(calls[0].side,dir==='left'?0:1);
   assert.equal(calls[1].side,dir==='left'?1:0);
   assert.ok(Math.hypot(calls[0].hand[0]-calls[1].hand[0],calls[0].hand[1]-calls[1].hand[1])>=15);
 }
});

test('dual classes never duplicate a profile hand, and shield stays on the same wrist',()=>{
 const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),calls=[];
 const window={ValeOriginalLimbs:{draw:(_g,source,key,side,_,_e,hand,part)=>{if(part==='hand')calls.push({source,key,side,hand});}}};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../class-art.js'),'utf8'),{window});
 const g=new Proxy({},{get:()=>()=>{},set:()=>true}),near={},far={};
 for(const who of ['hero','luna'])for(const dir of ['left','right'])for(const [id,visualKind] of [['guard','shield'],['rogue','blade'],['mage','magic'],['ranger','arrow'],['weaver','magic']]){
   const o={dir,cast:{visualKind,elapsed:.13,release:.14,duration:.4}};
   calls.length=0;
   for(const layer of ['rear','front'])window.ValeClassArt.paint(g,160,340,o,who+'-side',id,layer,near,far);
   assert.equal(calls.length,2);
   assert.equal(calls.filter(p=>p.source===near&&p.side===0).length,1);
   assert.equal(calls.filter(p=>p.source===far&&p.side===1).length,1);
 }
});

test('stable physical hands, resting sword, nock spacing and spell identity through complete timelines',()=>{
 const fs=require('node:fs'),vm=require('node:vm');
 const t={window:{}};vm.runInNewContext(fs.readFileSync('vale-preview/class-art.js','utf8'),t);const V=t.window.ValeClassArt;
 for(const who of ['hero','luna'])for(const [dir,pose] of [['right','side'],['left','side'],['down','front'],['up','back']]){
  const key=who+'-'+pose;
  const right=dir==='right'||dir==='up'?'near':'far',left=right==='near'?'far':'near';
  const initial=V.plan(key,'guard',null,dir);
  for(let i=0;i<=100;i++){
   const elapsed=i/100*.6,cast={duration:.6,release:.27,elapsed};
   const shield=V.plan(key,'guard',{...cast,visualKind:'shield'},dir);
   assert.equal(shield.hands[right].object,'sword');assert.equal(shield.hands[left].object,'shield');
   assert.deepEqual(shield.hands[right].p,initial.hands[right].p,'sword hand cannot join the shield strike');
   const sword=V.plan(key,'guard',{...cast,visualKind:'blade'},dir);
   assert.deepEqual(sword.hands[left].p,initial.hands[left].p,'shield hand remains at rest in sword attacks');
   const bow=V.plan(key,'ranger',{...cast,visualKind:'arrow'},dir);
   assert.equal(bow.hands[left].object,'bow');assert.equal(bow.hands[right].object,null);
   const a=bow.hands[left].p,b=bow.hands[right].p;
   assert(Math.hypot(a[0]-b[0],a[1]-b[1])>=14,'hands cannot collapse into one grip');
   assert.equal(V.plan(key,'ranger',null,dir).hands[left].object,'bow');
   const mage=V.plan(key,'mage',{...cast,visualKind:'magic'},dir),weaver=V.plan(key,'weaver',{...cast,visualKind:'magic'},dir);
   assert.equal(mage.hands[right].object,'magic');assert.equal(mage.hands[left].object,'book');
   assert.equal(weaver.hands[right].object,'lantern');assert.equal(weaver.hands[left].object,null);
   for(const P of [shield,sword,bow,mage,weaver])for(const H of Object.values(P.hands)){
    assert(H.p.every(Number.isFinite)&&H.socket.every(Number.isFinite));
    assert(Math.hypot(H.p[0]-H.socket[0],H.p[1]-H.socket[1])<=79.01);
   }
  }
 }
});

test('guard shield silhouette never covers the sword grip, including recovery; bow cord meets actual draw hand',()=>{
 const fs=require('node:fs'),vm=require('node:vm'),t={window:{}};
 vm.runInNewContext(fs.readFileSync('vale-preview/class-art.js','utf8'),t);
 const V=t.window.ValeClassArt;
 for(const who of ['hero','luna'])for(const [dir,pose] of [['right','side'],['left','side'],['down','front'],['up','back']]){
  for(const kind of ['blade','shield','guard-taunt','guard-ward'])for(let i=0;i<=100;i++){
   const cast={visualKind:kind,elapsed:i*.006,duration:.6,release:.3};
   const P=V.plan(who+'-'+pose,'guard',cast,dir);
   const dx=Math.abs(P.p[0]-P.q[0]),dy=Math.abs(P.p[1]-P.q[1]);
   assert(dx>=48||dy>=60,who+'/'+dir+'/'+kind+'/'+i+' sword grip must stay outside shield footprint');
  }
  for(let i=0;i<=100;i++){
   const P=V.plan(who+'-'+pose,'ranger',{visualKind:'arrow',elapsed:i*.006,duration:.6,release:.3},dir),b=P.bow;
   if(!b.gripNock)continue;
   const [x,y]=b.gripNock,co=Math.cos(b.angle),si=Math.sin(b.angle);
   const actual=[b.p[0]+x*b.squeeze*co-y*1.42*si,b.p[1]+x*b.squeeze*si+y*1.42*co];
   assert(Math.hypot(actual[0]-P.hands[P.right].p[0],actual[1]-P.hands[P.right].p[1])<1e-6);
  }
 }
});
