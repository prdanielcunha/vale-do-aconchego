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

const C=t.ValeClasses,T=t.ValeTalents,v=t.ValeQuarry.foundry,dir={x:1,y:0};
t.state='play';t.scene='world';t.player.x=0;t.player.y=0;
let safe=true,aggro=false,wall=false;
t.inSafeZone=()=>safe;t.engagedNearby=()=>aggro;t.coverBetween=()=>wall?{x:30,y:0,t:.5}:null;
t.collide=()=>{};t.boss.awake=false;t.slimes=[];t.projectiles=[];
const pick=id=>{safe=true;t.player.cast=null;A(C.pick(id));T.load(null);safe=false;};
const enemy=(x=55,y=0)=>({x,y,r:20,maxHp:999,hp:999,windup:.2,hitCd:0,behavior:'idle',dead:false});
function lane(k){
 safe=true;A(T.select(k,1));A(T.select(k,2));A(T.select(k,3));safe=false;
}
function pct(w,n){return Math.ceil(w*n);}
t.player.level=1;pick('rogue');safe=true;
A.equal(T.select(0,1),false);t.player.level=2;A(T.select(0,1));A.equal(T.select(1,2),false);
A.equal(T.select(0,3),false);t.player.level=7;A(T.select(0,2));A(T.select(0,3));
aggro=true;A.equal(T.resetPath(),false);aggro=false;
t.$('talentMenu').onclick();A(t.$('talentDialog').open);t.$('talentClose').onclick();A(!t.$('talentDialog').open);
t.player.x=v.x;t.player.y=v.y;t.essence=5;t.mats.tecido=6;
A(T.engrave('night'));A.equal(T.rune(),'night');A.equal(t.essence,3);
A(T.engrave('night'));A.equal(t.essence,3,'same rune does not charge twice');
t.ownedEquip.adagaQuartzo={rarity:0};t.equip.weapon='adagaQuartzo';A.equal(T.rune(),null,'rune is bound to that weapon');
t.equip.weapon='espada';A.equal(T.rune(),'night');
t.player.x=0;t.player.y=0;A.equal(T.engrave('night'),false,'engraving is limited to the forge');
safe=false;
const e=enemy(135),unmarked=enemy(410);t.slimes=[e,unmarked];t.mana=30;
C.release('heal',dir);A(T.hidden);A(T.ambush);
C.release('bubble',dir);A.equal(T.marks(e),3);A.equal(T.marks(unmarked),0);A.equal(t.mana,35);A(!T.hidden);A(!T.ambush);A(!C.dodging);
t.skillCd.heal=10;const now=e.hp;C.release('petals',dir);A(now-e.hp>40);A.equal(T.marks(e),0);A.equal(t.skillCd.heal,6);
const old=t.makeSaveCode();T.load(null);A(t.loadSaveCode(old));A.equal(T.rune(),'night');A.equal(T.getPath().rank,3);
A.equal(T.marks(e),0,'transient marks are not saved');
t.equip.weapon='espada';t.player.x=0;t.player.y=0;
pick('rogue');lane(1);
const venom=enemy(121);t.slimes=[venom];C.release('bubble',dir);A.equal(T.marks(venom),2);A.equal(T.slow(venom),.82);
const vhp=venom.hp;C.update(1.1);A(venom.hp<vhp,'poison changes real HP over time');t.releaseAttack('blade',dir);A.equal(T.marks(venom),3);
const vb=venom.hp;C.release('petals',dir);A(venom.hp<vb);A.equal(T.slow(venom),1,'capstone consumes remaining poison');
pick('guard');lane(0);t.player.x=0;t.player.y=0;t.slimes=[enemy()];
t.player.iframe=0;t.player.dashT=0;t.hurtPlayer(17,-20,0);
A.equal(T.sc('guard','guard'),1,'actual incoming damage creates Guard');
C.release('petals',dir);A.equal(T.sc('guard','guard'),2);
t.player.x=0;t.slimes[0].windup=.4;C.release('bubble',dir);
A.equal(t.slimes[0].windup,0,'shield interrupts real preparation');A.equal(T.sc('guard','guard'),0);
pick('ranger');lane(0);t.player.x=0;t.player.y=0;t.slimes=[enemy(150)];t.projectiles=[];
t.releaseAttack('arrow',dir);wall=true;t.updateProjectiles(.27);wall=false;
A.equal(T.marks(t.slimes[0]),0,'projectiles blocked by terrain do not mark');
t.releaseAttack('arrow',dir);t.updateProjectiles(.27);A.equal(T.marks(t.slimes[0]),1);
t.mana=30;t.skillCd.petals=7;
C.release('petals',dir);t.updateProjectiles(.45);A.equal(T.marks(t.slimes[0]),0);A.equal(t.mana,36);A.equal(t.skillCd.petals,5);
pick('mage');lane(0);t.player.x=0;t.player.y=0;t.slimes=[enemy(51)];t.projectiles=[];t.mana=40;
C.release('bubble',dir);t.updateProjectiles(.15);A.equal(T.marks(t.slimes[0]),2);
const mageHp=t.slimes[0].hp;C.release('petals',dir);A(t.slimes[0].hp<mageHp);A.equal(T.marks(t.slimes[0]),0);A.equal(t.mana,43);
pick('weaver');lane(0);t.player.x=0;t.player.y=0;t.slimes=[enemy(54)];t.projectiles=[];
C.release('bubble',dir);t.updateProjectiles(.17);A.equal(T.sc('weaver','trama'),1);
const pet=t.makeFriend({type:'agua',level:2},'comigo');pet.x=25;pet.y=0;pet.battleHp=15;
A(C.lock(pet));C.release('heal',dir);A(pet.battleHp-15>=pct(84,.57));A.equal(T.sc('weaver','trama'),0);
T.load({paths:{rogue:{lane:8,rank:3},guard:{lane:1,rank:99}},forged:{rogue:['fake']},slots:{rogue:{espada:'fake'}}});
A.equal(T.getPath('rogue'),null);A.equal(T.getPath('guard').rank,3);A.equal(T.rune('rogue','espada'),null);
console.log('Talentos: árvore escalonada, runa por arma, save, bloqueios reais, cinco classes, veneno e quatro cadeias de ações passaram.');
function forge(r,material){
 const x=t.player.x,y=t.player.y;t.player.x=v.x;t.player.y=v.y;
 t.essence=5;t.mats[material]=5;A(T.engrave(r));A.equal(t.essence,3);A.equal(t.mats[material],3);
 t.player.x=x;t.player.y=y;
}
pick('guard');forge('sun','pedra');T.incoming(3);T.incoming(3);A.equal(T.guardSpend('impact'),2);A.equal(T.sc('guard','guard'),1);
pick('ranger');forge('leaf','madeira');const leaf=enemy();
T.hit(leaf,20,T.beforeAction('bubble'));A.equal(T.marks(leaf),1);
A(T.hit(leaf,20,T.beforeAction('petals')).dmg>20);A.equal(T.marks(leaf),0);
pick('mage');forge('prism','cristal');const prism=enemy();
T.hit(prism,18,T.beforeAction('basic'));T.hit(prism,18,T.beforeAction('basic'));
T.hit(prism,22,T.beforeAction('petals'));A.equal(T.marks(prism),1);
pick('weaver');forge('jade','tecido');const jade=enemy();
T.hit(jade,12,T.beforeAction('bubble'));T.weave('heal',1,true);A.equal(T.sc('weaver','trama'),1);
pick('rogue');lane(1);forge('thorn','cristal');const thorn=enemy();
T.hit(thorn,15,T.beforeAction('bubble'));T.hit(thorn,12,T.beforeAction('basic'));
A.equal(T.marks(thorn),3);T.hit(thorn,20,T.beforeAction('petals'));A.equal(T.marks(thorn),1);
console.log('Seis runas verificadas: todas alteram combate ou cura com seus gatilhos, só na arma vinculada.');

