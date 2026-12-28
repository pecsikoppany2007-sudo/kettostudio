/* Egy betűjelből domború üvegfelület, helyben számolva (kép letöltése nélkül).
   A belsejében a Poisson-egyenlet megoldása adja a formát: a perem kerek, a gerinc sima. */
const tar=new Map();
export function domborzat(jel,betu,suly,M=448,{koz=0,all=false}={}){
  const k=[jel,betu,suly,M,koz,all].join();
  if(!tar.has(k))tar.set(k,szamol(jel,betu,suly,M,koz,all));
  return tar.get(k);
}
/* koz: betűköz az em arányában; all: lentről fölfelé olvasható, álló felirat */
async function szamol(jel,betu,suly,M,koz,all){
  if(betu==='cso')return csoKettes(M);
  await document.fonts.load(`${suly} 100px "${betu}"`,jel);
  const v=document.createElement('canvas'),c=v.getContext('2d',{willReadFrequently:true}),F=`${suly} 400px "${betu}"`;
  c.font=F;const m=c.measureText(jel),bx=m.actualBoundingBoxLeft,jx=m.actualBoundingBoxRight+(jel.length-1)*koz*400,fx=m.actualBoundingBoxAscent,ax=m.actualBoundingBoxDescent;
  const k=M*.68/(fx+ax),h0=M,sz=Math.ceil((bx+jx)*k+M*.32);let S=sz;
  if(all){S=M;M=sz}
  v.width=S;v.height=M;if(all){c.translate(0,M);c.rotate(-Math.PI/2)}
  c.font=`${suly} ${400*k}px "${betu}"`;c.fillStyle='#fff';
  for(let i=0;i<jel.length;i++)c.fillText(jel[i],h0*.16+bx*k+c.measureText(jel.slice(0,i+1)).width-c.measureText(jel[i]).width+i*koz*400*k,h0*.16+fx*k);
  return felulet(c,S,M);
}
/* a 2-es mint egyetlen, végig egyforma vastag, kerek végű üvegcső: fent kör, lent egyenes talp.
   Tiszta képlet, nem rajzolt kép: az éle ezért közelről is sima. */
