// node test-race.cjs [car ...]: the lap lies on asphalt, the clock counts laps fairly, and a simple
// driver gets round with the real physics of every car.
const fs=require('fs'),assert=require('assert'),T=require('./three.min.js')
const read=file=>fs.readFileSync(__dirname+'/'+file+'.js','utf8')
const game=read('game')
const src=['tashkent.data','tashkent-tunnel','tashkent-terrain','cannon','profiles','powertrain','race-track.data','race','vehicle'].map(read).join('\n')+
 game.slice(game.indexOf('function steerAngle'),game.indexOf('// City blocks'))
// Not in a context of its own: there every look at Math costs so much that the test takes minutes.
new Function('THREE','T','assert','garage','chosen',src+'\n'+driver+'\n;('+run+')()')(T,T,assert,{x:260.4,z:122},process.argv.slice(2))

function run(){
 const limit=660,buildings=[],scene=new T.Scene(),keys=new Set(),held=(a,b)=>Number(keys.has(a)||keys.has(b))
 const course=raceCourse(raceTrackData,raceTrackSides),L=course.length,GATES=raceTrackGates,{hypot,abs}=Math
 console.log('lap',L.toFixed(0),'m, corners at',course.corners.map(c=>c.from.toFixed(0)+' ('+(c.turn*57.3).toFixed(0)+' deg)').join(', '))

 // Every place within 2 m of the middle is street, so no kerb, lamp or tree stands there. race-track.data.js
 // knows how far the asphalt reaches; the drawn streets have to agree.
 const near=course.points.map(p=>tashkentData.roads.filter(r=>r.kind!=='service'&&r.p.some((b,i)=>i&&Math.min(b[0],r.p[i-1][0])<p.x+35&&Math.max(b[0],r.p[i-1][0])>p.x-35&&Math.min(b[1],r.p[i-1][1])<p.z+35&&Math.max(b[1],r.p[i-1][1])>p.z-35)))
 const edge=(x,z,roads)=>{
  let e=Infinity
  for(const r of roads)for(let i=1;i<r.p.length;i++){
   const a=r.p[i-1],b=r.p[i],dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz
   if(!l)continue
   const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/l))
   e=Math.min(e,hypot(x-a[0]-t*dx,z-a[1]-t*dz)-(a[2]+(b[2]-a[2])*t)/2)
  }
  return e
 }
 const terrain=createTashkentTerrain(limit)
 // Roofs and edges of the underpasses.
 buildings.push(...terrain.solids)
 let least=Infinity,where=0
 for(const [n,p] of course.points.entries()){
  const zone=terrain.zone(p.x,p.z)
  assert(!zone||p.deep&zone.bit||!zone.open,'Over the edge of an underpass at '+p.s)
  assert(!terrain.outside(p.x,p.z,3),'Outside the map at '+p.s)
  let wide=0
  for(const side of [-1,1]){
   let o=0
   while(o<12&&edge(p.x-p.dz*side*o,p.z+p.dx*side*o,near[n])<0)o+=.25
   assert(o>=1.5,'Beside the road at '+p.s.toFixed(0)+' side '+side+' '+o)
   wide+=o
  }
  if(p.left+p.right<least){least=p.left+p.right;where=p.s}
  assert(Math.min(p.left,p.right)>=2.2,'No room at '+p.s)
 }
 console.log('narrowest asphalt',least,'m at',where.toFixed(0))
 assert(least>=7)

 // The clock, with a car on rails at 50 m/s that is seen at different frame rates.
 for(const fps of [20,60,144]){
  const laps=raceLaps(course,GATES,-9),events=[]
  for(let t=0;t<(2*L+100)/50;t+=1/fps){const q=course.at(-9+50*(t+1/fps)),e=laps.step(1/fps,q.x,q.z,50*q.dx,50*q.dz);if(e)events.push(e)}
  assert.equal(events.map(e=>e.split??'F').join(''),'1234F1234F')
  // The second lap starts at the line, so it is 9 m shorter.
  assert(abs(events[4].time-(L+9)/50)<.02&&abs(events[9].time-L/50)<.02,'Lap time at '+fps)
  assert(abs(events[0].time-(GATES[0]+9)/50)<.02&&events[4].splits.length===4)
 }
 // Reversing over the line, a short cut and the wrong way.
 {
  const laps=raceLaps(course,GATES,-9),drive=(from,to,v=20)=>{let last=null;for(let s=from;v>0?s<to:s>to;s+=v/60){const q=course.at(s);last=laps.step(1/60,q.x,q.z,v*q.dx,v*q.dz)??last}return last}
  drive(-9,30);assert.equal(drive(30,-40,-20),null);assert(laps.wrong)
  assert.equal(drive(-40,1000),null);assert(!laps.wrong)
  // From Abay straight to Furqat through the park, then to the line.
  const a=course.at(1000),b=course.at(3300)
  for(let i=0;i<=600;i++)laps.step(1/60,a.x+(b.x-a.x)*i/600,a.z+(b.z-a.z)*i/600)
  assert(laps.off);assert.equal(drive(3300,L+50),null)
  assert(laps.off&&laps.lap===1&&laps.way<1100)
  assert.equal(drive(990,GATES[0]+10).split,1);assert(!laps.off)
 }
 assert.equal(raceTime(83.456),'1:23.45');assert.equal(raceTime(0),'0:00.00');assert.equal(raceTime(59.999),'0:59.99')
 console.log('Clock OK')

 for(const id of chosen.length?chosen:Object.keys(profiles)){
  const profile=profiles[id],wheels=[]
  for(const s of [-1,1])for(const d of [-1,1]){
   const pivot=new T.Group()
   pivot.position.set(s*profile.halfTrack,0,d*profile.wheelbase/2)
   wheels.push({pivot,wheel:new T.Group(),radius:d<0?profile.frontRadius:profile.rearRadius})
  }
  const lapOf=new Function('profile','wheels','engine','T','CANNON','terrain','buildings','limit','keys','held','course','raceLaps','GATES',
   'let x=0,z=0,v=0,yaw=0,heading=0,steer=0,slip=0,lateral=0,drifting=false,hit=null\n'+steerAngle+'\n'+tyreAngle+'\n'+makeVehicle+'\n'+driver+'\nreturn driver()')
  const {time,off,far,top,at}=lapOf(profile,wheels,new Powertrain(profile),T,CANNON,terrain,buildings,limit,keys,held,course,raceLaps,GATES)
  console.log(id.padEnd(8),'lap',raceTime(time),'top',(top*3.6).toFixed(0),'km/h, farthest from the middle',far.toFixed(1),'m')
  assert(!off&&far<9&&time>60&&time<330,id+' stopped at '+at)
 }
 console.log('Race OK')
}

