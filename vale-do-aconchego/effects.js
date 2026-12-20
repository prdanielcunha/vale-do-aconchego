/* World-anchored effects, with a quieter reduced-motion mode. */
(() => {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const life={dash:.34,petals:.59,bubble:.30,splash:.49,heal:.73};
  const effects=[];
  function begin(kind,x,y,vec){
    if(!life[kind])return;
    if(effects.length===18)effects.shift();
    effects.push({kind,x,y,age:0,dir:vec||{x:0,y:1},tail:[]});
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
  function draw(ox,oy){
    for(const e of effects){
      const p=e.age/life[e.kind],a=1-p;
      const x=e.x-ox,y=e.y-oy;
      if(x<-260||x>VWg+260||y<-260||y>VHg+260)continue;
      ctx.save();
      switch(e.kind){
        case 'petals':{
          const r=reduced.matches?162:52+120*Math.sin(p*Math.PI*.5);
          ring(x,y,r,'#ffc4de',a*.91,3,p<.25?[]:[18,9]);
          ring(x,y,Math.max(4,r-14),'#e17ca8',a*.62,2);
          ctx.globalAlpha=a*.95;
          for(let i=0;i<(reduced.matches?5:22);i++){
            const ang=i*Math.PI*2/22+p*.38,range=r*(.56+((i*11)%7)/22);
            shard(x+Math.cos(ang)*range,y+Math.sin(ang)*range*.70-i%3*5,3+(i%4),i%3?'#ffb2d4':'#fff1d6',ang);
          }
          break;
        }
        case 'bubble':
          ring(x+17*e.dir.x,y+17*e.dir.y,14+p*29,'#ccf9ff',a*.9,3);
          break;
        case 'splash':
          ring(x,y,14+78*p,'#81d9f9',a,3);ring(x,y,9+49*p,'#e2fbff',a*.7,2);
          ctx.globalAlpha=a;
          for(let i=0;i<(reduced.matches?2:10);i++){
            const ang=i*.628,r=p*(41+i%3*9);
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
    if(prj.kind==='arrow'||prj.kind==='magic')return false;
    const d=Math.hypot(prj.vx,prj.vy)||1,dx=prj.vx/d,dy=prj.vy/d;
    ctx.save();
    if(!reduced.matches)for(let i=6;i>0;i--){
      const ox=x-dx*i*8,oy=y-dy*i*8,side=Math.sin(tGlobal*14+i)*i;
      ctx.fillStyle=i%2?'#9defef':'#64c7ef';ctx.globalAlpha=.54-i*.062;
      oval(ox-dy*side,oy+dx*side,13-i,9-i*.65);ctx.fill();
    }
    ctx.globalAlpha=1;
    const grad=ctx.createRadialGradient(x-6,y-8,2,x,y,24);grad.addColorStop(0,'#edfff8');grad.addColorStop(.48,'#8ce6f9');grad.addColorStop(1,'#176da3aa');
    ctx.fillStyle=grad;oval(x,y,21,18);ctx.fill();
    ctx.strokeStyle='#b6f7ff';ctx.lineWidth=2.6;ctx.stroke();
    shard(x-7,y-8,4,'#ffffff',.35);ctx.restore();
    return true;
  }
  window.ValeFX={begin,tick,draw,projectile};
})();
