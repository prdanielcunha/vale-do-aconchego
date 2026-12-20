(() => {
 const M=ValeFieldModel,V=ValeWaters;
 let objects={}, wood={}, mode='',turn=0,aim=null,offset=[0,0,1],stock={},catches=0,cast=null,reserve=[];
 const element=(tag,label)=>Object.assign(document.createElement(tag), label?{textContent:label}:{});
 const tools={cultivar:'Cultivar',hoe:'Arar',axe:'Machado',dirt:'Trilha de terra',stone:'Piso de pedra',fence:'Cerca',irrigator:'Irrigador',shelter:'Cabana',erase:'Retirar'};
 const names={...tools,flower:'Jardineira',bench:'Banco',lamp:'Luz de vitral'};
 const step=ValeGroundLight.create(), reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
 let flash=null;
 function stepLight(){
    const [i,j]=M.cell(player.x,player.y);
    const danger=!inSafeZone(player.x,player.y)&&slimes.some(s=>!s.dead&&s.behavior==='chase'&&Math.hypot(s.x-player.x,s.y-player.y)<265);
    const deck=V.support(player.x,player.y), road=!!ValeMap.onRoad(player.x,player.y,24);
    const blocked=state!=='play'||scene!=='world'||!!player.cast||player.dashT>0||danger||
       panelOpen||menuOpen||dialogOpen||(!deck&&!!V.waterAt(player.x,player.y,0));
    const kind=road||deck||objects[key(i,j)]?.t==='stone'?'stone':objects[key(i,j)]?.t==='dirt'||plotAt(i,j)?'earth':'grass';
    const result=step.tick({i,j,time:tGlobal,moving:player.moving,legal:true,blocked,reduced:reduce.matches});
    flash=result&&{...result,kind};
 }
 function groundGrid(g,ox,oy){
   const [i0,j0]=M.cell(ox,oy),[i1,j1]=M.cell(ox+VWg,oy+VHg);
   const picks=['#a5d265','#b5d87c','#98c46a','#afd270','#9bc765','#c6df81','#a3cd6a'];
   for(let i=i0-1;i<=i1+1;i++)for(let j=j0-1;j<=j1+1;j++){
      if(!writable(i,j))continue;
      const [x,y]=M.at(i,j),q=Math.abs(i*7919+j*47);
      g.globalAlpha=.24;g.fillStyle=picks[q%picks.length];
      g.fillRect(x-32,y-27,64,54);g.globalAlpha=1;
      g.strokeStyle='#56734055';g.lineWidth=.85;g.strokeRect(x-32,y-27,64,54);
      if((i+j)%3!==1){
        g.beginPath();g.moveTo(x-30,y+11);g.lineTo(x-30,y-25);g.lineTo(x+11+q%10,y-25);
        g.strokeStyle='#cef49491';g.lineWidth=1.2;g.stroke();
      }
   }
 }
 function drawGroundLight(ox,oy){
   const g=ctx;
   g.save();g.translate(-ox,-oy);
   if(flash&&scene==='world'){
     const {i,j,alpha,kind}=flash,[x,y]=M.at(i,j);
     g.globalAlpha=alpha*.39;
     ValeGroundLight.corners(g,x,y,27,22,14,kind==='grass'?'#345b32':'#604739',5.5,false);
     g.globalAlpha=alpha;
     ValeGroundLight.corners(g,x,y,27,22,14,kind==='grass'?'#e2ff9c':kind==='earth'?'#ffd18c':'#fff3c7',2.8,false);
   }
   if(mode){
     const [i,j]=aim||front(),[x,y]=M.at(i,j);
     if(writable(i,j)&&Math.hypot(x-player.x,y-player.y)<=169){
       g.globalAlpha=.17;g.fillStyle='#ffe682';g.fillRect(x-30,y-25,60,50);g.globalAlpha=1;
       g.strokeStyle='#ffe28d';g.lineWidth=1.5;g.strokeRect(x-30,y-25,60,50);
       ValeGroundLight.corners(g,x,y,30,25,11,'#fff1ab',2.7,true);
     }
   }
   g.restore();
 }
 const wrap=$('wrap'), open=element('button','Terreno'), tray=element('section'),status=element('output'), row=element('div');
 open.className='vf-entry';open.hidden=true;
 tray.className='vf-tray';tray.hidden=true;tray.setAttribute('aria-label','Ferramentas de terreno');
 row.className='vf-tools';status.setAttribute('aria-live','polite');tray.append(row,status);wrap.append(open,tray);
 const controls={};
 function btn(id,label,f){const b=element('button',label);b.type='button';b.onclick=f;controls[id]=b;row.append(b);return b;}
 for(const [id,name] of Object.entries(tools))btn(id,name,()=>choose(id));
 btn('seed','Trocar semente',()=>{cycleSeed();syncSeed();say('Toque no canteiro para plantar '+CROPS[selectedSeed].name+'.');});
 btn('rotate','Girar cerca',()=>{turn=(turn+1)%2;say(turn?'Cerca vertical':'Cerca horizontal');});
 btn('apply','Usar ferramenta',()=>act(...(aim||front())));
 btn('exit','Fechar',()=>choose(''));
 open.onclick=()=>choose(mode?'':'hoe');
 function say(t){if(status.textContent!==t)status.textContent=t;}
 function syncSeed(){controls.seed.hidden=mode!=='cultivar';controls.seed.textContent='Semente: '+CROPS[selectedSeed].name+' ×'+seeds[selectedSeed];}
 function choose(id){
   if(id&&(!nearArea()||panelOpen||dialogOpen||menuOpen))return false;
   mode=id;aim=null;tray.hidden=!id;wrap.classList.toggle('vf-edit',!!id);open.setAttribute('aria-expanded',String(!!id));
   for(const key in tools)controls[key].setAttribute('aria-pressed',String(key===id));
   controls.rotate.hidden=id!=='fence';syncSeed();
   say(id?((id==='shelter'?'Cabana: 12 madeiras e 4 pedras. Escolha uma clareira com espaço livre. ':id==='stone'?'1 pedra por peça. ':id==='fence'?'1 madeira por peça. ':id==='dirt'?'Sem custo. ':'')+'Toque numa célula perto do herói ou use E.'):'');
   return true;
 }
 const key=(i,j)=>i+','+j;
 const co=k=>k.split(',').map(Number);
 const node=Object.fromEntries(M.nodes.map(([i,j,t])=>[key(i,j),t]));
 const plotAt=(i,j)=>plots.find(p=>p.i===i&&p.j===j);
 function nearArea(){return state==='play'&&scene==='world'&&(ValeBosque.glade(player.x,player.y)|| (player.x>50&&player.x<925&&player.y>1860&&player.y<3090)||(player.x>1400&&player.x<1860&&player.y>2220&&player.y<2920));}
 function front(){
   const d=currentAim();
   return M.cell(player.x+d.x*46,player.y+d.y*39);
 }
 function notify(t){if(mode)say(t);else toast(t,2300);return false;}
 function save(){updateHUD();}
 function shelters(){
   return Object.entries(objects).filter(([,o])=>o.t==='shelter').map(([k])=>[k,ValeBosque.shelter(...M.at(...co(k)))]);
 }
 function blockedByShelter(x,y,k){
   return shelters().some(([base,o])=>base!==k&&x+30>o.l&&x-30<o.r&&y+24>o.t&&y-24<o.b);
 }
 function treeState(k){return wood[k]||null;}
 function treeThere(k){return !!node[k]&&(!wood[k]||(wood[k].regrow>0&&day>=wood[k].regrow));}
 function stumpThere(k){return !!(node[k]&&wood[k]?.regrow>day);}
 function writable(i,j){return M.allowed(i,j,farmTier);}
 function act(i,j){
   if(!mode||state!=='play'||scene!=='world'||panelOpen||dialogOpen||menuOpen)return false;
   if(!Number.isInteger(i)||!Number.isInteger(j))return false;
   aim=[i,j];const [x,y]=M.at(i,j),k=key(i,j),p=plotAt(i,j),o=objects[k];
   if(!writable(i,j))return notify(M.zone(x,y)<0?'Área protegida. Vila, margens e pontos de história não mudam.':'Área fechada. Libere a expansão com a Lina.');
   if(Math.hypot(player.x-x,player.y-y)>149)return notify('Chegue mais perto desta célula.');
   if(blockedByShelter(x,y,k))return notify('Esta parte do terreno faz parte da fundação da cabana.');
   if(o?.t==='shelter'&&mode!=='erase')return notify('Célula ocupada pela cabana.');
   if(mode==='cultivar'){
      if(!p)return notify('Are o chão antes de cultivar.');
      doPlot(p);syncSeed();say(p.crop?(p.stage>=3?'Pronta para colher.':p.watered?'Crescendo…':'Use outra vez para regar.'):'Solo pronto para uma semente.');return true;
   }
   if(mode==='axe'){
      if(treeThere(k)){if(!spendEnergy(3))return false;wood[k]={regrow:day+3};mats.madeira+=3;sfx.plant();burst(x,y-28,'#e2b873',16);save();say('+3 madeira. O toco rebrota em três manhãs.');return true;}
      if(stumpThere(k)){if(!spendEnergy(2))return false;wood[k]={regrow:0};mats.madeira++;sfx.plant();burst(x,y-8,'#e2b873',10);save();say('+1 madeira. Sem toco, a célula fica livre.');return true;}
      return notify('Use o machado numa árvore ou num toco.');
   }
   if(mode==='erase'){
      if(o){delete objects[k];if(o.t==='stone')mats.pedra++;if(o.t==='fence')mats.madeira++;if(o.t==='shelter'){mats.madeira+=12;mats.pedra+=4;}save();say('Peça retirada.');return true;}
      if(p&&!p.crop){plots.splice(plots.indexOf(p),1);save();say('Solo voltou a ser gramado.');return true;}
      return notify(p?'Colha antes de desfazer o canteiro.':'Nada para retirar aqui.');
   }
   if(treeThere(k)||stumpThere(k))return notify('Retire a árvore e o toco com o machado primeiro.');
   if(mode==='fence'&&o?.t==='fence'){o.r=turn;save();say('Orientação da cerca atualizada.');return true;}
   if(o||p)return notify('Célula ocupada. Retire a peça ou use outro espaço.');
   if(mode==='shelter'){
      const b=ValeBosque.shelter(x,y);
      if(![[b.l-7,b.t-7],[b.r+7,b.t-7],[b.l-7,b.b+7],[b.r+7,b.b+7]].every(([a,c])=>ValeBosque.glade(a,c)))return notify('Encontre espaço livre no meio de uma clareira do bosque.');
      if(!checkWorldFoundation(b.l,b.t,b.r-b.l,b.b-b.t).ok)return notify('Toda a fundação precisa estar livre de árvores, objetos, canteiros, água e trilhas.');
      if(mats.madeira<12||mats.pedra<4)return notify('Você precisa de 12 madeiras e 4 pedras.');
      mats.madeira-=12;mats.pedra-=4;objects[k]={t:'shelter',r:0};
      sfx.chest();save();say('Cabana construída. A clareira continua livre para cercas e canteiros.');return true;
   }
   if(mode==='hoe'){
      if(!spendEnergy(2))return false;
      plots.push({i,j,x,y,crop:null,stage:0,watered:false,timer:0});
      sfx.plant();burst(x,y-4,'#b88454',10);save();say('Solo arado. Agora escolha Cultivar.');return true;
   }
   if(mode==='irrigator'&&(!boss.dead||Object.values(objects).some(o=>o.t==='irrigator')))return notify(!boss.dead?'Vença o Guardião para liberar.':'Retire o irrigador atual antes de mudar de lugar.');
   const mat=mode==='stone'?'pedra':mode==='fence'?'madeira':null;
   if(mat&&!mats[mat])return notify(mat==='pedra'?'Você precisa de 1 pedra.':'Você precisa de 1 madeira.');
   if(mat)mats[mat]--;
   objects[k]={t:mode,r:mode==='fence'?turn:0};
   sfx.plant();save();say(names[mode]+' colocado.');return true;
 }
 let pointer=null;
 cv.addEventListener('pointerdown',e=>{
   if(!mode||e.button!==0||!e.isPrimary){pointer=null;return;}
   pointer={id:e.pointerId,x:e.clientX,y:e.clientY};
 },{capture:true});
 cv.addEventListener('pointerup',e=>{
   if(!pointer||pointer.id!==e.pointerId)return;
   const old=pointer;pointer=null;
   if(!mode||Math.hypot(e.clientX-old.x,e.clientY-old.y)>11)return;
   const bounds=cv.getBoundingClientRect();
   const [ox,oy,z]=offset;act(...M.cell(ox+(e.clientX-bounds.left)*W/bounds.width/z,oy+(e.clientY-bounds.top)*H/bounds.height/z));
 },{capture:true});
 cv.addEventListener('pointercancel',()=>pointer=null,{capture:true});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&mode){e.preventDefault();e.stopImmediatePropagation();choose('');}},true);
 function atSpot(){
   if(scene!=='world')return null;
   return V.spots.find(s=>Math.hypot(player.x-s.x,player.y-s.y)<s.range&&!V.impassable(player.x,player.y))||null;
 }
 function nearFish(){return !!atSpot();}
 function fishing(){
   const location=atSpot();if(!location)return false;
   if(!cast){
      if(!spendEnergy(2))return true;
      const good=V.shoal(location,tGlobal);
      cast={x:player.x,y:player.y,location,good,bite:tGlobal+(good?1.1:2.0)+Math.random()*(good?1.2:2.0)};
      sfx.water();toast(good?'Lançou nas ondulações. Espere a boia afundar.':'Linha lançada. Espere a fisgada ou procure ondulações.',2350);return true;
   }
   if(tGlobal<cast.bite){cast=null;toast('Ainda não fisgou. Lance de novo.',1800);return true;}
   if(tGlobal<=cast.bite+1.65){
     const key=V.catchFish(cast.location,cast.good,Math.random);
     catches++;stock[key]=(stock[key]||0)+1;
     gainXp(8);sfx.water();burst(cast.location.fx,cast.location.fy,'#9eedf0',16);
     toast('Você pegou '+V.fish[key].name+'!',2350);
   }else toast('Escapou! Lance de novo.',1500);
   cast=null;save();return true;
 }
 function prompt(){
   if(cast)return tGlobal>=cast.bite?'Recolher agora!':'Puxar linha • espere a fisgada';
   const p=atSpot();return p?'Pescar · '+p.spot+(V.shoal(p,tGlobal)?' · cardume ativo':''):'Pescar';
 }
 function tick(){
   if(mode&&(!nearArea()||panelOpen||menuOpen||dialogOpen))choose('');
   const visible=nearArea()&&!panelOpen&&!dialogOpen&&!menuOpen;
   open.hidden=!visible;
   if(visible){controls.irrigator.disabled=!boss.dead;controls.shelter.hidden=!ValeBosque.glade(player.x,player.y);}
   if(aim&&Math.hypot(player.x-M.at(...aim)[0],player.y-M.at(...aim)[1])>149)aim=null;
   if(cast&&(!nearFish()||Math.hypot(player.x-cast.x,player.y-cast.y)>34||tGlobal>cast.bite+1.65)){
      cast=null;toast('A linha se soltou. Lance de novo.',1600);
   }
 }
 function fishCount(){return Object.values(stock).reduce((a,b)=>a+b,0);}
 function fishValue(){return Object.entries(stock).reduce((a,[id,n])=>a+V.fish[id].price*n,0);}
 function sell(id){
   if(id&&(!V.fish[id]||!stock[id]))return;
   const value=id?stock[id]*V.fish[id].price:fishValue();if(!value)return;
   coins+=value;if(id)delete stock[id];else stock={};sfx.coin();save();
 }
 function irrigates(p){
   for(const [k,o] of Object.entries(objects))if(o.t==='irrigator'){
     const [i,j]=co(k);if(Math.abs(i-p.i)<=2&&Math.abs(j-p.j)<=2)return true;
   }return false;
 }
 // Occupancy snapshots are derived from the player save, not part of the save format.
 function occupancy(){
   const result=plots.map(p=>({l:p.x-27,r:p.x+27,t:p.y-20,b:p.y+20}));
   for(const k of Object.keys(objects)){
     const [x,y]=M.at(...co(k));result.push(objects[k].t==='shelter'?ValeBosque.shelter(x,y):{l:x-26,r:x+26,t:y-21,b:y+21});
   }
   for(const k of Object.keys(node)){
     if(!treeThere(k)&&!stumpThere(k))continue;
     const [x,y]=M.at(...co(k));result.push({l:x-15,r:x+15,t:y-15,b:y+15});
   }
   return result;
 }
 function pack(){return {v:2,objects,wood,stock,catches,reserve};}
 function load(data,prior,priorTier,lot){
   choose('');cast=null;objects={};wood={};reserve=[];plots.length=0;
   stock={};
   if(data?.v===2)for(const id of Object.keys(V.fish)){const n=Math.max(0,Math.min(9999,data?.stock?.[id]|0));if(n)stock[id]=n;}
   else if(data?.fishes>0)stock.lambari=Math.min(9999,data.fishes|0);
   catches=Math.max(fishCount(),Math.min(99999,(data?.catches||0)|0));
   const used=new Set(),pending=[];
   if(Array.isArray(prior))prior.slice(0,430).forEach((p,n)=>{
     if(!p)return;
     const crop=Object.hasOwn(CROPS,p.crop)?p.crop:null;
     let pair=Number.isInteger(p.i)&&Number.isInteger(p.j)&&writable(p.i,p.j)?[p.i,p.j]:null;
     if(!pair&&data?.v!==1&&data?.v!==2&&crop){const old=ValeTerrain.plots(priorTier)[n];if(old)pair=M.spot(...old,used);}
     if(!pair&&Number.isInteger(p.i)&&Number.isInteger(p.j)&&[1,2].includes(data?.v)){pending.push([p,crop]);return;}
     if(!pair)return;const [i,j]=pair,k=key(i,j);
     if(used.has(k))return;used.add(k);const [x,y]=M.at(i,j);
     plots.push({i,j,x,y,crop,stage:crop?Math.max(0,Math.min(3,p.stage|0)):0,watered:!!crop&&!!p.watered,timer:Math.max(0,Math.min(9,Number(p.timer)||0))});
   });
   if(data?.v===1||data?.v===2){
     Object.entries(data.objects||{}).slice(0,430).forEach(([k,o])=>{
       const [i,j]=co(k);
       if(!Number.isInteger(i)||!Number.isInteger(j)||k!==key(i,j)||!M.kinds.includes(o?.t))return;
       if(writable(i,j)&&!used.has(k)){objects[k]={t:o.t,r:o.r===1?1:0};used.add(k);}
       else pending.push([{i,j},null,o]);
     });
     Object.entries(data.wood||{}).slice(0,60).forEach(([k,v])=>{if(node[k])wood[k]={regrow:Math.max(0,Math.min(day+3,v?.regrow|0))};});
   }else if(lot?.v===1&&Array.isArray(lot.cells)){
     lot.cells.slice(0,12).forEach((v,n)=>{
       if(!M.kinds.includes(v?.t)&&v?.t!=='path')return;
       const s=M.spot(411+n%6*46,2308+Math.floor(n/6)*46,used);
       if(!s)return;const k=key(...s);used.add(k);objects[k]={t:v.t==='path'?'stone':v.t,r:v.r%2};
     });
   }
   if(Array.isArray(data?.reserve))for(const row of data.reserve.slice(0,430)){
     if(!Number.isInteger(row?.i)||!Number.isInteger(row?.j))continue;
     if(row.obj&&M.kinds.includes(row.obj.t))pending.push([row,null,{t:row.obj.t,r:row.obj.r===1?1:0}]);
     else if(Object.hasOwn(CROPS,row.crop))pending.push([row,row.crop]);
   }
   for(const [old,crop,o] of pending){
     const pair=M.spot(...M.at(old.i,old.j),used,farmTier);
     if(!pair){
       if(o||crop)reserve.push({i:old.i,j:old.j,crop,stage:old.stage|0,watered:!!old.watered,timer:Math.max(0,Math.min(9,Number(old.timer)||0)),obj:o||null});
       continue;
     }
     const [i,j]=pair,[x,y]=M.at(i,j),k=key(i,j);used.add(k);
     if(o)objects[k]={t:o.t,r:o.r===1?1:0};
     else plots.push({i,j,x,y,crop,stage:crop?Math.max(0,Math.min(3,old.stage|0)):0,watered:!!crop&&!!old.watered,timer:Math.max(0,Math.min(9,Number(old.timer)||0))});
   }
   for(const k of Object.keys(node))if(plotAt(...co(k))||objects[k])wood[k]={regrow:0};
 }
 function polygon(g,p,c){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill();}
 function oval(g,x,y,rx,ry,color){g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fillStyle=color;g.fill();}
 function stroke(g,p,c,w){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.lineWidth=w;g.strokeStyle=c;g.stroke();}
 const im={};for(const k of ['tree','bank-rocks']){const i=new Image();i.src='./assets/'+k+'.webp';im[k]=i;}
 function fishingLine(g){
   if(!cast)return;
   const bx=cast.location.fx,by=cast.location.fy+(tGlobal>=cast.bite?4*Math.sin(tGlobal*18):0);
   stroke(g,[[player.x-8,player.y-50],[player.x-36,player.y-70],[bx,by]],'#fff2bfbb',1.6);
   oval(g,bx,by,6,4,tGlobal>=cast.bite?'#fff5b7':'#f47e78');
   if(tGlobal>=cast.bite){g.strokeStyle='#fafbe1';g.lineWidth=2;g.beginPath();g.ellipse(bx,by,12+4*Math.sin(tGlobal*12),7,0,0,7);g.stroke();}
 }
 function draw(ox,oy,z){
   offset=[ox,oy,z];const g=ctx;
   g.save();g.translate(-ox,-oy);
   groundGrid(g,ox,oy);
   fishingLine(g);
   for(const [k,{t}] of Object.entries(objects)){
      if(t!=='stone'&&t!=='dirt')continue;
      const [x,y]=M.at(...co(k));if(!visible(x,y,ox,oy))continue;
      if(t==='dirt'){
        polygon(g,[[x-31,y-24],[x+27,y-25],[x+32,y+21],[x+24,y+26],[x-32,y+24]],'#b69364');
        for(let n=0;n<9;n++)oval(g,x+((n*19)%53)-25,y+((n*13)%40)-19,2+n%3,1,n%2?'#d8bb86':'#937349');
      }else{
        for(let a=0;a<2;a++)for(let b=0;b<3;b++){const u=x-31+b*21,v=y-24+a*25;
          polygon(g,[[u+1,v],[u+18,v],[u+21,v+4],[u+18,v+24],[u+1,v+24],[u-1,v+7]],['#dcbd8d','#cba681','#eed3a7'][(a+b)%3]);
          stroke(g,[[u+2,v+2],[u+17,v+2]],'#f5ddaf',1.4);
        }
      }
   }
   if(mode){
     const [i,j]=aim||front();
     for(let a=i-2;a<=i+2;a++)for(let b=j-2;b<=j+2;b++){
       const [x,y]=M.at(a,b);if(Math.hypot(player.x-x,player.y-y)>169)continue;
       g.strokeStyle=writable(a,b)?'rgba(246,231,158,.72)':'rgba(252,162,149,.50)';g.lineWidth=a===i&&b===j?2:1;
       if(a===i&&b===j&&writable(a,b))continue;
       g.strokeRect(x-31,y-26,62,52);
     }
   }g.restore();
 }
 function visible(x,y,ox,oy,gap=100){return x-ox>-gap&&y-oy>-gap&&x-ox<VWg+gap&&y-oy<VHg+gap;}
 function depth(list,ox,oy){
   for(const [k,kind] of Object.entries(node)){
      const [x,y]=M.at(...co(k));
      const h=kind==='pine'?163:180+(x%29),width=kind==='pine'?113:153;
      if(!visible(x,y,ox,oy,h))continue;
      if(treeThere(k))list.push({y,f:()=>{
        const g=ctx;oval(g,x-ox+1,y-oy,31,9,'#22392855');
        if(ValeBosque.bounds(x,y)){g.save();g.globalAlpha=window.ValeCoverView?.alpha(x,y,h,width)??1;ValeBosque.pine(g,x-ox,y-oy,h,x|0,matchMedia('(prefers-reduced-motion: reduce)').matches?0:ValeLife.wind(tGlobal,x));g.restore();}
        else if(im.tree.complete&&im.tree.naturalWidth){g.save();g.globalAlpha=window.ValeCoverView?.alpha(x,y,h,width)??1;g.drawImage(im.tree,x-ox-width/2,y-oy-h,width,h);g.restore();}
      }});
      else if(stumpThere(k))list.push({y,f:()=>{
        const a=x-ox,b=y-oy,g=ctx;
        oval(g,a,b,19,7,'#35452f66');g.fillStyle='#77523a';g.fillRect(a-11,b-16,22,16);
        oval(g,a,b-16,12,6,'#dfad74');oval(g,a,b-16,7,3,'#b78352');
      }});
   }
   for(const [k,{t,r}] of Object.entries(objects)){
     if(t==='stone'||t==='dirt')continue;const [x,y]=M.at(...co(k));if(!visible(x,y,ox,oy))continue;
     list.push({y,f:()=>{
       const g=ctx;g.save();g.translate(x-ox,y-oy);oval(g,0,6,29,7,'#30432d55');
       if(t==='shelter'){g.globalAlpha=buildingAlpha({x:x-43,y:y-75,w:86,h:92});ValeBosque.paintShelter(g);}
       else if(t==='fence'){
          if(Math.hypot(player.x-x,player.y-y)<47)g.globalAlpha=.43;
          if(r)g.transform(.51,.60,0,1,0,0);
          for(const h of [-18,-5]){
            polygon(g,[[-31,h],[31,h-2],[31,h+5],[-31,h+6]],'#7b4a33');
            polygon(g,[[-31,h],[-28,h-3],[31,h-4],[31,h-2]],'#efb976');
            stroke(g,[[-23,h+3],[-8,h+2],[1,h+3],[12,h+1],[20,h+2]],'#c98e58',.9);
          }
          for(const a of [-26,26]){
            polygon(g,[[a-7,6],[a-7,-24],[a,-31],[a+8,-26],[a+7,4],[a+1,8]],'#67463b');
            polygon(g,[[a-6,5],[a-6,-24],[a+1,-20],[a+1,7]],'#b98452');
            polygon(g,[[a+1,7],[a+1,-20],[a+7,-25],[a+6,3]],'#82523d');
            stroke(g,[[a-5,-19],[a+1,-15],[a+7,-20]],'#4d4954',2.3);
            stroke(g,[[a-3,-13],[a-3,-2],[a-2,2]],'#d9a775',1.1);
            polygon(g,[[a-5,-24],[a,-30],[a+6,-25],[a,-21]],'#f4cd8a');
          }
       }else if(t==='irrigator'){
          polygon(g,[[0,-45],[15,-24],[0,-4],[-15,-24]],'#69d9e4');polygon(g,[[0,-43],[0,-8],[-12,-23]],'#1e82a7');
          stroke(g,[[-23,-4],[0,3],[23,-4]],'#dfc07e',6);
       }else{
          g.fillStyle=t==='flower'?'#9a603e':'#c49465';g.fillRect(-23,-15,46,14);
          if(t==='flower')for(let a=0;a<5;a++)oval(g,-15+a*8,-21-(a%2)*5,4,4,a%2?'#f3d4a8':'#b09cd7');
          if(t==='lamp'){stroke(g,[[0,-6],[0,-36]],'#664033',5);oval(g,0,-37,9,11,'#f6d67e');}
       }g.restore();
     }});
   }
 }
 function trunks(){return Object.keys(node).filter(treeThere).map(k=>[...M.at(...co(k)),14]);}
 window.ValeField={occupancy,draw,stepLight,drawGroundLight,depth,tick,choose,act,front,get active(){return !!mode;},use:()=>act(...(aim||front())),
   hasIrrigator:()=>Object.values(objects).some(o=>o.t==='irrigator'),
   nearFish,fishing,prompt,trunks,pack,load,irrigates,sell,fishValue,get fishes(){return fishCount();},get stock(){return {...stock};},get catches(){return catches;},treeState};
})();
