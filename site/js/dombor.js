/* Domború, fényes 2-esek a háttérbe: egyszer rajzolódnak ki, utána csak képek. */
import{domborzat}from'./domborzat.js';
const VS=`#version 300 es
in vec2 a;out vec2 s;void main(){s=vec2(a.x,-a.y)*.5+.5;gl_Position=vec4(a,0,1);}`;
const FS=`#version 300 es
precision highp float;in vec2 s;out vec4 ki;uniform sampler2D t;uniform vec2 m;uniform float h,T,F;
vec4 lagy(vec2 u){                                  // köbös mintavétel, hogy a fény ne törjön meg a rácson
  vec2 p=u*m-.5,i=floor(p),f=p-i,g=f*f,c=g*f;
  vec2 w0=(1.-3.*f+3.*g-c)/6.,w1=(4.-6.*g+3.*c)/6.,w3=c/6.,w2=1.-w0-w1-w3,a=w0+w1,b=w2+w3;
  vec2 x=(i-.5+w1/a)/m+vec2(0),y=(i+1.5+w3/b)/m;
  return mix(mix(texture(t,vec2(y.x,y.y)),texture(t,vec2(x.x,y.y)),a.x),mix(texture(t,vec2(y.x,x.y)),texture(t,vec2(x.x,x.y)),a.x),a.y);}
void main(){
  vec4 q=lagy(s);float px=m.y/h,al=smoothstep(-.7,.7,q.b/px);
  vec2 n=-q.rg/sqrt(dot(q.rg,q.rg)+2.*max(q.a,0.)+1e-4);n*=.985;float nz=sqrt(max(1.-dot(n,n),.02)),r=1.-nz;
  vec3 N=vec3(n,nz),R=vec3(2.*nz*n,2.*nz*nz-1.);
  float a=smoothstep(.25,1.,dot(R,normalize(vec3(-.62,-.70,.42)))),b=smoothstep(.45,1.,dot(R,normalize(vec3(.80,.30,.35)))),c=smoothstep(.90,.995,dot(R,normalize(vec3(-.35,-.80,.55))));
  float f=pow(r,3.);
  vec3 so=vec3(.040,.040,.044)+vec3(.92,.95,1.)*(a*a*.30+b*b*.10+c*.20+f*(.10+.22*smoothstep(.5,-1.,R.y)));
  float d=dot(N,normalize(vec3(-.45,-.62,.72)));
  vec3 vi=vec3(.957,.957,.949)*(.80+.215*smoothstep(-.35,.95,d))+vec3(1.)*(c*.10+a*a*.03);
  vi=min(vi-f*.03,1.);
  vec3 k=mix(vi,so,T);
  // világosban lágy vetett árnyék a forma körül
  float v=texture(t,s-vec2(.022,.034)).b/m.y,sh=smoothstep(-.085,.03,v)*(1.-T)*.15;
  ki=vec4(k*al,al+(1.-al)*sh);
}`;
let gl,cv,U,tex;
function kezd(){
  cv=document.createElement('canvas');gl=cv.getContext('webgl2',{premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:true});if(!gl)return;
  const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));gl.attachShader(p,x)}
  gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  U=n=>gl.getUniformLocation(p,n);tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
  for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
}
export async function dombor(helyek,forma,suly,sotet){
  if(gl===undefined)kezd();if(!gl)return;
  const d=await domborzat('2',forma,suly);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,d.S,d.M,0,gl.RGBA,gl.FLOAT,d.T);gl.uniform2f(U('m'),d.S,d.M);gl.uniform1f(U('T'),sotet?1:0);
  for(const e of helyek){
    e.style.aspectRatio=d.S+'/'+d.M;const r=e.offsetHeight;if(!r)continue;
    const p=Math.min(devicePixelRatio||1,2),h=Math.round(Math.min(r*p,2300)),w=Math.round(h*d.S/d.M);
    cv.width=w;cv.height=h;gl.viewport(0,0,w,h);gl.uniform1f(U('h'),h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3);
    e.width=w;e.height=h;e.getContext('2d').drawImage(cv,0,0);
  }
  cv.width=cv.height=1;
}
