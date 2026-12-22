const fs=require('fs'),vm=require('vm'),T=require('./three.min.js')
const read=file=>fs.readFileSync(__dirname+'/'+file+'.js','utf8')
const game=read('game')
const src=['cannon','powertrain','vehicle'].map(read).join('\n')+game.slice(game.indexOf('function steerAngle'),game.indexOf('// City blocks'))
vm.runInNewContext(src+'\n'+run.toString().replace('function run(){','').trim().slice(0,-1),{T,console,assert:require('node:assert')})
function run(){
 const buildings=[],limit=340,cube=new T.BoxGeometry(),scene=new T.Scene(),keys=new Set()
 const held=(a,b)=>Number(keys.has(a)||keys.has(b))
 let x,z,v,yaw,heading,steer,slip,lateral,drifting,hit
 const wheels=[]
 for(const s of [-1,1])for(const d of [-1,1]){
  const pivot=new T.Group()
  pivot.position.set(s*.865,0,d*RS.wheelbase/2)
  wheels.push({pivot,wheel:new T.Group(),radius:d<0?RS.frontRadius:RS.rearRadius})
 }
 const engine=new Powertrain(RS.rearRadius),vehicle=makeVehicle()
 function reset(){
  keys.clear();engine.reset();vehicle.resetBody(0,180)
  v=yaw=steer=slip=lateral=0
  step(120)
 }
 function step(n){for(let i=0;i<n;i++)vehicle.step(1/120)}
 reset()
 const load=()=>wheels.reduce((sum,w)=>sum+w.load,0)
 const front=(wheels[0].load+wheels[2].load)/load()
 assert(Math.abs(front-.44)<.001)
 for(const speed of [100,200]){
  reset();keys.add('KeyW')
  let i=0
  while(v*3.6<speed&&i<1500){step(1);i++}
  const start=z
  keys.clear();keys.add('KeyS')
  let j=0
  while(v>.1&&j<900){step(1);j++}
  console.log(speed,i/120,start-z,(i+j)/120)
  assert(i<1500&&j<900)
  if(speed===100)assert(Math.abs(start-z-30.5)<1)
 }
 reset();keys.add('KeyW');keys.add('KeyD');step(130)
 assert(x>0&&yaw<0)
 reset();keys.add('KeyS');step(120);assert(v<0)
 reset();keys.add('KeyW');step(100);keys.add('Space');step(40);assert(slip>.9)
 console.log('Static load, turning, reverse and handbrake OK')
}
