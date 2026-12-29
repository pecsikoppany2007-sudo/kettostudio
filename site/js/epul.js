/* „Így épül fel”: a gomb maga nő üres lappá, és azon felépül ez az oldal: terv, szöveg, kód, képernyők.
   Nem felvétel: a mostani oldal szakaszainak másolata épül, a valódi méreteikkel (ha a látogató beírta a helye nevét, azzal együtt).
   Minden kép egyetlen szám, az idő függvénye (rajzol(t)), ezért bármikor megállítható, és előre-hátra húzható.
   Két egér dolgozik rajta, név nélkül: ketten vagyunk. */
const koz=(t,a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a))),lep=t=>t*t*t*(t*(6*t-15)+10),ki=t=>1-(1-t)**4,ve=(a,b,u)=>a+(b-a)*u;
const lu=(t,a,b)=>lep(koz(t,a,b));
/* a négy rész kezdete és a vége (mp) */
const R={terv:0,szoveg:7.2,kod:13.6,kepernyo:20.8,vege:27},FEJ=[R.terv,R.szoveg,R.kod,R.kepernyo,R.vege];
const HATRA=[.45,1.9],NEV=[12.1,13.3];                                       // a lap hátrébb lép; a név utoljára íródik ki
const en=document.documentElement.lang==='en',KOD=[                                                                  // sor, mettől meddig íródik; ami kész, az a lapon azonnal látszik
  ['body {',14.5,14.8],['  background: #09090a;',14.8,15.7],['}',15.75,15.8],[''],
  [en?'name.material = chrome;':'nev.anyag = krom;',16.6,17.4],[''],[en?'light.sweep(name, 2300);':'feny.vegig(nev, 2300);',18.6,19.5]];
const SOTET=[15.7,16.4],KROM=[17.45,18.5],FENY=[19.55,21.85],HUZ=[22.7,24],VISSZA=[24.6,25.6],TELE=[25.6,26.8];
const kerek=(x,y,w,h,r)=>{r=Math.min(r,w/2,h/2);return`M${x+r} ${y}h${w-2*r}a${r} ${r} 0 0 1 ${r} ${r}v${h-2*r}a${r} ${r} 0 0 1 ${-r} ${r}h${2*r-w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2*r-h}a${r} ${r} 0 0 1 ${r} ${-r}z`};
const NYIL='<svg viewBox="-3 -2 26 26" aria-hidden="true"><path class="ny" d="M1 .8v16.6l3.9-3.6 2.5 5.9 2.7-1.1-2.5-5.8h5.3z"/><path class="hz" d="M.6 10 5.4 5.4v3h9.2v-3l4.8 4.6-4.8 4.6v-3H5.4v3z"/></svg>';

