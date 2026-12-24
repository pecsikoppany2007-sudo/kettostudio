/* A minta: egy kitalált vendéglő kis oldala. Betű, szín, mozgás, hangulat: a látogató állítja, az oldal azonnal átáll.
   Amikor először odaérnek, egyszer magától végigmegy a négyen; az első érintéstől a látogatóé. */
export function minta(sz,{mozog,H,rezeg}){
  const $=(s,e=sz)=>e.querySelector(s),$$=(s,e=sz)=>[...e.querySelectorAll(s)];
  const m=$('.minta'),li=$$('.valaszt li'),cim=$('.mcim'),kep=$('.mkep'),alj=$('.malj>div'),fej=$('.mfej');
  cim.innerHTML=[...cim.textContent].map(b=>b===' '?' ':`<span class="b">${b}</span>`).join('');
  const betuk=$$('.b',cim),KI='cubic-bezier(.19,1,.22,1)',SIMA='cubic-bezier(.45,0,.1,1)';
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
  for(const t of['pointerdown','keydown','focusin'])$('.valaszt').addEventListener(t,vege,{passive:true});
  li.forEach((e,i)=>$('.nyito-gomb',e).addEventListener('click',()=>nyit(i)));
  $$('[data-o]').forEach(b=>b.addEventListener('click',()=>{beallit(b.dataset.o,b.dataset.v,true);rezeg()}));
  new IntersectionObserver(([e])=>{
    if(e.isIntersecting){if(!kesz&&!document.hidden)bemutat()}
    else H.hatter(false);
  },{threshold:.6}).observe(m);
}
