const fs=require('fs'),vm=require('vm'),T=require('./three.min.js')
const read=file=>fs.readFileSync(__dirname+'/'+file+'.js','utf8')
const game=read('game')
const src=['cannon','profiles','garage','powertrain','vehicle'].map(read).join('\n')+game.slice(game.indexOf('function steerAngle'),game.indexOf('// City blocks'))
for(const id of ['agera','malibu','g63'])vm.runInNewContext(src+'\n'+run.toString().replace('function run(){','').trim().slice(0,-1),{T,id,console,assert:require('node:assert')})
function run(){
 const profile=profiles[id]
 console.log(id)
 const buildings=[{x:80,z:-100,h:25}],limit=340,cube=new T.BoxGeometry(),scene=new T.Scene(),keys=new Set()
 buildGarage(T,null,()=>{},buildings,12)
 const held=(a,b)=>Number(keys.has(a)||keys.has(b))
 let x,z,v,yaw,heading,steer,slip,lateral,drifting,hit
 const wheels=[]
 for(const s of [-1,1])for(const d of [-1,1]){
  const pivot=new T.Group()
  pivot.position.set(s*.865,0,d*profile.wheelbase/2)
  wheels.push({pivot,wheel:new T.Group(),radius:d<0?profile.frontRadius:profile.rearRadius})
 }
 const engine=new Powertrain(profile),vehicle=makeVehicle(profile)
 function reset(){
  keys.clear();engine.reset();vehicle.resetBody(0,180)
  v=yaw=steer=slip=lateral=0
  step(120)
 }
 function step(n){for(let i=0;i<n;i++)vehicle.step(1/120)}
 reset()
 vehicle.resetBody(garage.x,garage.spawnZ)
 hit=null
 keys.add('KeyW')
 for(let i=0;i<480&&vehicle.chassis.position.z>8;i++)step(1)
 assert(!hit&&z<9&&Math.abs(x-garage.x)<.1)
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
  while(v*3.6<speed&&i<1500){step(1);i++}
  const start=z
  keys.clear();keys.add('KeyS')
  let j=0
  while(v>.1&&j<900){step(1);j++}
  console.log(speed,i/120,start-z,(i+j)/120)
  assert(i<1500&&j<900)
  if(speed===100){
   const target={agera:3,malibu:7,g63:4.6}[id]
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
