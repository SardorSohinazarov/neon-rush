// Free camera over the city, for checking the map. index.html loads this file on the developer's
// own computer only (localhost or an opened file), so the published game has neither key nor button.
function setupCityView({T,scene,camera,elevation,limit,car,available,enter}){
 const {clamp}=T.MathUtils
 const style=document.createElement('style')
 style.textContent=`
#overview{position:fixed;inset:0;z-index:20;cursor:grab;touch-action:none}
#overview[hidden]{display:none}
#overview:active{cursor:grabbing}
#overview p{position:absolute;left:12px;top:12px;margin:0;padding:10px 14px;border-radius:12px;background:#100e29d9;font:13px/1.7 Arial;pointer-events:none}
#overview button,#overviewButton{position:fixed;top:14px;padding:9px 13px;color:#fff;background:#100e29d9;border:1px solid #57fff566;border-radius:12px;font:bold 13px Arial;cursor:pointer}
#overview button{right:max(1.5vw,12px)}
#overviewButton{right:calc(max(1.5vw,12px) + 105px);z-index:3}
body.painting #overviewButton{display:none}
body.overview>:not(canvas):not(#overview):not(#credit){visibility:hidden!important}`
 document.head.append(style)
 const button=document.createElement('button')
 button.id='overviewButton'
 button.textContent='Yuqoridan (V)'
 const layer=document.createElement('div')
 layer.id='overview'
 layer.hidden=true
 layer.innerHTML='<p><b>Sichqoncha</b> surish · <b>O‘ng tugma</b> burish va qiyalatish · <b>G‘ildirak</b> yaqinlashtirish<br>'+
  '<b>W A S D</b> yurish · <b>Q E</b> burish · <b>Shift</b> tezroq · <b>F</b> mashinaga · <b>R</b> butun shahar · <b>V</b> chiqish<br><span></span></p><button>Chiqish (V)</button>'
 document.body.append(button,layer)
 const info=layer.querySelector('span')
 // The camera circles a point on the ground.
 const whole={x:0,z:0,distance:1400,angle:0,pitch:1}
 const at={...whole},held=new Set()
 let saved=null,drag=null

 const metresPerPixel=()=>2*at.distance*Math.tan(camera.fov*Math.PI/360)/innerHeight
 // Moves the point by metres to the right and forward, as seen on the screen.
 function move(right,forward){
  const s=Math.sin(at.angle),c=Math.cos(at.angle),edge=limit*1.8
  at.x=clamp(at.x+right*c-forward*s,-edge,edge)
  at.z=clamp(at.z-right*s-forward*c,-edge,edge)
 }
 const slope=()=>Math.max(.25,Math.sin(at.pitch))
 function open(){
  if(saved||!available())return
  saved={leave:enter(),fov:camera.fov,near:camera.near,far:camera.far,haze:scene.fog.density,levels:[]}
  camera.clearViewOffset()
  camera.fov=45
  camera.far=9000
  scene.fog.density=.00008
  // Road markings and kerbs are left out a few hundred metres away. Keep them from up here.
  scene.traverse(o=>{
   const last=o.isLOD&&o.levels[o.levels.length-1]
   if(!last||last.object.isMesh||last.object.children.length)return
   saved.levels.push([last,last.distance])
   last.distance*=4
  })
  document.body.classList.add('overview')
  layer.hidden=false
 }
 function close(){
  if(!saved)return
  const {leave,fov,near,far,haze,levels}=saved
  saved=drag=null
  held.clear()
  Object.assign(camera,{fov,near,far})
  camera.updateProjectionMatrix()
  scene.fog.density=haze
  for(const [level,distance] of levels)level.distance=distance
  layer.hidden=true
  document.body.classList.remove('overview')
  leave()
 }
 button.onclick=()=>{button.blur();open()}
 layer.querySelector('button').onclick=e=>{e.currentTarget.blur();close()}
 // Runs before the game's own keys, which must not react while the city is viewed.
 addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||!saved&&e.code!=='KeyV')return
  if(/^F\d+$/.test(e.code))return
  e.stopImmediatePropagation()
  e.preventDefault()
  if(!e.repeat){
   if(e.code==='KeyV')return saved?close():open()
   if(e.code==='Escape')return close()
   if(e.code==='KeyR')Object.assign(at,whole)
   if(e.code==='KeyF')Object.assign(at,{x:car.position.x,z:car.position.z,distance:60})
  }
  held.add(e.code)
 },true)
 addEventListener('keyup',e=>held.delete(e.code),true)
 addEventListener('blur',()=>held.clear())
 layer.oncontextmenu=e=>e.preventDefault()
 layer.onpointerdown=e=>{
  if(e.target!==layer||drag)return
  layer.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,turn:e.button!==0}
 }
 layer.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  drag.x=e.clientX;drag.y=e.clientY
  if(drag.turn){
   at.angle-=dx*.005
   at.pitch=clamp(at.pitch+dy*.005,.06,1.55)
  }else{
   const m=metresPerPixel()
   move(-dx*m,dy*m/slope())
  }
 }
 layer.onlostpointercapture=()=>{drag=null}
 // Zooms towards the place under the cursor.
 layer.addEventListener('wheel',e=>{
  e.preventDefault()
  const before=metresPerPixel()
  at.distance=clamp(at.distance*Math.exp(clamp(e.deltaY*(e.deltaMode?33:1),-300,300)*.0015),12,2600)
  const change=before-metresPerPixel()
  move((e.clientX-innerWidth/2)*change,(innerHeight/2-e.clientY)*change/slope())
 },{passive:false})

 return {
  get active(){return saved!==null},
  update(dt){
   const key=(...codes)=>Number(codes.some(c=>held.has(c)))
   const step=at.distance*.7*dt*(key('ShiftLeft','ShiftRight')?2.5:1)
   move((key('KeyD','ArrowRight')-key('KeyA','ArrowLeft'))*step,(key('KeyW','ArrowUp')-key('KeyS','ArrowDown'))*step)
   at.angle+=(key('KeyQ')-key('KeyE'))*1.2*dt
   const ground=elevation(at.x,at.z),flat=at.distance*Math.cos(at.pitch)
   const X=at.x+flat*Math.sin(at.angle),Z=at.z+flat*Math.cos(at.angle)
   camera.position.set(X,Math.max(ground+at.distance*Math.sin(at.pitch),elevation(X,Z)+1.5),Z)
   camera.lookAt(at.x,ground,at.z)
   // A nearer plane than needed makes thin road layers flicker from high up.
   camera.near=clamp(at.distance/200,.1,5)
   camera.updateProjectionMatrix()
   const text='x '+Math.round(at.x)+' · z '+Math.round(at.z)+' · kamera balandligi '+Math.round(camera.position.y-ground)+' m'
   if(info.textContent!==text)info.textContent=text
  }
 }
}
