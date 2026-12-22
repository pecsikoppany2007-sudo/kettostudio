/* A névfal: a „kettostudio” dombornyomva a falból, feketén feketében (világosban fehéren fehérben).
   Egyetlen lámpa világítja: görgetésre végigmegy a néven, az egeret követi. Csak akkor rajzol, ha a fény mozdul. */
import{domborzat}from'./domborzat.js';
const VS=`#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0,1);}`;
const FS=`#version 300 es
precision highp float;out vec4 ki;
uniform sampler2D t;uniform vec2 m,uR,uC,uS;uniform vec3 uL;uniform float T,uA,uD;   // rács, vászon, a felirat közepe és mérete, lámpa, téma, végső fény, a lámpa hatósugara
vec4 lagy(vec2 u){
  vec2 p=u*m-.5,i=floor(p),f=p-i,g=f*f,c=g*f;
  vec2 w0=(1.-3.*f+3.*g-c)/6.,w1=(4.-6.*g+3.*c)/6.,w3=c/6.,w2=1.-w0-w1-w3,a=w0+w1,b=w2+w3;
  vec2 x=(i-.5+w1/a)/m,y=(i+1.5+w3/b)/m;
  return mix(mix(texture(t,vec2(y.x,y.y)),texture(t,vec2(x.x,y.y)),a.x),mix(texture(t,vec2(y.x,x.y)),texture(t,vec2(x.x,x.y)),a.x),a.y);}
float zaj(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y),s=(p-uC)/uS+.5;
  vec3 l=vec3(uL.xy-p,uL.z);float d=length(l.xy);l=normalize(l);
  float at=exp(-d*d/(uD*uD)),be=max(at,uA);
  vec4 q=vec4(0,0,-1e3,0);float ar=0.;
  if(all(greaterThan(s,vec2(0)))&&all(lessThan(s,vec2(1))))q=lagy(s);
  vec2 e=s-normalize(l.xy+1e-3)*min(d/uD,1.)*-.0-l.xy*.05*min(uS.x,uS.y)/uS;           // vetett árnyék a lámpával ellentétes oldalon
  if(all(greaterThan(e,vec2(0)))&&all(lessThan(e,vec2(1))))ar=smoothstep(-.05,.035,texture(t,e).b/min(m.x,m.y));
  float al=smoothstep(-.75,.75,q.b*uS.y/m.y);
  vec2 n=-q.rg/sqrt(dot(q.rg,q.rg)+2.*max(q.a,0.)+1e-4);n*=.985;float nz=sqrt(max(1.-dot(n,n),.02)),r=1.-nz;
  vec3 N=vec3(n,nz),R=vec3(2.*nz*n,2.*nz*nz-1.);
  float df=max(dot(N,l),0.),sp=max(dot(R,l),0.),fo=pow(r,3.);
  // a fal
  vec3 fs=vec3(.0353,.0353,.0392),fv=vec3(.957,.957,.949);
  vec3 ws=fs+vec3(.93,.96,1.)*at*.040*(1.-.9*ar*(1.-al));
  vec3 wv=fv*(1.-(.13*ar)*(.35+.65*be)*(1.-al));
  // a betűk
  vec3 so=fs*.92+vec3(.93,.96,1.)*(be*(df*df*.16+pow(sp,3.)*.22+pow(sp,14.)*.40+pow(sp,90.)*.60)+fo*(.045+.12*be*smoothstep(-.2,1.,dot(n,l.xy))));
  float ol=dot(N,normalize(vec3(l.xy*1.25,l.z*.9+.1)));
  vec3 vi=fv*mix(.93,.795+.235*smoothstep(-.25,.95,ol),.35+.65*be)+vec3(1)*pow(sp,60.)*.10*be;vi=min(vi-fo*.05,1.);
  vec3 k=mix(mix(wv,vi,al),mix(ws,so,al),T);
  ki=vec4(k+(zaj(p)-.5)/255.,1);
}`;
export function nevfal(v,{szo='kettostudio',sotet=true,mozog=true,jel=null}={}){
  const gl=v.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)return null;
  const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));gl.attachShader(p,x)}
  gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const U={};for(const n of['m','uR','uC','uS','uL','T','uA','uD'])U[n]=gl.getUniformLocation(p,n);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
  let W=0,H=0,P=1,d=null,all=null,lat=false,fut=0,utolso=0,ker=false;
  const A={p:0,x:null,y:null,e:0,ec:0,T:sotet?1:0,l:null};
  const forma=async()=>{
    const a=W<H*.95;if(a===all)return;all=a;
    const uj=await domborzat(szo,'Unique',660,a?430:620,{koz:.016,all:a});if(all!==a)return;d=uj;
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,d.S,d.M,0,gl.RGBA,gl.FLOAT,d.T);gl.uniform2f(U.m,d.S,d.M);hely();cancelAnimationFrame(fut);kep(performance.now());utolso=0;                 // egyszer előre is kirajzoljuk, hogy ideérve már kész legyen
  };
  let sw=0,sh=0,ky=0;const fok={q:1,n:0,o:0};                              // ha a gép nem bírja, kevesebb képponttal rajzolunk

  const hely=()=>{
    W=v.clientWidth;H=v.clientHeight;if(!W)return;P=Math.min(devicePixelRatio||1,2);if(W*H*P*P>4.6e6)P=Math.sqrt(4.6e6/(W*H));P*=fok.q;
    v.width=Math.round(W*P);v.height=Math.round(H*P);gl.viewport(0,0,v.width,v.height);if(!d)return;
    // a felirat a rács 68 %-a magas, körben 16 % üres sávval
    const q=.16*Math.min(d.S,d.M),k=all?Math.min(H*.72/(d.M-2*q),W*.66/(d.S-2*q)):Math.min(W*.885/(d.S-2*q),H*.66/(d.M-2*q));
    sw=d.S*k;sh=d.M*k;ky=H*(all?.52:.5);
    const m=(Math.min(d.S,d.M)-2*q)*k*(all?.6:.44);
    jel?.(all?{x:W/2-sw/2+q*k,y:ky-sh/2+q*k,m,all}:{x:W/2+sw/2-q*k,y:ky-sh/2+q*k,m,all});
  };
  const cel=()=>{
    const q=Math.min(1,Math.max(0,A.p)),u=q*1.12-.06,x=all?W*(.30+.4*q):W*u,y=all?H*(1-u):H*(.26+.16*q);
    return[x+((A.x??x)-x)*A.e,y+((A.y??y)-y)*A.e];
  };
  const kep=most=>{
    fut=0;if(!d||!W)return;
    const dt=Math.min(50,most-(utolso||most-16));if(utolso&&most-utolso<200){fok.o+=dt;if(++fok.n===40){if(fok.o/fok.n>24&&fok.q>.5){fok.q*=.74;hely()}fok.n=fok.o=0}}
    utolso=most;const s=t=>1-Math.exp(-dt/t);
    A.e+=(A.ec-A.e)*s(260);const c=cel();if(!A.l||!mozog)A.l=[...c];
    let el=Math.abs(A.ec-A.e)*200;
    for(const i of[0,1]){const n=(c[i]-A.l[i])*s(110);A.l[i]+=n;el+=Math.abs(c[i]-A.l[i])}
    const veg=Math.min(1,Math.max(0,(A.p-.62)/.3)),h=Math.min(sw,sh);
    gl.uniform2f(U.uR,v.width,v.height);gl.uniform2f(U.uC,W/2*P,ky*P);gl.uniform2f(U.uS,sw*P,sh*P);
    gl.uniform3f(U.uL,A.l[0]*P,A.l[1]*P,h*.52*P);gl.uniform1f(U.uD,h*(.95+.5*veg)*P);gl.uniform1f(U.uA,.12+(A.T>.5?.88:.62)*veg*veg*(3-2*veg));gl.uniform1f(U.T,A.T);
    gl.drawArrays(gl.TRIANGLES,0,3);v.classList.add('kesz');
    if(lat&&el>.4)kerd();else utolso=0;
  };
  const kerd=()=>{if(!fut&&lat&&d)fut=requestAnimationFrame(kep)};
  new ResizeObserver(()=>{hely();if(ker)forma();kerd()}).observe(v);
  new IntersectionObserver(e=>{lat=e[0].isIntersecting;utolso=0;kerd()},{rootMargin:'20%'}).observe(v);
  v.addEventListener('webglcontextlost',e=>{e.preventDefault();d=null;v.classList.remove('kesz')});
  return{
    elo(){ker=true;hely();return forma()},                                     // előre kiszámoljuk, még mielőtt ideér
    halad(p){if(p!==A.p){A.p=p;kerd()}},
    eger(x,y){A.x=x;A.y=y;A.ec=1;kerd()},
    elment(){A.ec=0;kerd()},
    tema(s){A.T=s?1:0;if(d&&lat){cancelAnimationFrame(fut);kep(performance.now())}}
  };
}
