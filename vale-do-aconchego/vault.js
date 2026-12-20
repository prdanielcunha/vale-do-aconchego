(() => {
  const KEY='vale-do-aconchego-slots-v1', LEGACY='vale-do-aconchego-save-v1', LIMIT=6;
  const label=(v,f='Meu Vale')=>String(v||'').trim().replace(/[\x00-\x1f]/g,'').slice(0,42)||f;
  function record(v){
    return v&&typeof v.code==='string'&&/^VALE[34]\./.test(v.code)&&v.code.length<400000?{
      code:v.code,title:label(v.title,label(v.name)),name:label(v.name,'Viajante'),day:Math.max(1,v.day|0),
      level:Math.max(1,v.level|0),savedAt:Number.isFinite(v.savedAt)?v.savedAt:0
    }:null;
  }
  function create(storage){
    const empty=()=>({v:1,active:null,slots:Array(LIMIT).fill(null)});
    const parse=(raw)=>{try{return JSON.parse(raw);}catch{return null;}};
    function read(){
      const raw=storage.getItem(KEY);
      if(raw===null){
        const v=empty(),old=record(parse(storage.getItem(LEGACY)));
        if(old){v.slots[0]=old;v.active=0;}
        return v;
      }
      const d=parse(raw);
      if(d?.v!==1||!Array.isArray(d.slots)||d.slots.length!==LIMIT)throw Error('Não consegui ler os espaços. O conteúdo não foi substituído.');
      const slots=d.slots.map(v=>{if(v===null)return null;const clean=record(v);if(!clean)throw Error('Um salvamento não pôde ser lido. Nada foi alterado.');return clean;});
      return {v:1,active:Number.isInteger(d.active)&&slots[d.active]?d.active:null,slots};
    }
    function put(d){storage.setItem(KEY,JSON.stringify(d));return d;}
    function index(d,i,requireSlot=true){if(!Number.isInteger(i)||i<0||i>=LIMIT||requireSlot&&!d.slots[i])throw Error('Espaço não encontrado.');}
    function save(i,value,{name,replace=false,makeActive=false,newSlot=false}={}){
      const d=read();index(d,i,false);
      const old=d.slots[i];
      if(old&&(newSlot||!replace))throw Error('Este espaço já está ocupado. Confirme antes de substituir.');
      const v=record(value);if(!v)throw Error('Salvamento inválido.');
      v.title=label(name,old?.title||v.name);
      d.slots[i]=v;if(makeActive)d.active=i;
      return put(d);
    }
    function rename(i,name){const d=read();index(d,i);d.slots[i].title=label(name,d.slots[i].name);return put(d);}
    function remove(i){const d=read();index(d,i);d.slots[i]=null;if(i===d.active)d.active=d.slots.findIndex(Boolean);if(d.active===-1)d.active=null;return put(d);}
    function activate(i){const d=read();index(d,i);d.active=i;return put(d);}
    return {read,save,rename,remove,activate};
  }
  const api={create,record,LIMIT,KEY,LEGACY};
  if(typeof module==='object'&&module.exports)module.exports=api;else window.VitralVault=api;
})();
