/* World-anchored wind for painted vegetation; sprite poses cached once. */
(function(root){
 const modes=9;
 const flowerColors=[['#f8ead7','#fff8e6'],['#a87bc5','#d4acf4'],['#f49ca6','#ffc4bb'],['#ecc267','#ffdf91']];
 function drift(t,x,y){
   return Math.sin(t*1.9-x*.010+y*.003)*.69+Math.sin(t*3.35-x*.018-y*.008)*.22;
 }
 function pose(t,x,y,still=false){return still?4:Math.max(0,Math.min(8,Math.round(4+4*drift(t,x,y))));}
 function drawPose(g,seed,index,kind){
   const move=(index-4)/4, count=kind===1?10:11;
   const ellipse=(x,y,sx,sy,a,col)=>{g.beginPath();g.ellipse(x,y,sx,sy,a,0,Math.PI*2);g.fillStyle=col;g.fill();};
   for(let j=0;j<count;j++){
     const z=j*2.399+seed,x=Math.cos(z)*(8+j*2),y=Math.sin(z)*(4+j),h=7+j%4*3.7;
     const bend=move*(2.5+ h*.31)*(j%4===1?.75:1),fx=x+2+bend,fy=y-h;
     g.strokeStyle=j%2?'#517c43':'#416d42';g.lineWidth=1.45;g.lineCap='round';
     g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+1+bend*.34,y-h*.56,fx,fy);g.stroke();
     ellipse(x-3+bend*.37,y-4,5.2,2,-.41+bend*.022,'#658f47');
     ellipse(x+3+bend*.60,y-7,4.9,1.85,.54+bend*.025,'#9fba61');
     if(kind===0&&j<9){
       const colors=flowerColors[(seed+j)%flowerColors.length];
       for(let k=0;k<5;k++){
        const a=k*Math.PI*2/5+move*.30;
        ellipse(fx+3.1*Math.cos(a),fy+2.75*Math.sin(a),2.6,2.25,a,colors[k%2]);
       }
       ellipse(fx,fy,1.6,1.45,0,j%2?'#edb454':'#f2da8f');
     }else{
       ellipse(fx-.9,fy+.2,3.1,1.2,-.64,'#c1d678');
     }
   }
 }
 function create(doc){
   const sprites=new Map(), crowns=new WeakMap();
   return {
    cache(seed,frame,kind){
     const key=seed+'/'+frame+'/'+kind;if(sprites.has(key))return sprites.get(key);
     const s=doc.createElement('canvas');s.width=72;s.height=59;
     const ctx=s.getContext('2d');ctx.translate(36,39);drawPose(ctx,seed,frame,kind);
     sprites.set(key,s);return s;
    },
    tree(g,src,x,y,w,h,t,worldX,worldY,still){
      const frame=pose(t,worldX,worldY,still);
      if(frame===4){g.drawImage(src,x-w/2,y-h,w,h);return;}
      let poses=crowns.get(src);if(!poses){poses=new Map();crowns.set(src,poses);}
      const pad=6,W=144,H=Math.round(W*src.height/src.width);
      if(!poses.has(frame)){
        const c=doc.createElement('canvas');c.width=W+2*pad;c.height=H;
        const cg=c.getContext('2d'),moving=(frame-4)/4;
        for(let yy=0;yy<H;yy+=2){
          const r=yy/H;
          const k=Math.max(0,1-r/.68);
          const displacement=k*k*moving*5;
          const hh=Math.min(2,H-yy);
          cg.drawImage(src,0,r*src.height,src.width,hh*src.height/H,pad+displacement,yy,W,hh);
        }
        poses.set(frame,c);
      }
      g.drawImage(poses.get(frame),x-w/2-pad*w/W,y-h,w*(1+2*pad/W),h);
    },
    draw(g,patches,ox,oy,w,h,t,still){
      for(const [x,y,seed,kind=0] of patches){
       if(x<ox-42||x>ox+w+42||y<oy-29||y>oy+h+43)continue;
       const f=pose(t,x,y,still);
       g.drawImage(this.cache(seed,f,kind),x-ox-36,y-oy-39);
      }
    }
   };
 }
 const api={drift,pose,create,modes};
 if(typeof module==='object'&&module.exports)module.exports=api;else root.ValeFlora=api;
})(typeof window==='object'?window:globalThis);
