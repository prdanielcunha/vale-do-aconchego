/* Pedreira das Ruínas: short gathering loop independent of weapons and class. */
(() => {
 const veins=[
    {id:'leste',x:1264,y:893,t:'pedra',n:3},
    {id:'fenda',x:1345,y:928,t:'pedra',n:3},
    {id:'cristal',x:1419,y:874,t:'cristal',n:2},
    {id:'quartzo',x:1531,y:971,t:'cristal',n:2}
 ];
 let spent={};
 const foundry={x:1430,y:1050};
 const near=p=>Math.hypot(player.x-p.x,player.y-p.y);
 const remaining=v=>Math.max(0,v.n-(spent[v.id]?.day===day?spent[v.id].hits:0));
 function target(){
   if(scene!=='world')return null;
   const nearest=veins.filter(v=>near(v)<=78).sort((a,b)=>near(a)-near(b))[0];
   if(nearest)return {v:nearest,label:remaining(nearest)?'Minerar '+(nearest.t==='pedra'?'pedra':'cristal')+' · '+remaining(nearest)+' golpes':'Veio vazio · volta amanhã'};
   return near(foundry)<84?{label:'Bancada da pedreira · lapidar cristais'}:null;
 }
 function use(){
   const item=target();if(!item)return false;
   if(!item.v){
     if(mats.cristal<3||mats.pedra<2){toast('Lapidar: leve 3 cristais e 2 pedras. Você recebe 2 essências.',2550);return true;}
     mats.cristal-=3;mats.pedra-=2;essence+=2;gameSound('stone');burst(foundry.x,foundry.y-14,'#b6faff',10);
     toast('Cristais lapidados · +2 essências',2160);updateHUD();return true;
   }
   const v=item.v,n=remaining(v);
   if(!n){toast('O veio se recompõe depois de dormir.',1900);return true;}
   if(energy<3){toast('Você precisa de 3 de energia para minerar.',1950);return true;}
   energy-=3;spent[v.id]={day,hits:v.n-n+1};
   const mate=followingFriends().some(f=>(f.role==='pedra'||f.type==='musgo'||f.type==='ambar')&&f.satiety>=35);
   const yieldCount=(v.t==='pedra'?2:1)+(mate&&n===1?1:0);
   mats[v.t]+=yieldCount;gainXp(v.t==='pedra'?2:4,true);gameSound('stone');
   burst(v.x,v.y-16,v.t==='pedra'?'#e7cc9b':'#86edff',8);floater(v.x,v.y-49,'+'+yieldCount+' '+v.t,'#e9faff',16);updateHUD();return true;
 }
 function shape(g,points,shade){g.fillStyle=shade;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();}
 function draw(list,ox,oy){
   for(const v of veins.concat(foundry)){
    const x=v.x-ox,y=v.y-oy;if(x< -82||y< -82||x>VWg+82||y>VHg+82)continue;
    list.push({y:v.y,f(){
      const g=ctx;g.save();g.translate(x,y);
      g.fillStyle='#17362966';g.beginPath();g.ellipse(0,3,30,9,0,0,Math.PI*2);g.fill();
      if(v===foundry){
        shape(g,[[-27,-38],[24,-38],[30,-25],[25,-18],[-25,-18]],'#b88357');
        shape(g,[[-25,-18],[25,-18],[25,1],[17,1],[15,-10],[-16,-10],[-18,1],[-25,1]],'#72513c');
        shape(g,[[-16,-44],[1,-47],[4,-40],[15,-39],[15,-35],[-13,-35]],'#4e445a');
        shape(g,[[12,-54],[18,-58],[21,-50],[15,-45]],'#6be5e0');
      }else{
        const h=remaining(v)>0?38:16;
        shape(g,[[-25,-6],[-17,-h+9],[-1,-h],[19,-h+6],[27,-5],[14,4],[-10,5]],'#534b60');
        shape(g,[[-17,-h+9],[-1,-h],[19,-h+6],[7,-h*.35],[-11,-h*.44]],'#a49baa');
        shape(g,[[7,-h*.35],[19,-h+6],[27,-5],[14,4]],'#77718a');
        if(remaining(v)&&v.t==='cristal')for(const [a,b,k] of [[-11,-19,1],[3,-24,1.1],[14,-13,.74]]){
          g.save();g.translate(a,b);g.scale(k,k);shape(g,[[-4,1],[-6,-9],[0,-21],[7,-12],[8,0],[1,8]],'#21869f');shape(g,[[0,-21],[7,-12],[2,-4],[-6,-9]],'#b9fff2');shape(g,[[2,-4],[8,0],[1,8]],'#5dd9ef');g.restore();
        }
      }
      g.restore();
    }});
   }
 }
 function load(input){
   spent={};for(const v of veins){const q=input?.[v.id];if(q&&Number.isInteger(q.day)&&Number.isInteger(q.hits)&&q.day>0&&q.hits>=0&&q.hits<=v.n)spent[v.id]={day:q.day,hits:q.hits};}
 }
 window.ValeQuarry={veins,foundry,target,use,draw,pack:()=>spent,load};
})();
