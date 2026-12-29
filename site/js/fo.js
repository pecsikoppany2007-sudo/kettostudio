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

/* nyitó: a fény végigmegy a néven, és a név ott marad; görgetésre felmegy a fejlécbe, jön a mondat, aztán megnyílik a kód.
   Nem zár el semmit: aki görget, kattint vagy billentyűt nyom, annak a fény gyorsan végigér. */
const ny=$('.nyito'),SZAKIT=['pointerdown','keydown'];
let N=null;
const latszik=()=>{clearTimeout(html.ora);html.classList.remove('indul')},logoban=b=>html.classList.toggle('repul',!b),siess=()=>N.siess();
const elore=()=>{if(N&&mozog)N.keszul().catch(console.warn)};              // a kód képe csak a fény után töltődik
function kiirva(){SZAKIT.forEach(t=>removeEventListener(t,siess));latszik();setTimeout(elore,150)}
try{N=nyito($('canvas',ny),{sotet:sotet(),mozog,lagy:lenis?0:70,cim:$('h1',ny),tm:$('.tm',ny),logo:$('.logo'),szoveg:$$('.mondat>:not(h1)',ny),kiirva,logoban})}catch(e){console.warn(e)}
html.classList.toggle('sima',!N||!mozog);                                  // WebGL vagy mozgás nélkül csak a mondat van, görgethető jelenet nincs
if(N&&mozog){
  const jelenet=html.classList.contains('indul')&&scrollY<60;
  clearTimeout(html.ora);
  if(jelenet)SZAKIT.forEach(t=>addEventListener(t,siess,{passive:true}));else{kiirva();logoban(true)}
  (async()=>{
    if(jelenet&&document.hidden)await new Promise(r=>document.addEventListener('visibilitychange',r,{once:true}));      // háttérben nyílt lapon megvárja, hogy lássák
    await N.indit(jelenet);
  })().catch(e=>{console.warn(e);kiirva();logoban(true)});
}else{latszik();logoban(true)}
let nyH=1;
/* a lezárás: a lap felhúzódik, alatta ott a kód, és a görgetés visszazárja a „Dolgozzunk együtt.” pontjába.
   Csak akkor készül el, amikor már közel járnak hozzá. */
const za=$('.zaro');
let Z=null,zaT=0;
const halad=()=>{
  if(!N||!mozog)return;
  const g=Math.min(1,Math.max(0,scrollY/nyH));if(g>0)elore();N.halad(g);
  Z?.zar(Math.min(1,Math.max(0,((scrollY-zaT)/innerHeight-.72)/1.42)));
};
/* a lámpa az egeret, telefonon az ujjat követi */
function lampa(e,n){
  e.addEventListener('pointermove',v=>{if(v.pointerType==='mouse')n.eger(v.clientX,v.clientY)},{passive:true});
  e.addEventListener('pointerleave',()=>n.elment());
  if(finom)return;
  for(const t of['touchstart','touchmove'])e.addEventListener(t,v=>n.eger(v.touches[0].clientX,v.touches[0].clientY),{passive:true});
  for(const t of['touchend','touchcancel'])e.addEventListener(t,()=>n.elment(),{passive:true});
}
if(N&&mozog)new IntersectionObserver((l,io)=>{
  if(!l[0].isIntersecting)return;io.disconnect();
  try{Z=nyito($('canvas',za),{sotet:sotet(),lagy:lenis?0:70,cim:$('h2',za),logo:$('.logo'),szoveg:[$('.gomb',za),$('.apro',za)]})}catch(e){console.warn(e)}
  if(!Z){za.classList.add('allo');return}
  Z.keszul().catch(()=>za.classList.add('allo'));halad();lampa(za,Z);
},{rootMargin:'200% 0px'}).observe(za);
new ResizeObserver(()=>{zaT=za.getBoundingClientRect().top+scrollY;halad()}).observe(document.body);
if(N&&mozog)lampa(ny,N);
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
  if(be)H.elo()?.then(()=>['k','o'].forEach((b,i)=>setTimeout(()=>{H.le(b,.8);setTimeout(()=>H.fel(b,.7),95)},120+i*190)));     // az első bekapcsoláskor megvárja a hangmintát
});
H.figyel(sz=>hg.classList.toggle('var',!sz));
H.leut(ero=>hullam.forEach((h,i)=>mozog&&h.animate([{transform:'none'},{transform:`scale(${1+(.10+.09*i)*Math.min(1,ero+.3)})`,offset:.25},{transform:'none'}],{duration:260+i*70,easing:'cubic-bezier(.2,.7,.2,1)'})));

