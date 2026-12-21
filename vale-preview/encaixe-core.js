
(function(root){
'use strict';
const views=['front','right','back','left'];
const labels={front:'Frente',right:'Direita',back:'Costas',left:'Esquerda'};
const presets={
 base:{label:'Base neutra',fit:{}},
 mixed:{label:'Misto',fit:{shoulderL:'placa',chest:'placa',wrist:'couro',glove:'couro',legs:'couro',boots:'couro',main:'sword',off:'shield'}},
 guard:{label:'Guardião',fit:{shoulderL:'placa',shoulderR:'placa',chest:'placa',wrist:'placa',glove:'placa',legs:'couro',boots:'placa',main:'sword',off:'shield'}},
 mage:{label:'Mago',fit:{shoulderL:'tecido',shoulderR:'tecido',chest:'tecido',wrist:'tecido',glove:'tecido',legs:'tecido',boots:'tecido',main:'arcane',off:'book'}},
 ranger:{label:'Patrulheiro',fit:{shoulderL:'couro',chest:'couro',wrist:'couro',glove:'couro',legs:'couro',boots:'couro',main:'root'}}
};
const slots=['shoulderL','shoulderR','chest','wrist','glove','legs','boots','main','off'];
const hands={sword:1,arcane:1,root:2,hoe:2};
const names={shoulderL:'Ombro esquerdo',shoulderR:'Ombro direito',chest:'Peitoral',wrist:'Braçadeiras',glove:'Luvas',legs:'Calça',boots:'Botas',main:'Mão principal',off:'Mão secundária',placa:'Placa azul',couro:'Couro verde',tecido:'Tecido arcano',sword:'Espada',arcane:'Cajado arcano',root:'Cajado longo de raiz',hoe:'Enxada',shield:'Escudo',book:'Grimório aberto'};
const options=Object.fromEntries(slots.map(s=>[s,s==='main'?Object.keys(hands):s==='off'?['shield','book']:s==='legs'?['couro','tecido']:['placa','couro','tecido']]));
function resolve(input={}){
 const fit={};for(const s of slots){if(options[s].includes(input[s]))fit[s]=input[s];}
 if(hands[fit.main]===2)delete fit.off;
 return fit;
}
function swap(fit,slot,val){
 const old=resolve(fit);if(!slots.includes(slot))return old;
 if(!val){delete old[slot];return old;}
 if(!options[slot].includes(val))return old;
 if(slot==='off'&&hands[old.main]===2)return old;
 return resolve({...old,[slot]:val});
}
function sprite(nullSafe,id,view){
 const key=id+'-'+(view==='left'?'right':view);
 const dim=nullSafe?.bases[key],mirror=view==='left';
 return dim?{key,width:dim[0],height:dim[1],mirror}:null;
}
// Hand identity is independent of which side of the screen the anatomy appears on.
function handSide(view){
 return {front:{main:'west',off:'east',near:'both'},right:{main:'west',off:'east',near:'main'},back:{main:'east',off:'west',near:'both'},left:{main:'east',off:'west',near:'off'}}[view];
}
const api={views,labels,presets,slots,options,hands,names,resolve,swap,sprite,handSide};
if(typeof module==='object'&&module.exports)module.exports=api;
if(root)root.ValeEncaixe=api;
})(typeof window==='object'?window:null);

