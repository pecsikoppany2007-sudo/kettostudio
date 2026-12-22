"""A nyitó két rétege: billentyűzet (szürke) és kód. Forrás: Unsplash (Unsplash License)."""
import io,os,urllib.request,numpy as np
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__))+'/../site/img/'
def le(az):
    r=urllib.request.Request(f'https://images.unsplash.com/photo-{az}?w=5600&q=92&fm=jpg',headers={'User-Agent':'Mozilla/5.0'})
    return Image.open(io.BytesIO(urllib.request.urlopen(r,timeout=100).read())).convert('RGB')
b=le('1574012716378-0ca6f4c18c08').convert('L')
# a fekete tényleg fekete legyen (a zaj eltűnik), a vonalak fénye marad
b=b.point([max(0,min(255,round((v-14)*255/206))) for v in range(256)])
k=le('1634634465913-5bb5600942f2').crop((0,0,5600,3500))
k=k.point([max(0,min(255,round((v-5)*255/236))) for v in range(256)]*3)
for n,im,W in(('billentyuk',b,(2000,3840)),('kod',k,(1400,2600))):
    for i,w in enumerate(W):
        f=f'{H}{n}-{i}.webp';im.resize((w,round(im.height*w/im.width)),Image.LANCZOS).save(f,quality=82,method=6);print(f,os.path.getsize(f)//1024)
