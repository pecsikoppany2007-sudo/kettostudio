import Lenis from './lenis.mjs';
import {nyito} from './nyito.js';
import {dombor} from './dombor.js';
import {lencse,perem} from './uveg.js';
import {hang} from './hang.js';
import {galeria} from './galeria.js';
import {minta} from './minta.js';

const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const html=document.documentElement,mozog=html.classList.contains('mozog'),sda=html.classList.contains('sda');
const finom=matchMedia('(hover:hover) and (pointer:fine)').matches;
const safari=/^((?!chrome|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent);
const eltesz=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};

let lenis;
if(mozog&&finom&&!safari){
  lenis=new Lenis({lerp:.085,wheelMultiplier:.9,virtualScroll:e=>Math.abs(e.deltaX)<=Math.abs(e.deltaY)});   // az oldalirányú húzás a képsoré
  const kor=t=>{lenis.raf(t);requestAnimationFrame(kor)};
  requestAnimationFrame(kor);
}
const ugrik=(hova,azonnal=true)=>lenis?lenis.scrollTo(hova,{immediate:azonnal,force:true,duration:1.6}):scrollTo({top:hova,behavior:azonnal||!mozog?'instant':'smooth'});

/* a szövegek és a nagy felületek egyszer, megérkezéskor világosodnak ki */
if(mozog){
  $$('.kozep').forEach(k=>$$('.jon',k).forEach((e,i)=>e.style.setProperty('--k',i*.09+'s')));
  const io=new IntersectionObserver(l=>l.forEach(x=>{if(x.isIntersecting){x.target.classList.add('be');io.unobserve(x.target)}}),{rootMargin:'0px 0px -12%'});
  document.fonts.ready.then(()=>$$('.jon').forEach(e=>io.observe(e)));
}

const sotet=()=>html.dataset.tema==='sotet';
const domborok=()=>dombor($$('.dombor'),sotet());

/* hang: minden, ami lenyomódik, meg is szólal */
const H=hang();
const halk=(k,ero,x=innerWidth/2)=>{H.le(k,ero,x);setTimeout(()=>H.fel(k,ero*.8,x),85)};                    // görgetésre: egy óvatos leütés
const rezeg=()=>{if(H.be&&!finom)navigator.vibrate?.(7)};

/* nyitó: a fény végigmegy a néven, a név felrepül a fejlécbe, és megjelenik a mondat.
   Nem zár el semmit: görgetésre, kattintásra vagy billentyűre azonnal a kész oldal jön. */
const ny=$('.nyito'),SZAKIT=['wheel','touchmove','pointerdown','keydown'],cimsor=$('.cimsor');
let N=null;
const latszik=()=>{clearTimeout(html.ora);html.classList.remove('indul')},leszall=()=>{html.classList.remove('repul');if(N&&mozog)setTimeout(elore,200)};
let kesz=false;const elore=()=>{if(kesz)return;kesz=true;N.keszul().catch(x=>{kesz=false;console.warn(x)})};                  // a kód és a kész oldal képe csak a nyitás után készül el
try{N=nyito($('canvas',ny),{sotet:sotet(),mozog,cim:$('h1',ny),tm:$('.tm',ny),logo:$('.logo'),szoveg:$$('.mondat>:not(h1)',ny),feler:kiirva,leszall,ott:b=>cimsor.classList.toggle('be',b)})}catch(e){console.warn(e)}
html.classList.toggle('sima',!N||!mozog);                                  // WebGL vagy mozgás nélkül csak a mondat van, görgethető jelenet nincs
function kiirva(e){
  SZAKIT.forEach(t=>removeEventListener(t,kiirva));
  latszik();if(e)N.zar();
}
if(N){
  if(html.classList.contains('indul')&&scrollY<60){
    clearTimeout(html.ora);
    SZAKIT.forEach(t=>addEventListener(t,kiirva,{passive:true}));
    (async()=>{
      if(document.hidden)await new Promise(r=>document.addEventListener('visibilitychange',r,{once:true}));      // háttérben nyílt lapon megvárja, hogy lássák
      await N.indit();
    })().catch(e=>{console.warn(e);kiirva(true)});
  }else{N.zar();kiirva()}
}else{latszik();leszall()}
let nyH=1;
const halad=()=>{if(N&&mozog)N.halad(Math.min(1,Math.max(0,scrollY/nyH)))};
if(N&&mozog){
  ny.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')N.eger(e.clientX,e.clientY)},{passive:true});
  ny.addEventListener('pointerleave',()=>N.elment());
  if(!finom){                                                               // telefonon a lámpa az ujjat követi
    for(const t of['touchstart','touchmove'])ny.addEventListener(t,e=>N.eger(e.touches[0].clientX,e.touches[0].clientY),{passive:true});
    for(const t of['touchend','touchcancel'])ny.addEventListener(t,()=>N.elment(),{passive:true});
  }
}
addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.repeat||/INPUT|TEXTAREA/.test(e.target.tagName))return;
  if(e.key==='2')tema();
});

