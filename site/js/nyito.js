/* A nyitó, egyetlen lámpával. Sötétben végigmegy a krómból való néven, és a név ott marad.
   Minden további a görgetéshez van kötve: a név felmegy a fejlécbe, a helyén megjelenik a mondat, aztán a mondat végi pont
   üvegcseppé nő, és rajta keresztül megnyílik a kód. Az oldal végén ugyanez visszafelé: a kód visszazárul egy mondat pontjába (zar).
   Egyetlen négyszög, egyetlen árnyaló; csak akkor rajzol, amikor látszik. */
import{domborzat}from'./domborzat.js';
const VS=`#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0,1);}`;
const FS=`#version 300 es
precision highp float;out vec4 ki;
uniform sampler2D t,tB,tK;
uniform vec2 m,uR,uC,uS;uniform vec3 uL;uniform float T,uA,uD,uP;         // rács, vászon, a név közepe és mérete, lámpa, téma, végső fény, a lámpa hatósugara, képpontarány
uniform float uN,uF,uG;                                                   // a név jelenléte, mennyire simult ki a króm, a falon ülő fény
uniform vec3 uO;uniform vec4 uK;uniform float uE,uH,uZ;                   // az üvegcsepp közepe és sugara; a kódfotó helye és mérete; a perem szélessége, mennyire pont még, meddig nyílt ki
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
  vec2 s=(p-uC)/uS+.5;if(any(lessThan(s,vec2(-.06)))||any(greaterThan(s,vec2(1.06))))return k;
  vec3 l=vec3(uL.xy-p,uL.z);float d=length(l.xy);l=normalize(l);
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
// a kód: ugyanaz a fotó sötétben és világosban, ott a negatívja
vec3 kod(vec2 p){
  vec3 c=texture(tK,clamp((p-uK.xy)/uK.zw,.001,.999)).rgb;float m=max(c.r,max(c.g,c.b))+min(c.r,min(c.g,c.b));
  vec3 vi=(1.-m+c)*VI;vi=mix(vi,vi*vi*vi,.35);return mix(vi,SO+c*1.08,T);
}
/* a mondat pontjából növő üvegcsepp: kicsin gömb, nagyban sík lencse, aminek csak a pereme tör */
vec3 csepp(vec3 k,vec2 p){
  vec2 q=p-uO.xy;float l=length(q),b=uO.z-l,al=smoothstep(-.8,.8,b);if(al<=0.)return k;
  float t=clamp(1.-b/uE,0.,.995),nz=sqrt(1.-t*t),r=1.-nz;vec2 n=q/max(l,1e-3)*t;vec3 c;
  if(r<.004)c=kod(p);
  else{
    vec2 o=-n*(.10+1.5*r)*min(uE,uP*120.);vec3 w=vec3(0);c=vec3(0);
    for(int i=0;i<6;i++){float x=float(i)/5.;vec3 a=vec3(max(0.,1.-x*2.2),max(0.,1.-abs(x-.5)*2.4),max(0.,x*2.2-1.2));c+=a*kod(p+o*(1.+(x-.5)*.62*(.25+r)));w+=a;}
    c/=w;
    vec3 R=vec3(2.*nz*n,2.*nz*nz-1.);vec2 e=(uL.xy-uO.xy)/uR.y;
    float s1=smoothstep(.80,.985,dot(R,normalize(vec3(-.55+e.x*.9,-.75+e.y*.6,.62)))),s2=smoothstep(.86,.99,dot(R,normalize(vec3(.8+e.x*.3,.55+e.y*.3,.25))));
    float f=.03+.97*pow(r,2.6),eg=.5-.5*R.y,per=smoothstep(uP*5.,0.,b);
    vec3 so=c*(1.-.45*f)+vec3(.93,.96,1.)*(s1*.34+s2*.16+f*(.05+.22*eg)+per*(.10+.32*eg));
    vec3 vi=c*(1.-.42*f-.10*per)+vec3(1.)*(s1*.75+s2*.35)*(.35+.65*f);vi=mix(vi,vi*vec3(.93,.95,.98),.6*r);
    c=mix(vi,so,T);
  }
  c=mix(c,mix(vec3(.047,.047,.055),vec3(.961,.961,.969),T),uH);           // az első pillanatban még a mondat pontja
  return mix(k,c,al);
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y);float d=length(p-uL.xy),fe=exp(-d*d/(uD*uD));
  vec3 fal=mix(VI,SO,T),k=mix(VI+vec3(.043,.043,.051)*fe*min(uG*14.,1.)-.03*(1.-fe)*min(uG*14.,1.),SO+vec3(.93,.96,1.)*fe*uG,T);
  if(uN>0.)k=nev(k,p);
  if(uO.z>0.){k=csepp(k,p);k=mix(k,fal,.86*uZ*(1.-smoothstep(.22,1.,p.y/clamp(uR.y*.17,uP*110.,uP*170.))));}     // a fejléc alatt visszafogjuk a kódot
  ki=vec4(k+(zaj(p)-.5)/255.,1);
}`;
const sima=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)},lep=t=>{t=Math.min(1,Math.max(0,t));return t*t*t*(t*(6*t-15)+10)};
const koz=(p,a,b)=>Math.min(1,Math.max(0,(p-a)/(b-a)));
const KEP=new URL('../img/',import.meta.url).href;                           // az angol oldalról is ugyanott vannak
const UT=2300,NYUGI=5000;                                                 // a fény útja; ennyi mozdulatlanság után még egyszer végigfut (ms)
const FEL=[0,.30],NYIT=[.42,.90];                                         // görgetésre: a név felmegy; a pontból megnyílik a kód

