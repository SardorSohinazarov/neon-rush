const T=THREE, scene=new T.Scene(), place=selectMap()
const camera=new T.PerspectiveCamera(62,innerWidth/innerHeight,.1,place.far)
const touchDevice=matchMedia('(any-pointer:coarse)').matches
const renderer=new T.WebGLRenderer({antialias:!touchDevice,powerPreference:'high-performance'})
document.body.append(renderer.domElement)
const quality=createQuality(renderer)
function resize(){
 camera.aspect=innerWidth/innerHeight
 camera.updateProjectionMatrix()
 renderer.setSize(innerWidth,innerHeight)
 quality.apply()
}
onresize=resize
resize()
scene.fog=new T.FogExp2(place.fog,place.haze)
const sunward=new T.Vector3(-.28,.5,-.82).normalize()
// World-fixed panorama. Its sun matches the light that enters the cabin.
const sky=document.createElement('canvas')
sky.width=2048;sky.height=1024
const ctx=sky.getContext('2d'), grad=ctx.createLinearGradient(0,60,0,540)
place.sky.forEach(([i,c])=>grad.addColorStop(i,c))
ctx.fillStyle=grad;ctx.fillRect(0,0,2048,1024)
// Thin streaks of cloud, stretched along the horizon. They repeat every 2048 pixels.
{
 let seed=77
 const random=()=>(seed=seed*16807%2147483647)/2147483647
 const puff=document.createElement('canvas'),p=puff.getContext('2d')
 puff.width=puff.height=64
 const soft=p.createRadialGradient(32,32,0,32,32,32)
 soft.addColorStop(0,'rgba(255,250,243,1)');soft.addColorStop(.5,'rgba(255,248,240,.45)');soft.addColorStop(1,'rgba(255,246,236,0)')
 p.fillStyle=soft;p.fillRect(0,0,64,64)
 for(let i=0;i<34;i++){
  const X=random()*2048,Y=250+random()*215,long=60+random()*190
  for(let k=0;k<26;k++){
   const a=(random()+random()-1)*long,w=26+random()*70,h=w*(.1+random()*.14)*(1.5-Y/600)
   ctx.globalAlpha=.05+random()*.11
   for(const turn of [-2048,0,2048])ctx.drawImage(puff,X+a+turn-w/2,Y+a*.03+(random()-.5)*11-h/2,w,h)
  }
 }
 ctx.globalAlpha=1
}
// The sun stands where the light comes from.
const [sunX,sunY]=[1024+1024/Math.PI*Math.atan2(sunward.z,sunward.x),512-1024/Math.PI*Math.asin(sunward.y)]
const glow=ctx.createRadialGradient(sunX,sunY,4,sunX,sunY,300)
glow.addColorStop(0,'rgba(255,246,220,.95)');glow.addColorStop(.07,'rgba(255,238,205,.55)');glow.addColorStop(.3,'rgba(255,226,190,.2)');glow.addColorStop(1,'rgba(255,220,190,0)')
ctx.fillStyle=glow;ctx.fillRect(0,0,2048,540)
ctx.fillStyle='#fffdf0';ctx.beginPath();ctx.arc(sunX,sunY,6,0,Math.PI*2);ctx.fill()
ctx.fillStyle=place.below;ctx.fillRect(0,536,2048,488)
scene.background=new T.CanvasTexture(sky)
scene.background.mapping=T.EquirectangularReflectionMapping
scene.background.colorSpace=T.SRGBColorSpace
{
 const probe=document.createElement('canvas')
 probe.width=1024;probe.height=512
 const p=probe.getContext('2d')
 p.drawImage(sky,0,0,1024,512)
 const map=new T.CanvasTexture(probe)
 map.mapping=T.EquirectangularReflectionMapping
 map.colorSpace=T.SRGBColorSpace
 const pmrem=new T.PMREMGenerator(renderer)
 scene.environment=pmrem.fromEquirectangular(map).texture
 pmrem.dispose();map.dispose()
}
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.05
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
scene.add(new T.HemisphereLight(...place.ambient))
const light=new T.DirectionalLight(...place.sun)
light.castShadow=true
light.shadow.mapSize.setScalar(touchDevice?512:1024)
Object.assign(light.shadow.camera,{left:-2.7,right:2.7,top:2.7,bottom:-2.7,near:1,far:12})
light.shadow.bias=-.0006
light.shadow.normalBias=.012
scene.add(light,light.target)
const cube=new T.BoxGeometry(), car=new T.Group()
scene.add(car)
const panels=[]
const profile=selectPhysics()
const wheels=[]
const model=buildRoadCar(T,car,wheels,panels,profile)
const {shadow,interior,eye}=model
// Bounds of every BLOCK corners in a row, or of the corners that as many triangles use.
const BLOCK=512
function blocks({array:p,count},index=null){
 const step=index?3*BLOCK:BLOCK,length=index?index.length:count,out=new Float32Array(6*Math.ceil(length/step))
 for(let i=0;i<length;i++){
  const o=6*Math.floor(i/step),k=3*(index?index[i]:i)
  if(i%step===0){out.fill(Infinity,o,o+3);out.fill(-Infinity,o+3,o+6)}
  for(let j=0;j<3;j++){out[o+j]=Math.min(out[o+j],p[k+j]);out[o+3+j]=Math.max(out[o+3+j],p[k+j])}
 }
 return out
}
const meets=(b,o,q)=>b[o]<=q[3]&&b[o+3]>=q[0]&&b[o+1]<=q[4]&&b[o+4]>=q[1]&&b[o+2]<=q[5]&&b[o+5]>=q[2]
// Bake each panel into car space so adjoining surfaces crease together.
for(const m of panels){
 m.updateMatrix()
 const g=m.geometry
 g.applyMatrix4(m.matrix)
 m.position.set(0,0,0);m.rotation.set(0,0,0);m.scale.setScalar(1)
 g.computeVertexNormals()
 m.userData.corners=blocks(g.attributes.position)
 m.userData.faces=blocks(g.attributes.position,g.index.array)
 // Room for the deepest dent, so that it never has to be measured again.
 g.computeBoundingSphere()
 g.boundingSphere.radius+=.83
 g.setAttribute('color',new T.BufferAttribute(new Uint8Array(g.attributes.position.count*4).fill(255),4,true))
 m.material.vertexColors=true
}
// 1: the corner itself moved, 2: only its normal changes.
const touched=new Uint8Array(Math.max(...panels.map(m=>m.geometry.attributes.position.count)))
// A model has hundreds of thousands of corners. A hit works out and sends to the graphics card
// only those around the dent; doing all of them every time stopped the picture.
function reshape(hit){
 const {clamp,smoothstep}=T.MathUtils
 const force=hit?clamp((hit.speed-2)/30,0,1):0
 if(hit&&!force)return
 const radius=.44+force*.83,high=radius/1.32
 const reach=hit&&[hit.localX-radius,.56-high,hit.localZ-radius,hit.localX+radius,.56+high,hit.localZ+radius]
 for(const m of panels){
  const data=m.userData,{corners}=data,g=m.geometry,{position,normal,color}=g.attributes,p=position.array,c=color.array,count=position.count
  // The undamaged shape is kept only for parts that were hit.
  if(!hit&&!data.original)continue
  const area=reach||data.dent
  let base=data.original,any=false
  for(let o=0;o<corners.length;o+=6){
   if(!meets(corners,o,area))continue
   if(!any){any=true;touched.fill(0,0,count);base??=data.original=p.slice()}
   for(let i=o/6*BLOCK,end=Math.min(count,i+BLOCK);i<end;i++){
    const k=3*i,X=base[k],Y=base[k+1],Z=base[k+2]
    if(!hit){
     if(p[k]===X&&p[k+1]===Y&&p[k+2]===Z&&c[4*i]===255)continue
     p[k]=X;p[k+1]=Y;p[k+2]=Z
     c[4*i]=c[4*i+1]=c[4*i+2]=255
    }else{
     const x=X-hit.localX,y=(Y-.56)*1.32,z=Z-hit.localZ,square=x*x+y*y+z*z
     if(square>=radius*radius)continue
     const weight=force*(1-smoothstep(Math.sqrt(square),0,radius))
     const fold=Math.sin(17*X+13*Z+Y*8)*Math.cos(19*Y-4*Z)
     const depth=weight*(.49+.10*fold)
     p[k]=X+clamp(p[k]-X+hit.inX*depth,-.48,.48)
     p[k+1]=Y+clamp(p[k+1]-Y+weight*(.13*fold+.05),-.14,.18)
     p[k+2]=Z+clamp(p[k+2]-Z+hit.inZ*depth,-.64,.64)
     c[4*i]=c[4*i+1]=c[4*i+2]=Math.round(255*Math.max(.14,c[4*i]/255-weight*(.65+.25*fold)))
    }
    touched[i]=1
   }
  }
  if(!any)continue
  if(hit)data.dent=data.dent?data.dent.map((v,i)=>i<3?Math.min(v,reach[i]):Math.max(v,reach[i])):reach
  smoothDent(g.index.array,data.faces,area,base,p,normal.array,count)
  if(!hit)data.original=data.dent=null
  send(count,position,normal,color)
 }
}
// The same sum as computeVertexNormals(), for the touched corners and their neighbours.
function smoothDent(index,faces,area,base,p,n,count){
 // Where the neighbours are; triangles that use one of them cannot lie outside.
 const wide=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity]
 const reach=i=>{
  touched[i]||=2
  for(let j=0;j<3;j++){const v=base[3*i+j];if(v<wide[j])wide[j]=v;if(v>wide[3+j])wide[3+j]=v}
 }
 for(let o=0;o<faces.length;o+=6){
  if(!meets(faces,o,area))continue
  for(let i=o/2*BLOCK,end=Math.min(index.length,i+3*BLOCK);i<end;i+=3){
   const a=index[i],b=index[i+1],c=index[i+2]
   if(touched[a]===1||touched[b]===1||touched[c]===1){reach(a);reach(b);reach(c)}
  }
 }
 for(let i=0;i<count;i++)if(touched[i])n[3*i]=n[3*i+1]=n[3*i+2]=0
 for(let o=0;o<faces.length;o+=6){
  if(!meets(faces,o,wide))continue
  for(let i=o/2*BLOCK,end=Math.min(index.length,i+3*BLOCK);i<end;i+=3){
   const a=index[i],b=index[i+1],c=index[i+2]
   if(!(touched[a]|touched[b]|touched[c]))continue
   const bx=p[3*b],by=p[3*b+1],bz=p[3*b+2]
   const ux=p[3*c]-bx,uy=p[3*c+1]-by,uz=p[3*c+2]-bz,vx=p[3*a]-bx,vy=p[3*a+1]-by,vz=p[3*a+2]-bz
   const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx
   if(touched[a]){n[3*a]+=x;n[3*a+1]+=y;n[3*a+2]+=z}
   if(touched[b]){n[3*b]+=x;n[3*b+1]+=y;n[3*b+2]+=z}
   if(touched[c]){n[3*c]+=x;n[3*c+1]+=y;n[3*c+2]+=z}
  }
 }
 for(let i=0;i<count;i++)if(touched[i]){
  const k=1/(Math.sqrt(n[3*i]**2+n[3*i+1]**2+n[3*i+2]**2)||1)
  n[3*i]*=k;n[3*i+1]*=k;n[3*i+2]*=k
 }
}
// Neighbouring stretches go together: many tiny uploads cost more than a few larger ones.
function send(count,...attributes){
 let from=-1,to=-1
 const flush=()=>{for(const a of attributes)a.addUpdateRange(from*a.itemSize,(to-from+1)*a.itemSize)}
 for(let i=0;i<count;i++)if(touched[i]){
  if(from>=0&&i-to>4096){flush();from=i}
  if(from<0)from=i
  to=i
 }
 if(from<0)return
 flush()
 for(const a of attributes)a.needsUpdate=true
}
function steerAngle(){
 return -steer*profile.steeringLock/(1+(Math.abs(v)/profile.steerSpeed)**2)
}
function tyreAngle(x,z){
 const angle=steerAngle()
 return z<0?Math.atan2(profile.wheelbase*Math.sin(angle),profile.wheelbase*Math.cos(angle)+x*Math.sin(angle)):0
}
// City blocks, in metres
const parts=[], buildings=[], limit=place.limit
function block(x,y,z,w,h,d,color){
 const matrix=new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z)
 parts.push([matrix,new T.Color(color)])
}
// The northbound lane of Yangi Toshkent.
Object.assign(garage,{x:260.4,z:122,spawnZ:122})
const terrain=createTashkentTerrain(limit),elevation=terrain.elevation
const updateLake=buildLake(T,scene,terrain,buildings,true,limit)
const {updateCityMap,curbHeight,raceMap}=buildTashkent({T,scene,block,buildings,renderer,terrain})
buildCongressHall(T,scene,buildings,elevation,true)
tashkentGround.bake({T,renderer,scene,surface:terrain.surface,sun:sunward,small:touchDevice})
const city=new T.InstancedMesh(cube,new T.MeshBasicMaterial(),parts.length);city.name='Solid blocks'
parts.forEach(([m,c],i)=>{city.setMatrixAt(i,m);city.setColorAt(i,c)})
scene.add(city)
// Everything up to here belongs to the city and stays as it is.
const cityMeshes=[]
scene.traverse(o=>{if(o.isMesh)cityMeshes.push(o)})
const keys=new Set(),clock=new T.Clock()
let x,z,v,yaw,heading,steer,spin,slip,drifting
const engine=new Powertrain(profile)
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
let muted=false
const engineSound=createEngineSound(profile)
function updateEngine(dt,t){
 readout.textContent=(engine.gear?(engine.manual?'M':'D')+engine.gear:'R')+'  ·  '+Math.round(engine.rpm/10)*10+' RPM'
 if(!audio)return
 // Under cover of an underpass the sound comes back from the walls.
 const hole=terrain.zone(x,z),covered=!!hole&&!hole.open&&vehicle.chassis.position.y<terrain.surface(x,z)-3
 engineSound.update(engine,{inside,covered,muted})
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
 engineSound.start(audio,noise.buffer)
 volume.connect(engineSound.room)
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
  if(!wheels[1+i*2].grounded||vehicle.chassis.position.y>elevation(x,z)+1){last[i]=null;continue}
  const offset=i? .95:-.95
  const X=x+offset*Math.cos(yaw)+profile.wheelbase/2*Math.sin(yaw)
  const Z=z-offset*Math.sin(yaw)+profile.wheelbase/2*Math.cos(yaw)
  const prev=last[i]
  if(prev){
   const dx=X-prev.X,dz=Z-prev.Z,len=Math.hypot(dx,dz)
   segment.position.set(X-dx/2,elevation(X-dx/2,Z-dz/2)+.065,Z-dz/2)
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
   p.position.set(X,elevation(X,Z)+.25,Z)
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
// Leaves and twigs along the body.
let rustled=0
function rustle(k){
 if(!audio||muted||audio.currentTime-rustled<.09)return
 const t=rustled=audio.currentTime,source=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain()
 source.buffer=crashNoise
 filter.type='highpass';filter.frequency.value=2600+1500*Math.random()
 gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(.3*k,t+.02);gain.gain.exponentialRampToValueAtTime(.0001,t+.2)
 source.connect(filter).connect(gain).connect(audio.destination)
 source.start(t,Math.random());source.stop(t+.22)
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
   sparks.push({x:X,y:Math.max(elevation(X,Z)+.15,hit.Y),z:Z,vx:nx*out+nz*along,vz:nz*out-nx*along,
    vy:1+Math.random()*5*k,life:.14+Math.random()*.42*k})
  }
 }
 hit=null
 for(let i=sparks.length-1;i>=0;i--){
  const p=sparks[i]
  p.life-=dt
  p.vy-=16*dt
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt
  if(p.y<elevation(p.x,p.z)+.06||p.life<=0){sparks.splice(i,1);continue}
 }
 sparks.forEach((p,i)=>{
  const tail=Math.min(.026,p.life)
  ends.setXYZ(i*2,p.x-p.vx*tail,p.y-p.vy*tail,p.z-p.vz*tail)
  ends.setXYZ(i*2+1,p.x,p.y,p.z)
 })
 ends.needsUpdate=true
 streaks.setDrawRange(0,sparks.length*2)
}
const vehicle=makeVehicle(profile,curbHeight,terrain)
terrain.follow?.(vehicle.chassis)
tashkentLoose.join({vehicle,size:profile.dimensions,onHit:h=>{if(!hit||hit.speed<h.speed)hit=h},noise:(k,soft)=>soft?rustle(k):crashSound(k)})
vehicle.before=tashkentLoose.strike
const physicsStep=1/120
const currentRotation=new T.Quaternion(),bodyOffset=new T.Vector3(),renderCentre=new T.Vector3()
let accumulator=0
function renderPose(alpha){
 const {chassis,height,offset}=vehicle
 currentRotation.copy(chassis.quaternion)
 car.quaternion.copy(chassis.previousQuaternion).slerp(currentRotation,alpha)
 renderCentre.lerpVectors(chassis.previousPosition,chassis.position,alpha)
 const base=renderCentre.y-height
 renderCentre.add(bodyOffset.set(0,0,-offset).applyQuaternion(car.quaternion))
 car.position.copy(renderCentre).add(bodyOffset.set(0,-height,0).applyQuaternion(car.quaternion))
 return base
}
const rig={snap:true,angle:0,bank:0,surge:0,look:0,vx:0,vz:0,distance:7.3}
function reset(startX=garage.x,startZ=garage.spawnZ,startYaw=0){
 rig.snap=true
 accumulator=0
 engine.reset()
 for(const {pivot,wheel} of wheels)pivot.rotation.y=wheel.rotation.x=0
 x=startX;z=startZ;yaw=heading=startYaw;v=lateral=steer=spin=slip=0
 drifting=false
 vehicle.resetBody(startX,startZ,startYaw)
 tashkentLoose.restore()
 reshape(null)
 hit=null
 shake=cooldown=sparks.length=0
 impact=0

 last.fill(null)
 marks.count=markIndex=0
 for(const p of puffs)p.visible=false
}
// A dent on every side while loading: the browser compiles this code now and not at the first crash.
for(const [side,end] of [[0,-1],[1,0],[0,1],[-1,0]])
 reshape({speed:32,localX:side*profile.dimensions[0]/2,localZ:end*profile.dimensions[2]/2,inX:-side,inZ:-end})