/* gombok, linkek és a nagy billentyűk: lenyomva koppan, felengedve visszajön; az űrlapban gépelve halkan minden leütés szól */
{
  let lent=null;
  const VAN='button,a,form label';
  addEventListener('pointerdown',e=>{if(e.button||e.pointerType!=='mouse')return;const g=e.target.closest?.(VAN);if(g){lent=g;H.le(g.textContent.trim().slice(0,9)||'g',.8,e.clientX)}},{passive:true});
  addEventListener('pointerup',e=>{if(lent)H.fel('g',.7,e.clientX);lent=null},{passive:true});
  addEventListener('click',e=>{if(e.pointerType==='touch'&&e.target.closest?.(VAN)){H.le('g',.8,e.clientX);setTimeout(()=>H.fel('g',.6,e.clientX),90);rezeg()}});
  const mezo=e=>/INPUT|TEXTAREA/.test(e.target.tagName)&&e.target.type!=='radio'&&!e.metaKey&&!e.ctrlKey&&finom,hol=e=>{const r=e.target.getBoundingClientRect();return r.left+r.width/2};
  addEventListener('keydown',e=>{if(mezo(e)&&!e.repeat)H.le(e.key,.66,hol(e))});
  addEventListener('keyup',e=>{if(mezo(e))H.fel(e.key,.6,hol(e))});
}
/* a hangszóró: áthúzva néma; amíg a böngésző még nem engedett hangot, az első koppintás nem némít, hanem elindít.
   Bekapcsolva két leütés szól; minden leütésre a jel hullámai is megmozdulnak. */
const hg=$('.hanggomb'),hullam=$$('.hu',hg);
const hangKi=()=>hg.setAttribute('aria-pressed',H.be);
hangKi();
let vart=false;
hg.addEventListener('pointerdown',()=>{vart=H.be&&!H.szol},{capture:true,passive:true});
hg.addEventListener('click',()=>{
  const be=vart||H.valt();vart=false;hangKi();
  if(be)['k','o'].forEach((b,i)=>setTimeout(()=>{H.le(b,.8);setTimeout(()=>H.fel(b,.7),95)},120+i*190));
});
H.figyel(sz=>hg.classList.toggle('var',!sz));
H.leut(ero=>hullam.forEach((h,i)=>mozog&&h.animate([{transform:'none'},{transform:`scale(${1+(.10+.09*i)*Math.min(1,ero+.3)})`,offset:.25},{transform:'none'}],{duration:260+i*70,easing:'cubic-bezier(.2,.7,.2,1)'})));

/* sötét és világos: a fejléc jele, vagy a 2-es billentyű */
const vg=$('.valto');
function temaKi(){vg.setAttribute('aria-pressed',sotet());$('meta[name=theme-color]').content=sotet()?'#09090a':'#f4f4f2'}
async function tema(){
  const r=$('i',vg).getBoundingClientRect(),uj=sotet()?'vilagos':'sotet';
  html.style.setProperty('--vx',r.left+r.width/2+'px');html.style.setProperty('--vy',r.top+r.height/2+'px');
  const valt=async()=>{html.dataset.tema=uj;temaKi();N?.tema(uj==='sotet');await domborok()};
  eltesz('tema',uj);
  if(document.startViewTransition&&mozog)document.startViewTransition(valt);else valt();
}
vg.addEventListener('click',tema);temaKi();

/* fejléc: a nyitó után lebegő sáv */
const fej=$('.fej');
function fejlec(){
  fej.classList.toggle('lent',scrollY>(html.classList.contains('sima')?innerHeight*.8:nyH*.1));
}
addEventListener('scroll',()=>{halad();if(mozog&&allokep.matches)lepes();fejlec();ebred()},{passive:true});

