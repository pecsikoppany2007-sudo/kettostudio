/* hang: egy valódi mechanikus billentyűzet felvétele, minden betű a saját gombjával szól. Csak arra, amit a látogató csinál.
   A böngésző az első kattintásig vagy koppintásig nem enged hangot (a görgetés nem számít annak); addig is minden készen áll. */
const tart=(k,v)=>{try{return v===undefined?localStorage.getItem(k):localStorage.setItem(k,v)}catch{}};

export function hang(){
  const Kor=window.AudioContext||window.webkitAudioContext;
  let ac,fo,puf,HELY,csusz=0,be=tart('hang')==='be',utolso=0,szolnak=0,keszul,elozoFel=-1,elhal=0;
  const figyelok=[],allapot=()=>figyelok.forEach(f=>f(ac?.state==='running'&&be));
  // betűhöz a saját gombja, minden máshoz (gombok, linkek) mindig ugyanaz a betű
  const gomb=k=>{k=k.toLowerCase();if(HELY[k]&&k!=='fel')return HELY[k];let h=7;for(const c of k)h=(h*31+c.charCodeAt(0)*137)%997;return HELY['asdfghjkl'[h%9]]};

  const kor=()=>{if(!ac){ac=new Kor({latencyHint:'interactive'});ac.onstatechange=allapot;fo=ac.createGain();fo.gain.value=be?.95:0;fo.connect(ac.destination)}return ac};
  // telefonon az iPhone néma kapcsolója a weboldalak hangját is elnémítja, hacsak nem lejátszásként indul
  const mod=t=>{try{if(navigator.audioSession&&navigator.maxTouchPoints>1)navigator.audioSession.type=t}catch{}};
  // a minta csak akkor töltődik le, amikor az oldal már kész
  const elo=()=>keszul??=(async()=>{
    if(!Kor)return;
    const m=await import('./hang-minta.js');
    kor();
    const s=atob(m.MINTA),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);
    const uj=await new Promise((r,x)=>ac.decodeAudioData(b.buffer,r,x));
    const d=uj.getChannelData(0);let i=0;while(i<d.length&&Math.abs(d[i])<m.KUSZOB)i++;
    csusz=Math.min(.09,Math.max(-.05,i/uj.sampleRate-m.KEZDET));puf=uj;HELY=m.HELY;                                            // mp3-kódoló csúszása, böngészőnként más
  })().catch(e=>console.warn(e));

  function szol(le,k,ero,x){
    if(!be||!puf||document.hidden)return;
    if(ac.state!=='running'){if(navigator.userActivation?.hasBeenActive!==false){const m=performance.now();ac.resume().then(()=>ac.state==='running'&&performance.now()-m<260&&szol(le,k,ero,x)).catch(()=>{})}return}
    const t=ac.currentTime;
    if(szolnak>16||le&&t-utolso<.022)return;
    if(le){utolso=t;leutes?.(ero)}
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

  // halk háttér: csak akkor töltődik le, amikor először kell; lágyan jön és megy, magától is elhalkul
  let hatFo,hatForras,hatPuf,hatKell=false,hatOra;
  async function hatter(kell){
    hatKell=kell;clearTimeout(hatOra);
    if(!kell){if(hatFo){hatFo.gain.setTargetAtTime(0,ac.currentTime,.35);hatOra=setTimeout(()=>{hatForras?.stop();hatForras=null},1800)}return}
    if(!be||ac?.state!=='running')return;
    try{hatPuf??=await fetch(new URL('este.mp3',import.meta.url)).then(r=>r.arrayBuffer()).then(b=>new Promise((r,x)=>ac.decodeAudioData(b,r,x)))}catch{return}
    if(!hatKell)return;
    if(!hatFo){hatFo=ac.createGain();hatFo.gain.value=0;hatFo.connect(fo)}
    if(!hatForras){hatForras=ac.createBufferSource();hatForras.buffer=hatPuf;hatForras.loop=true;hatForras.loopStart=.2;hatForras.loopEnd=12.2;hatForras.connect(hatFo);hatForras.start(0,.2)}
    hatFo.gain.setTargetAtTime(.2,ac.currentTime,.7);hatOra=setTimeout(()=>hatter(false),14000);
  }

  // a feloldásnak magában az érintésben kell megtörténnie; a figyelők maradnak, mert hívás vagy zárolás után újra kellhet
  const indit=()=>{
    if(!be||!Kor||ac?.state==='running')return;
    mod('playback');
    kor().resume().catch(()=>{});
    const s=ac.createBufferSource();s.buffer=ac.createBuffer(1,1,22050);s.connect(ac.destination);s.start();
    elo();
  };
  for(const t of['pointerdown','pointerup','touchend','click','keydown'])addEventListener(t,indit,{capture:true,passive:true});
  document.addEventListener('visibilitychange',()=>{if(ac&&navigator.userActivation?.hasBeenActive!==false)document.hidden?ac.suspend():be&&ac.resume()});
  let leutes=null;

  return{
    elo,hatter,
    get be(){return be},
    get szol(){return ac?.state==='running'},
    figyel(f){figyelok.push(f);f(ac?.state==='running'&&be)},
    leut(f){leutes=f},
    le:(k,ero=1,x=innerWidth/2)=>szol(true,k,ero,x),
    fel:(k,ero=1,x=innerWidth/2)=>szol(false,k,ero,x),
    valt(){
      be=!be;tart('hang',be?'be':'ki');clearTimeout(elhal);
      if(be)indit();
      if(fo)fo.gain.setTargetAtTime(be?.95:0,ac.currentTime,.02);
      if(!be&&ac)elhal=setTimeout(()=>{if(!be)ac.suspend().then(()=>mod('auto'))},160);                      // kikapcsolva a telefon hangja is felszabadul
      allapot();return be}
  };
}
