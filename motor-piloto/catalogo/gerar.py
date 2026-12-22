"""Exporta o set atual, o catalogo.json e o molde a partir do index.html. Uso: python3 catalogo/gerar.py"""
import asyncio,base64,json,pathlib
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw
R=pathlib.Path(__file__).resolve().parent
ESPACOS={'elmo':['elmo'],'capa':['capa'],'peito':['tronco'],'bracos':['braco','antebraco'],'luvas':['mao'],'saia':['quadril'],'pernas':['coxa','canela'],'botas':['pe'],'arma':['espada'],'escudo':['escudo']}
async def main():
 async with async_playwright() as p:
  b=await p.chromium.launch();pg=await b.new_page();await pg.goto((R.parent/'index.html').as_uri());await pg.wait_for_timeout(1500)
  d=await pg.evaluate("({frente:{ossos:front.B,arte:front.ART},lado:{ossos:side.B,arte:side.ART}})");await b.close()
 cat={'versao':1,'canvas':[1024,1024],'espacos':ESPACOS,'vistas':{},'sets':{'guardiao':{'nome':'Guardião','pecas':{}}}}
 for v,x in d.items():
  cat['vistas'][v]={'articulacoes':{n:o[1:3] for n,o in x['ossos'].items()},'pai':{n:o[0] for n,o in x['ossos'].items()}}
  for n,a in x['arte'].items():
   arq=f'guardiao/{v}-{n}.webp';(R/arq).write_bytes(base64.b64decode(a[4].split(',')[1]))
   cat['sets']['guardiao']['pecas'].setdefault(v,{})[n]={'arquivo':arq,'medidas':a[:4]}
  im=Image.new('RGBA',(1024,1024),(0,0,0,0));g=ImageDraw.Draw(im)
  J=cat['vistas'][v]['articulacoes'];P=cat['vistas'][v]['pai']
  for n,(px,py) in J.items():
   if P[n] in J:g.line([tuple(J[P[n]]),(px,py)],fill=(0,140,255,255),width=4)
  for n,(px,py) in J.items():g.ellipse([px-7,py-7,px+7,py+7],fill=(255,0,0,255));g.text((px+9,py-6),n,fill=(0,0,0,255))
  im.save(R/f'molde/{v}.png')
 (R/'catalogo.json').write_text(json.dumps(cat,ensure_ascii=False,indent=1))
 print({v:len(q) for v,q in cat['sets']['guardiao']['pecas'].items()})
asyncio.run(main())
