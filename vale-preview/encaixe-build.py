from PIL import Image, ImageDraw, ImageChops
from pathlib import Path
from collections import deque
import json
import os
os.chdir(Path(__file__).resolve().parent)
ROOT=Path('../vale-do-aconchego/art-v2/candidates')
BASE=ROOT/'lote-01/01-kael-luna-base.png'
CUT=ROOT/'lote-02/02-slots-armadura.png'
TURN=ROOT/'lote-02/03-quatro-direcoes-mistura.png'
def clean(path,box):
    source=Image.open(path).crop(box)
    if source.mode=='RGBA' and source.getchannel('A').getextrema()[0]<20:
        a=source.getchannel('A');a=a.point(lambda v:0 if v<20 else v)
        source.putalpha(a);return source
    img=source.convert('RGB')
    w,h=img.size; raw=img.load(); q=deque([(0,0)]); seen=bytearray(w*h); dst=img.convert('RGBA'); out=dst.load()
    while q:
        x,y=q.popleft(); n=y*w+x
        if seen[n]:continue
        seen[n]=1
        r,g,b=raw[x,y]; m=min(r,g,b); M=max(r,g,b)
        if m>211 and M-m<23:
            out[x,y]=(0,0,0,0)
            for a,c in [(x-1,y),(x+1,y),(x,y-1),(x,y+1)]:
                if 0<=a<w and 0<=c<h and not seen[c*w+a]:q.append((a,c))
    # Avoid isolated crop noise; trim and leave natural edge detail.
    return dst
dir=Path('encaixe-arte');dir.mkdir(exist_ok=True)
refs={
 'kael-front':(142,0,453,490),'kael-right':(600,0,889,490),'kael-back':(1077,0,1400,490),
 'luna-front':(137,502,459,1024),'luna-right':(586,502,897,1024),'luna-back':(1078,502,1410,1024),
}
rigInfo={}
for name,box in refs.items():
 i=clean(BASE,box);i.thumbnail((240,370),Image.Resampling.LANCZOS);i.save(dir/(name+'.webp'),quality=88,method=6)
 rigInfo[name]=[i.width,i.height]
pieces={}
for row,(kind,bounds) in enumerate([
 ('couro',[(32,19,282,252),(378,18,584,252),(697,18,863,252),(967,16,1162,252),(1260,15,1490,253)]),
 ('placa',[(32,270,282,497),(376,267,584,497),(699,272,863,497),(960,269,1162,497),(1260,266,1500,497)]),
 ('tecido',[(20,512,292,752),(378,508,586,752),(700,518,861,752),(959,516,1157,752),(1256,515,1505,754)])]):
 for slot,box in zip(['ombro','peito','pulso','luva','perna' if kind!='placa' else 'greva'],bounds):
    i=clean(CUT,box);pieces[kind+'-'+slot]=i.crop(i.getbbox())
for kind,box in [('couro',(86,770,276,1011)),('placa',(403,774,580,1011)),('tecido',(665,774,854,1011))]:
    i=clean(CUT,box);pieces[kind+'-bota']=i.crop(i.getbbox())
for name,box in [('anel',(970,780,1158,998)),('colar',(1261,770,1480,1015))]:
    i=clean(CUT,box);pieces[name]=i.crop(i.getbbox())
for view,x1,x2 in [('front',104,375),('right',488,719),('back',835,1075),('left',1247,1445)]:
 for slot,y1,y2 in [('peito',10,244),('ombro',250,461)]:
    i=clean(TURN,(x1,y1,x2,y2));pieces['placa-'+slot+'-'+view]=i.crop(i.getbbox())
# Shelf-packed atlas so every piece remains addressable with independent layers.
atlas=Image.new('RGBA',(880,1024)); rects={}; x=8;y=8;h=0
for name,piece in pieces.items():
 piece.thumbnail((148,154),Image.Resampling.LANCZOS)
 if x+piece.width+8>atlas.width:x=8;y+=h+11;h=0
 atlas.alpha_composite(piece,(x,y));rects[name]=[x,y,piece.width,piece.height]
 x+=piece.width+10;h=max(h,piece.height)
atlas=atlas.crop((0,0,880,y+h+8));atlas.save(dir/'pecas.webp',quality=90,method=6)
Path('encaixe-assets.js').write_text('window.ValeEncaixeAssets='+json.dumps({'bases':rigInfo,'atlas':rects},separators=(',',':'))+';\n')
