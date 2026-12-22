import cv2,numpy as np,base64,json
I=cv2.imread('/mnt/user-data/uploads/E13AE170-A040-44C6-B00F-2F6059A908AE.png');H,W=I.shape[:2];k=W/1536
b,gr,r=[I[:,:,i].astype(int) for i in range(3)]
al=np.where((r>150)&(b>150)&(gr<110),0,255).astype(np.uint8);al=cv2.erode(al,np.ones((2,2),np.uint8))
I[(np.minimum(r,b)-gr>60)]=(16,20,42)
def P(x0,y0,x1,y1,ax,ay,bx=None,by=None):
    c=np.dstack([I,al])[int(y0*k):int(y1*k),int(x0*k):int(x1*k)].copy()
    n,L,st,_=cv2.connectedComponentsWithStats((c[:,:,3]>0).astype(np.uint8))
    c[:,:,3][L!=1+st[1:,4].argmax()]=0
    u='data:image/webp;base64,'+base64.b64encode(cv2.imencode('.webp',c,[cv2.IMWRITE_WEBP_QUALITY,95])[1]).decode()
    return [u,ax-x0,ay-y0,(bx-ax) if bx else 0,(by-ay) if by else 1,x1-x0]
F=dict(head=P(295,55,572,325,433,318),torso=P(355,340,505,505,430,360),hips=P(332,516,526,640,429,522),
 arm_f=P(212,326,300,437,272,350,240,420),fore_f=P(196,447,266,550,240,465,224,548),hand_f=P(184,549,262,618,224,556,222,612),
 arm_t=P(560,326,646,437,585,350,617,420),fore_t=P(590,447,660,550,617,465,634,548),hand_t=P(594,549,670,618,634,556,636,612),
 thigh_f=P(318,645,410,757,368,668,358,745),thigh_t=P(446,645,540,757,490,668,500,745),
 shin_f=P(310,762,394,879,357,775,346,862),shin_t=P(462,762,548,879,503,775,514,862),
 foot_f=P(278,884,384,992,345,898),foot_t=P(474,884,580,992,513,898))
S=dict(head=P(972,55,1250,332,1137,322),torso=P(1090,338,1210,502,1145,362),hips=P(1094,516,1204,640,1150,522),
 arm_f=P(960,328,1044,447,1012,355,988,425),fore_f=P(948,453,1014,548,990,470,972,545),hand_f=P(936,548,1010,622,974,556,972,612),
 arm_t=P(1238,333,1314,445,1272,358,1288,425),fore_t=P(1258,453,1320,548,1285,470,1298,545),hand_t=P(1262,549,1330,624,1298,560,1296,612))
for s in 'ft':
    S['thigh_'+s]=P(1094,645,1190,757,1142,668,1140,742);S['shin_'+s]=P(1083,765,1170,881,1127,778,1122,865);S['foot_'+s]=P(1080,886,1228,992,1122,900)
h=open('v29/motor-piloto/index.html').read()
def rep(a,b):
    global h
    assert a in h,a; h=h.replace(a,b,1)
