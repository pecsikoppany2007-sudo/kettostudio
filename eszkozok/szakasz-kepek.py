"""A szakaszok képei (Unsplash, ingyenes licenc). Futtatás: python3 szakasz-kepek.py <forrásmappa> [alap|kepernyo|galeria|fal]
alap: vágás, tónus, webp. fal: csak a két íróasztal, a falra festett felirattal. kepernyo: a saját oldalunk képe a fotókon lévő üres képernyőkre (s-*.png a forrásmappában).
Források (unsplash.com/photos, images.unsplash.com/photo-<azonosító>):
  terv 1698434156098-68e834638679, betu2 1774023446280-c7a4d3901fb3, css 1523437113738-bbd3cc89fb19,
  ezust 1616560091035-863cdf9e23e6, feher 1721036469059-ab07e6bb6508, num 1562319926-4dbdecfa9962,
  mac 1785245560617-d1ece651e966, tel 1695973056909-67189edc1c9e, imac 1527443224154-c4a3942d3acf,
  ipad 1717996563514-e3519f9ef9f7, asztal 1735948055457-8d816fb80a87, fehera 1510887444248-1a565d543134"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from scipy import ndimage as nd
F=sys.argv[1].rstrip('/');MIT=sys.argv[2] if len(sys.argv)>2 else 'alap';KI=__file__.rsplit('/',2)[0]+'/site/img/'

def szurke(im,mennyi=1.,kontraszt=1.,gamma=1.):
    g=im.convert('L').convert('RGB');im=Image.blend(im,g,mennyi)
    t=[int(np.clip(((v/255)**gamma-.5)*kontraszt+.5,0,1)*255+.5) for v in range(256)]
    return im.point(t*3)
def ment(im,nev,nagy,kicsi,q=80):
    for i,w in ((0,kicsi),(1,nagy)):
        k=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
        k.filter(ImageFilter.UnsharpMask(.8,45,2)).save(f'{KI}{nev}-{i}.webp',quality=q,method=6)
def nyit(n):return Image.open(f'{F}/{n}.jpg').convert('RGB')

if MIT=='alap':
    N=lambda im,x,y,w,a=1.:im.crop((x,y,x+w,y+round(w*a)))
    ment(szurke(N(nyit('terv'),900,0,3733),.9,1.05,1.),'terv',1600,760)
    ment(szurke(N(nyit('betu2'),0,2250,5600),1,1.),'szoveg',1600,760)
    ment(N(nyit('css'),0,0,3731),'css',1600,760)
    ment(szurke(N(nyit('ezust'),500,0,3472,1.075),1,1.),'m1b',1600,760,72)
    ment(szurke(N(nyit('feher'),0,1200,5600,1.075),1,1.02),'m2b',1600,760)
    ment(szurke(N(nyit('num'),385,3080,3400,1.075),1,1.12,1.25),'m3b',1600,760,68)
    sys.exit()

def folt(a,vil,k,cx,cy):
    m=(a>k) if vil else (a<k);l,_=nd.label(nd.binary_opening(m,iterations=2));H,W=a.shape
    return nd.binary_fill_holes(l==l[int(cy*H),int(cx*W)]) if not vil else l==l[int(cy*H),int(cx*W)]
def egyenes(u,v):                       # v = a*u + b, a kiugrók nélkül
    s=np.ones(len(u),bool)
    for _ in range(6):
        a,b=np.polyfit(u[s],v[s],1);e=np.abs(v-a*u-b);s=e<max(1.2,np.percentile(e,60))
    return a,b
def negyszog(m):
    y,x=np.nonzero(m);x0,x1,y0,y1=x.min(),x.max(),y.min(),y.max()
    sor=np.arange(int(y0+(y1-y0)*.2),int(y0+(y1-y0)*.8));osz=np.arange(int(x0+(x1-x0)*.12),int(x0+(x1-x0)*.88))
    b=egyenes(sor,np.array([m[r].argmax() for r in sor]));j=egyenes(sor,np.array([m.shape[1]-m[r,::-1].argmax() for r in sor]))
    f=egyenes(osz,np.array([m[:,c].argmax() for c in osz]));l=egyenes(osz,np.array([m.shape[0]-m[::-1,c].argmax() for c in osz]))
    def metsz(v,h):x=(v[0]*h[1]+v[1])/(1-v[0]*h[0]);return x,h[0]*x+h[1]
    return [metsz(b,f),metsz(j,f),metsz(j,l),metsz(b,l)]
def raver(kep,lap,sarok):
    w,h=lap.size;A=[];B=[]
    for (x,y),(u,v) in zip(sarok,[(0,0),(w,0),(w,h),(0,h)]):
        A+=[[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]];B+=[u,v]
    return lap.transform(kep.size,Image.PERSPECTIVE,np.linalg.solve(np.array(A,float),np.array(B,float)),Image.BICUBIC)
def kitesz(kep,lap,m,sarok,fenyek=0.,szin=None,izzas=0.):
    """fenyek: mennyi maradjon a képernyő saját fényéből (szorzás), sötét képernyőnél hozzáadás"""
    r=raver(kep,lap,sarok);masz=Image.fromarray((nd.gaussian_filter(nd.binary_erosion(m,iterations=1).astype(np.float32),1.1)*255).astype(np.uint8))
    if fenyek:
        a=np.asarray(kep.convert('L').filter(ImageFilter.GaussianBlur(9))).astype(np.float32)/255;q=np.percentile(a[m],90)
        r=Image.fromarray(np.clip(np.asarray(r)*(1-fenyek+fenyek*np.clip(a/q,0,1.05))[...,None],0,255).astype(np.uint8))
    ki=Image.composite(r,kep,masz)
    if izzas:
        k=Image.composite(r,Image.new('RGB',kep.size),masz).resize((kep.width//8,kep.height//8)).filter(ImageFilter.GaussianBlur(34)).resize(kep.size,Image.BICUBIC)
        ki=Image.fromarray(np.clip(np.asarray(ki).astype(np.int16)+(np.asarray(k)*izzas).astype(np.int16),0,255).astype(np.uint8))
    return ki
L=lambda n:Image.open(f'{F}/s-{n}.png').convert('RGB')
def kesz(nev,lista,elo=None):
    im=nyit(nev)
    if elo:im=elo(im)
    a=np.asarray(im.convert('L'))
    for lap,vil,k,cx,cy,fe,iz in lista:
        m=folt(a,vil,k,cx,cy);s=negyszog(m);print(nev,[tuple(round(t) for t in p) for p in s]);im=kitesz(im,L(lap),m,s,fe,izzas=iz)
    return im
V=lambda im,x,y,w,a:im.crop((x,y,x+w,y+round(w*a)))

BETU='/usr/share/fonts/opentype/inter/InterDisplay-SemiBold.otf'                    # Inter Display, OFL
def falra(im,sorok,cx,y,szel,feher):
    """a felirat festékként ül a falon: a fal fénye, árnyéka és felülete látszik át rajta. y: az utolsó alapvonal, szel: a leghosszabb sor"""
    f=ImageFont.truetype(BETU,400);em=round(400*szel/max(f.getlength(s) for s in sorok));f=ImageFont.truetype(BETU,em)
    m=Image.new('L',im.size);d=ImageDraw.Draw(m)
    for i,s in enumerate(sorok):d.text((cx,y-(len(sorok)-1-i)*em*1.1),s,font=f,fill=255,anchor='ms')
    x0,y0,x1,y1=[int(v) for v in m.getbbox()];x0-=200;y0-=200;x1+=200;y1+=200;doboz=(x0,y0,x1,y1)
    a=np.asarray(im.crop(doboz)).astype(np.float32)/255;g=a.mean(2)
    b=np.asarray(Image.fromarray((g*255).astype(np.uint8)).resize((g.shape[1]//8,g.shape[0]//8),Image.BOX).filter(ImageFilter.GaussianBlur(14)).resize((g.shape[1],g.shape[0]),Image.BICUBIC)).astype(np.float32)/255
    t=g/np.maximum(b,.01);k=np.asarray(m.crop(doboz).filter(ImageFilter.GaussianBlur(1.8))).astype(np.float32)/255
    k=np.clip((k-.5)*1.5+.5+(t-1)*.35*(k>.02)*(k<.98),0,1)                        # a fal érdessége a festék szélén is ott van
    if feher:p=np.clip(.90*(b/b.max())**.72*(1+(t-1)*.42),0,1)[...,None]*np.array([1,.995,.98],np.float32)
    else:p=(.035+.075*b*(1+(t-1)*1.6))[...,None]*np.array([1,1,1.04],np.float32)
    ki=im.copy();ki.paste(Image.fromarray((np.clip(a+(p-a)*k[...,None],0,1)*255+.5).astype(np.uint8)),(x0,y0));print('felirat',em,doboz);return ki

if MIT=='galeria':                                                               # fekvő kártyák, a kepernyo lépés kész képeiből
    G=lambda im,x,y,w:im.crop((x,y,x+w,y+round(w*.54)));K=lambda n:Image.open(f'{F}/kesz-{n}.png').convert('RGB')
    ment(G(K('mac'),0,780,5600),'g1a',2600,1300,84);ment(szurke(G(nyit('ezust'),0,300,5600),1,1.),'g1b',2600,1300,70)
    ment(G(K('tel'),500,100,4600),'g2a',2600,1300,84);ment(szurke(G(nyit('feher'),0,2600,5600),1,1.02),'g2b',2600,1300,78)
    ment(G(K('imac'),0,560,5600),'g3a',2600,1300,84);ment(szurke(G(nyit('num'),385,3300,3400),1,1.12,1.25),'g3b',2600,1300,66);sys.exit()
if MIT=='kepernyo':
    mac=kesz('mac',[('mac',1,120,.55,.4,.35,.10)])
    f=mac.crop((0,0,mac.width,260)).resize((mac.width,900),Image.BICUBIC)          # több levegő a gép fölé
    t=Image.new('RGB',(mac.width,mac.height+640));t.paste(f,(0,0));t.paste(mac.crop((0,260,mac.width,mac.height)),(0,900))
    ment(V(t,690,0,4060,1.075),'m1a',1600,760,84);t.save(F+'/kesz-mac.png')
    t=kesz('tel',[('tel',1,225,.5,.5,0,0)]);t.save(F+'/kesz-tel.png');ment(V(t,1076,0,3472,1.075),'m2a',1600,760,84)
    t=kesz('imac',[('imac',0,46,.5,.4,0,0)],lambda i:szurke(i,1));t.save(F+'/kesz-imac.png');ment(V(t,1100,0,3472,1.075),'m3a',1600,760,84)
    ment(V(kesz('ipad',[('ipad',1,100,.49,.27,.55,0),('ipadtel',1,120,.72,.75,.3,0)],lambda i:szurke(i,.85)),1000,0,3735,1),'kepernyok',1600,760,84)

SZO=sys.argv[3].split('|') if len(sys.argv)>3 else ['Két srác.','Egy asztal.','Nulla sablon.']   # soronként
im=kesz('fehera',[('fehera',0,46,.5,.43,0,0)],lambda i:szurke(i,1));W,H=im.size
def magasit(im,sor,meddig):                                                      # több fal a gép fölé: a legfelső sávot nyújtjuk
    f=im.crop((0,0,W,sor)).resize((W,meddig),Image.BICUBIC);z=np.random.default_rng(2).normal(0,2.2,(meddig,W,1))
    t=Image.new('RGB',(W,H+meddig-sor));t.paste(Image.fromarray(np.clip(np.asarray(f)+z,0,255).astype(np.uint8)),(0,0));t.paste(im.crop((0,sor,W,H)),(0,meddig));return t
ment(falra(magasit(im,420,1120),SZO,2811,1560,1130,False),'feher',2900,1400,82)
ment(falra(magasit(im,420,1320),SZO,2811,1790,1560,False).crop((2811-1240,120,2811+1240,120+3944)),'feherall',1500,800,82)

# ívelt képernyő a sötét asztalon: kézzel mért sarkok, a felső és alsó él enyhén ível
im=szurke(nyit('asztal'),.55).filter(ImageFilter.GaussianBlur(1.6));W,H=im.size   # a sötét fal szemcséje csak a fájlt hizlalná
x0,x1=2184,3476;yy,xx=np.mgrid[0:H,0:W];u=(xx-x0)/(x1-x0);iv=1-(2*u-1)**2
m=(u>0)&(u<1)&(yy>1791-4*iv+0*u)&(yy<2334+9*u-14*iv)
im=kitesz(im,L('asztal'),m,[(x0,1782),(x1,1782),(x1,2346),(x0,2336)],0,izzas=.55)
ment(falra(im,SZO,2830,1575,1130,True),'asztal',2800,1400,70)
ment(falra(im,SZO,2830,1610,1500,True).crop((2830-1174,0,2830+1174,H)),'asztalall',1500,800,72)
