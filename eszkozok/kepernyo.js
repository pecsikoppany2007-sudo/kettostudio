// A saját oldal képei a fotókon lévő képernyőkre. Előtte: python3 -m http.server 8214 --directory site
// Futtatás: node kepernyo.js <kimappa> mac tel ipad imac asztal fehera; utána a tel képe s-ipadtel.png néven is kell,
// és python3 szakasz-kepek.py <kimappa> kepernyo teszi rá őket a fotókra.
const {chromium}=require('playwright');const L={mac:[1134,729,2,'sotet'],ipad:[1194,834,1.5,'vilagos'],asztal:[1575,690,2,'sotet'],fehera:[1125,700,2,'vilagos'],tel:[393,852,3,'vilagos'],imac:[1200,714,2,'sotet',.7]};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const n of process.argv.slice(3)){const[w,h,d,t,gor]=L[n],c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:d,isMobile:w<800,hasTouch:w<800,reducedMotion:gor?'no-preference':'reduce'});await c.addInitScript(t=>localStorage.setItem('tema',t),t);const p=await c.newPage();p.setDefaultTimeout(80000);
await p.goto('http://localhost:8214/index.html'+(gor?'#x':''));await p.waitForSelector('.nyito.kesz');
if(gor){await p.evaluate(g=>{const n=document.querySelector('.nyito');scrollTo({top:(n.offsetHeight-innerHeight*2)*g,behavior:'instant'})},gor)}
await p.waitForTimeout(gor?5000:2500);await p.screenshot({path:`${process.argv[2]}/s-${n}.png`});console.log(n);await c.close()}await b.close()})()
