"""A „Precizitás.” rész Betű mezője: króm 2-es, amely öt betűtípus között folyik át (8,5 mp, végtelenített videó).
Futtatás: python3 betu.py <betűmappa> <ideiglenes mappa> [próba: képkockák vesszővel]
A betűmappában .ttf fájlok, a Google Fonts nyílt (OFL) betűi az npm @fontsource csomagjaiból; a Unique a site/fonts mappából jön.
A formák távolságmezője között keverünk, minden képkockán újraszámoljuk a domborulatot, és ugyanaz a műterem világítja meg, mint a névfalat."""
import sys,subprocess,os
import numpy as np
from numba import njit,prange
from PIL import Image,ImageDraw,ImageFont
from scipy.ndimage import distance_transform_edt as edt,gaussian_filter
F,TMP=sys.argv[1].rstrip('/'),sys.argv[2].rstrip('/');GY=__file__.rsplit('/',2)[0]+'/site/'
W,H,N=1760,1040,1040                                                   # videó; a 2-es négyzetes munkaterülete középen
BETUK=[(GY+'fonts/Unique-VF.ttf',700),(F+'/bodoni-moda-latin-800-normal.ttf',0),(F+'/fraunces-latin-900-italic.ttf',0),(F+'/syne-latin-700-normal.ttf',0),(F+'/vt323-latin-400-normal.ttf',0)]
ALL,FOLY,FPS=1.0,.7,30;KOCKA=round((ALL+FOLY)*FPS);OSSZ=KOCKA*len(BETUK)
def tav(ut,suly,S=3):
    f=ImageFont.truetype(ut,1500)
    if suly:f.set_variation_by_axes([suly])
    a,b,c,d=f.getbbox('2');k=min(N*.69/(d-b),N*.90/(c-a))*S
    f=ImageFont.truetype(ut,1500*k)
    if suly:f.set_variation_by_axes([suly])
    im=Image.new('L',(N*S,N*S));a,b,c,d=f.getbbox('2');ImageDraw.Draw(im).text(((N*S-c-a)/2,(N*S*.955-d-b)/2),'2',font=f,fill=255)
    m=np.asarray(im)>127;s=(edt(m)-edt(~m)).astype(np.float32)/S
    s=gaussian_filter(s,S*1.1);return s.reshape(N,S,N,S).mean((1,3))
def lagy(s,b):
    """Nagy sugarú elmosás negyed méretben."""
    k=N//4;a=gaussian_filter(s.reshape(k,4,k,4).mean((1,3)),b/4);a=np.asarray(Image.fromarray(a).resize((N,N),Image.BICUBIC));q=min(1,b/5);return s+(a-s)*q
@njit(cache=True)
def told(u,s,n):
    H,W=s.shape
    for y in range(H):
        for x in range(W):
            if s[y,x]<=0:u[y,x]=0
    for _ in range(n):
        for y in range(1,H-1):
            for x in range(1,W-1):
                if s[y,x]>0:u[y,x]+=1.95*((u[y,x-1]+u[y,x+1]+u[y-1,x]+u[y+1,x]+1)*.25-u[y,x])
                if u[y,x]<0:u[y,x]=0
@njit
def ss(a,b,x):
    t=min(1.,max(0.,(x-a)/(b-a)));return t*t*(3-2*t)
@njit
def sav(x,a,b,e):return ss(a-e,a+e,x)*(1-ss(b-e,b+e,x))
@njit
def korny(x,y,w):
    el=1-ss(.30,.72,abs(y));f=.020+.05*(1-ss(-1.,-.1,y))
    f+=el*(sav(x,-.84,-.46,w)*(.62+.38*ss(-.84,-.46,x))+sav(x,-.36,-.325,w)*.34+sav(x,.60,.70,w)*.62+sav(x,.76,.98,w)*.16)
    return f+sav(y,-.90,-.56,w)*(.95-.55*abs(x))+sav(y,-.46,-.42,w)*.30+sav(y,.50,.58,w)*.34
