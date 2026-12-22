import Lenis from './lenis.mjs';
import {nyito} from './nyito.js';
import {dombor} from './dombor.js';
import {nevfal} from './nevfal.js';
import {lencse,perem} from './uveg.js';
import {hang} from './hang.js';
import {felirat} from './felirat.js';

const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const html=document.documentElement,mozog=html.classList.contains('mozog'),sda=html.classList.contains('sda');
const finom=matchMedia('(hover:hover) and (pointer:fine)').matches;
const safari=/^((?!chrome|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent);
const eltesz=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};

let lenis;
if(mozog&&finom&&!safari){
  lenis=new Lenis({lerp:.085,wheelMultiplier:.9});
  const kor=t=>{lenis.raf(t);requestAnimationFrame(kor)};
  requestAnimationFrame(kor);
}
const ugrik=(hova,azonnal=true)=>lenis?lenis.scrollTo(hova,{immediate:azonnal,force:true,duration:1.6}):scrollTo({top:hova,behavior:azonnal||!mozog?'instant':'smooth'});

/* szavakra bontás, a vastag szavak vastagok maradnak */
function szavak(e){
  let i=0;
  const jar=n=>{
    for(const g of [...n.childNodes]){
      if(g.nodeType===1){if(g.tagName!=='BR')jar(g);continue}
      if(g.nodeType!==3||!g.data.trim())continue;
      const f=document.createDocumentFragment();
      for(const w of g.data.split(/(\s+)/)){
        if(!w)continue;
        if(!w.trim()){f.append(' ');continue}
        const k=document.createElement('span'),b=document.createElement('span');
        k.className='so';b.textContent=w;b.style.setProperty('--i',i++);k.append(b);f.append(k);
      }
      g.replaceWith(f);
    }
  };
  jar(e);
}
if(mozog){
  $$('.sorok').forEach(szavak);
  const io=new IntersectionObserver(l=>l.forEach(x=>{if(x.isIntersecting){x.target.classList.add('be');io.unobserve(x.target)}}),{rootMargin:'0px 0px -13%'});
  document.fonts.ready.then(()=>$$('.sorok').forEach(e=>io.observe(e)));
}

const sotet=()=>html.dataset.tema==='sotet';
const domborok=()=>dombor($$('.dombor'),sotet());

/* hang: minden, ami lenyomódik, meg is szólal */
const H=hang();
const halk=(k,ero,x=innerWidth/2)=>{H.le(k,ero,x);setTimeout(()=>H.fel(k,ero*.8,x),85)};                    // görgetésre: egy óvatos leütés
const rezeg=()=>{if(H.be&&!finom)navigator.vibrate?.(7)};

/* nyitó */
const ny=$('.nyito'),vaszon=$('canvas',ny);
const jel=$('.jel',ny);                                                    // a név a szóköz-billentyűn áll, vele együtt süllyed
let N=null,elsoTap=true;                                                    // telefonon az első koppintásra a billentyűzet hanggal is leírja a nevet
try{N=nyito(vaszon,{forma:'cso',sotet:sotet(),mozog,szokoz:n=>{jel.style.scale=n},leut:(k,le,ero,x)=>{const e=ny.classList.contains('gepel')?.86:ero>1?1:ero*.72;le?H.le(k,e,x):H.fel(k,e,x)}})}catch(e){console.warn(e)}
/* nyitás: üres felületen a kurzor vár, a lenyomott billentyűk derengenek fel, és egy régi terminál betűivel leírják a nevet;
   a felirat átfolyik a logóba, közben lágyan előjön a kép.
   Nem zár el semmit: görgetésre, kattintásra vagy billentyűre azonnal kivilágosodik. */
