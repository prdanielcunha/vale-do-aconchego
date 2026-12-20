(()=>{'use strict';
const key='vale-vitral-vivo:build:v1',lot=Object.freeze({x:336,y:1687,cols:6,rows:2,size:46}), size=lot.cols*lot.rows;
const types={path:['Piso de pedra','▧','#e5c7a1'],fence:['Cerca','╫','#ae744b'],flower:['Jardineira','✿','#b381a5'],lamp:['Luz de vitral','✦','#e7b770'],bench:['Banco','▰','#a96d53'],irrigator:['Irrigador','◆','#7bd7d0']};
const clean=()=>({v:1,unlocked:false,cells:Array(size).fill(null)}),clone=x=>JSON.parse(JSON.stringify(x));
function normalize(x){if(x?.v!==1||!Array.isArray(x.cells)||x.cells.length!==size)return clean();let irrigatorSeen=false;return {v:1,unlocked:x.unlocked===true,cells:x.cells.map(c=>{if(!c||!Object.hasOwn(types,c.t)||![0,1,2,3].includes(c.r))return null;if(c.t==='irrigator'){if(x.unlocked!==true||irrigatorSeen)return null;irrigatorSeen=true;}return {t:c.t,r:c.r};})};}
let data=clean();
let active=false,history=[],tool='path',sel=-1,rot=0,move=false,msg='',saved=true,last,oldPanel;
function persist(){saved=window.lsAvailable?.()!==false;}
function commit(f,t){history.push(clone(data.cells));if(history.length>32)history.shift();f();persist();window.autosaveSoon?.();say(t);}
function say(t){msg=t;update();}
function el(tag,c,t){const n=document.createElement(tag);n.className=c||'';if(t)n.textContent=t;return n;}
function btn(c,t,f){const n=el('button',c,t);n.type='button';n.addEventListener('click',f);return n;}
const access=btn('vb-access','✦ Construir',open);access.hidden=true;access.setAttribute('aria-haspopup','dialog');access.setAttribute('aria-controls','vb-editor');document.getElementById('wrap').append(access);
const overlay=el('div','vb-overlay'),panel=el('section','vb-panel');overlay.hidden=true;panel.id='vb-editor';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-labelledby','vb-title');overlay.append(panel);document.body.append(overlay);
const head=el('header','vb-head'),title=el('div');title.append(el('span','vb-kicker','VITRAL VIVO · OFICINA DO VALE'));const h=el('h2','','Pátio da fazenda');h.id='vb-title';title.append(h);
const x=btn('vb-close','×',close);x.setAttribute('aria-label','Fechar construção');head.append(title,x);panel.append(head,el('p','vb-copy','Escolha uma peça e toque numa casa do pátio. Nenhum custo de moedas.'));
const palette=el('div','vb-palette');palette.setAttribute('role','group');palette.setAttribute('aria-label','Peças');
const glyph=(symbol,color)=>{const n=el('b','vb-glyph',symbol);n.style.setProperty('--piece',color);n.setAttribute('aria-hidden','true');return n;};
const opts=Object.entries(types).map(([id,[name,icon,col]])=>{const n=btn('vb-option','',()=>{tool=id;sel=-1;move=false;rot=0;say('Escolha uma casa livre para colocar '+name+'.');});n.append(glyph(icon,col),el('span','',name));palette.append(n);return [id,n];});panel.append(palette);
const board=el('div','vb-board');board.setAttribute('role','group');board.setAttribute('aria-label','Pátio: duas linhas e seis colunas');
const slots=Array.from({length:size},(_,i)=>{const n=btn('vb-cell','',()=>cell(i));n.append(glyph('·','#eee4c2'));board.append(n);return n;});panel.append(board);
const controls=el('div','vb-tools');controls.setAttribute('role','group');controls.setAttribute('aria-label','Editar pátio');
const rotate=btn('','Girar',()=>{if(data.cells[sel]&&!move){commit(()=>{data.cells[sel].r=(data.cells[sel].r+1)%4;},'Peça girada.');}else{rot=(rot+1)%4;say('Rotação da próxima peça: '+rot*90+' graus.');}});
const mover=btn('','Mover',()=>{move=!move;say(move?'Escolha uma casa vazia para mover.':'Movimento cancelado.');});
const erase=btn('','Retirar',()=>{const i=sel;sel=-1;move=false;commit(()=>{data.cells[i]=null;},'Peça retirada.');});
const undo=btn('','Desfazer',()=>{if(!history.length)return;data.cells=history.pop();sel=-1;move=false;persist();window.autosaveSoon?.();say('Última alteração desfeita.');});
controls.append(rotate,mover,erase,undo);panel.append(controls);
const status=el('p','vb-status');status.setAttribute('role','status');panel.append(status);
const foot=el('footer','vb-foot'),save=el('span','vb-save');foot.append(save,btn('vb-done','Voltar ao vale',close));panel.append(foot);
function cell(i){const c=data.cells[i];if(move){if(i===sel){move=false;return say('Movimento cancelado.');}if(c)return say('Casa ocupada. Escolha uma casa livre.');const from=sel;sel=i;move=false;return commit(()=>{data.cells[i]=data.cells[from];data.cells[from]=null;},'Peça movida.');}if(c){sel=i;return say(types[c.t][0]+' selecionado.');}
if(tool==='irrigator'&&has())return say('Já existe um irrigador. Selecione-o para mover.');sel=i;commit(()=>{data.cells[i]={t:tool,r:rot};},types[tool][0]+' colocado.');}
function update(){
opts.forEach(([id,n])=>{n.disabled=id==='irrigator'&&!data.unlocked;n.setAttribute('aria-pressed',String(id===tool));n.title=n.disabled?'Derrote o Guardião para liberar.':types[id][0];n.setAttribute('aria-label',n.disabled?'Irrigador de cristal, bloqueado até vencer o Guardião':types[id][0]);});
slots.forEach((n,i)=>{const c=data.cells[i],g=n.firstElementChild;n.classList.toggle('vb-occupied',!!c);n.classList.toggle('vb-selected',i===sel);g.textContent=c?types[c.t][1]:'·';g.style.transform='rotate('+((c?.r||0)*90)+'deg)';g.style.setProperty('--piece',c?types[c.t][2]:'#eee4c2');n.setAttribute('aria-pressed',String(i===sel));n.setAttribute('aria-label','Linha '+(Math.floor(i/lot.cols)+1)+', coluna '+(i%lot.cols+1)+': '+(c?types[c.t][0]+', '+c.r*90+' graus':'vazia'));});
mover.disabled=erase.disabled=!data.cells[sel];mover.setAttribute('aria-pressed',String(move));undo.disabled=!history.length;status.textContent=msg||'Pátio livre para experimentar.';save.textContent=saved?'Salvo neste navegador':'Salvamento local indisponível.';
}
function open(){if(active||window.state!=='play'||window.scene!=='world'||window.panelOpen||window.dialogOpen||window.decorMode)return;last=document.activeElement;oldPanel=window.panelOpen;active=true;window.panelOpen=true;if(window.keys)Object.keys(window.keys).forEach(k=>{window.keys[k]=false;});sel=-1;move=false;msg='';overlay.hidden=false;update();x.focus();}
function close(){if(!active)return;active=false;window.panelOpen=oldPanel;overlay.hidden=true;move=false;refresh();if(last?.isConnected)last.focus();}
window.addEventListener('keydown',e=>{if(!active)return;e.stopImmediatePropagation();if(e.key==='Escape'){e.preventDefault();close();return;}
if(e.key==='Tab'){const a=[...panel.querySelectorAll('button:not([disabled])')],i=a.indexOf(document.activeElement);if((e.shiftKey&&i<=0)||(!e.shiftKey&&i>=a.length-1)){e.preventDefault();a[e.shiftKey?a.length-1:0].focus();}return;}
const step={ArrowUp:-lot.cols,ArrowDown:lot.cols,ArrowLeft:-1,ArrowRight:1}[e.key],i=slots.indexOf(document.activeElement);if(step&&i>=0){e.preventDefault();slots[Math.max(0,Math.min(size-1,i+step))].focus();}},true);
function refresh(){const p=window.player;access.hidden=!(p&&p.x>270&&p.x<820&&p.y>1270&&p.y<1798&&window.state==='play'&&window.scene==='world'&&!window.panelOpen&&!window.dialogOpen);}
refresh();setInterval(refresh,180);update();
function draw(ox,oy){const g=window.ctx;if(!g)return;const a=lot.x-ox,b=lot.y-oy,s=lot.size;
function box(x,y,w,h,r,color,edge){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=color;g.fill();if(edge){g.strokeStyle=edge;g.stroke();}}
g.save();g.lineWidth=1.5;box(a-5,b-5,s*lot.cols+10,s*lot.rows+10,12,'rgba(214,186,132,.42)','rgba(118,117,77,.62)');
for(let i=0;i<size;i++){const x=a+(i%lot.cols)*s,y=b+Math.floor(i/lot.cols)*s,c=data.cells[i];if(active)box(x+3,y+3,s-6,s-6,5,'rgba(253,233,177,.21)','#f2dcad');if(!c)continue;
g.save();g.translate(x+s/2,y+s/2);g.rotate((c.r||0)*Math.PI/2);const [,glyph,col]=types[c.t];
if(c.t==='path'){box(-18,-17,36,34,7,col,'#957c66');box(-13,-12,26,24,4,'#dac09a','#bc9a72');}
else if(c.t==='fence'){box(-19,-8,38,6,2,col,'#785339');box(-19,1,38,6,2,col,'#785339');box(-16,-12,5,23,2,'#dbae77');box(12,-12,5,23,2,'#dbae77');}
else if(c.t==='bench'){box(-17,-10,34,17,4,col,'#6e5241');box(-15,-7,30,5,2,'#d79e6c');box(-14,8,4,4,1,'#6e5241');box(10,8,4,4,1,'#6e5241');}
else{box(-15,-15,30,30,8,col,'#676c5d');g.textAlign='center';g.textBaseline='middle';g.font='bold 21px system-ui';g.fillStyle='#fff5db';g.fillText(glyph,0,0);}
g.restore();}g.restore();}
const has=()=>data.cells.some(c=>c?.t==='irrigator');
window.VitralBuild=Object.freeze({lot,open,close,draw,get cells(){return clone(data.cells);},hasIrrigator:has,exportLot:()=>clone(data),importLot(x){data=normalize(x);history=[];persist();update();},clear(){data=clean();history=[];persist();update();},unlockIrrigator(){if(data.unlocked)return;data.unlocked=true;persist();say('Irrigador de cristal liberado na oficina.');}});
})();
