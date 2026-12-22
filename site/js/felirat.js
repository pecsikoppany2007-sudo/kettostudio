/* a név a szóközön: egy régi terminál betűivel gépelődik ki, kurzorral, aztán a betűk körvonala átfolyik a logóéba.
   Minden alak vektor, a végén a valódi szöveg veszi át a helyét ugyanott. */
import {PAROK,LEPTEK} from './gepelt.js';
const NS='http://www.w3.org/2000/svg',MERET=.8,ALAKUL=660,SOR=42;
const sima=t=>t<.5?4*t*t*t:1-(2-2*t)**3/2;

export function felirat(jel){
  const betuk=[...jel.querySelectorAll('i')],kozep=(betuk.length-1)/2;
  let svg,utak,kurzor,orak=[],kep=0,B,x0,yT,y0,irt=0;

  function epit(){
    const m=jel.getBoundingClientRect(),k=m.width/jel.offsetWidth||1,e=1000/(parseFloat(getComputedStyle(jel).fontSize)*k);
    const p=document.createElement('span');p.style.cssText='display:inline-block;width:0;height:0';jel.append(p);
    y0=(p.getBoundingClientRect().bottom-m.top)*e;p.remove();
    B=betuk.map(b=>(b.getBoundingClientRect().left-m.left)*e);
    x0=(m.width*e-betuk.length*LEPTEK*MERET)/2;
    yT=y0-362+280*MERET;                                                                                      // a gépelt sor közepe a logó közepén
    svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 1000 1000');svg.classList.add('gepelt');
    utak=betuk.map(()=>svg.appendChild(document.createElementNS(NS,'path')));
    kurzor=svg.appendChild(document.createElementNS(NS,'rect'));
    for(const[n,v]of[['y',yT-585*MERET],['width',330*MERET],['height',610*MERET]])kurzor.setAttribute(n,v.toFixed(1));
    jel.append(svg);
  }
  const lep=()=>kurzor.setAttribute('x',(x0+irt*LEPTEK*MERET+40*MERET).toFixed(1)),villan=b=>kurzor.style.opacity=b?1:0;
  function alak(i,t){
    const s=(1-t)*MERET,xa=(x0+i*LEPTEK*MERET)*(1-t)+B[i]*t,ya=yT*(1-t)+y0*t;let d='';
    for(const k of PAROK[betuk[i].dataset.b]){for(let j=0;j<k.length;j+=4)d+=(j?'L':'M')+(xa+k[j]*s+k[j+2]*t).toFixed(1)+' '+(ya+k[j+1]*s+k[j+3]*t).toFixed(1);d+='Z'}
    utak[i].setAttribute('d',d);
  }
  function vege(){
    orak.forEach(clearTimeout);orak=[];cancelAnimationFrame(kep);kep=0;
    svg?.remove();svg=null;jel.classList.remove('ir');
  }
  /* utem: mikor megy le az egyes gombok; gomb(betű): a billentyű maga; alakul(): az átalakulás kezdete; kesz(): a logó a helyén */
  function leir({utem,gomb,alakul,kesz}){
    vege();irt=0;jel.classList.add('ir');epit();lep();
    const x=(f,t)=>orak.push(setTimeout(f,t)),v=utem.at(-1);
    utem.forEach((t,i)=>x(()=>{gomb(betuk[i].dataset.b);alak(i,0);irt=i+1;lep()},t));
    x(()=>villan(0),v+310);x(()=>villan(1),v+510);x(()=>villan(0),v+700);
    x(()=>{
      alakul?.();let t0=0;
      kep=requestAnimationFrame(function f(t){
        t0||=t;const q=t-t0;
        for(let i=0;i<betuk.length;i++){const u=(q-Math.abs(i-kozep)*SOR)/ALAKUL;                                // középről kifelé, így a szomszédok nem érnek össze
          if(u>0&&u<1.1)alak(i,sima(Math.min(1,u)))}
        if(q<ALAKUL+kozep*SOR)kep=requestAnimationFrame(f);else{vege();kesz?.()}
      });
    },v+700);
  }
  return{leir,vege};
}