/* panelek */
const menu=$('#menu'),kontakt=$('#kontakt'),mg=$('.menugomb'),kg=$('.kapszula');
const par=new Map([[menu,mg],[kontakt,kg]]);
let nyitott=null;
$$('li',menu).forEach((e,i)=>e.style.setProperty('--d',.1+i*.055+'s'));
[$('h2',kontakt),...$$('form>*',kontakt)].forEach((e,i)=>e.style.setProperty('--d',.2+i*.05+'s'));
function csuk(p,vissza=true){
  p.classList.remove('nyitva','ult');setTimeout(()=>nyitott!==p&&p.classList.remove('elo'),750);
  p.inert=true;
  par.get(p).setAttribute('aria-expanded','false');
  html.classList.remove('panel-van',p.id+'-van');
  nyitott=null;
  setTimeout(()=>{if(!nyitott)N?.allj(false)},800);
  lenis?.start();
  if(vissza)par.get(p).focus({preventScroll:true});
}
/* gyenge gépen (40 kép/mp alatt) a panel legközelebb könnyű lapként csúszik be, és csak megérkezve lesz üveg */
function meres(){
  let n=0,t0=0;
  requestAnimationFrame(function f(t){t0||=t;if(t-t0<600){n++;requestAnimationFrame(f)}else if(!document.hidden)html.classList.toggle('lassu',n<24)});
}
function nyit(p){
  if(nyitott)csuk(nyitott,false);
  nyitott=p;
  // a nyitó billentyűzete fölött a legtisztább az üveg, szöveg és fotó fölött jobban visszafogja a hátteret, hogy olvasható maradjon
  p.classList.toggle('kepen',scrollY>innerHeight*.5);
  N?.allj(true);
  p.inert=false;p.classList.add('elo');
  par.get(p).setAttribute('aria-expanded','true');
  lenis?.stop();
  p.classList.add('nyitva');
  html.classList.add('panel-van',p.id+'-van');
  meres();
}
/* a perem fénytörése csak megérkezve kapcsol be: csúszás közben így nem akad */
for(const [p,g] of par){
  g.addEventListener('click',()=>nyitott===p?csuk(p):nyit(p));
  // amint az egér a gombra ér, a panel a képernyőn kívül már kész, így az első képkocka sem akad
  for(const t of['pointerenter','focus','pointerdown'])g.addEventListener(t,()=>p.classList.add('elo'),{passive:true});
  g.addEventListener('pointerleave',()=>nyitott!==p&&p.classList.remove('elo'),{passive:true});
  p.addEventListener('transitionend',e=>{if(e.target===p&&e.propertyName==='transform'&&nyitott===p)p.classList.add('ult')});
}
$('.fatyol').addEventListener('click',()=>nyitott&&csuk(nyitott));
addEventListener('keydown',e=>{if(e.key==='Escape'&&nyitott)csuk(nyitott)});
$$('[data-kontakt]').forEach(e=>e.addEventListener('click',v=>{v.preventDefault();nyit(kontakt)}));
function helye(c){
  const r=c.getBoundingClientRect(),t=r.top+scrollY;
  if(c===ny)return 0;
  if(c.id==='rolunk')return sda?t+(r.height-innerHeight)*.8:t;
  return $('h2',c).getBoundingClientRect().top+scrollY-Math.max(130,innerHeight*(c.id==='menet'||c.id==='munkak'?.14:.24));
}
$$('[data-cel]').forEach(a=>a.addEventListener('click',e=>{
  e.preventDefault();
  if(nyitott)csuk(nyitott,false);
  ugrik(helye($('#'+a.dataset.cel)));
}));
$('form',kontakt).addEventListener('submit',e=>{
  e.preventDefault();
  $('[role=status]',kontakt).textContent='Ez még előnézet, az üzenet nem megy el.';
});

/* munkák */
galeria($('.munkak'),{mozog,hang:x=>halk('j',.42,x)});

/* a képernyő közepén lévő sor az aktív */
const keret=$('.keret');
function kozepen(li,be,sav='-50% 0px -49%'){
  const io=new IntersectionObserver(l=>l.forEach(x=>{if(x.isIntersecting){li.forEach(e=>e.classList.toggle('akt',e===x.target));be?.(li.indexOf(x.target))}}),{rootMargin:sav});
  li.forEach(e=>io.observe(e));
}
const sorok=$$('.lista li');
if(mozog)sorok[0].classList.add('akt');
const ketto=$('.ketto');
let hanyadik=0,lepK=0,lepH=1;
/* nagy képernyőn a kép és a négy szó egy helyben áll, és ugyanabban a pillanatban vált; telefonon a kép a saját szövegével együtt jön */
function lepMeres(){
  const k=getComputedStyle(keret),p=parseFloat(getComputedStyle(ketto).paddingTop);
  lepK=ketto.getBoundingClientRect().top+scrollY+p-parseFloat(k.top);
  lepH=Math.max(1,ketto.offsetHeight-p-keret.offsetHeight-parseFloat(k.marginBottom));
  lepes();
}
function lepes(){
  const n=Math.min(3,Math.max(0,Math.floor((scrollY-lepK)/lepH*4)));
  if(n!==hanyadik){hanyadik=n;if(scrollY>lepK-innerHeight*.5&&scrollY<lepK+lepH+innerHeight*.5)halk('asdf'[n],.5,innerWidth*.75);keret.dataset.n=n;sorok.forEach((e,i)=>e.classList.toggle('akt',i===n))}
}
const allokep=matchMedia('(min-width:761px)');
if(mozog)new ResizeObserver(()=>{if(allokep.matches)lepMeres()}).observe(document.body);
if(!mozog||!allokep.matches)kozepen(sorok,i=>{keret.dataset.n=i;halk('asdf'[i],.44)});
if(!finom&&mozog){kozepen($$('.gombok li'),()=>halk(' ',.5),'-55% 0px -44%')}
/* precizitás: a kis oldal, amit a látogató állít át */
minta($('.szinpad'),{mozog,H,rezeg});
/* a négy billentyű egyszer sorban lenyomódik, a végén a 2-es marad világos */
if(finom){
  const li=$$('.gombok li'),vilagit=n=>li.forEach((e,i)=>{e.classList.toggle('akt',i===n);e.classList.toggle('le',i===n)});
  if(!mozog)li[1].classList.add('akt');
  else new IntersectionObserver((l,io)=>{if(!l[0].isIntersecting)return;io.disconnect();[0,1,2,3,1].forEach((n,k)=>setTimeout(()=>{const r=li[n].getBoundingClientRect(),x=r.left+r.width/2;vilagit(n);H.le(' ',.5,x);setTimeout(()=>{li[n].classList.remove('le');H.fel(' ',.4,x)},170)},250+k*330))},{threshold:.55}).observe(li[0]);
}

