"""Confere se cada set do catalogo.json está completo. Uso: python3 catalogo/validar.py"""
import json,pathlib,sys
from PIL import Image
R=pathlib.Path(__file__).resolve().parent;C=json.loads((R/'catalogo.json').read_text());erros=[]
for s,dados in C['sets'].items():
 for v in C['vistas']:
  pecas=dados['pecas'].get(v,{})
  for espaco,nomes in C['espacos'].items():
   for n in nomes:
    achadas=[k for k in pecas if k==n or k in(n+'_f',n+'_t')]
    if not achadas:erros.append(f'{s}/{v}: falta {n} ({espaco})')
    for k in achadas:
     f=R/pecas[k]['arquivo']
     if not f.exists():erros.append(f'{s}/{v}: arquivo ausente {f.name}')
     elif Image.open(f).convert('RGBA').getextrema()[3][0]>0:erros.append(f'{s}/{v}: {f.name} sem transparência')
print('\n'.join(erros) or 'Catálogo completo');sys.exit(bool(erros))
