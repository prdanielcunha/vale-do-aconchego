const A=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const root="vale-do-aconchego";
const empty=()=>{},gradient=()=>({addColorStop:empty});
const canvasCtx=()=>new Proxy({measureText:()=>({width:60}),createRadialGradient:gradient,createLinearGradient:gradient,getImageData:()=>({data:new Uint8ClampedArray(4)})},{get:(x,k)=>x[k]??empty});
function el(tag='div'){
 const listeners={},children=[];
 return new Proxy({children,tagName:tag.toUpperCase(),style:{setProperty:empty,removeProperty:empty},dataset:{},width:440,height:740,clientWidth:440,clientHeight:740,open:false,attributes:{},firstChild:{},hidden:false,
  classList:{add:empty,remove:empty,toggle:empty,contains:()=>false},getContext:canvasCtx,getBoundingClientRect:()=>({x:0,y:0,left:0,top:0,width:440,height:740}),getAttribute:(k)=>null,
  querySelector:()=>null,querySelectorAll:()=>[],closest:()=>null,append:(...x)=>children.push(...x),appendChild:x=>children.push(x),setAttribute(k,v){this.attributes[k]=v;},removeAttribute:empty,addEventListener:(k,f)=>{(listeners[k]||=[]).push(f);},emit:(k,e)=>{for(const fn of listeners[k]||[])fn(e);},
  showModal(){this.open=true;},close(){this.open=false;}
 },{get:(x,k)=>x[k]??(k==='textContent'||k==='innerHTML'?'':empty)});
}
const nodes={}, data=new Map(),t={document:{hidden:false,documentElement:el(),body:el(),head:el(),activeElement:el(),getElementById:k=>nodes[k]??=el(),querySelector:()=>null,
 querySelectorAll:()=>[],createElement:el,addEventListener:empty},navigator:{userAgent:'Mobile Test',maxTouchPoints:2},location:{protocol:'https:',pathname:'/vale-do-aconchego/'},innerWidth:440,innerHeight:740,devicePixelRatio:2,matchMedia:()=>({matches:false,addEventListener:empty}),addEventListener:empty,requestAnimationFrame:empty,clearTimeout:empty,setTimeout:empty,setInterval:empty,clearInterval:empty,
 performance:{now:()=>100},Image:class{complete=false;},localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)},console,
 btoa:x=>Buffer.from(x,'latin1').toString('base64'),atob:x=>Buffer.from(x,'base64').toString('latin1')};
nodes.genderOpts=el();nodes.nameInput=el('input');nodes.nameInput.value='Kael';for(const v of ['menino','menina']){const b=el('button');b.dataset.v=v;nodes.genderOpts.append(b);}
t.window=t;t.self=t;t.globalThis=t;t.URLSearchParams=URLSearchParams;vm.createContext(t);
const html=fs.readFileSync(root+'/index.html','utf8');
for(const [text,attr,body] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)){
 const src=attr.match(/src="\.\/([^"?]+)/)?.[1];
 vm.runInContext(src?fs.readFileSync(root+'/'+src,'utf8'):body,t,{filename:src||'index.inline'});
}
const core=require('../../vale-do-aconchego/target-core'),u={x:0,y:0},right={x:1,y:0},left={x:-1,y:0};
const behind={x:-64,y:0,r:14,hp:10},front={x:69,y:0,r:15,hp:10},blocked={x:37,y:0,r:15,hp:10};
const solid=e=>e===blocked;
A.equal(core.resolve('blade',u,[blocked,front,behind],right,{blocked:solid}).target,front);
A.equal(core.resolve('blade',u,[front,behind],right,{locked:behind}).dir.x,-1);
A.equal(core.resolve('blade',u,[front,blocked],right,{locked:blocked,blocked:solid}).reason,'cover');
A.equal(core.resolve('blade',u,[front],right,{locked:{x:180,y:0,hp:10}}).reason,'range');
A.equal(core.resolve('arrow',u,[front],left,{locked:front,manual:left}).dir.x,-1);
A.deepEqual(core.resolve('heal',u,[blocked],right,{locked:blocked,blocked:solid}).dir,right);
A.equal(core.press(u,{x:3,y:3}).dir,null);A(core.press(u,{x:37,y:3}).dragged);A(core.press(u,{x:7,y:3},true).cancel);
const agg={dt:.02,mode:'idle',playerDistance:120,homeDistance:45,playerHomeDistance:50,sight:true,notice:.02,leash:180};
A.equal(core.aggro(agg).mode,'alert');A.equal(core.aggro({...agg,mode:'alert'}).mode,'chase');
A.equal(core.aggro({...agg,mode:'chase',homeDistance:190}).mode,'return');A.equal(core.aggro({...agg,mode:'chase',safe:true}).mode,'return');
A.equal(core.aggro({...agg,sight:false}).mode,'idle');

