// Original procedural score and effects. No downloads, microphones or third-party audio.
(() => {
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const layers=({playing,world,quiet,hidden,muted,nearWater,engaged,hold})=>{
   const live=!hidden&&!muted&&playing&&!quiet;
   const fight=live&&world&&(engaged||hold>0);
   return {master:muted||hidden?0:.48, air:live?(world?.22:.09):0,
     stream:live&&world?clamp(nearWater||0,0,1):0,
     music:live?(fight?.45:.78):0, battle:fight?1:0};
 };
 function create(ctx){
   const gain=(dest,v=0)=>{const g=ctx.createGain();g.gain.value=v;g.connect(dest);return g;};
   const limiter=ctx.createDynamicsCompressor();
   limiter.threshold.value=-22;limiter.knee.value=16;limiter.ratio.value=3;
   limiter.attack.value=.015;limiter.release.value=.28;limiter.connect(ctx.destination);
   const master=gain(limiter),fx=gain(master,.9),air=gain(master),stream=gain(master),music=gain(master),battle=gain(master);
   const buffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*2.6),ctx.sampleRate);
   const data=buffer.getChannelData(0);
   let last=0,seed=1834;
   for(let i=0;i<data.length;i++){
     seed=(1664525*seed+1013904223)>>>0;last=.54*last+.46*(seed/4294967296*2-1);
     data[i]=last*Math.min(1,i/520,(data.length-i-1)/520);
   }
   function wash(bus,fr,q,level){
     const o=ctx.createBufferSource(),f=ctx.createBiquadFilter();
     f.type='bandpass';f.frequency.value=fr;f.Q.value=q;o.buffer=buffer;o.loop=true;
     o.connect(f);f.connect(gain(bus,level));o.start();
   }
   wash(air,465,.42,.095);wash(stream,920,.59,.027);
   let next=0,step=0,perch=0;
   function tone(f,d,type,vol,slide=0,delay=0,bus=fx){
     if(ctx.state!=='running')return;
     const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=gain(bus);
     o.type=type||'sine';o.frequency.setValueAtTime(f,t);
     if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+d);
     g.gain.setValueAtTime(.00001,t);
     g.gain.exponentialRampToValueAtTime(Math.max(.00002,vol),t+Math.min(.024,d*.25));
     g.gain.exponentialRampToValueAtTime(.00001,t+d);
     o.connect(g);o.onended=()=>{o.disconnect();g.disconnect();};o.start(t);o.stop(t+d+.004);
   }
   function sweep(f,end,d,amp,bus=fx,delay=0){
     if(ctx.state!=='running')return;
     const t=ctx.currentTime+delay,o=ctx.createBufferSource(),b=ctx.createBiquadFilter(),g=gain(bus);
     o.buffer=buffer;b.type='bandpass';b.Q.value=.76;
     b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(end,t+d);
     g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(amp,t+d*.22);g.gain.exponentialRampToValueAtTime(.00001,t+d);
     o.connect(b);b.connect(g);o.onended=()=>{o.disconnect();b.disconnect();g.disconnect();};o.start(t,.05,d+.004);
   }
   const grains={
     blade:()=>{sweep(2520,520,.15,.15);tone(470,.16,'triangle',.028,-302);},
     heavy:()=>{sweep(990,210,.22,.21);tone(112,.2,'sine',.13,-62);},
     arrow:()=>{sweep(3000,840,.12,.105);tone(650,.1,'triangle',.05,-350);},
     magic:()=>{tone(370,.29,'sine',.068,344);tone(740,.32,'triangle',.027,610,.025);},
     dash:()=>{sweep(490,1540,.18,.10);tone(168,.18,'sine',.045,175);},
     petals:()=>{sweep(840,2350,.31,.095);[659,784,988,1318].forEach((f,i)=>tone(f,.25,'sine',.051,-f*.07,i*.038));},
     bubble:()=>{tone(490,.25,'sine',.084,410);tone(730,.16,'sine',.028,-270,.075);},
     splash:()=>{sweep(2900,525,.25,.16);tone(370,.18,'sine',.05,-224);},
     heal:()=>[440,554,659,880].forEach((f,i)=>{tone(f,.72,'sine',.05,0,i*.105);tone(f*2,.28,'sine',.013,0,i*.105);}),
     impact:()=>{sweep(920,240,.12,.18);tone(188,.12,'sine',.10,-110);},
     stone:()=>{sweep(2500,590,.12,.12);tone(1110,.12,'sine',.028,-450);},
     hurt:()=>{sweep(440,180,.17,.10);tone(143,.21,'triangle',.052,-66);},
     sky:()=>{sweep(1970,240,.44,.22);tone(83,.45,'sine',.155,-47);},
     enemy:()=>{tone(214,.21,'triangle',.055,260);sweep(630,1130,.16,.10);}
   };
   const harmony=[[146.83,220,293.66,369.99],[123.47,185,246.94,293.66],
     [130.81,196,261.63,329.63],[110,164.81,220,277.18]];
   let prev={};
   function update(state){
     if(ctx.state!=='running')return;
     const t=ctx.currentTime,z=layers(state);
     for(const [k,b] of Object.entries({master,air,stream,music,battle})){
       if(Math.abs(z[k]-(prev[k]??-1))<(k==='stream'?.018:.001))continue;
       if(b.gain.cancelAndHoldAtTime)b.gain.cancelAndHoldAtTime(t);
       else b.gain.cancelScheduledValues(t);
       b.gain.setTargetAtTime(z[k],t,k==='master'?.025:k==='battle'?(z[k]>.5?.22:.75):.34);
       prev[k]=z[k];
     }
     if(!z.music){next=0;perch=0;return;}
     if(!next||next<t-.25)next=t+.045;
     if(next<t+.1){
       const d=Math.max(0,next-t),bar=harmony[Math.floor(step/12)%harmony.length],phase=step%12;
       if(phase===0)bar.slice(0,3).forEach((f,i)=>tone(f,4.1,'sine',.018+i*.002,0,d+i*.055,music));
       if([0,3,7,10].includes(phase))tone(bar[[0,3,1,2][[0,3,7,10].indexOf(phase)]]*2,.92,'sine',.024,0,d,music);
       if([0,2,4,6,7,9,10].includes(phase)&&z.battle){
         tone(phase%6===0?76:bar[0]/2,.28,'sine',phase%6===0?.135:.067,-24,d,battle);
         if(phase===4||phase===10)sweep(625,280,.18,.075,battle,d);
       }
       step++;next+=.34;
     }
     if(!perch)perch=t+5;
     if(t>=perch){
       if(state.world&&!z.battle){tone(1210,.16,'sine',.105,590,0,air);tone(1640,.19,'sine',.08,-570,.21,air);}
       perch=t+9+(step%17)*.45;
     }
   }
   return {update,tone:(f,d,ty,v,sl=0)=>tone(f,d,ty,v*.8,sl),play:k=>grains[k]?.()};
 }
 const api={create,layers};
 if(typeof module==='object'&&module.exports)module.exports=api;else window.ValeAudio=api;
})();