a=h.index('const NB=');z=h.index('function frame(now)')
js='const BODY='+json.dumps({'f':F,'s':S})+''';for(const v of Object.values(BODY))for(const p of Object.values(v)){p.im=new Image;p.im.src=p[0]}
const SLOTS={elmo:'Elmo',capa:'Capa',peito:'Peito',bracos:'Braços',luvas:'Luvas',saia:'Saia',pernas:'Pernas',botas:'Botas',arma:'Espada',escudo:'Escudo'},ON={};
for(const k in SLOTS){ON[k]=1;const b=document.createElement('button');const up=()=>b.textContent=(ON[k]?'✓ ':'○ ')+SLOTS[k];b.onclick=()=>{ON[k]^=1;up()};up();slots.append(b)}
all.onclick=()=>{const v=Object.values(ON).some(x=>x)?0:1;for(const k in ON)ON[k]=v;[...slots.children].forEach((b,i)=>b.textContent=(v?'✓ ':'○ ')+Object.values(SLOTS)[i]);all.textContent=v?'Tirar tudo':'Vestir tudo'};
const TC={};
function skin(n,mat,bone,x,y,pano){const p=BODY[isFront?'f':'s'][n];let im=p.im;if(!im.complete||!im.width)return;
 if(pano){const col=tintHex('#2458c8'),key=isFront+n+col;if(!TC[key]){const o=document.createElement('canvas');o.width=im.width;o.height=im.height;const q=o.getContext('2d');q.drawImage(im,0,0);q.globalCompositeOperation='multiply';q.fillStyle=col;q.fillRect(0,0,o.width,o.height);q.globalCompositeOperation='destination-in';q.drawImage(im,0,0);TC[key]=o}im=TC[key]}
 const s=1.22*p[5]/p.im.width;g.setTransform(mat(bone));g.translate(x,y);g.rotate(Math.atan2(p[3],p[4]));g.scale(s,s);g.drawImage(im,-p[1]*p.im.width/p[5],-p[2]*p.im.width/p[5]);
 if(!isFront&&n.endsWith('_t')){}}
function armor(n,mat,bone,key){const a=ART[n]?n:key,far=!isFront&&n.endsWith('_t');if(!ART[a])return;const[cx,top,w]=ART[a],im=piece(a,far);if(!im)return;
 g.setTransform(mat(bone));const rel=/_(f|t)$/.test(n);if(!isFront&&n=='quadril')g.drawImage(im,388,566,178,200);else g.drawImage(im,(n=='elmo'&&!isFront?cx-16:rel?cx+B[bone][1]:cx+(isFront?(n=='espada'?52:n=='escudo'?-40:0):0))-w/2,top+(n=='elmo'?(isFront?14:28):0))}
function character(mat){const at=(n,bone,pano)=>skin(n,mat,bone,B[bone][1],B[bone][2],pano),cx=isFront?512:500;
 if(ON.capa)armor('capa',mat,'capaB','capa');
 for(const k of isFront?['f','t']:['t','f']){
  if(!isFront&&k=='t'){arm('t')}
  if(!ON.botas)at('foot_'+k,'foot_'+k);at('shin_'+k,'shin_'+k,ON.pernas);at('thigh_'+k,'thigh_'+k,ON.pernas);
  const x0=B['shin_'+k][1];
  if(ON.pernas){const cp=piece('canela_'+k,!isFront&&k=='t');if(cp){const cut=isFront?128:125;g.setTransform(mat('shin_'+k));g.drawImage(cp,0,0,cp.width,cut,x0-cp.width/2,ART['canela_'+k][1],cp.width,cut)}}
  if(ON.botas){const fp=piece('pe_'+k,!isFront&&k=='t');if(fp){g.setTransform(mat('foot_'+k));if(isFront)g.drawImage(fp,x0+(k=='f'?-59:-42),828,101,130);else g.drawImage(fp,x0-45,843,97,104)}}}
 skin('hips',mat,'hip',cx,isFront?578:655,ON.saia);skin('torso',mat,'torso',cx,isFront?420:482,ON.peito);
 if(ON.saia)armor('quadril',mat,'hip','quadril');if(ON.peito)armor('tronco',mat,'torso','tronco');
 skin('head',mat,'head',cx,isFront?396:452);if(ON.elmo)armor('elmo',mat,'head','elmo');
 if(!isFront){if(ON.escudo&&state!='block')armor('escudo',mat,'hand_t','escudo');arm('f');if(ON.escudo&&state=='block')armor('escudo',mat,'hand_t','escudo')}
 else{arm('t');arm('f');if(ON.escudo)armor('escudo',mat,'hand_t','escudo');if(state=='attack')hand('f')}
 function hand(k){const sw=k=='f'&&ON.arma;if(ON.luvas){armor(sw?'mao_f':'mao_'+k,mat,'hand_'+k,'mao')}else{if(sw)armor('espada',mat,'hand_f','espada');at('hand_'+k,'hand_'+k)}}
 function arm(k){at('arm_'+k,'arm_'+k);if(ON.bracos)armor('braco_'+k,mat,'arm_'+k,'braco');at('fore_'+k,'fore_'+k);if(ON.bracos)armor('antebraco_'+k,mat,'fore_'+k,'antebraco');hand(k)}}
'''
h=h[:a]+js+h[z:]
a=h.index(" const limbLine=");z=h.index(" if(!naked&&state=='attack'")
h=h[:a]+" character(mat);\n"+h[z:].replace("!naked&&state","ON.arma&&state",1)
a=h.index('nu.onclick=');z=h.index('s.onclick=',a);h=h[:a]+h[z:]
rep('<div><button id="nu">Vestir armadura</button></div>','<div id="slots"></div><button id="all">Tirar tudo</button>')
rep('Versão 29 · corpo nas proporções da referência','Versão 30 · corpo da referência por baixo de cada peça')
# ombros na largura do corpo
rep("of[['f',366,430],['t',660,594]]","of[['f',418,430],['t',606,594]]")
rep("of[['f',420,476],['t',570,530]]","of[['f',478,490],['t',522,512]]")
rep('TIP:[706,640]','TIP:[758,640]')
rep("pose.hand_t=-(","if(!ON.arma&&!ON.escudo&&(state=='idle'||state=='walk')){const w=state=='walk'?Math.sin(t/700*Math.PI*2)*(isFront?6:20):0;Object.assign(pose,{arm_f:(isFront?6:0)+w,arm_t:(isFront?-6:0)-w,fore_f:0,fore_t:0,hand_f:0,hand_t:0})}else pose.hand_t=-(")
open('index.html','w').write(h)
