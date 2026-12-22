import{domborzat}from'./domborzat.js';

/* A nyitó: sötétben fekvő billentyűzet, fölötte egy üveg 2-es, amin át a kód látszik.
   Egyetlen négyszög, egyetlen árnyaló. Csak akkor rajzol, amikor a képernyőn van. */

// a kép billentyűi a kép szélességének és magasságának arányában (938 x 487 egységen mérve)
const M=(x0,x1,y0,y1)=>[x0/938,y0/487,x1/938,y1/487];
const sor=(b,y0,y1,x,l=84.4,w=72.5)=>b.map((k,i)=>[k,M(x+i*l,x+i*l+w,y0,y1)]);
const BILL=new Map([
  ...sor([...'1234567890'],65,133.5,66),
  ...sor([...'QWERTZUIOP'],146,215,107),
  ...sor([...'ASDFGHJKLÖ'],227,296.5,127.6),
  ...sor(['<',...'YXCVBNM',',','.'],308,377.5,85.6),
  [' ',M(338,752,389.5,470.5)],
]);

const VS=`#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0,1);}`;
const FS=`#version 300 es
precision highp float;
uniform vec2 uR,uC,uS,uE,uK;            // vászon, a 2-es közepe és mérete, a fény helye, a kód eltolása
uniform vec4 uB,uG[12];uniform vec2 uF[12];uniform int uN; // billentyűzet helye; élő gombok: hely, fény és lenyomás
uniform float uT,uZ,uV,uH,uKs,uP;       // téma, nagyítás, a 2-es jelenléte, a kód halványítása, kód mérete, képpontarány
uniform float uL;                       // a billentyűzet alapfénye: nyitáskor nulla, csak a lenyomott gomb látszik
uniform sampler2D tB,tK,tF;
out vec4 ki;
const vec3 SO=vec3(.035,.035,.039),VI=vec3(.957,.957,.949);
float kerek(vec2 p,vec4 g,float r){vec2 c=(g.xy+g.zw)*.5,h=(g.zw-g.xy)*.5-r;vec2 q=abs(p-c)-h;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
vec3 bill(vec2 p){
  // a lenyomott gomb lesüllyed: a lapja kisebb lesz, a rése kinyílik, és onnan feljön a fény
  float res=uB.z*.0064,g=0.,b=0.,le=0.,sz=0.;vec2 el=vec2(0);
  for(int i=0;i<uN;i++){
    vec4 G=uG[i];vec2 F=uF[i],c=(G.xy+G.zw)*.5;float s=kerek(p,G,uB.z*.0088);
    if(s>uB.z*.13)continue;
    sz+=F.x*exp(-max(s,0.)/(uB.z*.026));                         // egy leheletnyi fény a szomszéd gombokon
    float be=smoothstep(uB.z*.006,-uB.z*.002,s),k=smoothstep(res*1.7,-res*.4,s);
    vec2 h=(G.zw-G.xy)*.5;el+=((p-c)/h*min(h.x,h.y)*.085-vec2(0,h.y*.05))*F.y*k;
    g=max(g,F.x*be);
    b+=F.x*exp(-max(s,0.)/(uB.z*.013))*.62;
    float t=s+F.y*uB.z*.0036;                                   // a süllyedt lap pereme
    le=max(le,F.y*be);
    b+=F.y*(exp(-t*t/(res*res*.30))*2.1)*(.55+.45*smoothstep(G.y,G.w,p.y));
  }
  vec2 u=(p+el-uB.xy)/uB.zw;
  float a=0.;
  if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.)a=texture(tB,u).r*smoothstep(.0,.16,u.y);
  float d=length(p-uE)/(uP*340.);
  float f=exp(-d*d*1.5);
  float e=(a*(.27+.95*f)+f*.015)*uL*(1.-.10*le)+a*1.35*g+(b*.058+g*.055*(1.-.5*le))*mix(.55,1.,uL)+a*sz*.13*(1.-uL);
  vec3 so=SO+e*vec3(.93,.965,1.);
  vec3 vi=VI-e*vec3(.80,.79,.77);
  return mix(vi,so,uT);
}
vec3 kod(vec2 p){
  vec2 u=(p-uK)/uKs;u.y*=1.6;
  vec3 c=texture(tK,clamp(u,.001,.999)).rgb;
  float m=max(c.r,max(c.g,c.b))+min(c.r,min(c.g,c.b));
  vec3 vi=mix(VI,(1.-m+c)*VI,1.);vi=mix(vi,vi*vi*vi,.35);
  vec3 so=SO+c*1.08;
  // a mondat mögött a kód még jobban visszahúzódik
  vec2 d=(p/uR-.5)/vec2(min(.9,.30*uR.y/uR.x*1.9),.17);float e=dot(d,d),h=uH*(1.-.8*smoothstep(1.,.3,uH)*exp(-e*e*.6));
  return mix(mix(VI,vi,h),mix(SO,so,h),uT);
}
uniform float uM;                       // a domborzat magassága cellában
float tav(vec2 s){return texture(tF,s).b*uS.y/uM;}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y);
  vec2 s=(p-uC)/uS+.5;
  vec3 k=bill(p);
  float b=-1e4;vec4 t=vec4(0);
  bool be=all(greaterThan(s,vec2(0)))&&all(lessThan(s,vec2(1)));
  if(be){t=texture(tF,s);b=t.b*uS.y/uM;}
  // árnyék a billentyűkön
  vec2 a=(p-uC-vec2(uS.y*.018,uS.y*.05))/uS+.5;
  if(all(greaterThan(a,vec2(0)))&&all(lessThan(a,vec2(1)))){float q=tav(a);k=mix(k,k*mix(.80,.35,uT),smoothstep(-.055,.04,q/uS.y)*uV*(1.-uZ));}
  float al=smoothstep(-.8,.8,b)*uV;
  if(al>0.){
    float hh=2.*max(t.a,0.);vec2 n=-t.rg/sqrt(dot(t.rg,t.rg)+hh+1e-4);float n2=min(dot(n,n),.99),nz=sqrt(1.-n2),r=1.-nz;
    float m=uS.y*(.10*(1.-uZ)+.012*uZ);
    vec2 o=-n*(.12+1.7*r)*min(m,uP*120.);
    vec3 c=vec3(0),w=vec3(0);
    for(int i=0;i<6;i++){float x=float(i)/5.;vec3 q=vec3(max(0.,1.-x*2.2),max(0.,1.-abs(x-.5)*2.4),max(0.,x*2.2-1.2));c+=q*kod(p+o*(1.+(x-.5)*.62*(.25+r)));w+=q;}
    c/=w;
    vec3 N=vec3(n,nz),R=vec3(2.*nz*n,2.*nz*nz-1.);
    vec2 e=(uE-uC)/uS.y;
    vec3 L1=normalize(vec3(-.55+e.x*.9,-.75+e.y*.6,.62)),L2=normalize(vec3(.8+e.x*.3,.55+e.y*.3,.25));
    float f=.03+.97*pow(r,2.6);
    float s1=smoothstep(.80,.985,dot(R,L1)),s2=smoothstep(.86,.99,dot(R,L2));
    float eg=.5-.5*R.y;
    float per=smoothstep(uP*5.,0.,b);                        // vékony fényes él a peremen
    // sötétben: fény a peremen; világosban: a perem sötétedik, a csillanás fehér
    vec3 so=c*(1.-.45*f)+vec3(.93,.96,1.)*(s1*.62+s2*.30+f*(.05+.22*eg)+per*(.10+.32*eg));
    vec3 vi=c*(1.-.42*f-.10*per)+vec3(1.)*(s1*.75+s2*.35)*(.35+.65*f);
    vi=mix(vi,vi*vec3(.93,.95,.98),.6*r);
    c=mix(vi,so,uT);
    c=mix(c,kod(p),smoothstep(.55,1.,uZ));
    k=mix(k,c,al);
  }
  ki=vec4(k,1);
}`;

