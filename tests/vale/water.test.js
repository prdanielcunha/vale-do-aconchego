const A=require('node:assert/strict'),V=require('../../vale-do-aconchego/water-model'),T=require('../../vale-do-aconchego/terrain-config'),M=require('../../vale-do-aconchego/field-model');
A(V.waterAt(V.lake.x,V.lake.y)); A(!V.impassable(261,2470));A(V.impassable(291,2470));
const Y=1900, X=T.riverX(Y);
A(V.impassable(X,Y)); A(V.sweep(X-120,Y,X+120,Y)[0]<X);
A(V.sweep(830,1284,1130,1284)[0]>1125);
A(V.sweep(625,2435,625,2614)[1]>2610);
A(V.sweep(712,2440,712,2630)[1]<2535);
A(V.sweep(1205,618,1205,780)[1]>775);
A(V.sweep(940,620,940,810)[1]<700);
A(!V.impassable(...V.nearestDry(V.lake.x,V.lake.y)));
A(!M.allowed(...M.cell(630,2522),5));
A(V.waterAt(400,2539)&&V.waterAt(740,2520)&&V.waterAt(1042,2514));
const [a,b]=V.spots;
A(V.shoal(a,1)); A(!V.shoal(a,5));
for(const good of [true,false])for(const roll of [0,.54,.8,.981]){
  A(a.stock.includes(V.catchFish(a,good,()=>roll)));A(b.stock.includes(V.catchFish(b,good,()=>roll)));
}
console.log('Water blocks traversals, two river bridges and a creek bridge are usable, decks support feet, fish stay in habitat.');