const FL=felirat(jel),UTEM=[0,170,320,420,600,840,970,1100,1240,1360,1510].map(t=>t+420),SZAKIT=['wheel','touchmove','pointerdown','keydown'];
const latszik=()=>{clearTimeout(html.ora);html.classList.remove('indul')};
function kiirva(e){
  SZAKIT.forEach(t=>removeEventListener(t,kiirva));
  if(e)FL.vege();
  N.kivilagosodik(e?500:1900);
  ny.classList.remove('gepel');latszik();
}
function gepel(){
  clearTimeout(html.ora);
  FL.leir({utem:UTEM,gomb:b=>N.gomb(b,.7,150),alakul:()=>setTimeout(()=>N.kivilagosodik(1900),160),kesz:kiirva});
  SZAKIT.forEach(t=>addEventListener(t,kiirva,{passive:true}));
}
/* ugyanez még egyszer, már a világos billentyűzeten, hanggal */
function ujra(){
  if(nyitott||!N||!mozog||scrollY>innerHeight*.3){'ketto'.split('').forEach((b,i)=>setTimeout(()=>{H.le(b,.8);setTimeout(()=>H.fel(b,.7),95)},UTEM[i]-300));return}
  FL.leir({utem:UTEM.map(t=>t-60),gomb:b=>H.be?N.gomb(b,1,130):FL.vege()});
}
if(N){
  const ir=()=>html.classList.contains('indul')&&scrollY<60;
  if(ir())ny.classList.add('gepel');
  Promise.all([N.kesz,document.fonts.load('700 100px Unique','kettostudio')]).then(async()=>{
    if(!ir()){ny.classList.add('kesz');return kiirva()}
    N.sotetbol();ny.classList.add('kesz');jel.classList.add('ir');
    if(document.hidden)await new Promise(r=>document.addEventListener('visibilitychange',r,{once:true}));      // háttérben nyílt lapon megvárja, hogy lássák
    if(H.be)await Promise.race([H.elo(),new Promise(r=>setTimeout(r,350))]);                             // ahol a böngésző engedi, a gépelés is szól
    gepel();
  }).catch(e=>{console.warn(e);latszik();ny.classList.remove('gepel');ny.classList.add('kep')});
}else latszik();
if(!N)ny.classList.add('kep');
let nyH=1;
const halad=()=>{const p=sda?Math.min(1,Math.max(0,scrollY/nyH))*.58:0;ny.classList.toggle('mely',p>.12);N?.halad(p)};
if(N){
  ny.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){const k=N.eger(e.clientX,e.clientY);vaszon.style.cursor=k===' '?'pointer':''}},{passive:true});
  // egérrel a gomb a lenyomás pillanatában megy le, a műveletet a felengedés indítja
  if(finom){
    ny.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&!e.button)N.kattan(e.clientX,e.clientY)},{passive:true});
    ny.addEventListener('pointerup',e=>{const k=e.pointerType==='mouse'&&!e.button&&N.itt(e.clientX,e.clientY);if(k)H.fel(k,.8,e.clientX)},{passive:true});
  }
  ny.addEventListener('click',e=>{const eger=finom&&e.pointerType!=='touch',k=eger?N.itt(e.clientX,e.clientY):N.kattan(e.clientX,e.clientY);if(k&&!eger)rezeg();if(k===' ')ugrik(helye($('#mit')),false);else if(k==='2')tema();else if(!eger&&H.be&&elsoTap){elsoTap=false;setTimeout(ujra,420)}});
  ny.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')N.elment()});
  // telefonon az ujj alatt derengenek fel a gombok, görgetés közben is
  if(!finom){
    ny.addEventListener('pointerdown',e=>N.eger(e.clientX,e.clientY,false),{passive:true});
    ny.addEventListener('touchmove',e=>N.eger(e.touches[0].clientX,e.touches[0].clientY,false),{passive:true});
  }
}
addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||/INPUT|TEXTAREA/.test(e.target.tagName))return;
  if(scrollY<innerHeight*.5&&e.key.length===1)N?.gomb(e.key);
  if(e.key==='2'&&!e.repeat)tema();
});

