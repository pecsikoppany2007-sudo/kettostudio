/* A minta: egy kitalált vendéglő kis oldala. A látogató beírja a saját helye nevét, és onnantól az övé.
   Betű, szín, mozgás, hangulat: ő állítja, az oldal azonnal átáll. A név csak a böngészőben él, sehová nem kerül.
   Amikor először odaérnek, egyszer magától végigmegy a négyen; az első érintéstől a látogatóé. */
export function minta(sz,{mozog,H,rezeg}){
  const $=(s,e=sz)=>e.querySelector(s),$$=(s,e=sz)=>[...e.querySelectorAll(s)];
  const m=$('.minta'),li=$$('.valaszt li'),cim=$('.mcim'),kep=$('.mkep'),alj=$('.malj>div'),fej=$('.mfej');
  const mezo=$('.neve input'),ALAP=mezo.placeholder,CIMKE=m.getAttribute('aria-label');
  let betuk=[];
  /* a név a címben és a fejlécben; ha hosszabb, a cím épp annyival lesz kisebb, hogy kiférjen */
  function nevez(){
    const s=mezo.value.replace(/\s+/g,' ').trim()||ALAP;
    cim.replaceChildren(...[...(/[.!?]$/.test(s)?s:s+'.')].map(b=>{if(b===' ')return b;const e=document.createElement('span');e.className='b';e.textContent=b;return e}));
    betuk=$$('.b',cim);$('b',fej).textContent=s;fej.classList.toggle('hosszu',s.length>11);m.setAttribute('aria-label',CIMKE.replace(ALAP,s));
    fer();
  }
  function fer(){
    m.style.setProperty('--fer',1);
    const all=getComputedStyle(alj.parentElement).display==='flex',hely=(all?m.clientWidth*.985-36:m.clientWidth*.555),w=cim.scrollWidth;
    if(w>hely)m.style.setProperty('--fer',(hely/w).toFixed(4));
  }
  const KI='cubic-bezier(.19,1,.22,1)',SIMA='cubic-bezier(.45,0,.1,1)';
  function nyit(i){li.forEach((e,k)=>{e.classList.toggle('akt',k===i);$('.nyito-gomb',e).setAttribute('aria-expanded',k===i)})}
  /* a mozgás megmutatja magát: az oldal úgy érkezik meg, ahogy kérték */
  let megy=[];
  const be=(e,k,o)=>megy.push(e.animate(k,{fill:'backwards',...o}));
  function mozdul(v){
    if(!mozog)return;
    megy.forEach(a=>a.cancel());megy=[];
    if(v===0){
      be(kep,[{transform:'scale(1.12)'},{transform:'none'}],{duration:2200,easing:KI});
      be(cim,[{opacity:0,transform:'translateY(38%)'},{opacity:1,transform:'none'}],{duration:1300,delay:180,easing:KI});
      be(alj,[{opacity:0,transform:'translateY(30%)'},{opacity:1,transform:'none'}],{duration:1300,delay:380,easing:KI});
    }else if(v===1){
      be(kep,[{clipPath:'inset(46% 30% 46% 30% round 60px)'},{clipPath:'inset(0% 0% 0% 0% round 0px)'}],{duration:1500,easing:SIMA});
      be(fej,[{opacity:0},{opacity:1}],{duration:700,delay:1000});
      be(cim,[{clipPath:'inset(-20% 100% -30% 0)'},{clipPath:'inset(-20% -5% -30% 0)'}],{duration:1200,delay:520,easing:SIMA});
      be(alj,[{opacity:0},{opacity:1}],{duration:900,delay:1150});
    }else{
      be(kep,[{opacity:0},{opacity:1}],{duration:900});
      betuk.forEach((b,i)=>be(b,[{opacity:0,transform:'translateY(-42%)'},{opacity:1,transform:'none'}],{duration:520,delay:260+i*85,easing:KI}));
      be(alj,[{opacity:0},{opacity:1}],{duration:800,delay:420+betuk.length*85});
    }
  }
  function beallit(o,v,kezzel){
    m.dataset[o]=v;
    $$(`[data-o="${o}"]`).forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===String(v)));
    if(o==='mozgas')mozdul(+v);
    if(o==='betu')requestAnimationFrame(fer);
    if(o==='betu'&&mozog)cim.animate([{opacity:0,transform:'translateY(14%)'},{opacity:1,transform:'none'}],{duration:700,easing:KI});
    if(o==='hangulat')H.hatter(!!kezzel&&+v===1&&H.szol);
  }
  /* a bemutató: négy lépés, aztán megáll */
  let orak=[],kesz=!mozog;
  const vege=()=>{kesz=true;orak.forEach(clearTimeout);orak=[]};
  function bemutat(){
    kesz=true;
    orak=[[1500,()=>beallit('betu',1)],[3100,()=>beallit('betu',2)],[4700,()=>nyit(1)],[5500,()=>beallit('szin',2)],[7100,()=>beallit('szin',3)],
      [8700,()=>nyit(2)],[9500,()=>beallit('mozgas',1)],[12300,()=>nyit(3)],[13200,()=>beallit('hangulat',1)]].map(([t,f])=>setTimeout(f,t));
  }
  for(const t of['pointerdown','keydown','focusin'])$('.bal').addEventListener(t,vege,{passive:true});
  mezo.addEventListener('input',nevez);
  mezo.addEventListener('keydown',e=>{if(e.key==='Enter')mezo.blur()});
  m.addEventListener('click',e=>{if(e.target.closest('.mcim,.mfej b'))mezo.focus({preventScroll:true})});
  document.fonts.addEventListener?.('loadingdone',fer);new ResizeObserver(fer).observe(m);nevez();
  li.forEach((e,i)=>$('.nyito-gomb',e).addEventListener('click',()=>nyit(i)));
  $$('[data-o]').forEach(b=>b.addEventListener('click',()=>{beallit(b.dataset.o,b.dataset.v,true);rezeg()}));
  new IntersectionObserver(([e])=>{
    if(e.isIntersecting){if(!kesz&&!document.hidden)bemutat()}
    else H.hatter(false);
  },{threshold:.6}).observe(m);
}
