const fs=require('fs'),vm=require('vm'),T=require('./three.min.js')
const read=file=>fs.readFileSync(__dirname+'/'+file+'.js','utf8')
const game=read('game')
const src=['tashkent.data','tashkent-tunnel','tashkent-terrain','tashkent-kerb','tashkent-asphalt','tashkent-roughness','cannon','profiles','garage','powertrain','vehicle'].map(read).join('\n')+game.slice(game.indexOf('function steerAngle'),game.indexOf('// City blocks'))
const motion=game.slice(game.indexOf('const physicsStep='),game.indexOf('const rig='))
const advance=game.slice(game.indexOf(' accumulator+=dt'),game.indexOf(' collisionEffects(dt)',game.indexOf(' accumulator+=dt')))
const chosen=process.argv.slice(2)
for(const id of chosen.length?chosen:['gentra','cobalt','agera','malibu','g63'])vm.runInNewContext(src+'\n'+motion+'\nfunction advanceFrame(dt){'+advance+'\n}\n'+game.slice(game.indexOf('function press(e)'),game.indexOf('function release(code)'))+'\n'+run.toString().replace('function run(){','').trim().slice(0,-1),{T,THREE:T,id,console,assert:require('node:assert')})
function run(){
 const repairs=[],parked=false,reshape=value=>repairs.push(value),race={waiting:false,active:false,update(){}}
 const profile=profiles[id]
 console.log(id)
 let limit=660; const buildings=[{x:80,z:-100,h:25}],cube=new T.BoxGeometry(),scene=new T.Scene(),keys=new Set()
 buildGarage(T,null,()=>{},buildings,12)
 const held=(a,b)=>Number(keys.has(a)||keys.has(b))
 let x,z,v,yaw,heading,steer,slip,lateral,drifting,hit
 const wheels=[]
 for(const s of [-1,1])for(const d of [-1,1]){
  const pivot=new T.Group()
  pivot.position.set(s*profile.halfTrack,0,d*profile.wheelbase/2)
  wheels.push({pivot,wheel:new T.Group(),radius:d<0?profile.frontRadius:profile.rearRadius})
 }
 const engine=new Powertrain(profile)
 const terrain=createTashkentTerrain(660)
 const hills=makeVehicle(profile,undefined,terrain)
 terrain.follow(hills.chassis)
 for(const X of [-280,260]){
  hills.resetBody(X,175)
  engine.reset()
  v=yaw=steer=slip=lateral=0
  keys.add('KeyW')
  for(let i=0;i<(profile.kW===78?960:720);i++){
   hills.step(1/120)
   const gap=hills.chassis.position.y-hills.height-terrain.elevation(x,z)
   assert(Math.abs(gap)<.12,'Suspension gap '+gap)
  }
  assert(z<120&&wheels.every(w=>w.grounded))
  keys.clear()
 }
 console.log('Terrain OK',id)
 // An uneven street: felt, but the car keeps to its line and its wheels to the ground.
 {
  const body=hills.chassis,dt=1/120,smooth=()=>0,uneven=(x,z)=>tashkentRoughness.height(x,z,{kind:'street',across:x-260,along:-z})
  const ride=(rough,kmh,from,length)=>{
   terrain.rough=rough
   hills.resetBody(260,from);engine.reset();v=yaw=steer=slip=lateral=0
   for(let i=0;i<60;i++)hills.step(dt)
   body.velocity.set(0,0,-kmh/3.6)
   let sum=0,n=0,most=0,air=0,last=body.velocity.y,load=0
   for(let i=0;z>from-length;i++){
    body.velocity.z=-kmh/3.6;hills.step(dt)
    const a=(body.velocity.y-last)/dt;last=body.velocity.y
    if(i<60)continue
    sum+=a*a;n++;most=Math.max(most,Math.abs(a));air=Math.max(air,wheels.filter(w=>!w.load).length);load=Math.max(load,...wheels.map(w=>w.load))
   }
   return {rms:Math.sqrt(sum/n),most,air,load,off:Math.abs(x-260)}
  }
  for(const kmh of [40,80,120,200]){
   const a=ride(smooth,kmh,600,420),b=ride(uneven,kmh,600,420)
   console.log('rough',kmh,'km/h rms',a.rms.toFixed(2),'->',b.rms.toFixed(2),'peak',b.most.toFixed(1),'m/s2, light wheels',b.air,'aside',b.off.toFixed(2),'was',a.off.toFixed(2))
   assert(b.rms>a.rms+.05&&b.rms<2.2&&b.air<=(kmh>150?2:0)&&Math.abs(b.off-a.off)<.6,'Rough road at '+kmh)
  }
  // Works in the road: one sunken trench, one manhole under the right wheels.
  const {works,cells}=tashkentRoughness
  for(const [name,o] of [['trench',{x:260,z:400,dx:0,dz:-1,wide:.7,long:12,lift:-.015}],['manhole',{x:260+profile.halfTrack,z:400,dx:0,dz:-1,cover:1,lift:-.022}]]){
   for(let i=30;i<36;i++)for(let j=48;j<52;j++)cells.set(i*4096+j,[o])
   for(const kmh of [30,60]){
    const b=ride(uneven,kmh,440,60)
    console.log(name,kmh,'km/h peak',b.most.toFixed(1),'m/s2 load',b.load|0,'light wheels',b.air)
    assert(b.most>.4&&b.most<9,name)
   }
   cells.clear()
  }
  terrain.rough=smooth
  console.log('Rough road OK',id)
 }
 limit=340
 // Over a kerb at z=100 onto the pavement: the car stays up there, upright and in one piece.
 {
  const climber=makeVehicle(profile,(x,z,y,radius)=>tashkentKerb.height(100-z,false,.11,radius)),body=climber.chassis,dt=1/120
  const climb=(angle,kmh,gas)=>{
   const a=angle*Math.PI/180,speed=kmh/3.6,run=4/Math.sin(a),turn=Math.PI/2-a
   climber.resetBody(-Math.sin(turn)*run,100+Math.cos(turn)*run,-turn);engine.reset();v=steer=slip=lateral=0;yaw=-turn
   for(let i=0;i<60;i++)climber.step(dt)
   body.velocity.set(Math.sin(turn)*speed,0,-Math.cos(turn)*speed);if(gas)keys.add('KeyW')
   let g=0,peak=0,tilt=0,air=0,last=body.velocity.y
   for(let i=0;i<Math.max(60,(2*run)/speed/dt+90);i++){
    climber.step(dt)
    g=Math.max(g,Math.abs(body.velocity.y-last)/dt/9.81);last=body.velocity.y
    peak=Math.max(peak,body.position.y-climber.height);air=Math.max(air,wheels.filter(w=>!w.grounded).length)
    tilt=Math.max(tilt,57.3*Math.acos(Math.min(1,1-2*(body.quaternion.x**2+body.quaternion.z**2))))
   }
   keys.clear()
   const end=body.position.y-climber.height,out=body.velocity.length()*3.6
   console.log('kerb',angle,'deg',kmh,'km/h: peak',(peak*100).toFixed(0),'end',(end*100).toFixed(0),'cm g',g.toFixed(1),'tilt',tilt.toFixed(0),'air',air,'z',(z-100).toFixed(1),'out',out.toFixed(0))
   return {end,peak,tilt,past:z<98}
  }
  for(const q of [[90,8,true],[90,30],[90,60],[30,40],[15,60],[30,100]]){
   const {end,peak,tilt,past}=climb(...q)
   assert(past&&Math.abs(end-.11)<.04&&peak<.75&&tilt<20,'Kerb '+q)
  }
  console.log('Kerb OK',id)
 }
 const vehicle=makeVehicle(profile)
 const car=new T.Group()
 for(const fps of [15,30,60,90,144,240]){
  accumulator=0
  vehicle.resetBody(0,180)
  const {chassis}=vehicle
  const originalStep=vehicle.step
  vehicle.step=dt=>{
   chassis.previousPosition.copy(chassis.position)
   chassis.position.z-=30*dt
  }
  let lastZ=180
  for(let frame=1;frame<=fps;frame++){
   advanceFrame(1/fps)
   renderPose(accumulator/physicsStep)
   assert(Math.abs(car.position.z-(180-30*Math.max(0,frame/fps-physicsStep)))<1e-7)
   if(frame>=4)assert(car.position.z<lastZ)
   lastZ=car.position.z
  }
  vehicle.step=originalStep
 }
 function reset(){
  keys.clear();engine.reset();vehicle.resetBody(0,180)
  v=yaw=steer=slip=lateral=0
  step(120)
 }
 function step(n){for(let i=0;i<n;i++)vehicle.step(1/120)}
 reset()
 for(const angle of [-2.4,0,Math.PI/2,Math.PI]){
  vehicle.resetBody(12,180,angle)
  renderPose(.5)
  assert(Math.hypot(car.position.x-12,car.position.z-180)<1e-8)
  assert(car.quaternion.angleTo(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),angle))<1e-6)
  const centre=vehicle.chassis.pointToWorldFrame(new CANNON.Vec3(0,0,-vehicle.offset))
  const front=vehicle.chassis.vectorToWorldFrame(new CANNON.Vec3(0,0,-1))
  assert(Math.hypot(centre.x-12,centre.z-180)<1e-8)
  assert(Math.hypot(front.x+Math.sin(angle),front.z+Math.cos(angle))<1e-8)
 }
 for(const key of ['KeyW','KeyS']){
  reset()
  keys.add(key)
  step(240)
  const speed=v,omega=wheels.map(w=>w.omega)
  assert(Math.abs(speed)>1)
  repairs.length=0
  press({code:'KeyR'})
  press({code:'KeyR',repeat:true})
  assert(repairs.length===1 && repairs[0]===null)
  const local=vehicle.chassis.vectorToLocalFrame(vehicle.chassis.velocity)
  assert(Math.abs(local.z+speed)<1e-8 && Math.abs(local.x-lateral)<1e-8)
  assert.deepStrictEqual(wheels.map(w=>w.omega),omega)
  step(1)
  assert(Math.abs(v-speed)<.5)
 }
 reset()
 vehicle.resetBody(garage.x,garage.spawnZ)
 hit=null
 keys.add('KeyW')
 for(let i=0;i<480&&vehicle.chassis.position.z>garage.z-18;i++)step(1)
 assert(!hit&&z<garage.z-17&&Math.abs(x-garage.x)<.1)
 console.log('Garage exit OK',id)
 reset()
 const load=()=>wheels.reduce((sum,w)=>sum+w.load,0)
 const front=(wheels[0].load+wheels[2].load)/load()
 assert(Math.abs(front-(1-profile.rearShare))<.001)
 reset();keys.add('KeyW');step(90)
 const total=wheels.reduce((sum,w)=>sum+w.driveForce,0)
 assert(total>0)
 assert(Math.abs((wheels[0].driveForce+wheels[2].driveForce)/total-profile.frontDrive)<.001)
 for(const speed of (id==='agera'?[100,200]:[100])){
  reset();keys.add('KeyW')
  let i=0
  while(v*3.6<speed&&i<2000){step(1);i++}
  const start=z
  keys.clear();keys.add('KeyS')
  let j=0
  while(v>.1&&j<900){step(1);j++}
  console.log(speed,i/120,start-z,(i+j)/120)
  assert(i<2000&&j<900)
  if(speed===100){
   const target={gentra:13.1,cobalt:12.6,agera:3,malibu:7,g63:4.6}[id]
   assert(Math.abs(i/120-target)<.6)
  }
  if(speed===100&&id==='agera')assert(Math.abs(start-z-30.5)<1)
 }
 reset();keys.add('KeyW');keys.add('KeyD');step(130)
 assert(x>0&&yaw<0)
 reset();keys.add('KeyS');step(120);assert(v<0)
 reset();keys.add('KeyW');step(100);keys.add('Space');step(40);assert(slip>.9)
 console.log('Static load, turning, reverse and handbrake OK')
 // Repeat an empty straight without resetting engine speed or suspension.
 reset();keys.add('KeyW')
 for(let i=0;i<120*85;i++){
  if(vehicle.chassis.position.z<0)vehicle.chassis.position.z=180
  step(1)
 }
 console.log('top',v*3.6,engine.gear,engine.rpm)
 if(profile.limit)assert(v*3.6<=profile.limit+1 && v*3.6>profile.limit-5)
 if(id==='agera'){
  assert(v*3.6>400)
 for(const gas of [false,true])for(const building of [false,true])for(const angle of [0,10,35,65,-35,-65]){
  reset()
  const body=vehicle.chassis,a=angle*Math.PI/180
  vehicle.resetBody(building?80:0,building?-84:-333)
  body.quaternion.setFromEuler(0,a,0)
  body.velocity.set(-45*Math.sin(a),0,-45*Math.cos(a))
  if(gas)keys.add('KeyW')
  v=45;hit=null
  let spin=0,peak=0
  for(let i=0;i<240;i++){
   step(1)
   const p=body.position
   assert(building ? Math.abs(p.x-80)>=11 || Math.abs(p.z+100)>=11 : p.z>-340)
   spin+=Math.abs(body.angularVelocity.y)/120
   peak=Math.max(peak,body.angularVelocity.length())
  }
  console.log(building?'building':'wall',angle,'rotation',Math.round(spin*180/Math.PI),'peak',peak.toFixed(2),'speed',v.toFixed(1),'yaw',Math.round(yaw*180/Math.PI),'z',z.toFixed(1))
  assert(hit && peak<4.5)
  if(angle===0){
   assert(spin<.1 && Math.abs(v)<2)
  }else{
   // End nearly parallel to the wall, moving forward in the original slide direction.
   assert(Math.abs(yaw-Math.sign(angle)*Math.PI/2)<.2 && spin<1.7)
   assert(v>45*Math.abs(Math.sin(a))*.55)
   assert((x-(building?80:0))*Math.sign(angle)<-5)
  }

 }
 for(const angle of [0,35,65]){
  reset()
  const body=vehicle.chassis,a=angle*Math.PI/180
  const gap=.16+2.31*Math.cos(a)+1.03*Math.sin(a)
  vehicle.resetBody(0,-339.75+gap-vehicle.offset)
  body.quaternion.setFromEuler(0,a,0)
  v=5/3.6;body.velocity.set(-v*Math.sin(a),0,-v*Math.cos(a))
  let rebound=0,closest=Infinity
  for(let i=0;i<240;i++){
   step(1)
   rebound=Math.max(rebound,body.velocity.z)
   closest=Math.min(closest,body.position.z)
  }
  assert(rebound<.03 && body.position.z-closest<.02)
  const atWall=body.position.z
  keys.add('KeyS');step(120)
  assert(body.position.z>atWall+.2)
  console.log('5 km/h',angle,'rebound km/h',rebound*3.6,'cm',(atWall-closest)*100)
 }
}
}
