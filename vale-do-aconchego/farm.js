/* Vitral Vivo: terrace, village market and hand-laid paths. No network dependencies. */
(() => {
  const market=ValeMap.market, colors=['#e1c99f','#f3d8ab','#dec3a0','#e9d2b3'];
  const nearStand=()=>scene==='world'&&Math.hypot(player.x-market.x,player.y-market.useY)<61;
  const poly=(p,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(...p[0]);for(let i=1;i<p.length;i++)ctx.lineTo(...p[i]);ctx.closePath();ctx.fill();};
  const box=(x,y,w,h,r,col)=>{ctx.fillStyle=col;rr(ctx,x,y,w,h,r);ctx.fill();};
  const ell=(x,y,w,h,col,a=0)=>{ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x,y,w,h,a,0,Math.PI*2);ctx.fill();};
  const shown=(x,y,m=160)=>x>-m&&x<VWg+m&&y>-m&&y<VHg+m;
  const paths=[
    [[474,1332],[650,1333],[755,1283],[840,1241],[992,1224],[1092,1178],[1199,1108]],
    [[1203,1160],[1203,1023],[1199,877],[1206,754]],
    [[485,1356],[489,1410],[506,1583],[510,1670]]
  ];
  const stones=[];
  for(const [idx,way] of paths.entries()){
    let clock=0,off=0;
    for(let i=1;i<way.length;i++){
      const [a,b]=way[i-1],[x,y]=way[i],len=Math.hypot(x-a,y-b),vx=(x-a)/len,vy=(y-b)/len;
      for(off=off||0;off<len;off+=24){
        const px=a+off*vx,py=b+off*vy;clock++;
        const half=idx===2?21:idx===1?55:34;
        for(let j=-half+8;j<half;j+=20){
          const k=j+(clock%2)*5;
          if(Math.abs(k)>half-5)continue;
          stones.push({x:px-k*vy,y:py+k*vx,angle:Math.atan2(vy,vx),col:colors[(clock+Math.abs(j))%4]});
        }
      }
      off-=len;
    }
  }
  function flowers(x,y,seed,count=8){
    for(let i=0;i<count;i++){
      const a=seed+i*2.4,xx=x+Math.sin(a)*23,yy=y+Math.cos(a)*12,h=8+i%3*3;
      ell(xx-3,yy-3,7,2.7,'#52754a',-.45);ell(xx+4,yy-5,7,2.7,'#819b4d',.35);
      ctx.strokeStyle='#658344';ctx.lineWidth=1.35;ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(xx+1,yy-h);ctx.stroke();
      const c=['#e9d3ff','#b4a1d9','#fee0a1','#fff4da'][seed%4];
      for(let j=0;j<4;j++)ell(xx+Math.cos(j*1.57)*2.9,yy-h+Math.sin(j*1.57)*2.3,2.6,2.25,c);
      ell(xx,yy-h,1.4,1.2,'#e5a34a');
    }
  }
  function rock(x,y,s){
    ell(x+4*s,y+2*s,23*s,8*s,'#27433340');
    poly([[x-21*s,y],[x-23*s,y-9*s],[x-11*s,y-21*s],[x+1*s,y-24*s],[x+17*s,y-13*s],[x+24*s,y-3*s],[x+10*s,y+5*s]],'#889293');
    poly([[x-23*s,y-9*s],[x-11*s,y-21*s],[x+1*s,y-24*s],[x+6*s,y-10*s],[x-5*s,y-3*s]],'#d3cdb9');
    poly([[x+6*s,y-10*s],[x+1*s,y-24*s],[x+17*s,y-13*s],[x+24*s,y-3*s],[x+10*s,y+5*s]],'#686f82');
  }
  function pathLine(way,w,col,ox,oy){
    ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();
    ctx.moveTo(way[0][0]-ox,way[0][1]-oy);
    for(const [x,y] of way.slice(1))ctx.lineTo(x-ox,y-oy);
    ctx.stroke();
  }
  const gardens=[[335,1308,1],[405,1383,4],[305,1442,2],[645,1473,3],[680,1570,1],[656,1690,2],[340,1659,0],[260,1510,3],[101,1514,2],[105,1682,0],[245,1675,3],[393,1661,1],[784,1236,0],[803,1318,3],[1002,1155,2],[1100,1116,3],[1302,1086,0],[1132,950,1],[1282,916,2],[1102,803,3],[1291,768,2],[1071,741,0]];
  function ground(ox,oy){
    ctx.save();
    paths.forEach((p,i)=>{pathLine(p,i===2?49:i===1?117:76,'#8d794f',ox,oy);pathLine(p,i===2?46:i===1?113:72,'#c6a47b',ox,oy);});
    for(const s of stones){
      const x=s.x-ox,y=s.y-oy;if(!shown(x,y,44))continue;
      ctx.save();ctx.translate(x,y);ctx.rotate(s.angle);
      poly([[-11,-9],[8,-9],[11,-6],[11,7],[7,9],[-10,8],[-12,3]],s.col);
      poly([[-11,-9],[8,-9],[8,-7],[-10,-7],[-12,3]],'#fff5cc80');
      ctx.restore();
    }
    const board=(x,y,w,h)=>{box(x+4,y+5,w,h,18,'#31472a55');box(x,y,w,h,18,'#b79661');box(x+4,y+3,w-8,h-9,14,'#90a254');};
    board(350-ox,1392-oy,307,224);
    const x=78-ox,y=1518-oy;
    if(shown(x+100,y+55,250)){
      board(x,y,235,158);
      if(!farmTier){
        box(x+8,y+7,219,139,14,'#879259');
        for(const [a,b] of [[38,51],[177,53],[94,119],[179,116],[23,119]])rock(x+a,y+b,.65+(a%3)*.15);
        flowers(x+96,y+47,1,7);flowers(x+155,y+109,3,8);
        box(x+47,y+64,140,25,7,'#2c4039e8');
        ctx.fillStyle='#fff0cb';ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.fillText('Terraço fechado',x+117,y+81);
      }
      const fx=x+245,fy=y+95;
      for(let i=0;i<3;i++)box(fx,fy+i*12,30,6,2,i%2?'#876443':'#bd9b62');
    }
    for(const [a,b,k] of gardens){
      const x=a-ox,y=b-oy;if(!shown(x,y,40))continue;
      if(k%2===0)rock(x-16,y-4,.7);flowers(x,y,k,9);
    }
    ctx.restore();
  }
  function stand(ox,oy){
    const x=market.x-ox,y=market.y-oy;if(!shown(x,y))return;
    ctx.save();ctx.translate(x,y);
    ell(6,6,56,14,'#34462c58');
    box(-46,-47,93,49,5,'#633e30');box(-41,-45,82,44,3,'#b17d45');
    for(let j=0;j<4;j++)box(-39,-39+j*9,78,2,1,'#744e37');
    box(-43,-75,6,46,2,'#8b5838');box(37,-75,6,46,2,'#8b5838');
    poly([[-47,-78],[37,-78],[55,-53],[-53,-53]],'#d89c5d');
    for(let i=0;i<7;i++){
      const a=-47+i*12,b=-53+i*15;
      poly([[a,-78],[a+12,-78],[b+15,-53],[b,-53]],i%2?'#ffe8b5':'#a63b45');
      box(b,-54,15,8,3,i%2?'#ffe8b5':'#a63b45');
    }
    box(-52,-33,104,10,3,'#ffe4aa');
    ['#9e364b','#ec9a3d','#9877be'].forEach((c,i)=>{
      const p=-31+i*30;box(p-12,-34,23,11,2,'#75503a');
      for(let xx=-7;xx<9;xx+=6)ell(p+xx,-34-((xx+8)%4),4,4,c);
    });
    box(-47,-17,94,24,7,'#243c4a');ctx.textAlign='center';ctx.fillStyle='#fff0ce';ctx.font='bold 12px system-ui';ctx.fillText('VENDINHA DA LINA',0,-2);
    ctx.restore();
  }
  let groundKeys=new Set();
  const prepareGround=()=>{groundKeys=new Set(plots.map(p=>p.i+','+p.j));};
  function plot(pl,ox,oy,layer){
    const x=pl.x-ox,y=pl.y-oy;if(!shown(x,y,84))return;
    ctx.save();ctx.translate(x,y);
    if(layer!=='crop'){
    const neighbors=pl.i!=null?groundKeys:null,has=(dx,dy)=>neighbors?.has((pl.i+dx)+','+(pl.j+dy));
    const north=has(0,-1),south=has(0,1),west=has(-1,0),east=has(1,0);
    const top=north?-28:-24,bottom=south?28:25,left=west?-33:-31,right=east?33:31;
    const outline=[[left,top],[east?right:25,top],[right,east?top:-18],[right,(east||south)?bottom:21],[south?right:25,bottom],[west?left:-28,bottom],[left,(west||south)?bottom:21]];
    if(!has(0,1))poly([[-31,20],[31,20],[30,27],[22,30],[-26,30],[-32,26]],'#684533');
    const gg=ctx.createLinearGradient(-17,-23,15,27);
    gg.addColorStop(0,pl.watered?'#775047':'#ae7147');
    gg.addColorStop(.43,pl.watered?'#553730':'#8d5637');
    gg.addColorStop(1,pl.watered?'#463338':'#71452f');poly(outline,gg);
    if(!has(0,-1))poly([[-30,-23],[24,-23],[29,-19],[23,-18],[-27,-18]],'#cc945b');
    for(let j=-14;j<=16;j+=8){
      ctx.beginPath();ctx.strokeStyle=pl.watered?'#29222b':'#533123';ctx.lineWidth=2.5;
      ctx.moveTo(-27,j+1);ctx.bezierCurveTo(-14,j+4,8,j-3,28,j);ctx.stroke();
      ctx.beginPath();ctx.strokeStyle=pl.watered?'#a673585f':'#d9a268a0';ctx.lineWidth=1.25;
      ctx.moveTo(-28,j+4);ctx.bezierCurveTo(-12,j+6,8,j,25,j+2);ctx.stroke();
    }
    for(let i=0;i<24;i++){
      const rx=-26+(i*23+pl.x)%54,ry=-19+(i*7+pl.y)%41;
      ell(rx,ry,.7+i%3,1.05,i%2?'#f0bd8278':'#3c2e3088',.35);
    }
    if(!has(0,1))for(let n=0;n<3;n++)VitralFinish.stone(ctx,-29+20*n,23,17,6,(n+pl.x)%13,false);
    if(!has(-1,0))for(let n=0;n<3;n++)VitralFinish.stone(ctx,-32,-19+14*n,5.5,10,(n+pl.y)%9,false);
    if(!pl.crop&&Math.hypot(player.x-pl.x,player.y-pl.y)<36){
      ctx.strokeStyle='#ffdd87';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(...outline[0]);outline.slice(1).forEach(q=>ctx.lineTo(...q));ctx.closePath();ctx.stroke();
    }
    if(pl.watered){ell(-18,1,2.6,1.5,'#aee2df');ell(16,-11,2,1.2,'#aee2df');}
    window.ValeSignature?.tileEdge(ctx,0,0,pl.watered?'wetSoil':'soil',58,46);
    }
    if(layer==='ground'||!pl.crop){ctx.restore();return;}
    const S=pl.stage,n=S===0?2:3;
    for(let i=0;i<n;i++){
      const x=-14+i*14,y=5+(i===1?4:0),h=8+S*5+(i%2)*3;
      ell(x-4,y-2,6+S,2.5+S*.7,'#42823b',.46);ell(x+5,y-5,7+S,3.5+S*.5,'#78a845',-.50);
      ctx.strokeStyle='#5d873e';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+2,y-h/2,x,y-h);ctx.stroke();
      if(S>=1){ell(x-4,y-h*.65,6.7,3.8,'#82b545',.4);ell(x+4,y-h*.8,6,3.5,'#bad663',-.4);}
      if(S<2)continue;
      if(pl.crop==='morango'){
        poly([[x-4,y-h-1],[x+4,y-h-1],[x+5,y-h+4],[x,y-h+10],[x-5,y-h+4]],'#f8493f');
        poly([[x-4,y-h-1],[x-1,y-h-1],[x-2,y-h+6],[x-4,y-h+3]],'#ff9070');
        ell(x-2,y-h+3,1.3,1.3,'#ffd4a1');ell(x+2,y-h+5,1,1,'#ffe49c');
        if(S===3&&i===1)VitralFinish.bloom(ctx,x+5,y-h+8,.34,1);
      }else if(pl.crop==='abobora'){
        ell(x,y-4,9,7,'#b85b32');ell(x-3,y-5,5,6,'#ed963e');ell(x+2,y-5,5,6,'#f9b854');ell(x,y-11,1.8,2.4,'#77954f');
      }else{
        for(let j=0;j<5;j++)ell(x+Math.cos(j*1.26)*4,y-h+Math.sin(j*1.26)*3,3.8,3,'#d7b3ee');
        ell(x,y-h,2.4,2.4,'#fff1a4');
      }
    }
    if(S===3&&Math.hypot(player.x-pl.x,player.y-pl.y)<104){
      const a=11+Math.sin(tGlobal*2.5+pl.x)*3;
      poly([[21,-39],[24,-a-16],[31,-28],[24,-25],[21,-18],[19,-25],[13,-28],[19,-a-16]],'#fff0a4');
    }
    ctx.restore();
  }
  let prev;
  function open(){
    prev=document.activeElement;
    $('shopPanel').classList.add('farm-shop');$('shopTitle').textContent='Vendinha da Lina';
    $('shopQuote').textContent='Venda a colheita, escolha sementes e ganhe espaço para plantar.';
    $('shopPanel').style.display='block';render();$('shopClose').focus();
  }
  const btn=(act,word,n,disabled)=>'<button class="buyBtn" data-act="'+act+'"'+(disabled?' disabled':'')+'>'+word+' <b>'+n+'</b></button>';
  function render(action){
    $('shopCoins').textContent=coins+' moedas  ·  '+plots.length+' canteiros';
    $('shopBody').innerHTML='<div class="farm-head"><span>SEMENTES & COLHEITAS</span><small>Plante, regue uma vez e colha.</small></div>'+
      Object.entries(CROPS).map(([key,c],i)=>'<section class="crop-card"><div class="farm-crop-icon crop-'+i+'" aria-hidden="true">'+['●','◆','✿'][i]+'</div><div class="crop-info"><b>'+c.name+'</b><small>'+seeds[key]+' sementes · '+harvest[key]+' na cesta · '+[14,25,19][i]+' s</small></div><div class="farm-actions">'+btn('buySeed:'+key,'Comprar semente',c.seedPrice,coins<c.seedPrice)+btn('sellCrop:'+key,'Vender colheita',harvest[key]*c.sell,!harvest[key])+'</div></section>').join('')+
      Object.entries(ValeWaters.fish).filter(([id])=>ValeField.stock[id]).map(([id,f])=>'<section class="farm-upgrade"><div><b>'+f.name+'</b><small>'+ValeField.stock[id]+' na cesta · '+f.price+' moedas por peixe</small></div>'+btn('sellFish:'+id,'Vender',f.price*ValeField.stock[id],false)+'</section>').join('')+
      ValeFieldModel.names.slice(1,6).map((name,i)=>{
        const tier=i+1,cost=ValeTerrain.prices[tier],open=farmTier>=tier;
        return '<section class="farm-upgrade"><div><b>'+name+'</b><small>'+(open?'Liberado para editar':tier>farmTier+1?'Desbloqueie a área anterior.':'Novo terreno livre: não inclui canteiros prontos.')+'</small></div>'+btn('growFarm:'+tier,open?'Aberto':'Expandir',open?'✓':cost,open||tier!==farmTier+1||coins<cost)+'</section>';
      }).join('');
    $('shopBody').querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>shopAction(b.dataset.act));
    if(action){const b=[...$('shopBody').querySelectorAll('[data-act]')].find(x=>x.dataset.act===action);(b&&!b.disabled?b:$('shopClose')).focus({preventScroll:true});}
  }
  $('shopClose').addEventListener('click',()=>{if(prev?.isConnected)prev.focus({preventScroll:true});prev=null;});
  const quick=$('quickSeed');
  quick.addEventListener('click',()=>{audio();cycleSeed();});
  function syncSeed(){
    quick.hidden=!(state==='play'&&scene==='world'&&!panelOpen&&!dialogOpen&&player.y>1955&&player.y<3040&&player.x>65&&player.x<905);
    const label='Semente: '+CROPS[selectedSeed].name+' ×'+seeds[selectedSeed];
    if(quick.textContent!==label)quick.textContent=label;
  }
  window.ValeFarm={nearStand,ground,stand,prepareGround,plot,open,render,syncSeed};
})();
