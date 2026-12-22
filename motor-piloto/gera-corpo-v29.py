import cv2,numpy as np,base64,json,re
I=cv2.imread('/mnt/user-data/uploads/475FF095-E76D-4A1B-9E9D-A47F139E0E0B.png')
if I is None: raise SystemExit('sem referencia')
I=cv2.resize(I,None,fx=3,fy=3,interpolation=cv2.INTER_LANCZOS4)
b,g,r=[I[:,:,i].astype(int) for i in range(3)]
A=np.where((r>120)&(b>120)&(g<r*.55)&(g<b*.55),0,255).astype(np.uint8)
A=cv2.GaussianBlur(cv2.erode(A,np.ones((5,5),np.uint8)),(3,3),0)
# tira o resto de magenta da borda
spill=(np.minimum(r,b)-g>40)
I[spill]=(8,8,28)
def mask(p):
  m=np.zeros(A.shape,np.uint8);cv2.fillPoly(m,[np.array(p)*3],255);return m
def layer(m):
  a=cv2.bitwise_and(A,m);ys,xs=np.nonzero(a);x0,y0,x1,y1=xs.min(),ys.min(),xs.max()+1,ys.max()+1
  u='data:image/webp;base64,'+base64.b64encode(cv2.imencode('.webp',np.dstack([I[y0:y1,x0:x1],a[y0:y1,x0:x1]]),[cv2.IMWRITE_WEBP_QUALITY,94])[1]).decode()
  return {'u':u,'x':x0/3,'y':y0/3,'w':(x1-x0)/3,'h':(y1-y0)/3}
def box(x0,y0,x1,y1): return mask([(x0,y0),(x1,y0),(x1,y1),(x0,y1)])
arm=[(266,221),(248,228),(225,252),(205,272),(196,292),(160,304),(160,340),(185,350),(208,333),(225,304),(247,286),(265,262)]
R=lambda p:[(600-x,y) for x,y in p]
char=box(150,0,450,490)
aL,aR=mask(arm),mask(R(arm))
body=char&~aL&~aR&~box(150,318,450,490)&~box(150,262,253,345)&~box(347,262,450,345)
def shoulder(m,x):
  c=np.zeros_like(A);cv2.circle(c,(x*3,238*3),36,255,-1);return m|c
L={'aL':layer(shoulder(aL,264)),'aR':layer(shoulder(aR,336)),
 'lL':layer(box(150,300,300,490)&~aL),'lR':layer(box(300,300,450,490)&~aR),'body':layer(body),
 'side':layer(box(590,0,870,490))}
JS='''const NB=__D__;for(const p of Object.values(NB)){p.im=new Image;p.im.src=p.u}
function newBody(){const S=1.85,walk=state=='walk',s=Math.sin(t/700*Math.PI*2),breath=Math.sin(performance.now()/500)*1.2;
 const draw=(n,deg=0,px=0,py=0,dy=0)=>{const p=NB[n];if(!p.im.width)return;g.save();g.translate(px,py+dy);g.rotate(deg*Math.PI/180);g.translate(-px,-py);g.drawImage(p.im,p.x,p.y,p.w,p.h);g.restore()};
 g.save();g.setTransform(S,0,0,S,512-(isFront?300:757)*S,950-476*S);g.imageSmoothingQuality='high';
 if(!isFront){draw('side',0,0,0,walk?-6*Math.abs(s):breath);g.restore();return}
 let l=walk?6*s:0,r=walk?6*s:0,dy=walk?-4*Math.abs(s):breath;
 if(state=='attack'){const k=(a,b,u)=>a+(b-a)*Math.max(0,Math.min(1,u));l=t<200?k(0,85,t/200):t<320?k(85,-12,(t-200)/100):k(-12,0,(t-320)/200)}
 if(state=='block'){l=-8;r=28}
 draw('lL',0,0,0,walk?-9*Math.max(0,s):0);draw('lR',0,0,0,walk?-9*Math.max(0,-s):0);
 draw('aL',l,264,238,dy);draw('aR',r,336,238,dy);draw('body',0,0,0,dy);g.restore()}
'''.replace('__D__',json.dumps(L))
p='motor-piloto/index.html';h=open(p).read()
i=h.index('const NB=');j=h.index('function body(mat){');h=h[:i]+JS+h[j:]
x='naked&&!/^(cabeca|cabelo)$/.test(n))';assert x in h;h=h.replace(x,'naked)')
h=h.replace('Versão 28 · corpo base novo','Versão 29 · corpo nas proporções da referência')
open(p,'w').write(h)
