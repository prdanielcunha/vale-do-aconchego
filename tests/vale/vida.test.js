const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const aud=require('../../vale-do-aconchego/vale-audio'), life=require('../../vale-do-aconchego/vale-life');
const baseline={playing:true,world:true,nearWater:.52,hold:0};
A.deepEqual(aud.layers(baseline),{master:.48,air:.22,stream:.52,music:.78,battle:0});
A.equal(aud.layers({...baseline,hold:2}).battle,1);
A.equal(aud.layers({...baseline,hold:2}).music,.45);
for(const cut of [{hidden:true},{muted:true},{quiet:true},{playing:false},{world:false}]){
 const l=aud.layers({...baseline,...cut,engaged:true});A.equal(l.battle,0);A.equal(l.stream,0);
}
const starts=[],mixes=[];
class Node {
 constructor(){
  for(const k of ['gain','frequency','Q','threshold','knee','ratio','attack','release'])this[k]={value:0,
   cancelScheduledValues(){},cancelAndHoldAtTime(){},setTargetAtTime(...p){mixes.push(p);},setValueAtTime(){},exponentialRampToValueAtTime(value){A(value>0);}};
 }
 connect(){} disconnect(){} start(...p){starts.push(p);} stop(){}
}
const ac={destination:new Node(),sampleRate:24000,createBuffer:(_,n)=>({getChannelData:()=>new Float32Array(n)}),state:'running',currentTime:0};
for(const k of ['Gain','DynamicsCompressor','BufferSource','BiquadFilter','Oscillator'])ac['create'+k]=()=>new Node();
const a=aud.create(ac);A.equal(starts.length,2);a.update(baseline);A(starts.length>2);
a.update({...baseline,hold:3});A(mixes.some(p=>p[0]===1&&p[2]===.22));
a.update({...baseline,hold:-.5});A(mixes.some(p=>p[0]===0&&p[2]===.75));
for(const k of ['blade','heavy','arrow','magic','dash','petals','bubble','splash','heal','impact','stone','hurt','sky','enemy']){
 const n=starts.length;a.play(k);A(starts.length>n,k);
}
a.update({...baseline,muted:true});A(mixes.some(p=>p[0]===0&&p[2]===.025));
let drawn=0;const g=new Proxy({fill(){drawn++;},stroke(){drawn++;}},{get:(o,k)=>o[k]??(()=>{})});
life.draw(g,300,1400,440,740,1,false,true);A.equal(drawn,0);
life.draw(g,300,1400,440,740,1,false,false);A(drawn>0);
drawn=0;life.draw(g,2800,3300,430,740,0,false,false);A.equal(drawn,0);
global.matchMedia=()=>({matches:true});life.draw(g,300,1400,440,740,1,false,false);A.equal(drawn,0);delete global.matchMedia;
const page=fs.readFileSync('./vale-do-aconchego/index.html','utf8');
for(const [k,call] of [['Petals',"'petals'"],['Bubble',"'bubble'"],['Heal',"'heal'"]]) A(page.includes('gameSound('+call+')'),k);
for(const match of page.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)) new vm.Script(match[1]);
for(const match of page.matchAll(/(?:src|href)="\.\/([^"?#]+)(?:\?[^"]*)?"/g)) A(fs.existsSync('./vale-do-aconchego/'+match[1]),match[1]);
console.log('Audio layers, fading, 14 effects, wildlife, script parsing and local entry assets passed.');
