"""A „Részletek.” négy közeli képe, sötét és világos változatban. Futtatás: python3 reszletek.py <forrásmappa>
A forrásmappában: uveg-<tema>.png (a nyitó üveg 2-ese, halad(.29), 2200x1300), krom-<tema>.jpg (js/dombor.js 4600 magasan, teljes fénnyel),
bill.jpg, racs.jpg, szivacs.jpg az Unsplashról (photo-1574012716378-0ca6f4c18c08, photo-1765392412355-0913f7c91c67, photo-1600623632857-14ecc14d6485)."""
import sys
import numpy as np
from PIL import Image, ImageFilter
Image.MAX_IMAGE_PIXELS=None
F=sys.argv[1].rstrip('/');KI=__file__.rsplit('/',2)[0]+'/site/img/';W,H=2200,1300
def ment(im,nev,q=80):
    for i,w in ((0,1100),(1,W)):im.resize((w,round(H*w/W)),Image.LANCZOS).save(f'{KI}{nev}-{i}.webp',quality=q,method=6)
def nyit(n,x,y,w):return Image.open(f'{F}/{n}').convert('RGB').crop((x,y,x+w,y+round(w*H/W))).resize((W,H),Image.LANCZOS)
def tomb(im):return np.asarray(im).astype(np.float32)/255
def kep(a):return Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8))
SO,VI=np.array([9,9,10],np.float32)/255,np.array([244,244,242],np.float32)/255
# fény: a nyitó billentyűzete; a 2-es körül világít, kifelé elhalkul
a=tomb(nyit('bill.jpg',360,290,2200)).mean(2);a=np.clip((a-.055)/.80,0,1)
y,x=np.mgrid[0:H,0:W];d=((x-815)/900)**2+((y-330)/760)**2;f=(.20+1.05*np.exp(-d))
ment(kep(SO+(a*f)[...,None]*np.array([.97,.99,1.],np.float32)),'feny-s',84)
ment(kep(VI-(np.clip(a*(.30+.80*np.exp(-d)),0,1)*.93)[...,None]*np.array([1,1,.98],np.float32)),'feny-v',84)
for t in 'sotet','vilagos':
    ment(nyit(f'uveg-{t}.png',0,0,2200),'uveg-'+t[0],84)
    ment(nyit(f'krom-{t}.jpg',560,2790,2200),'krom-'+t[0],86)
# hang: hangszórórács, világosban hangelnyelő szivacs
g=tomb(nyit('racs.jpg',420,500,2900)).mean(2);g=np.clip((g-.05)*1.18,0,1)
ment(kep(SO*.6+g[...,None]*np.array([.93,.96,1.],np.float32)*.92),'hang-s',76)
g=tomb(nyit('szivacs.jpg',0,1500,2894).transpose(Image.FLIP_LEFT_RIGHT)).mean(2);g=np.clip(.30+g*.95,0,1)
ment(kep(g[...,None]*VI),'hang-v',76)
