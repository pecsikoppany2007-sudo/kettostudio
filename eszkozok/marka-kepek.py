"""A kettostudio™ név valódi tárgyakon (látványterv). Futtatás: python3 marka-kepek.py <forrásmappa>
A tárgyak fotói: Unsplash, ingyenes licenc (images.unsplash.com/photo-<azonosító>):
  megallo 1635873432087-50eba4c4392d, boritek 1582567257180-eff71017288d,
  cimke 1655105742471-cca7195b12da, kartya 1628891439478-c613e85af7d6
A név betűje: Unique (Rajesh Rajput), a fájl változtatás nélkül: fonts/Unique-VF.ttf"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy import ndimage as nd
F=sys.argv[1].rstrip('/');T=__file__.rsplit('/',2)[0]
CSAK=sys.argv[2:] 

def betu(px,s=700):
    f=ImageFont.truetype(T+'/fonts/Unique-VF.ttf',px);f.set_variation_by_axes([s]);return f
def szo(d,x,y,t,f,koz,fel):                      # y: alapvonal
    for i,c in enumerate(t):
        d.text((x,y),c,font=f,fill=fel,anchor='ls');x+=d.textlength(t[i:i+2],font=f)-d.textlength(t[i+1:i+2],font=f)+koz
    return x-koz
NEV='kettostudio'
def hossz(px,s=700,koz=-.012):
    d=ImageDraw.Draw(Image.new('L',(8,8)));return szo(d,0,0,NEV,betu(px,s),koz*px,0)
def egysor(w,h,cx,cy,px,tm=True,s=700):          # „kettostudio™”, fehér a feketén
    im=Image.new('L',(w,h));d=ImageDraw.Draw(im);l=hossz(px,s);y=cy+.33*px
    x=szo(d,cx-l/2,y,NEV,betu(px,s),-.012*px,255)
    if tm:d.text((x+.02*px,y-.08*px),'™',font=betu(round(px*.88),540),fill=255,anchor='ls')
    return im
def jel(w,h,cx,cy,px):
    im=Image.new('L',(w,h));ImageDraw.Draw(im).text((cx,cy+.353*px),'2',font=betu(px),fill=255,anchor='ms');return im
def raver(meret,lap,sarok):
    w,h=lap.size;A=[];B=[]
    for (x,y),(u,v) in zip(sarok,[(0,0),(w,0),(w,h),(0,h)]):
        A+=[[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]];B+=[u,v]
    q=np.linalg.solve(np.array(A,float),np.array(B,float));N=2          # kétszeres mintavétel, hogy az él sima legyen
    q=np.array([q[0]/N,q[1]/N,q[2],q[3]/N,q[4]/N,q[5],q[6]/N,q[7]/N])
    return np.asarray(lap.transform((meret[0]*N,meret[1]*N),Image.PERSPECTIVE,q,Image.BICUBIC).resize(meret,Image.BOX)).astype(np.float32)/255
def szurke(a,m):
    g=(a@np.array([.2126,.7152,.0722],np.float32))[...,None];return a+(g-a)*m
def gorbe(a,g=1.,k=1.):return np.clip((np.clip(a,0,1)**g-.5)*k+.5,0,1)
def nyit(n,d):return np.asarray(Image.open(f'{F}/{n}.jpg').convert('RGB').crop(d)).astype(np.float32)/255
def ment(a,nev,*m,q=76):
    im=Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8))
    for i,w in m:
        k=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS);k.filter(ImageFilter.UnsharpMask(.8,40,2)).save(f'{T}/site/img/{nev}-{i}.webp',quality=q,method=6);print(nev,i,k.size)
def kell(n):return not CSAK or n in CSAK

def plakat():                                    # kétszer a név, egymás alatt
    im=Image.new('L',(1400,2000));d=ImageDraw.Draw(im);y=300
    for su in (700,700):
        px=round(1210/hossz(1000,su)*1000);y+=.735*px;x=szo(d,86,y,NEV,betu(px,su),-.012*px,255);y+=44
    d.text((1300,y+262),'™',font=betu(330,540),fill=255,anchor='rs')
    return im
if kell('megallo'):
    X,Y=0,1240;a=nyit('F0',(0,Y,4000,Y+2640));H,W=a.shape[:2]
    l=a.mean(2);c,_=nd.label(nd.binary_opening(l>.80,iterations=3));m=nd.binary_fill_holes(c==c[2600-Y,2000]);y,x=np.nonzero(m)
    print('fény',x.min(),x.max(),y.min(),y.max())
    # a keret felirata eltűnik: fölötte-alatta lévő sötét sáv folytatódik
    fy=y.min();s=a[fy-62:fy-6,1880:2170];u=np.linspace(0,1,s.shape[1])[None,:,None];a[fy-62:fy-6,1880:2170]=a[fy-62:fy-6,1862:1880].mean(1,keepdims=True)*(1-u)+a[fy-62:fy-6,2170:2188].mean(1,keepdims=True)*u
    k=(m&(nd.gaussian_filter(l,1)<.93));k[-340:]=0;k[2131-330:]=0;k=nd.binary_dilation(k&nd.binary_erosion(m,iterations=14),iterations=7);a[k]=(.985,.99,1.)      # pöttyök a táblán
    lap=plakat()
    S=[(1497,719),(2486,717),(2497,2130),(1494,2133)]
    p=raver((W,H),lap,S)*nd.gaussian_filter(m.astype(np.float32),1.2)
    veil=nd.gaussian_filter(p,26)                                    # a fény körbefolyja a betűket
    a=a*(1-(p*.965)[...,None])+(p*.035)[...,None]*np.array([.9,.95,1.])
    a=np.where(m[...,None],np.minimum(a,.972-.05*veil[...,None]),a)
    # a várófal üvege tükrözi a plakátot
    S2=[(3745,712),(2850,705),(2842,2128),(3750,2130)]
    r=nd.gaussian_filter(raver((W,H),lap,S2),3.2);t=np.clip((l-.42)/.25,0,1);t[:,:2700]=0;a=a*(1-(r*t*.86)[...,None])
    a=szurke(a,.34);a=gorbe(a,1.06,1.03)
    ment(a[150:2550],'megallo',(1,3600),(0,1700),q=72)
    ment(a[:,920:2580],'megalloall',(1,1500),q=74)
if kell('boritek'):
    Y=560;a=nyit('D9',(0,Y,4000,Y+5000));H,W=a.shape[:2];k=lambda x,y:((x)*4.061,(y)*4.061+900-Y)
    S=[k(180,290),k(843,323),k(857,595),k(130,560)]
    lap=jel(2600,1000,1300,340,540)
    p=raver((W,H),lap,S);l=szurke(a,1)
    mag=nd.gaussian_filter(p,3.);el=np.clip(nd.sobel(mag,0)*-.55+nd.sobel(mag,1)*-.45,-1,1)*3.      # prégelés: a fóliának éle van
    rost=l[...,0]/np.maximum(nd.gaussian_filter(l[...,0],18),.02)
    yy,xx=np.mgrid[0:H,0:W];su=.62+.26*np.sin((xx*.8+yy*1.7)/W*17.+.6)
    fol=np.clip((su+np.clip(el,-.35,.5))*(.72+.28*rost),0,1)
    a=l*1.12;arny=nd.gaussian_filter(np.roll(p,(5,3),(0,1)),4)*(1-p);a=a*(1-.5*arny[...,None])
    a=a*(1-p[...,None])+p[...,None]*fol[...,None]*np.array([.97,.985,1.])
    ment(gorbe(a,.96,1.),'boritek',(1,1900),(0,900),q=76)
if kell('cimke'):
    a=nyit('E0',(200,130,3860,2570));H,W=a.shape[:2];k=lambda x,y:(x*2.64+800-200,y*2.64+600-130)
    S=[k(135,342),k(518,123),k(678,245),k(293,473)]
    lap=egysor(2200,1000,930,520,610);p=nd.gaussian_filter(raver((W,H),lap,S),.7)
    a=szurke(a,.85);a=a*(1-p[...,None]*.93)
    ment(gorbe(a,1.02,1.08),'cimke',(1,2300),(0,1000),q=60)
if kell('kartya'):
    a=nyit('D0',(0,0,4000,2667));H,W=a.shape[:2];k=lambda x,y:(x*4.061,y*4.061)
    S=[k(292,215),k(745,152),k(775,408),k(329,473)]
    lap=egysor(1800,1040,900,520,380);p=nd.gaussian_filter(raver((W,H),lap,S),.8)
    l=szurke(a,.92);a=l*(1-p[...,None])+p[...,None]*(.90+.25*(nd.gaussian_filter(l[...,:1],(40,40,0))-.1))
    ment(gorbe(a,1.12,1.05),'kartya',(1,2300),(0,1000),q=76)
