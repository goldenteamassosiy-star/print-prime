{
const $=i=>document.getElementById(i),all=(s,p=document)=>[...p.querySelectorAll(s)];
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const src=n=>`img/${String(n).padStart(3,'0')}.webp`,img=(n,alt='')=>`<img src="${src(n)}" alt="${alt}" loading="lazy">`;

// ---- Sarlavhadagi kichik video butun ekranga ochiladi ----
const stage=document.querySelector('.stage'),head=$('bosh'),reel=$('reel'),rv=$('rv'),hud=document.querySelector('.hud');
let slot;
function measure(){const s=$('slot').getBoundingClientRect(),g=stage.getBoundingClientRect(),shift=parseFloat(stage.style.getPropertyValue('--p')||0)*innerWidth*.3;slot={x:s.left-g.left-shift,y:s.top-g.top,w:s.width,h:s.height,W:g.width,H:g.height}}
function open(){
  const p=clamp((scrollY-head.offsetTop)/((head.offsetHeight-slot.H)*.72)),e=p*p*(3-2*p);
  stage.style.setProperty('--p',e.toFixed(4));
  reel.style.width=lerp(slot.w,slot.W,e)+'px';reel.style.height=lerp(slot.h,slot.H,e)+'px';
  reel.style.transform=`translate(${lerp(slot.x,0,e)}px,${lerp(slot.y,0,e)}px)`;reel.style.borderRadius=lerp(slot.h/2,0,e)+'px';
  hud.classList.toggle('on',e>.96);
}
// Montaj chizig'i: [kadrlar soni, rasm]. build/reel5.py bilan bir xil, 0 = logo
const cuts=[[44,41],[60,67],[20,86],[18,83],[16,79],[46,111],[20,153],[18,159],[20,154],[42,104],[20,139],[18,91],[38,0]];
let at=0;cuts.forEach(c=>{c.t=at/25;at+=c[0];c.e=at/25;const b=document.createElement('button');b.style.cssText=`flex:${c[0]} 1 0;background-image:url(${c[1]?src(c[1]):'logo-mark.svg'})${c[1]?'':';background-color:#c9ebe5;background-size:56% auto;background-repeat:no-repeat;background-position:center'}`;b.setAttribute('aria-label',`${c.t.toFixed(1)} soniyadan ko‘rish`);b.onclick=()=>{rv.currentTime=c.t+.01;mark()};$('track').append(c.b=b)});
const pad=n=>String(n|0).padStart(2,'0');
function mark(){const t=rv.currentTime;$('tc').textContent=`00:${pad(t)}:${pad(t%1*25)}`;let x=null;
  cuts.forEach(c=>{const on=t>=c.t&&t<c.e;c.b.classList.toggle('now',on);if(on&&c.b.offsetWidth)x=c.b.offsetLeft+c.b.offsetWidth*(t-c.t)/(c.e-c.t)});
  $('head').style.opacity=x===null?0:1;if(x!==null)$('head').style.transform=`translateX(${x}px)`}
const label=()=>$('pp').textContent=rv.paused?'Davom etish':'To‘xtatish';
$('pp').onclick=()=>rv.paused?rv.play():rv.pause();rv.onplay=rv.onpause=label;
// Videoni to'liq yuklab olamiz, shunda montaj chizig'ida istalgan joyga o'tish har qanday serverda ishlaydi
if(still)rv.removeAttribute('autoplay');
{const file=`video/reel.${rv.canPlayType('video/mp4; codecs="avc1.64001f"')?'mp4':'webm'}`;
 fetch(file).then(r=>r.ok?r.blob():Promise.reject()).then(b=>rv.src=URL.createObjectURL(b)).catch(()=>rv.src=file).then(()=>still||rv.play().catch(()=>{}))}

// ---- Ishlar: [nomi, turi, bo'lim, izoh, rasmlar, birinchi rasm o'lchami] ----
const works=[
 ['Sport Coin','Logo va brend uslubi','logo','Sport loyihasi uchun logo, rang va buyumlarda ko‘rinishi. Birinchi variant.',[154,148,149,150,151,152,153],[622,800]],
 ['Grafik dizaynerlarga','Instagram karusel','post','Dizaynerlar eshitadigan gaplar haqida hazil karusel, 10 ta slayd.',[67,66,68,69,70,71,72,73,74,75],[800,800]],
 ['Step Up Agency','Logo','logo','Agentlik uchun minimalist logo: kiyim, belgi va buyumlarda.',[83,86,84,85,79,78,77,80,81,82],[800,533]],
 ['Spicy Crispy','Reklama posti','post','Burger uchun ijtimoiy tarmoq reklamasi.',[54],[790,800]],
 ['Limon sharbati','Reklama posti','post','Yozgi ichimlik uchun reklama.',[51],[640,800]],
 ['Step Up Consulting','Postlar seriyasi','post','Chet elda ta’lim haqida bir uslubdagi postlar.',[109,104,105,106,107,108],[800,800]],
 ['Mebel aksiyasi','Roll-up banner','bosma','Do‘kon oldi uchun roll-up banner.',[139],[622,800]],
 ['Classic Combo','Reklama posti','post','Burger va ichimlik to‘plami uchun reklama.',[41],[640,800]],
 ['Designer Abdusalomov','Shaxsiy logo','logo','O‘z kanalim uchun logo.',[91,88,90,93],[577,800]],
 ['Super burger','Konsept post','post','Mashq uchun qilingan reklama konsepti.',[59],[640,800]],
 ['Sport Coin, ikkinchi variant','Logo va brend uslubi','logo','O‘sha loyiha uchun yana bir yo‘nalish: rang-barang yulduz.',[156,155,157,158,159,160,161],[622,800]],
 ['Chet elda o‘qish','Instagram karusel','post','Step Up Consulting uchun tushuntiruvchi karusel.',[119,120,121,122,123,124],[640,800]],
 ['Quloqchin','Konsept post','post','Mashq uchun qilingan reklama konsepti.',[60],[800,757]],
 ['Aviation Consulting','Reklama posteri','bosma','Aviatsiya sohasidagi maslahat xizmati uchun poster.',[38],[640,800]],
 ['KIDDOM','Bog‘cha uchun poster','bosma','KIDDOM bog‘chasi uchun reklama posteri.',[34],[607,800]]].map(([n,d,k,t,g,z])=>({n,d,k,t,g,z}));
const small=matchMedia('(max-width:760px)');let filter='all',cols=[];
const fill=(l,n)=>{const h=Array(n).fill(0),o=h.map(()=>[]);l.forEach(x=>{const c=h.indexOf(Math.min(...h));o[c].push(x);h[c]+=x[0].z[1]/x[0].z[0]+.35});return o};
function grid(){const n=small.matches?2:3,list=works.map((w,i)=>[w,i]).filter(([w])=>filter=='all'||w.k==filter);
  $('cols').innerHTML=Array.from({length:n},(_,c)=>`<div class="col">${fill(list,n)[c].map(([w,i])=>`<button class="work" data-i="${i}"><div style="aspect-ratio:${w.z.join('/')}">${img(w.g[0],w.n+', '+w.d)}</div><b>${w.n}</b><span>${w.d}${w.g.length>1?', '+w.g.length+' ta rasm':''}</span></button>`).join('')}</div>`).join('');
  cols=all('.col').map((el,i)=>({el,s:scrollY,k:[.13,.075,.1][i]}));}
small.addEventListener('change',grid);grid();
document.querySelector('.filter').onclick=e=>{const b=e.target.closest('button');if(!b)return;filter=b.dataset.f;all('.filter button').forEach(x=>x.setAttribute('aria-pressed',x==b));grid()};
const dlg=$('view');let cur=null,at2=0;
function slide(d){const n=cur.g.length;at2=(at2+d+n)%n;$('vm').innerHTML=`<img src="${src(cur.g[at2])}" alt="${cur.n}, ${at2+1}-rasm">`;$('vc').textContent=n>1?`${at2+1} / ${n}`:'';$('vn').hidden=n<2}
$('cols').onclick=e=>{const b=e.target.closest('.work');if(!b)return;cur=works[b.dataset.i];at2=0;$('vt').textContent=cur.n;$('vd').textContent=`${cur.d}. ${cur.t}`;slide(0);dlg.showModal()};
$('vp').onclick=()=>slide(-1);$('vf').onclick=()=>slide(1);$('vm').onclick=()=>cur.g.length>1&&slide(1);
dlg.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d&&cur.g.length>1){e.preventDefault();slide(d)}};
$('close').onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target==dlg)dlg.close()};