/* a billentyűk széle ott világít, ahol az egér jár */
if(finom){
  const g=$('.gombok'),li=$$('li',g);
  li.forEach(e=>{e.addEventListener('pointerenter',v=>H.le(' ',.48,v.clientX));e.addEventListener('pointerleave',v=>H.fel(' ',.36,v.clientX));e.addEventListener('pointerdown',v=>H.le('Enter',.85,v.clientX));e.addEventListener('pointerup',v=>H.fel('Enter',.7,v.clientX))});
  $('.menet').addEventListener('pointermove',e=>{
    const r=li.map(x=>x.getBoundingClientRect());
    li.forEach((x,i)=>{x.style.setProperty('--ex',e.clientX-r[i].left+'px');x.style.setProperty('--ey',e.clientY-r[i].top+'px')});
  },{passive:true});
}

/* a nagy név: ahol az egér jár (telefonon a görgetéssel), ott a betű benyomódik, mint egy billentyű */
const nev=$('.nev'),betu=$$('span',nev);
let ert=[],hol=null,lathato=false,megy=false,holB=-1;
const cel=i=>{if(hol==null)return 0;const d=(hol-(i+.5)/betu.length)/.085;return Math.exp(-d*d)};
function rajta(){betu.forEach((b,i)=>{b.style.transform=ert[i]>.002?`translateY(${(.012*ert[i]).toFixed(4)}em) scale(${(1-.085*ert[i]).toFixed(4)})`:'';b.style.opacity=(1-.5*ert[i]).toFixed(3)})}
function nevAlap(){hol=null;ert=betu.map((_,i)=>cel(i));rajta()}
nevAlap();
function lep(){
  if(!finom){const p=(innerHeight-nev.getBoundingClientRect().top)/(innerHeight*.9);hol=p>.8||p<0?null:p*.95;const i=hol==null?-1:Math.floor(hol*betu.length);if(i!==holB){if(i>=0)halk(betu[i].textContent,.42,innerWidth*hol);holB=i}}
  let el=0;
  ert=ert.map((s,i)=>{const n=s+(cel(i)-s)*.14;el+=Math.abs(n-s);return n});
  rajta();
  if(lathato&&el>.001)requestAnimationFrame(lep);else megy=false;
}
function ebred(){if(lathato&&!megy&&mozog){megy=true;requestAnimationFrame(lep)}}
new IntersectionObserver(([e])=>{lathato=e.isIntersecting;ebred()}).observe(nev);
if(finom&&mozog)addEventListener('pointermove',e=>{
  if(!lathato)return;
  const r=nev.getBoundingClientRect(),a=betu[0].getBoundingClientRect().left,b=betu.at(-1).getBoundingClientRect().right;
  hol=e.clientY>r.top-30&&e.clientY<r.bottom+20?(e.clientX-a)/(b-a):null;
  const i=hol==null||hol<0||hol>=1?-1:Math.floor(hol*betu.length);
  if(i!==holB){if(i>=0)H.le(betu[i].textContent,.5,e.clientX);holB=i}
  ebred();
},{passive:true});

let elozo=innerWidth;
function meret(){
  nyH=Math.max(1,ny.offsetHeight-innerHeight*2);
  lencse(kg);perem(menu);perem(kontakt);
  halad();fejlec();
}
let ido;
addEventListener('resize',()=>{if(!finom&&innerWidth===elozo)return;elozo=innerWidth;meret();clearTimeout(ido);ido=setTimeout(domborok,250)});
document.fonts.ready.then(meret);
(window.requestIdleCallback||setTimeout)(()=>domborok().then(()=>H.be&&H.elo()),{timeout:1200});
