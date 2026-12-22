/* Vitral Vivo: approved frontal class artwork in the actual game's renderer.
 * The full-resolution source and the articulated stage share the same joint
 * geometry. Directional locomotion, custom appearance and noncombat tools
 * deliberately retain the established modular renderer. No game state is written.
 */
(() => {
 const defaultWeapon={guard:'espada',rogue:'adaga',ranger:'arco',mage:'cajado',weaver:'cajado'};
 function eligible(o,id){
  if(!defaultWeapon[id]||!window.ValeClassFront?.ready?.()||!o?.sword||o.elder||o.dashing||o.dir!=='down'||(o.moving&&!o.cast))return false;
  const e=o.equip;
  if(e&&(e.armor&&e.armor!=='fazendeiro'||e.hat&&e.hat!=='nenhum'||e.weapon&&e.weapon!==defaultWeapon[id]||e.parts&&Object.keys(e.parts).length))return false;
  // Never overwrite a player's explicitly selected identity or tint.
  if(o.hair!=null&&o.hair!==0||o.hairColor&&o.hairColor!=='#3b2a20'||o.skin&&o.skin!=='#f2c49b'||o.eyes&&o.eyes!=='#3a2a4a'||o.outfit&&o.outfit!=='#2563eb')return false;
  return true;
 }
 function moveFor(id,cast){
  if(!cast)return null;
  const m=window.ValeClassStage?.moves(id).find(m=>m.kind===cast.name);
  return m?{...m,duration:cast.duration,release:cast.release}:null;
 }
 const height=(s,o)=>(o.avatarPreview?102:109)*s;
 function geometry(id,o,s,time){
  if(!eligible(o,id))return null;
  return window.ValeClassFront.geometry(id,o.gender,moveFor(id,o.cast),time,0,0,height(s,o));
 }
 function draw(g,x,y,s,o,id){
  if(!eligible(o,id))return false;
  const time=o.cast?.elapsed??-1,move=moveFor(id,o.cast),F=window.ValeClassFront,at=geometry(id,o,s,time);
  if(!at)return false;
  g.save();
  if(o.hurt)g.globalAlpha*=.72;
  // World movement and position are authoritative: the demonstration's
  // illustrative root travel must not move the player twice.
  const result=F.draw(g,x-at.x,y-at.y,height(s,o),{id,gender:o.gender,move,time});
  g.restore();return !!result;
 }
 function socket(id,o,s){
  const at=geometry(id,o,s,o.cast?.release??-1);
  return at?{x:at.socket.x-at.x,y:at.socket.y-at.y}:null;
 }
 window.ValeClassRuntime={eligible,moveFor,draw,socket};
})();
