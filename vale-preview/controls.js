/* Mobile interaction stays separate from the combat thumb zone. */
(() => {
  const use=$('btnUse'), decor=$('btnDecor'), bar=$('skillBar'), attackBtn=$('btnAtk'), evade=$('btnDash');
  let last='',objectiveUntil=0,combatUntil=0,checkAt=-1,nearThreat=false;
  function showObjective(){objectiveUntil=tGlobal+8;}
  function updateFocus(context){
    const playing=state==='play',world=scene==='world',blocked=panelOpen||menuOpen||dialogOpen||decorMode||$('lootCard').style.display==='block';
    if(playing&&world&&tGlobal>=checkAt){
      checkAt=tGlobal+.14;
      nearThreat=!inSafeZone(player.x,player.y)&&slimes.some(e=>!e.dead&&(e.windup>0||Math.hypot(e.x-player.x,e.y-player.y)<190)&&Math.hypot(e.x-player.x,e.y-player.y)<240);
    }
    if(playing&&world&&(player.hurtT>0||player.cast||player.dashT>0||nearThreat||boss.awake&&!boss.dead))combatUntil=tGlobal+2.5;
    const focus=ValeHUDFocus.choose({playing,blocked,world,editing:window.ValeField?.active,combat:tGlobal<combatUntil,context,lowHealth:player.hp<player.maxHp*.40});
    const b=document.body;
    if(b.dataset.hudFocus!==focus)b.dataset.hudFocus=focus;
    const show=ValeHUDFocus.objective({focus,style:b.dataset.hudStyle,shown:tGlobal<objectiveUntil});
    if($('wrap').classList.contains('vale-show-objective')!==show)$('wrap').classList.toggle('vale-show-objective',show);
  }
  function interaction(pr){
    if(dialogOpen||panelOpen||menuOpen||decorMode||pr.style.display==='none'||!['E','Ação'].includes(pr.querySelector('kbd')?.textContent.trim()))return '';
    const t=pr.textContent.replace(/^Ação\s*/,'').trim();
    if(!t||(!pr.querySelector('kbd'))||t.startsWith('Decorar')||t.startsWith('Abrir o baú')&&scene==='ruin'&&ruinLooted||t.startsWith('Baú vazio'))return '';
    if(t.includes('Recolher agora'))return 'Puxar linha';
    if(t.includes('Puxar linha'))return ''; // Wait for the bite, then show Recolher.
    if(t.includes('Pescar'))return 'Pescar';
    if(t.includes('Conhecer a Asinha'))return 'Falar com Asinha';
    if(t.includes('Regar'))return 'Regar';
    if(t.includes('Plantar'))return 'Plantar';
    if(t.includes('Colher'))return 'Colher';
    if(t.includes('Vendinha'))return 'Vendinha';
    if(t.includes('Bancada'))return 'Fabricar';
    if(t.includes('Caixa de entregas'))return 'Entregas';
    if(t.includes('carroça'))return 'Carroça';
    if(t.includes('Bram')||t.startsWith('Conversar')||t.startsWith('Falar'))return 'Conversar';
    if(t.includes('Guardar')||t.startsWith('Abrir'))return 'Abrir';
    if(t.includes('Dormir'))return 'Dormir';
    if(t.includes('Entrar'))return 'Entrar';
    if(t.includes('Sair'))return 'Sair';
    if(t.includes('Desafiar'))return 'Desafiar';
    return 'Interagir';
  }
  function sync(pr){
    const context=interaction(pr);updateFocus(context);
    if(!isTouchUI()||state!=='play'){document.body.classList.remove('vale-touch');return;}
    document.body.classList.add('vale-touch');
    const clean=!panelOpen&&!menuOpen&&!dialogOpen&&!decorMode&&$('lootCard').style.display!=='block';
    const world=scene==='world';
    const open=world&&clean&&!window.ValeField?.active;
    const label=clean?context:'';
    const deco=scene==='home'&&clean;
    const dashReady=player.dashCd<=0, canAttack=player.atkCd<=0;
    const key=[clean,open,label,deco,dashReady,canAttack,world].join('|');
    if(last===key)return;
    last=key;
    document.body.classList.toggle('vale-controls-blocked',!clean&&!decorMode);
    document.body.classList.toggle('vale-skills-open',open);
    document.body.classList.toggle('vale-has-action',!!label);
    if(!world)bar.style.display='none';
    use.hidden=!label;use.textContent=label;
    if(label)use.setAttribute('aria-label',label);
    decor.hidden=!deco;decor.textContent='Decorar';
    attackBtn.classList.toggle('charging',!canAttack);
    evade.classList.toggle('charging',!dashReady);
  }
  window.ValeControls={sync,showObjective};
})();
