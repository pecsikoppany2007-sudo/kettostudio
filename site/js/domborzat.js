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
/* a 2-es mint egyetlen, végig egyforma vastag, kerek végű üvegcső: fent kör, lent egyenes talp */
function csoKettes(M){
  const v=document.createElement('canvas'),c=v.getContext('2d',{willReadFrequently:true});
  const w=.60,R=1,al=2.62,ma=R+al+w,k=M*.68/ma,S=Math.ceil((2*R+w)*k+M*.32),bx=-R+.02,by=al;                // sugár, vastagság, a talp mélysége
  v.width=S;v.height=M;c.translate(M*.16+(R+w/2)*k,M*.16+(R+w/2)*k);c.scale(k,k);
  // a kör és a szár közös érintője a talp bal végéből
  const d=Math.hypot(bx,by),b=Math.atan2(by,bx),e=b-Math.acos(R/d);
  c.lineWidth=w;c.lineCap=c.lineJoin='round';c.strokeStyle='#fff';
  c.beginPath();c.arc(0,0,R,Math.PI*1.0+.06,Math.PI*2+e);c.lineTo(bx,by);c.lineTo(R,by);c.stroke();
  return felulet(c,S,M);
}
async function felulet(c,S,M){
  // a nagy feliratot apró adagokban számoljuk, hogy közben az oldal ne akadjon
  let ora=performance.now();const levego=()=>S*M>3e5&&performance.now()-ora>7?new Promise(r=>setTimeout(r)).then(()=>{ora=performance.now()}):null;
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
  // felület: túlrelaxált Gauss–Seidel
  const u=new Float32Array(N),B=[];for(let y=1;y<M-1;y++)for(let x=1;x<S-1;x++){const i=y*S+x;if(f[i]>.5)B.push(i)}
  const w=1.93;for(let n=0;n<190;n++){for(let j=0,l=B.length;j<l;j++){const i=B[j];u[i]+=w*((u[i-1]+u[i+1]+u[i-S]+u[i+S]+1)*.25-u[i])}await levego()}
  const T=new Float32Array(N*4),van=new Uint8Array(N);
  for(const i of B){T[i*4]=(u[i+1]-u[i-1])*.5;T[i*4+1]=(u[i+S]-u[i-S])*.5;T[i*4+3]=u[i];van[i]=1}
  let hatar=B;for(let r=0;r<4;r++){const uj=[];for(const i of hatar)for(const d of[1,-1,S,-S]){const q=i+d;if(q<S+1||q>=N-S-1||van[q])continue;
      let a=0,b=0,n=0;for(const e of[1,-1,S,-S,S+1,S-1,-S+1,-S-1])if(van[q+e]===1){a+=T[(q+e)*4];b+=T[(q+e)*4+1];n++}
      if(n){T[q*4]=a/n;T[q*4+1]=b/n;van[q]=2;uj.push(q)}}for(const q of uj)van[q]=1;hatar=uj}
  for(let i=0;i<N;i++)T[i*4+2]=Math.sqrt(be[i])-Math.sqrt(ki[i]);
  return{T,S,M};
}
