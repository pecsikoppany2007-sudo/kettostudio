/* hang: egy valódi mechanikus billentyűzet felvétele, minden betű a saját gombjával szól. Csak arra, amit a látogató csinál.
   A böngésző az első kattintásig nem enged hangot; addig is minden készen áll, így már az első leütés is szól. */
const tart=(k,v)=>{try{return v===undefined?localStorage.getItem(k):localStorage.setItem(k,v)}catch{}};

export function hang(){
  const Kor=window.AudioContext||window.webkitAudioContext;
  let ac,fo,puf,HELY,csusz=0,be=tart('hang')!=='ki',utolso=0,szolnak=0,keszul,elozoFel=-1;
  // betűhöz a saját gombja, minden máshoz (gombok, linkek) mindig ugyanaz a betű
  const gomb=k=>{k=k.toLowerCase();if(HELY[k]&&k!=='fel')return HELY[k];let h=7;for(const c of k)h=(h*31+c.charCodeAt(0)*137)%997;return HELY['asdfghjkl'[h%9]]};

  // a minta csak akkor töltődik le, amikor az oldal már kész
  const elo=()=>keszul??=(async()=>{
    if(!Kor)return;
    const m=await import('./hang-minta.js');
    if(!ac){ac=new Kor({latencyHint:'interactive'});fo=ac.createGain();fo.gain.value=be?.95:0;fo.connect(ac.destination)}
    const s=atob(m.MINTA),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);
    const uj=await new Promise((r,x)=>ac.decodeAudioData(b.buffer,r,x));
    const d=uj.getChannelData(0);let i=0;while(i<d.length&&Math.abs(d[i])<m.KUSZOB)i++;
    csusz=Math.min(.09,Math.max(-.05,i/uj.sampleRate-m.KEZDET));puf=uj;HELY=m.HELY;                                            // mp3-kódoló csúszása, böngészőnként más
  })().catch(e=>console.warn(e));

  function szol(le,k,ero,x){
    if(!be||!puf||document.hidden)return;
    if(ac.state!=='running'){if(navigator.userActivation?.hasBeenActive!==false)ac.resume().then(()=>ac.state==='running'&&szol(le,k,ero,x));return}
    const t=ac.currentTime;
    if(szolnak>16||le&&t-utolso<.022)return;
    if(le)utolso=t;
    let h;
    if(le)h=gomb(k);else{let i=Math.floor(Math.random()*HELY.fel.length);if(i===elozoFel)i=(i+1)%HELY.fel.length;elozoFel=i;h=HELY.fel[i]}
    const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();
    s.buffer=puf;s.playbackRate.value=.992+Math.random()*.016;
    f.type='lowpass';f.Q.value=.3;f.frequency.value=3600+15000*Math.min(1,ero)**1.5;                          // az óvatos leütés egy árnyalattal tompább
    g.gain.value=Math.min(1.15,ero)**1.25*(.93+Math.random()*.14);
    s.connect(f);f.connect(g);
    if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=Math.max(-.6,Math.min(.6,(x/innerWidth-.5)*1.25));g.connect(p);p.connect(fo)}else g.connect(fo);
    szolnak++;s.onended=()=>{szolnak--};
    s.start(t,Math.max(0,h[0]+csusz-.002),h[1]+.004);
  }

  const INDIT=['pointerdown','pointerup','touchend','keydown'];
  const indit=()=>elo().then(()=>ac?.resume()).then(()=>{if(ac?.state==='running')INDIT.forEach(t=>removeEventListener(t,indit,true))});
  INDIT.forEach(t=>addEventListener(t,indit,{capture:true,passive:true}));
  document.addEventListener('visibilitychange',()=>{if(ac&&navigator.userActivation?.hasBeenActive!==false)document.hidden?ac.suspend():ac.resume()});

  return{
    elo,
    get be(){return be},
    le:(k,ero=1,x=innerWidth/2)=>szol(true,k,ero,x),
    fel:(k,ero=1,x=innerWidth/2)=>szol(false,k,ero,x),
    valt(){be=!be;tart('hang',be?'be':'ki');if(fo)fo.gain.setTargetAtTime(be?.95:0,ac.currentTime,.02);return be}
  };
}
