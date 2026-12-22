const fs=require('node:fs'),vm=require('node:vm'),a=require('node:assert/strict');
let inserted,inspection,clock=1,raf=0,selected=null,contexts=0,frames=[];
const hud=new Set(['btnAtk','skillPetals','skillBubble','skillHeal']);
const g=new Proxy({}, {get:(o,k)=>o[k]||(()=>{})});
function el(){return {children:[],dataset:{},open:false,style:{setProperty(){},removeProperty(){}},attrs:{},
 set textContent(v){this.value=v;this.children=[];},get textContent(){return this.value;},
 after(x){if(x.id==='galleryModels')inserted=x;else inspection=x;},classList:{toggle(){}},getContext(){contexts++;return g;},setAttribute(k,v){this.attrs[k]=v;},append(...x){this.children.push(...x);},
 querySelector(k){return k==='b'?this.icon??null:null;},addEventListener(){},focus(){},showModal(){this.open=true;},close(){this.open=false;},width:520,height:300};}
const nodes={},$=id=>nodes[id]??=(hud.has(id)?Object.assign(el(),{icon:{innerHTML:'original '+id}}):el()),t={$,window:null,document:{createElement:el},performance:{now:()=>clock},
 requestAnimationFrame(){raf++;},matchMedia:()=>({matches:false}),look:{gender:'menina'},drawHero:(...p)=>frames.push(p),state:'create',scene:'world',skillCd:{},player:{hp:30,maxHp:30},toast(){}};
t.ValeWardrobeParts=require("../../vale-do-aconchego/wardrobe-parts.js");t.window=t;t.URLSearchParams=URLSearchParams; t.location??={search:""};vm.createContext(t);
for(const f of ['action-core.js','skill-icons.js','classes.js','class-stage.js','class-gallery.js'])vm.runInContext(fs.readFileSync('vale-do-aconchego/'+f,'utf8'),t);
const C=t.ValeClasses,S=t.ValeClassStage,I=t.ValeSkillIcons,choose=C.pick;
C.pick=id=>{selected=id;return choose(id);};
const ids=new Set(),controls=[...hud];
$('classEntry').onclick(); const cards=$('classCards').children;
a.equal(cards.length,5);a.equal(inserted.children.length,3);a.equal(inspection.children.length,7);const sels=inspection.children.slice(0,4).map(x=>x.children[0]);sels[0].value='up';sels[0].onchange();a.equal(frames.at(-1)[4].dir,'up');sels[1].value='walk';sels[1].onchange();a.equal(frames.at(-1)[4].moving,true);sels[2].value='manto';sels[2].onchange();a.equal(frames.at(-1)[4].equip.parts.chest,'manto');sels[0].value='auto';sels[0].onchange();sels[1].value='idle';sels[1].onchange();inserted.children[0].onclick();a.equal(frames.at(-1)[4].gender,'menino');a.equal(t.look.gender,'menina');inserted.children[1].onclick();a.equal(frames.at(-1)[4].gender,'menina');a.equal(contexts,1);a.equal(raf,1);
for(const card of cards){
 card.onclick();const id=card.dataset.class;a.equal(card.attrs['aria-pressed'],'true');
 a.equal(selected,null,'inspecting does not equip or alter save');
 const buttons=$('classSkills').children,moves=S.moves(id),names=Object.values(C.definitions[id].skills).map(m=>m[0]);
 a.equal(buttons.length,4);a.equal(moves.slice(1).map(x=>x.name).join('|'),names.join('|'));
 for(let i=0;i<4;i++){
   const icon=I.get(id,moves[i].slot),badge=buttons[i].children[0];
   a.equal(badge.innerHTML,icon.svg);ids.add(icon.key);
   buttons[i].onclick();a.equal(buttons[i].attrs['aria-pressed'],'true');
   a.equal(frames.at(-1)[4].cast.name,moves[i].kind);a.equal(frames.at(-1)[4].previewClass,id);
   a.match($('classGalleryDemo').attrs['aria-label'],new RegExp(moves[i].name));
   $('classGalleryDemo').onclick();a.equal(frames.at(-1)[4].cast.visualKind,C.visual(id,moves[i].kind));
 }
}
a.equal(ids.size,20);
$('classGalleryApply').onclick();a.equal(selected,'weaver');a.equal($('classGallery').open,false);
for(const id of ['guard','rogue','ranger','mage','weaver']){
 choose(id);
 for(const [j,entry] of S.moves(id).entries()){
   const icon=I.get(id,entry.slot),hud=$(controls[j]);
   a.equal(hud.dataset.glyph,icon.key);
   a.equal(hud.icon.innerHTML,icon.svg,'exact same DOM glyph in gallery and HUD');
 }
}
choose(null);
for(const id of controls){a.equal($(id).icon.innerHTML,'original '+id);a.equal($(id).dataset.glyph,undefined);}
const html=fs.readFileSync('vale-do-aconchego/index.html','utf8'),css=fs.readFileSync('vale-do-aconchego/classes.css','utf8');
a(html.indexOf('id="classCards"')<html.indexOf('id="galleryHero"'));
a.match(css,/#classGallery #galleryHero\{[^}]+pointer-events:none/);
a.match(css,/#classGallery \.gallery-stage\{[^}]+overflow:hidden/);
console.log('20 ataques: botões e replay; ordem mobile, clique isolado, animação, confirmação e glifos idênticos no combate.');

// Exercise the impact frame instead of just clicking the button at t=0.
const rendered=[];
t.ValeFX={spellOrb:(_g,x,y,theme,variant)=>rendered.push(['spell',theme,variant]),spellField:(_g,x,y,theme,variant)=>rendered.push(['field',theme,variant]),arrowArt:()=>rendered.push(['arrow'])};
for(const [id,slot,expected] of [['mage','basic',['spell','arcane','spark']],['mage','bubble',['spell','arcane','orb']],['weaver','basic',['spell','nature','seed']],['weaver','bubble',['spell','nature','thread']],['ranger','basic',['arrow']],['mage','petals',['field','arcane','pulse']],['weaver','petals',['field','nature','circle']]]){
 rendered.length=0;
 const move=S.moves(id).find(m=>m.slot===slot);
 S.render(g,520,300,{id,move,age:(move.release+.045)/S.playbackSpeed(false),look:{gender:'menino'},actor:()=>{}});
 a.deepEqual(rendered[0],expected,'gallery uses distinct shared effects for '+id+'/'+slot);
}
