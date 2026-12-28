/* A kódlap: ennek az oldalnak a saját sorai, úgy színezve, ahogy szerkesztés közben látjuk. Középen üres hely marad a valódi mondatnak.
   A lámpa két sora élő: azt írja ki, éppen hol jár a fény. */
const FOLOTTE=`<!DOCTYPE html>
<html lang="hu" data-tema="sotet">
<head>
<title>kettostudio, egyedi weboldalak Sopronból</title>
<link rel="preload" href="fonts/Unique-VF.ttf" as="font">
<link rel="stylesheet" href="css/stilus.css">
<script type="module" src="js/fo.js"></script>
</head>
<body>
<main id="tartalom">
<section class="nyito" id="eleje">
  <div class="pin">
    <canvas class="feny" aria-hidden="true"></canvas>
    <span class="tm" aria-hidden="true">™</span>
    <div class="mondat">`.split('\n');
const ALATTA=`      <p>Ketten fejlesztjük mindegyiket, nulláról, új módszerekkel és új technológiával.</p>
      <a class="gomb" href="#munkak">munkáink</a>
    </div>
    <a class="cimsor" href="https://katlanborozo.hu">katlanborozo.hu</a>
  </div>
</section>

// a lámpa, ami végigment a néven
feny.x = 0.50;
feny.y = 0.50;
float at = exp(-d * d / (uD * uD));
vec3 R = vec3(2. * nz * n, 2. * nz * nz - 1.);
float csillan = pow(max(dot(R, l), 0.), 60.);
const z = lep(koz(A.g, .02, .40));
cim.style.transform = \`rotateY(\${dol}rad) scale(\${sc})\`;
gl.drawArrays(gl.TRIANGLES, 0, 3);
if (lat && mozog) requestAnimationFrame(kep);`.split('\n');
const ELO=[8,9];                                                           // az alsó sorok közül ez a kettő él
const SZ={cimke:'#35d3e6',tul:'#a5d85f',str:'#ff6d58',szo:'#f1f1f3',jel:'#8c97b0',szam:'#cfe25f',fv:'#f3c84f',meg:'#54669c',sor:'#33426f'};
const HTML=/(<!?\/?[a-zA-Z]\w*|\/?>)|([a-z-]+)(?==)|("[^"]*")|(=)|([^<>"=]+)/g,JS=/(\/\/.*)|(`[^`]*`)|\b(const|if|return|float|vec3|vec2)\b|(\d*\.?\d+\.?)|([a-zA-Z_]\w*)(?=\()|([a-zA-Z_]\w*)|(\s+)|(.)/g;
function*reszek(s){
  if(/^\s*</.test(s)){let be=false;for(const m of s.matchAll(HTML)){if(m[1]){be=m[1]!=='>'&&m[1]!=='/>';yield[m[0],SZ.cimke]}else if(m[2]&&be)yield[m[0],SZ.tul];else if(m[3])yield[m[0],SZ.str];else yield[m[0],m[4]&&be?SZ.jel:SZ.szo]}}
  else for(const m of s.matchAll(JS))yield[m[0],m[1]?SZ.meg:m[2]?SZ.str:m[3]?SZ.cimke:m[4]?SZ.szam:m[5]?SZ.fv:m[6]?SZ.szo:SZ.jel];
}
/* W, H: a lap mérete; szel: a mondat szélessége a kódban; sorok: hány sorba tört a mondat */
export async function kodlap({W,H,P,szel,sorok,betu}){
  const F=`500 ${betu*P}px JBMono, ui-monospace, Menlo, monospace`;
  await Promise.all([document.fonts.load(F,'abc'),document.fonts.load(F,'őű')]).catch(()=>{});
  const v=document.createElement('canvas');v.width=Math.round(W*P);v.height=Math.round(H*P);const c=v.getContext('2d',{alpha:false});
  c.fillStyle='#000';c.fillRect(0,0,v.width,v.height);c.font=F;c.textBaseline='alphabetic';
  const ch=c.measureText('0').width,ks=betu*P*1.78,cx=v.width/2,cy=v.height/2,kis=sorok>1,x0=cx-szel*P/2-(kis?8:6+4.35)*ch,al=betu*P*.36;
  const ir=(t,x,y,k=c)=>{for(const[s,sz]of reszek(t)){k.fillStyle=sz;k.fillText(s,x,y);x+=s.length*ch}},szam=(n,y)=>{c.fillStyle=SZ.sor;const s=String(n);c.fillText(s,x0-(kis?1.2:3.4)*ch-s.length*ch,y)};
  // a mondat sora: egy sorban <h1>…</h1>, telefonon fölötte és alatta a két címke
  const fo=61,tele=[];let fel,le;
  if(kis){const h=sorok*betu*P*1.23/2+ks*.5;ir('      <h1>',x0,cy-h+al);ir('      </h1>',x0,cy+h+al);szam(fo,cy-h+al);szam(fo+sorok+1,cy+h+al);for(let i=0;i<sorok;i++)szam(fo+1+i,cy+(i-(sorok-1)/2)*betu*P*1.23+al);fel=cy-h;le=cy+h}
  else{ir('      <h1>',x0,cy+al);ir('</h1>',cx+szel*P/2+.35*ch,cy+al);szam(fo,cy+al);fel=le=cy}
  const n0=kis?fo+sorok+1:fo;
  for(let i=1,y;(y=fel-i*ks)>-ks;i++){const t=FOLOTTE.at(-i);if(t===undefined||i>FOLOTTE.length)break;ir(t,x0,y+al);szam(fo-i,y+al)}
  for(let i=1,y;(y=le+i*ks)<v.height+ks&&i<=ALATTA.length;i++){ir(ALATTA[i-1],x0,y+al);szam(n0+i,y+al);if(ELO.includes(i-1))tele.push([y,ALATTA[i-1]])}
  // a széleken elfogy, hogy az élnél ne látszódjon vágás
  for(const[a,b,x,w]of[['#000','#0000',0,.04],['#0000','#000',.86,.14]]){const g=c.createLinearGradient(x*v.width,0,(x+w)*v.width,0);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(x*v.width,0,w*v.width+1,v.height)}
  // az élő sorok külön kis vásznon, így csak az a csík frissül, ahol a szám változik
  const e=document.createElement('canvas'),ew=e.width=Math.ceil(ch*15),eh=e.height=Math.ceil(ks*2),k=e.getContext('2d',{alpha:false}),ex=Math.round(x0-ch*.5),ey=tele.length?Math.round(tele[0][0]-ks*.5):0;let elozo='';
  return{v,W,H,elo:tele.length<2||ey+eh>v.height||ex<0?null:q=>{
    if(!q)return null;const s=q.map(a=>Math.min(1,Math.max(0,a)).toFixed(2)),u=s.join();if(u===elozo)return null;elozo=u;
    k.fillStyle='#000';k.fillRect(0,0,ew,eh);k.font=F;s.forEach((a,i)=>ir(tele[i][1].replace('0.50',a),x0-ex,tele[i][0]-ey+al,k));return{v:e,x:ex,y:ey}}};
}
