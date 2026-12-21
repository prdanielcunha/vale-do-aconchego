/* V7 continuation: original Luna identity used as reference for new hand-drawn-style
 * whole-character art. The original Kael manifest is not modified on disk.
 * Every added sequence is a candidate, never accepted by the production renderer. */
(function(m){
'use strict';
const file='assets/luna-guard-candidate.png';
const pose=(x,y,anchorX,anchorY)=>({file,x,y,w:627,h:627,anchorX,anchorY,bodyHeight:588});
const idle=pose(0,0,326,592),ready=pose(627,0,306,592),strike=pose(0,627,289,591),block=pose(627,627,288,590);
m.lunaPoses={idle,ready,strike,block};
const f=(tick,p)=>({...p,tick});
const sequence=(character,action,frames)=>({character,direction:'right',action,approved:false,review:{},frames});
m.sequences.push(
 sequence('luna','motion.sword.short.stab',[f(0,idle),f(6,ready),f(16,strike),f(25,ready),f(33,idle)]),
 sequence('luna','motion.sword.short.block',[f(0,idle),f(20,block),f(32,block),f(42,idle)])
);
// Both subjects visibly carry a sword AND a shield in the illustrated block.
// Register the shield motion as a separate reviewed-candidate source so the
// class skill aliases can use the actual shield grip and an independent clock.
for(const character of ['kael','luna']){
 const source=m.sequences.find(s=>s.character===character&&s.action==='motion.sword.short.block');
 m.sequences.push(sequence(character,'motion.shield.block',source.frames.map(x=>({...x}))));
}
m.reuse=m.reuse||[];
for(const character of ['kael','luna'])for(const action of ['guard.petals','guard.heal']){
 m.reuse.push({character,direction:'right',source:'motion.shield.block',action,approved:false,review:{}});
}
})(window.VitralCandidate);
