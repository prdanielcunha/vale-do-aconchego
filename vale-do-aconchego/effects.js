/* World-anchored effects, with a quieter reduced-motion mode. */
(() => {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const life={dash:.34,petals:.59,bubble:.30,splash:.49,heal:.73,origin:.22,blade:.25,shield:.34,dagger:.28,'guard-taunt':.62,'guard-ward':.72,'arcane-pulse':.75,'arcane-barrier':.84,'nature-circle':.86,'nature-heal':.83,smoke:.55,stride:.55,impact:.21,work:.56};
  const effects=[];
  function begin(kind,x,y,vec,data){
    if(!life[kind])return;
    if(effects.length===18)effects.shift();
    effects.push({kind,x,y,age:0,dir:vec||{x:0,y:1},tail:[],data:data||{}});
  }
  function socket(x,y,dir,kind){
    const off=kind==='arrow'?23:kind==='magic'?25:17;
    return {x:x+dir.x*off,y:y+dir.y*off, z:kind==='magic'?52:kind==='arrow'?43:49};
  }
  const tones={nature:'#a8f6b5',arcane:'#e0b2ff',arrow:'#f8d79e',magic:'#e4b8ff',bubble:'#a5edff',heal:'#ffdc81',petals:'#ffc0dc',blade:'#ffe1a7',plant:'#c8e896',water:'#a6eaff',harvest:'#ffd58d'};
  function shot(kind,src,dir,speed,life,dmg){
    return {x:src.x,y:src.y,z:src.z,vx:dir.x*speed,vy:dir.y*speed,life,kind,dmg,origin:src};
  }
  function tick(dt){
    for(let i=effects.length-1;i>=0;i--){
      const e=effects[i];e.age+=dt;
      if(scene!=='world'||e.age>=life[e.kind])effects.splice(i,1);
      else if(e.kind==='dash'&&player.dashT>0&&!reduced.matches){
        if(!e.tail.length||Math.hypot(player.x-e.tail.at(-1).x,player.y-e.tail.at(-1).y)>10)e.tail.push({x:player.x,y:player.y});
        if(e.tail.length>8)e.tail.shift();
      }
    }
  }
  function oval(x,y,rx,ry){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);}
  function ring(x,y,r,color,a,w,dash=[]){
    ctx.save();ctx.globalAlpha=a;ctx.strokeStyle=color;ctx.lineWidth=w;ctx.setLineDash(dash);
    oval(x,y,r,Math.max(2,r*.70));ctx.stroke();ctx.restore();
  }
  function shard(x,y,n,col,angle){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.fillStyle=col;
    ctx.beginPath();ctx.moveTo(0,-n);ctx.quadraticCurveTo(n*1.26,0,0,n);ctx.quadraticCurveTo(-n*1.26,0,0,-n);ctx.fill();ctx.restore();
  }
  function rayLimit(e,angle,max){
    const rays=e.data.rays;if(!rays?.length)return max;
    const position=((angle/(Math.PI*2)%1+1)%1)*rays.length;
    return max*Math.min(rays[Math.floor(position)],rays[Math.ceil(position)%rays.length]);
  }
  function wave(e,x,y,r,max,color,alpha,width){
    ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.lineWidth=width;
    ctx.beginPath();
    for(let i=0;i<=64;i++){
      const ang=i*Math.PI/32,k=Math.min(r,rayLimit(e,ang,max));
      const u=x+Math.cos(ang)*k,v=y+Math.sin(ang)*k;
      i?ctx.lineTo(u,v):ctx.moveTo(u,v);
    }
    ctx.stroke();ctx.restore();
  }
  // Shared class-specific projectile artwork. The gallery uses the same
  // function as the map: round arcane crystal or living seed/leaf energy.
  function spellOrb(g,x,y,theme,variant,time=0,size=20,alpha=1){
    const nature=theme==='nature',c=nature?'#92f4a5':'#d9a0ff',rim=nature?'#2eac79':'#ab66e6';
    const r=size*(variant==='orb'?1.33:variant==='thread'?1.04:1);
    g.save();g.translate(x,y);g.globalAlpha=alpha;
    const halo=g.createRadialGradient(0,0,1,0,0,r*1.65);
    halo.addColorStop(0,nature?'#f4ffe3':'#fff0ff');halo.addColorStop(.35,c);halo.addColorStop(1,rim+'00');
    g.fillStyle=halo;g.beginPath();g.arc(0,0,r*1.65,0,Math.PI*2);g.fill();
    g.strokeStyle=rim;g.lineWidth=2;
    g.beginPath();g.ellipse(0,0,r*.82,r*.78,0,0,Math.PI*2);g.stroke();
    if(nature){
      for(let i=0;i<5;i++){
        g.save();g.rotate(i*Math.PI*2/5+time*3);g.fillStyle=i%2?'#bffad1':'#6edb9d';
        g.beginPath();g.moveTo(0,-3);g.quadraticCurveTo(-r*.65,-r*.5,0,-r*1.02);g.quadraticCurveTo(r*.65,-r*.5,0,-3);g.fill();
        g.strokeStyle='#e6ffcb';g.lineWidth=1.2;g.beginPath();g.moveTo(0,-5);g.lineTo(0,-r*.82);g.stroke();g.restore();
      }
      g.fillStyle='#fff3ad';g.beginPath();g.arc(0,0,r*.25,0,Math.PI*2);g.fill();
    }else{
      g.rotate(time*2.8);g.fillStyle='#f2d5ff';g.strokeStyle='#fff7ff';g.lineWidth=1.8;
      g.beginPath();g.moveTo(0,-r*.73);g.lineTo(r*.52,-r*.08);g.lineTo(0,r*.73);g.lineTo(-r*.52,-r*.08);g.closePath();g.fill();g.stroke();
      g.strokeStyle='#c076e8';g.beginPath();g.moveTo(0,-r*.73);g.lineTo(0,r*.73);g.moveTo(-r*.52,-r*.08);g.lineTo(r*.52,-r*.08);g.stroke();
      for(let i=0;i<4;i++){g.save();g.rotate(i*Math.PI/2-time*5);g.fillStyle='#fff1ff';g.fillRect(-2,-r*1.12,4,4);g.restore();}
    }
    g.restore();
  }
  function spellField(g,x,y,theme,variant,p,radius,alpha=1){
    const nature=theme==='nature',c=nature?'#aaf6be':'#e0b1ff';
    const r=Math.max(7,radius*(.32+.68*p));
    g.save();g.translate(x,y);g.globalAlpha=alpha;g.strokeStyle=c;g.lineWidth=variant==='barrier'?3.5:2.4;
    for(let j=0;j<2;j++){g.beginPath();g.ellipse(0,0,r-j*5,Math.max(2,(r-j*5)*.37),0,0,Math.PI*2);g.stroke();}
    for(let i=0;i<8;i++){
      const angle=i*Math.PI/4+p*.8,xx=Math.cos(angle)*r*.76,yy=Math.sin(angle)*r*.31-13*p;
      g.save();g.translate(xx,yy);g.rotate(angle);
      if(nature){g.fillStyle=i%2?'#b5e981':'#b3fae1';g.beginPath();g.moveTo(-7,0);g.quadraticCurveTo(0,-10,10,0);g.quadraticCurveTo(0,10,-7,0);g.fill();g.strokeStyle='#e3ffcb';g.lineWidth=1;g.beginPath();g.moveTo(-7,0);g.lineTo(7,0);g.stroke();}
      else{g.strokeStyle='#fff3ff';g.lineWidth=1.6;g.beginPath();g.moveTo(0,-8);g.lineTo(7,0);g.lineTo(0,8);g.lineTo(-7,0);g.closePath();g.stroke();}
      g.restore();
    }
    if(variant==='barrier'){
      g.strokeStyle=c;g.globalAlpha=alpha*.75;g.beginPath();g.ellipse(0,-radius*.58,r*.70,radius*.83,0,Math.PI,Math.PI*2);g.stroke();
    }
    g.restore();
  }
  function arrowArt(g,x,y,angle,precise=false){
    g.save();g.translate(x,y);g.rotate(angle);
    g.strokeStyle='#b58258';g.lineWidth=3;g.beginPath();g.moveTo(precise?-26:-19,0);g.lineTo(12,0);g.stroke();
    g.fillStyle='#f9e4af';g.beginPath();g.moveTo(21,0);g.lineTo(9,-5);g.lineTo(9,5);g.closePath();g.fill();
    g.fillStyle='#93c58e';g.beginPath();g.moveTo(-24,-5);g.lineTo(-13,-2);g.lineTo(-13,2);g.lineTo(-24,5);g.closePath();g.fill();g.restore();
  }
  function draw(ox,oy){
    for(const e of effects){
      const p=e.age/life[e.kind],a=1-p;
      const x=e.x-ox,y=e.y-oy;
      if(x<-260||x>VWg+260||y<-260||y>VHg+260)continue;
      ctx.save();
      switch(e.kind){
        case 'origin':{
          const c=tones[e.data.tint]||'#fff1bf', yy=y-(e.data.z??47);
          const d=e.dir;ctx.globalAlpha=a;
          const g=ctx.createRadialGradient(x,yy,2,x,yy,16+14*p);g.addColorStop(0,c);g.addColorStop(1,c+'00');
          ctx.fillStyle=g;oval(x,yy,16+14*p,16+14*p);ctx.fill();
          shard(x,yy,7+a*8,'#fff8df',.1+p);
          if(!reduced.matches&&e.data.tint!=='arcane'&&e.data.tint!=='nature'){
            ctx.strokeStyle=c;ctx.lineCap='round';ctx.lineWidth=2;
            ctx.beginPath();ctx.moveTo(x-d.x*5,yy-d.y*5);ctx.lineTo(x+d.x*(20+30*p),yy+d.y*(20+30*p));ctx.stroke();
          }
          break;
        }
        case 'impact':{
          const c=tones[e.data.tint]||'#fff1bf', yy=y-(e.data.z||0);
          ring(x,yy,8+29*p,c,a*.92,2.7);
          ctx.globalAlpha=a;
          for(let j=0;j<(reduced.matches?3:8);j++){
            const ang=j*Math.PI/4,r=7+33*p;
            shard(x+r*Math.cos(ang),yy+r*.72*Math.sin(ang),4+a*2,c,ang);
          }
          break;
        }
        case 'arcane-pulse':case 'nature-circle':{
          const nature=e.kind==='nature-circle',r=25+147*p;
          wave(e,x,y,r,175,nature?'#82e9af':'#d8a7ff',a*.88,4);
          spellField(ctx,x,y,nature?'nature':'arcane',nature?'circle':'pulse',p,Math.min(73,r),a);
          break;
        }
        case 'arcane-barrier':case 'nature-heal':{
          spellField(ctx,x,y,e.kind==='nature-heal'?'nature':'arcane',e.kind==='nature-heal'?'heal':'barrier',p,55,a);break;
        }
        case 'guard-taunt':case 'guard-ward':{
          const range=e.kind==='guard-taunt'?158:73,r=20+(range-20)*p;
          wave(e,x,y,r,range,'#f5d48a',a,4);wave(e,x,y,Math.max(4,r-13),range,'#fff1c2',a*.72,2);
          if(e.kind==='guard-ward'){ctx.globalAlpha=a;ctx.strokeStyle='#fff2bf';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(x,y-37,31+12*p,47+10*p,0,Math.PI,Math.PI*2);ctx.stroke();}
          break;
        }
        case 'smoke':case 'stride':{
          const c=e.kind==='smoke'?'#ac8abd':'#b3e792';ctx.globalAlpha=a*.45;
          for(let i=0;i<5;i++){ctx.fillStyle=c;oval(x+Math.cos(i*1.256)*p*32,y-15-Math.sin(i*1.256)*p*20,8+18*p,5+12*p);ctx.fill();}
          break;
        }
        case 'dagger':{
          const angle=Math.atan2(e.dir.y,e.dir.x);
          ctx.save();ctx.translate(x,y-35);ctx.rotate(angle);
          ctx.strokeStyle='#eac4ef';ctx.globalAlpha=a;ctx.lineCap='round';ctx.lineWidth=4;
          for(let j=0;j<2;j++){ctx.beginPath();ctx.moveTo(15,-12+j*22);ctx.quadraticCurveTo(43+p*24,-24+j*30,75+p*15,-5+j*12);ctx.stroke();}
          ctx.restore();break;
        }
        case 'shield':{
          // Expanding planar shock front, not a slashing arc. Obstructions
          // truncate each point using the same radial rays as the damage.
          const angle=Math.atan2(e.dir.y,e.dir.x),range=e.data.range||112;
          ctx.globalAlpha=a*.94;ctx.strokeStyle='#ffe4a1';ctx.lineWidth=4*(1-.55*p);
          for(let j=0;j<3;j++){
            ctx.beginPath();
            for(let i=0;i<=16;i++){
              const lateral=(i/16-.5)*1.3,ang=angle+lateral;
              const r=Math.min(rayLimit(e,ang,range),(28+(range-28)*p-j*11)/Math.max(.7,Math.cos(lateral)));
              if(r<0)continue;
              const anchor=e.data.anchor,advance=r-28;
              const xx=anchor?x+anchor.x+Math.cos(ang)*advance:x+Math.cos(ang)*r,yy=anchor?y+anchor.y+Math.sin(ang)*advance:y+Math.sin(ang)*r-31;
              i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);
            }
            ctx.stroke();
          }
          break;
        }
        case 'blade':{
          const angle=Math.atan2(e.dir.y,e.dir.x),from=angle-.91,tip=angle+.24+1.16*Math.sin(p*Math.PI*.52);
          const ray=ang=>{
            const rays=e.data.rays||[],idx=Math.round(((ang/(Math.PI*2)%1+1)%1)*rays.length)%rays.length;
            return rays[idx]??1;
          };
          ctx.translate(x,y-31);
          ctx.globalAlpha=a*.94;
          for(let j=0;j<2;j++){
            ctx.beginPath();
            const r=e.data.heavy?84:80;
            for(let k=0;k<=28;k++){
              const angle=from+(tip-from)*k/28,l=r*ray(angle)-(j?4:0);
              k===0?ctx.moveTo(Math.cos(angle)*l,Math.sin(angle)*l):ctx.lineTo(Math.cos(angle)*l,Math.sin(angle)*l);
            }
            ctx.lineWidth=(j?3:13)*(1-.64*p);ctx.lineCap='round';
            ctx.strokeStyle=j?'#fff8e2':'#d58a446c';ctx.stroke();
          }
          const reach=80*ray(tip);
          shard(Math.cos(tip)*reach,Math.sin(tip)*reach,4+a*5,'#fff7db',tip);
          break;
        }
        case 'work':{
          const q=e.data,dx=q.x-ox-x,dy=q.y-oy-y;
          const sx=x+dx*.22,sy=y+dy*.22-39,xx=sx+dx*.32,yy=sy+dy*.25;
          ctx.globalAlpha=Math.min(1,a*1.5);
          ctx.save();ctx.translate(xx,yy);ctx.rotate(.15+.65*p);
          ctx.fillStyle=q.tool==='water'?'#63aebb':q.tool==='plant'?'#d2af72':'#b48448';
          ctx.strokeStyle='#4d4540';ctx.lineWidth=1.9;
          ctx.beginPath();ctx.roundRect(-11,-8,23,16,4);ctx.fill();ctx.stroke();
          ctx.strokeStyle='#f3d8a0';ctx.beginPath();ctx.moveTo(-6,-8);ctx.quadraticCurveTo(-4,-21,8,-8);ctx.stroke();
          if(q.tool==='water'){ctx.fillStyle='#78bbcc';ctx.fillRect(9,-6,9,4);}
          ctx.restore();
          for(let i=0;i<6;i++){
            const j=(p*1.6+i/6)%1;
            if(p<.10)continue;
            shard(xx+(q.x-ox-xx)*j,yy+(q.y-oy-yy)*j-Math.sin(j*Math.PI)*11,2.3,tones[q.tool]||'#f6e0a3',0);
          }
          break;
        }
        case 'petals':{
          const r=reduced.matches?162:28+144*Math.sin(p*Math.PI*.5);
          wave(e,x,y,r,172,'#ffc6e1',a*.93,4);
          wave(e,x,y,Math.max(10,r-14),172,'#fff1d5',a*.82,2);
          ctx.globalAlpha=a*.95;
          for(let i=0;i<(reduced.matches?5:24);i++){
            const ang=i*Math.PI*2/24+p*.5,limit=rayLimit(e,ang,172),range=Math.min(limit,r*(.65+((i*11)%7)/19));
            if(range>12)shard(x+Math.cos(ang)*range,y+Math.sin(ang)*range-3-(i%3)*4,4+(i%4),i%3?'#ff95ca':'#fff6da',ang);
          }
          break;
        }
        case 'bubble':
          ring(x+17*e.dir.x,y+17*e.dir.y,14+p*29,'#ccf9ff',a*.9,3);
          break;
        case 'splash':
          wave(e,x,y,14+78*p,94,'#81d9f9',a,3);wave(e,x,y,9+49*p,94,'#e2fbff',a*.7,2);
          ctx.globalAlpha=a;
          for(let i=0;i<(reduced.matches?2:10);i++){
            const ang=i*.628,r=Math.min(rayLimit(e,ang,94),p*(41+i%3*9));
            shard(x+Math.cos(ang)*r,y+Math.sin(ang)*r*.63-Math.sin(p*Math.PI)*24,4,'#b3efff',ang);
          }
          break;
        case 'heal':{
          const r=24+61*Math.sin(Math.PI*.5*p);
          ring(x,y,r,'#ffec9c',a*.94,3);
          ring(x,y,Math.max(6,r-12),'#eaa34a',a*.7,2,[4,6]);
          ctx.globalAlpha=a*.85;ctx.strokeStyle='#fff0ac';ctx.lineWidth=2.5;
          for(let i=0;i<(reduced.matches?3:10);i++){
            const ang=i*.628,xx=x+Math.cos(ang)*r*.78,yy=y+Math.sin(ang)*r*.27-42*p;
            ctx.beginPath();ctx.moveTo(xx-4,yy);ctx.lineTo(xx+4,yy);ctx.moveTo(xx,yy-4);ctx.lineTo(xx,yy+4);ctx.stroke();
          }
          break;
        }
        case 'dash':
          ring(x,y,13+56*p,'#c7f2f3',a*.65,2);
          for(let j=0;j<e.tail.length;j++){
            const u=e.tail[j];ctx.globalAlpha=a*(.12+.47*j/e.tail.length);
            ctx.strokeStyle=j%2?'#dafaef':'#7fdcdc';ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();
            ctx.moveTo(u.x-ox-9*e.dir.y,u.y-oy-25+9*e.dir.x);
            ctx.lineTo(u.x-ox-44*e.dir.x-9*e.dir.y,u.y-oy-25-44*e.dir.y+9*e.dir.x);ctx.stroke();
          }
          break;
      }
      ctx.restore();
    }
  }
  function projectile(prj,x,y){
    const launchBlend=Math.max(0,1-((prj.visualStart??prj.life)-prj.life)/.14);
    x+=(prj.visualDX||0)*launchBlend;y+=(prj.visualDY||0)*launchBlend;

    const d=Math.hypot(prj.vx,prj.vy)||1,dx=prj.vx/d,dy=prj.vy/d;
    ctx.save();
    const tint=tones[prj.kind]||tones.bubble;
    if(!reduced.matches&&prj.kind!=='magic')for(let i=7;i>0;i--){
      const distance=Math.max(0,(prj.x-prj.origin.x)*dx+(prj.y-prj.origin.y)*dy);
      if(i*9>distance)continue;
      const ox=x-dx*i*9,oy=y-dy*i*9,side=prj.kind==='arrow'?0:Math.sin(tGlobal*16+i)*i*.75;
      ctx.fillStyle=tint;ctx.globalAlpha=.67-i*.073;
      oval(ox-dy*side,oy+dx*side,prj.kind==='arrow'?7:13-i,prj.kind==='arrow'?2:10-i*.7);ctx.fill();
    }
    if(prj.kind==='arrow'){
      ctx.globalAlpha=1;ctx.translate(x,y);ctx.rotate(Math.atan2(dy,dx));
      ctx.strokeStyle='#b58258';ctx.lineWidth=2.9;ctx.beginPath();ctx.moveTo(-18,0);ctx.lineTo(12,0);ctx.stroke();
      ctx.fillStyle='#ffe4a3';ctx.beginPath();ctx.moveTo(20,0);ctx.lineTo(9,-5);ctx.lineTo(10,5);ctx.closePath();ctx.fill();
      ctx.fillStyle='#b98853';ctx.beginPath();ctx.moveTo(-23,-5);ctx.lineTo(-15,-2);ctx.lineTo(-12,0);ctx.lineTo(-23,5);ctx.closePath();ctx.fill();
      ctx.restore();return true;
    }
    if(prj.kind==='magic'){
      spellOrb(ctx,x,y,prj.theme||'arcane',prj.variant||'spark',tGlobal,17,1);
      ctx.restore();return true;
    }
    ctx.globalAlpha=1;
    const grad=ctx.createRadialGradient(x-6,y-8,2,x,y,24);grad.addColorStop(0,'#edfff8');grad.addColorStop(.48,'#8ce6f9');grad.addColorStop(1,'#176da3aa');
    ctx.fillStyle=grad;oval(x,y,21,18);ctx.fill();
    ctx.strokeStyle='#b6f7ff';ctx.lineWidth=2.6;ctx.stroke();
    shard(x-7,y-8,4,'#ffffff',.35);ctx.restore();
    return true;
  }
  window.ValeFX={begin,tick,draw,projectile,socket,shot,spellOrb,spellField,arrowArt};
})();

