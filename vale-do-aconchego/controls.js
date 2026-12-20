/* Mobile interaction stays separate from the combat thumb zone. */
(() => {
  const use=$('btnUse'), decor=$('btnDecor'), bar=$('skillBar'), attackBtn=$('btnAtk'), evade=$('btnDash');
  let last='';
  function interaction(pr){
    if(dialogOpen||panelOpen||menuOpen||decorMode||pr.style.display==='none')return '';
    const t=pr.textContent.replace(/^Ação\s*/,'').trim();
    if(!t||(!pr.querySelector('kbd'))||t.startsWith('Decorar')||t.startsWith('Abrir o baú')&&scene==='ruin'&&ruinLooted||t.startsWith('Baú vazio'))return '';
    if(t.includes('Regar'))return 'Regar';
    if(t.includes('Plantar'))return 'Plantar';
    if(t.includes('Colher'))return 'Colher';
    if(t.includes('Vendinha'))return 'Vendinha';
    if(t.includes('Bram')||t.startsWith('Conversar')||t.startsWith('Falar'))return 'Conversar';
    if(t.includes('Guardar')||t.startsWith('Abrir'))return 'Abrir';
    if(t.includes('Dormir'))return 'Dormir';
    if(t.includes('Entrar'))return 'Entrar';
    if(t.includes('Sair'))return 'Sair';
    if(t.includes('Desafiar'))return 'Desafiar';
    return 'Interagir';
  }
  function sync(pr){
    if(!isTouchUI()||state!=='play'){document.body.classList.remove('vale-touch');return;}
    document.body.classList.add('vale-touch');
    const clean=!panelOpen&&!menuOpen&&!dialogOpen&&!decorMode&&$('lootCard').style.display!=='block';
    const world=scene==='world';
    const open=world&&clean;
    const label=clean?interaction(pr):'';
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
  window.ValeControls={sync};
})();
