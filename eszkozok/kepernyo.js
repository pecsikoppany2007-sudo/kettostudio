// A saját oldal képei a fotókon lévő képernyőkre és a „Néhány munkánk.” közeli képeihez.
// Előtte: python3 -m http.server 8214 --directory site
// Futtatás: node kepernyo.js <kimappa> mac tel ipad imac asztal fehera ipadtel k1 k1m k2 k2m k3 k3m; utána
// python3 szakasz-kepek.py <kimappa> kepernyo, majd galeria teszi rá őket a fotókra, illetve menti a közeli képeket.
// Egy sor: szélesség, magasság, felbontás, téma, a nyitó görgetése (0: a krómnév, .36: a mondat, .5-.8: a pont kinyílik), kivágás [x, y, szélesség] a vászon arányában
const {chromium}=require('playwright');
const L={mac:[1134,729,2,'sotet',0],tel:[393,852,3,'vilagos',.36],imac:[1200,714,2,'sotet',.735],ipad:[1194,834,1.5,'vilagos',.735],ipadtel:[393,852,3,'vilagos',.735],asztal:[1575,690,2,'sotet',.735],fehera:[1125,700,2,'vilagos',0],
  k1:[1300,702,2,'sotet',0,[.155,.35,.30]],k1m:[800,860,2,'sotet',0,[.16,.33,.34]],k2:[1300,702,2,'vilagos',.745],k2m:[800,860,2,'vilagos',.77],k3:[1300,702,2,'sotet',.79],k3m:[800,860,2,'sotet',.79]};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const n of process.argv.slice(3)){const[w,h,d,t,g,k]=L[n],z=k?1/k[2]:1,c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:d,isMobile:w<700,hasTouch:w<700});
  await c.addInitScript(t=>localStorage.setItem('tema',t),t);const p=await c.newPage();p.setDefaultTimeout(80000);
  await p.route('**/nyito.js',async r=>{let s=(await(await r.fetch()).text()).replace('NYUGI=5000','NYUGI=1e9');const cs=(a,b)=>{if(!s.includes(a))throw Error(a);s=s.replaceAll(a,b)};
    if(n[0]==='k')cs('4.6e6','60e6');
    if(k){cs('P*=fok.q;',`P*=${z};`);cs('v.width=Math.round(W*P);v.height=Math.round(H*P);',`v.width=Math.round(W*P/${z});v.height=Math.round(H*P/${z});`);cs('gl.uniform2f(U.uR,v.width,v.height)','gl.uniform2f(U.uR,W*P,H*P)');   // csak a kivágást rajzolja, teljes élességgel
      cs('vec2 p=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y)',`vec2 p=vec2(gl_FragCoord.x+uR.x*${k[0]},uR.y*${k[1]+k[2]}-gl_FragCoord.y)`)}
    await r.fulfill({body:s,contentType:'text/javascript'})});
  await p.goto('http://localhost:8214/index.html');await p.waitForSelector('.nyito canvas.kesz');await p.waitForTimeout(3600);
  if(n[0]==='k')await p.addStyleTag({content:'.fej,.mondat .gomb,.mondat p,.tm{display:none!important}'});
  if(g){await p.evaluate(g=>{const n=document.querySelector('.nyito');scrollTo({top:(n.offsetHeight-innerHeight*2)*g,behavior:'instant'})},g);await p.waitForTimeout(3000)}
  await p.screenshot({path:`${process.argv[2]}/s-${n}.png`});
  console.log(n);await c.close()}await b.close()})()
