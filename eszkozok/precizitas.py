"""A „Precizitás.” rész kis oldalának két fotója. Futtatás: python3 precizitas.py <forrásmappa>
A forrásmappában:
  nap.png, este.png ugyanaz az asztal napfényben és lámpafénynél, képpontra egymásra illesztve
                  (Unsplash photo-1771596378772-858323ca698f, az esti változat ennek a képnek az átvilágítása)"""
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
# hangulat: nappal és este
for n in('nap','este'):ment(kep(alj(tomb(Image.open(f'{F}/{n}.png').convert('RGB').resize((W,H),Image.LANCZOS)),'120b07',.8)),n,84)
