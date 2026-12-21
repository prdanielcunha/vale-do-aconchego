/* Vitral Anatomy Studio v4 — browser-native 2D prototype. No save or game dependencies. */
(function(root){
"use strict";
const VERSION=4,FPS=60,DIRS=['front','right','back','left'];
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],mul=(a,k)=>[a[0]*k,a[1]*k],len=a=>Math.hypot(...a),dist=(a,b)=>len(sub(a,b)),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,lerp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)],rot=(p,a)=>[p[0]*Math.cos(a)-p[1]*Math.sin(a),p[0]*Math.sin(a)+p[1]*Math.cos(a)],smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},finite=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite);
const source={
 'hero-front':[178,[136,161],[149,207],[156,244],[56,159],[38,206],[33,244],[89,239],[115,270],[120,301],[122,331],[66,270],[61,301],[59,331]],
 'hero-side':[152,[80,155],[78,201],[84,243],[69,159],[65,203],[70,242],[78,238],[84,266],[85,302],[90,331],[72,266],[70,302],[75,331]],
 'hero-back':[173,[131,157],[147,204],[156,242],[41,155],[24,205],[19,242],[86,238],[112,270],[118,301],[120,331],[60,270],[56,301],[53,331]],
 'luna-front':[159,[110,154],[126,190],[137,225],[52,153],[35,191],[32,225],[79,236],[102,266],[105,298],[110,331],[59,266],[55,298],[50,331]],
 'luna-side':[157,[96,151],[96,193],[98,226],[82,156],[83,195],[85,225],[86,236],[91,266],[91,298],[99,331],[78,266],[77,298],[85,331]],
 'luna-back':[140,[108,151],[119,190],[128,221],[42,150],[26,189],[17,221],[70,234],[93,266],[96,298],[100,331],[47,266],[43,298],[39,331]]
};
const GRIPS=Object.freeze({
 relaxed:{label:'Relaxada',curl:[.18,.22,.24,.27],thumb:.25},fist:{label:'Punho fechado',curl:[.94,.96,.97,.97],thumb:.8},cylinder:{label:'Cilíndrica',curl:[.75,.82,.85,.88],thumb:.72},pinch:{label:'Pinça',curl:[.63,.28,.2,.18],thumb:.88},sphere:{label:'Esférica',curl:[.48,.55,.62,.68],thumb:.58},support:{label:'Apoio na palma',curl:[.15,.18,.25,.32],thumb:.35},point:{label:'Apontar',curl:[.02,.92,.94,.95],thumb:.5},claw:{label:'Garra',curl:[.5,.6,.68,.7],thumb:.45},hook:{label:'Gancho',curl:[.84,.87,.89,.9],thumb:.18},two:{label:'Duas mãos',curl:[.78,.82,.88,.91],thumb:.82}});
