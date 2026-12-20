const A=require('node:assert/strict'),fs=require('node:fs'),V=require('../../vale-do-aconchego/mill-pond');
A(V.basin.every(([x,y])=>x>=130&&x<=240&&y>=208&&y<=226));
const H=fs.readFileSync('vale-do-aconchego/index.html','utf8'),v=fs.readFileSync('vale-do-aconchego/vitral.js','utf8'),l=fs.readFileSync('vale-do-aconchego/landscape.js','utf8');
A.match(H,/mill-pond.js/);A(!H.includes('mill-flow.js'));A(v.includes("'./assets/'+key+'.webp'"));
A(!v.includes('ValeMill?.building'));A(!l.includes('ValeMill?.water'));
const raw=fs.readFileSync('vale-do-aconchego/assets/mill.webp'),hash=require('node:crypto').createHash('sha256').update(raw).digest('hex');
A.equal(hash,'472919b8bfce59f9c4f8bff36c74e47e000376c2a2108cab99acd046e51a5d15');
console.log('Arte original do moinho intacta; apenas a água da bacia recebe animação.');
