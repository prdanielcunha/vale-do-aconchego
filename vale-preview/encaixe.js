
(() => {
'use strict';
const C=ValeEncaixe,A=ValeEncaixeAssets,$=id=>document.getElementById(id);
const W=300,H=376;let hero='kael',kit='mixed',fit=C.resolve(C.presets[kit].fit);
const source={};const q=(el,n)=>document.createElement(n);
const canvases=new Map();
for(const dir of C.views){
 const fig=q(null,'figure'),canvas=q(null,'canvas'),cap=q(null,'figcaption');canvas.width=W;canvas.height=H;canvas.setAttribute('role','img');cap.textContent=C.labels[dir];fig.append(canvas,cap);$('figures').append(fig);canvases.set(dir,canvas);
}
const choices=new Map();for(const [id,p] of Object.entries(C.presets)){
 const b=q(null,'button');b.type='button';b.dataset.kit=id;b.textContent=p.label;
 b.onclick=()=>{kit=id;fit=C.resolve(p.fit);render()};$('kits').append(b);choices.set(id,b);
}
for(const k of C.slots){
 const label=q(null,'label'),select=q(null,'select');select.id=k+'Slot';label.textContent=C.names[k];
 for(const value of ['',...C.options[k]]){let o=q(null,'option');o.value=value;o.textContent=C.names[value]||'Sem peça';select.append(o);}
 label.append(select);$('slots').append(label);
 select.onchange=()=>{kit='';fit=C.swap(fit,k,select.value);render()};
}
for(const b of $('hero').querySelectorAll('button'))b.onclick=()=>{hero=b.dataset.hero;render()};
function load(key,file){return new Promise((res,rej)=>{const i=new Image;i.onload=()=>{source[key]=i;res()};i.onerror=()=>rej(new Error(file));i.src=file;});}
function fill(g,d,c,b='#352324',w=2){
 g.fillStyle=c;const k=new Path2D(d);g.fill(k);
 if(b){g.strokeStyle=b;g.lineWidth=w;g.lineJoin='round';g.stroke(k);}
}
function line(g,d,c,w=1){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.stroke(new Path2D(d));}
function wood(g,name,x,y,sign,view){
 g.save();g.translate(x,y);g.scale(sign,1);
 if(name==='root'||name==='arcane'||name==='hoe'){
   const isRoot=name==='root',isHoe=name==='hoe', grad=g.createLinearGradient(-7,-10,7,-10);
   grad.addColorStop(0,'#5d3629');grad.addColorStop(.49,isRoot?'#cd9051':isHoe?'#cb9864':'#9460ad');grad.addColorStop(1,'#4d3247');
   fill(g,isRoot?'M-3 92 Q-1 40 -3 6 Q-5 -18 0 -34 Q8 -55 6 -79 L12 -104 Q19 -82 16 -67 L10 -43 Q6 -20 6 2 L3 93Z':'M-4 92 L-5 -99 L5 -99 L4 91Z',grad);
   line(g,'M1 91L1 -52','#d6ae75',1.2);
   if(isRoot){fill(g,'M3 -75 Q-13 -95 -24 -86 Q-19 -71 3 -75Z','#629451');fill(g,'M12 -92 Q19 -114 32 -112 Q28 -94 12 -92Z','#97b95e');fill(g,'M9 -86L17 -103L25 -89L20 -67Z','#77c795');line(g,'M18 -100L17 -82L20 -69','#e6f5b1',1.4);}
   else if(isHoe){fill(g,'M-6 -100 Q5 -111 29 -109 L30 -100L24 -90Q12 -98 -6 -92Z','#7f9e9a');line(g,'M4 -103L26 -105','#dbe8d4',2);}
   else {fill(g,'M-14 -117 Q-17 -130 -6 -139 L4 -147 L13 -136 L17 -118 L6 -101 L-6 -103Z','#c59046'); fill(g,'M-10 -121L3 -141L12 -125L5 -107Z','#9f66df');fill(g,'M3 -138L4 -121L-7 -120Z','#f1bbff',null);line(g,'M-10 -119L12 -125M4 -121L5 -109','#e9c4fc',1);}
   for(let j=-10;j<=9;j+=4)line(g,'M-5 '+(j+2)+'L6 '+j,'#f5c37f',1.4);
 }else if(name==='sword'){
   fill(g,'M-5 -90 L7 -105 L14 -92 L9 -10 L-5 -10Z','#5fbcdc');fill(g,'M7 -101L8 -16L-2 -14Z','#aff3fa',null);fill(g,'M-16 -16L15 -17L18 -11L7 -6L5 13L-3 14L-4 -6L-16 -8Z','#dda94b');
 }else if(name==='shield'){
   fill(g,'M-30 -29L-9 -36L13 -49L37 -37L49 -28L47 7Q40 30 13 42Q-14 32 -26 10Z','#be8440');
   fill(g,'M-22 -24L14 -40L40 -25L39 5Q32 23 13 34Q-9 26 -17 9Z',view==='back'?'#805f40':'#3a6662');
   if(view==='back'){line(g,'M-8 4L27 -13M0 14L31 -1','#3b2e27',5);}else fill(g,'M13 -24L28 -8L13 8L0 -8Z','#6dccd3','#e5bf75',2);line(g,'M-18 -19L14 -35L36 -22','#f3d68b',1.4);
 }else if(name==='book'){
   fill(g,'M-23 -8Q-8 -13 5 -3Q25 -16 40 -11L37 13Q20 11 5 21Q-9 13 -23 14Z','#645073');
   fill(g,'M-23 -13Q-10 -16 5 -6Q24 -20 38 -15L36 9Q21 8 5 17Q-10 8 -23 10Z','#f6d9a0');
   line(g,'M5 -6L5 15M-18 -9Q-6 -8 0 -4M-18 -4Q-7 -4 0 0M10 -4Q24 -12 32 -11M11 1Q24 -7 31 -6','#b48261',1.1);
 }
 g.restore();
}
function piece(g,k,x,y,w,h,flip=false,angle=0,alpha=1){
 const p=A.atlas[k];if(!p)return;
 g.save();g.translate(x,y);g.rotate(angle);g.scale(flip?-1:1,1);g.globalAlpha=alpha;
 g.drawImage(source.atlas,...p,-w*.5,-h*.5,w,h);g.restore();
}
const rigs={
 kael:{
   front:{chest:[150,184],hips:[150,243],shoulders:[[112,171],[188,171]],wrists:[[83,216],[215,216]],palms:[[69,232],[229,231]],feet:[[118,319],[180,319]]},
   back:{chest:[150,184],hips:[150,242],shoulders:[[110,172],[190,172]],wrists:[[81,221],[217,221]],palms:[[67,236],[231,236]],feet:[[119,316],[180,317]]},
   right:{chest:[164,184],hips:[166,247],shoulders:[[153,170],[174,168]],wrists:[[151,214],[181,207]],palms:[[147,229],[174,226]],feet:[[171,318]]},
   left:{chest:[136,184],hips:[134,247],shoulders:[[126,168],[147,170]],wrists:[[119,207],[149,214]],palms:[[126,226],[153,229]],feet:[[129,318]]}
 },
 luna:{
   front:{chest:[150,186],hips:[150,244],shoulders:[[116,172],[185,172]],wrists:[[81,217],[219,217]],palms:[[68,229],[232,229]],feet:[[120,320],[179,320]]},
   back:{chest:[151,186],hips:[150,243],shoulders:[[114,173],[189,174]],wrists:[[82,220],[216,220]],palms:[[67,235],[230,234]],feet:[[122,319],[180,319]]},
   right:{chest:[170,190],hips:[170,246],shoulders:[[163,175],[177,174]],wrists:[[155,214],[177,214]],palms:[[153,230],[178,231]],feet:[[175,318]]},
   left:{chest:[130,190],hips:[130,246],shoulders:[[123,174],[137,175]],wrists:[[123,214],[145,214]],palms:[[122,231],[147,230]],feet:[[125,318]]}
 }
};
const baseOffsets={kael:{front:0,right:0,back:0,left:0},luna:{front:0,right:0,back:0,left:0}};
function draw(view,canvas){
 const g=canvas.getContext('2d'),rig=rigs[hero][view],side=view==='right'||view==='left',back=view==='back',left=view==='left';
 g.clearRect(0,0,W,H);
 g.strokeStyle='#afcaab26';g.lineWidth=1;for(let i=0;i<3;i++){g.beginPath();g.ellipse(150,348,49+i*22,9+i*4,0,0,Math.PI*2);g.stroke();}
 g.fillStyle='#06161966';g.beginPath();g.ellipse(150,347,78,8,0,0,Math.PI*2);g.fill();
 const file=C.sprite(A,hero,view),img=source[file.key],bh=335,bw=file.width*bh/file.height, bx=(W-bw)/2+baseOffsets[hero][view], by=14;
 const base=()=>{g.save();if(fit.boots){g.beginPath();g.rect(0,0,W,H);for(const [x,y] of rig.feet){g.moveTo(x+29,y+11);g.ellipse(x,y+11,29,10,0,0,Math.PI*2);}g.clip('evenodd');}if(file.mirror){g.translate(W,0);g.scale(-1,1);}g.drawImage(img,bx,by,bw,bh);g.restore();};
 const orient=C.handSide(view),mainWest=orient.main==='west',offWest=!mainWest;
 const held=(hand)=>{const west=hand==='main'?mainWest:offWest, n=west?0:1, [x,y]=rig.palms[n]; wood(g,fit[hand],x,y,west?-1:1,view);};
 // Near arm and props swap depth between the two side views without mirroring the complete character.
 if(side){held(orient.near==='main'?'off':'main');}
 base();
 if(fit.legs)piece(g,fit.legs+'-perna',...rig.hips,side?46:83,59,left);
 if(fit.boots)rig.feet.forEach(([x,y],n)=>piece(g,fit.boots+'-bota',x,y,side?50:47,47,side?left:n===0));
 if(fit.chest){
   const spec=fit.chest==='placa'?'placa-peito-'+view:fit.chest+'-peito';
   piece(g,spec,...rig.chest,side?(hero==='luna'?50:47):74,64,false);
 }
 const shoulders=back||left?[fit.shoulderL,fit.shoulderR]:[fit.shoulderR,fit.shoulderL];
 const showIdx=side?[left?1:0]:[0,1];
 for(const i of showIdx){
   const x=rig.shoulders[i][0],y=rig.shoulders[i][1],p=shoulders[i];
   if(p){const k=p==='placa'?'placa-ombro-'+view:p+'-ombro';piece(g,k,x,y,35,34,!side&&i===0);}
   if(fit.wrist){const [wx,wy]=rig.wrists[i];piece(g,fit.wrist+'-pulso',wx,wy,19,24,i===0,side?.20:(i===0?.65:-.65));}
 }
 if(side){held(orient.near);}
 else {held('main');held('off');}
 for(const i of showIdx){
   const [px,py]=rig.palms[i];
   const isOff=(i===0)===offWest;
   if (isOff&&fit.off==='shield'&&!back)continue;
   // Restore a single native hand on top of the grip; optional glove replaces its visual footprint.
   if(fit.glove){piece(g,fit.glove+'-luva',px,py,side?24:24,30,i===0,side?.12:(i===0?.48:-.48));}
   else if((i===0?mainWest:!mainWest)?fit.main:fit.off){g.save();g.beginPath();g.ellipse(px,py,8,11,0,0,7);g.clip();base();g.restore();}
 }
 canvas.setAttribute('aria-label',hero==='kael'?'Kael, '+C.labels[view]:'Luna, '+C.labels[view]);
}
function render(){
 for(const b of $('hero').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.hero===hero));
 for(const [id,b] of choices)b.setAttribute('aria-pressed',String(id===kit));
 for(const k of C.slots){const s=$(k+'Slot');s.value=fit[k]||'';if(k==='off')s.disabled=C.hands[fit.main]===2;}
 $('status').textContent=C.hands[fit.main]===2?'A mão secundária fica reservada para este equipamento.':'As peças podem ser combinadas sem trocar a identidade do herói.';
 for(const [dir,canvas] of canvases)draw(dir,canvas);
}
Promise.all([load('atlas','encaixe-arte/pecas.webp'),...Object.keys(A.bases).map(k=>load(k,'encaixe-arte/'+k+'.webp'))]).then(()=>{render();document.body.dataset.ready='true'}).catch(()=>{$('status').textContent='Não foi possível carregar os arquivos da oficina.'});
})();

