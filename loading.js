// The loading screen: which car is on its way, shown before and after the page change.
// Building the city keeps the page busy for many seconds. Only CSS animations of transform and
// opacity go on moving meanwhile, so the screen uses nothing else.
const carThumb=code=>code+(code==='cobalt'||code==='gentra'?'-thumb.png':'-thumb.webp')
const pause=ms=>new Promise(done=>setTimeout(done,ms))
// Two frames, so that the picture is really on the screen. A hidden tab draws no frames.
const nextPaint=()=>Promise.race([pause(500),new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(done))))])
// view: a picture of the car as it stood in the menu.
function showLoading(profile,view){
 const arrival=document.getElementById('arrival'),picture=arrival.querySelector('img')
 picture.src=view||carThumb(Object.keys(profiles).find(k=>profiles[k]===profile))
 arrival.querySelector('#loadingCar').textContent=profile.name
 arrival.querySelector('button').hidden=true
 arrival.classList.remove('fly')
 arrival.hidden=false
 return Promise.race([pause(800),picture.decode().catch(()=>{})]).then(nextPaint)
}
// The browser may hold back the first picture of a new page. Heavy work started before it
// leaves an empty window until the work is done.
function firstPaint(){
 return Promise.race([pause(1500),new Promise(done=>{
  try{new PerformanceObserver(list=>{
   if(list.getEntriesByName('first-contentful-paint').length)done()
  }).observe({type:'paint',buffered:true})}catch{}
 })])
}
// Back to a page the browser kept: it was left with the loading screen on.
addEventListener('pageshow',e=>{if(e.persisted)document.getElementById('arrival').hidden=true})
