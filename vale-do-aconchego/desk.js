(() => {
  const store=VitralVault.create({
    getItem:k=>window.localStorage.getItem(k),
    setItem:(k,v)=>window.localStorage.setItem(k,v)
  });
  const later='vale-vitral-resume-v4';
  let current=null, pane='', from=null, tab='farm', message='';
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
  function autosave(){
    if(current===null||state!=='play')return false;
    try {const d=store.read();if(!d.slots[current])return false;
      store.save(current,record(),{replace:true,makeActive:true});return true;
    }catch{return false;}
  }
  function firstFree(d){return d.slots.indexOf(null);}
  function title(){
    const sv=recent(),box=$('continueBox');
    box.style.display=sv?'block':'none';
    entrySaveBtn.hidden=!!sv;
    if(sv){
      $('continueTitle').textContent=sv.title;
      $('continueSub').textContent=sv.name+' · Dia '+sv.day+' · Nível '+sv.level;
    }
    $('startBtn').textContent=sv?'Começar outro jogo':'Morar no Vale';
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
      if(current!==null&&!autosave())throw Error('Não consegui guardar o progresso aberto. Copie o código antes de trocar.');
      sessionStorage.setItem(later,String(i));
      // Stop the pagehide writer after switching the target; it must not overwrite the destination.
      current=null;
      location.reload();return;
    }
    if(!loadSaveCode(sv.code))throw Error('Não consegui abrir este progresso. Ele não foi apagado.');
    store.activate(i);current=i;close();
    $('nameInput').value=player.name;
    enterGame('Bem-vindo de volta, '+player.name+'.');autosaveSoon();
  }
  function start(){
    if(state!=='create')return;
    try{
      const i=firstFree(store.read());
      if(i<0){show('saves');say('Os seis espaços estão ocupados. Exporte e libere um deles para começar outro jogo.');return;}
      player.name=$('nameInput').value.trim().slice(0,14)||(look.gender==='menina'?'Luna':'Kael');
      window.VitralBuild?.clear();
      store.save(i,record(),{newSlot:true,makeActive:true});current=i;
      close();enterGame('Bem-vindo ao Vale, '+player.name+'.');
    }catch(e){
      if(!lsAvailable()&&state==='create'){
        player.name=$('nameInput').value.trim().slice(0,14)||(look.gender==='menina'?'Luna':'Kael');
        enterGame('Salvamento local indisponível. Use Salvamentos para copiar um código antes de sair.');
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
    if(!modal.open){from=document.activeElement;modal.showModal();}
    if(state==='play'){panelOpen=true;keys={};joyVec.x=joyVec.y=0;}
    pane=name;message='';draw();
  }
  let lastHUD='';
  function syncHUD(){
    const hidden=state!=='play'||panelOpen||dialogOpen||menuOpen||decorMode;
    const sig=String(hidden);
    if(sig!==lastHUD){$('bagBtn').hidden=hidden;lastHUD=sig;}
  }
  function shell(){
    modal.replaceChildren();
    const header=el('header','desk-header');
    const a=el('div');a.append(el('small','desk-eyebrow','VITRAL VIVO · DIÁRIO DO VALE'),el('h2','',pane==='saves'?'Salvamentos':'Inventário'));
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
    first.append(el('strong','',here?'Salvamento automático ativo':'Seu progresso, do seu jeito'),
      el('p','',here?'Espaço '+(current+1)+' · '+here.title+' · neste aparelho':ongoing?'Sem espaço ativo. Guarde uma cópia do código.':'Até seis jogos independentes neste navegador. O jogo público não usa estes espaços.'));
    if(ongoing&&here)first.append(button('Salvar agora',()=>{if(writeAutoSave()){message='Progresso salvo agora.';draw();}else say('Não foi possível salvar. Exporte seu código antes de sair.');},'primary'));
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
        if(current!==i)actions.append(button('Continuar',()=>safe(()=>loadAt(i)),'primary'));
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
          store.save(i,record(),{name,newSlot:true,makeActive:current===null});if(current===null)current=i;
          message='Progresso guardado no espaço '+(i+1)+'.';draw();
        },'Salvar cópia')));
      }
      list.append(card);
    });
    body.append(list);
    if(ongoing)body.append(detail('Exportar o jogo aberto',d=>{const f=formField(d,'textarea','Código de segurança',record().code);f.readOnly=true;d.append(button('Copiar código',()=>copy(f)));}));
    body.append(detail('Importar um código',d=>{const f=formField(d,'textarea','Cole o código VALE4 ou VALE3');d.append(button('Importar em um espaço vazio',()=>safe(()=>importCode(f.value)),'primary'));}));
    if(ongoing)body.append(button('Voltar à tela inicial',()=>safe(()=>{
      if(current!==null&&!writeAutoSave())throw Error('Não consegui salvar. Copie seu código antes de sair.');
      if(current===null)throw Error('Guarde seu progresso em um espaço antes de sair.');
      location.reload();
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
    balance.append(el('strong','',coins.toLocaleString('pt-BR')+' moedas'),el('p','','Abra uma categoria para ver onde cada item é usado.'));
    body.append(balance,nav);
    const rows=[];
    const add=(icon,name,desc,n)=>{if(n>0)rows.push({icon,name,desc,n});};
    if(tab==='farm'){
      const cropIcons={morango:'🍓',abobora:'🎃',flor:'✿'};
      for(const [id,c] of Object.entries(CROPS)){
        add('◈','Semente de '+c.name,'Plante e regue no canteiro.',seeds[id]);
        add(cropIcons[id],c.name,'Colheita. Venda na vendinha da Lina.',harvest[id]);
      }
    }else if(tab==='materials'){
      for(const [k,v] of Object.entries(MAT_INFO))add(v.icon,v.name,materialDesc[k]||'Material de fabricação.',mats[k]);
      add('✦','Essência','Use para fabricar poções.',essence);
      add('✧','Essência Aurora','Use no treinamento de Luminhos.',essenceAurora);
      add('◆','Pedra de Habilidade','Melhora habilidades dos Luminhos no álbum.',skillStones);
    }else if(tab==='supplies'){
      for(const [k,v] of Object.entries(POTIONS))add('⚗',v.name,v.desc,potions[k]);
      for(const [k,v] of Object.entries(FOODS))add(v.icon,v.name,v.desc+' · alimento de Luminho.',foods[k]);
    }else if(tab==='gear'){
      for(const k of Object.keys(ownedEquip)){const v=EQUIP[k];if(v&&k!=='nenhum')add(v.icon,v.name,(equip[v.slot]===k?'Equipado · ':'')+v.desc,1);}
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
    const list=el('div','desk-items');list.setAttribute('role','list');
    rows.forEach(({icon,name,desc,n})=>{
      const c=el('article','desk-item');c.setAttribute('role','listitem');
      const a=el('span','desk-icon',icon);a.setAttribute('aria-hidden','true');
      const b=el('div');b.append(el('strong','',name),el('small','',desc));c.append(a,b,el('span','desk-qty','×'+n));list.append(c);
    });
    body.append(list);
  }
  function draw(){const b=shell();if(pane==='inventory')inventory(b);else saves(b);}
  $('bagBtn').onclick=()=>show('inventory');
  $('startBtn').onclick=start;
  $('saveSlotsTitle').onclick=()=>show('saves');
  const entrySaveBtn=button('Salvamentos',()=>show('saves'),'desk-title-link');
  $('startBtn').after(entrySaveBtn);
  $('continueBtn').onclick=()=>safe(()=>{const d=store.read(),sv=recent();const i=d.active??d.slots.findIndex(v=>v&&v.code===sv?.code);loadAt(i);});
  $('loadBtnCreate').onclick=()=>safe(()=>importCode($('loadCodeCreate').value));
  window.ValeDesk={recent,title,autosave,show,isOpen:()=>modal.open,syncHUD};
  title();
  try{const resume=sessionStorage.getItem(later);if(resume!==null){sessionStorage.removeItem(later);safe(()=>loadAt(+resume));}}catch{}
})();
