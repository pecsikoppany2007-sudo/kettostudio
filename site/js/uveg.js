/* folyékony üveg: a perem befelé töri a mögötte lévő képet (Chromium), máshol sima tejüveg */
const cr=navigator.userAgentData?.brands?.some(b=>/chromium/i.test(b.brand));
const NS='http://www.w3.org/2000/svg';
let svg;
function szuro(id,w,h,terkep,ero,homaly,telit){
  if(!svg){svg=document.createElementNS(NS,'svg');svg.setAttribute('width',0);svg.setAttribute('height',0);svg.style.position='absolute';svg.setAttribute('aria-hidden','true');document.body.append(svg)}
  svg.querySelector('#'+id)?.remove();
  svg.insertAdjacentHTML('beforeend',`<filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="${terkep}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="t"/><feGaussianBlur in="SourceGraphic" stdDeviation="${homaly}" result="b"/><feDisplacementMap in="b" in2="t" scale="${ero}" xChannelSelector="R" yChannelSelector="G" result="d"/><feColorMatrix in="d" type="saturate" values="${telit}"/></filter>`);
}
function rajzol(w,h,f){
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),d=x.createImageData(w,h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const [a,b]=f(i+.5,j+.5),k=(j*w+i)*4;d.data[k]=128+a*127;d.data[k+1]=128+b*127;d.data[k+2]=128;d.data[k+3]=255}
  x.putImageData(d,0,0);return c.toDataURL();
}
export function lencse(e){
  if(!cr)return;
  const w=Math.round(e.offsetWidth),h=Math.round(e.offsetHeight),r=h/2,P=17;
  const t=rajzol(w,h,(x,y)=>{
    const cx=Math.min(w-r,Math.max(r,x)),dx=x-cx,dy=y-r,l=Math.hypot(dx,dy)||1,m=Math.max(0,1-(r-l)/P),f=m*m;
    return [-dx/l*f,-dy/l*f];
  });
  szuro('u-kapszula',w,h,t,46,1.6,1.6);
  e.style.setProperty('--lencse','url(#u-kapszula)');
}
/* a panelek pereme: a lekerekített él mentén befelé töri a képet, a három szín kicsit máshogy, mint a valódi üveg */
export function perem(e){
  const el=e.querySelector('.el'),w=el.offsetWidth,h=el.offsetHeight;if(!cr||!w||!h)return;
  const id='u-'+e.id,K=2,P=30,R=parseFloat(getComputedStyle(el).borderTopLeftRadius)||0;                       // a térkép fele akkora: sima, és gyorsan kész
  const t=rajzol(Math.ceil(w/K),Math.ceil(h/K),(x,y)=>{
    x*=K;y*=K;const cx=Math.min(w-R,Math.max(R,x)),cy=Math.min(h-R,Math.max(R,y));let dx=x-cx,dy=y-cy,l=Math.hypot(dx,dy),b;
    if(dx&&dy)b=R-l;else{const q=[[x,-1,0],[w-x,1,0],[y,0,-1],[h-y,0,1]].sort((a,b)=>a[0]-b[0])[0];b=q[0];dx=q[1];dy=q[2];l=1}
    const m=Math.max(0,1-b/P),f=m*m;return[-dx/l*f,-dy/l*f];
  });
  szuro(id,w,h,t,0,0,1);
  const f=svg.querySelector('#'+id),kep=f.querySelector('feImage').outerHTML,sz=['1 0 0 0 0 0 0 0 0 0 0 0 0 0 0','0 0 0 0 0 0 1 0 0 0 0 0 0 0 0','0 0 0 0 0 0 0 0 0 0 0 0 1 0 0'];
  f.innerHTML=kep+[78,70,62].map((e,i)=>`<feDisplacementMap in="SourceGraphic" in2="t" scale="${e}" xChannelSelector="R" yChannelSelector="G" result="d${i}"/><feColorMatrix in="d${i}" type="matrix" values="${sz[i]} 0 0 0 1 0" result="c${i}"/>`).join('')+'<feBlend in="c0" in2="c1" mode="screen" result="e"/><feBlend in="e" in2="c2" mode="screen"/>';
  el.style.setProperty('--perem',`url(#${id})`);
}
