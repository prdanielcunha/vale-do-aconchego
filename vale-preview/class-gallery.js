(() => {
 const C=ValeClasses,D=$('classGallery'),panel=$('classCards'),surface=$('galleryHero'),g=surface.getContext('2d');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const Stage=ValeClassStage,roles=Stage.roles,Symbols=window.ValeSkillIcons;
 const icons={
  guard:'<path d="M12 2 2.7 5.7v5.7c0 6 5.2 9.7 9.3 11.2 4.1-1.5 9.3-5.2 9.3-11.2V5.7zM12 7v10m-4-5h8"/>',
  rogue:'<path d="M5 19 3 21m3-7 4 4m-2-2 12-13-2 8-7 7m7-7 3-8-8 2"/>',
  ranger:'<path d="M6 21C20 16 20 8 6 3m0 0 3 9-3 9m3-9h13m-3-3 3 3-3 3"/>',
  mage:'<path d="m4 21 11-11m-1-7 2 3 4 1-3 3 1 4-4-2-3 2 1-4-3-3 4-1z"/>',
  weaver:'<path d="M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10zM12 8v8m-4-4h8"/>'
 };
 let inspect=C.id||'guard',from=null,demo=-Infinity,move=null;
 let loopVersion=0,model=null,direction='auto',walking=false,armor='',visualWeapon='',parts={},frozen=null;
 const bar=document.createElement('div');
 bar.id='galleryModels';bar.setAttribute('role','group');bar.setAttribute('aria-label','Personagem da demonstração');
 bar.style.cssText='display:flex;gap:.5rem;flex-wrap:wrap;padding:.15rem .85rem .65rem';
 const modelButtons=[['menino','Kael'],['menina','Luna']].map(([key,label])=>{
   const b=document.createElement('button');b.type='button';b.dataset.model=key;b.textContent=label;
   bar.append(b);return b;
 });
 const note=document.createElement('small');
 note.textContent='Só no palco · não muda seu personagem';note.style.alignSelf='center';bar.append(note);
 panel.after(bar);
 const controls=document.createElement('div');controls.id='galleryInspection';
 controls.setAttribute('aria-label','Inspeção de movimento e equipamento');
 const P=window.ValeWardrobeParts;
 function selector(label,values,onChange,parent=controls){
   const l=document.createElement('label'),sel=document.createElement('select');l.textContent=label;
   for(const [value,text] of values){const opt=document.createElement('option');opt.value=value;opt.textContent=text;sel.append(opt);}
   sel.onchange=()=>{onChange(sel.value);pose(performance.now());};l.append(sel);parent.append(l);return sel;
 }
 const armorOptions=P?Object.entries(P.profiles).map(([id,p])=>[id,p.name]):[];
 selector('Ângulo',[['auto','Combate · arte original'],['down','Frente · arte original'],['right','Direita (rig em revisão)'],['up','Costas (rig em revisão)'],['left','Esquerda (rig em revisão)']],v=>{direction=v;demo=-Infinity;frozen=null;});
 const movementSelect=selector('Movimento',[['idle','Parado / ataque'],['walk','Andar (rig em revisão)']],v=>{walking=v==='walk';demo=-Infinity;frozen=null;});
 selector('Traje',[['','Visual da classe'],...armorOptions],v=>{armor=v;parts={};for(const sel of pieceSelectors)sel.value='';});
 const weaponSelect=selector('Arma',[['','Arma da classe']],v=>{visualWeapon=v;});
 const pieceSelectors=[];
 const detail=document.createElement('details');detail.id='galleryParts';const summary=document.createElement('summary');summary.textContent='Personalizar peças';detail.append(summary);
 const pieces=document.createElement('div');pieces.className='gallery-part-grid';detail.append(pieces);controls.append(detail);
 if(P)for(const slot of P.slots){
   pieceSelectors.push(selector(P.labels[slot],[['','Mesmo traje'],...armorOptions],v=>{if(v)parts[slot]=v;else delete parts[slot];},pieces));
 }
 // The expanded slot controls remain optional on mobile; no saved gear is changed.
 bar.after(controls);
 if(new URLSearchParams(location.search).get('inspecao')!=='1')controls.style.display='none';
 const ref=document.createElement('details');ref.id='galleryReference';ref.open=true;
 const rs=document.createElement('summary');rs.textContent='Desenho original da classe';ref.append(rs);
 const original=document.createElement('div');original.setAttribute('role','img');original.className='gallery-reference-image';original.style.width='min(100%,140px)';ref.append(original);
 const rc=document.createElement('small');rc.textContent='Arte original da classe · movimentos de combate no palco frontal.';ref.append(rc);controls.append(ref);
 const scrubLabel=document.createElement('label');scrubLabel.textContent='Inspecionar quadro da habilidade';
 const scrub=document.createElement('input');scrub.type='range';scrub.min='0';scrub.max='100';scrub.step='1';scrub.value='0';
 scrub.setAttribute('aria-label','Quadro da habilidade de 0 a 100 por cento');
 scrub.oninput=()=>{if(!move)return;walking=false;movementSelect.value='idle';frozen=(move.duration*(Number(scrub.value)/100))/Stage.playbackSpeed(reduce.matches);pose(performance.now());};
 scrubLabel.append(scrub);controls.append(scrubLabel);
 function refreshReference(){
   const i=['guard','rogue','ranger','mage','weaver'].indexOf(inspect);
   const ranges=[[55,415],[425,780],[793,1140],[1155,1535],[1555,1920]];
   const [x,right]=ranges[Math.max(0,i)],y=model==='menina'?386:0,h=model==='menina'?407:386,w=right-x;
   original.style.aspectRatio=w+'/'+h;
   original.style.backgroundSize=(1983/w*100)+'% '+(793/h*100)+'%';
   original.style.backgroundPosition=(x/(1983-w)*100)+'% '+(y/(793-h)*100)+'%';
   original.setAttribute('aria-label',(model==='menina'?'Luna':'Kael')+' · '+(C.definitions[inspect]?.name||'Guardião'));
   ref.hidden=i<0;
 }
 function refreshWeapons(){
   weaponSelect.textContent='';const opts=[['','Arma da classe'],...(P?.classWeapons?.[inspect]||[]).map(v=>[v,typeof EQUIP!=='undefined'?EQUIP[v]?.name||v:v])];
   for(const [value,text] of opts){const opt=document.createElement('option');opt.value=value;opt.textContent=text;weaponSelect.append(opt);}
   visualWeapon='';weaponSelect.value='';
 }
 function stageEquipment(){
   if(!P||(!armor&&!visualWeapon&&!Object.keys(parts).length))return undefined;
   const base=armor||({guard:'armaduraCavaleiro',rogue:'couro',ranger:'tunicaFloresta',mage:'manto',weaver:'vesteAurora'}[inspect]||'fazendeiro');
   return {armor:base,hat:'nenhum',weapon:visualWeapon||C.definitions[inspect]?.weapon||'espada',...(armor||Object.keys(parts).length?{parts:Object.fromEntries(P.slots.map(slot=>[slot,parts[slot]||base]))}:{})};
 }
 function setModel(gender){
   model=gender==='menina'?'menina':'menino';
   for(const b of modelButtons){
     const active=b.dataset.model===model;
     b.setAttribute('aria-pressed',String(active));
     b.classList.toggle('class-model-active',active);
   }
   surface.setAttribute('aria-label','Demonstração visual · '+(model==='menina'?'Luna':'Kael'));
   demo=-Infinity;frozen=null;refreshReference();
   pose(performance.now());
 }
 for(const b of modelButtons)b.onclick=()=>setModel(b.dataset.model);
 const cards=new Map(),moveButtons=new Map(),movesPanel=$('classSkills');
 for(const [id,p] of Object.entries(C.definitions)){
   const b=document.createElement('button');b.type='button';b.dataset.class=id;
   b.className='class-card';
   b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+icons[id]+'</svg><span>'+p.name+'</span>';
   b.onclick=()=>show(id);panel.append(b);cards.set(id,b);
 }
 function select(entry,play,focus=false){
   move=entry;frozen=null;scrub.value='0';demo=play?performance.now():-Infinity;if(play){walking=false;movementSelect.value='idle';}
   for(const [slot,b] of moveButtons)b.setAttribute('aria-pressed',String(slot===entry.slot));
   if(focus)moveButtons.get(entry.slot)?.focus?.();
   const cost=entry.mana?' '+entry.mana+' mana · '+entry.cooldown+' s.':'';
   $('classMoveInfo').textContent=entry.description+cost;
   $('classGalleryDemo').setAttribute('aria-label','Ver golpe: '+entry.name);
   pose(performance.now());
 }
 function show(id){
   const p=C.definitions[id],role=roles[id]||roles.classic;
   inspect=p?id:'classic';refreshWeapons();refreshReference();
   for(const [k,b] of cards)b.setAttribute('aria-pressed',String(inspect===k));
   $('classRole').textContent=role[0];$('className').textContent=p?.name||'Aventureiro';
   $('classSummary').textContent=role[1];
   if(p&&window.ValeTalents){const b=document.createElement('strong');b.className='gallery-passive';b.textContent='Passiva: '+window.ValeTalents.trees[id].passive[0];$('classSummary').append(b);}$('classGalleryApply').textContent=p?'Escolher '+p.name:'Manter modo clássico';
   $('movesLabel').textContent=p?'TOQUE PARA TESTAR NO PALCO':'ATAQUE BÁSICO';
   $('classGalleryClassic').setAttribute('aria-pressed',String(!p));
   D.style.setProperty('--class-accent',role[2]);
   movesPanel.textContent='';moveButtons.clear();
   const entries=Stage.moves(inspect);
   entries.forEach((entry,i)=>{
     const b=document.createElement('button');b.type='button';b.dataset.move=entry.slot;
     const icon=Symbols?.get(inspect,entry.slot);
     const badge=document.createElement('b');badge.className='gallery-skill-gem';badge.setAttribute('aria-hidden','true');
     if(icon){badge.innerHTML=icon.svg;b.dataset.glyph=icon.key;b.style.setProperty('--skill-main',icon.main);b.style.setProperty('--skill-rim',icon.rim);}
     else badge.textContent='⚔';
     const label=document.createElement('span');label.className='gallery-skill-name';label.textContent=entry.name;
     const num=document.createElement('small');num.textContent=i===0?'ATAQUE BÁSICO':'HABILIDADE '+i;num.className='gallery-skill-slot';
     const copy=document.createElement('span');copy.append(num,label);
     b.append(badge,copy);b.onclick=()=>select(entry,true);movesPanel.append(b);moveButtons.set(entry.slot,b);
   });
   select(entries[0],false);
 }
 function pose(now){
   if(!D.open||!move)return;
   rc.textContent=(!stageEquipment()&&!walking&&['auto','down'].includes(direction))?'Arte original da classe · movimentos de combate no palco frontal.':'Rig modular experimental · ângulos, caminhada e peças ainda em revisão.';
   Stage.render(g,surface.width,surface.height,{id:inspect,move,age:frozen??((now-demo)/1000),look:model?{...look,gender:model,hair:model===look.gender?look.hair:0}:look,actor:drawHero,reduced:reduce.matches,direction,walking,walk:now/155,equip:stageEquipment()});
 }
 function open(b){
   if(D.open)return;
   from=b;const version=++loopVersion;
   D.showModal();D.scrollTop=0;setModel(look.gender);show(C.id||(state==='create'?'guard':'classic'));
   const active=cards.get(inspect)||cards.values().next().value;active?.focus?.({preventScroll:true});
   let last=-Infinity;
   function tick(t){if(!D.open||version!==loopVersion)return;if(t-last>=33){pose(t);last=t;}requestAnimationFrame(tick);}
   requestAnimationFrame(tick);
 }
 function close(){if(D.open)D.close();}
 D.addEventListener('close',()=>{loopVersion++;from?.focus?.({preventScroll:true});from=null;});
 $('classEntry').onclick=()=>open($('classEntry'));
 $('classMenu').onclick=()=>open($('classMenu'));
 $('classGalleryClose').onclick=close;
 $('classGalleryClassic').onclick=()=>show('classic');
 $('classGalleryDemo').onclick=()=>select(move,true);
 $('classGalleryApply').onclick=()=>{
   if(!C.pick(inspect==='classic'?null:inspect)){toast('Troque de classe em área segura, fora de combate.',2100);return;}
   close();if(state==='play'){toast((C.get()?.name||'Modo clássico')+' equipado.',1550);}
 };
 const lab=new URLSearchParams(location.search);
 if(lab.get('laboratorio')==='classes'){
   open($('classEntry'));
   if(lab.get('personagem')==='luna')setModel('menina');
   const requested=lab.get('classe');
   if(Object.hasOwn(C.definitions,requested))show(requested);
 }
})();
