const A=require('node:assert/strict'),C=require('../../vale-do-aconchego/cover'),W=require('../../vale-do-aconchego/water-model'),M=require('../../vale-do-aconchego/field-model'),P=require('../../vale-do-aconchego/save-options'),X=require('../../vale-do-aconchego/action-core');
const data=new Map(),p=P.create({getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)});
A.deepEqual(p.read(),{minutes:2,muted:false,hud:'compact'});p.set({minutes:0});p.set({muted:true});
A.deepEqual(p.read(),{minutes:0,muted:true,hud:'compact'});A(!p.due(0,0,1e7));
p.set({minutes:5});A(!p.due(5,0,299999));A(p.due(5,0,300000));A.throws(()=>p.set({minutes:4}));
const dry=(x,y)=>x>=36&&x<=2364&&y>=46&&y<=3090&&!W.impassable(x,y);
for(const [x,y,w,h] of C.cliffs){
 const center=y-h*.37;
 A(C.inside(x,center));A(C.intercept(x,y+100,x,y-h*1.5));
 const point=C.nearest(x,center,16,dry);A(dry(...point));A(!C.inside(...point,16));
}
for(const [x,y] of C.stones){
 A(C.intercept(x-80,y,x+80,y));
 const q=C.sweep(x-80,y,x+80,y,14,dry);
 A(q[0]<x-20);A(!C.inside(...q,14));
}
const cross=C.sweep(830,1284,1120,1284,16,dry);A(cross[0]>1119);
const north=C.sweep(1200,1220,1200,540,16,dry);A(north[1]<541);
A(C.sweep(395,1585,395,1390,16,dry)[1]>=1539);
const rays=X.radial((...p)=>C.intercept(...p),1036-57,393,172);A(rays[0]<.22&&rays[20]>.99);
for(const [k,[duration,release]] of Object.entries(X.timing)){
 A(!X.motion(k,0).active);A(!X.motion(k,release-.01).active);A(X.motion(k,release).active);A(X.motion(k,duration).done);
}
console.log('Save settings, elapsed intervals, swept cliffs/rocks, migration, bridges, radial cover and action timing passed.');
