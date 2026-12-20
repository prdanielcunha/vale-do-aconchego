/* Talent tree is explanatory before a choice; no action is implicit. */
(() => {
 const T=ValeTalents,D=$('talentDialog'),P=$('talentBody'),note=$('talentNotice');
 const from=$('talentMenu'),names={madeira:'madeira',pedra:'pedra',cristal:'cristal',tecido:'tecido'};
 function node(tag,text,cls){const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;}
 let resetArmed=false,lastHud='';
 function render(){
   P.textContent='';
   const c=ValeClasses.id,tree=T.trees[c],path=T.getPath();
   if(!tree){P.append(node('p','Escolha uma das cinco classes de combate para abrir sua árvore.','talent-intro'));return;}
   D.style.setProperty('--tree-accent',ValeClasses.get().color);
   P.append(node('p',ValeClasses.get().name+' · Nível '+player.level,'talent-kicker'));
   const passive=node('section',null,'talent-root');passive.append(node('small','PASSIVA CENTRAL'),node('h3',tree.passive[0]),node('p',tree.passive[1]));P.append(passive);
   const paths=node('div',null,'talent-paths'),can=T.safe();
   tree.paths.forEach(([laneName,...nodes],lane)=>{
     const col=node('section',null,'talent-lane');
     col.append(node('h3',laneName));
     nodes.forEach(([label,desc],i)=>{
       const lvl=T.tiers[i],rank=i+1,active=path?.lane===lane&&path.rank>=rank;
       const eligible=(!path||path.lane===lane)&&(path?.rank||0)===i&&player.level>=lvl;
       const box=node('article',null,'talent-node'+(active?' learned':''));
       box.append(node('small',active?'ATIVO':'NÍVEL '+lvl),node('strong',label),node('p',desc));
       if(eligible&&!active){
         const b=node('button',rank===1?'Escolher caminho':'Aprender');b.type='button';b.disabled=!can;
         b.onclick=()=>{if(T.select(lane,rank)){note.textContent=label+' ativo. Salve a partida para guardar a escolha.';render();}};box.append(b);
       }else if(!active&&path?.lane!==lane&&path)box.classList.add('other-lane');
       col.append(box);
     });
     paths.append(col);
   });
   P.append(paths);
   if(path){
     const reset=node('button',resetArmed?'Confirmar redefinição da árvore':'Redefinir este caminho','talent-reset');
     reset.type='button';reset.disabled=!can;reset.onclick=()=>{
       if(!resetArmed){resetArmed=true;note.textContent='Você voltará à raiz. Runas e materiais ficam como estão.';render();return;}
       resetArmed=false;if(T.resetPath()){note.textContent='Árvore redefinida. Você pode escolher o outro caminho.';render();}
     };P.append(reset);
   }
   const forge=node('section',null,'talent-forge'),w=ValeClasses.weapon(),armed=T.rune(),smith=T.smith();
   forge.append(node('h3','Runas de arma'),node('p','Arma ativa: '+(EQUIP[w]?.name||w)+'. Uma runa por arma. A gravação é feita na Bancada da Pedreira.'));
   for(const [id,[label,desc,,material]] of Object.entries(tree.runes)){
     const unlocked=T.snapshot().forged[c]?.includes(id),lvl=id==='thorn'?4:3;
     const box=node('article',null,'talent-rune'+(armed===id?' learned':''));
     box.append(node('small',armed===id?'GRAVADA NESTA ARMA':'NÍVEL '+lvl),node('strong',label),node('p',desc));
     const b=node('button',armed===id?'Remover da arma':unlocked?'Gravar na arma':'Forjar e gravar · 2 essência + 2 '+names[material]);
     b.type='button';b.disabled=!smith||player.level<lvl||(!unlocked&&(essence<2||(mats[material]||0)<2));
     b.onclick=()=>{const ok=armed===id?T.unbind():T.engrave(id);if(ok){note.textContent=armed===id?'Runa removida. Ela pode ser gravada novamente sem custo.':'Runa gravada. Salve a partida para guardar a alteração.';render();}};
     box.append(b);forge.append(box);
   }
   if(!smith)forge.append(node('small','Chegue à Bancada da Pedreira e abra esta tela fora de combate.'));
   P.append(forge);
 }
 function open(){
   if(D.open)return;resetArmed=false;
   closeMenu();panelOpen=true;
   note.textContent=T.safe()?'Escolhas de talento podem ser refeitas na área segura.':'Você pode ler a árvore aqui. Para alterá-la, volte a uma área segura fora de combate.';
   render();D.showModal();D.scrollTop=0;
 }
 function close(){if(D.open)D.close();panelOpen=false;}
 $('talentClose').onclick=close;from.onclick=open;
 D.addEventListener('close',()=>{panelOpen=false;});
 D.addEventListener('cancel',()=>{panelOpen=false;});
 const badge=node('div',null,'talent-buff');badge.hidden=true;badge.id='talentBuff';$('playerCard').append(badge);
 function hud(){
   const c=ValeClasses.id;
   const text=c==='guard'&&T.sc(c,'guard')?'Guarda '+T.sc(c,'guard')+'/3':
     c==='rogue'&&T.ambush?'Emboscada pronta':c==='weaver'&&T.sc(c,'trama')?'Trama '+T.sc(c,'trama')+'/3':'';
   const label=state==='play'&&scene==='world'?text:'';
   if(label===lastHud)return;
   lastHud=label;badge.textContent=label;badge.hidden=!label;
 }
 window.ValeTalentUI={hud};
})();