/* sötét és világos: a fejléc jele, vagy a 2-es billentyű */
const vg=$('.valto');
function temaKi(){vg.setAttribute('aria-pressed',sotet());$('meta[name=theme-color]').content=sotet()?'#09090a':'#f4f4f2'}
async function tema(){
  const r=$('i',vg).getBoundingClientRect(),uj=sotet()?'vilagos':'sotet';
  html.style.setProperty('--vx',r.left+r.width/2+'px');html.style.setProperty('--vy',r.top+r.height/2+'px');
  const valt=async()=>{html.dataset.tema=uj;temaKi();fejlec();N?.tema(uj==='sotet');Z?.tema(uj==='sotet');await domborok()};
  eltesz('tema',uj);
  if(document.startViewTransition&&mozog)document.startViewTransition(valt).ready.catch(()=>{});else valt();
}
vg.addEventListener('click',tema);temaKi();

/* fejléc: a nyitó után lebegő sáv */
const fej=$('.fej'),vilagos=$('.reszletek'),fal=$('.ketten');
function fejlec(){
  // a világos szakasz fölött a sáv is világos, amíg a fotó köre be nem takarja
  fej.classList.toggle('vil',sotet()&&vilagos.getBoundingClientRect().top<38&&fal.getBoundingClientRect().top>-innerHeight*(sda?.42:-.05));
  fej.classList.toggle('lent',scrollY>(html.classList.contains('sima')?innerHeight*.8:nyH*1.02));
}
addEventListener('scroll',()=>{halad();if(mozog&&allokep.matches)lepes();fejlec()},{passive:true});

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
  setTimeout(()=>{if(!nyitott){N?.allj(false);Z?.allj(false)}},800);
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
  // a nyitó fölött a legtisztább az üveg, szöveg és fotó fölött jobban visszafogja a hátteret, hogy olvasható maradjon
  p.classList.toggle('kepen',scrollY>innerHeight*.5);
  N?.allj(true);Z?.allj(true);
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
  const jel=$('[role=status]',kontakt);jel.textContent=jel.dataset.szoveg;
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
/* így épül fel: csak akkor töltődik le, amikor már közel járnak a gombjához */
const eg=$('.epito .gomb');
new IntersectionObserver((l,io)=>{
  if(!l[0].isIntersecting)return;io.disconnect();
  import('./epul.js').then(m=>m.epul(eg,{nyito,mozog,hang:(k,e)=>halk(k,e),
    elore(){lenis?.stop();N?.allj(true);Z?.allj(true)},utana(){lenis?.start();N?.allj(false);Z?.allj(false)}})).catch(e=>{console.warn(e);eg.parentElement.hidden=true});
},{rootMargin:'150% 0px'}).observe(eg);
/* a négy lépés egyszer sorban felvillan, a végén a 2-es marad világos */
if(finom){
  const li=$$('.gombok li'),vilagit=n=>li.forEach((e,i)=>{e.classList.toggle('akt',i===n);e.classList.toggle('le',i===n)});
  if(!mozog)li[1].classList.add('akt');
  else new IntersectionObserver((l,io)=>{if(!l[0].isIntersecting)return;io.disconnect();[0,1,2,3,1].forEach((n,k)=>setTimeout(()=>{const r=li[n].getBoundingClientRect(),x=r.left+r.width/2;vilagit(n);H.le(' ',.5,x);setTimeout(()=>{li[n].classList.remove('le');H.fel(' ',.4,x)},170)},250+k*330))},{threshold:.55}).observe(li[0]);
}

/* a lépések széle ott világít, ahol az egér jár */
if(finom){
  const g=$('.gombok'),li=$$('li',g);
  li.forEach(e=>{e.addEventListener('pointerenter',v=>H.le(' ',.48,v.clientX));e.addEventListener('pointerleave',v=>H.fel(' ',.36,v.clientX));e.addEventListener('pointerdown',v=>H.le('Enter',.85,v.clientX));e.addEventListener('pointerup',v=>H.fel('Enter',.7,v.clientX))});
  $('.menet').addEventListener('pointermove',e=>{
    const r=li.map(x=>x.getBoundingClientRect());
    li.forEach((x,i)=>{x.style.setProperty('--ex',e.clientX-r[i].left+'px');x.style.setProperty('--ey',e.clientY-r[i].top+'px')});
  },{passive:true});
}

let elozo=innerWidth;
function meret(){
  nyH=Math.max(1,ny.offsetHeight-innerHeight*2);zaT=za.getBoundingClientRect().top+scrollY;
  lencse(kg);perem(menu);perem(kontakt);
  halad();fejlec();
}
let ido;
addEventListener('resize',()=>{if(!finom&&innerWidth===elozo)return;elozo=innerWidth;meret();clearTimeout(ido);ido=setTimeout(domborok,250)});
document.fonts.ready.then(meret);
(window.requestIdleCallback||setTimeout)(()=>domborok().then(()=>H.be&&H.elo()),{timeout:1200});
