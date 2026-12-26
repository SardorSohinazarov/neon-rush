// The one menu of the game: journey or race, the car, pause, the end of a race. Until "Boshlash" nothing of
// the city is loaded, so the first screens come at once and everything heavy is loaded only once, for the
// chosen car. Another car needs the page anew. It lives in a shadow root: its styles and ids are its own.
// tools: loads what the showroom needs; carFile: the address of the model of a car.
// top (km/h) and sprint (0–100 km/h, s) were measured with the physics of the game.
const menuCars={
 agera:{short:'Agera RS',top:425,sprint:3,note:'Eng tez mashina. Kuchi orqa g‘ildiraklarda, ehtiyot haydang.'},
 g63:{short:'G63',top:218,sprint:4.7,note:'Og‘ir yo‘ltanlamas, to‘rt g‘ildiragi ham tortadi.'},
 malibu:{short:'Malibu',top:218,sprint:7.3,note:'Tinch va qulay sedan, uzoq yo‘l uchun.'},
 cobalt:{short:'Cobalt',top:168,sprint:12.8,note:'Shahar uchun oddiy va yengil mashina.'},
 gentra:{short:'Gentra',top:169,sprint:13.1,note:'Toshkentning eng tanish mashinasi.'}
}
const menuStyle=`:host{position:fixed;inset:0;z-index:1001;color:#f3f6fb;font:15px/1.45 Arial,Helvetica,sans-serif;letter-spacing:0;touch-action:manipulation}
:host([hidden]){display:none}
#stage{position:absolute;inset:0}
#home,#cars,#keys{background-color:var(--ink)}
.veil{background:#0c102066}#end{background:#0c1020c4}
.soft{color:var(--soft)}.soft b{color:#fff}
:host{--ink:#0c1020;--panel:#121830;--line:#ffffff24;--text:#f3f6fb;--soft:#b4bfd3;--go:#5cf2e3;--race:#ffb02e;--a:var(--go)}
*{box-sizing:border-box}[hidden]{display:none!important}
#stage.race{--a:var(--race)}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;text-align:left}
button:focus-visible{outline:3px solid var(--a);outline-offset:3px}
h1,h2,p{margin:0}
h1,h2,.big{font-style:italic;font-weight:900;letter-spacing:-.02em;line-height:.95}
.screen{position:absolute;inset:0;overflow:auto}
.photo{background:url(menu-road.jpg) 60% 45%/cover}
.photo::before{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#0c1020f2 0,#0c1020c9 38%,#0c102026 72%)}
.in{position:relative;min-height:100%;padding:clamp(18px,4.5vh,48px) clamp(18px,4.5vw,72px);display:flex;flex-direction:column}
.key{display:inline-block;min-width:26px;padding:2px 7px;border:1px solid var(--line);border-radius:5px;font-size:12px;text-align:center;color:var(--soft)}

#home h1{font-size:clamp(44px,8.6vw,112px)}
#home .city{font-size:18px;color:var(--soft);margin:10px 0 clamp(20px,5vh,54px)}
.modes{display:grid;gap:12px;width:min(500px,100%)}
.mode{--a:var(--go);position:relative;display:grid;grid-template-columns:1fr auto;align-items:center;gap:2px 18px;padding:18px 22px;background:#121830d9;border:1px solid var(--line);border-left:6px solid var(--a);border-radius:4px 14px 14px 4px;transition:transform .16s,background .16s}
.mode.r{--a:var(--race)}
.mode:is(:hover,:focus-visible){background:var(--a);color:var(--ink);transform:translateX(10px)}
.mode:is(:hover,:focus-visible) span{color:var(--ink)}
.mode b{font:italic 900 32px/1.1 Arial}
.mode span{grid-column:1;color:var(--soft)}
.mode svg{grid-row:1/3;grid-column:2}
.last{margin-top:22px;color:var(--soft)}
.last button{padding:6px 0;color:#fff;text-decoration:underline;text-underline-offset:4px;text-decoration-color:var(--go)}
.foot{margin-top:auto;padding-top:22px;display:flex;gap:26px;flex-wrap:wrap;color:var(--soft)}
.foot button:hover{color:#fff}

#cars{background:radial-gradient(ellipse 46% 44% at 32% 46%,#6f82b8 0,#364575 45%,#121a35 100%)}#cars .in{padding-block:clamp(12px,2.6vh,40px)}
.top{display:flex;align-items:center;gap:18px;justify-content:space-between}
.back{padding:8px 0;color:var(--soft)}.back:hover{color:#fff}
.tag{color:var(--ink);background:var(--a);padding:5px 12px;border-radius:4px;font-weight:bold}
.main{flex:1;display:grid;grid-template-columns:minmax(0,1.6fr) minmax(270px,1fr);gap:clamp(16px,4vw,64px);align-items:center;padding:8px 0}
.show{position:relative;align-self:stretch;min-height:260px}.show>:is(h2,p){position:relative;z-index:1;pointer-events:none}
.stand{position:absolute;inset:0 -3vw -26px -4vw}.stand>*{position:absolute;inset:0;width:100%;height:100%}
.stand canvas{cursor:grab}.stand canvas:active{cursor:grabbing}
#say{position:absolute;left:0;bottom:0;color:var(--soft);font-size:13px;z-index:1;pointer-events:none}
.show h2{font-size:clamp(34px,5.6vw,76px)}
.show p{color:var(--soft);margin-top:8px}
.show img{object-fit:contain}
.show img.in-car{animation:roll .38s cubic-bezier(.2,.8,.3,1)}
@keyframes roll{from{transform:translateX(9%);opacity:0}}
.stat{display:grid;grid-template-columns:1fr auto;gap:5px 10px;margin-bottom:13px}
.stat span{color:var(--soft)}.stat b{font-size:17px;font-variant-numeric:tabular-nums}
.bar{grid-column:1/3;height:6px;background:#ffffff1c;border-radius:3px;overflow:hidden}
.bar i{display:block;height:100%;width:100%;transform-origin:left;background:var(--a);transition:transform .4s cubic-bezier(.2,.8,.3,1)}
.facts{display:flex;gap:22px;color:var(--soft);margin:4px 0 16px}.facts b{color:#fff}
.paint{display:flex;gap:7px;flex-wrap:wrap;margin-top:8px}
.paint button{width:30px;height:30px;border-radius:50%;border:2px solid #ffffff55}
.paint button[aria-pressed=true]{outline:3px solid var(--a);outline-offset:2px}
.rail{position:relative}
.strip{display:flex;gap:10px;overflow-x:auto;scrollbar-width:none;padding:3px;margin:-3px}
.strip::-webkit-scrollbar{display:none}
.strip>button{position:relative;flex:0 0 218px}
.strip.held{cursor:grabbing}.strip.held>button{pointer-events:none}
.strip em{position:absolute;top:6px;left:9px;font:bold 13px Arial;color:var(--soft);font-variant-numeric:tabular-nums}
.strip [aria-pressed=true] em{color:var(--a)}
.rail .go{position:absolute;top:0;bottom:0;width:52px;display:grid;place-items:center;font-size:30px;line-height:1;z-index:1}
.rail .go.l{left:-3px;background:linear-gradient(90deg,#121a35 45%,#121a3500)}.rail .go.r{right:-3px;background:linear-gradient(270deg,#121a35 45%,#121a3500)}
.rail .go:hover{color:var(--a)}
.strip button{padding:6px 10px 9px;background:#ffffff0d;border:1px solid transparent;border-bottom:4px solid #ffffff26;border-radius:10px 10px 3px 3px;text-align:center}
.strip button:hover{background:#ffffff1a}
.strip button[aria-pressed=true]{background:#ffffff21;border-bottom-color:var(--a)}
.strip img{display:block;width:100%;height:clamp(38px,8.5vh,72px);object-fit:contain;transform:scale(1.25)}
.bottom{display:flex;align-items:flex-end;gap:16px 34px;margin-top:16px;flex-wrap:wrap}
.opt label,.opt .l{display:block;color:var(--soft);margin-bottom:6px}
.seg{display:flex;border:1px solid var(--line);border-radius:9px;overflow:hidden}
.seg button{padding:10px 15px;min-width:42px;text-align:center}
.seg button+button{border-left:1px solid var(--line)}
.seg button:hover{background:#ffffff14}
.seg button[aria-pressed=true]{background:var(--a);color:var(--ink);font-weight:bold}
.start{margin-left:auto;padding:15px 34px;background:var(--a);color:var(--ink);font:italic 900 24px Arial;border-radius:6px 16px 16px 6px}
.start:hover{filter:brightness(1.12)}


.side{position:absolute;inset:0 auto 0 0;width:min(480px,100%);background:#0c1020eb;border-right:5px solid var(--a);padding:clamp(18px,5vh,54px) clamp(20px,3.4vw,50px);display:flex;flex-direction:column;overflow:auto}
.side h2{font-size:52px}
.side .now{color:var(--soft);margin:10px 0 clamp(14px,3.5vh,32px)}
.list{display:grid;gap:4px;margin:0 -14px}
.list button{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 14px;border-radius:8px;font-size:19px;font-weight:bold}
.list button:is(:hover,:focus-visible){background:#ffffff17}
.list .first{background:var(--a);color:var(--ink)}.list .first:is(:hover,:focus-visible){background:var(--a);filter:brightness(1.12)}
.list .first .key{color:var(--ink);border-color:#0006}
.quick{margin-top:auto;padding-top:22px;display:grid;gap:13px}
.row{display:flex;justify-content:space-between;align-items:center;gap:14px}.row .seg button{padding:7px 12px}
.row input{width:180px;accent-color:var(--a)}
.ask{background:#ffffff12;border-radius:12px;padding:18px}.ask p{margin-bottom:14px}
.ask div{display:flex;gap:10px}.ask button{padding:11px 18px;border-radius:8px;border:1px solid var(--line);font-weight:bold}.ask .yes{background:#ff5670;border-color:#ff5670;color:#1a0409}

.result{margin:auto;width:min(560px,100%)}
.result h2{font-size:clamp(52px,9vw,92px);color:var(--race)}
.result table{width:100%;border-collapse:collapse;margin:20px 0;font-size:17px;font-variant-numeric:tabular-nums}
.result td{padding:9px 10px;border-bottom:1px solid var(--line)}.result td:last-child{text-align:right}
.result .me{background:var(--race);color:var(--ink);font-weight:bold}
.acts{display:flex;gap:10px;flex-wrap:wrap}.acts button{padding:13px 20px;border:1px solid var(--line);border-radius:9px;font-weight:bold}.acts button:hover{background:#ffffff17}.acts .first{background:var(--race);color:var(--ink)}
.keys{display:grid;grid-template-columns:auto 1fr;gap:9px 14px;align-items:center;margin-bottom:22px}
@media(max-width:760px){
 .photo::before{background:#0c1020b0}
 .main{grid-template-columns:minmax(0,1fr);gap:10px}.show{min-height:0;height:300px}.stand{inset:50px -10px 10px}.strip{gap:7px}.strip>button{flex-basis:124px;padding:4px 3px 7px;font-size:12px}
 .start{margin:0;width:100%;text-align:center}.side{border-right:0}
 .seg button{padding:10px 12px;min-width:38px}
}
@media(max-height:600px) and (min-width:761px){.show h2{font-size:38px}.mode{padding:11px 20px}.stat{margin-bottom:8px}.side h2{font-size:38px}.list button{padding:9px 14px;font-size:17px}#home h1{font-size:60px}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
.paint input{width:34px;height:34px;padding:0;border:0;background:none;cursor:pointer}
.seg button:disabled{opacity:.35;cursor:default}
.side .opt{margin-bottom:20px}.side .seg{width:max-content;max-width:100%}
.result i{display:inline-block;width:12px;height:12px;border-radius:50%;border:1px solid #fff;margin-right:9px;vertical-align:-1px}
.plain{margin-top:0}.plain h2{font-size:52px;color:#fff;margin:14px 0 22px}.keys .key{font-size:14px;padding:6px 11px;color:#fff}
@media(any-pointer:coarse){.hint{display:none}.in,.side{padding-left:max(18px,env(safe-area-inset-left));padding-right:max(18px,env(safe-area-inset-right))}}`
function createMenu({tools,carFile}){
 const host=document.createElement('div')
 host.id='menu'
 document.body.append(host)
 const root=host.attachShadow({mode:'open'}),$=id=>root.getElementById(id),touch=matchMedia('(any-pointer:coarse)').matches
 const calmly=matchMedia('(prefers-reduced-motion:reduce)').matches,smooth=calmly?'auto':'smooth'
 root.innerHTML='<style>'+menuStyle+`</style><div id="stage">
 <section class="screen photo" id="home" hidden><div class="in">
  <h1>GAZINI BOS</h1><p class="city">Toshkent City ko‘chalarida</p>
  <div class="modes">
   <button class="mode" data-mode="tour"><b>Sayohat</b><span>Shahar bo‘ylab erkin yuring, trafik bilan</span><svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.800 7 11 7 11Z"/><circle cx="12" cy="10" r="2.500"/></svg></button>
   <button class="mode r" data-mode="race"><b>Poyga</b><span>5,6 km aylana, tunnel orqali, 0–5 raqib</span><svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 21V4h14v10H5M9.700 4v10M14.300 4v10M5 9h14"/></svg></button>
  </div>
  <p class="last" id="last" hidden><span></span> <button id="again">Davom ettirish</button></p>
  <div class="foot"><button id="homeKeys">Boshqaruv</button><button id="homeSet">Sozlamalar</button><span class="hint"><span class="key">↑</span> <span class="key">↓</span> tanlash &nbsp; <span class="key">Enter</span> ochish</span></div>
 </div></section>
 <section class="screen" id="cars" hidden><div class="in">
  <div class="top"><button class="back" id="toHome">← Bosh menyu</button><span class="tag" id="modeTag"></span></div>
  <div class="main">
   <div class="show"><h2 id="carName"></h2><p id="carNote"></p><div class="stand"><img id="carPic" alt=""><canvas id="car3d" aria-label="Mashinaning 3D modeli" style="visibility:hidden"></canvas></div><span id="say" role="status"></span></div>
   <div><div id="stats"></div><div class="facts" id="facts"></div><span class="soft">Rang: <b id="paintName"></b></span><div class="paint" id="paint"></div></div>
  </div>
  <div class="rail"><button class="go l" id="left" aria-label="Oldingi mashinalar" tabindex="-1">‹</button><div class="strip" id="strip"></div><button class="go r" id="right" aria-label="Keyingi mashinalar" tabindex="-1">›</button></div>
  <div class="bottom">
   <div class="opt raceOnly"><span class="l">Raqiblar soni</span><div class="seg" data-seg="rivals"></div></div>
   <div class="opt raceOnly"><span class="l">Raqiblar kuchi</span><div class="seg" data-seg="level"></div></div>
   <button class="start" id="start">Boshlash</button>
  </div>
 </div></section>
 <section class="screen veil" id="pause" hidden><div class="side" role="dialog" aria-label="Pauza">
  <h2>Pauza</h2><p class="now" id="now"></p>
  <div class="list" id="list"></div>
  <div class="ask" id="ask" hidden><p id="askText"></p><div><button class="yes" id="yes">Ha, chiqish</button><button id="no">Yo‘q, qolish</button></div></div>
  <div class="quick"><div class="row"><span>Ovoz</span><input type="range" min="0" max="100" data-volume aria-label="Ovoz"></div><div class="row"><span>Grafika</span><div class="seg" data-seg="picture"></div></div></div>
 </div></section>
 <section class="screen veil" id="setup" hidden><div class="side" role="dialog" aria-label="Poyga sozlamasi">
  <h2>Poyga</h2><p class="now">5,6 km, bitta aylana. Raqibsiz yurilsa, vaqtga qarshi.</p>
  <div class="opt"><span class="l">Raqiblar soni</span><div class="seg" data-seg="rivals"></div></div>
  <div class="opt"><span class="l">Raqiblar kuchi</span><div class="seg" data-seg="level"></div></div>
  <div class="acts"><button class="first" id="go">Boshlash</button><button id="setupBack">Orqaga</button></div>
 </div></section>
 <section class="screen" id="end" hidden><div class="in"><div class="result"><h2 id="place"></h2><p class="soft" id="behind"></p><table id="table"></table><div class="acts"><button class="first" id="re">Qaytadan</button><button id="endSetup">Raqiblarni o‘zgartirish</button><button id="endTour">Sayohatni davom ettirish</button><button id="other">Mashinani almashtirish</button><button id="endHome">Bosh menyu</button></div></div></div></section>
 <section class="screen" id="keys" hidden><div class="in"><div class="result plain"><button class="back" id="keysBack">← Orqaga</button><h2 id="keysTitle"></h2>
  <div class="keys" id="keysList"></div>
  <div class="quick" id="settings"><div class="row"><span>Ovoz</span><input type="range" min="0" max="100" data-volume aria-label="Ovoz"></div><div class="row"><span>Grafika</span><div class="seg" data-seg="picture"></div></div></div>
 </div></div></section>
</div>`
 // --- What was chosen last time.
 const read=(key,other)=>{try{return localStorage.getItem(key)??other}catch{return other}},save=(key,value)=>{try{localStorage.setItem(key,value)}catch{}}
 let last={}
 try{last=JSON.parse(read('neon.menu','{}'))??{}}catch{}
 const known=id=>Object.hasOwn(menuCars,id),asked=new URL(location.href).searchParams.get('car'),whole=(v,most,other)=>Number.isInteger(v)&&v>=0&&v<=most?v:other
 let car=known(asked)?asked:known(last.car)?last.car:'gentra',mode=last.mode==='race'?'race':'tour'
 const chosen={rivals:whole(last.rivals,5,3),level:whole(last.level,2,1)}
 const remember=()=>save('neon.menu',JSON.stringify({car,mode,...chosen,played}))
 let played=last.played===true,screen='',back='home',before='',game=null,room=null,looked=false,released=false,begin
 const choice=new Promise(done=>begin=done)
 // --- Rows of buttons of which one is pressed. The same row may stand on more than one screen.
 const PICTURE=['auto',480,720,1080]
 const SEGS={
  rivals:{names:['0','1','2','3','4','5'],get:()=>chosen.rivals,set(i){chosen.rivals=i;remember()}},
  level:{names:['Oson','O‘rta','Qiyin'],get:()=>chosen.level,set(i){chosen.level=i;remember()}},
  picture:{names:['Avto','480p','720p','1080p'],get:()=>PICTURE.findIndex(m=>String(m)===String(game?game.quality.mode:read('neonrush-quality','auto'))),
   set(i){if(game)game.quality.set(PICTURE[i]);else save('neonrush-quality',PICTURE[i])}}
 }
 function press(){
  for(const box of root.querySelectorAll('[data-seg]')){const at=SEGS[box.dataset.seg].get();[...box.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===at))}
  // Without opponents their strength means nothing.
  for(const box of root.querySelectorAll('[data-seg=level]'))for(const b of box.children)b.disabled=!chosen.rivals
 }
 for(const box of root.querySelectorAll('[data-seg]'))box.append(...SEGS[box.dataset.seg].names.map((name,i)=>{
  const b=document.createElement('button')
  b.textContent=name;b.onclick=()=>{SEGS[box.dataset.seg].set(i);press()}
  return b
 }))
 const volume=()=>{const v=Number(read('neon.volume','100'));return v>=0&&v<=100?v:100}
 for(const slider of root.querySelectorAll('[data-volume]'))slider.oninput=()=>{save('neon.volume',slider.value);game?.volume(slider.value/100)}
 // --- The cars. Best first; the rating is the mean of the four bars, so a new car finds its place by itself.
 const CARS=Object.fromEntries(Object.entries(menuCars).map(([id,c])=>{const p=profiles[id];return [id,{...c,name:p.name,hp:Math.round(p.kW*1.341),mass:p.mass,grip:p.grip,drive:{FWD:'oldi',RWD:'orqa',AWD:'to‘liq'}[p.drive],pic:id+'-show.webp'}]}))
 const COLOURS=[['Asl rang',''],['Oq','#f5f7ff'],['Qora','#181921'],['Kumush','#939eae'],['Qizil','#e51c34'],['Ko‘k','#1858e7'],['Yashil','#009565'],['Sariq','#ffba0a'],['Binafsha','#884ceb']]
 const num=(v,d=0)=>v.toFixed(d).replace('.',',').replace(/\B(?=(\d{3})+(?!\d))/g,' ')
 const most=k=>Math.max(...Object.values(CARS).map(c=>c[k])),least=k=>Math.min(...Object.values(CARS).map(c=>c[k]))
 const ROWS=[['Quvvat',c=>num(c.hp)+' ot kuchi',c=>Math.sqrt(c.hp/most('hp'))],['Eng katta tezlik',c=>num(c.top)+' km/soat',c=>c.top/most('top')],['0–100 km/soat',c=>num(c.sprint,1)+' s',c=>Math.sqrt(least('sprint')/c.sprint)],['Yo‘lni ushlashi',c=>num(c.grip,2)+' g',c=>c.grip/most('grip')]]
 $('stats').innerHTML=ROWS.map(r=>'<div class="stat"><span>'+r[0]+'</span><b></b><div class="bar"><i></i></div></div>').join('')
 const rating=c=>Math.round(100*ROWS.reduce((n,r)=>n+r[2](c),0)/ROWS.length)
 const order=Object.keys(CARS).sort((a,b)=>rating(CARS[b])-rating(CARS[a])||CARS[a].sprint-CARS[b].sprint),strip=$('strip')
 strip.append(...order.map(id=>{
  const c=CARS[id],b=document.createElement('button')
  b.innerHTML='<em title="Reyting">'+rating(c)+'</em><img alt="" draggable="false"><span>'+c.short+'</span>'
  b.children[1].src=c.pic;b.dataset.id=id;b.onclick=()=>pick(id)
  return b
 }))
 // Moving along the row: arrows at its ends, wheel, finger, or dragging with the mouse.
 function ends(){const far=strip.scrollWidth-strip.clientWidth;$('left').hidden=strip.scrollLeft<4;$('right').hidden=strip.scrollLeft>far-4}
 function centre(behavior=smooth){const b=strip.querySelector('[aria-pressed=true]');if(b&&strip.clientWidth)strip.scrollTo({left:b.offsetLeft-(strip.clientWidth-b.offsetWidth)/2,behavior});ends()}
 strip.onscroll=ends;addEventListener('resize',ends)
 $('left').onclick=()=>strip.scrollBy({left:-strip.clientWidth*.8,behavior:smooth})
 $('right').onclick=()=>strip.scrollBy({left:strip.clientWidth*.8,behavior:smooth})
 strip.addEventListener('wheel',e=>{if(strip.scrollWidth<=strip.clientWidth||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;e.preventDefault();strip.scrollLeft+=e.deltaY},{passive:false})
 let drag=null
 strip.onpointerdown=e=>{if(e.pointerType==='mouse'&&e.button===0)drag={x:e.clientX,at:strip.scrollLeft}}
 addEventListener('pointermove',e=>{if(!drag)return;const d=e.clientX-drag.x;if(Math.abs(d)>6)strip.classList.add('held');if(strip.classList.contains('held'))strip.scrollLeft=drag.at-d})
 for(const n of ['pointerup','pointercancel'])addEventListener(n,()=>{drag=null;strip.classList.remove('held')})
 // The colour of every car is kept, also one of the driver's own.
 const paintOf=()=>{const v=read('neon.paint.'+car,'');return /^#[0-9a-f]{6}$/i.test(v)?v:''}
 const own=document.createElement('input')
 own.type='color';own.title='Boshqa rang';own.setAttribute('aria-label','Boshqa rang')
 own.oninput=()=>{save('neon.paint.'+car,own.value);tint()}
 $('paint').append(...COLOURS.map(([name,value])=>{
  const b=document.createElement('button')
  b.title=name;b.setAttribute('aria-label',name);b.dataset.value=value
  b.style.background=value||'conic-gradient(#f33,#fe4,#1c9,#36f,#f33)'
  b.onclick=()=>{save('neon.paint.'+car,value);tint()}
  return b
 }),own)
 function tint(){
  const value=paintOf()
  room?.paint(value)
  $('paintName').textContent=COLOURS.find(c=>c[1]===value)?.[0]??value.toUpperCase()
  for(const b of $('paint').querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.value===value)
  own.value=value||'#e51c34'
 }
 function pick(id){
  car=id
  const c=CARS[id],p=$('carPic')
  $('carName').textContent=c.name;$('carNote').textContent=c.note
  p.src=c.pic;p.classList.remove('in-car');void p.offsetWidth;p.classList.add('in-car')
  ROWS.forEach((r,i)=>{const e=$('stats').children[i];e.children[1].textContent=r[1](c);e.querySelector('i').style.transform='scaleX('+r[2](c)+')'})
  let best=null
  try{best=JSON.parse(read('neon.race.2.'+id,'null'))?.time}catch{}
  $('facts').innerHTML='<span>Vazni <b>'+num(c.mass)+' kg</b></span><span>Yuritma <b>'+c.drive+'</b></span>'+(mode==='race'&&best>0?'<span>Rekord <b>'+menuTime(best)+'</b></span>':'')
  for(const b of strip.children)b.setAttribute('aria-pressed',b.dataset.id===id)
  tint()
  if(screen==='cars'){centre();look()}
 }
 function look(){if(room){looked=true;room.show(car)}}
 // --- The showroom comes when its tools are there; pictures stand in for it.
 function say(state){
  $('car3d').style.visibility=state==='ready'?'visible':'hidden';$('carPic').style.visibility=state==='ready'?'hidden':'visible'
  $('say').textContent=state==='loading'?'3D model yuklanmoqda…':state==='ready'?(touch?'Suring: aylanadi. Ikki barmoq: yaqinlashadi.':'Suring: aylanadi. G‘ildirak: yaqinlashadi.'):'3D model ochilmadi, surati ko‘rsatilyapti.'
 }
 async function furnish(){
  try{
   await tools()
   if(released)return
   room=createShowroom({canvas:$('car3d'),file:carFile,keep:touch?3:8,spin:!calmly,onState:say})
   tint()
   if(screen==='cars'){room.run(true);look()}
  }catch(e){console.error(e);if(!released)say('failed')}
 }
 // --- Going from screen to screen. '' is the drive itself.
 function show(name){
  screen=name
  host.hidden=!name
  document.body.classList.toggle('menu',!!name)
  for(const s of root.querySelectorAll('.screen'))s.hidden=s.id!==name
  $('stage').classList.toggle('race',name!=='home'&&(mode==='race'||name==='setup'))
  for(const e of root.querySelectorAll('.raceOnly'))e.hidden=mode!=='race'
  press()
  for(const slider of root.querySelectorAll('[data-volume]'))slider.value=volume()
  room?.run(name==='cars')
  if(name==='cars'){$('modeTag').textContent=mode==='race'?'Poyga':'Sayohat';pick(car);centre('auto')}
  if(name==='home'){$('last').hidden=!played;$('last').firstElementChild.textContent='Oxirgi safar: '+CARS[car].short+', '+(mode==='race'?'poyga':'sayohat')+'.'}
  if(name==='pause')pauseList()
  if(game){game.pause(['pause','setup','keys'].includes(name));game.coast(name==='end')}
  const first={home:'.mode',cars:'#strip [aria-pressed=true]',pause:'.first',setup:'#go',end:'.first',keys:'#keysBack'}[name]
  if(first)$(name).querySelector(first).focus({focusVisible:false,preventScroll:true})
  else root.activeElement?.blur()
 }
 // Cars that were shown leave so much memory behind that the city may lose its picture on a computer with
 // little of it. Then the page starts anew, straight into the drive, with a picture of the car as it stood.
 function start(){
  if(released)return
  played=true
  remember()
  if(looked){
   const picture=room.shown===car?room.picture():''
   room.close()
   try{sessionStorage.setItem('neon.view',picture)}catch{}
   return anew('go')
  }
  released=true
  let picture=''
  try{picture=sessionStorage.getItem('neon.view')??'';sessionStorage.removeItem('neon.view')}catch{}
  show('')
  begin({car,mode,picture})
 }
 // The city goes on being the same only for the same car: anything else starts the page anew.
 const anew=where=>{remember();try{history.replaceState(null,'',location.pathname+location.search.replace(/([?&])car=[^&]*&?/,'$1').replace(/[?&]$/,''))}catch{}location.hash=where;location.reload()}
 const drive=()=>show('')
 function race(){mode='race';remember();drive();game.race.start({...chosen})}
 function tour(){mode='tour';remember();game.race.quit();drive()}
 function setup(){before=screen;show('setup')}
 function ask(text,then){$('list').hidden=true;$('ask').hidden=false;$('askText').textContent=text;$('yes').onclick=then;$('no').focus()}
 function calm(){$('list').hidden=false;$('ask').hidden=true}
 $('no').onclick=()=>{calm();$('list').firstChild.focus()}
 function pauseList(){
  calm()
  const racing=game.race.active,leave=where=>()=>racing&&!game.race.result()?ask('Poyga tugamagan, natija saqlanmaydi. Baribir chiqasizmi?',()=>anew(where)):where==='home'?ask('Bosh menyuga chiqasizmi?',()=>anew(where)):anew(where)
  $('now').textContent=CARS[car].short+', '+(racing?'poyga. '+game.race.now():'sayohat')
  const list=[['Davom etish','Esc',drive],racing?['Poygani qaytadan boshlash','P',race]:['Garajdan qayta boshlash','',()=>{game.restart();drive()}],
   racing?['Raqiblarni o‘zgartirish','',setup]:['Poygaga o‘tish','P',setup],...(racing?[['Sayohatga o‘tish','',tour]]:[]),
   ['Mashinani almashtirish','',leave('cars')],['Boshqaruv','',()=>help(false)],['Bosh menyuga chiqish','',leave('home')]]
  $('list').replaceChildren(...list.map(([text,key,act],i)=>{
   const b=document.createElement('button')
   b.textContent=text;b.onclick=act
   if(key&&!touch){const k=document.createElement('span');k.className='key';k.textContent=key;b.append(k)}
   if(!i)b.className='first'
   return b
  }))
 }
 const KEYS=touch?[['◀ ▶','rul'],['GAZ, Tormoz','yurish; to‘xtagach tormoz orqaga yurgizadi'],['DRIFT','qo‘l tormozi'],['Kamera','salon yoki tashqaridan'],['Tiklash','mashinani tuzatish']]
  :[['W A S D / ↑ ← ↓ →','gaz, rul, tormoz'],['Space','qo‘l tormozi, drift'],['C','kamera: salon yoki tashqaridan'],['Sichqoncha','atrofga qarash'],['M','avto yoki qo‘lda uzatma'],['Q E','qo‘lda uzatma almashtirish'],['R','mashinani tuzatish'],['G','tasvir sifati va FPS'],['P','poyga'],['Esc','pauza']]
 $('keysList').innerHTML=KEYS.map(k=>'<span class="key">'+k[0]+'</span><span>'+k[1]+'</span>').join('')
 function help(settings){back=screen;$('keysTitle').textContent=settings?'Sozlamalar':'Boshqaruv';$('keysList').hidden=settings;$('settings').hidden=!settings;show('keys')}
 // The table goes on changing while the others are still on their way.
 function table({place,rows}){
  $('place').textContent=place===1?'G‘alaba!':place+'-o‘rin'
  const me=rows[place-1],near=rows[place===1?1:0]
  $('behind').textContent='Vaqtingiz '+menuTime(me.time)+'.'+(near?.time!=null?(place===1?' Ikkinchi o‘rindan oldinda: ':' Birinchi o‘ringacha: ')+num(Math.abs(me.time-near.time),2)+' s.':'')
  $('table').replaceChildren(...rows.map((r,i)=>{
   const row=document.createElement('tr'),dot=document.createElement('i')
   if(r.me)row.className='me'
   if(r.colour)dot.style.background=r.colour;else dot.hidden=true
   row.insertCell().textContent=i+1
   row.insertCell().append(dot,r.name)
   row.insertCell().textContent=r.time===null?'yo‘lda…':menuTime(r.time)
   return row
  }))
 }
 for(const b of root.querySelectorAll('[data-mode]'))b.onclick=()=>{mode=b.dataset.mode;show('cars')}
 $('again').onclick=$('start').onclick=start
 $('toHome').onclick=()=>show('home')
 $('homeKeys').onclick=()=>help(false);$('homeSet').onclick=()=>help(true);$('keysBack').onclick=()=>show(back)
 $('go').onclick=$('re').onclick=race;$('setupBack').onclick=()=>show(before);$('endSetup').onclick=setup;$('endTour').onclick=tour
 $('other').onclick=()=>anew('cars');$('endHome').onclick=()=>anew('home')
 const open=()=>{if(screen===''&&game?.ready())show('pause')}
 for(const b of document.querySelectorAll('[data-pause]'))b.onclick=()=>{b.blur();open()}
 // Nobody drives a page that is not seen.
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&game?.running)open()})
 // First of all listeners: while a screen is open no key reaches the car.
 addEventListener('keydown',e=>{
  if(screen===''){
   if(e.repeat||!game?.ready())return
   if(e.code==='Escape'){e.stopImmediatePropagation();open()}
   if(e.code==='KeyP'){e.stopImmediatePropagation();game.race.active?race():setup()}
   return
  }
  e.stopImmediatePropagation()
  if(e.ctrlKey||e.metaKey||e.altKey)return
  const at=root.activeElement
  if(e.code==='Escape'){
   if(e.repeat)return
   if(screen==='pause')$('ask').hidden?drive():$('no').click()
   else if(screen==='cars')show('home')
   else if(screen==='keys')show(back)
   else if(screen==='setup')show(before)
   return
  }
  if(e.code==='KeyP'&&!e.repeat&&game&&(screen==='end'||screen==='pause'))return game.race.active?race():setup()
  const step={ArrowRight:1,ArrowLeft:-1}[e.code]
  if(screen==='cars'&&(!at||at.parentNode===strip)){
   if(step){pick(order[(order.indexOf(car)+step+order.length)%order.length]);strip.querySelector('[aria-pressed=true]').focus({preventScroll:true});e.preventDefault()}
   if(e.code==='Enter'&&!e.repeat){e.preventDefault();start()}
  }
  const down={ArrowDown:1,ArrowUp:-1}[e.code],box=screen==='home'?root.querySelector('.modes'):screen==='pause'&&$('ask').hidden?$('list'):null
  if(box&&down&&at?.type!=='range'){const l=[...box.children];l[(l.indexOf(at)+down+l.length)%l.length].focus();e.preventDefault()}
 },true)
 setInterval(()=>{
  const result=game?.race.result()
  if(!result)return
  if(screen===''&&result.since>1.6)show('end')
  if(screen==='end')table(result)
 },300)
 // Where the page was asked to open: #home, #cars, or #go straight into the drive.
 const where=location.hash.slice(1)
 try{if(where)history.replaceState(null,'',location.href.split('#')[0])}catch{}
 pick(car)
 if(where==='go')start()
 else{show(where==='cars'?'cars':'home');requestAnimationFrame(()=>setTimeout(furnish))}
 return {
  choice,
  // The city needs the memory of the showroom.
  release(){room?.close();room=null;$('home').remove();$('cars').remove()},
  // Called by the game when it stands.
  attach(value){game=value;game.volume(volume()/100)},
  // The loading screen is gone.
  begin(){if(mode==='race')race()},
  get mode(){return mode}
 }
}
const menuTime=t=>{
 const n=Math.floor(t*100+1e-6)
 return Math.floor(n/6000)+':'+String(Math.floor(n/100)%60).padStart(2,'0')+'.'+String(n%100).padStart(2,'0')
}
