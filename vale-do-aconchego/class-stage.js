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
 function render(g,w,h,{id,move,age,look,actor,reduced=false,direction='auto',walking=false,walk=0,equip}){
   g.clearRect(0,0,w,h);
   const authored=!!window.ValeClassFront?.ready?.()&&id!=='classic'&&!equip&&!walking&&['auto','down'].includes(direction);
   if(!authored&&(walking||direction!=='auto')){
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
   const leftTarget=(id==='guard'&&f==='blade')||(id==='rogue'&&f==='knife')||(['mage','weaver'].includes(id)&&ranged);
   const tx=leftTarget?w*(ranged?.18:.27):close?w*.73:w*.80, y=h*.85, s=h/132;
   const boost=f==='rush'?47*ease((time-(move?.release||0))/.12):f==='stride'? -34*ease((time-(move?.release||0))/.13):0;
   const settle=age>=0?1-ease((time-move.duration)/.36):0;
   const step=f==='shield'&&on?18*ease(time/Math.max(.001,move.release))*(1-ease((time-move.release)/Math.max(.001,move.duration-move.release))):0;
   const baseX=w*(.50+((id==='guard'||id==='rogue'?.50:leftTarget?.55:close?.45:.37)-.50)*settle);
   const x=authored?w*(id==='ranger'?.39:.50):baseX+(on?boost:0)+step;
   const after=on&&time>=move.release;
   const p=after?Math.max(0,(time-move.release)/(ranged?.38:.44)):0;
   const a=Math.max(0,1-p);
   const contact=after&&p>.18;
   // Training floor tracks the actor, with a physically separate target bay.
   ring(g,w/2,y+2,w*.42,15,c,.26,1);
   const feet=authored?window.ValeClassFront.geometry(id,look.gender,move,real?time:-1,x,y,h*.74):null;
   ring(g,feet?.x??x,y,33,9,c,.68,1.4);
   if(on&&(ranged||ally||close||f==='pulse')){
     target(g,tx,y,ally,contact);
     if(f==='circle'||f==='pulse')target(g,w*.535,y+11,ally,contact);
   }
   if(after&&f==='veil'){g.save();g.globalAlpha=.42+Math.min(1,p)*.35;}
   const cast=real?{...move,name:move.kind,elapsed:time,dir:{x:1,y:0}}:null;
   const facing=id==='ranger'?'right':'down';
   const front=authored?window.ValeClassFront.draw(g,x,y,h*.74,{id,gender:look.gender,move,time:real?time:-1}):null;
   if(front&&real&&g.canvas?.dataset)g.canvas.dataset.stageCast=id+':'+move.slot+':'+look.gender;
   if(!authored)actor(g,x,y,s,{...look,dir:facing,face:1,moving:false,sword:true,avatarPreview:true,previewClass:id,cast,equip});
   if(after&&f==='veil')g.restore();
   if(!after||p>=1)return;
   const FX=window.ValeFX;
   const releaseSocket=front?window.ValeClassFront.geometry(id,look.gender,move,move.release,x,y,h*.74).socket:null;
   const anchor=releaseSocket?{x:releaseSocket.x-x,y:releaseSocket.y-y}:window.ValeClassArt?.socket(id,look.gender,facing,{...move,elapsed:move.release},102*s);
   if(ranged){
     const from=x+(anchor?.x??55),py=y+(anchor?.y??-122);
     const q=Math.min(1,p*1.6),px=from+(tx-from)*q,yy=py+(y-55-py)*q;
     const nature=id==='weaver',magic=id==='mage'||nature;
     if(q<1){
       if(nature&&f==='thread'){
         g.save();g.strokeStyle='#a4ffcd';g.lineWidth=2.8;g.globalAlpha=.8;
         g.beginPath();g.moveTo(from,py);g.quadraticCurveTo((from+px)/2,py-24*Math.sin(q*Math.PI),px,yy);g.stroke();g.restore();
         if(FX?.spellOrb)FX.spellOrb(g,px,yy,'nature','thread',time,9,1);
       }else if(magic&&FX?.spellOrb)FX.spellOrb(g,px,yy,nature?'nature':'arcane',f,time,13,1);
       else if(FX?.arrowArt)FX.arrowArt(g,px,yy,Math.atan2(y-55-py,tx-from),f==='precise');
       else sigil(g,px,yy,9,c,1);
     }else if(magic&&FX?.spellField)FX.spellField(g,tx,y-8,nature?'nature':'arcane','impact',p,35,a);
     else ring(g,tx,y-54,7+28*p,9+22*p,c,a,2);
   }else if(tactical){
     const ro=f==='bond'?tx:x, col=f==='veil'?'#eab1f1':c;
     const k=['pulse','circle','taunt'].includes(f)?132:43;
     if((id==='mage'||id==='weaver')&&FX?.spellField)FX.spellField(g,ro,y-4,id==='weaver'?'nature':'arcane',f,p,k*.64,a);
     else ring(g,ro,y-4,10+p*k,6+p*k*.37,col,a,f==='barrier'||f==='ward'?3:2);
     if(f==='bond'){
       g.save();g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=2.5;g.beginPath();
       g.moveTo(x+(anchor?.x??32),y+(anchor?.y??-100));g.quadraticCurveTo((x+tx)*.5,y-149,tx,y-57);g.stroke();g.restore();
     }
     for(let j=0;j<(id==='mage'||id==='weaver'?0:reduced?2:5);j++){
       const px=ro+Math.cos(j*1.65)*(15+p*k*.56),py=y-22-Math.sin(j*.8+p)*38-p*36;
       sigil(g,px,py,5+j*.4,col,a);
     }
     if(f==='taunt'){g.fillStyle='#ffe3a4';g.font='bold 22px system-ui';g.fillText('!',tx-4,y-91);}
     if(ally){g.fillStyle=c;g.font='bold 16px system-ui';g.fillText(f==='bond'?'+50%':'+24%',tx-17,y-89-p*12);}
   }else if(f==='shield'){
     g.save();g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=4;g.lineJoin='round';
     const xx=x+(anchor?.x??61)+p*48,yy=y+(anchor?.y??-100);
     for(let j=0;j<3;j++){g.beginPath();g.moveTo(xx-j*12-7,yy-21);g.lineTo(xx-j*12,yy);g.lineTo(xx-j*12-7,yy+21);g.stroke();}
     g.restore();if(contact)sigil(g,tx-3,y-54,10+p*15,c,a);
   }else{
     g.save();g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=3.5;g.lineCap='round';
     g.beginPath();g.ellipse(tx+(leftTarget?14:-14),y-78,id==='guard'?45:55,20+p*12,leftTarget?.30:-.30,leftTarget?2.1:-1.35,leftTarget?4.35:.98+p*.38);g.stroke();
     if(f==='shadow'||f==='rush'){g.beginPath();g.ellipse(tx-18,y-73,57,15,-.34,-1.35,.81);g.stroke();}
     g.restore();if(contact)sigil(g,tx-3,y-54,10+p*15,c,a);
   }
 }
 window.ValeClassStage={roles,moves,render,playbackSpeed};
})();