// ---- 3D halqa ----
const tall=[111,113,114,112,115,111,113,114,112,115]; // Reels muqovalari, halqa to'lishi uchun ikki martadan
const N=tall.length,step=360/N;$('ring').innerHTML=tall.map(i=>`<div>${img(i)}</div>`).join('');
const cards=[...$('ring').children];let ang=0,goal=0,drag=null,R=0;
function ringSize(){R=cards[0].offsetWidth*1.13/2/Math.tan(Math.PI/N);cards.forEach((c,i)=>c.style.transform=`rotateY(${i*step}deg) translateZ(${R}px)`)}
const turn=()=>{$('ring').style.transform=`translateZ(${-R*.4}px) rotateX(-7deg) rotateY(${ang}deg)`};
const nudge=d=>{goal=Math.round(goal/step+d)*step;if(still){ang=goal;turn()}};
$('prev').onclick=()=>nudge(1);$('next').onclick=()=>nudge(-1);
const rb=$('ringbox');rb.onkeydown=e=>{if(e.key=='ArrowLeft'||e.key=='ArrowRight'){e.preventDefault();nudge(e.key=='ArrowLeft'?1:-1)}};
rb.onpointerdown=e=>{drag={x:e.clientX,g:goal};rb.setPointerCapture(e.pointerId)};
rb.onpointermove=e=>{if(drag){goal=drag.g+(e.clientX-drag.x)*.22;if(still){ang=goal;turn()}}};
rb.onpointerup=rb.onpointercancel=()=>drag=null;
let ringOn=false;const ringIO=new IntersectionObserver(e=>ringOn=e[0].isIntersecting);ringIO.observe(rb);