@njit(parallel=True)
def fest(u,s,kx,sotet,ki):
    H,W=s.shape
    for y in prange(2,H-2):
        for x in range(2,W-2):
            d=s[y,x];al=ss(-.75,.75,d)
            if al<=0:continue
            gx=(u[y,x+1]-u[y,x-1])*.5;gy=(u[y+1,x]-u[y-1,x])*.5
            sx=(s[y,x+2]-s[y,x-2])*.25;sy=(s[y+2,x]-s[y-2,x])*.25;sl=(sx*sx+sy*sy)**.5+1e-5
            # a peremnél a pontos körvonal iránya vezet, így a széle sima
            g=(gx*gx+gy*gy)**.5;v=1-ss(1.5,9.,d)
            if d<2.5:g=max(g,2.)
            gx+=(sx/sl*g-gx)*v;gy+=(sy/sl*g-gy)*v
            q=(gx*gx+gy*gy+2*max(u[y,x],0.)+1e-4)**.5;nx=-gx/q;ny=-gy/q
            m=.985*(nx*nx+ny*ny+1e-5)**.22;nx*=m;ny*=m;nz=max(1-nx*nx-ny*ny,.02)**.5;r=1-nz
            rx=2*nz*nx;ry=2*nz*ny;per=r**2.2;hx=(x/W-.5)*.30
            if sotet:
                for i in range(3):
                    e=(i-1)*(.012+.05*r);f=korny(rx+e+kx+hx,ry+e*.5,.03)
                    c=(.955,.975,1.)[i]*f*1.22+(.80,.86,1.)[i]*per*.17
                    b=(.0353,.0353,.0392)[i];ki[y,x,i]=b+(min(c,1.)-b)*al
            else:
                g=korny(rx+kx+hx,ry,.03);z=ss(.10,.86,g)
                for i in range(3):
                    c=(.985,.985,.98)[i]-r*.30;c+=((.07,.072,.082)[i]-c)*z;c+=(c*c-c)*.35;c*=(.985,.99,1.)[i]
                    b=ki[y,x,i];ki[y,x,i]=b+(min(c,1.)-b)*al
def main():
    T=[tav(*b) for b in BETUK];proba=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else None
    u=np.zeros((N,N),np.float32);rng=np.random.default_rng(2);zaj=((rng.random((H,W,1))-.5)*1.2).astype(np.float32)
    cs={}
    if not proba:
        for t in 'sv':
            for v,arg in (('mp4',['-c:v','libx264','-crf','21','-preset','slow','-profile:v','high','-movflags','+faststart']),('webm',['-c:v','libvpx-vp9','-crf','33','-b:v','0','-row-mt','1','-cpu-used','3'])):
                cs[t,v]=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-pix_fmt','yuv420p',*arg,f'{TMP}/betu-{t}.{v}'],stdin=subprocess.PIPE)
    for k in proba or range(OSSZ):
        i,j=divmod(k,KOCKA);t=min(1,max(0,(j/FPS-ALL)/FOLY));t=t*t*t*(t*(6*t-15)+10)
        s=T[i]+(T[(i+1)%len(T)]-T[i])*t;f=np.sin(np.pi*t)**2
        if f>1e-3:s=lagy(s,15*f)+10*f                                  # félúton megolvad: lágyabb és egy árnyalattal vastagabb, így nem szakad darabokra
        told(u,s,700 if proba or k==0 else 90 if 0<t<1 else 30)
        kx=.075*np.sin(2*np.pi*k/OSSZ*2)
        for tm in 'sv':
            ki=np.empty((H,W,3),np.float32);X=(W-N)//2
            if tm=='s':ki[:]=np.array([9,9,10],np.float32)/255
            else:
                ki[:]=np.array([244,244,242],np.float32)/255
                a=np.zeros((H,W),np.float32);a[:,X:X+N]=np.clip((s+26)/60,0,1);a=gaussian_filter(np.roll(a[::4,::4],(9,5),(0,1)),5);a=np.asarray(Image.fromarray(a).resize((W,H),Image.BICUBIC));ki*=(1-.15*a)[...,None]
            r=ki[:,X:X+N].copy();fest(u,s,kx,tm=='s',r);ki[:,X:X+N]=r
            b=(np.clip(ki,0,1)*255+.5+zaj).clip(0,255).astype(np.uint8)
            if proba or k==0:Image.fromarray(b).save(f'{TMP}/betu-{tm}-{k:03d}.png')
            if not proba:
                for v in('mp4','webm'):cs[tm,v].stdin.write(b.tobytes())
    for c in cs.values():c.stdin.close();c.wait()
main()
