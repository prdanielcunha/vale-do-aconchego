import cv2,numpy as np,base64,json,re
h=open('index.html').read()
a=h.index('const BODY=')+11; B,n=json.JSONDecoder().raw_decode(h[a:]); old=h[a:a+n]
el=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
enc=lambda c:'data:image/webp;base64,'+base64.b64encode(cv2.imencode('.webp',c,[cv2.IMWRITE_WEBP_QUALITY,95])[1]).decode()
for view in B.values():
  for name,p in view.items():
    if name=='head': continue
    c=cv2.imdecode(np.frombuffer(base64.b64decode(p[0].split(',')[1]),np.uint8),-1)
    w0=c.shape[1]; k=w0/p[5]; c=cv2.copyMakeBorder(c,10,10,10,10,0,value=0)
    al=(c[:,:,3]>128).astype(np.uint8); H=al.shape[0]
    dist=cv2.distanceTransform(al,cv2.DIST_L2,3)
    lum=cv2.cvtColor(c[:,:,:3],cv2.COLOR_BGR2GRAY)
    m=((al>0)&(dist<11)&(lum<150)).astype(np.uint8)
    if name=='torso': m[int(H*.85):]=0; m[:int(H*.17)]=0
    if name.startswith('hand'): m[int(H*.35):]=0
    rgb=cv2.inpaint(c[:,:,:3],cv2.dilate(m|((al==0).astype(np.uint8)),el(1)),5,cv2.INPAINT_TELEA)
    core=cv2.GaussianBlur(cv2.erode(al,el(2))*255,(3,3),0)
    line=np.zeros_like(c); line[:]=(16,20,42,0); line[:,:,3]=cv2.GaussianBlur(cv2.dilate(al,el(3))*255,(3,3),0)
    pad=10/k
    p[0]=enc(np.dstack([rgb,core])); p[1]+=pad; p[2]+=pad; p[5]+=2*pad
    p.append(enc(line))
h=h.replace(old,json.dumps(B),1)
def r(a,b):
    global h; assert h.count(a)==1,a; h=h.replace(a,b)
r("p.im.src=p[0]}","p.im.src=p[0];if(p[6]){p.ln=new Image;p.ln.src=p[6]}}")
r("function skin(n,mat,bone,x,y,pano){","const SX={f:{hips:.96,thigh_f:.92,thigh_t:.92,foot_f:.9,foot_t:.9},s:{hips:.9}};\nfunction skin(n,mat,bone,x,y,pano,line){")
r("if(pano){","if(line){im=p.ln;if(!im||!im.width)return}else if(pano){")
r("g.scale(s,s);","g.scale(s*(SX[isFront?'f':'s'][n]||1),s);")
r("cx=isFront?512:500;\n if(ON.capa)","cx=isFront?512:500,ln=n=>skin(n,mat,n,B[n][1],B[n][2],0,1);\n if(ON.capa)")
r("  if(!ON.botas)at('foot_'+k,","  if(!ON.botas)ln('foot_'+k);ln('shin_'+k);ln('thigh_'+k);\n  if(!ON.botas)at('foot_'+k,")
r(" skin('hips',mat,"," skin('hips',mat,'hip',cx,isFront?578:655,0,1);skin('torso',mat,'torso',cx,isFront?420:482,0,1);\n skin('hips',mat,")
r("function arm(k){","function arm(k){ln('arm_'+k);ln('fore_'+k);if(!ON.luvas)ln('hand_'+k);")
r("Versão 30 · corpo da referência por baixo de cada peça","Versão 31 · corpo sem divisões nas juntas")
open('index.html','w').write(h)