// ---- Xizmatlar ----
const serv=all('#serv li').map(li=>[0,0,li.querySelector('img').getAttribute('src').match(/\d+/)[0]]);
$('float').innerHTML=serv.map(s=>img(+s[2])).join('');
const fl=$('float'),pics=[...fl.children];let fx=0,fy=0,tx=0,ty=0;
all('#serv li').forEach((li,i)=>{li.onpointerenter=e=>{if(e.pointerType!='mouse'||innerWidth<900||still)return;pics.forEach((p,j)=>p.style.translate=`0 ${(j-i)*100}%`);if(!fl.classList.contains('on')){fx=e.clientX+190;fy=e.clientY}fl.classList.add('on')}});
$('serv').onpointermove=e=>{tx=Math.min(e.clientX+190,innerWidth-150);ty=e.clientY};$('serv').onpointerleave=()=>fl.classList.remove('on');
addEventListener('scroll',()=>fl.classList.remove('on'),{passive:true});


function size(){measure();open();ringSize();turn();mark()}
const ro=new ResizeObserver(size);ro.observe(stage);size();document.fonts.ready.then(size);
addEventListener('scroll',open,{passive:true});
if(still){rv.ontimeupdate=mark}
else requestAnimationFrame(function tick(){requestAnimationFrame(tick);
  if(hud.classList.contains('on'))mark();
  // ustunlar varaqlashdan sal orqada qoladi (elastik panjara)
  cols.forEach(c=>{c.s=lerp(c.s,scrollY,c.k);const y=clamp(scrollY-c.s,-160,160);c.el.style.transform=Math.abs(y)<.3?'':`translateY(${y}px)`});
  if(ringOn){if(!drag)goal-=.05;ang=lerp(ang,goal,.09);turn()}
  if(fl.classList.contains('on')){fx=lerp(fx,tx,.16);fy=lerp(fy,ty,.16);fl.style.transform=`translate(${fx}px,${fy}px) rotate(${clamp((tx-fx)*.06,-12,12)}deg)`}
});
}
