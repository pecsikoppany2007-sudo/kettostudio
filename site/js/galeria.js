/* Képsor: oldalra görgethető, a kártyák a helyükre pattannak. Magától lép tovább, amíg látszik és nem nyúlnak hozzá;
   minden munkánál félúton a második kép jön elő. A szünet gomb megállítja, a pontokkal bárhová lehet ugrani. */
export function galeria(sz,{mozog,hang}){
  const $=s=>sz.querySelector(s),sor=$('.galeria'),li=[...sor.children],pont=[...sz.querySelectorAll('.lapozo div button')],allj=$('.allj');
  const IDO=6400;
  let n=-1,fut=mozog,lat=false,kezdet=0,telt=0,kor=0,var_=0;
  sz.style.setProperty('--ido',IDO+'ms');
  const all=()=>!fut||!lat||document.hidden;
  const hova=i=>li[i].offsetLeft-li[0].offsetLeft;
  const lep=(i,sima=true)=>sor.scrollTo({left:hova(i),behavior:sima&&mozog?'smooth':'instant'});
  function aktiv(i){
    if(i===n)return;
    if(n>=0&&lat)hang(innerWidth/2);
    n=i;telt=0;kezdet=performance.now();
    li.forEach((e,k)=>{e.classList.toggle('akt',k===i);e.classList.remove('masik')});
    pont.forEach((e,k)=>k===i?e.setAttribute('aria-current','true'):e.removeAttribute('aria-current'));
  }
  function ora(t){
    kor=0;
    if(all())return;
    telt+=Math.max(0,Math.min(100,t-kezdet));kezdet=t;
    li[n].classList.toggle('masik',telt>IDO*.55);
    if(telt>=IDO){telt=0;lep((n+1)%li.length)}
    kor=requestAnimationFrame(ora);
  }
  const ALLJ=allj.getAttribute('aria-label');
  function allapot(){
    sz.classList.toggle('fut',fut);sz.classList.toggle('all',fut&&all());
    allj.setAttribute('aria-label',fut?ALLJ:allj.dataset.indit);
    if(!all()&&!kor){kezdet=performance.now();kor=requestAnimationFrame(ora)}
  }
  const megall=()=>{if(fut){fut=false;allapot()}};
  // mindig az az aktív kártya, amelyik a helyén áll
  sor.addEventListener('scroll',()=>{
    if(var_)return;
    var_=requestAnimationFrame(()=>{
      var_=0;const x=sor.scrollLeft;let j=0;
      li.forEach((e,i)=>{if(Math.abs(hova(i)-x)<Math.abs(hova(j)-x))j=i});
      if(x>sor.scrollWidth-sor.clientWidth-4)j=li.length-1;
      aktiv(j);
    });
  },{passive:true});
  for(const t of['pointerdown','touchstart'])sor.addEventListener(t,megall,{passive:true});
  sor.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)&&Math.abs(e.deltaX)>4)megall()},{passive:true});
  sor.addEventListener('keydown',e=>{
    const d={ArrowRight:1,ArrowLeft:-1}[e.key];
    if(d&&e.target===sor){e.preventDefault();megall();lep(Math.max(0,Math.min(li.length-1,n+d)))}
  });
  pont.forEach((e,i)=>e.addEventListener('click',()=>{megall();lep(i)}));
  allj.addEventListener('click',()=>{fut=mozog&&!fut;telt=0;li[n].classList.remove('masik');allapot()});
  new IntersectionObserver(([e])=>{lat=e.intersectionRatio>.55;allapot()},{threshold:[0,.55,.6]}).observe(sor);
  document.addEventListener('visibilitychange',allapot);
  addEventListener('resize',()=>lep(n,false));
  aktiv(0);allapot();
}
