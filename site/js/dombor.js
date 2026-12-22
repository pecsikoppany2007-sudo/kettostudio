/* Króm 2-esek a háttérbe: egyszer rajzolódnak ki, utána csak képek.
   A forma tiszta képlet (egy ív és két szakasz), nem rács, ezért az éle minden méretben sima. */
const VS=`#version 300 es
in vec2 a;out vec2 s;void main(){s=vec2(a.x,-a.y)*.5+.5;gl_Position=vec4(a,0,1);}`;
const FS=`#version 300 es
precision highp float;in vec2 s;out vec4 ki;uniform float S,h,T;
const float PI=3.14159265,K=.68/4.22,W=.30;                        // egység a kép magasságában; a cső sugara
const vec2 B=vec2(-.98,2.62),J=vec2(1.,2.62);                       // a talp két vége
float szak(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
float simin(float a,float b,float k){float x=max(k-abs(a-b),0.)/k;return min(a,b)-x*x*x*k/6.;}
// távolság a cső középvonalától: fent ív, abból érintő szár, lent talp; a sarokban összehegesztve
float vonal(vec2 p){
  float e=atan(B.y,B.x)-acos(1./length(B)),t=atan(p.y,p.x);if(t<PI*.5+.03)t+=2.*PI;
  vec2 E=vec2(cos(e),sin(e)),A=vec2(cos(PI+.06),sin(PI+.06));
  float a=t>PI+.06&&t<2.*PI+e?abs(length(p)-1.):min(length(p-A),length(p-E));
  // a hegesztés csak a szár és a talp közötti belső sarokban lágy, a külső él pontos marad
  float ta=dot(p-B,normalize(E-B)),tb=dot(p-B,vec2(1,0));
  return simin(min(a,szak(p,E,B)),szak(p,B,J),.001+.36*smoothstep(0.,.55,min(ta,tb)));}
float sav(float x,float a,float b,float e){return smoothstep(a-e,a+e,x)*(1.-smoothstep(b-e,b+e,x));}
// ugyanaz a műterem, mint a névfalon: két álló fényfal, egy sáv fölül, egy alul
float korny(vec2 r,float kx){
  float x=r.x+kx,y=r.y,w=.035,el=1.-smoothstep(.30,.72,abs(y));
  float f=.02+.05*smoothstep(-.1,-1.,y);
  f+=el*(sav(x,-.84,-.46,w)*(.62+.38*smoothstep(-.84,-.46,x))+sav(x,-.36,-.325,w)*.34+sav(x,.60,.70,w)*.62+sav(x,.76,.98,w)*.16);
  return f+sav(y,-.90,-.56,w)*(.95-.55*abs(r.x))+sav(y,-.46,-.42,w)*.30+sav(y,.50,.58,w)*.34;}
float zaj(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  vec2 p=(s*vec2(S,1)-.16-1.3*K)/K,o=vec2(.004,0);
  float d=vonal(p),px=1./(K*h),al=smoothstep(.75,-.75,(d-W)/px);
  vec2 g=vec2(vonal(p+o)-vonal(p-o),vonal(p+o.yx)-vonal(p-o.yx))/.008,n=g*min(d/W,1.);
  n*=.985*pow(dot(n,n)+1e-5,.16);float nz=sqrt(max(1.-dot(n,n),.02)),r=1.-nz;
  vec3 R=vec3(2.*nz*n,2.*nz*nz-1.),q;float kx=(p.x-p.y*.5)*.10;
  for(int i=0;i<3;i++){float e=(float(i)-1.)*(.012+.05*r);q[i]=korny(R.xy+vec2(e,e*.5),kx);}
  float per=pow(r,2.4);
  vec3 so=vec3(.0353,.0353,.0392)*.55+q*vec3(.94,.97,1.)*ERO+vec3(.8,.86,1.)*per*.06;
  vec3 vi=mix(vec3(.957,.957,.949)*1.03-r*.10,vec3(.60,.605,.62),smoothstep(.08,.9,dot(q,vec3(.33)))*VERO);vi=min(vi,1.);
  // világosban lágy vetett árnyék a forma körül
  float sh=smoothstep(.34,-.10,vonal(p-vec2(.10,.21))-W)*(1.-T)*.13;
  vec3 k=mix(vi,so,T)+(zaj(gl_FragCoord.xy)-.5)/255.;
  ki=vec4(k*al,al+(1.-al)*sh);
}`.replace(/\bERO\b/,'.52').replace('VERO','.62');
const ARANY=2.6*.68/4.22+.32;                                       // szélesség a magassághoz
let gl,cv,U;
function kezd(){
  cv=document.createElement('canvas');gl=cv.getContext('webgl2',{premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:true});if(!gl)return;
  const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));gl.attachShader(p,x)}
  gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  U=n=>gl.getUniformLocation(p,n);
}
export async function dombor(helyek,sotet){
  if(gl===undefined)kezd();if(!gl)return;
  const MAX=matchMedia('(pointer:fine)').matches?3000:2300;
  gl.uniform1f(U('S'),ARANY);gl.uniform1f(U('T'),sotet?1:0);
  for(const e of helyek){
    e.style.aspectRatio=ARANY;const r=e.offsetHeight;if(!r)continue;
    const p=Math.min(devicePixelRatio||1,3),h=Math.round(Math.min(r*p,MAX)),w=Math.round(h*ARANY);
    cv.width=w;cv.height=h;gl.viewport(0,0,w,h);gl.uniform1f(U('h'),h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3);
    e.width=w;e.height=h;e.getContext('2d').drawImage(cv,0,0);
  }
  cv.width=cv.height=1;
}