function rig(character,dir){
 const k=character+'-'+(dir==='left'||dir==='right'?'side':dir),p=source[k];if(!p)return null;
 const [w,a,b,c,d,e,f,hips,u,v,z,U,V,Z]=p,mid=w*.5;
 const flip=dir==='left',point=q=>flip?[w-q[0],q[1]]:q.slice();
 const abs={root:[mid,340],pelvis:hips,spine:[mid,198],chest:[mid,157],neck:[mid,132],head:[mid,86],
 clavicleR:a,upperArmR:a,forearmR:b,handR:c,clavicleL:d,upperArmL:d,forearmL:e,handL:f,
 thighR:u,shinR:v,ankleR:z,footR:[z[0]+(k.endsWith('side')?12:4),340],thighL:U,shinL:V,ankleL:Z,footL:[Z[0]+(k.endsWith('side')?12:-4),340],toeR:[z[0]+(k.endsWith('side')?17:6),340],toeL:[Z[0]+(k.endsWith('side')?17:-6),340]};
 const parents={root:null,pelvis:'root',spine:'pelvis',chest:'spine',neck:'chest',head:'neck',clavicleR:'chest',upperArmR:'clavicleR',forearmR:'upperArmR',handR:'forearmR',clavicleL:'chest',upperArmL:'clavicleL',forearmL:'upperArmL',handL:'forearmL',thighR:'pelvis',shinR:'thighR',ankleR:'shinR',footR:'ankleR',thighL:'pelvis',shinL:'thighL',ankleL:'shinL',footL:'ankleL',toeR:'footR',toeL:'footL'};
 const joints=Object.keys(abs).map(id=>{const parent=parents[id];return {id,parent,rest:parent?sub(point(abs[id]),point(abs[parent])):point(abs[id]),limits:id.startsWith('forearm')||id.startsWith('shin')?[-2.65,2.65]:[-Math.PI,Math.PI],mirrorId:/[RL]$/.test(id)?id.slice(0,-1)+(id.endsWith('R')?'L':'R'):id};});
 for(const side of ['R','L'])for(const digit of ['thumb','index','middle','ring','pinky'])for(let i=1;i<=3;i++){
  const id=digit+i+side,parent=i===1?'hand'+side:digit+(i-1)+side;
  joints.push({id,parent,rest:[(digit==='thumb'? -1:1)*(flip?-1:1)*(digit==='pinky'?3:5),i===1?2:0],limits:[-1.55,1.55],mirrorId:digit+i+(side==='R'?'L':'R')});
 }
 return {version:VERSION,id:k+(flip?':mirrored':''),character,dir,width:w,height:340,units:'sprite-px',status:'candidate-landmarks',source:'../../assets/'+k+'.webp',joints,sockets:{head:'head',back:'chest',main:'handR',off:'handL',bootR:'footR',bootL:'footL'},meshBindings:[],calibration:{arms:'existing reference',torsoFeetDigits:'estimated; not approved',left:flip?'mirrored':'native reference',farSide:k.endsWith('side')?'estimated':'reference'}};
}
function validateRig(r){const errors=[],ids=new Set();if(!r||!Array.isArray(r.joints))return ['rig missing'];for(const j of r.joints){if(ids.has(j.id))errors.push('duplicate '+j.id);ids.add(j.id);if(!finite(j.rest)||!finite(j.limits)||j.limits[0]>j.limits[1])errors.push('invalid '+j.id);}const by=new Map(r.joints.map(j=>[j.id,j]));for(const j of r.joints){let x=j,seen=new Set();while(x){if(seen.has(x.id)){errors.push('cycle '+j.id);break}seen.add(x.id);if(x.parent&&!by.has(x.parent)){errors.push('missing parent '+x.parent);break}x=by.get(x.parent)}}for(const id of Object.values(r.sockets||{}))if(!ids.has(id))errors.push('socket '+id);return errors;}
function fk(r,angles={},offset=[0,0]){const out={},worldAngles={};for(const j of r.joints){const parent=j.parent,pa=parent?worldAngles[parent]:0,a=clamp(Number.isFinite(angles[j.id])?angles[j.id]:0,...j.limits);out[j.id]=parent?add(out[parent],rot(j.rest,pa)):add(j.rest,offset);worldAngles[j.id]=pa+a;}return out;}
function ik(a,target,pole,L,K,minBend=.08,maxBend=2.65){
 const delta=sub(target,a),raw=len(delta),u=raw>1e-9?mul(delta,1/raw):[0,1],reach=b=>Math.sqrt(Math.max(0,L*L+K*K+2*L*K*Math.cos(b)));
 const d=clamp(raw,Math.max(.001,reach(maxBend)),reach(minBend)),end=add(a,mul(u,d)),z=(L*L-K*K+d*d)/(2*d),h=Math.sqrt(Math.max(0,L*L-z*z)),base=add(a,mul(u,z)),normal=[-u[1],u[0]],side=sub(pole,base)[0]*normal[0]+sub(pole,base)[1]*normal[1]<0?-1:1;
 return {joint:add(base,mul(normal,h*side)),end,error:dist(end,target),bend:Math.acos(clamp((d*d-L*L-K*K)/(2*L*K),-1,1)),lengths:[L,K]};
}
const action=(id,label,group,duration,mode,event='impact',loop=false)=>({version:VERSION,id,label,group,duration,durationTicks:Math.round(duration*FPS),mode,loop,tracks:[],rootTrajectory:mode==='walk'||mode==='run'?'stride':mode==='jump'?'arc':'stationary',blendPolicy:'smoothstep',contactWindows:mode==='walk'||mode==='run'?{R:[0,.55],L:[.5,1.05]}:{R:[0,1],L:[0,1]},events:event?[{id:event,tick:Math.round(duration*FPS*.48)}]:[],phases:[0,.24,.48,.72,1]});
const CLIPS=Object.fromEntries([
 action('idle','Repouso','Locomoção',1.4,'idle',null,true),action('walk','Caminhar','Locomoção',.86,'walk','step',true),action('run','Correr','Locomoção',.55,'run','step',true),action('turn','Girar','Locomoção',.4,'turn',null),action('stop','Parar','Locomoção',.42,'stop',null),{...action('jump','Saltar','Locomoção',.8,'jump',null),events:[{id:'land',tick:48}]},
 action('slash','Corte','Combate',.62,'swing'),action('heavy','Golpe pesado','Combate',.95,'swing'),action('stab','Estocada','Combate',.55,'thrust'),action('block','Bloqueio','Combate',.7,'block','block'),action('dual','Golpe duplo','Combate',.65,'dual'),action('shoot','Disparo','Combate',.9,'bow','release'),action('crossbow','Disparo de besta','Combate',.8,'thrust','release'),action('cast','Conjurar','Combate',.85,'cast','release'),action('read','Ler grimório','Combate',1.0,'support','release'),action('punch','Soco','Combate',.48,'thrust'),action('kick','Chute','Combate',.65,'kick'),action('dodge','Esquiva','Combate',.5,'dodge',null),action('combo','Combo corporal','Combate',1.2,'dual'),action('hurt','Reação ao impacto','Combate',.48,'hurt',null),
 ...[['hoe','Capinar','swing'],['dig','Cavar','swing'],['water','Regar','support'],['sow','Semear','pinch'],['carry','Carregar','support'],['mine','Minerar','swing'],['hammer','Martelar','swing'],['fish','Pescar','cast'],['net','Lançar rede','cast'],['torch','Erguer tocha','cast'],['map','Consultar mapa','support'],['chest','Abrir baú','thrust'],['climb','Escalar','climb'],['push','Empurrar','thrust'],['saw','Serrar','dual'],['forge','Forjar','swing'],['cook','Cozinhar','pinch'],['potion','Beber poção','support'],['build','Construir','swing'],['harvest','Colher','pinch'],['pet','Acariciar','thrust'],['mount','Montar','climb'],['sit','Sentar','sit'],['sleep','Dormir','sit'],['eat','Comer','support'],['drink','Beber','support'],['greet','Cumprimentar','cast']].map(([id,label,mode])=>action(id,label,'Profissões e interações',1,mode,'contact'))
].map(c=>[c.id,c]));
// Grip and support offsets in sprite pixels relative to the primary palm. Mesh is intentionally unapproved.
const item=(id,label,grip,hands,kind,actions,length=60,support=-28)=>({version:VERSION,id,label,slot:'hand.right',gripProfile:grip,hands,kind,mesh:null,primarySocket:'main',secondaryTarget:hands===2?'off':null,dimensions:{lengthPx:length,handleDiameterPx:7},massHint:hands===2?'heavy':'light',collisionProxy:{kind:'segment',radius:4},supportOffset:[support,0],allowedActions:['idle','walk','run','turn','stop','jump','dodge','hurt',...actions],status:'proxy-not-approved'});
const ITEMS=Object.fromEntries([
 item('unarmed','Desarmado','fist',0,'none',['punch','kick','block','combo','cast','climb','push','sit','sleep','greet','pet','harvest','mount'],0),
 item('sword.short','Espada curta','cylinder',1,'blade',['slash','stab','block'],55),item('sword.long','Espada longa','cylinder',1,'blade',['slash','stab','heavy'],92),item('sword.two','Espada de duas mãos','two',2,'blade',['slash','heavy'],108,-20),item('shield','Escudo','support',1,'shield',['block','heavy'],44),item('dagger.dual','Adagas duplas','cylinder',1,'dual',['dual','stab'],35),item('bow','Arco','cylinder',2,'bow',['shoot'],80,-46),item('crossbow','Besta','two',2,'crossbow',['crossbow'],58,-25),item('spear','Lança','two',2,'pole',['stab','heavy'],125,-27),item('axe','Machado','two',2,'axe',['heavy'],77,-25),item('hammer','Martelo','two',2,'hammer',['heavy','hammer','forge','build'],70,-26),item('scythe','Foice','two',2,'scythe',['slash','harvest'],100,-34),item('staff','Cajado','cylinder',1,'staff',['cast','heavy'],108),item('scepter','Cetro','cylinder',1,'staff',['cast'],65),item('wand','Varinha','pinch',1,'staff',['cast'],45),item('book','Grimório','support',1,'book',['read','cast'],44),item('orb','Orbe','sphere',1,'orb',['cast'],32),item('chain','Correntes','hook',1,'chain',['slash','heavy'],75),item('gauntlet','Manoplas','fist',1,'glove',['punch','combo','block'],20),item('claws','Garras','claw',1,'glove',['dual','punch'],27),
 ...[['hoe','Enxada','axe','hoe'],['shovel','Pá','axe','dig'],['watering','Regador','orb','water'],['seeds','Sementes','orb','sow'],['basket','Cesta','book','carry'],['pickaxe','Picareta','axe','mine'],['rod','Vara de pesca','staff','fish'],['net','Rede','bow','net'],['torch','Tocha','staff','torch'],['map','Mapa','book','map'],['chest','Baú','book','chest'],['saw','Serrote','blade','saw'],['pan','Panela','orb','cook'],['potion','Poção','orb','potion'],['food','Alimento','orb','eat'],['cup','Copo','orb','drink']].map(([id,label,kind,act])=>item(id,label,['seeds','potion','food'].includes(id)?'pinch':['map','basket','chest'].includes(id)?'support':'cylinder',['hoe','shovel','pickaxe','basket','chest','saw','net','map'].includes(id)?2:1,kind,[act],['hoe','shovel','pickaxe','rod'].includes(id)?95:44,-24))
].map(i=>[i.id,i]));
ITEMS.staffBook={...item('staffBook','Cajado + grimório','cylinder',1,'staff',['cast','read'],106),offItem:'book'};
const SKILLS={
 bladeCombo:{id:'bladeCombo',clips:['slash','stab','heavy'],equipmentTags:['blade'],phases:['anticipation','execute','impact','recovery'],cancelWindow:[.72,.92],hitEvents:['impact'],modifiers:[],effects:['vitral-trail']},
 ranged:{id:'ranged',clips:['shoot','crossbow'],equipmentTags:['bow','crossbow'],phases:['anticipation','execute','release','recovery'],cancelWindow:[.72,.92],hitEvents:['release'],modifiers:[],effects:['vitral-projectile']},
 martial:{id:'martial',clips:['punch','kick','combo'],equipmentTags:['none','glove'],phases:['anticipation','execute','impact','recovery'],cancelWindow:[.72,.92],hitEvents:['impact'],modifiers:[],effects:['vitral-pulse']},
 spell:{id:'spell',clips:['cast'],equipmentTags:['staff','book','orb'],phases:['anticipation','execute','release','recovery'],cancelWindow:[.72,.92],hitEvents:['release'],modifiers:[],effects:['vitral-light']}};