export function nyito(v,{forma='Geist',suly=620,sotet=true,mozog=true,szokoz=null,leut=null}={}){
  const gl=v.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
  if(!gl)return null;
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.bindAttribLocation(pr,0,'a');gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return null;
  gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const U={};for(let i=0,n=gl.getProgramParameter(pr,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(pr,i).name;U[a.replace('[0]','')]=gl.getUniformLocation(pr,a)}
  ['tB','tK','tF'].forEach((n,i)=>gl.uniform1i(U[n],i));
  const kis=innerWidth<900,meret={};
  const tolt=async(i,url,szurke,mip=true)=>{
    const be={premultiplyAlpha:'none',colorSpaceConversion:'none'},k=await fetch(url).then(r=>r.blob()).then(b=>createImageBitmap(b,be)).catch(async()=>{const m=new Image();m.src=url;await m.decode();return createImageBitmap(m,be)});
    const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D,0,szurke?gl.R8:gl.RGBA8,szurke?gl.RED:gl.RGBA,gl.UNSIGNED_BYTE,k);
    if(mip)gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    meret[i]=[k.width,k.height];k.close();
  };
  const formaz=async()=>{
    const d=await domborzat('2',forma,suly);gl.activeTexture(gl.TEXTURE2);if(!formaz.t)formaz.t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,formaz.t);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,d.S,d.M,0,gl.RGBA,gl.FLOAT,d.T);
    for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
    meret[2]=[d.S,d.M];gl.uniform1f(U.uM,d.M);
    // a leghosszabb belső pont a talp fölötti szárban: ide repülünk be
    let l=0;for(let y=d.M*.55|0;y<d.M*.76;y++)for(let x=0;x<d.S*.6;x++){const q=d.T[(y*d.S+x)*4+2];if(q>l){l=q;formaz.q=[x/d.S,y/d.M]}}formaz.l=l/d.M;if(W)hely();
  };
  let W=0,H=0,P=1,B=[0,0,1,1];
  const A={t:sotet?1:0,tc:sotet?1:0,p:0,v:0,vc:0,e:[0,0],ec:null,utolso:0,egerAlatt:null,h:1,hd:0,nagy:1};          // h: hol tart a kivilágosodás, 1 = kész
  const fenyek=[],TOBB=12;                                     // {k,f,c,n,v}: gomb, fény most és cél, lenyomás és sebessége
  // ha a gép nem bírja, kevesebb képponttal rajzolunk; ha ez nem segít (pl. 30 képes takarékos mód), visszaállunk
  const fok={q:1,n:0,o:0,elozo:0,kesz:false};
  const merj=ms=>{
    if(fok.kesz||ms>200)return;
    fok.o+=ms;if(++fok.n<50)return;
    const a=fok.o/fok.n;fok.n=fok.o=0;
    if(fok.elozo&&a>fok.elozo*.92){fok.q=Math.min(1,fok.q/.74);fok.kesz=true;hely()}
    else if(a>21&&fok.q>.45){fok.elozo=a;fok.q*=.74;hely()}
    else if(fok.elozo)fok.kesz=true;
  };
  const hely=()=>{
    const d=v.getBoundingClientRect();W=d.width;H=d.height;P=Math.min(devicePixelRatio||1,2);if(W*H*P*P>5.2e6)P=Math.sqrt(5.2e6/(W*H));P*=fok.q;
    v.width=Math.round(W*P);v.height=Math.round(H*P);gl.viewport(0,0,v.width,v.height);
    const allo=W/H<.95,bw=allo?2.05*W:Math.max(1.195*W,1.925*H),bh=bw*487/938,al=allo?Math.max(.07*H,78):0;
    B=[W/2-.581*bw,H-al-bh,bw,bh];
    if(!A.ec){A.ec=[W*.5,H*(allo?.62:.5)];A.e=[...A.ec]}
  };
  const kozep=k=>{const r=BILL.get(k);return B[0]+(r[0]+r[2])/2*B[2]};
  const gyujt=(k,ero=1,ido=260,nema=false)=>{let f=fenyek.find(x=>x.k===k);if(!f){f={k,f:0,c:0,n:0,v:0};fenyek.unshift(f);if(fenyek.length>TOBB)fenyek.pop()}if(!nema&&(!f.c||ero>f.c+.3))leut?.(k,true,ero,kozep(k));f.nema=nema;f.c=ero;f.ki=performance.now()+ido};
  const alatt=(x,y)=>{const u=(x-B[0])/B[2],w=(y-B[1])/B[3];for(const[k,r]of BILL)if(u>r[0]-.0064&&u<r[2]+.0064&&w>r[1]-.0119&&w<r[3]+.0119)return k;return null};
  let lat=true,fut=0,kesz=false,all=false;const g=new Float32Array(TOBB*4),f=new Float32Array(TOBB*2);
  const kep=most=>{
    fut=0;if(!kesz)return;
    if(A.utolso)merj(most-A.utolso);
    const dt=Math.min(50,most-(A.utolso||most-16));A.utolso=most;const s=t=>1-Math.exp(-dt/t);
    A.t+=(A.tc-A.t)*s(190);if(A.h>=1)A.v+=(A.vc-A.v)*s(420);
    const leng=mozog?[Math.sin(most/2900)*W*.012,Math.cos(most/3700)*H*.014]:[0,0];
    A.e[0]+=(A.ec[0]+leng[0]-A.e[0])*s(95);A.e[1]+=(A.ec[1]+leng[1]-A.e[1])*s(95);
    let el=false;
    for(const f of fenyek){
      if(most>f.ki&&f.c){if(!f.nema)leut?.(f.k,false,f.c,kozep(f.k));f.c=0}
      f.f+=(f.c-f.f)*s(f.c>f.f?A.h<1?80:45:430);
      // lefelé azonnal, fölfelé lágyan, rugó módjára, de lengés nélkül
      const c=f.c?.3+.66*f.c:0,w=c>f.n?.034:.0125;
      for(let i=0,h=dt/4;i<4;i++){f.v+=(w*w*(c-f.n)-2*w*f.v)*h;f.n+=f.v*h}
      if(f.k===' ')el=f.n;
    }
    for(let i=fenyek.length;i--;)if(!fenyek[i].c&&fenyek[i].f<.004&&Math.abs(fenyek[i].n)<.004)fenyek.splice(i,1);
    // kivilágosodás a nyitás végén: előbb a billentyűzet, kicsit később az üveg 2-es
    if(A.hd)A.h=Math.min(1,A.h+dt/A.hd);
    const sima=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)},be=sima(A.h),N=A.nagy+(1-A.nagy)*be;
    if(A.hd)A.v=Math.max(A.v,sima((A.h-.25)/.75));
    const ox=B[0]+.581*B[2],oy=B[1]+430/487*B[3],b=[ox+(B[0]-ox)*N,oy+(B[1]-oy)*N,B[2]*N,B[3]*N],lep=N*(1-.035*(el||0));
    if(szokoz&&A.sz!==lep){A.sz=lep;szokoz(lep)}
    // a 2-es: nyugalomban középen áll, görgetésre a szára közepébe repülünk bele
    const[fw,fh]=meret[2],allo=W/H<.95,p=A.p;
    const z=Math.min(1,p/.58),zz=z*z*(3-2*z),m0=allo?Math.min(H*.66,W*1.18*fh/fw):H*.86,na=Math.exp(zz*Math.log(Math.max(12,Math.hypot(W,H)*.66/(formaz.l*m0))));
    const m=m0*na*(.97+.03*A.v),sz=m*fw/fh;
    const q=formaz.q;
    const kx=W/2+(allo?0:0),ky=allo?H*.375:H*.435;
    const x0=kx+(q[0]-.5)*m0*fw/fh,y0=ky+(q[1]-.5)*m0,c=Math.min(1,zz*1.6);
    const qx=x0+(W/2-x0)*c,qy=y0+(H/2-y0)*c;
    const dx=mozog?(A.e[0]-W/2)*-.012*(1-z):0,dy=mozog?(A.e[1]-H/2)*-.012*(1-z):0;
    const X=qx-(q[0]-.5)*sz+dx,Y=qy-(q[1]-.5)*m+dy;
    const ks=Math.max(W*1.12,H*1.6*(allo?1.05:1.12));
    gl.uniform2f(U.uR,v.width,v.height);gl.uniform2f(U.uC,X*P,Y*P);gl.uniform2f(U.uS,sz*P,m*P);
    gl.uniform2f(U.uE,A.e[0]*P,A.e[1]*P);gl.uniform4f(U.uB,b[0]*P,b[1]*P,b[2]*P,b[3]*P);gl.uniform1f(U.uL,be);
    fenyek.forEach((x,i)=>{const r=BILL.get(x.k);g.set([(b[0]+r[0]*b[2])*P,(b[1]+r[1]*b[3])*P,(b[0]+r[2]*b[2])*P,(b[1]+r[3]*b[3])*P],i*4);f[i*2]=x.f;f[i*2+1]=x.n});
    gl.uniform4fv(U.uG,g);gl.uniform2fv(U.uF,f);gl.uniform1i(U.uN,fenyek.length);
    gl.uniform1f(U.uT,A.t);gl.uniform1f(U.uZ,z);gl.uniform1f(U.uV,A.v);gl.uniform1f(U.uP,P);
    const h=Math.min(1,Math.max(0,(p-.35)/.13));gl.uniform1f(U.uH,1-.74*h);
    gl.uniform1f(U.uKs,ks*P);gl.uniform2f(U.uK,(W*(allo?.06:.30)-ks*(allo?.13:.16)-p*W*.05)*P,(H*.5-ks/1.6*.5-p*H*.06)*P);
    gl.drawArrays(gl.TRIANGLES,0,3);
    if(lat&&((mozog&&p<.63)||Math.abs(A.tc-A.t)>.002||Math.abs(A.vc-A.v)>.002))ker();else A.utolso=0;   // a kódban már minden áll, ott nem rajzolunk fölöslegesen
  };
  const ker=()=>{if(!fut&&lat&&!all)fut=requestAnimationFrame(kep)};                    // utolso=0: újraindulás után nem mérünk
  const sajat={
    kesz:Promise.all([tolt(0,`img/billentyuk-${kis?0:1}.webp`,true),tolt(1,`img/kod-${kis?0:1}.webp`,false),formaz()]).then(()=>{hely();kesz=true;ker()}),
    tema(s,most){A.tc=s?1:0;if(!mozog||most){A.t=A.tc;if(kesz){cancelAnimationFrame(fut);kep(performance.now())}}else ker()},
    async forma(f,s){if(f===forma&&s===suly)return;forma=f;suly=s;await formaz();ker()},
    halad(p){if(p!==A.p){A.p=p;if(p>.15&&kesz)A.v=1;ker()}},
    gomb(k,ero=1.1,ido=170){k=k===' '?k:k.toUpperCase();if(k==='Ő')k='Ö';if(BILL.has(k)){gyujt(k,ero,ido);ker();return true}},
    fel(k){k=k===' '?k:k.toUpperCase();const f=fenyek.find(x=>x.k===k);if(f)f.ki=0},
    // az egér alatt lévő gomb lent marad, amíg rajta áll; gyors mozdulatnál minden gomb lemegy, amin átsuhant
    eger(x,y,egerrel=true){
      const e=A.ec;A.ec=[x,y];if(A.p>=.12)return null;
      const k=alatt(x,y),u=A.egerAlatt;
      if(egerrel&&A.volt){const d=Math.hypot(x-e[0],y-e[1]),n=Math.min(40,Math.ceil(d/(B[2]*.03)));for(let i=1;i<n;i++){const q=alatt(e[0]+(x-e[0])*i/n,e[1]+(y-e[1])*i/n);if(q&&q!==k)gyujt(q,.7,70)}}
      if(u&&u!==k){const r=fenyek.find(q=>q.k===u);if(r&&r.ki>1e12)r.ki=0}
      if(k)gyujt(k,.72,egerrel?1e13:420,!egerrel);
      A.volt=egerrel;A.egerAlatt=egerrel?k:null;ker();return k},
    elment(){const r=fenyek.find(q=>q.k===A.egerAlatt);if(r)r.ki=0;A.egerAlatt=null;A.volt=false;ker()},
    itt:(x,y)=>alatt(x,y),
    kattan(x,y){const k=alatt(x,y);if(k){gyujt(k,1.3,190);const r=A.egerAlatt===k;setTimeout(()=>{if(r&&A.egerAlatt===k){gyujt(k,.72,1e13);ker()}},190)}ker();return k},
    allj(b){all=b;A.utolso=0;if(b){cancelAnimationFrame(fut);fut=0}else ker()},   // nyitott panel alatt a kép áll, így az üveg könnyű
    // telefonon kicsit távolabbról indul, hogy minden gépelt gomb a képen legyen
    sotetbol(){A.h=0;A.hd=0;A.v=A.vc=0;A.nagy=W/H<.95?Math.min(1,1.36*W/B[2]):1;ker()},
    kivilagosodik(ms){if(A.h<1)A.hd=A.hd?Math.min(A.hd,ms):ms;else A.v=1;A.vc=1;ker()},
    A
  };
  new ResizeObserver(()=>{hely();ker()}).observe(v);
  new IntersectionObserver(e=>{lat=e[0].isIntersecting;A.utolso=0;ker()}).observe(v);
  v.addEventListener('webglcontextlost',e=>{e.preventDefault();kesz=false;v.style.opacity=0});
  return sajat;
}