export function nyito(v,{sotet=true,mozog=true,lagy=0,cim,tm,logo,szoveg,kiirva,logoban}={}){
  const gl=v.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)return null;
  const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));gl.attachShader(p,x)}
  gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const U={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;U[a]=gl.getUniformLocation(p,a)}
  ['t','tB','tK'].forEach((n,i)=>{gl.uniform1i(U[n],i);gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());if(i)gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,1,1,0,gl.RED,gl.UNSIGNED_BYTE,new Uint8Array([0]));
    for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b)});
  const kepre=(i,k,szurke)=>{gl.activeTexture(gl.TEXTURE0+i);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texImage2D(gl.TEXTURE_2D,0,szurke?gl.R8:gl.RGB8,szurke?gl.RED:gl.RGB,gl.UNSIGNED_BYTE,k);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);k.close()};
  const tolt=url=>fetch(url).then(r=>{if(!r.ok)throw Error(url);return r.blob()}).then(b=>createImageBitmap(b,{colorSpaceConversion:'none'})).catch(async()=>{const k=new Image();k.src=url;await k.decode();return createImageBitmap(k)});
  const tukor=async()=>{const k=await tolt(KEP+'billentyuk-0.webp');kepre(1,k,true);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.MIRRORED_REPEAT);ker()};

  let W=0,H=0,P=1,d=null,lat=true,fut=0,utolso=0,all=false,elt=0,kodja=null;
  const A={x:null,y:null,e:0,ec:0,fel:0,T:sotet?1:0,l:null,c:0,g:0,p:0,N:0,k:0};  // c: ahol a görgetés tart, g: ahol a kép (érintésen egy leheletnyit simítva); p: a fény útja; N: a név, k: a kód jelenléte
  const J={megy:false,t0:0,kesz:!mozog,nyug:0,ujra:0};                     // a nyitójelenet órája; mióta nem nyúltak hozzá, és mikor indult újra a fény
  // ha a gép nem bírja, kevesebb képponttal rajzolunk; ha ez nem segít (pl. 30 képes takarékos mód), visszaállunk
  const fok={q:1,n:0,o:0,elozo:0,kesz:false};
  const merj=ms=>{
    if(fok.kesz||ms>200)return;fok.o+=ms;if(++fok.n<50)return;const a=fok.o/fok.n;fok.n=fok.o=0;
    if(fok.elozo&&a>fok.elozo*.92){fok.q=Math.min(1,fok.q/.74);fok.kesz=true;hely()}
    else if(a>22&&fok.q>.55){fok.elozo=a;fok.q*=.74;hely()}
    else if(fok.elozo)fok.kesz=true;
  };
  const sor=cim.parentElement;let n0=null,n1=null,M=null;                                               // a név a képen és a fejlécben, a mondat és a pontja

  function hely(){
    W=v.clientWidth;H=v.clientHeight;if(!W)return;P=Math.min(devicePixelRatio||1,2);if(W*H*P*P>4.6e6)P=Math.sqrt(4.6e6/(W*H));P*=fok.q;
    v.width=Math.round(W*P);v.height=Math.round(H*P);gl.viewport(0,0,v.width,v.height);
    if(d){                                                                  // a felirat a rács 68 %-a magas, körben 16 % üres sávval
      const q=.16*Math.min(d.S,d.M),iw=d.S-2*q,ih=d.M-2*q,c=celoz.c||=document.createElement('canvas').getContext('2d');c.font='560 100px Unique';
      const tw=.44*(.06+c.measureText('™').width/100),k=Math.min(W*.9/(iw+ih*tw),H*.66/ih);                                                 // a név és a ™ együtt áll középen
      n0={x:(W-ih*tw*k)/2,y:H*.5,w:d.S*k,h:d.M*k,iw:iw*k,ih:ih*k};celoz();
    }
    mondat();
  }
  /* hová repül a név: a fejléc logójának betűire, képpontra */
  function celoz(){
    const fej=logo.parentElement,lent=fej.classList.contains('lent');if(lent){fej.classList.add('mer');fej.classList.remove('lent')}       // a sáv nélküli helyét mérjük
    const s=logo.querySelector('span'),i=logo.querySelector('i'),r=s.getBoundingClientRect(),fs=parseFloat(getComputedStyle(s).fontSize);
    const pr=document.createElement('span');pr.style.cssText='display:inline-block;width:0;height:0';s.prepend(pr);const al=pr.getBoundingClientRect().bottom;pr.remove();
    const c=celoz.c||=document.createElement('canvas').getContext('2d');c.font=`700 ${fs}px Unique`;const o=c.measureText('kettostudio');
    const bal=r.left-o.actualBoundingBoxLeft,jobb=r.left+o.actualBoundingBoxRight-.06*fs,f=al-o.actualBoundingBoxAscent,a=al+o.actualBoundingBoxDescent,kx=n0.w/n0.iw,ky=n0.h/n0.ih;
    n1={x:(bal+jobb)/2,y:(f+a)/2,w:(jobb-bal)*kx,h:(a-f)*ky};
    const A=o.fontBoundingBoxAscent/fs,D=o.fontBoundingBoxDescent/fs,m=n0.ih*.44;
    n0.tm=[.06,-.08,m];n1.tm=[(i.getBoundingClientRect().left-jobb)/fs,(al-(.5*(1-A-D)+A)*fs-f)/fs,fs];if(lent){fej.classList.add('lent');fej.offsetWidth;fej.classList.remove('mer')}           // a ™ a név jobb felső sarkához képest, a saját méretében mérve
  }
  /* a mondat helye és a végén a pont, bármelyik betűvel */
  function mondat(){
    const o=cim.style.cssText,ot=sor.style.transform;cim.style.cssText='';sor.style.transform='none';
    const n=cim.lastChild,g=document.createRange();g.setStart(n,n.length-1);g.setEnd(n,n.length);
    const r=g.getBoundingClientRect(),b=cim.getBoundingClientRect(),vr=v.getBoundingClientRect(),st=getComputedStyle(cim),c=celoz.c||=document.createElement('canvas').getContext('2d');
    c.font=`${st.fontWeight} ${st.fontSize} ${st.fontFamily}`;const m=c.measureText('.'),f=r.top+(r.height-m.fontBoundingBoxAscent-m.fontBoundingBoxDescent)/2+m.fontBoundingBoxAscent;
    cim.style.cssText=o;sor.style.transform=ot;A.jel=null;
    const px=r.left+(m.actualBoundingBoxRight-m.actualBoundingBoxLeft)/2-vr.left,py=f-m.actualBoundingBoxAscent/2-vr.top,pr=Math.max(m.actualBoundingBoxAscent,m.actualBoundingBoxRight+m.actualBoundingBoxLeft)/2;
    const cx=px+vr.left-b.left,cy=py+vr.top-b.top,l=pr*1.42;
    M={y:b.top+b.height/2-vr.top,px,py,pr,lyuk:`path(evenodd,"M-60 -60H${b.width+60}V${b.height+60}H-60ZM${cx-l} ${cy}a${l} ${l} 0 1 0 ${2*l} 0a${l} ${l} 0 1 0 ${-2*l} 0Z")`};
    sor.style.transformOrigin=`${px}px ${py}px`;
  }
  function kep(most){
    fut=0;if(!W||!M)return;
    if(utolso)merj(most-utolso);const dt=Math.min(50,most-(utolso||most-16));utolso=most;elt+=dt;const s=t=>1-Math.exp(-dt/t);
    const Q=A.kezi;if(Q){A.N=1;A.p=Q.p;A.T=Q.T}                                             // kívülről állítva: a felépülés minden képe egy adott pillanat
    A.g+=lagy?(A.c-A.g)*s(lagy):A.c-A.g;if(Math.abs(A.c-A.g)<4e-5)A.g=A.c;
    // a nyitójelenet: a fény végigmegy a néven; aki közben görget, annak gyorsan a végére ér
    if(J.megy){
      const t=most-(J.t0||=most);A.N=Math.min(1,A.N+dt/500);
      if(A.g>0||J.siet)A.p+=(1.001-A.p)*s(170);else A.p=Math.max(A.p,t<UT?lep(t/UT)*.35+sima(t/UT)*.65:1);
      if(A.p>.9&&!A.g)tm?.classList.add('be');
      if(A.p>=1){A.p=1;J.megy=false;J.kesz=true;kiirva?.()}
    }else if(d)A.N=Math.min(1,A.N+dt/500);
    // görgetés: a név útja, a mondat jelenléte, a pont nyílása
    const ut=mozog?koz(A.g,...FEL):1,f=.3*ut+.7*sima(ut),z=mozog&&A.k?koz(A.g,...NYIT):0,zz=sima(z),G=sima(koz(f,.35,1)),nevben=!!d&&f<1;
    const lb=!nevben&&(J.kesz||A.g>0);if(A.lb!==lb){A.lb=lb;logoban?.(lb)}
    // aki a névnél marad és nem nyúl semmihez, annak a fény egyszer még végigfut rajta: előbb kicsit elhalványul, aztán jön
    if(d&&J.kesz&&A.g===0&&J.ujra>=0){J.nyug||=most;if(!J.ujra&&most-J.nyug>NYUGI)J.ujra=most}
    const uj=J.ujra>0?(most-J.ujra-550)/UT:-1;if(J.ujra>0&&(uj>1||A.g>0))J.ujra=-1;
    A.fel+=((J.ujra>0?1:0)-A.fel)*s(J.ujra>0?190:420);
    // a lámpa: a néven végigmegy, aztán fölötte lebeg, görgetésre a mondat mögé ül; az egeret követi
    A.e+=(A.ec-A.e)*s(260);let c;
    if(J.megy||J.ujra>0){const q=J.megy?A.p:uj<=0?0:lep(uj)*.35+sima(uj)*.65;c=[W*(q*1.12-.06),n0.y+H*(.16*q-.24)]}
    else{const x=W*(.5+.15*Math.sin(elt/4100)),y=(n0?.y??H/2)-H*.10*(1-G)+(M.y-(n0?.y??H/2))*G+H*(.03+.06*G)*Math.cos(elt/5300);c=[x+((A.x??x)-x)*A.e,y+((A.y??y)-y)*A.e]}
    if(Q)A.l=[W*(Q.p*1.12-.06),n0?.y+H*(.16*Q.p-.24)];
    if(!A.l||!mozog)A.l=[...c];const ta=J.megy||J.ujra>0?90:A.e>.5?110:950;if(!Q)for(const i of[0,1])A.l[i]+=(c[i]-A.l[i])*s(ta);
    // a név
    const nagy=Math.max(W,H)*.40;
    if(nevben&&A.N>0){
      const lg=(a,b)=>(a**.4*(1-f)+b**.4*f)**2.5,w=lg(n0.w,n1.w),h=lg(n0.h,n1.h),u=(w-n1.w)/(n0.w-n1.w),x=n1.x+(n0.x-n1.x)*u,y=n1.y+(n0.y-n1.y)*u,o=Math.min(n0.w,n0.h),vg=koz(A.p,.62,.92);
      gl.uniform2f(U.uC,x*P,y*P);gl.uniform2f(U.uS,w*P,h*P);gl.uniform1f(U.uF,Q?Q.F:sima(koz(f,.30,.90)));
      gl.uniform1f(U.uA,.12+(A.T>.5?.88:.62)*sima(vg)*(1-.80*A.fel));gl.uniform3f(U.uL,A.l[0]*P,A.l[1]*P,o*.52*P);gl.uniform1f(U.uD,(o*(.95+.5*vg)*(1-G)+nagy*G)*P);
      const a=n0.tm,b=n1.tm,mm=lg(a[2],b[2]),e=i=>(a[i]+(b[i]-a[i])*f)*mm;if(tm)tm.style.transform=`translate(${x+w*n0.iw/n0.w/2+e(0)}px,${y-h*n0.ih/n0.h/2+e(1)}px) scale(${mm/100})`;
    }else{gl.uniform3f(U.uL,A.l[0]*P,A.l[1]*P,1);gl.uniform1f(U.uD,nagy*P)}
    gl.uniform1f(U.uN,nevben?A.N:0);gl.uniform1f(U.uG,Q?Q.G:.036+.054*G);gl.uniform1f(U.uP,P);
    gl.uniform2f(U.uR,v.width,v.height);gl.uniform1f(U.T,A.T);
    // az üvegcsepp: a pont méretéből arányosan nő, a végén a pereme is kívül van a képen
    const perem=Math.min(150,Math.max(W,H)*.12),R=z>0?M.pr*Math.exp(zz*Math.log((Math.hypot(W,H)/2+perem+8)/M.pr)):0,k=sima(koz(zz,0,.5)),ox=M.px+(W/2-M.px)*k,oy=M.py+(H/2-M.py)*k,na=R?R/M.pr:1;
    gl.uniform3f(U.uO,ox*P,oy*P,R*P);
    if(z>0){
      const allo=W/H<.95,ks=Math.max(W*1.12,H*1.6*(allo?1.05:1.12)),q=.58*z,n=1+.14*(1-zz),kx=W*(allo?.06:.30)-ks*(allo?.13:.16)-q*W*.05,ky=H*.5-ks/3.2-q*H*.06;
      gl.uniform4f(U.uK,(W/2+(kx-W/2)*n)*P,(H/2+(ky-H/2)*n)*P,ks*n*P,ks/1.6*n*P);
      gl.uniform1f(U.uE,Math.min(R*.46,perem)*P);gl.uniform1f(U.uH,1-sima(koz(na,1.5,4.2)));gl.uniform1f(U.uZ,sima(koz(zz,.7,1)));
    }
    // a mondat a név helyére jön; a gomb és a kis szöveg az első közelítésre elhalványul
    if(mozog&&A.jel!==A.g){A.jel=A.g;if(tm){tm.style.transition=A.g>0?'none':'';tm.classList.toggle('be',nevben&&A.p>.9)}
      [cim,...szoveg].forEach((e,i)=>{const o=sima(koz(f,.50+.09*i,.84+.08*i)),b=i?o*(1-koz(zz,0,.14)):o*(1-sima(koz(na,2.2,9)));
        e.style.opacity=b;e.style.visibility=b>0?'visible':'hidden';e.style.translate=o<1?`0 ${(1-o)*28}px`:'none'});
      // a kamera a mondat pontjába közelít: a mondat vele nő és kiúszik a képből; a pont helyén a csepp látszik
      sor.style.transform=z>0&&na<9?`translate(${ox-M.px}px,${oy-M.py}px) scale(${na})`:'';
      cim.style.clipPath=z>0?M.lyuk:'';
    }
    gl.drawArrays(gl.TRIANGLES,0,3);v.classList.add('kesz');
    if(lat&&!all&&!Q&&(J.megy||A.g!==A.c||mozog&&z<1||d&&A.N<1))ker();else utolso=0;                                             // a kódban már minden áll, ott nem rajzolunk fölöslegesen
  }
  const ker=()=>{if(!fut&&lat&&!all)fut=requestAnimationFrame(kep)};
  new ResizeObserver(()=>{hely();ker()}).observe(v);
  // aki a fény közben egy lendülettel továbbment, annak a jelenet lezárul, hogy a fejléc biztosan megjöjjön
  const vegez=()=>{J.megy=false;J.kesz=true;A.p=1;kiirva?.();A.lb=true;logoban?.(true)};
  new IntersectionObserver(e=>{lat=e[0].isIntersecting;utolso=0;if(!lat&&!J.kesz)vegez();ker()}).observe(v);
  v.addEventListener('webglcontextlost',e=>{e.preventDefault();d=null;A.k=0;v.classList.remove('kesz');logoban?.(true)});
  hely();
  return{
    /* a krómból való név; jelenettel: a fény végigmegy rajta, anélkül egyszerűen ott van */
    async indit(jelenet=true){
      await document.fonts.load('700 100px Unique','kettostudio');
      const uj=await domborzat('kettostudio','Unique',660,620,{koz:.016});
      await Promise.race([tukor(),new Promise(r=>setTimeout(r,900))]).catch(()=>{});
      d=uj;gl.activeTexture(gl.TEXTURE0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,d.S,d.M,0,gl.RGBA,gl.FLOAT,d.T);gl.uniform2f(U.m,d.S,d.M);hely();
      if(jelenet&&A.c<=0){J.t0=0;J.megy=true}else if(!lat)vegez();else{A.p=1;J.kesz=true;kiirva?.()}
      A.jel=null;ker();
    },
    siess(){J.siet=true},                                                  // aki kattint vagy billentyűt nyom, annak a jelenet gyorsan a végére ér
    async keszul(){kodja??=tolt(`${KEP}kod-${innerWidth<900?0:1}.webp`).then(k=>{kepre(2,k);A.k=1;A.jel=null;ker()}).catch(e=>{kodja=null;throw e});return kodja},
    halad(g){if(g!==A.c){A.c=g;ker()}},
    zar(q){this.halad(NYIT[1]-(NYIT[1]-NYIT[0])*q)},                       // 0: nyitva, a kód betölti a képet; 1: visszazárult a pontba
    eger(x,y){A.x=x;A.y=y;A.ec=1;if(!J.ujra)J.nyug=0;ker()},
    elment(){A.ec=0;ker()},
    tema(s){A.T=s?1:0;if(lat){cancelAnimationFrame(fut);kep(performance.now())}},
    allit(q){A.kezi=q;if(!q)A.T=1;ker()},
    /* a név helye és a betűinek jobb széle, a vászon képpontjaiban */
    nev(){if(!n0)return null;const c=celoz.c;c.font='660 100px Unique';const m=c.measureText('kettostudio'),o=m.actualBoundingBoxLeft+m.actualBoundingBoxRight+16,b=n0.x-n0.iw/2;
      return{x:n0.x,y:n0.y,w:n0.iw,h:n0.ih,betuk:[...'kettostudio'].map((_,i)=>b+n0.iw*(m.actualBoundingBoxLeft+c.measureText('kettostudio'.slice(0,i+1)).width+i*1.6+.8)/o)}},
    allj(b){all=b;utolso=0;if(b){cancelAnimationFrame(fut);fut=0}else ker()},
    ujramer(){hely();ker()},
    A,J
  };
}
