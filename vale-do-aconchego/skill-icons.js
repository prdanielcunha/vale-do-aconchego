/* Original Vitral Vivo glyphs shared by the combat HUD and the class gallery. */
(() => {
 const series={
  guard:[
   ['#ffdc91','#d79d48','M8 24l3 3 4-4-3-3zM13 19l3-3 3 3-3 3zM17 16 27 5l-2 9-6 5z','M18 17l7-9'],
   ['#ffdf95','#d89c45','M12 10l5-2 5 2v6l-5 4-5-4z','M8 12a9 9 0 0 0 0 10m18-10a9 9 0 0 1 0 10M17 12v3m0 2v.5'],
   ['#ffe1a0','#d2964d','M7 9l9-3 7 3v9c0 4-4 8-7 9-4-1-9-5-9-9z','M13 12l4 4-4 5m11-8 5-3m-4 8h5m-6 4 5 3'],
   ['#ffecc1','#c69a56','M7 12l10-5 10 5v6l-10 9-10-9z','M12 12v5m5-7v9m5-7v5M5 26h24']
  ],
  rogue:[
   ['#f0b5e1','#a76d9c','M7 26l4 1 4-5-3-3zM11 17l2-2 7 5-2 3zM16 16c3-6 8-9 13-10l-4 6-6 7z','M19 16l6-6'],
   ['#f1b9ed','#9a69bf','M5 25c6-1 15-10 21-19 0 8-6 17-13 20zM11 20c7 0 13-9 18-13-1 10-9 16-16 16z','M8 26c9-1 17-9 21-16'],
   ['#e7c2ff','#9d66bc','M17 11l3 2-2 4-4-2zM19 18l10-7-3 7-4 3-3 4-3-2z','M4 18h8m-6 5h8m-9-10h7'],
   ['#efcff5','#8261ac','M17 6c-6 3-10 9-10 15l5 4 5-3 5 3 5-4c0-6-4-12-10-15z','M12 17l2 1m7-1-2 1M4 26h3m20 0h3']
  ],
  ranger:[
   ['#e8f2bc','#83a96a','M9 7c14 3 18 10 10 20l-2-2c6-8 3-13-9-16zM26 12l4 4-4 4v-3H12v-2h14z','M9 8l4 9 5 9M7 14l4 3-4 3'],
   ['#e2f4aa','#8aaf58','M7 25l6-4 10-10-2-2 9-4-4 9-2-2-10 11-5 4z','M16 8a10 10 0 0 0-8 8m17 4a9 9 0 0 1-7 6m5-12-4 4'],
   ['#e4f5cf','#6d9a68','M7 15h13v-4l8 6-8 6v-4H7z','M9 9h7m-9 16h9M28 9q6 8 0 16'],
   ['#dcf0b1','#79a56c','M17 18c0-7 6-11 12-12-1 7-5 13-12 12zM6 24c1-6 6-8 10-7 0 5-3 10-10 10z','M9 24c5-3 9-7 14-11m-8 14h11']
  ],
  mage:[
   ['#efe0ff','#ac7cde','M16 8l3 6 6 3-6 3-3 6-3-6-6-3 6-3zM26 6l2 3 3 2-3 2-2 3-2-3-3-2 3-2z','M15 15l3 3M5 24l2 2'],
   ['#ead0ff','#a278df','M17 7l7 10-7 10-7-10z','M17 10v13M7 11a11 11 0 0 1 6-5m8 0a11 11 0 0 1 6 5m0 12a11 11 0 0 1-6 5m-8 0a11 11 0 0 1-6-5'],
   ['#e9d9ff','#8f76dc','M22 8a9 9 0 1 1 0 18 9 9 0 0 1 0-18z','M7 12h8m-12 5h11m-8 5h7m7-6 3-3 3 4-3 4z'],
   ['#f0ddff','#9a81cf','M17 6l10 6v11l-10 5-10-5V12z','M17 9l7 6-2 7-5 3-5-3-2-7zM17 14v6']
  ],
  weaver:[
   ['#d9fae4','#6eae9d','M17 6l5 7 7 4-7 4-5 7-4-7-8-4 8-4z','M17 13v8m-4-4h8'],
   ['#d4ffdc','#67b78b','M15 11h4v4h4v4h-4v4h-4v-4h-4v-4h4z','M27 11a12 12 0 1 1-20 0m7-5h6m-3 20v3'],
   ['#bffbe4','#59af9f','M26 6l2 4 4 2-4 2-2 4-2-4-4-2 4-2z','M4 25c6 4 9-6 13-6 2 0 3 3 5 3 3 0 4-6 4-8M5 20c6-5 10-5 12-4'],
   ['#dcffec','#77bca4','M17 12c-5-6-10-2-10 2 0 5 5 8 10 12 5-4 10-7 10-12 0-4-5-8-10-2z','M10 17h4l2-3 3 6 2-3h3']
  ]
 };
 const slots=['basic','petals','bubble','heal'];
 function get(id,slot){
   const glyph=series[id]?.[slots.indexOf(slot)];if(!glyph)return null;
   const [main,rim,figure,detail]=glyph,key=id+'-'+slot;
   const svg='<svg class="vale-skill-glyph" viewBox="0 0 34 34" aria-hidden="true" focusable="false" data-glyph="'+key+'">'
     +'<path d="M17 1.75 30 8.5v16.8l-13 7-13-7V8.5z" fill="'+rim+'" fill-opacity=".13" stroke="'+rim+'" stroke-opacity=".5" stroke-width=".8"/>'
     +'<path d="'+figure+'" fill="'+rim+'" stroke="'+main+'" stroke-width="1.18" stroke-linecap="round" stroke-linejoin="round"/>'
     +'<path d="'+detail+'" fill="none" stroke="'+main+'" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
   return {key,svg,main,rim};
 }
 const hooks=[['basic','btnAtk'],['petals','skillPetals'],['bubble','skillBubble'],['heal','skillHeal']], originals=new WeakMap();
 function applyHud(id,find){
   for(const [slot,element] of hooks){
     const button=find(element),target=button?.querySelector?.('b');
     if(!target||!button.style?.setProperty||!button.dataset)continue;
     if(!originals.has(target))originals.set(target,target.innerHTML);
     const icon=get(id,slot);
     if(icon){
       if(button.dataset.glyph===icon.key)continue;
       target.innerHTML=icon.svg;button.dataset.glyph=icon.key;
       button.style.setProperty('--skill-main',icon.main);button.style.setProperty('--skill-rim',icon.rim);
     }else if(button.dataset.glyph){
       target.innerHTML=originals.get(target);delete button.dataset.glyph;
       button.style.removeProperty('--skill-main');button.style.removeProperty('--skill-rim');
     }
   }
 }
 window.ValeSkillIcons={get,applyHud};
})();
