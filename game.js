const T=THREE, scene=new T.Scene(), camera=new T.PerspectiveCamera(62,innerWidth/innerHeight,.1,650)
const touchDevice=matchMedia('(any-pointer:coarse)').matches
const renderer=new T.WebGLRenderer({antialias:!touchDevice})
document.body.append(renderer.domElement)
function resize(){
 camera.aspect=innerWidth/innerHeight
 camera.updateProjectionMatrix()
 renderer.setSize(innerWidth,innerHeight)
}
onresize=resize
resize()
scene.fog=new T.FogExp2(0xa55d9a,.007)
const sky=document.createElement('canvas')
sky.width=1024;sky.height=768
const ctx=sky.getContext('2d'), grad=ctx.createLinearGradient(0,0,0,500)
;['#191345','#5a3397','#d44d98','#ff976c','#ffc781'].forEach((c,i)=>grad.addColorStop(i/4,c))
ctx.fillStyle=grad;ctx.fillRect(0,0,1024,768)
const rearSky=sky.cloneNode()
rearSky.getContext('2d').drawImage(sky,0,0)
const rearBackground=new T.CanvasTexture(rearSky)
rearBackground.colorSpace=T.SRGBColorSpace
ctx.beginPath();ctx.arc(530,274,81,0,Math.PI*2);ctx.clip()
ctx.fillStyle='#fff4ae';ctx.fillRect(440,190,180,83)
for(let i=0;i<8;i++)ctx.fillRect(440,275+i*11,180,10-i)
scene.background=new T.CanvasTexture(sky)
scene.background.colorSpace=T.SRGBColorSpace
scene.add(new T.HemisphereLight(0xffedff,0x9077ff,2))
const light=new T.DirectionalLight(0xffdbc0,2)
light.position.set(5,8,3);scene.add(light)
const cube=new T.BoxGeometry(), car=new T.Group()
scene.add(car)
const panels=[]
const wheels=[],tyreRadius=.39
const shadow=buildCoupe(T,car,panels,wheels,tyreRadius)
// Bake each panel into car space so adjoining surfaces crease together.
for(const m of panels){
 m.updateMatrix()
 const g=m.geometry
 g.applyMatrix4(m.matrix)
 m.position.set(0,0,0);m.rotation.set(0,0,0);m.scale.setScalar(1)
 m.userData.original=g.attributes.position.array.slice()
 g.setAttribute('color',new T.BufferAttribute(new Float32Array(m.userData.original.length).fill(1),3))
 m.material.vertexColors=true
}
function reshape(hit){
 const force=hit?T.MathUtils.clamp((hit.speed-2)/30,0,1):0
 if(hit&&!force)return
 const radius=.44+force*.83
 for(const m of panels){
  const g=m.geometry,{position:p,color}=g.attributes,base=m.userData.original
  if(!hit){
   p.array.set(base);color.array.fill(1)
  }else{
   for(let i=0;i<p.count;i++){
    const X=base[3*i],Y=base[3*i+1],Z=base[3*i+2]
    const dist=Math.hypot(X-hit.localX,(Y-.56)*1.32,Z-hit.localZ)
    if(dist>=radius)continue
    const weight=force*(1-T.MathUtils.smoothstep(dist,0,radius))
    const fold=Math.sin(17*X+13*Z+Y*8)*Math.cos(19*Y-4*Z)
    const depth=weight*(.49+.10*fold)
    const dx=T.MathUtils.clamp(p.getX(i)-X+hit.inX*depth,-.48,.48)
    const dz=T.MathUtils.clamp(p.getZ(i)-Z+hit.inZ*depth,-.64,.64)
    const dy=T.MathUtils.clamp(p.getY(i)-Y+weight*(.13*fold+.05),-.14,.18)
    p.setXYZ(i,X+dx,Y+dy,Z+dz)
    const shade=Math.max(.14,color.getX(i)-weight*(.65+.25*fold))
    color.setXYZ(i,shade,shade,shade)
   }
  }
  p.needsUpdate=color.needsUpdate=true
  g.computeVertexNormals()
  g.computeBoundingSphere()
 }
}
function steerAngle(){
 return -steer*.55/(1+(Math.abs(v)/14)**2)
}
function tyreAngle(x,z){
 const angle=steerAngle()
 return z<0?Math.atan2(2.7*Math.sin(angle),2.7*Math.cos(angle)+x*Math.sin(angle)):0
}
// City blocks, in metres
const parts=[], buildings=[], limit=332
function block(x,y,z,w,h,d,color){
 const matrix=new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z)
 parts.push([matrix,new T.Color(color)])
}
block(0,-.1,0,680,.2,680,0x302c46)
let seed=42
function random(){seed=seed*16807%2147483647;return seed/2147483647}
for(let i=-4;i<4;i++)for(let j=-4;j<4;j++){
 const x=i*80+40,z=j*80+40
 block(x,.025,z,56,.05,56,0x514665)
 for(const s of [-1,1]){
  block(x+s*28,.06,z,.16,.04,56,0x55fafa)
  block(x,.06,z+s*28,56,.04,.16,0xff4190)
  for(const t of [-1,1]){
   const X=x+s*14,Z=z+t*14,h=8+Math.floor(random()**2*46)
   block(X,h/2,Z,22,h,22,0x241d41)
   buildings.push({x:X,z:Z,h})
   const tint=random()<.5?0xe76eac:0x718bce
   for(let k=3;k<h;k+=3)block(X,k,Z,22.1,.23,22.1,tint)
   block(X,2,Z,22.15,.65,22.15,0xffc894)
   block(x+s*27,3,z+t*24,.2,6,.2,0x17152e)
   block(x+s*27,6,z+t*24,1.8,.18,1.8,0xffefbf)
  }
 }
}
for(let a=-320;a<=320;a+=80){
 for(let b=-308;b<320;b+=8){
  if(Math.abs(b%80)<11 || Math.abs(b%80)>69)continue
  for(const offset of [-6,0,6]){
   const c=offset?0xece0df:0xffba54
   block(a+offset,.012,b,.16,.02,4,c)
   block(b,.012,a+offset,4,.02,.16,c)
  }
 }
}
for(const s of [-1,1]){
 block(limit*s,.6,0,.5,1.2,665,0xff4578)
 block(0,.6,limit*s,665,1.2,.5,0xff4578)
}
const city=new T.InstancedMesh(cube,new T.MeshBasicMaterial(),parts.length)
parts.forEach(([m,c],i)=>{city.setMatrixAt(i,m);city.setColorAt(i,c)})
scene.add(city)
const keys=new Set(),clock=new T.Clock()
let x,z,v,yaw,heading,steer,spin,slip,drifting
const engine=new Powertrain(tyreRadius)
const readout=document.querySelector("#transmission")
const driftLabel=document.querySelector('#drift')
// Reuse the oldest rubber marks and smoke puffs during long runs.
const marks=new T.InstancedMesh(cube,new T.MeshBasicMaterial({color:0x110e1d}),1600)
marks.frustumCulled=false
marks.count=0
scene.add(marks)
const segment=new T.Object3D(),last=[null,null]
let markIndex=0,puffIndex=0,smokeTime=0
const cloud=document.createElement('canvas')
cloud.width=cloud.height=96
const brush=cloud.getContext('2d')
for(let i=0;i<22;i++){
 const u=28+40*Math.random(),w=28+40*Math.random()
 const fade=brush.createRadialGradient(u,w,0,u,w,27)
 fade.addColorStop(0,'rgba(231,226,255,.45)')
 fade.addColorStop(1,'rgba(213,207,248,0)')
 brush.fillStyle=fade
 brush.fillRect(0,0,96,96)
}
const mist=new T.CanvasTexture(cloud)
mist.colorSpace=T.SRGBColorSpace
const puffs=Array.from({length:80},()=>{
 const p=new T.Sprite(new T.SpriteMaterial({map:mist,depthWrite:false,transparent:true}))
 p.visible=false
 scene.add(p)
 return p
})
let audio,volume,whine
let motor,tone,exhaust,engineGain,muted=false
function updateEngine(dt,t){
 const rpm=engine.rpm+Math.sin(t*13)*15
 const rev=rpm/7400,load=engine.limit?0:engine.throttle
 readout.textContent=(engine.gear?(engine.manual?'M':'D')+engine.gear:'R')+'  ·  '+Math.round(engine.rpm/10)*10+' RPM'
 if(!audio)return
 motor.frequency.setTargetAtTime(rpm/60,t,.085)
 tone.frequency.setTargetAtTime(300+rev*680+load*830,t,.08)
 exhaust.gain.setTargetAtTime(.07+load*.17+rev*.12,t,.06)
 const level=(.046+rev*.08+load*.125)*(1-.6*engine.shift/.24)
 engineGain.gain.setTargetAtTime(muted?0:level,t,.045)
}
function startSound(){
 if(audio){if(audio.state==='suspended')audio.resume();return}
 if(!window.AudioContext)return
 audio=new AudioContext()
 volume=audio.createGain()
 volume.gain.value=0
 volume.connect(audio.destination)
 const noise=audio.createBufferSource()
 noise.buffer=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate)
 crashNoise=noise.buffer
 const data=noise.buffer.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 noise.loop=true
 // Broadband tyre hiss plus a narrow, changing squeal.
 for(const q of [1,24]){
  const filter=audio.createBiquadFilter(),mix=audio.createGain()
  filter.type='bandpass'
  filter.frequency.value=q===1?1900:950
  filter.Q.value=q
  mix.gain.value=q===1?.38:2.6
  if(q===24)whine=filter.frequency
  noise.connect(filter).connect(mix).connect(volume)
 }
 // Four-cylinder firing pulses with quieter crankshaft and exhaust harmonics.
 motor=audio.createOscillator()
 const harmonics=Float32Array.from([0,.28,1,.15,.61,.12,.34,.08,.23,.05,.17,.04,.09])
 motor.setPeriodicWave(audio.createPeriodicWave(new Float32Array(harmonics.length),harmonics))
 motor.frequency.value=15
 tone=audio.createBiquadFilter()
 tone.type='lowpass'
 exhaust=audio.createGain()
 engineGain=audio.createGain()
 engineGain.gain.value=0
 noise.connect(exhaust).connect(tone)
 motor.connect(tone).connect(engineGain).connect(audio.destination)
 motor.start()
 noise.start()
}
function effects(dt){
 updateEngine(dt,audio?audio.currentTime:performance.now()/1000)
 const strength=drifting?Math.min(1,.2+Math.abs(lateral)/16+(engine.burnout?.65:0)):0
 if(audio){
  const t=audio.currentTime
  volume.gain.setTargetAtTime(muted?0:strength*.42,t,.045)
  whine.setTargetAtTime(740+strength*490+50*Math.sin(t*39),t,.02)
 }
 for(const p of puffs)if(p.visible){
  const a=p.userData.age+=dt
  p.position.y+=dt*.94
  p.position.x+=dt*p.userData.wind
  p.scale.setScalar(.75+a*2.3)
  p.material.opacity=p.userData.alpha*Math.max(0,1-a/1.35)**2
  if(a>=1.35)p.visible=false
 }
 if(!drifting){last.fill(null);smokeTime=0;return}
 smokeTime-=dt
 for(let i=0;i<2;i++){
  if(!wheels[1+i*2].grounded||vehicle.chassis.position.y>1){last[i]=null;continue}
  const offset=i? .95:-.95
  const X=x+offset*Math.cos(yaw)+1.35*Math.sin(yaw)
  const Z=z-offset*Math.sin(yaw)+1.35*Math.cos(yaw)
  const prev=last[i]
  if(prev){
   const dx=X-prev.X,dz=Z-prev.Z,len=Math.hypot(dx,dz)
   segment.position.set(X-dx/2,.065,Z-dz/2)
   segment.rotation.y=Math.atan2(dx,dz)
   segment.scale.set(.31,.008,len+.04)
   segment.updateMatrix()
   marks.setMatrixAt(markIndex,segment.matrix)
   markIndex=(markIndex+1)%marks.instanceMatrix.count
   marks.count=Math.min(marks.count+1,marks.instanceMatrix.count)
   marks.instanceMatrix.needsUpdate=true
  }
  last[i]={X,Z}
  if(smokeTime<=0){
   const p=puffs[puffIndex++%puffs.length]
   p.visible=true
   p.position.set(X,.25,Z)
   p.scale.setScalar(.72)
   p.material.rotation=Math.random()*6.28
   p.material.opacity=.3+.4*strength
   p.userData={age:0,wind:Math.random()-.5,alpha:p.material.opacity}
  }
 }
 if(smokeTime<=0)smokeTime=.035
}
let lateral,impact,crashNoise,hit,shake=0,cooldown=0
const sparks=[]
const streaks=new T.BufferGeometry()
const ends=new T.BufferAttribute(new Float32Array(96*6),3)
streaks.setAttribute('position',ends)
const colors=[]
for(let i=0;i<96;i++)colors.push(1,.13,.01,1,.92,.4)
streaks.setAttribute('color',new T.Float32BufferAttribute(colors,3))
const spray=new T.LineSegments(streaks,new T.LineBasicMaterial({
 vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false
}))
spray.frustumCulled=false
scene.add(spray)
function crashSound(k){
 if(!audio||muted)return
 const t=audio.currentTime
 // Short metallic crack over a lower, longer body thump.
 for(const bass of [true,false]){
  const source=audio.createBufferSource(),filter=audio.createBiquadFilter()
  const gain=audio.createGain(),duration=bass?.13+.36*k:.07+.2*k
  source.buffer=crashNoise
  filter.type='bandpass'
  filter.Q.value=bass?.65:1.2
  filter.frequency.setValueAtTime(bass?235:2300+2000*k,t)
  filter.frequency.exponentialRampToValueAtTime(bass?65:670,t+duration)
  gain.gain.setValueAtTime((bass?2.6:.62)*k,t)
  gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
  source.connect(filter).connect(gain).connect(audio.destination)
  source.start(t,Math.random())
  source.stop(t+duration)
 }
}
function collisionEffects(dt){
 cooldown=Math.max(0,cooldown-dt)
 shake*=Math.exp(-10*dt)
 if(hit && !cooldown){
  reshape(hit)
  const {X,Z,nx,nz,speed}=hit
  const k=Math.min(1,speed/32)**.75
  crashSound(k)
  shake=k
  cooldown=.16
  for(let i=0;i<Math.round(48*k)&&sparks.length<96;i++){
   const along=(Math.random()-.5)*(5+20*k)
   const out=1+Math.random()*9*k
   sparks.push({x:X,y:Math.max(.15,hit.Y),z:Z,vx:nx*out+nz*along,vz:nz*out-nx*along,
    vy:1+Math.random()*5*k,life:.14+Math.random()*.42*k})
  }
 }
 hit=null
 for(let i=sparks.length-1;i>=0;i--){
  const p=sparks[i]
  p.life-=dt
  p.vy-=16*dt
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt
  if(p.y<.06||p.life<=0){sparks.splice(i,1);continue}
 }
 sparks.forEach((p,i)=>{
  const tail=Math.min(.026,p.life)
  ends.setXYZ(i*2,p.x-p.vx*tail,p.y-p.vy*tail,p.z-p.vz*tail)
  ends.setXYZ(i*2+1,p.x,p.y,p.z)
 })
 ends.needsUpdate=true
 streaks.setDrawRange(0,sparks.length*2)
}
const vehicle=makeVehicle()
let accumulator=0
const rig={snap:true,angle:0,bank:0,surge:0,vx:0,vz:0,distance:7.3}
function reset(startX=3){
 rig.snap=true
 accumulator=0
 engine.reset()
 for(const {pivot,wheel} of wheels)pivot.rotation.y=wheel.rotation.x=0
 vehicle.resetBody(startX,42)
 reshape(null)
 hit=null
 shake=cooldown=sparks.length=0
 lateral=impact=0

 last.fill(null)
 marks.count=markIndex=0
 for(const p of puffs)p.visible=false
 x=startX;z=42;v=yaw=heading=steer=spin=slip=0
 drifting=false
}
reset()
let inside=false
let orbit=0,dragX=null,zoom=0
renderer.domElement.onpointerdown=e=>{
 if(inside||e.button!==0)return
 renderer.domElement.setPointerCapture(e.pointerId)
 dragX=e.clientX
}
renderer.domElement.onpointermove=e=>{
 if(dragX===null)return
 orbit+=(e.clientX-dragX)*2*Math.PI/innerWidth
 dragX=e.clientX
}
renderer.domElement.onlostpointercapture=()=>{
 dragX=null
 orbit=Math.atan2(Math.sin(orbit),Math.cos(orbit))
}
const cab=document.querySelector('#cab'),wheelView=document.querySelector('#wheel')
const keyboard=new Set(), fingers=new Map()
onkeydown=e=>{
 keyboard.add(e.code)
 press(e)
}
function press(e){
 if(!e.repeat&&e.code==='KeyM')engine.manual=!engine.manual
 if(!e.repeat&&engine.manual&&['KeyQ','KeyE'].includes(e.code))
  engine.change(engine.gear+(e.code==='KeyE'?1:-1),v)
 if(e.code==='KeyC'&&!e.repeat){
  inside=!inside
  cab.hidden=car.visible=!inside
  document.body.classList.toggle('inside',inside)
  rig.snap=true
 }
 if(['Space','KeyW','KeyS','ArrowUp','ArrowDown'].includes(e.code)&&!e.repeat){
  muted=false
  startSound()
 }
 if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault()
 if(e.code==='KeyT'&&!e.repeat)reset(8)
 if(e.code==='KeyY'&&!e.repeat)reset(6)
 keys.add(e.code);if(e.code==='KeyR')reset()
}
function release(code){
 if(!keyboard.has(code)&&![...fingers.values()].includes(code))keys.delete(code)
}
onkeyup=e=>{
 keyboard.delete(e.code)
 release(e.code)
}
const pad=document.querySelector('#pad')
pad.oncontextmenu=e=>e.preventDefault()
for(const button of pad.querySelectorAll('[data-code]')){
 const code=button.dataset.code
 button.onpointerdown=e=>{
  if(e.button!==0)return
  button.setPointerCapture(e.pointerId)
  fingers.set(e.pointerId,code)
  button.classList.add('pressed')
  press({code,preventDefault:()=>e.preventDefault()})
 }
 button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>{
  if(!fingers.delete(e.pointerId))return
  release(code)
  if(![...fingers.values()].includes(code))button.classList.remove('pressed')
 }
}
const fullButton=document.querySelector('#full')
fullButton.hidden=!document.fullscreenEnabled
fullButton.onclick=async()=>{
 if(document.fullscreenElement)return document.exitFullscreen()
 try{await document.documentElement.requestFullscreen()}
 catch{fullButton.hidden=true;return}
 try{await screen.orientation.lock('landscape')}catch{}
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)window.onblur()
})
onblur=()=>{
 keyboard.clear()
 fingers.clear()
 pad.querySelectorAll('.pressed').forEach(button=>button.classList.remove('pressed'))
 keys.clear()
 muted=true
 if(audio){
  volume.gain.setTargetAtTime(0,audio.currentTime,.02)
  engineGain.gain.setTargetAtTime(0,audio.currentTime,.02)
 }
}
const held=(a,b)=>Number(keys.has(a)||keys.has(b))
function blocked(X,Z,r){
 return Math.max(Math.abs(X),Math.abs(Z))+r>=limit ||
 buildings.some(b=>Math.abs(X-b.x)<11+r && Math.abs(Z-b.z)<11+r)
}
const instruments=document.querySelector('#cluster').getContext('2d')
function dial(cx,value,max,step,label){
 const g=instruments
 g.save()
 g.translate(cx,181)
 const face=g.createRadialGradient(0,0,50,0,0,156)
 face.addColorStop(0,'#080b13');face.addColorStop(.92,'#192230');face.addColorStop(1,'#070910')
 g.beginPath();g.arc(0,0,158,0,Math.PI*2)
 g.fillStyle=face;g.fill();g.lineWidth=6;g.strokeStyle='#818a99';g.stroke()
 const angle=n=>(n/max-.5)*4.65
 for(let i=0;i<=max/step*5;i++){
  const n=i*step/5,a=angle(n),major=i%5===0
  const color=max===8&&n>=6.5?'#ff4d56':major?'#effaff':'#5fcecf'
  g.save();g.rotate(a);g.fillStyle=color
  g.fillRect(-2,-146,major?5:3,major?19:10);g.restore()
  if(major){
   g.fillStyle=color;g.font='bold 25px Arial'
   g.fillText(n,105*Math.sin(a),-105*Math.cos(a))
  }
 }
 g.fillStyle='#a1c9d7';g.font='bold 19px Arial';g.fillText(label,0,48)
 g.fillStyle='#65fff3';g.font='bold 34px Arial'
 g.fillText(max===8?Math.round(value*100)*10:Math.round(value),0,89)
 g.rotate(angle(Math.min(max,value)))
 g.fillStyle='#ff5148';g.beginPath();g.moveTo(-6,19);g.lineTo(0,-131);g.lineTo(6,19);g.fill()
 g.fillStyle='#b7c2cd';g.beginPath();g.arc(0,0,11,0,Math.PI*2);g.fill()
 g.restore()
}
const rearCamera=new T.PerspectiveCamera(44,2.1,.1,400)
const mirrors=[...document.querySelectorAll('.mirror canvas')].map(el=>el.getContext('2d'))
let mirrorTime=0
function cockpit(speed,dt){
 const g=instruments
 g.clearRect(0,0,840,360);g.textAlign='center';g.textBaseline='middle'
 dial(230,engine.rpm/1000,8,1,'RPM × 1000')
 dial(610,speed*3.6,240,30,'KM/H')
 g.fillStyle='#fff';g.font='bold 38px Arial';g.fillText(engine.gear?(engine.manual?'M':'D')+engine.gear:'R',420,176)
 mirrorTime-=dt
 if(mirrorTime>0)return
 mirrorTime=touchDevice?1/15:1/30
 const front=scene.background
 scene.background=rearBackground
 renderer.setScissorTest(true)
 renderer.setScissor(0,0,294,140)
 renderer.setViewport(0,0,294,140)
 mirrors.forEach((mirror,i)=>{
  const side=i?1:-1
  rearCamera.position.set(side*1.12,1.1,0).applyQuaternion(car.quaternion).add(car.position)
  rearCamera.quaternion.copy(car.quaternion)
  rearCamera.rotateY(Math.PI+side*.31)
  rearCamera.rotateX(-.11)
  renderer.render(scene,rearCamera)
  mirror.drawImage(renderer.domElement,0,renderer.domElement.height-140,294,140,0,0,294,140)
 })
 renderer.setScissorTest(false)
 renderer.setViewport(0,0,innerWidth,innerHeight)
 scene.background=front
}
function followCamera(dt,speed){
 const {damp,clamp,smoothstep}=T.MathUtils
 const {velocity}=vehicle.chassis
 const snap=rig.snap
 if(snap){
  rig.vx=velocity.x;rig.vz=velocity.z
  rig.bank=rig.surge=orbit=zoom=0
  rig.distance=7.3
  rig.snap=false
 }
 // Project measured world acceleration onto the car, including during slides.
 if(dt>0){
  const ax=(velocity.x-rig.vx)/dt,az=(velocity.z-rig.vz)/dt
  const side=ax*Math.cos(yaw)-az*Math.sin(yaw)
  const forward=-ax*Math.sin(yaw)-az*Math.cos(yaw)
  rig.bank=damp(rig.bank,clamp(side/10,-1,1),7,dt)
  rig.surge=damp(rig.surge,clamp(forward/10,-1,1),6,dt)
 }
 rig.vx=velocity.x;rig.vz=velocity.z
 const fast=smoothstep(speed,2,50)
 const targetFov=inside?77+8*fast:62+13*fast*(1-zoom)
 camera.fov=snap?targetFov:damp(camera.fov,targetFov,3.6,dt)
 camera.updateProjectionMatrix()
 const target=yaw+(heading-yaw)*.55*smoothstep(Math.abs(v),.5,5)
 // Wrap the angular error at +/- pi so crossing north never spins the camera.
 const error=Math.atan2(Math.sin(target-rig.angle),Math.cos(target-rig.angle))
 rig.angle=target-(snap?0:clamp(error*Math.exp(-dt*(6.5-1.7*fast)),-.46,.46))
 return rig.angle+orbit
}
function frame(){
 const dt=Math.min(clock.getDelta(),.05)
 accumulator+=dt
 while(accumulator>=1/120){
  vehicle.step(1/120)
  accumulator-=1/120
 }
 collisionEffects(dt)
 effects(dt)
 driftLabel.hidden=!drifting
 if(dragX===null)orbit=T.MathUtils.damp(orbit,0,6,dt)
 car.userData.tail.color.setHex(engine.braking||keys.has('Space')?0xff6873:0xe40d34)
 const speed=Math.hypot(v,lateral)
 const view=followCamera(dt,speed)
 const sx=Math.sin(view),cz=Math.cos(view)
 const {chassis,height}=vehicle
 const base=chassis.position.y-height
 car.quaternion.copy(chassis.quaternion)
 car.position.copy(chassis.position).add(new T.Vector3(0,-height,0).applyQuaternion(car.quaternion))
 shadow.visible=Math.abs(base)<.08 && car.quaternion.x**2+car.quaternion.z**2<.02
 if(inside){
  camera.position.set(-.37-.072*rig.bank,1.24,.085*rig.surge).applyQuaternion(car.quaternion).add(car.position)
  camera.quaternion.copy(car.quaternion)
  camera.rotateX(-.065+.021*rig.surge)
  camera.rotateZ(-.029*rig.bank)
  camera.rotateY(-.045*rig.bank)
  wheelView.style.transform='rotate('+(-steerAngle()*240)+'deg)'
 }else{
 const inspecting=dragX!==null||Math.abs(orbit)>.01
 zoom=T.MathUtils.damp(zoom,inspecting?1:0,9,dt)
 let d=7.3-2*zoom+.34*rig.surge*(1-zoom)
 for(let i=1;i<=d;i+=.25){
  if(blocked(x+i*sx,z+i*cz,.4)){d=i-.25;break}
 }
 rig.distance=Math.min(d,T.MathUtils.damp(rig.distance,d,7,dt))
 d=rig.distance
 camera.position.set(x+d*sx,(3.8-1.95*zoom)+base,z+d*cz)
 const look=d*(1-zoom)
 camera.lookAt(x-look*sx,.65+base,z-look*cz)
 camera.rotateZ(-.027*rig.bank*(1-zoom))
 }
 if(shake>.005){
  camera.translateX((Math.random()-.5)*.25*shake)
  camera.translateY((Math.random()-.5)*.18*shake)
  camera.rotateZ((Math.random()-.5)*.032*shake)
 }
 if(inside)cockpit(speed,dt)
 document.querySelector('#speed').textContent=String(Math.round(speed*3.6)).padStart(3,'0')
 document.querySelector('#bar').style.transform='scaleX('+Math.min(1,speed/55)+')'
 renderer.render(scene,camera)
 requestAnimationFrame(frame)
}
frame()