/* gombok, linkek és a nagy billentyűk: lenyomva koppan, felengedve visszajön; az űrlapban gépelve halkan minden leütés szól */
{
  let lent=null;
  const VAN='button,a,form label,.kepek';
  addEventListener('pointerdown',e=>{if(e.button||e.pointerType!=='mouse')return;const g=e.target.closest?.(VAN);if(g){lent=g;H.le(g.textContent.trim().slice(0,9)||'g',.8,e.clientX)}},{passive:true});
  addEventListener('pointerup',e=>{if(lent)H.fel('g',.7,e.clientX);lent=null},{passive:true});
  addEventListener('click',e=>{if(e.pointerType==='touch'&&e.target.closest?.(VAN)){H.le('g',.8,e.clientX);setTimeout(()=>H.fel('g',.6,e.clientX),90);rezeg()}});
  const mezo=e=>/INPUT|TEXTAREA/.test(e.target.tagName)&&e.target.type!=='radio'&&!e.metaKey&&!e.ctrlKey&&finom,hol=e=>{const r=e.target.getBoundingClientRect();return r.left+r.width/2};
  addEventListener('keydown',e=>{if(mezo(e)&&!e.repeat)H.le(e.key,.66,hol(e))});
  addEventListener('keyup',e=>{if(mezo(e))H.fel(e.key,.6,hol(e))});
}
/* a hangszóró: áthúzva néma; amíg a böngésző még nem engedett hangot, az első koppintás nem némít, hanem elindít.
   Bekapcsolva a billentyűzet leírja a nevet, most már hanggal; minden leütésre a jel hullámai is megmozdulnak. */
const hg=$('.hanggomb'),hullam=$$('.hu',hg);
const hangKi=()=>hg.setAttribute('aria-pressed',H.be);
hangKi();
let vart=false;
hg.addEventListener('pointerdown',()=>{vart=H.be&&!H.szol},{capture:true,passive:true});
hg.addEventListener('click',()=>{
  const be=vart||H.valt();vart=false;hangKi();
  if(be){elsoTap=false;ujra()}else FL.vege();
});
H.figyel(sz=>hg.classList.toggle('var',!sz));
H.leut(ero=>hullam.forEach((h,i)=>mozog&&h.animate([{transform:'none'},{transform:`scale(${1+(.10+.09*i)*Math.min(1,ero+.3)})`,offset:.25},{transform:'none'}],{duration:260+i*70,easing:'cubic-bezier(.2,.7,.2,1)'})));

/* sötét és világos: a fejléc jele, vagy a 2-es billentyű */
const vg=$('.valto');
function temaKi(){vg.setAttribute('aria-pressed',sotet());$('meta[name=theme-color]').content=sotet()?'#09090a':'#f4f4f2'}
async function tema(){
  const r=$('i',vg).getBoundingClientRect(),uj=sotet()?'vilagos':'sotet';
  html.style.setProperty('--vx',r.left+r.width/2+'px');html.style.setProperty('--vy',r.top+r.height/2+'px');
  const valt=async most=>{html.dataset.tema=uj;temaKi();N?.tema(uj==='sotet',most);F?.tema(uj==='sotet');await domborok()};
  eltesz('tema',uj);
  if(document.startViewTransition&&mozog)document.startViewTransition(()=>valt(true));else valt(false);
}
vg.addEventListener('click',tema);temaKi();

/* névfal: a lámpa görgetésre végigmegy a néven */
const fal=$('.fal');
let F=null;
try{F=nevfal($('canvas',fal),{sotet:sotet(),mozog,jel:({x,y,m,all})=>{const e=$('.tm',fal);e.classList.toggle('all',all);e.style.cssText=`left:${x}px;top:${y}px;font-size:${m}px`}})}catch(e){console.warn(e)}
if(!F)fal.classList.add('kep');
const falon=()=>{if(!F)return;const r=fal.getBoundingClientRect();if(r.bottom<-50||r.top>innerHeight*1.2)return;F.halad(sda?(innerHeight*.45-r.top)/(r.height-innerHeight*.75):.8)};
if(F&&finom&&mozog){fal.addEventListener('pointermove',e=>{const r=$('.pin',fal).getBoundingClientRect();F.eger(e.clientX,e.clientY-r.top)},{passive:true});fal.addEventListener('pointerleave',()=>F.elment())}
if(F&&!finom&&mozog){                                                                                     // telefonon a lámpa az ujjat követi
  const kov=e=>{const r=$('.pin',fal).getBoundingClientRect(),u=e.touches[0];F.eger(u.clientX,u.clientY-r.top)};
  for(const t of['touchstart','touchmove'])fal.addEventListener(t,kov,{passive:true});
  for(const t of['touchend','touchcancel'])fal.addEventListener(t,()=>F.elment(),{passive:true});
}