reset()
for(const m of panels)for(const a of Object.values(m.geometry.attributes))a.clearUpdateRanges()
let parked=true,inside=false
engine.rpm=0
document.body.classList.add('parked')
const ignition=document.getElementById('ignition')
let engineRunning=false
ignition.onclick=()=>{
 if(engineRunning&&vehicle.chassis.velocity.length()>.25)return
 engineRunning=!engineRunning
 parked=!engineRunning
 document.body.classList.toggle('parked',parked)
 ignition.blur()
 keys.clear()
 keyboard.clear()
 fingers.clear()
 inside=false
 seat()
 rig.snap=true
 camera.clearViewOffset()
 if(parked){
  vehicle.chassis.velocity.setZero()
  vehicle.chassis.angularVelocity.setZero()
  engine.reset()
  v=lateral=0
  volume?.gain.setTargetAtTime(0,audio.currentTime,.02)
 }
 engine.rpm=engineRunning?profile.idle:0
 setDashboardPower(engineRunning)
 ignition.setAttribute('aria-pressed',String(engineRunning))
 ignition.querySelector('span').textContent=engineRunning?'STOP ENGINE':'START ENGINE'
 if(engineRunning){
  muted=false
  startSound()
  engineSound.ignite()
  if(audio)updateEngine(0,audio.currentTime)
 }else{
  engineSound.silence(.09)
 }
}
window.addEventListener('focus',()=>{
 if(engineRunning)muted=false
})
let orbit=0,dragX=null,dragY=0,zoom=0,tilt=0
function seat(){
 model.seat(inside)
 document.body.classList.toggle('inside',inside)
 for(const glass of interior.side)glass.visible=inside
}
seat()
const previewAngle=2.47
const arrival=document.getElementById('arrival')
let introActive=!arrival.hidden,introReady=false,introTime=0
let finishIntro
if(introActive){
 const skip=arrival.querySelector('button')
 function skipKey(e){
  if(e.code!=='Space'||!introReady)return
  e.preventDefault()
  e.stopImmediatePropagation()
  finishIntro()
 }
 finishIntro=()=>{
  introActive=false
  arrival.hidden=true
  document.body.classList.remove('arriving')
  window.removeEventListener('keydown',skipKey,true)
 }
 skip.onclick=finishIntro
 window.addEventListener('keydown',skipKey,true)
 // The window has loaded before this file starts, so wait for the pictures of the car themselves.
 // A car may have none (the Cobalt): one entry of our own ends as soon as this file has run.
 const loads=T.DefaultLoadingManager
 loads.itemStart('game')
 setTimeout(()=>loads.itemEnd('game'))
 loads.onLoad=()=>{
  if(introReady)return
  requestAnimationFrame(()=>{
   clock.getDelta()
   introReady=true
   arrival.classList.add('fly')
   skip.hidden=false
  })
 }
}
function flyIn(elapsed,px,py,pz,distance,height,target,left){
 if(introReady)introTime+=elapsed
 if(introTime>=4.5){
  finishIntro()
  return
 }
 const {smoothstep,lerp}=T.MathUtils
 const pan=smoothstep(introTime,0,1.8)
 const dive=smoothstep(introTime,1,3.35)
 const turn=smoothstep(introTime,2.8,4.5)
 const angle=lerp(4.1-.8*pan,previewAngle,turn)
 const radius=lerp(distance+4,175-45*pan,(1-dive)**2)-4*turn
 const altitude=lerp(2.6,185-42*pan,(1-dive)**2)+(height-2.6)*turn
 camera.fov=lerp(64,48,dive)
 camera.setViewOffset(innerWidth,innerHeight,-left*turn/2,0,innerWidth,innerHeight)
 camera.position.set(px+radius*Math.sin(angle),py+altitude,pz+radius*Math.cos(angle))
 camera.lookAt(px-110*(1-dive),py+target,pz-30*(1-dive))
}
let garageCameraProgress=0
const garageControls=document.getElementById('garage')
function inGarage(x,z){
 return Math.abs(x-garage.x)<11 && Math.abs(z-garage.z)<11
}
const paintMenu=setupPaint(T,car,profile,{
 available:()=>inGarage(x,z),
 preview(){
  keys.clear()
  const wasInside=inside
  inside=false
  seat()
  rig.snap=true
  return ()=>{camera.clearViewOffset();inside=wasInside;seat();rig.snap=true}
 }
})
mapMenu(place,()=>inGarage(x,z))
const race=setupRace({T,scene,terrain,car:Object.keys(profiles).find(k=>profiles[k]===profile),name:profile.name,map:raceMap,drive:{
 ready:()=>!introActive&&!cityView?.active,
 // The car on the grid with a running engine, its springs at rest.
 place(X,Z,facing){
  paintMenu.close()
  closeMaps()
  if(parked)ignition.onclick()
  garageCameraProgress=1
  camera.clearViewOffset()
  document.querySelector('footer').hidden=true
  reset(X,Z,facing)
  const down=[...keys]
  keys.clear()
  for(let i=0;i<90;i++)vehicle.step(physicsStep)
  for(const code of down)keys.add(code)
  const {chassis}=vehicle
  chassis.velocity.setZero()
  chassis.angularVelocity.setZero()
  chassis.previousPosition.copy(chassis.position)
  chassis.previousQuaternion.copy(chassis.quaternion)
  v=lateral=0
  engine.reset()
 },
 beep(pitch,seconds){
  if(!audio||muted)return
  const tone=audio.createOscillator(),level=audio.createGain(),t=audio.currentTime
  tone.frequency.value=pitch
  level.gain.setValueAtTime(.16,t)
  level.gain.exponentialRampToValueAtTime(.001,t+seconds)
  tone.connect(level).connect(audio.destination)
  tone.start(t)
  tone.stop(t+seconds)
 }
}})
// Only there when index.html loaded local-view.js, on the developer's own computer.
const cityView=window.setupCityView?.({T,scene,camera,elevation,limit,car,
 available:()=>!introActive&&!paintMenu.previewing,
 enter(){
  // The drive stands still meanwhile: no held keys, no sound, the car seen from outside.
  window.onblur()
  const wasInside=inside
  inside=false
  seat()
  return ()=>{inside=wasInside;seat();rig.snap=true}
 }
})
renderer.domElement.onpointerdown=e=>{
 if(parked||e.button!==0)return
 renderer.domElement.setPointerCapture(e.pointerId)
 dragX=e.clientX
 dragY=e.clientY
}
renderer.domElement.onpointermove=e=>{
 if(dragX===null)return
 const turn=(e.clientX-dragX)*(inside?3:2*Math.PI)/innerWidth
 orbit=inside?T.MathUtils.clamp(orbit+turn,-2.3,2.3):orbit+turn
 if(inside)tilt=T.MathUtils.clamp(tilt+(e.clientY-dragY)*2/innerHeight,-.9,.6)
 dragX=e.clientX
 dragY=e.clientY
}
renderer.domElement.onlostpointercapture=()=>{
 dragX=null
 orbit=Math.atan2(Math.sin(orbit),Math.cos(orbit))
}
const toggleQuality=qualityMenu(quality,renderer)
const keyboard=new Set(), fingers=new Map()
onkeydown=e=>{
 keyboard.add(e.code)
 press(e)
}
function press(e){
 if(e.code==='KeyP'){
  if(!e.repeat)race.start()
  return
 }
 if(e.code==='Escape'&&race.active)return race.quit()
 if(parked){
  if(e.code==="Escape"){paintMenu.close();closeMaps()}
  if(e.code==="KeyG"&&!e.repeat)toggleQuality()
  return
 }
 if(e.code==='KeyR'){
  if(!e.repeat)reshape(null)
  return
 }
 paintMenu.close()
 document.querySelector('footer').hidden=true
 if(!e.repeat&&e.code==='KeyM')engine.manual=!engine.manual
 if(!e.repeat&&engine.manual&&['KeyQ','KeyE'].includes(e.code))
  engine.change(engine.gear+(e.code==='KeyE'?1:-1),v)
 if(e.code==='KeyG'&&!e.repeat)toggleQuality()
 if(e.code==='KeyC'&&!e.repeat){
  garageCameraProgress=1
  camera.clearViewOffset()
  inside=!inside
  orbit=tilt=0
  seat()
  rig.snap=true
 }
 if(['Space','KeyW','KeyS','ArrowUp','ArrowDown'].includes(e.code)&&!e.repeat){
  muted=false
  startSound()
 }
 if(['KeyW','ArrowUp'].includes(e.code))document.body.classList.add('driving')
 if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault()
 keys.add(e.code)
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
 clock.getDelta()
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
  engineSound.silence()
 }
}
const held=(a,b)=>Number(keys.has(a)||keys.has(b))
function blocked(X,Z,r,list=buildings){
 return Math.max(Math.abs(X),Math.abs(Z))+r>=limit ||
 list.some(b=>!b.overhead&&!b.broken&&Math.abs(X-b.x)<(b.w??22)/2+r && Math.abs(Z-b.z)<(b.d??22)/2+r)
}
const instruments=interior.screen.getContext('2d')
let clusterState='',clusterTime=0,mirrorFrame=0,mirrorIndex=0
function updateDashboard(speed,dt){
 clusterTime-=dt
 if(clusterTime<=0){
  clusterTime=1/30
  // Needle self-test only. The engine itself stays at idle.
  const progress=Math.min(1,(performance.now()-ignitionTime)/1350)
  const sweep=Math.sin(progress*Math.PI)**2
  const displayRPM=engine.rpm+(engine.redline-engine.rpm)*sweep
  const now={parked,rpm:Math.round(displayRPM),redline:engine.redline,gear:engine.gear,manual:engine.manual,
   speed:Math.round(speed*3.6)/3.6,boost:Math.round(engine.boost*50)/50,brake:engine.braking?1:Math.round(slip*50)/50}
  const state=JSON.stringify(now)
  if(state!==clusterState||now.rpm>engine.redline-300){
   clusterState=state
   drawCluster(instruments,{...now,time:performance.now()/1000})
   interior.screenTexture.needsUpdate=true
  }
 }
}
let ignitionTime=0
function setDashboardPower(on){
 ignitionTime=performance.now()
 clusterState=''
 clusterTime=0
 interior.cabinLight.intensity=on ? .22 : 0
 instruments.fillStyle='#030406'
 instruments.fillRect(0,0,1024,440)
 interior.screenTexture.needsUpdate=true
}
setDashboardPower(false)
function cockpit(speed,dt){
 interior.wheel.rotation.z=steerAngle()/profile.steeringLock*profile.turns*Math.PI
 if(engineRunning)updateDashboard(speed,dt)
 // Refresh one mirror every other frame to keep the main view smooth.
 if(mirrorFrame++%2)return
 const m=interior.mirrors[mirrorIndex++%interior.mirrors.length]
 m.camera.position.copy(m.eye).applyQuaternion(car.quaternion).add(car.position)
 m.camera.quaternion.copy(car.quaternion)
 m.camera.rotateY(Math.PI+m.yaw)
 m.camera.rotateX(m.pitch)
 interior.cabin.visible=false
 renderer.shadowMap.autoUpdate=false
 renderer.setRenderTarget(m.target)
 renderer.render(scene,m.camera)
 renderer.setRenderTarget(null)
 renderer.shadowMap.autoUpdate=true
 interior.cabin.visible=true
}
function followCamera(dt,speed,simulated){
 const {damp,clamp,smoothstep}=T.MathUtils
 const {velocity}=vehicle.chassis
 const snap=rig.snap
 if(snap){
  rig.vx=velocity.x;rig.vz=velocity.z
  rig.bank=rig.surge=rig.look=orbit=tilt=zoom=0
  rig.distance=7.3
  rig.snap=false
 }
 // Project measured world acceleration onto the car, including during slides.
 if(simulated>0){
  const ax=(velocity.x-rig.vx)/simulated,az=(velocity.z-rig.vz)/simulated
  const side=ax*Math.cos(yaw)-az*Math.sin(yaw)
  const forward=-ax*Math.sin(yaw)-az*Math.cos(yaw)
  rig.bank=damp(rig.bank,clamp(side/10,-1,1),7,simulated)
  rig.surge=damp(rig.surge,clamp(forward/10,-1,1),6,simulated)
 }
 rig.vx=velocity.x;rig.vz=velocity.z
 const fast=smoothstep(speed,2,50)
 // Keep a natural horizontal view on narrow windows too.
 const natural=Math.min(86,Math.max(60,2*Math.atan(.68/camera.aspect)*180/Math.PI))
 const targetFov=inside?natural+7*fast:62+13*fast*(1-zoom)
 camera.fov=snap?targetFov:damp(camera.fov,targetFov,3.6,dt)
 camera.updateProjectionMatrix()
 const target=yaw+(heading-yaw)*.55*smoothstep(Math.abs(v),.5,5)
 // Wrap the angular error at +/- pi so crossing north never spins the camera.
 const error=Math.atan2(Math.sin(target-rig.angle),Math.cos(target-rig.angle))
 rig.angle=target-(snap?0:clamp(error*Math.exp(-dt*(6.5-1.7*fast)),-.46,.46))
 return rig.angle+orbit+(paintMenu.previewing?previewAngle:0)
}
function frame(){
 updateLake(audio,engineRunning&&!muted,x,z)
 updateCityMap(x,z,yaw,parked)
 const elapsed=clock.getDelta(),dt=Math.min(elapsed,.1)
 if(cityView?.active){
  if(parked)tashkentTraffic.update(dt,vehicle.chassis,profile,camera.position)
  cityView.update(dt)
  renderer.render(scene,camera)
  requestAnimationFrame(frame)
  return
 }
 quality.tick(elapsed)
 tashkentTraffic.update(dt,vehicle.chassis,profile)
 if(engineRunning){
  interior.cabinLight.intensity=.22+1.05*Math.min(1,(performance.now()-ignitionTime)/420)
  if(!inside)updateDashboard(Math.hypot(v,lateral),dt)
 }
 if(parked||paintMenu.previewing){
  // Show the active vehicle at the start without moving its physics body.
  const px=paintMenu.previewing?garage.x:x,pz=paintMenu.previewing?garage.spawnZ:z
  const facing=paintMenu.previewing?0:yaw
  const floorY=elevation(px,pz)
  car.position.set(px,floorY,pz)
  car.rotation.set(0,facing,0)
  light.position.copy(car.position).addScaledVector(sunward,6)
  light.target.position.copy(car.position)
  const portrait=innerWidth<=560
  const menu=document.getElementById(paintMenu.choosing?'picker':paintMenu.previewing?'palette':'choice').getBoundingClientRect()
  const left=portrait||paintMenu.previewing&&!paintMenu.choosing?0:menu.right
  const bottom=paintMenu.choosing? (portrait?innerHeight-menu.top:0) : (paintMenu.previewing?innerHeight-menu.top:0)
  shadow.position.y=.016
  const h=profile.dimensions[1]*.49
  const distance=profile.dimensions[2]/2+Math.max(2.75,innerHeight*5.65/(innerWidth-left),innerHeight*2.5/(innerHeight-bottom))
  // Reverse along the same arc if Stop is pressed before the move finishes.
  const rear=engineRunning&&!paintMenu.previewing
  garageCameraProgress=T.MathUtils.clamp(garageCameraProgress+(rear?1:-1)*elapsed/1.8,0,1)
  const blend=T.MathUtils.smoothstep(garageCameraProgress,0,1)
  const angle=facing+previewAngle*(1-blend)
  const radius=T.MathUtils.lerp(distance,7.3,blend)
  const cameraY=T.MathUtils.lerp(h+1,3.8+eye[1]-1.098,blend)
  camera.fov=T.MathUtils.lerp(48,62,blend)
  camera.setViewOffset(innerWidth,innerHeight,-left/2*(1-blend),bottom/2*(1-blend),innerWidth,innerHeight)
  camera.position.set(px+radius*Math.sin(angle),cameraY+floorY,pz+radius*Math.cos(angle))
  camera.lookAt(px-7.3*Math.sin(facing)*blend**3,floorY+T.MathUtils.lerp(h,.65,blend),pz-7.3*Math.cos(facing)*blend**3)
  if(introActive)flyIn(elapsed,px,floorY,pz,distance,h+1,h,left)
  reflections.update(car.position)
  tashkentLoose.update(dt,car)
  renderer.render(scene,camera)
  requestAnimationFrame(frame)
  return
 }
 // On the grid the car stands still, but its engine answers to the pedal.
 if(race.waiting){accumulator=-dt;engine.step(dt,0,held('KeyW','ArrowUp'),false,false,false)}
 accumulator+=dt
 const steps=Math.floor(accumulator/physicsStep)
 const simulated=steps*physicsStep
 for(let i=0;i<steps;i++)vehicle.step(physicsStep)
 accumulator-=simulated
 race.update(dt,simulated,x,z,vehicle.chassis.velocity.x,vehicle.chassis.velocity.z)
 collisionEffects(dt)
 effects(dt)
 driftLabel.hidden=!drifting
 if(dragX===null){orbit=T.MathUtils.damp(orbit,0,6,dt);tilt=T.MathUtils.damp(tilt,0,6,dt)}
 if(car.userData.wing)car.userData.wing.rotation.x=-vehicle.wingAngle
 model.brake(engine.braking||keys.has('Space'))
 ignition.disabled=vehicle.chassis.velocity.length()>.25
 const speed=Math.hypot(v,lateral)
 const view=followCamera(dt,speed,simulated)
 const sx=Math.sin(view),cz=Math.cos(view)
 const base=renderPose(accumulator/physicsStep)
 const {x:centreX,z:centreZ}=renderCentre
 tashkentLoose.update(dt,car)
 light.position.copy(car.position).addScaledVector(sunward,6)
 light.target.position.copy(car.position)
 const atGarage=inGarage(x,z)
 if(garageControls.hidden===atGarage)garageControls.hidden=!atGarage
 shadow.position.y=.016
 shadow.visible=Math.abs(base-elevation(centreX,centreZ))<.08 && car.quaternion.x**2+car.quaternion.z**2<.02
 if(inside){
  // The head lags the body, looks into the bend and picks up engine and road buzz.
  const t=performance.now()/1000,buzz=.00022+.0009*engine.throttle*engine.rpm/engine.redline+.0011*Math.min(1,speed/70)
  rig.look=T.MathUtils.damp(rig.look,steerAngle()*.42*Math.min(1,speed/6),4,dt)
  camera.position.set(eye[0]-.034*rig.bank+buzz*Math.sin(t*71),eye[1]+buzz*Math.sin(t*93)-.008*Math.abs(rig.surge),eye[2]+.036*rig.surge)
   .applyQuaternion(car.quaternion).add(car.position)
  camera.quaternion.copy(car.quaternion)
  camera.rotateY(orbit+rig.look-.064)
  camera.rotateX(-.175+tilt+.02*rig.surge)
  camera.rotateZ(-.026*rig.bank)
 }else{
 const inspecting=paintMenu.previewing||dragX!==null||Math.abs(orbit)>.01
 zoom=T.MathUtils.damp(zoom,inspecting?1:0,9,dt)
 let d=7.3-(paintMenu.previewing?2.05:2.75)*zoom+.34*rig.surge*(1-zoom)
 // Only walls within reach of the camera arm are worth testing along it.
 const walls=buildings.filter(b=>Math.abs(centreX-b.x)<(b.w??22)/2+8&&Math.abs(centreZ-b.z)<(b.d??22)/2+8)
 for(let i=1;i<=d;i+=.25){
  if(blocked(centreX+i*sx,centreZ+i*cz,.4,walls)){d=i-.25;break}
 }
 rig.distance=Math.min(d,T.MathUtils.damp(rig.distance,d,7,dt))
 d=rig.distance
 camera.position.set(centreX+d*sx,(3.8-2.31*zoom+(eye[1]-1.098))+base,centreZ+d*cz)
 const look=d*(1-zoom)
 camera.lookAt(centreX-look*sx,(paintMenu.previewing ? .25 : .65)+base,centreZ-look*cz)
 camera.rotateZ(-.027*rig.bank*(1-zoom))
 }
 // The start camera follows the live car, even if the driver accelerates immediately.
 if(!inside&&garageCameraProgress<1){
  garageCameraProgress=Math.min(1,garageCameraProgress+elapsed*(speed>.2?2:1/1.8))
  const t=T.MathUtils.smoothstep(garageCameraProgress,0,1)
  const h=profile.dimensions[1]*.49
  const left=innerWidth<=560?0:document.getElementById('choice').getBoundingClientRect().right
  const start=profile.dimensions[2]/2+Math.max(2.75,innerHeight*5.65/(innerWidth-left))
  const angle=view+previewAngle*(1-t),radius=T.MathUtils.lerp(start,rig.distance,t)
  camera.fov=T.MathUtils.lerp(48,camera.fov,t)
  camera.setViewOffset(innerWidth,innerHeight,-left/2*(1-t),0,innerWidth,innerHeight)
  camera.position.set(centreX+radius*Math.sin(angle),T.MathUtils.lerp(h+1+base,camera.position.y,t),centreZ+radius*Math.cos(angle))
  camera.lookAt(centreX-sx*rig.distance*t**3,T.MathUtils.lerp(h,.65, t)+base,centreZ-cz*rig.distance*t**3)
  if(t===1)camera.clearViewOffset()
 }
 if(shake>.005){
  camera.translateX((Math.random()-.5)*.25*shake)
  camera.translateY((Math.random()-.5)*.18*shake)
  camera.rotateZ((Math.random()-.5)*.032*shake)
 }
 if(inside)cockpit(speed,dt)
 else mirrorFrame++
 // The mirrors of the cabin and the reflections on the car take turns.
 if(mirrorFrame%2===0)reflections.update(car.position)
 document.querySelector('#speed').textContent=String(Math.round(speed*3.6)).padStart(3,'0')
 document.querySelector('#bar').style.transform='scaleX('+Math.min(1,speed/55)+')'
 renderer.render(scene,camera)
 requestAnimationFrame(frame)
}
// The city and effects keep their authored neon colours.
scene.traverse(o=>{if(o.material&&(o.material.isMeshBasicMaterial||o.material.isSpriteMaterial||o.material.isLineBasicMaterial))o.material.toneMapped=false})
// Draw everything once behind the loading screen. Otherwise shaders, textures and
// geometry are prepared when first seen, which stops the drive for a second or two.
function warmUp(){
 const before=[]
 scene.traverse(o=>{
  before.push([o,o.visible,o.frustumCulled,o.autoUpdate])
  o.visible=true;o.frustumCulled=false
  if(o.isLOD)o.autoUpdate=false
 })
 // Mirrors draw into a texture and need their own shader variants.
 for(const target of [interior.mirrors[0]?.target,null]){
  if(target===undefined)continue
  renderer.setRenderTarget(target)
  renderer.compile(scene,camera)
  renderer.render(scene,camera)
 }
 for(const [o,visible,culled,auto] of before){
  o.visible=visible;o.frustumCulled=culled
  if(o.isLOD)o.autoUpdate=auto
 }
}
const reflections=createCarReflections({T,renderer,scene,car,small:touchDevice})
cityShade.apply({T,scene})
// After the graphics driver was reset the shade of the city and the released meshes are gone for good:
// only loading the page again brings the picture back. Not twice within two minutes, so that a
// computer short of memory does not end up in a loop.
renderer.domElement.addEventListener('webglcontextrestored',()=>{
 try{
  if(Date.now()-Number(sessionStorage.getItem('neonReload')||0)<120000)return
  sessionStorage.setItem('neonReload',Date.now())
 }catch{return}
 location.reload()
})
warmUp()
// The list holds the car as well. Its body must keep its corners: the first dent needs them, and
// without them drawing fails and the game stands still.
tashkentRelease(T,cityMeshes.filter(o=>!panels.includes(o)))
cityMeshes.length=0
for(const {geometry:{attributes:{uv}}} of panels)if(uv)uv.array=new Float32Array(0)
frame()
