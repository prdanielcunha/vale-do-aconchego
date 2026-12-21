const assert=require('node:assert/strict');
const C=require('../signature-art.js');
const good={id:'a',slot:'mainHand',rig:'kael-v1',status:'approved',visibility:'visible',hands:2,views:Object.fromEntries(C.views.map(v=>[v,{src:v+'.png',anchor:[.5,1],width:20,height:60}]))};
const tests=[
 ['opt in',()=>C.enabledFromSearch('?vitral=signature')],
 ['off by default',()=>!C.enabledFromSearch('')],
 ['invalid flag',()=>!C.enabledFromSearch('?vitral=signaturex')],
 ['left not mirrored',()=>C.directionView('left')==='left'],
 ['back',()=>C.directionView('up')==='back'],
 ['complete rig',()=>C.validatePiece(good,'kael-v1').length===0],
 ['missing views',()=>C.validatePiece({...good,views:{front:good.views.front}},'kael-v1').length===3],
 ['candidate rejected',()=>C.validatePiece({...good,status:'candidate'},'kael-v1').length===1],
 ['wrong rig rejected',()=>C.validatePiece(good,'luna-v1').length===1],
 ['two handed',()=>C.resolvePieces([good,{...good,id:'b',slot:'offHand'}],'kael-v1','right').rejected.length===1],
 ['duplicate slots',()=>C.resolvePieces([good,good],'kael-v1','right').rejected.length===1],
 ['anchor',()=>C.placement(good.views.front,[100,200],2).y===80],
 ['invalid anchor',()=>C.placement({...good.views.front,anchor:[2,1]},[100,200])===null],
 ['tree candidates disabled',()=>C.treeVariant(123,456)===null],
 ['grid 64 x 54',()=>C.GRID.dx===64&&C.GRID.dy===54],
 ['grid origin',()=>C.GRID.origin.join(',')==='58,35'],
 ['distinct soil palettes',()=>C.terrainEdgeColors.soil[0]!==C.terrainEdgeColors.wetSoil[0]]
];for(const [name,fn] of tests)assert.equal(fn(),true,name);
console.log(tests.length+' signature tests passed');