const mob=(x,y)=>({x,y,homeX:x,homeY:y,r:16,hp:30,maxHp:30,seed:1,hop:0,windup:0,hitCd:0,type:'musgo'});
t.state='play';Object.assign(t.player,{x:460,y:1115,heading:right});t.coverBetween=()=>null;
const a=mob(392,1115),b=mob(520,1115);t.slimes=[a,b];
t.ValeCombat.draw(t.ctx,240,745,440,740);t.ValeCombat.tick();
const event=(x,y)=>({clientX:x,clientY:y,button:0,pointerId:1,pointerType:'touch',isPrimary:true,preventDefault:empty});
t.cv.emit('pointerdown',event(152,350));t.cv.emit('pointerup',event(152,350));
const atk=t.$('btnAtk');
atk.emit('pointerdown',event(385,660));A(!t.player.cast);atk.emit('pointerup',event(385,660));A(t.player.cast.dir.x<-.99);
t.player.cast=null;t.player.atkCd=0;t.coverBetween=(...p)=>p[2]===a.x?{x:420,y:1115,t:.5}:null;
atk.emit('pointerdown',event(385,660));atk.emit('pointerup',event(385,660));A(!t.player.cast,'blocked locked target must not be swapped');
const bubble=t.$('skillBubble');t.mana=90;
bubble.emit('pointerdown',event(338,545));bubble.emit('pointermove',event(405,545));bubble.emit('pointermove',event(339,545));bubble.emit('pointerup',event(339,545));
A(!t.player.cast);A.equal(t.mana,90);
bubble.emit('pointerdown',event(338,545));bubble.emit('pointermove',event(412,545));bubble.emit('pointerup',event(412,545));
A(t.player.cast.dir.x>.99);A.equal(t.mana,75);
t.advanceAction(.15);A.equal(t.projectiles.length,1);A(t.projectiles[0].vx>0);A(t.player.cast.fired);
t.joyVec.x=-1;t.dash();A(t.player.dashVector.x<0);A(!t.player.cast);
console.log('Target tap, side independence, blockers, cancel, mana, projectile and dash recovery passed through actual input handlers.');
const threatBehind={x:-79,y:0,r:14,hp:10,behavior:'chase'};
A.equal(core.smart('blade',u,[front,threatBehind],right,solid),threatBehind);
A.equal(core.smart('blade',u,[behind],right,solid),behind,'nearby enemy can be behind you without a manual lock');
A.equal(core.smart('arrow',u,[{x:-420,y:0,r:15,hp:20}],right,solid),null,'no spinning to a far passive enemy');
t.player.dashT=0;t.player.atkCd=0;t.player.cast=null;t.coverBetween=()=>null;
t.state='create';t.frame(180);A(t.$('continueBox').hidden);
const style=fs.readFileSync(root+'/entry.css','utf8');
A.match(html,/<canvas id="preview"/);A(!html.includes('id="newJourney"'));A(!style.includes('data-entry'));
const drawn=[],original=t.drawHero;t.drawHero=(g,x,y,scale,opts)=>{if(opts.avatarPreview)drawn.push(opts);};
t.drawPreview();A.equal(drawn.at(-1).gender,'menino');
t.$('genderOpts').children[1].onclick();A.equal(t.$('nameInput').value,'Luna');
const palette=t.$('outfitColors');A.equal(palette.children.length,5);palette.children[2].onclick();
t.$('turnRight').onclick();t.drawPreview();
A.equal(drawn.at(-1).gender,'menina');A.equal(drawn.at(-1).outfit,'#874d91');A.equal(drawn.at(-1).dir,'right');
A.equal(palette.children[2].attributes['aria-pressed'],'true');t.drawHero=original;
t.$('saveSlotsTitle').onclick();A(t.ValeDesk.isOpen());t.$('startBtn').onclick();
A.equal(t.state,'play');A.equal(t.ValeDesk.recent().name,'Luna');A(!t.ValeDesk.isOpen());
t.state='create';t.ValeDesk.title();A(!t.$('continueBox').hidden);
t.$('continueBtn').onclick();A.equal(t.state,'play');A.equal(t.player.name,'Luna');A.equal(t.look.outfit,'#874d91');
t.player.x=390;t.player.y=1111;t.player.heading=right;t.player.cast=null;t.player.atkCd=0;
a.x=337;a.y=1111;a.hp=100;a.maxHp=100;a.behavior='idle';t.slimes=[a];t.boss.awake=false;
t.ValeCombat.draw(t.ctx,215,730,440,740);t.attack();A(!t.player.cast);A.equal(a.behavior,'idle');t.attack();A(t.player.cast.dir.x<-.99,'second tap turns toward selected enemy');
t.advanceAction(.16);A(a.hp<100);A.equal(a.behavior,'chase');
const badges=[];t.ctx.fillText=(v)=>{if(v==='!'||v==='?')badges.push(v);};
t.cam.x=390;t.cam.y=1111;t.drawWorld();A(badges.includes('!'));
a.behavior='alert';t.drawWorld();A(badges.includes('?'));
console.log('Close semilock without selection, aggro on hit and visible markers, new/returning home and save routing passed.');
const clearLock=()=>{t.state='create';t.ValeCombat.tick();t.state='play';t.player.cast=null;t.player.atkCd=0;t.player.dashT=0;t.joyVec={x:0,y:0};};
clearLock();Object.assign(t.player,{x:380,y:1100,heading:{x:-1,y:0}});const far=mob(574,1100);far.behavior='idle';t.slimes=[far];
t.ValeCombat.draw(t.ctx,215,730,440,740);
t.attack();A(!t.player.cast);A(!t.ValeCombat.drive({n:0},.016)); // selection only
t.attack();A(!t.player.cast);A(t.ValeCombat.drive({n:0},.016)?.x>.8); // approach
t.player.x=481;t.ValeCombat.drive({n:0},.016);A(t.player.cast?.dir.x>.9); // one attack on arrival
t.player.cast=null;t.player.atkCd=0;t.player.x=380;t.attack();
A(!t.ValeCombat.drive({n:.5},.016),'steering cancels approach');A(!t.ValeCombat.drive({n:0},.016));
clearLock();t.equip.weapon='arco';t.attack();A(!t.player.cast);t.attack();
A.equal(t.player.cast.name,'arrow');A(t.player.cast.dir.x>.9);A.equal(t.player.x,380);
clearLock();t.mana=100;t.skillCd.bubble=0;t.player.heading={x:-1,y:0};
t.useSkill('bubble');A(t.player.cast?.dir.x<-.9,'no target: projectile follows facing without selecting');
clearLock();t.mana=100;t.skillCd.bubble=0;t.attack();t.player.heading={x:-1,y:0};t.useSkill('bubble');
A(t.player.cast?.dir.x>.9,'selected: ability aims at enemy, not facing');
clearLock();far.behavior='chase';t.attack();A(t.player.cast&&t.player.cast.dir.x>.9,'an active threat can be attacked on first tap');
console.log('First tap selects only; melee approaches and stops; ranged fires from place; active aggro and skill targeting use their own rules.');

