/* A nyitó, egyetlen lámpával. Sötétben végigmegy a krómból való néven, a név felrepül a fejlécbe, a fény ott marad a mondat mögött.
   Görgetésre a mondat hátrébb lép, és kiderül, hogy egy kódsorban áll; aztán ugyanaz a fény végigmegy a kódon, és ahol elhaladt, ott kész weboldal van.
   Egyetlen négyszög, egyetlen árnyaló; csak akkor rajzol, amikor látszik. */
import{domborzat}from'./domborzat.js';
import{kodlap}from'./forras.js';
const VS=`#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0,1);}`;
const FS=`#version 300 es
precision highp float;out vec4 ki;
uniform sampler2D t,tB,tK,tI;
uniform vec2 m,uR,uC,uS;uniform vec3 uL;uniform float T,uA,uD;            // rács, vászon, a név közepe és mérete, lámpa, téma, végső fény, a lámpa hatósugara
uniform float uN,uF,uG;                                                   // a név jelenléte, mennyire simult ki a króm, a falon ülő fény
uniform vec2 uM,uKm,uY;uniform float uKz,uKa,uKb,uV;                      // a mondat közepe, a kódlap mérete, a dőlés szinusza és koszinusza; nagyítás, jelenlét, életlenség, nézőtávolság
uniform vec4 uI;uniform float uX,uW;                                      // a kész oldal helye; a fény éle és szélessége
const vec3 SO=vec3(.0353,.0353,.0392),VI=vec3(.957,.957,.949);
vec4 lagy(vec2 u){
  vec2 p=u*m-.5,i=floor(p),f=p-i,g=f*f,c=g*f;
  vec2 w0=(1.-3.*f+3.*g-c)/6.,w1=(4.-6.*g+3.*c)/6.,w3=c/6.,w2=1.-w0-w1-w3,a=w0+w1,b=w2+w3;
  vec2 x=(i-.5+w1/a)/m,y=(i+1.5+w3/b)/m;
  return mix(mix(texture(t,vec2(y.x,y.y)),texture(t,vec2(x.x,y.y)),a.x),mix(texture(t,vec2(y.x,x.y)),texture(t,vec2(x.x,x.y)),a.x),a.y);}
// a sötét műterem, amit a króm tükröz: két álló fényfal, egy sáv fölül, lent pedig egy világító billentyűzet
float sav(float x,float a,float b,float e){return smoothstep(a-e,a+e,x)*(1.-smoothstep(b-e,b+e,x));}
vec3 korny(vec3 r,float kx,vec2 h){
  float x=r.x+kx,y=r.y,w=max(.018,fwidth(r.x)*1.1),v=max(.018,fwidth(r.y)*1.1),el=1.-smoothstep(.30,.72,abs(y));
  float f=.020+.05*smoothstep(-.1,-1.,y);
  f+=el*(sav(x,-.84,-.46,w)*(.62+.38*smoothstep(-.84,-.46,x))+sav(x,-.36,-.325,w)*.34+sav(x,.60,.70,w)*.62+sav(x,.76,.98,w)*.16);
  f+=sav(y,-.90,-.56,v)*(.95-.55*abs(r.x))+sav(y,-.46,-.42,v)*.30+sav(y,.50,.58,v)*.34;
  vec3 k=texture(tB,vec2(.5+r.x*.21+(h.x-.5)*.34+kx*.06,.5+r.y*.36)).rrr;
  return vec3(.955,.975,1.)*f+k*vec3(.80,.90,1.)*.42*(1.-smoothstep(.1,.5,f));
}
float zaj(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 nev(vec3 k,vec2 p){
  vec2 s=(p-uC)/uS+.5;vec3 l=vec3(uL.xy-p,uL.z);float d=length(l.xy);l=normalize(l);
  float at=exp(-d*d/(uD*uD)),be=max(at,uA);
  vec4 q=vec4(0,0,-1e3,0);float ar=0.;
  if(all(greaterThan(s,vec2(0)))&&all(lessThan(s,vec2(1))))q=lagy(s);
  vec2 e=s-l.xy*.05*min(uS.x,uS.y)/uS;                                    // vetett árnyék a lámpával ellentétes oldalon
  if(all(greaterThan(e,vec2(0)))&&all(lessThan(e,vec2(1))))ar=smoothstep(-.05,.035,texture(t,e).b/min(m.x,m.y))*(1.-uF);
  float al=smoothstep(-.75,.75,q.b*uS.y/m.y);
  vec2 n=-q.rg/sqrt(dot(q.rg,q.rg)+2.*max(q.a,0.)+1e-4);n*=.985*pow(dot(n,n)+1e-5,.22);float nz=sqrt(max(1.-dot(n,n),.02)),r=1.-nz;
  vec3 R=vec3(2.*nz*n,2.*nz*nz-1.);
  float csillan=pow(max(dot(R,l),0.),60.);
  vec3 ws=k-vec3(.93,.96,1.)*at*.036*ar*(1.-al);
  vec3 wv=k*(1.-(.13*ar)*(.35+.65*be)*(1.-al));
  // a betűk: sötét króm. A lapjuk kicsit laposabb a csőnél, így a tükörkép élesen a szélekre húzódik.
  float kx=(p.x-uL.x)/uD*.34;vec3 so=vec3(0);
  for(int i=0;i<3;i++){float e=(float(i)-1.)*(.012+.05*r);so[i]=korny(vec3(R.x+e,R.y+e*.5,R.z),kx,p/uR)[i];}
  float per=pow(r,2.2);
  so=so*(.075+1.02*be)+vec3(.80,.86,1.)*(csillan*.9*be+per*(.05+.10*be));
  // világosban ezüst: ugyanaz a műterem fehéren, a fények helyén sötét zászlókkal
  float g=dot(korny(R,kx,p/uR),vec3(.3,.4,.3));
  vec3 vi=mix(vec3(.985,.985,.98)-r*.30,vec3(.07,.072,.082),smoothstep(.10,.86,g));vi=mix(vi,vi*vi,.35)*vec3(.985,.99,1.);
  vi=mix(vec3(.86)-r*.22,vi,.30+.70*be)+csillan*.5*be;vi=min(vi,1.);
  // útban a fejléc felé kisimul: mire odaér, a logó sima színe marad
  so=mix(so,vec3(.961,.961,.969),uF);vi=mix(vi,vec3(.047,.047,.055),uF);
  return mix(k,mix(mix(wv,vi,al),mix(ws,so,al),T),uN);
}
// a kódlap: egy megdöntött sík; ami messzebb van a mondattól, az életlenebb
vec3 kod(vec2 p,out float mely){
  vec2 q=p-uM;float X=q.x*uV/(uV*uY.y-q.x*uY.x),z=X*uY.x;mely=z/uV;
  vec2 u=vec2(X,q.y*(uV+z)/uV)/(uKz*uKm)+.5;
  float r=(uKb+abs(z)*.012+max(abs(q.y)/uR.y-.30,0.)*uR.y*.010)/uKz;
  if(r<.7)return texture(tK,u).rgb;
  vec3 c=vec3(0);float L=log2(max(r*.5,1.));
  for(int i=0;i<12;i++){float a=float(i)*2.39996,h=sqrt((float(i)+.5)/12.)*r;c+=textureLod(tK,u+vec2(cos(a),sin(a))*h/uKm,L).rgb;}
  return c/12.;
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y);float d=length(p-uL.xy),fe=exp(-d*d/(uD*uD));
  vec3 k=mix(VI+vec3(.043,.043,.051)*fe*min(uG*14.,1.)-.03*(1.-fe)*min(uG*14.,1.),SO+vec3(.93,.96,1.)*fe*uG,T);
  float el=(p.x-uX)/uW+.35*pow(abs(p.y-uM.y)/uR.y*2.,2.),g=exp(-el*el*1.6)*step(-1e4,uX);     // a fény éle enyhén ívelt, mint egy lámpa széle
  float kesz=smoothstep(.55,-.55,el)*step(-1e4,uX);
  if(uKa>0.&&kesz<1.){
    float z;vec3 c=kod(p,z);float b=(.50+.62*exp(-d*d/(uD*uD*.55))+1.5*g)*uKa*clamp(1.-z*.9,.35,1.15);
    float mx=max(c.r,max(c.g,c.b))+min(c.r,min(c.g,c.b));vec3 vi=(1.-mx+c)*k;vi=mix(vi,vi*vi*vi,.35);
    k=mix(mix(k,vi,min(b,1.)),k+c*b,T);
  }
  if(uN>0.)k=nev(k,p);
  if(kesz>0.){
    vec2 u=(p-uI.xy)/uI.zw;vec3 c=texture(tI,u).rgb;
    c*=1.+1.1*g;c+=vec3(1.,.93,.84)*g*.05;
    k=mix(k,c,kesz);
  }
  k+=vec3(.95,.97,1.)*g*mix(.02,.045,T)*(1.-kesz);
  ki=vec4(k+(zaj(p)-.5)/255.,1);
}`;
const sima=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)},lep=t=>{t=Math.min(1,Math.max(0,t));return t*t*t*(t*(6*t-15)+10)};
const koz=(p,a,b)=>Math.min(1,Math.max(0,(p-a)/(b-a)));
// a kész oldal képei: mindig az a kivágás kell, amelyik nem szélesebb a képernyőnél, így a felirata végig kifér
const LAPOK=[['a',1.548],['b',1.199],['c',.719],['d',.43]];
const UT=2300,VAR=480,REP=1500;                                           // a fény útja, a kész név ideje, a repülés (ms)