/* fejléc: lent üvegcsík, lefelé görgetve a névből 2 lesz */
const fej=$('.fej');
let y=scrollY,irany=0;
function fejlec(){
  const uj=scrollY,d=uj-y,h=sda?nyH*1.02:innerHeight*.8;
  if(Math.abs(d)>3){irany=d>0?1:-1;y=uj}
  fej.classList.toggle('lent',uj>h);
  fej.classList.toggle('tomor',uj>innerHeight*.3&&irany>0);
}
addEventListener('scroll',()=>{halad();if(mozog&&allokep.matches)lepes();sorLepes();falon();fejlec();ebred()},{passive:true});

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
  return(c.id==='mit'?$(allokep.matches?'.keret':'.lista',c):$('.nagy',c)).getBoundingClientRect().top+scrollY-innerHeight*(c.id==='mit'?.13:.2);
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

/* munkák: egérre vagy koppintásra a másik kép, a keret kerekre simul */
for(const k of $$('.kepek')){
  const all=v=>k.dataset.k=v;
  if(finom){k.addEventListener('pointerenter',()=>all(1));k.addEventListener('pointerleave',()=>all(0))}
  k.addEventListener('click',e=>{if(!finom||e.detail===0)all(k.dataset.k==='1'?0:1)});
}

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
if(!finom&&mozog){kozepen($$('.gombok li'),()=>halk(' ',.5),'-55% 0px -44%');kozepen($$('.kepek'),i=>halk('jkl'[i],.4))}
/* precizitás: görgetésre sorban szélesednek ki a gombok, egérrel vagy koppintásra az, amelyikre mutatnak; mindig csak a széles él, a többi áll */
const gomb4=$$('.sor li');
const [lBetu,lSzin,lMozgas,lHely]=gomb4,szinKep=$$('img',lSzin),proba=$('.proba'),fut4=[false,false,false,false],ora4=[0,0,0,0];
let szinN=0,sorLat=false;
function vilag(n){if(n===szinN)return;szinKep.forEach((e,i)=>{e.classList.toggle('alatt',i===szinN);e.classList.toggle('fent',i===n)});szinN=n;lSzin.dataset.n=n}
if(!sotet())vilag(1);
const eltolva=[
  be=>{                                                                    // betű: a króm 2-es betűtípusról betűtípusra folyik; mindig egy kész betűnél áll meg
    const v=$$('video',lBetu).find(e=>e.classList.contains(sotet()?'csak-sotet':'csak-vilagos'));
    if(be){$$('video',lBetu).forEach(e=>e!==v&&e.pause());v.onplaying=()=>v.classList.add('fut');v.play().catch(()=>{})}
    else{const t=v.currentTime%1.7;ora4[0]=setTimeout(()=>v.pause(),v.paused||t<.92?0:(1.78-t)*1000)}
  },
  be=>{                                                                    // szín: négy világ egymás után
    const tovabb=()=>{vilag((szinN+1)%4);ora4[1]=setTimeout(tovabb,2300)};
    if(be)ora4[1]=setTimeout(tovabb,1300);
  },
  be=>{                                                                    // mozgás: a gomb egyszer megmutatja, mit tud, utána a látogatóé
    if(be&&!proba.dataset.volt){proba.dataset.volt=1;ora4[2]=setTimeout(()=>{proba.setAttribute('aria-pressed',true);ora4[2]=setTimeout(()=>proba.setAttribute('aria-pressed',false),1500)},1150)}
    else if(!be)proba.setAttribute('aria-pressed',false);
  },
  be=>{                                                                    // hangulat: kattan a kapcsoló, elmegy a nap, és halkan megtelik a hely
    if(be)ora4[3]=setTimeout(()=>{lHely.classList.add('este');const r=lHely.getBoundingClientRect(),x=r.left+r.width/2;if(H.szol){H.le('Enter',.55,x);setTimeout(()=>H.fel('Enter',.4,x),90)}H.hatter(true)},1250);
    else{lHely.classList.remove('este');H.hatter(false)}
  }];
