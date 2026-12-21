(() => {
 let key='', layer;
 function shape(g,p,c){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill();}
 function ln(g,p,c,w){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=c;g.lineWidth=w;g.stroke();}
 function rect(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h);}
 function circle(g,x,y,r,c){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill();}
 function arch(g,x,y,w,h,r){
  g.beginPath();g.moveTo(x,y+h);g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+w/2,y);
  g.quadraticCurveTo(x+w,y,x+w,y+r);g.lineTo(x+w,y+h);g.closePath();
 }
 function make(wall,floor){
  layer=document.createElement('canvas');layer.width=620;layer.height=980;
  const g=layer.getContext('2d');
  const w=g.createLinearGradient(0,0,0,300);w.addColorStop(0,'#eee4c4');w.addColorStop(.7,wall);w.addColorStop(1,'#4e6472');
  rect(g,0,0,620,300,w);rect(g,0,300,620,680,floor);
  // Slate wainscot and structural timber, same ochre and indigo as the outdoor cottage.
  rect(g,0,222,620,72,'#284a55');rect(g,0,225,620,3,'#86a49a');
  for(let x=6;x<620;x+=32){rect(g,x,228,28,54,'#406876');rect(g,x+1,229,2,52,'#668c89');}
  for(const x of [7,204,414,589]){
    rect(g,x,13,23,277,'#725137');rect(g,x+2,16,4,269,'#b08954');rect(g,x+18,13,4,275,'#573b2d');
  }
  rect(g,0,3,620,21,'#542f26');rect(g,0,24,620,9,'#bd925c');
  for(let j=0;j<3;j++)for(let i=0;i<16;i++){
    const x=8+i*42+(j%2)*19,y=40+j*53;rect(g,x,y,20+((i+j)%3)*5,2,'#d0ae8146');rect(g,x-2,y+4,12,1,'#f7efce80');
  }
  for(let y=301,row=0;y<985;y+=34,row++){
    for(let i=-1;i<6;i++){const x=i*155+((row*43)%139),t=['#f0b67938','#351f222e','#e8cc904f','#943c2f35'][(i+row+5)%4];rect(g,x,y,154,33,t);
      rect(g,x+2,y+1,151,2,'#f9d89950');rect(g,x+2,y+32,151,1,'#3f2c3c88');
      ln(g,[[x+8,y+12],[x+30,y+10],[x+47,y+12],[x+68,y+10],[x+101,y+9]],'#e2b68848',1.4);
      ln(g,[[x+18,y+23],[x+51,y+21],[x+90,y+22],[x+124,y+19]],'#734f3d58',1.2);
      circle(g,x+5,y+7,1.7,'#44354289');circle(g,x+148,y+26,1.7,'#44354289');
    }
  }
  const shade=g.createLinearGradient(0,286,0,448);shade.addColorStop(0,'#171f3b8f');shade.addColorStop(1,'#171f3b00');rect(g,0,294,620,158,shade);
  rect(g,0,282,620,13,'#593f36');rect(g,0,282,620,3,'#e5b586');
  const sunlight=g.createLinearGradient(109,256,221,652);sunlight.addColorStop(0,'#fff1ba91');sunlight.addColorStop(1,'#ffefaf00');
  shape(g,[[69,281],[157,281],[278,622],[114,609]],sunlight);
  shape(g,[[90,304],[96,304],[158,496],[152,494]],'#8a674c32');
  shape(g,[[104,357],[131,356],[150,369],[109,371]],'#96705440');
  // Leaded blue and amber window, not a flat picture rectangle.
  arch(g,42,65,141,148,55);g.fillStyle='#614537';g.fill();
  arch(g,48,70,129,136,51);g.fillStyle='#e0b876';g.fill();
  g.save();arch(g,57,79,111,119,42);g.clip();
  rect(g,56,77,116,124,'#51a8cc');
  shape(g,[[57,119],[79,82],[112,86],[111,134]],'#9adbd0');
  shape(g,[[114,84],[156,96],[168,138],[114,135]],'#307db0');
  shape(g,[[56,182],[92,149],[117,176],[170,139],[174,203],[55,203]],'#356c78');
  shape(g,[[57,195],[111,172],[143,182],[168,162],[171,208],[57,206]],'#649b72');
  shape(g,[[113,110],[136,137],[113,163],[90,137]],'#f7cf79');shape(g,[[113,110],[113,163],[90,137]],'#fff0aa');
  for(const p of [[[113,78],[113,109]],[[113,163],[113,201]],[[55,137],[90,137]],[[136,137],[171,137]],[[90,137],[113,110],[136,137],[113,163],[90,137]]])ln(g,p,'#34536b',4);
  g.restore();rect(g,39,206,149,10,'#b58453');rect(g,43,215,141,4,'#614537');
  // Warm fireplace: fitted stone wedges, mantle, opening.
  arch(g,232,110,158,181,41);g.fillStyle='#606074';g.fill();
  for(let j=0;j<6;j++)for(let i=0;i<4;i++){
    const x=234+i*38+(j%2)*5,y=112+j*27;if(j===0&&(i===0||i===3))continue;
    shape(g,[[x,y],[x+31,y-2],[x+35,y+6],[x+33,y+23],[x+4,y+22]],['#b8a3a1','#c4af9a','#d0b6a1','#9d8991'][(i+j)%4]);
    ln(g,[[x+3,y+2],[x+29,y]],'#ecceb283',1.5);
  }
  arch(g,267,185,84,99,39);g.fillStyle='#34242e';g.fill();rect(g,259,279,100,8,'#d3af8b');
  rect(g,223,106,176,13,'#513945');rect(g,222,106,177,4,'#d9ac7f');
  // Tapestry woven with the same crystal crest as the town standards.
  rect(g,447,77,139,8,'#976338');circle(g,449,81,7,'#dfb762');circle(g,583,81,7,'#dfb762');
  shape(g,[[457,87],[574,87],[574,207],[515,235],[457,207]],'#622e40');
  shape(g,[[462,89],[569,89],[569,204],[515,228],[462,204]],'#285878');
  ln(g,[[468,96],[468,199],[515,218],[562,199],[562,95]],'#e5b36b',3);
  shape(g,[[515,113],[544,153],[515,190],[486,153]],'#70b7bb');
  shape(g,[[515,114],[515,189],[486,153]],'#e2d197');
  shape(g,[[515,130],[533,153],[515,174],[498,153]],'#fff0a6');
  for(const x of [189,428]){rect(g,x-9,167,18,33,'#694e3d');rect(g,x-5,170,10,19,'#edd090');circle(g,x,179,3,'#fff6c9');}
  shape(g,[[257,905],[363,905],[385,979],[235,979]],'#342e45');
  shape(g,[[265,912],[355,912],[369,967],[249,967]],'#406e78');
  ln(g,[[255,963],[365,963],[352,918],[269,918],[255,963]],'#dbb36c',2.5);
  shape(g,[[310,920],[328,940],[310,961],[292,940]],'#d4af6b');
  shape(g,[[310,925],[317,940],[310,954],[303,940]],'#85c7c4');
 }
 function draw(g,wall,floor,time){
   if(!layer||key!==wall+floor){make(wall,floor);key=wall+floor;}
   g.drawImage(layer,0,0);
   const f=1+.15*Math.sin(time*8),light=g.createRadialGradient(310,271,2,310,271,89);
   light.addColorStop(0,'#ffb15c70');light.addColorStop(1,'#ffb15c00');rect(g,221,181,178,180,light);
   ln(g,[[284,275],[331,263]],'#724a36',9);ln(g,[[291,264],[331,275]],'#986843',7);
   shape(g,[[285,268],[289,250],[302,245],[308,268-53*f],[316,251],[325,243],[335,265],[319,277],[297,275]],'#e8864d');
   shape(g,[[298,269],[306,251],[310,267-34*f],[319,254],[324,271],[311,277]],'#ffdf8b');
   for(let i=0;i<4;i++){const t=(time*.7+i*.28)%1;circle(g,301+i*6+Math.sin(t*4+i)*6,255-t*36,1.5,'#ffd180'+Math.floor((1-t)*180).toString(16).padStart(2,'0'));}
 }
 window.ValeCabin={draw};
})();