export function nyito(v,{sotet=true,mozog=true,cim,tm,logo,szoveg,feler,leszall,ott}={}){
  const gl=v.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)return null;
  const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));gl.attachShader(p,x)}
  gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const U={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;U[a]=gl.getUniformLocation(p,a)}
  ['t','tB','tK','tI'].forEach((n,i)=>{gl.uniform1i(U[n],i);gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());if(i)gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,1,1,0,gl.RED,gl.UNSIGNED_BYTE,new Uint8Array([0]));
    for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b)});
  const kepre=(i,k,szurke)=>{gl.activeTexture(gl.TEXTURE0+i);gl.texImage2D(gl.TEXTURE_2D,0,szurke?gl.R8:gl.RGB8,szurke?gl.RED:gl.RGB,gl.UNSIGNED_BYTE,k);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)};
  const tolt=url=>fetch(url).then(r=>{if(!r.ok)throw Error(url);return r.blob()}).then(b=>createImageBitmap(b,{colorSpaceConversion:'none'})).catch(async()=>{const k=new Image();k.src=url;await k.decode();return createImageBitmap(k)});
  const tukor=async()=>{const k=await tolt('img/billentyuk-0.webp');kepre(1,k,true);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.MIRRORED_REPEAT);k.close();ker()};

  let W=0,H=0,P=1,d=null,lat=true,fut=0,utolso=0,all=false,elt=0;
  const A={p:0,x:null,y:null,e:0,ec:0,T:sotet?1:0,l:null,g:0,N:0,Nc:0,f:0,G:mozog?0:1};   // g: görgetés; N: a név jelenléte; f: repülés; G: a mondat mögötti fény
  const J={megy:false,t0:0,szolt:false,ert:false};                          // a nyitójelenet órája
  // ha a gép nem bírja, kevesebb képponttal rajzolunk; ha ez nem segít (pl. 30 képes takarékos mód), visszaállunk
  const fok={q:1,n:0,o:0,elozo:0,kesz:false};
  const merj=ms=>{
    if(fok.kesz||ms>200)return;fok.o+=ms;if(++fok.n<50)return;const a=fok.o/fok.n;fok.n=fok.o=0;
    if(fok.elozo&&a>fok.elozo*.92){fok.q=Math.min(1,fok.q/.74);fok.kesz=true;hely()}
    else if(a>22&&fok.q>.55){fok.elozo=a;fok.q*=.74;hely()}
    else if(fok.elozo)fok.kesz=true;
  };
  let n0=null,n1=null,M=null,K=null,L=null;                                 // a név a képen és a fejlécben, a mondat, a kódlap, a kész oldal

  function hely(){
    W=v.clientWidth;H=v.clientHeight;if(!W)return;P=Math.min(devicePixelRatio||1,2);if(W*H*P*P>4.6e6)P=Math.sqrt(4.6e6/(W*H));P*=fok.q;
    v.width=Math.round(W*P);v.height=Math.round(H*P);gl.viewport(0,0,v.width,v.height);
    if(d){                                                                  // a felirat a rács 68 %-a magas, körben 16 % üres sávval
      const q=.16*Math.min(d.S,d.M),iw=d.S-2*q,ih=d.M-2*q,k=Math.min(W*(W<700?.9:.885)/iw,H*.66/ih);
      n0={x:W/2,y:H*.5,w:d.S*k,h:d.M*k,iw:iw*k,ih:ih*k};celoz();
    }
    mondat();lapHely();
  }
  /* hová repül a név: a fejléc logójának betűire, képpontra */
  function celoz(){
    const s=logo.querySelector('span'),i=logo.querySelector('i'),r=s.getBoundingClientRect(),fs=parseFloat(getComputedStyle(s).fontSize);
    const pr=document.createElement('span');pr.style.cssText='display:inline-block;width:0;height:0';s.prepend(pr);const al=pr.getBoundingClientRect().bottom;pr.remove();
    const c=celoz.c||=document.createElement('canvas').getContext('2d');c.font=`700 ${fs}px Unique`;const o=c.measureText('kettostudio');
    const bal=r.left-o.actualBoundingBoxLeft,jobb=r.left+o.actualBoundingBoxRight-.06*fs,f=al-o.actualBoundingBoxAscent,a=al+o.actualBoundingBoxDescent,kx=n0.w/n0.iw,ky=n0.h/n0.ih;
    n1={x:(bal+jobb)/2,y:(f+a)/2,w:(jobb-bal)*kx,h:(a-f)*ky};
    const A=o.fontBoundingBoxAscent/fs,D=o.fontBoundingBoxDescent/fs,m=n0.ih*.44;
    n0.tm=[.06,-.08,m];n1.tm=[(i.getBoundingClientRect().left-jobb)/fs,(al-(.5*(1-A-D)+A)*fs-f)/fs,fs];           // a ™ a név jobb felső sarkához képest, a saját méretében mérve
  }
  /* a mondat helye és mérete nyugalomban; hátralépve akkora lesz, mint a kód betűi */
  function mondat(){
    const t=cim.style.transform;cim.style.transform='none';
    const g=document.createRange();g.selectNodeContents(cim);const r=[...g.getClientRects()].filter(e=>e.width>4),b=cim.getBoundingClientRect(),vr=v.getBoundingClientRect(),fs=parseFloat(getComputedStyle(cim).fontSize);
    cim.style.transform=t;if(!r.length)return;
    const sorok=new Set(r.map(e=>Math.round(e.top))).size,x0=Math.min(...r.map(e=>e.left)),x1=Math.max(...r.map(e=>e.right)),veg=Math.min(34,Math.max(19,W*.02));
    M={x:b.left+b.width/2-vr.left,y:b.top+b.height/2-vr.top,w:x1-x0,sorok,veg:veg/fs};
  }
  const kodra=async()=>{
    if(!M)return;const kulcs=[W,H,M.w|0,M.veg].join();if(K?.kulcs===kulcs)return;
    const kp=Math.min(P,Math.sqrt(9e6/(W*1.4*H*1.5)),4090/(W*1.4),4090/(H*1.5));
    const uj=await kodlap({W:W*1.4,H:H*1.5,P:kp,szel:M.w*M.veg,sorok:M.sorok,betu:M.veg*parseFloat(getComputedStyle(cim).fontSize)*.9});
    K={...uj,kulcs,P:kp};kepre(2,K.v);K.elo?.(null);ker();
  };
  const lapHely=()=>{
    if(!L)return;const s=W,h=s/L.a;L.r=[0,H-h,s,h];if(h<H){L.r=[(W-H*L.a)/2,0,H*L.a,H]}                                                                       // alulra igazítva: a felirat lent van
  };
  const lapra=async()=>{
    const a=W/H,[n,ar]=LAPOK.find(x=>x[1]<=a*1.02)||LAPOK.at(-1);if(L?.n===n)return;
    const k=await tolt(`img/katlan-${n}.webp`);kepre(3,k);L={n,a:ar};k.close();lapHely();ker();
  };
  function kep(most){
    fut=0;if(!W||!M)return;
    if(utolso)merj(most-utolso);const dt=Math.min(50,most-(utolso||most-16));utolso=most;elt+=dt;const s=t=>1-Math.exp(-dt/t);
    if(J.megy){
      const t=most-(J.t0||=most);A.p=t<UT?lep(t/UT)*.35+sima(t/UT)*.65:1;A.N=Math.min(1,t/500);
      if(t>UT*.86&&!J.szolt){J.szolt=true;tm.classList.add('be')}
      const f=(t-UT-VAR)/REP;A.f=lep(f);if(f>.44&&!J.ert){J.ert=true;feler?.()}
      if(f>=1){J.megy=false;A.Nc=0;vege()}
    }else A.N+=(A.Nc-A.N)*s(90);
    if(A.N<.004&&!J.megy)A.N=0;
    A.G+=((J.megy&&A.f<.45?0:1)-A.G)*s(520);
    // görgetés: a mondat hátralép (0–.4), a kód áll, aztán a fény végigmegy rajta (.5–.86)
    const z=lep(koz(A.g,.02,.40)),z2=L?koz(A.g,.50,.86):0,sc=Math.exp(Math.log(M.veg)*z),dol=(.30*z+(A.e?(A.x/W-.5)*.05*A.e*z:0))*(W<700?.72:1),nt=Math.max(W,H*.9)*.95;
    // a lámpa
    A.e+=(A.ec-A.e)*s(260);let c;
    if(J.megy&&A.f<.02)c=[W*(A.p*1.12-.06),n0.y+H*(.16*A.p-.24)];
    else{const x=W*(.5+.15*Math.sin(elt/4100)),y=M.y+H*.09*Math.cos(elt/5300);c=[x+((A.x??x)-x)*A.e,y+((A.y??y)-y)*A.e]}
    const el=W*(-.30+1.62*z2*(1.6-.6*z2)/1);if(z2>0&&z2<1)c=[c[0]+(el-c[0])*sima(z2*6),c[1]];
    if(!A.l||!mozog)A.l=[...c];const ta=J.megy&&A.f<.02?90:A.e>.5||z2>0?110:620;for(const i of[0,1])A.l[i]+=(c[i]-A.l[i])*s(ta);
    // a név
    const f=A.f,lg=(a,b)=>(a**.4*(1-f)+b**.4*f)**2.5;
    if(A.N>0&&d){
      const w=lg(n0.w,n1.w),h=lg(n0.h,n1.h),u=(w-n1.w)/(n0.w-n1.w),x=n1.x+(n0.x-n1.x)*u,y=n1.y+(n0.y-n1.y)*u,o=Math.min(n0.w,n0.h),vg=koz(A.p,.62,.92);
      gl.uniform2f(U.uC,x*P,y*P);gl.uniform2f(U.uS,w*P,h*P);gl.uniform1f(U.uF,sima(koz(f,.30,.86)));
      gl.uniform1f(U.uA,.12+(A.T>.5?.88:.62)*sima(vg));gl.uniform3f(U.uL,A.l[0]*P,A.l[1]*P,o*.52*P);gl.uniform1f(U.uD,(o*(.95+.5*vg)*(1-A.G)+Math.max(W,H)*.40*A.G)*P);
      const a=n0.tm,b=n1.tm,mm=lg(a[2],b[2]),e=i=>(a[i]+(b[i]-a[i])*f)*mm;tm.style.transform=`translate(${x+w*n0.iw/n0.w/2+e(0)}px,${y-h*n0.ih/n0.h/2+e(1)}px) scale(${mm/100})`;
    }else{gl.uniform3f(U.uL,A.l[0]*P,A.l[1]*P,1);gl.uniform1f(U.uD,Math.max(W,H)*.40*P)}
    gl.uniform1f(U.uN,d?A.N:0);gl.uniform1f(U.uG,J.megy&&A.f<.45?.036:.036+.054*A.G*(1-.6*z));
    gl.uniform2f(U.uR,v.width,v.height);gl.uniform1f(U.T,A.T);gl.uniform2f(U.uM,M.x*P,M.y*P);
    // a kód
    const ka=K?sima(koz(A.g,.03,.30)):0;gl.uniform1f(U.uKa,ka);
    if(ka>0){
      gl.uniform2f(U.uKm,K.W*P,K.H*P);gl.uniform1f(U.uKz,sc/M.veg);gl.uniform1f(U.uKb,16*P*(1-z)**1.5);gl.uniform2f(U.uY,Math.sin(dol),Math.cos(dol));gl.uniform1f(U.uV,nt*P);
      const r=K.elo?.([A.l[0]/W,A.l[1]/H]);if(r){gl.activeTexture(gl.TEXTURE2);gl.texSubImage2D(gl.TEXTURE_2D,0,r.x,r.y,gl.RGB,gl.UNSIGNED_BYTE,r.v)}
    }
    // a kész oldal
    const na=1.05-.05*sima(koz(A.g,.5,1));if(L)gl.uniform4f(U.uI,(W/2+(L.r[0]-W/2)*na)*P,(H+(L.r[1]-H)*na)*P,L.r[2]*na*P,L.r[3]*na*P);
    gl.uniform1f(U.uX,z2>=1?1e5:z2>0?el*P:-1e5);gl.uniform1f(U.uW,Math.max(W*.13,110)*P);
    // a mondat együtt mozog a kódlappal, és a fénnyel tűnik el
    if(A.sz!==A.g||A.sd!==dol){A.sz=A.g;A.sd=dol;
      cim.style.transform=z>0?`perspective(${nt}px) rotateY(${dol}rad) scale(${sc})`:'';
      const e=(el-(M.x-cim.offsetWidth/2*sc))/sc,b=W*.05/sc;cim.style.maskImage=cim.style.webkitMaskImage=z2>0&&z2<1?`linear-gradient(90deg,transparent ${e-b}px,#000 ${e+b}px)`:'';cim.style.visibility=z2>=1?'hidden':'';
      const o=1-koz(A.g,.01,.09);for(const x of szoveg){x.style.transition=A.g>0?'none':'';x.style.opacity=o<1?o:'';x.style.visibility=o?'':'hidden'}
      ott?.(z2>.93);
    }
    gl.drawArrays(gl.TRIANGLES,0,3);v.classList.add('kesz');
    if(lat&&!all&&(J.megy||A.N>0||Math.abs(A.Nc-A.N)>.004||mozog&&A.g<.985))ker();else utolso=0;
  }
  const ker=()=>{if(!fut&&lat&&!all)fut=requestAnimationFrame(kep)};
  function vege(){tm.classList.remove('be');leszall?.()}
  let ido;new ResizeObserver(()=>{hely();ker();clearTimeout(ido);ido=setTimeout(()=>{if(K)kodra();if(L)lapra().catch(()=>{})},260)}).observe(v);
  new IntersectionObserver(e=>{lat=e[0].isIntersecting;utolso=0;ker()}).observe(v);
  v.addEventListener('webglcontextlost',e=>{e.preventDefault();d=K=L=null;v.classList.remove('kesz')});
  hely();
  return{
    /* a krómból való név előkészítése, aztán a jelenet: a fény, a ™, a repülés */
    async indit(){
      await document.fonts.load('700 100px Unique','kettostudio');
      const uj=await domborzat('kettostudio','Unique',660,620,{koz:.016});if(J.ert)return;
      d=uj;gl.activeTexture(gl.TEXTURE0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,d.S,d.M,0,gl.RGBA,gl.FLOAT,d.T);gl.uniform2f(U.m,d.S,d.M);hely();
      await Promise.race([tukor(),new Promise(r=>setTimeout(r,900))]).catch(()=>{});if(J.ert)return;
      A.Nc=1;J.t0=0;J.megy=true;ker();
    },
    /* a jelenet azonnali lezárása: aki görget vagy kattint, annak a kész oldal jön */
    zar(){J.megy=false;J.ert=true;A.p=1;A.Nc=0;vege();ker()},
    keszul:async()=>{await kodra();await lapra()},
    halad(g){if(g!==A.g){A.g=g;ker()}},
    eger(x,y){A.x=x;A.y=y;A.ec=1;ker()},
    elment(){A.ec=0;ker()},
    tema(s){A.T=s?1:0;if(lat){cancelAnimationFrame(fut);kep(performance.now())}},
    allj(b){all=b;utolso=0;if(b){cancelAnimationFrame(fut);fut=0}else ker()},
    ujramer(){hely();ker()},
    A,J
  };
}