// Keeps to the middle and brakes for the corners. Runs inside lapOf, next to a car of its own.
function driver(){
 const vehicle=makeVehicle(profile,undefined,terrain),dt=1/120,G=9.81,L=course.length
 // Speeds that the corners allow, and room to brake before them.
 const limits=course.points.map((p,i,all)=>{
  const n=all.length,a=all[(i-3+n)%n],b=all[(i+3)%n],bend=Math.abs(Math.atan2(a.dx*b.dz-a.dz*b.dx,a.dx*b.dx+a.dz*b.dz))/(6*L/n)
  // Slower where the wheel has to be turned all the way first, as in the gap on Bunyodkor avenue.
  return Math.min(60,Math.sqrt((bend>1/18?.27:.5)*G/Math.max(bend,1e-4)))
 })
 for(let i=2*limits.length;i--;){const n=limits.length;limits[i%n]=Math.min(limits[i%n],Math.sqrt(limits[(i+1)%n]**2+2*4*L/n))}
 const from=course.at(-9)
 vehicle.resetBody(from.x,from.z,Math.atan2(-from.dx,-from.dz))
 const laps=raceLaps(course,GATES,-9)
 x=from.x;z=from.z;yaw=Math.atan2(-from.dx,-from.dz)
 let far=0,top=0
 for(let i=0;i<360*120;i++){
  const near=course.find(x,z,laps.way),aim=course.at(near.s+5+.35*Math.abs(v)),speed=limits[course.at(near.s+3).i]
  const want=Math.atan2(-(aim.x-x),-(aim.z-z)),error=Math.atan2(Math.sin(want-yaw),Math.cos(want-yaw))
  keys.clear()
  // The keys are all or nothing, so tap them.
  if(error+.05*steer>.012)keys.add('KeyA')
  if(error+.05*steer<-.012)keys.add('KeyD')
  if(v<speed-.5)keys.add('KeyW')
  else if(v>speed+1)keys.add('KeyS')
  vehicle.step(dt)
  far=Math.max(far,near.d);top=Math.max(top,v)
  const event=laps.step(dt,x,z,vehicle.chassis.velocity.x,vehicle.chassis.velocity.z)
  if(laps.off)break
  if(event?.finish){keys.clear();return {time:event.time,off:false,far,top}}
 }
 keys.clear()
 return {time:0,off:laps.off,far,top,at:[laps.way,x,z,vehicle.chassis.position.y,v].map(q=>q.toFixed(1)).join()}
}