function elet(){
  if(!mozog)return;
  gomb4.forEach((e,i)=>{const be=sorLat&&e.classList.contains('akt')&&!document.hidden;if(be!==fut4[i]){fut4[i]=be;clearTimeout(ora4[i]);eltolva[i](be)}});
}
new IntersectionObserver(l=>{sorLat=l[0].isIntersecting;elet()},{rootMargin:'-12% 0px'}).observe($('.sor'));
document.addEventListener('visibilitychange',elet);
new MutationObserver(()=>{if(fut4[0])eltolva[0](true);if(!fut4[1])vilag(sotet()?0:1)}).observe(html,{attributes:true,attributeFilter:['data-tema']});
for(const t of['pointerdown','pointerup'])proba.addEventListener(t,e=>{e.stopPropagation();if(finom)H[t==='pointerdown'?'le':'fel'](' ',.95,e.clientX)});
proba.addEventListener('click',e=>{clearTimeout(ora4[2]);proba.dataset.volt=1;proba.setAttribute('aria-pressed',proba.getAttribute('aria-pressed')!=='true');if(!finom||e.detail===0){const r=proba.getBoundingClientRect(),x=r.left+r.width/2;H.le(' ',.95,x);setTimeout(()=>H.fel(' ',.6,x),110)}});
let kezben=false,sorHol=[0,2];                                              // telefonon két sor van, mindkettőben egy széles gomb
if(!allokep.matches)gomb4[2].classList.add('akt');
function szeles(i,ero=.44){
  const par=allokep.matches?gomb4:gomb4.slice(i&2,(i&2)+2),e=gomb4[i];
  if(e.classList.contains('akt'))return;
  par.forEach(x=>x.classList.toggle('akt',x===e));
  const r=e.getBoundingClientRect(),x=r.left+r.width/2;
  halk('bzmh'[i],ero,x);elet();
}
function sorLepes(){
  if(!mozog||kezben)return;
  const vh=innerHeight,r=gomb4[0].getBoundingClientRect();
  if(allokep.matches){const q=(vh*.66-r.top)/(r.height+vh*.16);if(q>-.1&&q<1.1){const i=Math.min(3,Math.max(0,Math.floor(q*4)));if(i!==sorHol[0]){sorHol[0]=i;szeles(i)}}}
  else for(const s of[0,1]){const t=s?gomb4[2].getBoundingClientRect().top:r.top,i=s*2+(t+r.height*.5<vh*.5?1:0);if(i!==sorHol[s]&&t<vh&&t>-r.height){sorHol[s]=i;szeles(i)}}
}
if(finom){
  const s=$('.sor');s.addEventListener('pointerenter',()=>kezben=true);s.addEventListener('pointerleave',()=>kezben=false);
  gomb4.forEach((e,i)=>{e.addEventListener('pointerenter',()=>szeles(i,.5));e.addEventListener('pointerdown',v=>{e.classList.add('le');H.le('Enter',.85,v.clientX)})});
  addEventListener('pointerup',v=>{const e=gomb4.find(x=>x.classList.contains('le'));if(e){e.classList.remove('le');H.fel('Enter',.7,v.clientX)}},{passive:true});
}else gomb4.forEach((e,i)=>e.addEventListener('click',()=>{rezeg();szeles(i,.7)}));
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
  halad();falon();fejlec();
}
let ido;
addEventListener('resize',()=>{if(!finom&&innerWidth===elozo)return;elozo=innerWidth;meret();clearTimeout(ido);ido=setTimeout(domborok,250)});
document.fonts.ready.then(meret);
(window.requestIdleCallback||setTimeout)(()=>domborok().then(()=>F?.elo()).then(falon).then(()=>H.be&&H.elo()),{timeout:1200});
