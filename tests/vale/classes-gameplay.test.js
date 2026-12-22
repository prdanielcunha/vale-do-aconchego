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
t.window=t;t.self=t;t.globalThis=t;t.URLSearchParams=URLSearchParams; t.location??={search:""};vm.createContext(t);
const html=fs.readFileSync(root+'/index.html','utf8');
for(const [text,attr,body] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)){
 const src=attr.match(/src="\.\/([^"?]+)/)?.[1];
 vm.runInContext(src?fs.readFileSync(root+'/'+src,'utf8'):body,t,{filename:src||'index.inline'});
}

const C=t.ValeClasses, dir={x:1,y:0};
t.state='play';t.scene='world';t.player.x=475;t.player.y=2000;t.equip.weapon='espada';
t.inSafeZone=()=>true;t.coverBetween=()=>null;
A.equal(Object.keys(C.definitions).length,5);
for(const [id,kind] of Object.entries({guard:'blade',rogue:'blade',ranger:'arrow',mage:'magic',weaver:'magic'})){
 A(C.pick(id));A.equal(t.weaponAction(),kind);
 A.equal(t.visualEquip().weapon,C.definitions[id].weapon);
 for(const n of ['petals','bubble','heal']) A(C.ready(n)[0]);
}
C.pick('guard');C.release('heal',dir);A(C.guard);
const fx=[];const begin=t.ValeFX.begin;t.ValeFX.begin=(kind,...args)=>{fx.push(kind);return begin(kind,...args)};
C.release('bubble',dir);A(fx.includes('shield'));A(!fx.includes('blade'),'shield impact cannot emit a sword slash');
t.ValeFX.begin=begin;
A.equal(C.visual('guard','bubble'),'shield');A.equal(C.visual('guard','petals'),'guard-taunt');A.equal(C.visual('guard','heal'),'guard-ward');
A.equal(C.visual('mage','petals'),'arcane-pulse');A.equal(C.visual('weaver','heal'),'weave-bond');
C.pick('rogue');C.release('heal',dir);A(C.dodging);A(C.speed>1.28);
C.pick('ranger');t.projectiles=[];C.release('petals',dir);A.equal(t.projectiles[0].kind,'arrow');
C.pick('mage');t.projectiles=[];C.release('bubble',dir);const high=t.projectiles[0].dmg;A.equal(t.projectiles[0].theme,'arcane');A.equal(t.projectiles[0].kind,'magic');
C.pick('weaver');t.projectiles=[];C.release('bubble',dir);A(t.projectiles[0].dmg<high);A.equal(t.projectiles[0].theme,'nature');A.equal(t.projectiles[0].kind,'magic');
const pet=t.makeFriend({type:'agua',level:2},'comigo'),other=t.makeFriend({type:'folha',level:2},'comigo');
for(const f of [pet,other])Object.assign(f,{x:490,y:2000,battleHp:30});
A(C.lock(pet));C.release('heal',dir);const single=pet.battleHp-30;A(single>=40);A.equal(other.battleHp,30);
pet.battleHp=30;C.release('petals',dir);A(pet.battleHp-30>=18&&pet.battleHp-30<single);A(other.battleHp>30);
pet.x=1300;t.mana=100;t.useSkill('heal');A.equal(t.mana,100);A(!t.player.cast);
t.player.hp=t.player.maxHp-4;const hi=t.player.hp;C.update(1.27);const small=t.player.hp-hi;
t.player.hp=10;C.update(1.27);A(t.player.hp-10>small);
const saved=t.makeSaveCode();C.pick('ranger',true);A(t.loadSaveCode(saved));A.equal(C.id,'weaver');
t.inSafeZone=()=>false;A.equal(C.pick('mage'),false);
console.log('Cinco classes; aliados/cura em área/individual/passiva, dano, bloqueio de troca e classe no save passaram.');
const Q=t.ValeQuarry, v=Q.veins[0];t.state='play';t.energy=100;t.day=5;t.scene='world';t.player.x=v.x;t.player.y=v.y;
const stones=t.mats.pedra;
for(let i=0;i<4;i++)A(Q.use());
A.equal(t.energy,91);A.equal(t.mats.pedra-stones,6);
A.equal(Q.pack().leste.day,5);A.equal(Q.pack().leste.hits,3);
const qs=t.makeSaveCode();Q.load({});A(!Q.pack().leste);A(t.loadSaveCode(qs));A.equal(Q.pack().leste.hits,3);
t.day++;t.player.x=v.x;t.player.y=v.y;A(Q.use());A.equal(Q.pack().leste.hits,1);
t.player.x=Q.foundry.x;t.player.y=Q.foundry.y;t.mats.cristal=3;t.mats.pedra=2;
const e=t.essence;A(Q.use());A.equal(t.essence,e+2);A.equal(t.mats.pedra,0);A.equal(t.mats.cristal,0);
console.log('Mineração sem combate, esgotamento/renovação, persistência e bancada passaram.');
t.scene='world';t.inSafeZone=()=>true;t.player.x=1237;t.player.y=1309;t.player.moving=true;
let lines=0;const before=t.ValeGroundLight.corners;t.ValeGroundLight.corners=(...args)=>{lines++;return before(...args);};
A(t.ValeMap.onRoad(t.player.x,t.player.y,24),'posição de teste está no calçamento');
t.ValeField.stepLight();t.ValeField.drawGroundLight(0,0);A(lines>=2,'brilho de verdade no calçamento do moinho');
console.log('O render real aplica a marca do passo no piso da vila.');
t.state='create';t.ValeClasses.pick('rogue',true);
t.$('classEntry').onclick();
A(t.$('classGallery').open);
const card=[...t.$('classCards').children].find(b=>b.dataset.class==='ranger');A(card);
card.onclick();A.equal(t.ValeClasses.id,'rogue','browsing does not silently equip');
A.equal(t.$('className').textContent,'Patrulheiro');
A.equal(card.attributes['aria-pressed'],'true');
t.$('classGalleryApply').onclick();A.equal(t.ValeClasses.id,'ranger');A(!t.$('classGallery').open);
A(t.ValeClassArt.phase({elapsed:.12,release:.14,duration:.39}).draw>.8);
A(t.ValeClassArt.phase({elapsed:.16,release:.14,duration:.39}).shot);
A(!t.ValeClassArt.phase(null).active);
console.log('Galeria: olhar sem equipar, escolher de fato, e animação sincronizada com a soltura.');

