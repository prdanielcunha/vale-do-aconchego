/* Original small Vitral item drawings. Canvas output; no external assets. */
(function(root){
'use strict';
const colors={vida:'#dc526b',mana:'#4a9ce9',energia:'#edb844',resistencia:'#55c8b8',experiencia:'#a778da',vento:'#a9dcdf',morango:'#d94e64',abobora:'#df9949',flor:'#b185e0',cristal:'#74ced4',essence:'#c78cf1',essenceAurora:'#efc974',skillStones:'#8dc5ed'};
function render(canvas,id){
 const g=canvas.getContext('2d');if(!g)return false;
 canvas.width=64;canvas.height=64;const edge='#302637',light='#fff0c1';
 const P=(pts,c,stroke=edge,w=2)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.lineJoin='round';g.stroke();}};
 const E=(x,y,rx,ry,c,stroke=edge)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=c;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=2;g.stroke();}};
 const L=(pts,c,w=2)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke();};
 const key=id.split(':').at(-1),col=colors[key]||'#b6a2d5';
 function crystal(c){P([[32,6],[48,22],[43,45],[32,57],[19,45],[15,22]],c);P([[32,7],[32,57],[19,45],[15,22]],'#ffffff42',null);P([[32,7],[48,22],[32,31]],light,null);L([[32,31],[43,45]],'#252b5066');}
 if(id.startsWith('potion:')){
  P([[24,8],[40,8],[40,14],[24,14]],'#b88957');P([[25,14],[39,14],[39,24],[48,30],[51,45],[44,56],[20,56],[13,45],[16,30],[25,24]],'#b8e3eb');
  P([[17,37],[25,34],[39,37],[47,33],[49,45],[42,53],[22,53],[15,45]],col,null);
  L([[20,33],[22,27],[28,24]],'#fff7db',3);L([[42,46],[38,51]],'#fff2cd99',2);
 }else if(id.startsWith('seed:')){
  P([[16,12],[47,12],[51,53],[13,53]],'#c09b65');P([[18,17],[45,17],[47,45],[17,45]],'#e6cb93',null);
  E(32,32,7,10,col);L([[32,28],[37,22]],'#5e8b50',3);
 }else if(id==='crop:morango'){
  P([[19,21],[29,17],[35,20],[45,18],[50,28],[45,43],[32,55],[20,45],[13,30]],col);
  P([[20,20],[25,10],[31,17],[37,9],[44,19],[34,24],[25,23]],'#6caa62');for(const [x,y] of [[23,29],[36,30],[29,40],[39,42],[19,36]])E(x,y,1.5,2,light,null);
 }else if(id==='crop:abobora'){
  for(const x of [21,32,43])E(x,36,13,18,x===32?'#efb14d':'#c87c38');P([[29,18],[29,8],[36,9],[35,19]],'#688f53');P([[32,25],[38,33],[32,41],[26,33]],'#ffe296',null);
 }else if(id==='crop:flor'){
  L([[31,55],[32,27]],'#658e59',5);for(let j=0;j<5;j++)E(32+Math.cos(j*1.256)*11,25+Math.sin(j*1.256)*11,9,9,col);E(32,25,7,7,'#f0c85d');
 }else if(id.startsWith('fish:')){
  P([[17,30],[8,18],[8,47],[17,37],[32,48],[49,41],[56,31],[49,20],[32,17]],'#6db6be');P([[19,30],[33,18],[45,21],[38,31]],'#c4e5d6',null);E(48,29,2.5,2.5,edge,null);L([[31,21],[35,30],[31,44]],'#4a798e');
 }else if(id==='mat:madeira'){
  P([[11,42],[43,13],[55,21],[54,32],[23,55]],'#94643c');E(18,47,9,9,'#d7ab71');E(18,47,5,5,'#a57547',null);L([[24,39],[47,19]],'#e0ad75',3);
 }else if(id==='mat:pedra'){
  P([[9,41],[18,23],[35,14],[49,26],[56,43],[39,54],[18,51]],'#8795a4');P([[18,23],[35,14],[49,26],[30,32],[9,41]],'#c7c6b7',null);P([[30,32],[49,26],[56,43],[39,54]],'#667589',null);
 }else if(id==='mat:tecido'||id==='mat:couro'){
  P([[13,21],[24,13],[47,17],[53,29],[42,39],[47,52],[24,55],[11,45],[16,34]],key==='tecido'?'#aa8fbd':'#a36f4d');L([[19,25],[41,21],[45,30],[25,34]],'#e0c4b2',2);L([[17,45],[36,49]],'#674d61',2);
 }else if(id==='mat:fioDourado'){
  P([[20,12],[44,12],[44,19],[40,19],[40,45],[46,48],[46,54],[18,54],[18,48],[24,45],[24,19],[20,19]],'#e5b85d');
  for(let y=22;y<46;y+=5)L([[24,y],[40,y+2]],'#9d6b36',2);
 }else if(id.startsWith('mat:')||['essence','essenceAurora','skillStones'].includes(id)){crystal(col);}
 else if(id.startsWith('gear:')){
  if(/espada|adaga/i.test(key)){
    P([[15,49],[20,42],[27,47],[20,57]],'#92714f');P([[18,40],[29,29],[35,35],[24,46]],'#d9ac61');
    P([[27,32],[46,10],[55,8],[53,18],[35,39]],/quartzo|cristal/i.test(key)?'#a7a2e9':'#c4d8df');L([[31,33],[49,13]],light,2);
  }else if(/arco/i.test(key)){
    g.beginPath();g.moveTo(17,8);g.quadraticCurveTo(66,30,17,56);g.strokeStyle=edge;g.lineWidth=8;g.stroke();g.strokeStyle=key==='arcoFloresta'?'#78a96d':'#ba8455';g.lineWidth=5;g.stroke();L([[17,8],[17,56]],light);L([[12,33],[51,21]],'#d1af79',3);P([[51,21],[42,20],[46,28]],'#d7e5d5');
  }else if(/cajado|martelo|enxada/i.test(key)){
    L([[15,54],[43,17]],edge,8);L([[15,54],[43,17]],'#b98750',5);
    if(/cajado/i.test(key)){P([[40,5],[53,12],[53,25],[43,31],[34,21],[34,13]],key==='cajadoAurora'?'#f1cc65':'#8bcace');P([[40,5],[43,31],[34,21],[34,13]],'#fff2b57a',null);}
    else P([[32,7],[52,17],[47,29],[26,19]],'#a9bcc9');
  }else if(/chapeu|capuz|elmo|coroa|capacete/i.test(key)){
    E(32,43,24,7,'#9b7d52');P([[14,40],[18,16],[32,9],[46,16],[50,40]],/cavaleiro|cristal/i.test(key)?'#9eacc7':/capuz/i.test(key)?'#628f65':'#d1ac65');L([[19,23],[31,16],[43,23]],'#f8dda2',2);
  }else{
    P([[23,12],[29,17],[35,17],[41,12],[55,25],[47,36],[42,32],[43,53],[21,53],[22,32],[17,36],[9,25]],/manto|cristal/i.test(key)?'#8e77bd':/floresta/i.test(key)?'#5e9568':/aurora/i.test(key)?'#d4a853':/cavaleiro/i.test(key)?'#93a8b8':'#a57854');
    P([[29,17],[32,28],[35,17],[42,31],[40,44],[23,44],[22,30]],'#f0d89b44',null);L([[22,47],[42,47]],'#edc77c',3);
  }
 }else return false;
 return true;
}
root.ValeItemIcons={render};
})(typeof window==='object'?window:this);
