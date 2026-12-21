/* A scrub-able training stage, independent of the world, cooldowns and save. */
(() => {
 const roles={
  guard:['Defesa · corpo a corpo','Espada longa de quartzo e escudo solar. Segura os inimigos para proteger o grupo.','#f4d089','Corte de Espada',['Golpe frontal de espada longa.','Atrai os inimigos próximos e fortalece a defesa.','Gasta as cargas de Guarda que você ganhou ao receber dano.','Reduz o dano recebido.'],['blade','taunt','shield','ward']],
  rogue:['Explosão · corpo a corpo','A capa de ameixa e as adagas curvas anunciam uma classe veloz, feita para isolar um alvo.','#f2abd8','Corte de Adaga',['Golpe curto que abre uma Fenda.','Consome as Fendas do alvo. Melhor contra um alvo isolado.','Avança e aplica duas Fendas no alvo atingido.','Abra o Véu e prepare a próxima emboscada.'],['knife','shadow','rush','veil']],
  ranger:['Precisão · longa distância','Manto de folhas, aljava e arco recurvo. Mantém o inimigo à distância.','#cee896','Flecha Simples',['Dispara uma flecha que marca a presa.','Consome a marca da presa para amplificar o disparo.','Disparo rápido de pressão à distância.','Aumenta a velocidade para reposicionar.'],['arrow','precise','repel','stride']],
  mage:['Magia · dano em área','Cajado de ametista, grimório e vestes arcanas. Castiga inimigos agrupados.','#dfbbff','Centelha Arcana',['Projétil mágico que deixa uma Faceta.','O pulso detona as Facetas nos inimigos atingidos.','Lança um orbe de cristal mais forte.','Reduz o dano recebido por um curto tempo.'],['spark','pulse','orb','barrier']],
  weaver:['Suporte · cura','Cetro-lanterna de jade. Restaura um aliado ou sustenta o grupo.','#b8f5de','Faísca Vital',['Projétil leve de magia de apoio.','Cura em área; 24% de base, aumenta com Tramas.','Cada acerto gera Trama para fortalecer a próxima cura.','Cura individual; 50% de base, aumenta com Tramas.'],['seed','circle','thread','bond']],
  classic:['Combate original','A arma equipada define o ataque.','#eadaae','Corte Básico',['Demonstração com espada.'],['blade']]
 };
 const slots=['basic','petals','bubble','heal'];
 function moves(id){
   const profile=ValeClasses.definitions[id],role=roles[id]||roles.classic;
   return slots.slice(0,profile?4:1).map((slot,i)=>{
     const kind=i?slot:profile?.kind||'blade';
     const data=profile?.skills[slot];
     const [duration,release]=ValeClasses.timing(id,kind);
     return {slot,kind,visualKind:ValeClasses.visual(id,kind),duration,release,name:data?.[0]||role[3],mana:data?.[1],cooldown:data?.[2],description:role[4][i],fx:role[5][i],weapon:profile?.weapon};
   });
 }
 const playbackSpeed=reduced=>reduced?1:.34;
 const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
 function ring(g,x,y,r,h,c,a,w=2){
   g.save();g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=w;
   g.beginPath();g.ellipse(x,y,r,h,0,0,Math.PI*2);g.stroke();g.restore();
 }
 function sigil(g,x,y,r,c,a){
   g.save();g.translate(x,y);g.globalAlpha=a;g.beginPath();
   g.moveTo(0,-r);g.lineTo(r*.46,0);g.lineTo(0,r);g.lineTo(-r*.46,0);g.closePath();g.fillStyle=c;g.fill();g.restore();
 }
 function target(g,x,y,ally,hit){
   g.save();g.translate(x,y);g.globalAlpha=.94;
   ring(g,0,0,25,7,ally?'#8be6c8':'#b99579',.8,1.5);
   g.fillStyle='#354756';g.beginPath();g.roundRect(-4,-60,8,59,3);g.fill();
   g.fillStyle=ally?'#3a867a':hit?'#d99177':'#62517a';g.strokeStyle=ally?'#b9f5da':'#e8c59a';g.lineWidth=2;
   g.beginPath();g.moveTo(0,-72);g.lineTo(14,-56);g.lineTo(11,-36);g.lineTo(0,-25);g.lineTo(-11,-36);g.lineTo(-14,-56);g.closePath();g.fill();g.stroke();
   sigil(g,0,-48,12,ally?'#d9fbea':'#e8cf9f',1);
   g.fillStyle='#132937';g.fillRect(-20,-84,40,5);g.fillStyle=ally?'#99ebbe':'#e4a08d';
   g.fillRect(-20,-84,ally?(hit?34:15):(hit?25:40),5);g.restore();
 }
 // The stage actor is the exact authored class sprite (same art the
 // reference showed), animated as a whole body: anticipation, strike,
 // recoil and recovery. No recolored base body pretending to be the class.
 let classSheet=null;
 const classCrops={guard:[55,415],rogue:[425,760],ranger:[793,1140],mage:[1155,1535],weaver:[1555,1920]};
 function loadClassSheet(){
   if(!classSheet&&typeof Image!=='undefined'){
     classSheet=new Image();
     classSheet.src='./art-v2/candidates/lote-01/04-kael-luna-cinco-classes.png';
   }
   return classSheet;
 }
 function motion(f,time,move,on){
   const release=Math.max(.001,move?.release||.14),duration=Math.max(release+.001,move?.duration||.4);
   if(!on)return {dx:0,dy:0,rot:0,sx:1,sy:1,alpha:1,ghost:0};
   const anti=ease(Math.min(1,time/(release*.55)));
   const strike=time<release?ease(Math.max(0,(time-release*.45)/(release*.55))):1;
   const recover=time>release?ease(Math.min(1,(time-release)/(duration-release))):0;
   const peak=strike*(1-recover),wind=anti*(1-strike);
   const table={
     blade:[-16,52,-.07,.11],knife:[-14,58,-.08,.12],shadow:[-18,66,-.09,.13],
     shield:[-8,34,-.03,.06],taunt:[0,6,0,0],ward:[0,0,0,0],
     rush:[-20,128,-.10,.14],veil:[0,-34,.05,-.05],
     arrow:[-12,-24,-.04,-.06],precise:[-14,-30,-.05,-.07],repel:[-10,-42,-.04,-.09],stride:[0,-72,.06,-.04],
     spark:[-8,-10,-.05,.06],orb:[-10,-14,-.06,.08],pulse:[0,0,0,0],barrier:[0,0,0,0],
     seed:[-8,-10,-.05,.06],thread:[-8,-12,-.05,.07],circle:[0,0,0,0],bond:[0,0,0,0]
   };
   const [back,forward,r0,r1]=table[f]||[-10,30,-.05,.08];
   const hop=['taunt','pulse','circle','bond','ward','barrier'].includes(f)?-16*peak:0;
   const crouch=['shield','blade','knife','shadow','rush'].includes(f)?1-.05*wind+.02*peak:1;
   return {
     dx:back*wind+forward*peak,
     dy:hop+(['arrow','precise','repel','spark','orb','seed','thread'].includes(f)?-8*peak:0),
     rot:r0*wind+r1*peak,
     sx:1+.03*peak,sy:crouch,
     alpha:f==='veil'?1-.62*peak:1,
     ghost:f==='rush'||f==='shadow'?peak:0
   };
 }
 function drawClassSprite(g,id,gender,x,y,height,m){
   const im=loadClassSheet(),crop=classCrops[id];
   if(!im?.complete||!im.naturalWidth||!crop)return false;
   const [x0,x1]=crop,sy=gender==='menina'?386:0,sh=gender==='menina'?407:386,sw=x1-x0;
   const w=height*sw/sh;
   const draw=(dx,alpha)=>{
     g.save();g.globalAlpha=alpha;
     g.translate(x+m.dx+dx,y+m.dy);g.rotate(m.rot);g.scale(m.sx,m.sy);
     g.drawImage(im,x0,sy,sw,sh,-w/2,-height,w,height);
     g.restore();
   };
   if(m.ghost>0){draw(-52*m.ghost,.22*m.ghost);draw(-26*m.ghost,.34*m.ghost);}
   draw(0,m.alpha);
   return true;
 }
 function render(g,w,h,{id,move,age,look,actor,reduced=false,direction='auto',walking=false,walk=0,equip}){
   g.clearRect(0,0,w,h);
   if(walking||direction!=='auto'||equip||!classCrops[id]){
     const y=h*.85,x=w*.5,s=h/132;
     ring(g,x,y,33,9,roles[id]?.[2]||'#eadaae',.68,1.4);
     const active=!walking&&age>=0&&age*playbackSpeed(reduced)<move.duration;
     const cast=active?{...move,name:move.kind,elapsed:age*playbackSpeed(reduced),dir:{x:direction==='left'?-1:direction==='right'?1:0,y:direction==='up'?-1:1}}:null;
     actor(g,x,y,s,{...look,dir:direction==='auto'?'right':direction,face:1,moving:walking,walk,sword:true,avatarPreview:true,previewClass:id,cast,equip});
     return;
   }
   const role=roles[id]||roles.classic,c=role[2],f=move?.fx||'';
   const speed=playbackSpeed(reduced),time=age*speed,on=age>=0&&time<move.duration+.36,real=on&&time<move.duration;
   const tactical=['taunt','ward','veil','stride','barrier','pulse','circle','bond'].includes(f);
   const ranged=['arrow','precise','repel','spark','orb','seed','thread'].includes(f);
   const ally=f==='bond'||f==='circle';
   const close=['blade','knife','shadow','rush','shield','taunt'].includes(f);
   const tx=w*.80,y=h*.88,x=w*.36,height=h*.80;
   const m=motion(f,Math.max(0,time),move,on);
   if(real&&g.canvas?.dataset)g.canvas.dataset.stageCast=id+':'+move.slot+':'+look.gender;
   const after=on&&time>=move.release;
   const p=after?Math.max(0,(time-move.release)/(ranged?.38:.44)):0;
   const a=Math.max(0,1-p);
   const contact=after&&p>.18;
   ring(g,w/2,y+2,w*.42,15,c,.26,1);
   ring(g,x+m.dx,y,52,11,c,.68,1.4);
   if(on&&(ranged||ally||close||f==='pulse')){
     target(g,tx,y,ally,contact);
     if(f==='circle'||f==='pulse')target(g,w*.585,y+11,ally,contact);
   }
   // Same dressed character as creation/world, with articulated arms and
   // weapon from the cast, plus whole-body anticipation/lunge/recoil.
   const cast=real?{...move,name:move.kind,elapsed:time,dir:{x:1,y:0}}:null;
   g.save();g.globalAlpha=m.alpha;
   g.translate(x+m.dx,y+m.dy);g.rotate(m.rot);g.scale(m.sx,m.sy);g.translate(-x,-y);
   if(m.ghost>0){g.save();g.globalAlpha=.25*m.ghost;actor(g,x-44*m.ghost,y,h/132,{...look,dir:id==='ranger'?'right':'down',face:1,moving:false,sword:true,avatarPreview:true,previewClass:id,cast});g.restore();}
   actor(g,x,y,h/132,{...look,dir:id==='ranger'?'right':'down',face:1,moving:false,walk:performance.now()/155,sword:true,avatarPreview:true,previewClass:id,cast,equip});
   g.restore();
   if(!after||p>=1)return;
   const FX=window.ValeFX;
   const weaponSide={guard:-.34,rogue:.34,ranger:.30,mage:-.40,weaver:-.38}[id]||.3;
   const spriteW=height*.92;
   if(ranged){
     const from=x+m.dx+weaponSide*spriteW,py=y-height*.62;
     const q=Math.min(1,p*1.6),px=from+(tx-from)*q,yy=py+(y-55-py)*q-Math.sin(q*Math.PI)*16;
     const nature=id==='weaver',magic=id==='mage'||nature;
     if(q<1){
       if(magic&&FX?.spellOrb)FX.spellOrb(g,px,yy,nature?'nature':'arcane',f,time,13,1);
       else if(FX?.arrowArt)FX.arrowArt(g,px,yy,Math.atan2(y-55-py,tx-from),f==='precise');
       else sigil(g,px,yy,9,c,1);
     }else if(magic&&FX?.spellField)FX.spellField(g,tx,y-8,nature?'nature':'arcane','impact',p,35,a);
     else ring(g,tx,y-54,7+28*p,9+22*p,c,a,2);
   }else if(tactical){
     const ro=f==='bond'?tx:x+m.dx,col=f==='veil'?'#eab1f1':c;
     const k=['pulse','circle','taunt'].includes(f)?132:52;
     if((id==='mage'||id==='weaver')&&FX?.spellField)FX.spellField(g,ro,y-4,id==='weaver'?'nature':'arcane',f,p,k*.64,a);
     else ring(g,ro,y-4,10+p*k,6+p*k*.37,col,a,f==='barrier'||f==='ward'?3:2);
     if(f==='bond'){
       g.save();g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=2.5;g.beginPath();
       g.moveTo(x+m.dx+weaponSide*spriteW,y-height*.62);g.quadraticCurveTo((x+tx)*.5,y-149,tx,y-57);g.stroke();g.restore();
     }
     for(let j=0;j<(id==='mage'||id==='weaver'?0:reduced?2:5);j++){
       const px=ro+Math.cos(j*1.65)*(15+p*k*.56),py=y-22-Math.sin(j*.8+p)*38-p*36;
       sigil(g,px,py,5+j*.4,col,a);
     }
     if(f==='taunt'){g.fillStyle='#ffe3a4';g.font='bold 22px system-ui';g.fillText('!',tx-4,y-91);}
     if(ally){g.fillStyle=c;g.font='bold 16px system-ui';g.fillText(f==='bond'?'+50%':'+24%',tx-17,y-89-p*12);}
   }else if(f==='shield'){
     g.save();g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=4;g.lineJoin='round';
     const xx=x+m.dx+spriteW*.34+p*48,yy=y-height*.55;
     for(let j=0;j<3;j++){g.beginPath();g.moveTo(xx-j*12-7,yy-21);g.lineTo(xx-j*12,yy);g.lineTo(xx-j*12-7,yy+21);g.stroke();}
     g.restore();if(contact)sigil(g,tx-3,y-54,10+p*15,c,a);
   }else{
     // Slash arc lands on the target, in front of the lunging body.
     g.save();g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=4;g.lineCap='round';
     g.beginPath();g.ellipse(tx-18,y-height*.52,58,30+p*14,-.35,-1.5,.9+p*.4);g.stroke();
     if(f==='shadow'||f==='rush'){g.beginPath();g.ellipse(tx-24,y-height*.40,66,20,-.3,-1.4,.8);g.stroke();}
     g.restore();if(contact)sigil(g,tx-3,y-54,10+p*15,c,a);
   }
 }
 window.ValeClassStage={roles,moves,render,playbackSpeed};
})();

