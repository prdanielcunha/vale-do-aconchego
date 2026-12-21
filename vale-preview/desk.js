(() => {
  const store=VitralVault.create({
    getItem:k=>window.localStorage.getItem('vale-preview:'+k),
    setItem:(k,v)=>window.localStorage.setItem('vale-preview:'+k,v)
  });
  const later='vale-preview:vale-vitral-resume-v4';
  const prefs=ValeOptions.create({getItem:k=>localStorage.getItem('vale-preview:'+k),setItem:(k,v)=>localStorage.setItem('vale-preview:'+k,v)});
  let options=prefs.read(), lastWrite=Date.now(), stopping=false;
  muted=options.muted;updateSoundBtns();document.body.dataset.hudStyle=options.hud;
  let current=null, pane='', from=null, tab='farm', message='', feedId=null, selectedItem=null;
  const modal=document.createElement('dialog');
  modal.id='valeDesk';modal.setAttribute('aria-labelledby','deskTitle');
  document.body.append(modal);
  function el(tag,cls,content){
    const n=document.createElement(tag);
    if(cls)n.className=cls;if(content!=null)n.textContent=content;
    return n;
  }
  function button(text,run,cls=''){
    const n=el('button','desk-btn '+cls,text);n.type='button';n.addEventListener('click',run);return n;
  }
  function recent(){
    try{const v=store.read();return v.slots[v.active]||v.slots.filter(Boolean).sort((a,b)=>b.savedAt-a.savedAt)[0]||null;}catch{return null;}
  }
  function say(note){message=note;const n=$('deskMessage');if(n)n.textContent=note;else toast(note,3600);}
  function safe(fn){
    try{fn();}catch(e){say(e.name==='QuotaExceededError'?'O espaço do navegador acabou. Copie um código de segurança antes de sair.':e.message||'Não foi possível salvar neste aparelho.');}
  }
  function record(){return {code:makeSaveCode(),savedAt:Date.now(),name:player.name,day,level:player.level};}
  function saveNow(){
    if(stopping||state!=='play')throw Error('Abra um jogo para salvar.');
    const d=store.read();
    if(current===null){
      const slot=firstFree(d);
      if(slot<0)throw Error('Os seis espaços estão ocupados. Abra Minhas partidas para exportar uma cópia.');
      store.save(slot,record(),{newSlot:true,makeActive:true});current=slot;
    }else{
      if(!d.slots[current])throw Error('O espaço ativo não está mais disponível. Exporte um código antes de sair.');
      store.save(current,record(),{replace:true,makeActive:true});
    }
    lastWrite=Date.now();title();
  }
  function timedSave(){
    if(stopping||current===null||state!=='play'||modal.open||document.hidden||!prefs.due(options.minutes,lastWrite,Date.now()))return;
    try{saveNow();}catch{
      lastWrite=Date.now();
      say('O salvamento automático falhou. Exporte uma cópia em Minhas partidas.');
    }
  }
  setInterval(timedSave,1000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)timedSave();});
  let savedMark;
  function quick(){
    try{
      saveNow();
      if(modal.open){say('Progresso salvo neste navegador.');return;}
      $('quickSaveBtn').dataset.saved='true';$('quickSaved').textContent='Salvo';
      clearTimeout(savedMark);
      savedMark=setTimeout(()=>{delete $('quickSaveBtn').dataset.saved;$('quickSaved').textContent='';},1900);
    }catch(e){if(!modal.open)show('saves');say(e.message||'Não foi possível salvar. Exporte uma cópia.');}
  }
  function firstFree(d){return d.slots.indexOf(null);}
  function title(){
    const sv=recent(),box=$('continueBox');
    box.hidden=!sv;
    $('create').dataset.hasSave=String(!!sv);
    $('startBtn').className=sv?'entry-secondary':'entry-primary';
    $('startBtn').textContent=sv?'Nova aventura':'Entrar no Vale';
    if(sv){
      $('continueTitle').textContent=sv.title;
      $('continueSub').textContent=sv.title+' · Dia '+sv.day;
    }

  }
  function prepare(code){
    const raw=String(code||'').trim(),parts=raw.split('.');
    if(!/^VALE[34]\./.test(raw)||raw.length>400000||parts.length!==3||saveChecksum(parts[1])!==parts[2])throw Error('O código está incompleto ou inválido. Nada foi alterado.');
    const d=JSON.parse(decodeURIComponent(escape(atob(parts[1]))));
    if(![3,4].includes(d?.v)||typeof d.name!=='string'||!Array.isArray(d.friends))throw Error('O código não corresponde a um progresso do Vale.');
    return {code:raw,savedAt:Date.now(),name:d.name,day:d.day,level:d.level};
  }
  function loadAt(i){
    const data=store.read(),sv=data.slots[i];
    if(!sv)throw Error('Este espaço está vazio.');
    prepare(sv.code);
    if(state==='play'){
      sessionStorage.setItem(later,String(i));
      // Restoring the current slot must never replace it with the unsaved session.
      stopping=true;
      location.reload();return;
    }
    if(!loadSaveCode(sv.code))throw Error('Não consegui abrir este progresso. Ele não foi apagado.');
    store.activate(i);current=i;lastWrite=Date.now();close();
    $('nameInput').value=player.name;
    enterGame('Bem-vindo de volta, '+player.name+'.');
  }
  function start(){
    if(state!=='create')return;
    try{
      const i=firstFree(store.read());
      if(i<0){show('saves');say('Os seis espaços estão ocupados. Exporte e libere um deles para começar outro jogo.');return;}
      player.name=$('nameInput').value.trim().slice(0,14)||(look.gender==='menina'?'Luna':'Kael');
      window.ValeField?.load(null,[],0);
      store.save(i,record(),{newSlot:true,makeActive:true});current=i;lastWrite=Date.now();
      close();enterGame('Bem-vindo ao Vale, '+player.name+'.');
    }catch(e){
      if(!lsAvailable()&&state==='create'){
        player.name=$('nameInput').value.trim().slice(0,14)||(look.gender==='menina'?'Luna':'Kael');
        enterGame('Salvamento local indisponível. Use Minhas partidas para copiar um código antes de sair.');
      }else say(e.message||'Não consegui criar o espaço. Nenhum progresso foi substituído.');
    }
  }
  function close(){
    if(!modal.open)return;
    modal.close();
  }
  modal.addEventListener('close',()=>{
    pane='';message='';
    if(state==='play')panelOpen=false;
    if(from?.isConnected)from.focus({preventScroll:true});
    from=null;
  });
  modal.addEventListener('click',e=>{if(e.target===modal)close();});
  function show(name){
    const open=modal.open;
    if(!open)from=document.activeElement;
    if(state==='play'){panelOpen=true;keys={};joyVec.x=joyVec.y=0;}
    pane=name;message='';draw();
    if(!open)modal.showModal();
    modal.querySelector('.desk-close')?.focus({preventScroll:true});
  }
  let lastHUD='';
  function syncHUD(){
    window.ValeQuickItems?.sync();
    const hidden=state!=='play'||panelOpen||dialogOpen||menuOpen||decorMode;
    const sig=String(hidden)+'/'+menuOpen;
    if(sig!==lastHUD){$('hudRail').hidden=hidden&&!menuOpen;lastHUD=sig;}
  }
  function shell(){
    modal.replaceChildren();
    const header=el('header','desk-header');
    const a=el('div');a.append(el('small','desk-eyebrow','VITRAL VIVO · DIÁRIO DO VALE'),el('h2','',pane==='saves'?'Minhas partidas':pane==='settings'?'Configurações':pane==='camera'?'Câmera':pane==='status'?'Herói e efeitos':'Inventário'));
    a.lastChild.id='deskTitle';
    const x=button('×',close,'desk-close');x.setAttribute('aria-label','Fechar');
    header.append(a,x);
    const status=el('p','desk-status',message);status.id='deskMessage';status.setAttribute('role','status');
    const body=el('div','desk-body');modal.append(header,status,body);
    return body;
  }
  function detail(label,run){
    const line=el('details','desk-backup'),sum=el('summary','',label);
    line.append(sum);run(line);return line;
  }
  function formField(parent,tag,labelText,value=''){
    const label=el('label','desk-field',labelText),field=el(tag);field.value=value;
    if(tag==='input')field.maxLength=42;
    label.append(field);parent.append(label);return field;
  }
  function miniForm(box,placeholder,initial,action,confirmText){
    box.replaceChildren();
    const input=placeholder?formField(box,'input',placeholder,initial):null;
    const row=el('div','desk-actions');
    const yes=button(confirmText,()=>safe(()=>action(input?.value)),'primary');
    const no=button('Cancelar',()=>draw());row.append(yes,no);box.append(row);
    (input||no).focus();
  }
  async function copy(field){
    try{await navigator.clipboard.writeText(field.value);say('Código copiado.');}
    catch{
      field.focus();field.select();
      let ok=false;try{ok=document.execCommand('copy');}catch{}
      say(ok?'Código copiado.':'Selecione e copie o código manualmente.');
    }
  }
  function importCode(code){
    const d=store.read(),i=firstFree(d);
    if(i<0)throw Error('Libere um espaço antes de importar. Nada foi substituído.');
    const data=prepare(code);
    store.save(i,data,{newSlot:true});
    title();
    if(modal.open){message='Código importado no espaço '+(i+1)+'.';draw();}
    else {show('saves');say('Código importado no espaço '+(i+1)+'.');}
  }
  function saves(body){
    let data;
    try{data=store.read();}catch(e){say(e.message);data={active:null,slots:[]};}
    const ongoing=state==='play';
    const first=el('div','desk-summary');
    const here=current!==null?data.slots[current]:null;
    first.append(el('strong','',here?(options.minutes?'Automático a cada '+options.minutes+' min':'Salvamento automático desligado'):'Seu progresso, do seu jeito'),
      el('p','',here?'Espaço '+(current+1)+' · '+here.title+' · neste aparelho':ongoing?'Sem espaço ativo. Guarde uma cópia do código.':'Até seis jogos independentes neste navegador. A prévia e o jogo oficial não compartilham espaços.'));
    if(ongoing)first.append(button('Salvar agora',quick,'primary'));
    first.append(button('Configurações',()=>show('settings')));
    body.append(first);
    const list=el('div','desk-slots');
    data.slots.forEach((sv,i)=>{
      const card=el('article','desk-slot'+(current===i?' selected':''));
      const top=el('div','desk-slot-top');
      const pin=el('span','desk-number',String(i+1).padStart(2,'0'));
      const text=el('div');text.append(el('h3','',sv?.title||'Espaço vazio'));
      if(sv){
        const date=sv.savedAt?new Date(sv.savedAt).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'}):'';
        text.append(el('p','',sv.name+' · Dia '+sv.day+' · Nv. '+sv.level+(date?' · '+date:'')));
      }
      if(current===i)text.append(el('span','desk-badge','EM JOGO'));
      top.append(pin,text);card.append(top);
      const actions=el('div','desk-actions'),inline=el('div','desk-inline');card.append(actions,inline);
      if(sv){
        if(ongoing)actions.append(button('Restaurar',()=>{
          miniForm(inline,'',null,()=>loadAt(i),'Restaurar salvamento');
          inline.prepend(el('p','','Abrir “'+sv.title+'”? O progresso ainda não salvo da partida atual será descartado.'));
        },'primary'));
        else actions.append(button('Continuar',()=>safe(()=>loadAt(i)),'primary'));
        actions.append(button('Renomear',()=>miniForm(inline,'Nome do salvamento',sv.title,name=>{store.rename(i,name);message='Nome atualizado.';title();draw();},'Salvar nome')));
        if(ongoing&&current!==i)actions.append(button('Substituir',()=>{miniForm(inline,'',null,()=>{
          store.save(i,record(),{name:sv.title,replace:true});message='Cópia atualizada. Seu espaço ativo não mudou.';draw();
        },'Confirmar substituição');inline.prepend(el('p','','Substituir “'+sv.title+'” por uma cópia do jogo atual?'));}));
        if(current!==i)actions.append(button('Apagar',()=>{miniForm(inline,'',null,()=>{
          store.remove(i);message='Espaço apagado.';title();draw();
        },'Confirmar exclusão');inline.prepend(el('p','','Apagar “'+sv.title+'” deste navegador?'));},'danger'));
        card.append(detail('Copiar código deste espaço',d=>{const f=formField(d,'textarea','Código de segurança',sv.code);f.readOnly=true;d.append(button('Copiar código',()=>copy(f)));}));
      }else if(ongoing){
        actions.append(button('Salvar cópia aqui',()=>miniForm(inline,'Nome da cópia (opcional)','',name=>{
          store.save(i,record(),{name,newSlot:true,makeActive:current===null});if(current===null){current=i;lastWrite=Date.now();}
          message='Progresso guardado no espaço '+(i+1)+'.';draw();
        },'Salvar cópia')));
      }
      list.append(card);
    });
    body.append(list);
    if(ongoing)body.append(detail('Exportar o jogo aberto',d=>{const f=formField(d,'textarea','Código de segurança',record().code);f.readOnly=true;d.append(button('Copiar código',()=>copy(f)));}));
    body.append(detail('Importar um código',d=>{const f=formField(d,'textarea','Cole o código VALE4 ou VALE3');d.append(button('Importar em um espaço vazio',()=>safe(()=>importCode(f.value)),'primary'));}));
    if(ongoing)body.append(button('Salvar e voltar à tela inicial',()=>safe(()=>{
      saveNow();stopping=true;location.reload();
    })));
  }
  const categories={farm:'Fazenda',materials:'Materiais',supplies:'Consumíveis',gear:'Equipamentos',home:'Decoração'};
  const materialDesc={madeira:'Construção e fabricação.',pedra:'Oficina e estruturas.',cristal:'Fabricação e melhorias.',tecido:'Confecção de roupas.',couro:'Confecção de equipamentos.',fioDourado:'Fabricação de itens raros.'};
  function inventory(body){
    const nav=el('div','desk-tabs');nav.setAttribute('role','group');nav.setAttribute('aria-label','Categorias do inventário');
    for(const [key,value] of Object.entries(categories)){
      const b=button(value,()=>{tab=key;draw();modal.querySelector('[data-tab="'+key+'"]').focus();});
      b.setAttribute('aria-pressed',String(tab===key));b.dataset.tab=key;nav.append(b);
    }
    const balance=el('div','desk-summary');
    balance.append(el('strong','',coins.toLocaleString('pt-BR')+' moedas'),
      el('p','','Vida '+Math.ceil(player.hp)+'/'+player.maxHp+' · Mana '+Math.ceil(mana)+'/100 · Energia '+Math.ceil(energy)+'/'+energyMax));
    body.append(balance,nav);
    const rows=[];
    const add=(icon,name,desc,n,action=null,key=null)=>{if(n>0)rows.push({icon,name,desc,n,action,key:key||action?.id?.replace(/^(seed|potion|wear)-/,(_,s)=>(s==='wear'?'gear':s)+':')||name});};
    function apply(id,fn,msg){
      const before=modal.scrollTop;fn();updateHUD();
      message=msg;draw();
      modal.scrollTop=before;
      (modal.querySelector('[data-action="'+id+'"]:not(:disabled)')||modal.querySelector('[data-tab="'+tab+'"]'))?.focus({preventScroll:true});
    }
    function potionWhy(k){
      if(k==='vida'&&player.hp>=player.maxHp)return 'Vida cheia';
      if(k==='mana'&&mana>=100)return 'Mana cheia';
      if(k==='energia'&&energy>=energyMax)return 'Energia cheia';
      if(k==='resistencia'&&resistT>0)return 'Efeito ativo';
      if(k==='vento'&&(windArmed||delivery?.wind))return 'Efeito ativo';
      return '';
    }
    if(tab==='farm'){
      const cropIcons={morango:'🍓',abobora:'🎃',flor:'✿'};
      for(const [id,c] of Object.entries(CROPS)){
        add('◈','Semente de '+c.name,'Plante e regue no canteiro.',seeds[id],{
          id:'seed-'+id,label:selectedSeed===id?'Selecionada':'Selecionar',disabled:selectedSeed===id,active:selectedSeed===id,
          run:()=>apply('seed-'+id,()=>{selectedSeed=id;},c.name+' será usada no próximo plantio.')
        });
        add(cropIcons[id],c.name,'Colheita. Venda na vendinha da Lina.',harvest[id],null,'crop:'+id);
      }
      for(const [id,f] of Object.entries(ValeWaters.fish))add('◇',f.name,'Peixe do vale. A Lina paga '+f.price+' moedas por unidade.',ValeField.stock[id]||0,null,'fish:'+id);
    }else if(tab==='materials'){
      for(const [k,v] of Object.entries(MAT_INFO))add(v.icon,v.name,materialDesc[k]||'Material de fabricação.',mats[k],null,'mat:'+k);
      add('✦','Essência','Use para fabricar poções.',essence,null,'essence');
      add('✧','Essência Aurora','Use no treinamento de Luminhos.',essenceAurora,null,'essenceAurora');
      add('◆','Pedra de Habilidade','Melhora habilidades dos Luminhos no álbum.',skillStones,null,'skillStones');
    }else if(tab==='supplies'){
      for(const [k,v] of Object.entries(POTIONS)){
        const why=potionWhy(k);
        add('⚗',v.name,v.desc,potions[k],{id:'potion-'+k,label:why||'Usar',disabled:!!why,
          run:()=>{if(potions[k]>0&&!potionWhy(k))apply('potion-'+k,()=>usePotion(k),v.name+' usada.');}});
      }
      const pets=followingFriends();
      const target=pets.find(fr=>String(fr.id)===feedId)||pets[0];
      if(pets.length>1){
        const lbl=el('label','desk-feed','Dar comida para '),select=el('select');
        for(const fr of pets){const opt=el('option','',fr.name);opt.value=String(fr.id);select.append(opt);}
        select.value=String(target.id);select.onchange=()=>{feedId=select.value;draw();modal.querySelector('.desk-feed select')?.focus();};
        lbl.append(select);body.append(lbl);
      }
      for(const [k,v] of Object.entries(FOODS)){
        const why=!target?'Sem Luminho seguindo':target.satiety>=100?'Luminho sem fome':'';
        add(v.icon,v.name,v.desc+' · alimento de Luminho'+(target?' · '+target.name+': saciedade '+Math.round(target.satiety)+'/100.':'.'),
          foods[k],{id:'feed-'+k,label:why||'Alimentar',disabled:!!why,
          run:()=>{if(followingFriends().includes(target)&&target.satiety<100&&foods[k]>0)
            apply('feed-'+k,()=>feedFriendFromBag(target,k),target.name+' comeu '+v.name+'.');}});
      }
    }else if(tab==='gear'){
      const active=el('div','desk-equipped');active.setAttribute('aria-label','Equipamento atual');
      for(const [slot,label] of Object.entries({weapon:'Arma',armor:'Roupa',hat:'Cabeça'})){
        const k=equip[slot],v=EQUIP[k];const u=el('div','desk-equipped-slot');u.append(el('small','',label),el('strong','',k==='nenhum'?'Sem chapéu':(v?.name||'Vazio')));active.append(u);
      }
      body.append(active);
      for(const k of Object.keys(ownedEquip)){
        const v=EQUIP[k];if(!v||k==='nenhum')continue;
        const on=equip[v.slot]===k,ch=v.slot==='hat'&&on;
        const cmp=equipCompareText(k);
        add(v.icon,v.name,v.desc+' · '+equipStatText(k)+(on?'':' · '+cmp),1,
          {id:'wear-'+k,label:ch?'Retirar':on?'Equipado':'Equipar',disabled:on&&!ch,active:on,
            run:()=>{if(ownedEquip[k])apply('wear-'+k,()=>{equip[v.slot]=ch?'nenhum':k;sfx.heart();},ch?'Chapéu retirado.':v.name+' equipado.');}});
      }
      for(const [k,v] of Object.entries(ACCESSORIES))add(v.icon,v.name,v.desc,ownedAccessories[k]);
      add('🎒','Mochilinha do Asinha','Leva mais tipos em cada entrega.',Number(gear.mochilinha));
      add('▧','Saco Reforçado','Leva mais unidades por pilha.',Number(gear.saco));
    }else{
      for(const [k,v] of Object.entries(FURN)){
        const n=placed.filter(f=>f.type===k).length;
        add('▧',v.name,(n?'Em casa: '+n+' · ':'')+v.benefit,(furnOwned[k]||0)+n);
      }
      add('🏮','Lampião de Cristal','Afasta criaturas hostis.',lanternOwned);
    }
    if(!rows.length){body.append(el('p','desk-empty','Você ainda não tem itens nesta categoria.'));return;}
    if(window.ValeSignature?.enabled&&window.ValeItemIcons){
      const grid=el('div','rpg-bag-grid');grid.setAttribute('role','group');grid.setAttribute('aria-label','Slots desta categoria');
      if(!rows.some(item=>item.key===selectedItem))selectedItem=rows[0].key;
      const chosen=rows.find(item=>item.key===selectedItem);
      for(const item of rows){
        const cell=button('',()=>{},'rpg-bag-slot');cell.onclick=()=>{selectedItem=item.key;draw();modal.querySelector('[data-item-key="'+item.key+'"]')?.focus({preventScroll:true});};
        cell.dataset.itemKey=item.key;cell.setAttribute('aria-label',item.name+', '+item.n+' unidades');cell.setAttribute('aria-pressed',String(item===chosen));
        const art=el('canvas','rpg-item-art');if(window.ValeItemIcons.render(art,item.key))cell.append(art);else cell.append(el('span','rpg-item-fallback',item.icon));
        cell.append(el('span','rpg-count','×'+item.n));if(item.action?.active)cell.append(el('span','rpg-active','✓'));
        grid.append(cell);
      }
      const detail=el('section','rpg-bag-detail');detail.append(el('strong','',chosen.name),el('p','',chosen.desc));
      if(chosen.action){const action=button(chosen.action.label,chosen.action.run,'primary');action.disabled=!!chosen.action.disabled;action.dataset.action=chosen.action.id;detail.append(action);}
      body.append(grid,detail);return;
    }
    const list=el('div','desk-items');list.setAttribute('role','list');
    rows.forEach(({icon,name,desc,n,action})=>{
      const c=el('article','desk-item'+(action?.active?' desk-item-active':''));c.setAttribute('role','listitem');
      const a=el('span','desk-icon',icon);a.setAttribute('aria-hidden','true');
      const b=el('div','desk-item-main');b.append(el('strong','',name),el('small','',desc));
      if(action?.active)b.append(el('span','desk-item-state',action.id.startsWith('seed-')?'✓ SEMENTE ATIVA':'✓ EQUIPADO'));
      c.append(a,b);
      const right=el('div','desk-item-action');right.append(el('span','desk-qty','×'+n));
      if(action){
        const k=button(action.label,action.run,action.disabled?'':'primary');
        k.disabled=Boolean(action.disabled);k.dataset.action=action.id;
        k.setAttribute('aria-label',action.label+': '+name);right.append(k);
      }
      c.append(right);list.append(c);
    });
    body.append(list);
  }
  function settings(body){
    const intro=el('div','desk-summary');
    const save=button('Salvar agora',quick,'primary');save.hidden=state!=='play';
    intro.append(el('strong','','Seu progresso'),el('p','','Os salvamentos ficam neste navegador. Para levar a partida a outro aparelho, exporte o código em Minhas partidas.'),save,button('Ver e restaurar salvamentos',()=>show('saves')));
    const row=el('label','desk-field','Salvar automaticamente'),select=el('select');
    for(const n of ValeOptions.intervals){
      const opt=el('option','',n?'A cada '+n+(n===1?' minuto':' minutos'):'Desligado');opt.value=String(n);select.append(opt);
    }
    select.value=String(options.minutes);
    select.onchange=()=>{
      try{options=prefs.set({minutes:+select.value});lastWrite=Date.now();say(options.minutes?'Salvamento automático ativado.':'Salvamento automático desligado.');}
      catch(e){select.value=String(options.minutes);say('Não foi possível guardar a configuração.');}
    };
    row.append(select);
    const sound=el('label','desk-toggle','Som do jogo'),check=el('input');check.type='checkbox';check.checked=!muted;
    check.onchange=()=>{try{options=prefs.set({muted:!check.checked});muted=options.muted;updateSoundBtns();say('Som atualizado.');}catch{check.checked=!muted;say('Não foi possível guardar a configuração.');}};
    const display=el('label','desk-field','Interface da partida'),mode=el('select');mode.id='hudPreference';
    for(const [id,name] of [['compact','Compacta e contextual'],['expanded','Com mapa e objetivo visíveis']]){
      const opt=el('option','',name);opt.value=id;mode.append(opt);
    }
    mode.value=options.hud;
    mode.onchange=()=>{try{options=prefs.set({hud:mode.value});document.body.dataset.hudStyle=options.hud;say('Interface atualizada.');}catch{mode.value=options.hud;say('Não foi possível guardar a configuração.');}};
    display.append(mode);
    sound.append(check);body.append(intro,row,display,sound);
  }
  function currentEffects(){
    return ValeHeroStatus.effects({resistance:resistT,wind:windArmed,windTrip:delivery?.wind&&delivery.remain,guarded:player.iframe,energy});
  }
  let statusSig='',detailSig='';
  function syncStatus(){
    const list=currentEffects(), compact=list.map(x=>[x.id,x.time].join(':')).join('|'), preview=$('heroEffects');
    if(statusSig!==compact){
      statusSig=compact;preview.hidden=!list.length;
      preview.replaceChildren(...list.map(x=>{
        const n=el('span','hero-chip '+x.kind,x.icon+(x.time?' '+x.time:''));
        n.title=x.short;n.setAttribute('aria-label',x.short+(x.time?' '+x.time:''));return n;
      }));
    }
    const info=modal.querySelector('#deskEffectList');
    if(info&&(detailSig!==compact||!info.childNodes.length)){detailSig=compact;fillEffects(info,list);}
  }
  function fillEffects(list,items){
    list.replaceChildren();
    if(!items.length){list.append(el('li','','Nenhum efeito ativo no momento.'));return;}
    for(const x of items)list.append(el('li',x.kind,x.icon+' '+x.short+(x.time?' · '+x.time:'')+': '+x.detail));
  }
  function heroStatus(body){
    const intro=el('div','desk-summary');
    intro.append(el('strong','',player.name+' · Nível '+player.level+' · '+heroTitle()),
      el('p','','Vida '+Math.ceil(player.hp)+' / '+player.maxHp+' · Mana '+Math.floor(mana)+' / 100 · XP '+player.xp+' / '+player.level*40));
    const stats=el('dl','desk-hero-stats');
    for(const [name,value] of [['Energia',Math.floor(energy)+' / '+energyMax],['Ataque',player.dmg+weaponDmgBonus()],['Defesa',totalDef()],['Aconchego',comfort()],['Dia',day],['Moedas',coins.toLocaleString('pt-BR')]])stats.append(el('dt','',name),el('dd','',String(value)));
    const list=el('ul','desk-effect-list');list.id='deskEffectList';fillEffects(list,currentEffects());
    body.append(intro,stats,el('h3','','Efeitos ativos'),list);
  }
  function camera(body){
    const box=el('div','desk-summary');
    box.append(el('strong','','Ajuste a distância da câmera'),el('p','','No celular, você também pode aproximar ou afastar com dois dedos.'));
    const row=el('div','desk-actions');
    row.append(button('Aproximar',()=>changeZoom(1.18)),button('Afastar',()=>changeZoom(1/1.18)));
    if(fsSupported())row.append(button('Tela cheia',()=>{toggleFullscreen();close();}));
    box.append(row);body.append(box);
    function changeZoom(factor){const was=panelOpen;try{panelOpen=false;nudgeZoom(factor);say('Zoom ajustado.');}finally{panelOpen=was;}}
  }
  function draw(){const b=shell();if(pane==='inventory')inventory(b);else if(pane==='settings')settings(b);else if(pane==='camera')camera(b);else if(pane==='status')heroStatus(b);else saves(b);}
  $('quickSaveBtn').onclick=quick;
  $('playerCard').onclick=()=>{if(state==='play'&&!panelOpen&&!dialogOpen&&!menuOpen)show('status');};
  $('playerCard').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();$('playerCard').click();}};
  $('bagBtn').onclick=()=>show('inventory');
  $('startBtn').onclick=start;
  $('saveSlotsTitle').onclick=()=>show('saves');
  $('continueBtn').onclick=()=>safe(()=>{const d=store.read(),sv=recent();const i=d.active??d.slots.findIndex(v=>v&&v.code===sv?.code);loadAt(i);});
  window.ValeDesk={recent,title,show,syncHUD,syncStatus,isOpen:()=>modal.open,persistSound:()=>{try{options=prefs.set({muted});}catch{}}};
  title();
  try{const resume=sessionStorage.getItem(later);if(resume!==null){sessionStorage.removeItem(later);safe(()=>loadAt(+resume));}}catch{}
})();