const TERRAIN={flat:x=>340,slope:x=>340+.18*(x-80),step:x=>x>85?328:340,uneven:x=>340+6*Math.sin(x/23)};
function fingerAngles(grip,side){const p=GRIPS[grip]||GRIPS.relaxed,angles={},sgn=side==='R'?1:-1;['index','middle','ring','pinky'].forEach((d,i)=>[1,2,3].forEach((j)=>angles[d+j+side]=sgn*p.curl[i]*[1.25,1.42,.9][j-1]));[1,2,3].forEach(j=>angles['thumb'+j+side]=-sgn*p.thumb*[.95,1.2,.7][j-1]);return angles;}
function sample(r,itemId,clipId,tick,terrainId='flat',edit={}){
 const i=ITEMS[itemId],c=CLIPS[clipId];if(!r||!i||!c||!i.allowedActions.includes(clipId))throw Error('item/action incompatible');
 const terrain=TERRAIN[terrainId]||TERRAIN.flat,rest=fk(r),t=clamp(tick/c.durationTicks,0,1),wave=Math.sin(t*Math.PI),phase=t<.24?'Antecipação':t<.48?'Execução':t<.72?'Impacto / continuação':'Recuperação';
 const stride=c.mode==='walk'?34:c.mode==='run'?38:0,travel=stride*t*(r.dir==='left'?-1:1),jump=c.mode==='jump'?-48*wave:0,lean=['swing','thrust','dual','dodge'].includes(c.mode)?wave*.13:0,sign=r.dir==='left'?-1:1;
 const hipShift=c.mode==='sit'?18*wave:c.mode==='dodge'?15*wave:0;
 const grip=i.hands===0&&['idle','walk','run'].includes(clipId)?'relaxed':i.gripProfile;
 const angles={spine:lean*sign,chest:lean*.5*sign,...fingerAngles(grip,'R'),...fingerAngles(i.hands===2?'two':i.offItem?'support':c.mode==='dual'?'fist':'relaxed','L')};
 for(const [id,v] of Object.entries(edit.angles||{}))if(r.joints.some(j=>j.id===id)&&Number.isFinite(v))angles[id]=v;
 // Root offsets + terrain pelvis adjustment precede independent leg and arm solves.
 const ground=terrain(rest.root[0]+travel)-340,bodyOff=[travel,jump+hipShift+ground+(clipId==='idle'&&terrainId==='flat'?0:3)+ (stride?4*Math.sin(t*2*Math.PI)**2:0)];
 let out=fk(r,angles,bodyOff);const contacts=[],errors=[];
 function footTarget(side){
  const hip='thigh'+side,knee='shin'+side,ankle='ankle'+side,foot='foot'+side,shift=side==='R'?0:.5,cycle=(t+shift)%1,duty=.55,plant=!!stride?cycle<duty:c.mode!=='jump'||t===0||t===1;
  const direction=sign,base=rest[foot][0],anchor=base+direction*stride*(side==='R'?0:.5);
  let fx=stride?(plant?anchor:anchor+direction*stride*smooth((cycle-duty)/(1-duty))):base+travel;
  let fy=terrain(fx)+(plant?0:-Math.sin(Math.PI*clamp((cycle-duty)/(1-duty),0,1))*18)+jump;
  if(c.mode==='kick'&&side==='R'){fx+=sign*42*wave;fy-=47*wave;}
  if(c.mode==='climb'){fx+=sign*9*wave;fy=Math.min(fy,terrain(fx))-(side==='R'?30:8)*wave;}
  const locked=plant&&!(c.mode==='kick'&&side==='R')&&c.mode!=='climb';
  const delta=sub(rest[foot],rest[ankle]),desired=sub([fx,fy],delta),L=dist(rest[hip],rest[knee]),K=dist(rest[knee],rest[ankle]);
  return {hip,knee,ankle,foot,fx,fy,locked,delta,desired,L,K,direction};
 }
 const footTargets=['R','L'].map(footTarget);let adjustment=0;for(const f of footTargets){if(!f.locked)continue;const dx=f.desired[0]-out[f.hip][0],dy=f.desired[1]-out[f.hip][1],reach=Math.sqrt(f.L*f.L+f.K*f.K+2*f.L*f.K*Math.cos(.08)),allowed=Math.sqrt(Math.max(0,reach*reach-dx*dx));adjustment=Math.max(adjustment,dy-allowed);}
 if(adjustment>0){bodyOff[1]+=Math.min(adjustment+.05,18);out=fk(r,angles,bodyOff);}
 for(const [idx,f] of footTargets.entries()){const side=idx===0?'R':'L';const {hip,knee,ankle,foot,fx,fy,locked,delta,desired,L,K,direction}=f;
 const sol=ik(out[hip],desired,clipId==='idle'&&terrainId==='flat'?rest[knee]:add(rest[knee],[direction*25,0]),L,K);
  out[knee]=sol.joint;out[ankle]=sol.end;out[foot]=add(sol.end,delta);out['toe'+side]=add(out[foot],sub(rest['toe'+side],rest[foot]));contacts.push({id:side,locked,target:[fx,fy],actual:out[foot],error:dist(out[foot],[fx,fy])});errors.push(sol.error);
 }
 let primary=add(out.handR,[0,0]),off=add(out.handL,[0,0]),angle=-1.1;
 const arm=out.upperArmR,armL=out.upperArmL,amplitude=Math.sin(Math.PI*t),advance=sign*(r.dir==='front'||r.dir==='back'?1:.9);
 switch(c.mode){
 case 'swing':primary=add(arm,[advance*(24+28*wave),48-80*wave]);angle=-1.5+2.8*smooth(t);break;
 case 'thrust':primary=add(arm,[advance*(16+65*wave),35-28*wave]);angle=0;break;
 case 'bow':primary=add(arm,[advance*(35+32*wave),15]);angle=0;break;
 case 'dual':primary=add(arm,[advance*(28+40*wave),30-40*wave]);off=add(armL,[-advance*(20+30*wave),32-35*wave]);angle=-.4;break;
 case 'block':primary=add(arm,[advance*32,30-24*wave]);angle=-1.55;break;
 case 'cast':primary=add(arm,[advance*(18+30*wave),45-66*wave]);angle=-1.4;break;
 case 'support':primary=add(arm,[advance*20,46-20*wave]);angle=0;break;
 case 'pinch':primary=add(arm,[advance*18,60-30*wave]);angle=-.7;break;
 case 'walk':case 'run':primary=add(primary,[advance*14*Math.sin(t*2*Math.PI),-6*wave]);off=add(off,[-advance*14*Math.sin(t*2*Math.PI),-6*wave]);break;
 case 'climb':primary=add(arm,[advance*18,20-65*wave]);off=add(armL,[-advance*18,20-40*wave]);break;
 }
 // Distinct task targets, preserving analytical reach and item anchor.
 const u=Math.sin(Math.PI*t), swing=Math.sin(2*Math.PI*t), sideView=['left','right'].includes(r.dir);
 const task={
  heavy:[12*u,-14*u,.55*u],slash:[10*swing,-8*u,.24*swing],stab:[12*u,4*u,.08*u],
  hoe:[-8*u,12*u,.3*u],dig:[-4*u,13*u,.45*u],mine:[9*u,-22*u,.65*u],hammer:[-12*u,-18*u,.75*u],
  forge:[-9*u,-10*u,.3*u],build:[8*u,15*u,.3*u],water:[12*u,13*u,.65*u],sow:[5*swing,7*u,.3*swing],
  fish:[18*u,-17*u,.8*swing],net:[17*u,-12*u,1.05*u],torch:[-8*u,-18*u,-.2*u],greet:[9*swing,-16*u,.4*swing],
  cook:[8*swing,4*u,.35*swing],harvest:[-8*u,20*u,.4*u],read:[-12*u,-18*u,0],map:[-7*u,-12*u,0],
  carry:[-8*u,10*u,0],chest:[0,28*u,.3*u],push:[10*u,9*u,0],pet:[-10*u,21*u,.25*u],potion:[-17*u,-19*u,.9*u],
  eat:[-12*u,-24*u,.4*u],drink:[-18*u,-20*u,.8*u],saw:[19*swing,12*u,.1*swing],combo:[14*swing,-12*u,.5*swing],
  mount:[-13*u,-8*u,.1*u],crossbow:[-8*u,-3*u,0],punch:[6*u,1*u,0],cast:[9*u,-15*u,.25*swing]
 }[clipId];if(task){primary=add(primary,[task[0]*sign,task[1]]);angle+=task[2];}
 if(clipId==='sleep'){primary=add(arm,[sign*9,50-8*u]);off=add(armL,[-sign*9,50-8*u])}
 if(clipId==='sit'){primary=add(arm,[sign*20,54-12*u]);off=add(armL,[-sign*20,54-12*u])}
 if(r.dir==='left')angle=Math.PI-angle;
 if(finite(edit.handOffset))primary=add(primary,edit.handOffset);
 function armIK(side,target){const A='upperArm'+side,B='forearm'+side,C='hand'+side;const p=ik(out[A],target,add(rest[B],[side==='R'?sign*9:-sign*9,17]),dist(rest[A],rest[B]),dist(rest[B],rest[C]));out[B]=p.joint;out[C]=p.end;errors.push(p.error);return p;}
 let main=armIK('R',primary);const theta=angle;
 const supportOffset=i.kind==='bow'?[(-18-32*wave)*sign,0]:rot(i.supportOffset,theta);
 let supportTarget=i.hands===2?add(main.end,supportOffset):off;
 let secondary=armIK('L',supportTarget);
 if(i.hands===2){for(let n=0;n<40&&dist(secondary.end,supportTarget)>.05;n++){main=armIK('R',sub(secondary.end,supportOffset));supportTarget=add(main.end,supportOffset);secondary=armIK('L',supportTarget);}}
 // Finger bones follow the actual wrist transform rather than the previous FK palm.
 const fingerBase=fk(r,angles,bodyOff);
 for(const side of ['R','L']){const hand='hand'+side,elbow='forearm'+side,oldAngle=Math.atan2(fingerBase[hand][1]-fingerBase[elbow][1],fingerBase[hand][0]-fingerBase[elbow][0]),newAngle=Math.atan2(out[hand][1]-out[elbow][1],out[hand][0]-out[elbow][0]);for(const j of r.joints)if(/^(thumb|index|middle|ring|pinky)/.test(j.id)&&j.id.endsWith(side))out[j.id]=add(out[hand],rot(sub(fingerBase[j.id],fingerBase[hand]),newAngle-oldAngle));}
 const gripError=i.hands===2?dist(secondary.end,supportTarget):0;
 const penetration=Math.max(0,...contacts.map(f=>f.actual[1]-terrain(f.actual[0])));
 return {version:VERSION,tick,t,phase,joints:out,angles,grip,main:main.end,secondary:secondary.end,itemAngle:theta,supportTarget,gripError,contacts,penetration,maxReachError:Math.max(...errors),rootTravel:travel,events:c.events.filter(e=>e.tick===tick)};
}
function eventsBetween(c,from,to){if(!c||to<from)return[];return c.events.filter(e=>e.tick>from&&e.tick<=to);}
function validateConfig(v){const e=[];if(!v||v.version!==VERSION)return ['versão inválida'];if(!['hero','luna'].includes(v.character))e.push('personagem');if(!DIRS.includes(v.direction))e.push('direção');if(!ITEMS[v.item]||!CLIPS[v.clip]||!ITEMS[v.item].allowedActions.includes(v.clip))e.push('item/ação');if(!TERRAIN[v.terrain])e.push('terreno');if(!Number.isInteger(v.tick)||v.tick<0||v.tick>(CLIPS[v.clip]?.durationTicks??0))e.push('tick');if(!finite(v.handOffset)||v.handOffset.some(x=>Math.abs(x)>40))e.push('offset');if(v.angles&&(!Object.keys(v.angles).every(k=>rig(v.character,v.direction)?.joints.some(j=>j.id===k))||!Object.values(v.angles).every(x=>Number.isFinite(x)&&Math.abs(x)<=Math.PI)))e.push('ângulos');return e;}
function verify(){let samples=0,bones=0,issues=0,maxGrip=0,maxFloor=0,gripIssues=0,footIssues=0;for(const character of ['hero','luna'])for(const direction of DIRS){const r=rig(character,direction),rest=fk(r);if(validateRig(r).length)throw Error('rig '+r.id);for(const i of Object.values(ITEMS))for(const id of i.allowedActions)for(const terrain of Object.keys(TERRAIN)){const c=CLIPS[id];for(const tick of [0,Math.floor(c.durationTicks*.25),Math.floor(c.durationTicks*.48),c.durationTicks]){const p=sample(r,i.id,id,tick,terrain);samples++;if(!Object.values(p.joints).every(finite))throw Error('finite');for(const s of ['R','L'])for(const [a,b] of [['upperArm','forearm'],['forearm','hand'],['thigh','shin'],['shin','ankle']]){if(Math.abs(dist(p.joints[a+s],p.joints[b+s])-dist(rest[a+s],rest[b+s]))>1e-6)throw Error('stretch '+a);bones++;}if(p.gripError>2)gripIssues++;if(p.contacts.some(x=>x.locked&&x.error>2)||p.penetration>2)footIssues++;if(p.gripError>2||p.contacts.some(x=>x.locked&&x.error>2)||p.penetration>2)issues++;maxGrip=Math.max(maxGrip,p.gripError);maxFloor=Math.max(maxFloor,p.penetration)}}}
 for(const c of Object.values(CLIPS)){const all=eventsBetween(c,-1,c.durationTicks),split=eventsBetween(c,-1,1).concat(eventsBetween(c,1,c.durationTicks));if(JSON.stringify(all)!==JSON.stringify(split))throw Error('event duplicated');}return {samples,bones,issues,gripIssues,footIssues,maxGrip,maxFloor,rigs:8,items:Object.keys(ITEMS).length,clips:Object.keys(CLIPS).length};}
const api={VERSION,FPS,DIRS,GRIPS,ITEMS,CLIPS,SKILLS,TERRAIN,rig,fk,ik,sample,verify,validateRig,validateConfig,eventsBetween,dist};if(typeof module==='object'&&module.exports)module.exports=api;root.VitralAnatomy=api;
})(typeof window==='object'?window:globalThis);
