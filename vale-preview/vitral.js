/* Vitral Vivo: art and map adapter; gameplay and legacy save parser remain in index.html. */
(() => {
  const images={};
  for(const key of ['cottage','mill','tree','portal','lamp','crystals','hero-front','hero-side','hero-back','luna-front','luna-side','luna-back','gota','folha','guardiao','bram','lina','teo','flora','rui','asinha']){
    const img=new Image();
    // Hero sprites are read by Canvas pixel filters; request CORS before src.
    if(/^(hero|luna)-/.test(key))img.crossOrigin='anonymous';
    img.src='./assets/'+key+'.webp';images[key]=img;
  }
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const loaded=k=>images[k]?.complete&&images[k].naturalWidth>0;
  const draw=(c,k,x,y,w,h,flip=false)=>{
    if(!loaded(k))return false;
    const image=images[k];w=w||h*image.width/image.height;
    if(flip){c.save();c.translate(x,y);c.scale(-1,1);c.drawImage(image,-w/2,-h,w,h);c.restore();}
    else c.drawImage(image,x-w/2,y-h,w,h);
    return true;
  };
  const shadow=(c,x,y,w,h)=>{c.fillStyle='rgba(23,43,27,.24)';c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill();};
  const pts=(c,p,color)=>{c.fillStyle=color;c.beginPath();c.moveTo(...p[0]);for(let i=1;i<p.length;i++)c.lineTo(...p[i]);c.closePath();c.fill();};
  const visible=(x,y,r=180)=>x>-r&&y>-r&&x<VWg+r&&y<VHg+r;
  const fac=[];
  let rand=3803;
  function f(){rand=(rand*16807)%2147483647;return rand/2147483647;}
  for(let i=0;i<282;i++){
    const x=35+f()*2360,y=22+f()*1760,h=18+f()*92,w=20+f()*117;
    fac.push({x,y,h,w,a:f(),color:['#a1b96436','#496c3725','#d5cd712c','#afc86e37'][i%4]});
  }
  function facets(ox,oy){
    for(const t of fac){const x=t.x-ox,y=t.y-oy;if(!visible(x,y,140))continue;
      pts(ctx,[[x,y],[x+t.w*.57,y-t.h*.65],[x+t.w,y-t.h*.22],[x+t.w*.68,y+t.h*.27],[x+t.w*.22,y+t.h*.6]],t.color);
    }
  }
  const river=[[697,714],[740,716],[835,693],[942,709],[1054,703],[1170,690],[1290,698],[1400,667],[1520,664],[1640,682],[1760,687],[1880,657],[2000,672],[2140,642],[2310,650],[2500,635]];
  const center=x=>{
    for(let i=1;i<river.length;i++)if(x<=river[i][0]){
      let [a,b]=river[i-1],[c,d]=river[i];return b+(d-b)*Math.max(0,(x-a)/(c-a));
    }return 635;
  };
  const leftBridge=1148,rightBridge=1262;
  function riverCollision(e){
    if(e.x<697||e.x>=leftBridge&&e.x<=rightBridge||scene!=='world')return;
    const c=center(e.x),w=34+(e===player?9:2);
    if(Math.abs(e.y-c)<w)e.y=c+(e.y<c?-w:w);
  }
  function landmarks(ox,oy){
    if(640-oy<VHg+110&&770-oy>-85){
      const edges=w=>river.map(([x,y])=>[x-ox,y-oy-w]).concat(river.slice().reverse().map(([x,y])=>[x-ox,y-oy+w]));
      pts(ctx,edges(42),'#b9bd80');pts(ctx,edges(35),'#187897');pts(ctx,edges(30),'#238fb1');
      for(let i=1;i<river.length;i++){
        const [ax,ay]=river[i-1],[bx,by]=river[i];const x=ax-ox,y=ay-oy,u=bx-ox,v=by-oy;
        pts(ctx,[[x,y-25],[u,v-26],[u-15,v+18]],i%2?'#49b8cb':'#60c8d0');
        pts(ctx,[[x+7,y+24],[u-15,v+18],[u,v+25]],i%2?'#2086a8':'#166981');
        ctx.strokeStyle='#a0e6df88';ctx.lineWidth=2;ctx.beginPath();
        const n=4*Math.sin(tGlobal*(reduce.matches?0:1.1)+i);
        ctx.moveTo(x+19+n,y+8);ctx.lineTo(x+45+n,y+5);ctx.stroke();
      }
      const x=1205-ox,y=center(1205)-oy;
      shadow(ctx,x+8,y+21,86,64);
      const deck=[[-62,-55],[-45,-66],[43,-66],[61,-55],[63,58],[52,67],[-53,67],[-63,57]];
      pts(ctx,deck.map(([a,b])=>[x+a,y+b+8]),'#867166');
      pts(ctx,deck.map(([a,b])=>[x+a,y+b]),'#b69c79');
      ctx.save();ctx.beginPath();deck.forEach(([a,b],i)=>i?ctx.lineTo(x+a,y+b):ctx.moveTo(x+a,y+b));ctx.closePath();ctx.clip();
      for(let row=0;row<8;row++)for(let j=-2;j<3;j++){
        const xx=x+j*24+(row%2)*10-12,yy=y-68+row*17;
        pts(ctx,[[xx,yy],[xx+22,yy],[xx+23,yy+14],[xx+1,yy+15]],['#f0dab4','#e5c69b','#f7e4be','#dcb488'][(row+Math.abs(j))%4]);
        pts(ctx,[[xx,yy],[xx+22,yy],[xx+22,yy+2],[xx,yy+2]],'#fff4d6aa');
      }
      ctx.restore();
      for(const a of [-57,53]){
        ctx.fillStyle='#b99979';rr(ctx,x+a-4,y-60,12,122,4);ctx.fill();
        ctx.fillStyle='#f8e2b2';rr(ctx,x+a-4,y-61,10,120,3);ctx.fill();
        for(const b of [-61,-7,51]){
          pts(ctx,[[x+a-8,y+b-3],[x+a+12,y+b-3],[x+a+12,y+b+14],[x+a-8,y+b+15]],'#b49174');
          pts(ctx,[[x+a-8,y+b-3],[x+a+12,y+b-3],[x+a+7,y+b-9],[x+a-4,y+b-9]],'#f8dfb4');
          pts(ctx,[[x+a+1,y+b],[x+a+4,y+b+4],[x+a+1,y+b+9],[x+a-2,y+b+4]],'#c98c46');
        }
      }
    }
    const x=arena.x-ox,y=arena.y-oy-145;
    if(visible(x,y,260)){
      const R=arena.r;
      ctx.beginPath();ctx.arc(x,y+145,R-7,0,7);ctx.fillStyle='#374f76';ctx.fill();
      ctx.strokeStyle='#e0bc78';ctx.lineWidth=4;ctx.stroke();
      for(let i=0;i<12;i++){
        let a=i*Math.PI/6,xx=x+Math.cos(a)*(R-31),yy=y+145+Math.sin(a)*(R-31);
        pts(ctx,[[xx-9,yy],[xx,yy-13],[xx+9,yy],[xx,yy+13]],'#c5e3d1');
      }
      ctx.beginPath();ctx.arc(x,y+145,93,0,7);ctx.strokeStyle='#79c7c9';ctx.lineWidth=2;ctx.stroke();
      draw(ctx,'portal',x,y+2,155,164);draw(ctx,'crystals',x-170,y+160,67,59);draw(ctx,'crystals',x+170,y+160,67,59);
      const tx=x,ty=y+311; if(!boss.dead&&!boss.awake)nameTag(tx,ty,'RUÍNA DO VITRAL','#c9fbf7');
    }
  }
  function house(h,ox,oy){
    const x=h.x+h.w/2-ox,y=h.y+h.h-oy;
    if(!visible(x,y,300))return true;
    if(h.player&&window.ValeLandscape?.farmhouse(h,ox,oy))return true;
    if(h.sign==='Casa do Rui'&&window.ValeLandscape?.ruiCabin(h,ox,oy))return true;
    const k=h.sign==='Moinho do Vale'?'mill':'cottage';
    if(!loaded(k))return false;
    shadow(ctx,x+6,y+5,h.w*.47,13);
    ctx.save();if(h.ruin)ctx.filter='saturate(.44) brightness(.82)';
    else if(h.player)ctx.filter='hue-rotate(-12deg)';
    else if(h.sign?.includes('Flora'))ctx.filter='hue-rotate(15deg)';
    else if(h.sign?.includes('Téo'))ctx.filter='hue-rotate(-35deg)';
    else if(h.sign?.includes('Cida'))ctx.filter='saturate(.72) hue-rotate(27deg)';
    draw(ctx,k,x,y,h.w*(h.spriteW||1.22),h.h*(h.spriteH||1.45));
    ctx.restore();
    if(!h.ruin)window.ValleyGlass?.facade(ctx,k,x,y,h.w*(h.spriteW||1.22),h.h*(h.spriteH||1.45));
    if(k==='mill')window.ValeMillPond?.draw(ctx,x,y,h.w*(h.spriteW||1.22),h.h*(h.spriteH||1.45),reduce.matches?null:tGlobal);
    nameTag(x,y+13,h.sign||'', '#fdf0c9');
    return true;
  }
  function luminHouse(h,ox,oy){
    if(!loaded('cottage'))return false;
    ctx.save();ctx.filter='hue-rotate(27deg) saturate(.80)';
    draw(ctx,'cottage',h.x+h.w/2-ox,h.y+h.h-oy,h.w*1.05,h.h*1.54);
    ctx.restore();return true;
  }
  function tree(tr,ox,oy){
    const x=tr.x-ox,y=tr.y-oy,s=tr.s;
    if(!visible(x,y,180))return true;
    if(!loaded('tree'))return false;
    shadow(ctx,x+6,y,46*s,13*s);
    const k=reduce.matches?0:window.ValeLife?.wind(tGlobal,tr.x)||0;
    ctx.save();ctx.translate(x,y);ctx.transform(1,0,k,1,0,0);
    draw(ctx,'tree',0,0,138*s,160*s,tr.hue>.5);
    ctx.restore();
    return true;
  }
  const dyed=new Map();
  const palettes=['#2563eb','#3a825f','#874d91','#b64a42','#326e80'];
  function cloth(src,col,key){
    const n=palettes.indexOf(col);
    if(n<=0)return src;
    const tag=key+n;
    if(dyed.has(tag))return dyed.get(tag);
    const tile=document.createElement('canvas');tile.width=src.width;tile.height=src.height;
    const g=tile.getContext('2d',{willReadFrequently:true});g.drawImage(src,0,0);
    const pixels=g.getImageData(0,0,tile.width,tile.height);
    const data=pixels.data, targets=[[0,0,0],[58,145,92],[150,77,176],[193,61,67],[53,132,155]];
    const h=targets[n];
    for(let i=0;i<data.length;i+=4){
      const [r,gg,b]=[data[i],data[i+1],data[i+2]];
      // Recolour blue cloth and shield enamel, not skin, outlines, trim, or the cyan gem.
      const bSat=Math.min((b-r)/85,(b-gg-5)/42);
      if(data[i+3]>12&&b>58&&bSat>.19){
        const f=Math.min(.94,bSat),tone=b/158;
        for(let j=0;j<3;j++)data[i+j]=data[i+j]*(1-f)+Math.min(255,h[j]*tone)*f;
      }
    }
    g.putImageData(pixels,0,0);dyed.set(tag,tile);return tile;
  }
  function rig(c,art,w,h,o,pose,opt={}){
    const side=pose==='side',back=pose==='back',mirror=o.dir==='left';
    if(mirror)c.scale(-1,1);
    if(!o.moving||reduce.matches||o.dashing){c.drawImage(art,-w/2,-h,w,h);return;}
    const cut=Math.round(art.height*(opt.cut||.812));
    const upper=cut/art.height*h,leg=h-upper;
    const signed=side?1:back?-1:1, phase=o.walk||0;
    const feet=[ValeAction.foot(phase,side?leg*1.58:leg*.48,0),ValeAction.foot(phase,side?leg*1.58:leg*.48,1)];
    const sway=side?0:Math.sin(phase)*w*.016;
    function lower(i,f){
      const split=side?art.width:Math.round(art.width*.5),sx=side?0:i?split:0,sw=side?art.width:i?art.width-split:split;
      const xx=-w/2+w*sx/art.width;
      const ww=w*sw/art.width;
      const lift=f.lift*leg*(side?.30:.24), along=f.along*signed;
      const x=side?along+(i===0?-w*.025:w*.028):sway+(i===0?-1:1)*f.lift*.8;
      const y=side?-lift:along-lift;
      c.save();
      if(side&&i===0)c.filter='brightness(.77) saturate(.82)';
      // A fixed boot pivot travels with the swing. No stretching a complete pose.
      const pivot=xx+ww*.52;
      c.translate(x+pivot,y);c.rotate(side?((f.lift*.21-.08)*Math.sign(f.along||1)):0);
      c.drawImage(art,sx,cut-8,sw,art.height-cut+8,xx-pivot,-leg-8*h/art.height,ww,leg+8*h/art.height);
      c.restore();
      // Joint overlap is kept under the hem of the static tunic.
      const joint=side?w*.06:xx+ww*.53;
      if(side&&Math.abs(x)>4){
        c.strokeStyle=i===0?'#493840':'#695647';c.lineWidth=Math.max(2,leg*.52);c.lineCap='round';c.beginPath();
        c.moveTo(joint,-leg-5);c.quadraticCurveTo(joint+x*.55,-leg+y*.2,joint+x*.77,-leg+y*.52+3);c.stroke();
      }
    }
    if(side){lower(0,feet[0]);lower(1,feet[1]);}
    else{const f0=feet[0].along*signed,f1=feet[1].along*signed;if(f0<f1){lower(0,feet[0]);lower(1,feet[1]);}else{lower(1,feet[1]);lower(0,feet[0]);}}
    const drop=.55*Math.cos(phase*2);
    c.drawImage(art,0,0,art.width,cut+5,-w/2+sway,-h+drop,w,upper+5*h/art.height);
  }
  function hero(c,x,y,s,o){
    if(!o||o.elder||!o.sword)return false;
    const hero=o.gender==='menina'?'luna':'hero';
    const pose=o.dir==='up'?'back':o.dir==='left'||o.dir==='right'?'side':'front';
    const key=hero+'-'+pose;
    if(!loaded(key))return false;
    if(o.avatarPreview||!window.ValeSignature?.heroShadow(c,x,y,s))shadow(c,x,y,23*s,5.6*s);
    const cls=o.previewClass===undefined?window.ValeClasses?.id:o.previewClass;
    const painted=cloth(images[key],o.outfit,key), nativeRole=cls&&window.ValeClassArt;
    const gear=window.ValeWardrobeParts,parts=o.equip?.parts,attire=gear?.style(parts,cls)||cls;
    const body=nativeRole?nativeRole.base(painted,key,cls,pose!=='back'||!!o.cast&&o.cast.visualKind!=='stride',o.outfit,!!o.cast&&o.cast.visualKind!=='stride',attire):painted;
    const art=gear&&parts?gear.tint(body,key,parts):body;
    // The original arm slices receive the same appearance before their existing
    // joint animation. Shoes and trousers travel with the existing gait rig.
    const limbSource=gear&&parts?gear.tint(painted,key,parts):painted;
    const frontKey=hero+'-front';
    const frontSource=nativeRole&&cls==='ranger'&&pose==='side'&&o.cast&&loaded(frontKey)?cloth(images[frontKey],o.outfit,frontKey):null;
    const opposite=frontSource&&gear&&parts?gear.tint(frontSource,frontKey,parts):frontSource;
    const h=(o.avatarPreview?102:109)*s,w=h*art.width/art.height;
    const motion=o.cast&&ValeAction.motion(o.cast.name,o.cast.elapsed);
    const movingArt=motion&&!nativeRole&&ValeArms.layer(art,key);
    c.save();c.translate(x,y);
    if(o.hurt)c.globalAlpha=.72;
    if(o.dashing){c.scale(1.045,.955);c.rotate(o.dir==='left'?-.07:o.dir==='right'?.07:0);}
    if(motion&&!nativeRole&&!reduce.matches&&pose==='side')c.rotate((o.dir==='left'?-.095:.095)*motion.lift);
    if(movingArt&&pose==='back'){
      c.save();ValeArms.draw(c,movingArt,w,h,o.cast,pose,false);c.restore();
    }
    if(nativeRole)nativeRole.paint(c,w,h,o,key,cls,'rear',limbSource,opposite);
    c.save();
    rig(c,movingArt?.base||art,w,h,o,pose,{cut:hero==='luna'?(pose==='side'?.836:.824):pose==='side'?.839:.819});
    c.restore();
    if(movingArt&&pose!=='back'){
      c.save();if(o.dir==='left')c.scale(-1,1);
      ValeArms.draw(c,movingArt,w,h,o.cast,pose,true);c.restore();
    }
    if(nativeRole)nativeRole.paint(c,w,h,o,key,cls,'front',limbSource,opposite);
    gear?.drawHeadwear(c,w,h,o,pose);
    c.restore();return true;
  }
  function slime(s,ox,oy){
    if(s.type!=='agua'&&s.type!=='folha')return false;
    const x=s.x-ox,y=s.y-oy,k=s.type==='agua'?'gota':'folha',sz=(s.scale||1);
    if(!visible(x,y))return true;
    if(!loaded(k))return false;
    shadow(ctx,x,y,20*sz,6*sz);
    const hop=reduce.matches?0:Math.abs(Math.sin(s.hop))*9;
    draw(ctx,k,x,y-hop,undefined,47*sz);
    if(s.hp<s.maxHp){
      ctx.fillStyle='#213547';rr(ctx,x-22,y-54*sz,44,5,2);ctx.fill();
      ctx.fillStyle='#fc986f';rr(ctx,x-22,y-54*sz,Math.max(1,44*s.hp/s.maxHp),5,2);ctx.fill();
    }
    if(s.rarity)nameTag(x,y-61*sz,RARITIES[s.rarity].name+' · Nv. '+s.level,'#e2f6eb');
    return true;
  }
  function friend(a,ox,oy){
    if(a.type!=='agua')return false;
    const x=a.x-ox,y=a.y-oy;
    if(!visible(x,y))return true;
    if(!loaded('gota')||!Number.isFinite(x+y))return false;
    shadow(ctx,x,y,14,5);
    draw(ctx,'gota',x,y-(reduce.matches?0:Math.abs(Math.sin(tGlobal*3))*4),undefined,39*(a.scale||1));
    return true;
  }
  function boss(s,ox,oy){
    const x=s.x-ox,y=s.y-oy;
    if(!visible(x,y,240))return true;
    if(!loaded('guardiao'))return false;
    shadow(ctx,x,y,61,17);
    ctx.save();if(!s.awake)ctx.globalAlpha=.77;if(s.flash>0)ctx.filter='brightness(1.45)';
    draw(ctx,'guardiao',x,y-(reduce.matches?0:Math.abs(Math.sin(s.walk))*4),undefined,158);ctx.restore();return true;
  }
  function npc(name,n,ox,oy){
    const k=name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    if(!loaded(k))return false;const x=n.x-ox,y=n.y-oy;
    if(!visible(x,y))return true;
    const height=k==='asinha'?54:101;
    shadow(ctx,x,y,Math.min(22,height*.20),5.4);
    const art=images[k],w=height*art.width/art.height;
    if(k==='asinha'){draw(ctx,k,x,y-(reduce.matches?0:Math.sin(tGlobal*4)*4),null,height,n.dir==='left');}
    else {
      ctx.save();ctx.translate(x,y);
      // NPC art holds a single three-quarter view; no switching to a reversed front while walking.
      rig(ctx,art,w,height,{dir:n.face<0?'left':'right',moving:n.moving,walk:n.walk},'front',{cut:.849});
      ctx.restore();
    }
    if(k==='asinha')nameTag(x,y-66,'Asinha · entregador','#ffe9a0');
    return true;
  }
  let lastObjective;
  function syncObjective(){const k=[flags.talked,flags.planted,flags.watered,flags.harvested,flags.sold,farmTier,boss.dead,window.VitralBuild?.hasIrrigator()].join();if(k!==lastObjective){lastObjective=k;updateObjective();}}
  window.VitralArt={luminHouse,npc,syncObjective,facets,landmarks,riverCollision,house,tree,hero,slime,friend,boss};
})();

