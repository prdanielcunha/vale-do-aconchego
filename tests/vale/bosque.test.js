const A=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const root="vale-do-aconchego";
const empty=()=>{},gradient=()=>({addColorStop:empty});
const canvasCtx=()=>new Proxy({measureText:()=>({width:60}),createRadialGradient:gradient,createLinearGradient:gradient,getImageData:()=>({data:new Uint8ClampedArray(4)})},{get:(x,k)=>x[k]??empty});
function el(tag='div'){
 return new Proxy({tagName:tag.toUpperCase(),style:{setProperty:empty,removeProperty:empty},dataset:{},width:440,height:740,clientWidth:440,clientHeight:740,open:false,attributes:{},firstChild:{},hidden:false,
  classList:{add:empty,remove:empty,toggle:empty,contains:()=>false},getContext:canvasCtx,getBoundingClientRect:()=>({x:0,y:0,left:0,top:0,width:440,height:740}),getAttribute:(k)=>null,
  querySelector:()=>null,querySelectorAll:()=>[],closest:()=>null,append:empty,appendChild:empty,setAttribute:empty,removeAttribute:empty,addEventListener:empty,
  showModal(){this.open=true;},close(){this.open=false;}
 },{get:(x,k)=>x[k]??(k==='textContent'||k==='innerHTML'?'':empty)});
}
const nodes={}, data=new Map(),t={document:{hidden:false,documentElement:el(),body:el(),head:el(),activeElement:el(),getElementById:k=>nodes[k]??=el(),querySelector:()=>null,
 querySelectorAll:()=>[],createElement:el,addEventListener:empty},navigator:{userAgent:'Mobile Test',maxTouchPoints:2},location:{protocol:'https:',pathname:'/vale-do-aconchego/'},innerWidth:440,innerHeight:740,devicePixelRatio:2,matchMedia:()=>({matches:false,addEventListener:empty}),addEventListener:empty,requestAnimationFrame:empty,clearTimeout:empty,setTimeout:empty,setInterval:empty,clearInterval:empty,
 performance:{now:()=>100},Image:class{complete=false;},localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)},console,
 btoa:x=>Buffer.from(x,'latin1').toString('base64'),atob:x=>Buffer.from(x,'base64').toString('latin1')};
t.window=t;t.self=t;t.globalThis=t;t.URLSearchParams=URLSearchParams;vm.createContext(t);
const html=fs.readFileSync(root+'/index.html','utf8');
for(const [text,attr,body] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)){
 const src=attr.match(/src="\.\/([^"?]+)/)?.[1];
 vm.runInContext(src?fs.readFileSync(root+'/'+src,'utf8'):body,t,{filename:src||'index.inline'});
}
A(t.ValeDesk&&t.ValeWaters&&t.ValeAudio&&t.ValeLife);
const hash=html.match(/function saveChecksum\(\w+\)\{[\s\S]*?\n\}/)[0];
const c=vm.runInContext('('+hash+')',t);
const publicOld={v:4,name:'Kael',day:4,level:3,xp:71,maxHp:122,hp:118,coins:213,energy:83,energyMax:110,mana:75,px:474,py:1280,loc:'world',friends:[],
 seeds:{morango:3},mats:{madeira:7},harvest:{morango:2},plots:[{crop:'morango',stage:2,watered:true,timer:3}],
 placed:[{type:'cama',cx:2,cy:1}]};
const payload=Buffer.from(JSON.stringify(publicOld),'utf8').toString('base64');
const code='VALE4.'+payload+'.'+c(payload);
data.set('vale-do-aconchego-slots-v1',JSON.stringify({v:1,active:2,slots:[null,null,{title:'Fazenda',name:'Kael',code,day:4,level:3,savedAt:900},null,null,null]}));
A.equal(t.ValeDesk.recent().title,'Fazenda');
A(t.loadSaveCode(code));
A.equal(t.player.level,3);A.equal(t.coins,213);A.equal(t.day,4);A.equal(t.seeds.morango,3);A.equal(t.harvest.morango,2);A.equal(t.mats.madeira,7);
A(t.plots.some(p=>p.crop==='morango'&&p.stage===2&&p.watered));A(t.placed.some(p=>p.type==='cama'));
t.state='play';t.frame(116);A.equal(t.player.name,'Kael');
console.log('All production scripts start; full 2D frame passes; six-slot public v4 save preserves name, day, levels, gold, seeds, materials, crops, and furniture.');
const M=t.ValeMap,F=t.ValeFieldModel,B=t.ValeBosque,W=t.ValeWaters;
const endpoints=[[841,1580],[554,1326]];
for(const xy of endpoints)A(M.sweeps.filter(p=>p.samples.some(k=>Math.hypot(k[0]-xy[0],k[1]-xy[1])<.1)).length>=2);
for(const [x,y,type] of B.creatures){
 A(!B.glade(x,y)&&!t.inSafeZone(x,y)&&!W.impassable(x,y));
 A(!M.onRoad(x,y,8)&&M.accepts(x,y,16));A(t.slimes.some(s=>s.type===type&&s.homeX===x&&s.homeY===y));
}
for(const c of B.glades)A(t.inSafeZone(c.x,c.y));
t.player.x=250;t.player.y=1277;t.mats.madeira=18;t.mats.pedra=7;
t.ValeField.tick();A(t.ValeField.choose('shelter'));
A(t.ValeField.act(3,23));A.equal(t.mats.madeira,6);A.equal(t.mats.pedra,3);
A(!t.ValeField.act(3,23)); // no stacking, no resource deduction
A.equal(t.mats.madeira,6);A(t.ValeField.choose('hoe'));A(!t.ValeField.act(2,23)); // footprint extends beyond center
const p=t.ValeField.pack();A.equal(p.objects['3,23'].t,'shelter');t.ValeField.load(p,[],0);A.equal(t.ValeField.pack().objects['3,23'].t,'shelter');
t.frame(132);A(t.ValeField.choose('erase'));A(t.ValeField.act(3,23));A.equal(t.mats.madeira,18);A.equal(t.mats.pedra,7);
A(t.ValeField.choose('hoe'));A(t.ValeField.act(3,23));A(t.ValeField.choose('shelter'));A(!t.ValeField.act(3,23));A.equal(t.mats.madeira,18);
t.player.x=570;t.player.y=1115;A(t.ValeField.choose('shelter'));A(t.ValeField.act(8,20));t.frame(148);
A.equal(t.ValeField.pack().objects['8,20'].t,'shelter');
console.log('Connected forest, six spawns, safe clearings, both construction sites, full footprint, costs, persistence, removal and rendering passed.');

