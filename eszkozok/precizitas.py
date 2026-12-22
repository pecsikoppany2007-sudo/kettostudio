"""A „Precizitás.” rész állóképei. Futtatás: python3 precizitas.py <forrásmappa>
A forrásmappában:
  bill.jpg        Unsplash photo-1574012716378-0ca6f4c18c08 (a nyitó billentyűzete)
  uveg-<tema>.png a nyitó üveg 2-ese, halad(.29), 2200x1300
  nap.png, este.png ugyanaz az asztal napfényben és lámpafénynél, képpontra egymásra illesztve
                  (Unsplash photo-1771596378772-858323ca698f, az esti változat ennek a képnek az átvilágítása)
A Betű videója és állóképe: betu.py."""
import sys
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
F=sys.argv[1].rstrip('/');KI=__file__.rsplit('/',2)[0]+'/site/img/';W,H=2200,1300
def ment(im,nev,q=80):
    for i,w in ((0,1100),(1,W)):im.resize((w,round(H*w/W)),Image.LANCZOS).save(f'{KI}{nev}-{i}.webp',quality=q,method=6)
def tomb(im):return np.asarray(im).astype(np.float32)/255
def kep(a):return Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8))
szin=lambda h:np.array([int(h[i:i+2],16) for i in(0,2,4)],np.float32)/255
y,x=np.mgrid[0:H,0:W].astype(np.float32)
def alj(a,h,ero=.86):
    """A felirat alatt a kép a saját alapszínébe simul."""
    t=np.clip((y/H-.56)/.44,0,1)[...,None];return a+(szin(h)-a)*(t*t*(3-2*t)*ero)
# mozgás: a nyitó billentyűzete, a gomb körül világít
a=tomb(Image.open(F+'/bill.jpg').convert('RGB').crop((360,290,2560,1590))).mean(2);a=np.clip((a-.055)/.80,0,1)
d=((x-1100)/950)**2+((y-560)/720)**2
ment(kep(szin('09090a')+(a*(.16+.95*np.exp(-d)))[...,None]*np.array([.97,.99,1.],np.float32)),'mozgas-s',82)
ment(kep(szin('f4f4f2')-(np.clip(a*(.26+.74*np.exp(-d)),0,1)*.90)[...,None]*np.array([1,1,.98],np.float32)),'mozgas-v',82)
# szín: ugyanaz az üveg 2-es négy színvilágban; az alap és a fény két külön szín
S,V=(np.asarray(Image.open(f'{F}/uveg-{t}.png').convert('L').resize((W,H),Image.LANCZOS)).astype(np.float32)/255 for t in('sotet','vilagos'))
for n,l,p in (('bordo',S,[(0,'2a0a10'),(.035,'3b0f19'),(.15,'6b2331'),(.45,'c98f83'),(.8,'f3d9c8'),(1,'fff4ea')]),
              ('homok',V,[(0,'43121d'),(.35,'94604c'),(.72,'cfae88'),(.91,'e6d5b8'),(1,'fffaf0')]),
              ('oliva',S,[(0,'20251a'),(.035,'2e3524'),(.15,'5a6243'),(.45,'b9b083'),(.8,'eedfb8'),(1,'fff9e6')]),
              ('kek',S,[(0,'0c1524'),(.035,'14213a'),(.15,'31466c'),(.45,'aba6a6'),(.8,'f1dbc0'),(1,'fff4e4')])):
    t=[q for q,_ in p];c=np.stack([szin(h) for _,h in p])
    ment(kep(alj(np.stack([np.interp(l,t,c[:,i]) for i in range(3)],-1).astype(np.float32),'e9dabf' if n=='homok' else p[0][1])),'szin-'+n,84)
# hangulat: nappal és este
for n in('nap','este'):ment(kep(alj(tomb(Image.open(f'{F}/{n}.png').convert('RGB').resize((W,H),Image.LANCZOS)),'120b07',.8)),n,84)