export function epul(gomb,{nyito,mozog,hang=()=>{},elore,utana}){
  const $=(s,e=d)=>e.querySelector(s),$$=(s,e=d)=>[...e.querySelectorAll(s)],F=gomb.dataset;
  const szavak=[...document.querySelectorAll('.lista h3')].map(e=>e.textContent);
  const d=document.createElement('dialog');d.className='epul';d.setAttribute('aria-label',F.cimke);
  d.innerHTML=`<div class="ep-lap" inert aria-hidden="true"><div class="ep-papir"><div class="ep-tobbi"></div></div>
    <div class="ep-elso"><div class="ep-nev"><canvas></canvas><span class="tm">™</span></div><div class="ep-fej"><span></span></div><div class="ep-alap"><p>.</p><a><span>k<i>™</i></span></a></div></div>
    <div class="ep-racs">${'<i></i>'.repeat(12)}</div><div class="ep-vaz"></div><i class="ep-jel"></i><i class="ep-jel"></i></div>
    <div class="ep-kod" aria-hidden="true">${KOD.map(([s])=>`<p><code>${szinez(s)}</code></p>`).join('')}<i class="ep-jel"></i></div>
    <span class="ep-px" aria-hidden="true"></span><i class="ep-eger">${NYIL}</i><i class="ep-eger ep-b">${NYIL}</i>
    <div class="ep-ved"><div role="group" aria-label="${F.cimke}">${szavak.map(s=>`<button type="button"><span>${s}</span><i><b></b></i></button>`).join('')}</div><button type="button" class="ep-allj"><i></i><i></i></button><button type="button" class="ep-zar" aria-label="${F.zar}"><i></i><i></i></button></div><div class="ep-fedo"></div>`;
  const lap=$('.ep-lap'),papir=$('.ep-papir'),tobbi=$('.ep-tobbi'),racs=$('.ep-racs'),elso=$('.ep-elso'),nevd=$('.ep-nev'),fej=$('.ep-fej'),vaz=$('.ep-vaz'),tm=$('.tm'),kod=$('.ep-kod'),px=$('.ep-px'),ved=$('.ep-ved'),fedo=$('.ep-fedo'),allj=$('.ep-allj');
  const jelek=$$('.ep-jel',lap),kjel=$('.ep-jel',kod),kodok=$$('code',kod),egerek=$$('.ep-eger'),vg=$$('.ep-ved [role=group] button'),csik=$$('.ep-ved b');

  /* a szakaszok másolata */
  function masol(){
    const jo=(s,cs)=>{const e=document.querySelector(s).cloneNode(true),k=document.createElement('div');k.className='ep-sz '+cs;k.append(e);return k};
    const m=jo('.nyito .mondat','ep-mondat');m.querySelectorAll('[style]').forEach(e=>e.removeAttribute('style'));m.firstChild.removeAttribute('style');
    tobbi.replaceChildren(m,...['.igeret','.munkak','.reszletek'].map(s=>jo(s,'')),jo('.ketten .ablak','ep-ablak'));
    tobbi.querySelectorAll('canvas,.lapozo,.rejt,.one').forEach(e=>e.remove());
    tobbi.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));
    tobbi.querySelectorAll('.jon,.masik').forEach(e=>e.classList.remove('jon','masik'));
    tobbi.querySelectorAll('.galeria li').forEach((e,i)=>e.classList.toggle('akt',!i));
    tobbi.querySelectorAll('img').forEach(e=>e.loading='eager');
    fej.replaceChildren(document.createElement('span'),...['.fej .kapszula','.fej .jobbra'].map(s=>document.querySelector(s).cloneNode(true)));
    fej.querySelectorAll('mask').forEach((e,i)=>{e.id='ep-m'+i;e.nextElementSibling.setAttribute('mask',`url(#ep-m${i})`)});
  }

  /* minden réteg helye a valódi méretben, és hogy mikor ki teszi le */
  let W=0,H=0,SH=0,tel=false,E=null,nev=null,L=[],feladat=[[],[]],iras=[[],[]],kamY=null,esemeny=[],S1=.5,S2=.56,CX=0,PY=0;
  const DT=1/60;
  function merj(){
    W=d.clientWidth;H=d.clientHeight;tel=W<761;papir.style.display=vaz.style.display=racs.style.display='';S1=tel?.6:Math.min(.5,H*.62/900);S2=tel?.5:.56;CX=tel?W/2:W*.665;PY=H*(tel?.6:.5);
    lap.style.cssText=`width:${W}px;transform:none`;elso.style.cssText=`width:${W}px;height:${H}px;left:0;top:0`;nevd.style.width=W+'px';nevd.style.height=H+'px';d.classList.add('mer');
    const o=lap.getBoundingClientRect(),hely=r=>({x:r.left-o.left,y:r.top-o.top,w:r.width,h:r.height});
    SH=papir.offsetHeight;
    E?.ujramer();nev=E?.nev();
    L=[];vaz.replaceChildren();
    const uj=(tip,el,r,sz,o={})=>{if(r.w<5||r.h<5||r.x+r.w<8||r.x>W-8)return;const l={tip,el,r,sz,rad:parseFloat(getComputedStyle(el).borderTopLeftRadius)||0,v:[],k:-1,q:-1,...o};L.push(l);return l};
    const sorok=el=>{const g=document.createRange();g.selectNodeContents(el);const s=[];for(const r of g.getClientRects()){if(r.width<2)continue;const u=s.at(-1);if(u&&Math.abs(u.bottom-r.bottom)<r.height*.4){u.left=Math.min(u.left,r.left);u.right=Math.max(u.right,r.right)}else s.push({left:r.left,right:r.right,top:r.top,bottom:r.bottom})}
      return s.map(r=>({x:r.left-o.left,y:r.top-o.top,w:r.right-r.left,h:r.bottom-r.top}))};
    const lat=e=>{for(let x=e;x!==tobbi;x=x.parentElement){const c=getComputedStyle(x);if(c.display==='none'||c.opacity==='0')return false}return true};
    [...tobbi.children].forEach((sz,i)=>{
      const mind=(s,f)=>sz.querySelectorAll(s).forEach(e=>lat(e)&&f(e));
      mind('.szinpad',e=>uj('doboz',e,hely(e.getBoundingClientRect()),i,{fo:true}));
      mind('.valaszt li',e=>getComputedStyle(e).display!=='contents'&&uj('doboz',e,hely(e.getBoundingClientRect()),i));
      mind('.minta',e=>uj('doboz',e,hely(e.getBoundingClientRect()),i,{fo:true}));
      mind(tel?'.galeria figure':'.galeria li',e=>{const k=tel?e.querySelector('picture'):e;uj('kep',k,hely(k.getBoundingClientRect()),i,{fo:true})});
      mind('.mkep',e=>uj('kep',e,hely(e.getBoundingClientRect()),i));
      mind('.ablak',e=>uj('kep',e,hely(e.getBoundingClientRect()),i,{fo:true}));
      mind('.gomb,.neve,.nyito-gomb,.opcio button,.mgomb',e=>uj('elem',e,hely(e.getBoundingClientRect()),i));
      mind('h1,h2,p:not(.mcim):not(.msz),figcaption,.mcim,.msz span,.mfej>*',e=>{const s=sorok(e).filter(r=>r.x<W-4&&r.x+r.w>4);if(s.length)uj('szoveg',e,hely(e.getBoundingClientRect()),i,{sorok:s,fo:/^H/.test(e.tagName)||e.classList.contains('t48'),hossz:e.textContent.trim().length})});
    });
    const nr=nev||{x:W/2,y:H/2,w:W*.86,h:W*.28};
    L.push({tip:'nev',r:{x:nr.x-nr.w/2,y:nr.y-nr.h/2,w:nr.w,h:nr.h},sz:-1,fo:true,rad:0,v:[],k:-1,q:-1});
    fej.querySelectorAll('.kapszula,.jobbra>*').forEach(e=>{const r=hely(e.getBoundingClientRect());L.push({tip:'fej',el:e,r,sz:-1,rad:e.matches('.kapszula')?23:8,v:[],k:-1,q:-1})});
    d.classList.remove('mer');
    for(const l of L)if(!l.el?.matches('.nyito-gomb'))for(const r of l.sorok||[l.r]){                     // a lenyíló sorok gombja a dobozával egy
      const v=document.createElement('i'),p=l.sorok?r.h*.2:0;v.className=l.tip==='kep'?'kep':l.tip==='doboz'?'doboz':'';
      v.style.cssText=`left:${r.x}px;top:${r.y+p}px;width:${r.w}px;height:${r.h-2*p}px`;v.rad=l.sorok?3:l.rad;
      if(l.fo&&!l.sorok&&r.w>W*.28&&r.h>90){const s=document.createElement('span');s.textContent=`${Math.round(r.w)} × ${Math.round(r.h)}`;s.style.fontSize=(tel?15:17)/S1+'px';v.append(s)}
      vaz.append(v);l.v.push(v);
    }
    utemez();
  }

  function utemez(){
    const kozY=l=>l.r.y+l.r.h/2,fo=L.filter(l=>l.fo).sort((a,b)=>a.r.y-b.r.y||a.r.x-b.r.x);
    feladat=[[],[]];iras=[[],[]];esemeny=[];const veg=[0,0];let e=0;
    // terv: a két egér felváltva húzza ki a nagy részeket, fentről lefelé
    fo.forEach((l,i)=>{const m=i%2,b=.34+.3*Math.min(1,Math.hypot(l.r.w,l.r.h)/W),a=Math.max(e+.2,veg[m]+.3);l.m=m;l.a=a;l.b=b;veg[m]=a+b;e=a});
    const k0=2.05,k1=R.szoveg-.35,n=Math.max(...veg),q=(k1-k0)/n;
    for(const l of fo){l.a=k0+l.a*q;l.b*=q;const{x,y,w,h}=l.r,[c,r]=[Math.max(6,x),Math.min(W-6,x+w)];feladat[l.m].push({t0:l.a,t1:l.a+l.b,p:u=>[ve(c,r,lep(u)),ve(y,y+h,lep(u))]});esemeny.push([l.a+l.b,' ',.22])}
    // a kicsik a mellettük lévő nagy után, sorban
    const kicsi=L.filter(l=>!l.fo).sort((a,b)=>a.r.y-b.r.y||a.r.x-b.r.x);const db=new Map();
    for(const l of kicsi){const g=fo.filter(f=>f.sz===l.sz).reduce((a,f)=>f.r.y<=l.r.y+8&&(!a||f.a>a.a)?f:a,null)||fo.find(f=>f.sz===l.sz)||fo[0],i=db.get(g)||0;db.set(g,i+1);l.a=g.a+g.b+.06+i*.05;l.b=.32}
    // szöveg: alulról visszafelé, szakaszonként; két helyen írnak, a képeket az egyik egér teszi be
    const sz=[...new Set(L.filter(l=>l.sz>=0).map(l=>l.sz))].sort((a,b)=>b-a),pont=[];let t=0;
    for(const i of sz){
      const ide=L.filter(l=>l.sz===i).sort((a,b)=>a.r.y-b.r.y),s=[t+.18,t+.3];let kp=t+.1,el=0;
      for(const l of ide){
        if(l.tip==='doboz'){l.c=t;l.d=.4}
        else if(l.tip==='kep'){l.c=kp;l.d=.95;kp+=.42}
        else if(l.tip==='elem'){l.c=t+.35+el*.05;l.d=.35;el++}
        else{const m=s[0]<=s[1]?0:1;l.c=s[m];l.d=Math.min(.85,.16+l.hossz*.011);s[m]+=l.d+.07;l.ir=m}
      }
      const veg=Math.max(...s,...ide.map(l=>l.c+l.d*.7));pont.push([t,veg,Math.min(...ide.map(l=>l.r.y)),Math.max(...ide.map(l=>l.r.y+l.r.h))]);t+=(veg-t)*.86;
    }
    const z0=R.szoveg+.35,zq=(NEV[0]-.15-z0)/pont.at(-1)[1];
    for(const l of L)if(l.sz>=0){l.c=z0+l.c*zq;l.d*=zq;
      if(l.ir!=null){iras[l.ir].push(l);for(let i=0;i<l.d/.12;i++)esemeny.push([l.c+i*.12,'asdfjkl'[(i*3+l.hossz)%7],.16])}
      if(l.tip==='kep'){const b=Math.max(0,l.r.x),j=Math.min(W,l.r.x+l.r.w),p=l.p=[(b+j)/2,l.r.y+l.r.h/2];l.n=Math.min(j-b,l.r.h)*.3;feladat[0].push({t0:l.c-.06,t1:l.c+.1,p:()=>p});esemeny.push([l.c,'k',.3])}}
    feladat[0].sort((a,b)=>a.t0-b.t0);
    L.filter(l=>l.tip==='fej').forEach((l,i)=>{l.c=NEV[0]-.3+i*.1;l.d=.4});
    // a kamera a munkát követi; az útja előre ki van simítva
    const s=S1,g=H*.1,le=y=>Math.max(H*.86-SH*s,Math.min(g,H*.46-y*s)),P=[[0,g],[2,g],...fo.map(l=>[l.a+l.b*.5,le(kozY(l))]),...pont.map(([a,b,y,z])=>[z0+(a+b)/2*zq,le((y+z)/2)]),[NEV[0]-.35,g],[99,g]].sort((a,b)=>a[0]-b[0]);
    const N=Math.ceil((R.kod+1)/DT);let Y=new Float32Array(N);for(let i=0,j=0;i<N;i++){const t=i*DT;while(P[j+1][0]<=t)j++;Y[i]=ve(P[j][1],P[j+1][1],koz(t,P[j][0],P[j+1][0]))}
    for(let k=0;k<3;k++){const V=new Float32Array(N),r=24;let o=0;for(let i=-r;i<=r;i++)o+=Y[Math.max(0,i)];for(let i=0;i<N;i++){V[i]=o/(2*r+1);o+=Y[Math.min(N-1,i+r+1)]-Y[Math.max(0,i-r)]}Y=V}
    kamY=Y;
    // a név és a kód betűi egyenként szólnak
    for(let i=0;i<11;i++)esemeny.push([ve(...NEV,i/11),'kettostudio'[i],.45]);
    for(const[s,a,b]of KOD)for(let i=0;i<s.length;i++)if(s[i]!==' ')esemeny.push([ve(a,b,i/s.length),s[i],.4]);
    // képernyők: ketten fogják meg a lap két szélét
    for(const m of[0,1]){const szel=()=>{const p=panel(ido);return['k',p.cx+(m?1:-1)*p.w/2*p.s,p.py+p.h*p.s*.06]};feladat[m].push({t0:HUZ[0]-.15,t1:VISSZA[1]+.05,p:szel,huz:true})}
    esemeny.push([HUZ[0]-.05,' ',.4],[VISSZA[1],' ',.4]);esemeny.sort((a,b)=>a[0]-b[0]);
  }

  /* a lap helye: nagyítás, közép, felső él; az első képernyő mérete */
  function panel(t){
    let s,cx,py,w=W,h=H;const y=kamY[Math.min(kamY.length-1,Math.max(0,Math.round(t/DT)))];
    if(t<HATRA[1]){const u=lu(t,...HATRA);s=Math.exp(ve(0,Math.log(S1),u));cx=W/2;py=ve(H/2,y+S1*H/2,u)}
    else{const k=lu(t,R.kod,R.kod+1.15),v=lu(t,R.kepernyo,R.kepernyo+1.3),f=lu(t,...TELE),hz=lu(t,...HUZ)-lu(t,...VISSZA);
      const sk=tel?.5:.66,sh=tel?Math.min(.5,W*.92/1280):.74,vs=ve(sk,sh,hz);
      s=Math.exp(ve(ve(ve(Math.log(S1),Math.log(S2),k),Math.log(vs),v),0,f));
      cx=ve(ve(W/2,CX,k),W/2,v);py=ve(ve(ve(y+S1*H/2,PY,k),H*.46,v),H/2,f);
      if(hz>0){w=ve(W,tel?1280:390,hz);h=ve(H,tel?800:Math.min(H,844),hz)}
    }
    return{s,cx,py,w,h};
  }

  let ido=0;const elozo={};
  const ha=(k,v,f)=>{if(elozo[k]!==v){elozo[k]=v;f(v)}};
  const ut=(l,X,szel)=>{let s='';for(const r of l.sorok){const w=Math.min(r.w,X);if(w<=0)break;const p=r.h*.06,x=r.x-l.r.x,y=r.y-l.r.y;s+=`M${x-2} ${y-p}h${w+(w===r.w?6:2)}v${r.h+2*p}h${-w-(w===r.w?6:2)}z`;X-=r.w;szel.r=r;szel.x=r.x+w}return s};
  function rajzol(t){
    ido=t;const p=panel(t),{s,cx,py,w,h}=p,teto=py-H/2*s;
    lap.style.transform=`translate(${cx-W/2*s}px,${teto}px) scale(${s})`;
    const sar=Math.min(1,(1-s)*6)*14/s;
    // a lap: a terv alatt hosszú, a kódhoz csak az első képernyő marad
    const k=lu(t,R.kod-.1,R.kod+.9),lat=(H-teto)/s+40,m=t<R.kod-.1?SH:ve(Math.min(SH,lat),H,k),van=t<R.kod+.95;
    ha('papir',van,v=>{papir.style.display=v?'':'none';vaz.style.display=racs.style.display=v?'':'none'});
    if(van)papir.style.clipPath=`inset(0 0 ${Math.max(0,SH-m)}px 0 round ${sar}px)`;
    ha('tobbi',+(1-koz(t,R.kod-.1,R.kod+.45)).toFixed(3),v=>tobbi.style.opacity=v);
    ha('racs',+(koz(t,1.8,2.7)-koz(t,R.szoveg+.3,R.szoveg+1.6)).toFixed(3),v=>racs.style.opacity=v);
    // az első képernyő
    const T=lu(t,...SOTET),hz=lu(t,...HUZ)-lu(t,...VISSZA);
    elso.style.width=w+'px';elso.style.height=h+'px';elso.style.left=(W-w)/2+'px';elso.style.top=(H-h)/2+'px';elso.style.borderRadius=ve(sar,tel?14/s:46,hz)+'px';
    nevd.style.transform=`translate(-50%,-50%) scale(${w/W})`;
    ha('T',+T.toFixed(3),T=>{const c=(a,b)=>a.map((x,i)=>Math.round(ve(x,b[i],T))).join();const st=elso.style;
      st.setProperty('--rgb',c([12,12,14],[245,245,247]));st.setProperty('--lap',c([255,255,255],[24,24,27]));st.setProperty('--hat',`rgb(${c([244,244,242],[9,9,10])})`);st.setProperty('--tinta',`rgb(${c([12,12,14],[245,245,247])})`);st.setProperty('--feny',ve(.8,.16,T))});
    // a név: betűnként kiíródik, laposan; a kódtól krómmá domborodik, aztán végigmegy rajta a fény
    const b=t<NEV[0]?0:t>=NEV[1]?11:Math.floor(koz(t,...NEV)*11+1e-6);
    const elo=t>=R.vege-.02&&!fogva,fp=t<=FENY[0]?0:koz(t,...FENY),fe=lep(fp)*.35+fp*fp*(3-2*fp)*.65;
    if(E&&nev){                                                             // két képpontnyi üres széle mindig látszik, hogy az első kirajzolás a mozdulatlan üres lapra essen, ne gépelés közbe
      const v=b>=11?W+99:b?nev.betuk[b-1]:2;ha('nev',v,v=>nevd.firstChild.style.clipPath=v>W?'none':`inset(0 ${W-v}px 0 0)`);
      const G=.036*lu(t,TELE[0],R.vege);ha('allit',elo?'elo':[T,lu(t,...KROM),fe,G].map(x=>x.toFixed(4)).join(),()=>E.allit(elo?null:{T,F:1-lu(t,...KROM),p:fe,G}));
    }
    ha('tm',+(koz(t,NEV[1],NEV[1]+.3)*ve(1,ve(.3,.86,koz(t,FENY[1]-.6,FENY[1])),lu(t,...KROM))).toFixed(3),v=>tm.style.opacity=v);
    // rétegek: előbb a helyük, aztán a tartalmuk
    const veg=[null,null];
    for(const l of L){
      const k=koz(t,l.a,l.a+l.b),q=l.tip==='nev'?koz(t,NEV[0]-.25,NEV[0]):koz(t,l.c,l.c+l.d),u=l.fo?lep(k):ki(k);
      if(k!==l.k||q!==l.q){
        const tart=l.tip==='szoveg'?1-koz(q,0,.25):l.tip==='kep'?+(q<1):1-koz(q,0,.8);
        for(const v of l.v){v.style.visibility=k>0&&tart>0?'visible':'hidden';if(k>0&&tart>0){v.style.opacity=tart*(l.fo?1:k);v.style.clipPath=`inset(0 ${(1-u)*100}% ${l.fo?(1-u)*100:0}% 0 round ${v.rad}px)`;if(v.firstChild)v.firstChild.style.opacity=koz(k,.55,1)*(1-koz(q,0,.2))}}
        l.k=k;
      }
      if(q!==l.q&&l.el){
        const e=l.el;l.q=q;e.classList.toggle('ep-lat',q>0);
        if(l.tip==='kep'){                                                 // a kép az egér alól nyílik ki, körből a saját alakjára; a helye addig látszik körülötte
          const u=lep(q),r=l.r,n=l.n,x=ve(l.p[0]-r.x-n/2,0,u),y=ve(l.p[1]-r.y-n/2,0,u),k=q<1&&kerek(x,y,ve(n,r.w,u),ve(n,r.h,u),ve(n/2,l.rad,u));
          e.style.clipPath=k?`path("${k}")`:'';if(k&&q>0)l.v[0].style.clipPath=`path(evenodd,"${kerek(0,0,r.w,r.h,l.rad)}${k}")`;
        }
        else if(l.tip!=='szoveg')e.style.opacity=q<1?q:'';
      }else l.q=q;
    }
    for(const m of[0,1])for(const l of iras[m]){
      const van=l.q>0&&l.q<1,o=l.q<=0?0:l.q>=1?2:1;
      if(van){const z={},X=l.sorok.reduce((a,r)=>a+r.w,0)*l.q;l.el.style.clipPath=`path("${ut(l,X,z)}")`;if(z.r)veg[m]=[z.x+3,z.r.y+z.r.h*.08,z.r.h*.84]}
      else if(l.o!==o)l.el.style.clipPath='';
      l.o=o;
    }
    // a név végén is ott a jel, amíg íródik
    if(nev&&t>NEV[0]-.3&&t<NEV[1]+.7){const x=b?nev.betuk[Math.min(10,b-1)]:nev.x-nev.w/2;veg[0]=[x+nev.h*.03,nev.y-nev.h*.56,nev.h*1.12];if(t>NEV[1]&&(t*2.2%1)>.55)veg[0]=null}
    jelek.forEach((e,i)=>{const v=veg[i];e.style.visibility=v?'visible':'hidden';if(v)e.style.transform=`translate(${v[0]}px,${v[1]}px) scale(${(v[2]>150?3:2)/s},${v[2]})`});
    // a kód
    const kv=koz(t,R.kod+.7,R.kod+1.1)*(1-koz(t,R.kepernyo,R.kepernyo+.5));ha('kod',+kv.toFixed(3),v=>{kod.style.opacity=v;kod.style.visibility=v?'visible':'hidden'});
    if(kv){let sor=0,n=0;KOD.forEach(([x,a,z],i)=>{const db=a==null?0:Math.floor(koz(t,a,z)*x.length+1e-6);ha('s'+i,db,v=>kodok[i].style.clipPath=`inset(-.2em calc(100% - ${v}ch) -.2em 0)`);if(a!=null&&t>=a-(i?.25:9)){sor=i;n=db}});
      const ir=KOD.some(([,a,z])=>a!=null&&t>=a&&t<z);kjel.style.transform=`translate(${n}ch,calc(${sor}*1lh))`;kjel.style.opacity=ir||t*2.2%1<.55?1:0}
    // a képernyő szélessége
    ha('pxo',+(koz(t,HUZ[0]-.4,HUZ[0])-koz(t,VISSZA[1]-.1,VISSZA[1]+.25)).toFixed(3),v=>px.style.opacity=v);
    if(elozo.pxo){ha('pxt',Math.round(w),v=>px.textContent=v+' px');px.style.transform=`translate(-50%,0) translate(${cx}px,${py+h*s/2+(tel?14:18)}px)`}
    // az egerek
    egerek.forEach((e,m)=>{
      const o=m?koz(t,1.75,2)-koz(t,R.szoveg-.3,R.szoveg)+koz(t,HUZ[0]-1.2,HUZ[0]-.9)-koz(t,VISSZA[1]+.2,VISSZA[1]+.5):koz(t,1.6,1.85)-koz(t,NEV[0]-.5,NEV[0]-.2)+koz(t,HUZ[0]-1.3,HUZ[0]-1)-koz(t,VISSZA[1]+.2,VISSZA[1]+.5);
      ha('eo'+m,+o.toFixed(3),v=>{e.style.opacity=v;e.style.visibility=v?'visible':'hidden'});if(!o)return;
      const F=feladat[m],kep=q=>q[0]==='k'?[q[1],q[2]]:[cx+(q[0]-W/2)*s,teto+q[1]*s];
      let i=F.findIndex(f=>t<f.t1);if(i<0)i=F.length-1;const f=F[i],el=F[i-1];
      let x,y,le=t>=f.t0&&t<f.t1;
      if(t>=f.t0)[x,y]=kep(f.p(koz(t,f.t0,f.t1)));
      else{const be=t>R.kod&&(!el||el.t1<R.kod),q0=el&&!be?kep(el.p(1)):[W*(m?1.04:-.04),H*(m?.7:.8)],q1=kep(f.p(0)),dx=q1[0]-q0[0],dy=q1[1]-q0[1],t0=el?el.t1:1.6,hossz=Math.min(f.t0-t0,.42+Math.hypot(dx,dy)/W*.6),u=lep(koz(t,f.t0-hossz,f.t0-.03)),iv=Math.sin(Math.PI*u)*.07*(m?-1:1);
        x=q0[0]+dx*u-dy*iv;y=q0[1]+dy*u+dx*iv}
      ha('eh'+m,!!f.huz&&t>f.t0-.12,v=>e.classList.toggle('huz',v));
      e.style.transform=`translate(${x}px,${y}px) scale(${le?.9:1})`;
    });
    csik.forEach((e,i)=>ha('c'+i,+koz(t,FEJ[i],FEJ[i+1]).toFixed(3),v=>e.style.transform=`scaleX(${v})`));
    ha('fejezet',Math.max(0,FEJ.findIndex((x,i)=>t<FEJ[i+1]||i===3)),v=>vg.forEach((e,i)=>e.setAttribute('aria-current',i===v)));
  }

  /* az óra: megy, áll, vagy a húzott helyre siet */
  let megy=false,fut=0,utolso=0,cel=null,fogva=false,nyitva=false;
  const jelol=()=>{d.classList.toggle('all',!megy);allj.setAttribute('aria-label',megy?F.allj:ido>=R.vege?F.ujra:F.indit)};
  function kor(most){
    fut=0;const dt=Math.min(50,utolso?most-utolso:16)/1000;utolso=most;let t=ido;
    if(cel){cel.k=Math.min(1,cel.k+dt/cel.d);t=ve(cel.a,cel.b,lep(cel.k));if(cel.k>=1)cel=null}
    else if(megy){t=Math.min(R.vege,t+dt);let n=0;for(const[x,k,e]of esemeny)if(x>ido&&x<=t&&n++<2)hang(k,e);if(t>=R.vege){megy=false;jelol()}}
    rajzol(t);if((megy||cel)&&nyitva&&!document.hidden)ker();else utolso=0;
  }
  const ker=()=>{if(!fut)fut=requestAnimationFrame(kor)};
  const menj=b=>{megy=b;jelol();ker()};
  const oda=(t,indul)=>{if(!mozog){rajzol(t);jelol();return}cel={a:ido,b:t,k:0,d:Math.min(.9,.35+Math.abs(t-ido)*.05)};megy=indul;jelol();ker()};
  document.addEventListener('visibilitychange',()=>{if(nyitva&&!document.hidden&&(megy||cel))ker()});

  /* a vezérlő: a négy szó ugrik, a sávjuk húzható */
  const cs=vg[0].parentElement;let hz=null;
  const idoje=x=>{for(let i=0;i<4;i++){const r=vg[i].getBoundingClientRect();if(x<r.right||i===3)return ve(FEJ[i],FEJ[i+1],koz(x,r.left,r.right))}};
  cs.addEventListener('pointerdown',e=>{if(e.button||!mozog)return;hz={x:e.clientX,id:e.pointerId,megy,huz:false}});
  cs.addEventListener('pointermove',e=>{if(!hz||e.pointerId!==hz.id)return;if(!hz.huz&&Math.abs(e.clientX-hz.x)>5){hz.huz=fogva=true;cs.setPointerCapture(hz.id);cel=null;megy=false;jelol()}if(hz.huz)rajzol(idoje(e.clientX))});
  const enged=e=>{if(!hz)return;const h=hz;hz=null;fogva=false;if(h.huz){cs.dataset.huzott='1';setTimeout(()=>delete cs.dataset.huzott);rajzol(ido);if(h.megy&&ido<R.vege)menj(true);else jelol()}};
  cs.addEventListener('pointerup',enged);cs.addEventListener('pointercancel',enged);
  vg.forEach((e,i)=>e.addEventListener('click',()=>{if(cs.dataset.huzott)return;hang('Enter',.6);oda(mozog?FEJ[i]:FEJ[i+1]-(i===0?.4:i===1?.1:.01),true)}));
  allj.addEventListener('click',()=>{hang(' ',.6);if(ido>=R.vege-.01)oda(0,true);else menj(!megy)});
  $('.ep-zar').addEventListener('click',()=>zar());
  d.addEventListener('cancel',e=>{e.preventDefault();zar()});
  d.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();cel=null;rajzol(Math.min(R.vege,Math.max(0,ido+(e.key==='ArrowRight'?.5:-.5))));jelol()}
    else if([' ','PageDown','PageUp','Home','End','ArrowUp','ArrowDown'].includes(e.key)&&e.target.tagName!=='BUTTON'){e.preventDefault();if(e.key===' ')menj(!megy)}
    e.stopPropagation();
  });
  for(const t of['wheel','touchmove'])d.addEventListener(t,e=>e.preventDefault(),{passive:false});

  /* a gombból nyílik ki, és oda csukódik vissza */
  const gombbol=()=>{const r=gomb.getBoundingClientRect();return`inset(${r.top}px ${innerWidth-r.right}px ${innerHeight-r.bottom}px ${r.left}px round ${r.height/2}px)`};
  const TELJES='inset(0px 0px 0px 0px round 0px)',IV='cubic-bezier(.62,0,.12,1)';
  function keszit(){
    if(E||keszit.volt)return;keszit.volt=true;
    try{E=nyito($('canvas'),{sotet:false,cim:$('.ep-alap p'),logo:$('.ep-alap a'),tm,szoveg:[]})}catch(e){console.warn(e)}
    if(E){E.allit({T:0,F:1,p:0,G:0});E.keszen=E.indit(false).catch(e=>{console.warn(e);E=null})}
    else{const n=document.createElement('b');n.className='ep-lapos';n.textContent='kettostudio™';nevd.prepend(n);tm.remove()}
  }
  async function nyit(){
    if(nyitva)return;nyitva=true;elore?.();hang('Enter',.8);
    keszit();masol();d.classList.add('var');document.body.append(d);d.showModal();ved.inert=true;
    // nyílás közben csak a gomb színe látszik, a lap színére váltva; a mérés utána jön, amikor minden áll
    fedo.style.background=getComputedStyle(gomb).backgroundColor;
    if(mozog){
      gomb.style.opacity=0;
      fedo.animate([{opacity:1},{opacity:0}],{duration:document.documentElement.dataset.tema==='vilagos'?620:380,delay:180,easing:'ease',fill:'both'});
      await Promise.all([d.animate([{clipPath:gombbol()},{clipPath:TELJES}],{duration:950,easing:IV,fill:'backwards'}).finished.catch(()=>{}),Promise.race([E?.keszen,new Promise(r=>setTimeout(r,2500))])]);
      gomb.style.opacity='';
    }else await Promise.race([E?.keszen,new Promise(r=>setTimeout(r,2500))]);
    if(!nyitva||zar.megy)return;
    d.classList.remove('var');for(const k in elozo)delete elozo[k];merj();rajzol(0);
    ved.inert=false;ved.style.opacity=1;allj.focus({preventScroll:true});
    if(mozog)menj(true);else{rajzol(FEJ[1]-.4);jelol()}
  }
  async function zar(){
    if(!nyitva||zar.megy)return;zar.megy=true;megy=false;cel=null;ved.style.opacity=0;ved.inert=true;hang('Escape',.6);
    if(mozog){
      fedo.getAnimations().forEach(a=>a.cancel());fedo.style.opacity=0;
      fedo.animate([{opacity:0},{opacity:0,offset:.45},{opacity:1}],{duration:780,fill:'forwards'});
      await d.animate([{clipPath:TELJES},{clipPath:gombbol()}],{duration:800,easing:IV,fill:'forwards'}).finished.catch(()=>{});
    }
    nyitva=false;zar.megy=false;d.close();gomb.style.opacity='';d.getAnimations({subtree:true}).forEach(a=>a.cancel());d.remove();E?.allj(true);E&&E.allj(false);utana?.();
    gomb.focus({preventScroll:true});if(mozog)[...gomb.children].forEach(e=>e.animate([{opacity:0},{opacity:1}],{duration:360}));
  }
  let ow=0;addEventListener('resize',()=>{if(!nyitva||!L.length||innerWidth===ow&&Math.abs(innerHeight-H)<160)return;ow=innerWidth;for(const k in elozo)delete elozo[k];merj();rajzol(ido)});
  gomb.addEventListener('click',nyit);
  for(const t of['pointerenter','focus'])gomb.addEventListener(t,keszit,{once:true,passive:true});
  d.addEventListener('pointermove',e=>{if(E&&nyitva&&ido>=R.vege-.02&&e.pointerType==='mouse')E.eger(e.clientX,e.clientY)},{passive:true});
  return{rajzol,get ido(){return ido},nyit,zar,menj};
}

function szinez(s){
  return s.replace(/&/g,'&amp;').replace(/(#[0-9a-f]+|\b\d+\b)|(\b(?:body|nev|feny|name|light)\b)|(\b(?:background|anyag|vegig|material|sweep)\b)|(\b(?:krom|chrome)\b)/g,(m,a,b,c,e)=>`<span class="${a?'k-e':b?'k-n':c?'k-t':'k-e'}">${m}</span>`)||' ';
}
