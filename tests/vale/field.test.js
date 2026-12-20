const A=require('node:assert/strict'), M=require('../../vale-do-aconchego/field-model'), T=require('../../vale-do-aconchego/terrain-config');
const can=(x,y,t=0)=>M.allowed(...M.cell(x,y),t);
A.equal(can(470,2033),true);A.equal(can(700,2120),false);A.equal(can(700,2120,2),true);
for(const pair of [[1320,1245],[978,1280],[420,1740],[1180,330],[1920,814],[235,2520],[365,2538]])A.equal(can(...pair,5),false);
A.equal(can(1574,2531),true);
for(let i=1;i<=5;i++)A(M.count(i)>M.count(i-1));
const taken=new Set();
for(const coords of T.plots(5)){
 const s=M.spot(...coords,taken);A(s);A(M.allowed(...s,5));A(!taken.has(s.join(',')));taken.add(s.join(','));
}
A.equal(taken.size,118);console.log('Protected map, buildable land, expansion and 118 crop migrations pass. Cells:',M.count(0),M.count(5));