function csoKettes(M){
  const k=M*.68/4.22,S=Math.ceil(2.6*k+M*.32),r=.3*k,PI=Math.PI,bx=-.98,by=2.62,e=Math.atan2(by,bx)-Math.acos(1/Math.hypot(bx,by)),a0=PI+.06;
  const ex=Math.cos(e),ey=Math.sin(e),ax=Math.cos(a0),ay=Math.sin(a0),sl=Math.hypot(ex-bx,ey-by),sx=(ex-bx)/sl,sy=(ey-by)/sl;
  const vonal=(x,y)=>{                                                      // távolság a cső középvonalától
    let t=Math.atan2(y,x);if(t<PI*.5+.03)t+=2*PI;
    const iv=t>a0&&t<2*PI+e?Math.abs(Math.hypot(x,y)-1):Math.min(Math.hypot(x-ax,y-ay),Math.hypot(x-ex,y-ey));
    const u=x-bx,v=y-by,ta=u*sx+v*sy,h=Math.min(sl,Math.max(0,ta)),g=Math.min(1-bx,Math.max(0,u));
    const a=Math.min(iv,Math.hypot(u-sx*h,v-sy*h)),b=Math.hypot(u-g,v),z=Math.min(1,Math.max(0,Math.min(ta,u)/.55)),w=.001+.36*z*z*(3-2*z),q=Math.max(w-Math.abs(a-b),0)/w;
    return Math.min(a,b)-q*q*q*w/6};                                        // a szár és a talp a belső sarokban lágyan összeér
  const T=new Float32Array(S*M*4),o=.004,n=M*.16/k+1.3;
  for(let y=0;y<M;y++)for(let x=0;x<S;x++){
    const p=(x+.5)/k-n,q=(y+.5)/k-n,d=vonal(p,q)*k,m=Math.min(d,r),i=(y*S+x)*4;
    T[i]=-(vonal(p+o,q)-vonal(p-o,q))/(2*o)*m;T[i+1]=-(vonal(p,q+o)-vonal(p,q-o))/(2*o)*m;T[i+2]=r-d;T[i+3]=Math.max(0,(r*r-d*d)/2)}
  return{T,S,M};
}
async function felulet(c,S,M){
  // a nagy feliratot apró adagokban számoljuk, hogy közben az oldal ne akadjon
  let ora=performance.now();const levego=()=>S*M>3e5&&performance.now()-ora>30?new Promise(r=>setTimeout(r)).then(()=>{ora=performance.now()}):null;
  const kep=c.getImageData(0,0,S,M).data,N=S*M,f=new Float32Array(N);for(let i=0;i<N;i++)f[i]=kep[i*4+3]/255;
  // távolság a körvonaltól (Felzenszwalb–Huttenlocher), a peremképpontok lefedettségéből törtképpontosan
  const V=1e9,L=Math.max(S,M),h=new Float64Array(L),hv=new Int32Array(L),hz=new Float64Array(L+1);
  const egyenes=(g,o,l,n)=>{let q=0;hv[0]=0;hz[0]=-V;hz[1]=V;for(let i=0;i<n;i++)h[i]=g[o+i*l];
    for(let i=1;i<n;i++){let s;do{const r=hv[q];s=(h[i]-h[r]+i*i-r*r)/(i-r)/2}while(s<=hz[q]&&--q>-1);q++;hv[q]=i;hz[q]=s;hz[q+1]=V}
    for(let i=0,j=0;i<n;i++){while(hz[j+1]<i)j++;const r=hv[j];g[o+i*l]=h[r]+(i-r)*(i-r)}};
  const edt=async g=>{for(let x=0;x<S;x++){egyenes(g,x,S,M);if(x%32===31)await levego()}for(let y=0;y<M;y++){egyenes(g,y*S,1,S);if(y%32===31)await levego()}};
  const ki=new Float64Array(N),be=new Float64Array(N);
  for(let i=0;i<N;i++){const a=f[i];ki[i]=a>=1?0:a<=0?V:Math.max(0,.5-a)**2;be[i]=a>=1?V:a<=0?0:Math.max(0,a-.5)**2}
  await edt(ki);await edt(be);
  // felület: túlrelaxált Gauss–Seidel, durva rácson kezdve; a finomabb rács a durva megoldásból indul, így negyedannyi kör elég
  const racs=[[f,S,M]];while(racs.length<3){const[g,a,b]=racs.at(-1),A=a>>1,D=b>>1,h=new Float32Array(A*D);for(let y=0;y<D;y++)for(let x=0;x<A;x++){const i=2*y*a+2*x;h[y*A+x]=(g[i]+g[i+1]+g[i+a]+g[i+a+1])*.25}racs.push([h,A,D])}
  let u,B,elozo;
  for(const[k,w]of[[150,1.88],[34,1.8],[26,1.7]]){
    const[g,a,b]=racs.pop();u=new Float32Array(a*b);B=[];for(let y=1;y<b-1;y++)for(let x=1;x<a-1;x++){const i=y*a+x;if(g[i]>.5)B.push(i)}
    if(elozo){const[e,ea,eb]=elozo;for(const i of B){const x=Math.max(0,(i%a-.5)/2),y=Math.max(0,((i/a|0)-.5)/2),x0=Math.min(ea-2,x|0),y0=Math.min(eb-2,y|0),p=x-x0,q=y-y0,j=y0*ea+x0;u[i]=4*((e[j]*(1-p)+e[j+1]*p)*(1-q)+(e[j+ea]*(1-p)+e[j+ea+1]*p)*q)}}
    for(let n=0;n<k;n++){for(let j=0,l=B.length;j<l;j++){const i=B[j];u[i]+=w*((u[i-1]+u[i+1]+u[i-a]+u[i+a]+1)*.25-u[i])}await levego()}
    elozo=[u,a,b];
  }
  const T=new Float32Array(N*4),van=new Uint8Array(N);
  for(const i of B){T[i*4]=(u[i+1]-u[i-1])*.5;T[i*4+1]=(u[i+S]-u[i-S])*.5;T[i*4+3]=u[i];van[i]=1}
  let hatar=B;for(let r=0;r<4;r++){const uj=[];for(const i of hatar)for(const d of[1,-1,S,-S]){const q=i+d;if(q<S+1||q>=N-S-1||van[q])continue;
      let a=0,b=0,n=0;for(const e of[1,-1,S,-S,S+1,S-1,-S+1,-S-1])if(van[q+e]===1){a+=T[(q+e)*4];b+=T[(q+e)*4+1];n++}
      if(n){T[q*4]=a/n;T[q*4+1]=b/n;van[q]=2;uj.push(q)}}for(const q of uj)van[q]=1;hatar=uj}
  for(let i=0;i<N;i++)T[i*4+2]=Math.sqrt(be[i])-Math.sqrt(ki[i]);
  return{T,S,M};
}
