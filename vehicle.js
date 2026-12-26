// Rigid chassis, SI units, Y up, local forward -Z. Each tyre independently
// samples the surface along its suspension axis.
function makeVehicle(profile,curbHeight=()=>0,terrain=null){
 const C=CANNON,V=C.Vec3,world=new C.World({gravity:new V(0,-9.81,0)})
 world.broadphase=new C.SAPBroadphase(world)
 world.solver.iterations=14
 world.defaultContactMaterial.friction=.38
 world.defaultContactMaterial.restitution=.16
 function fixed(X,Y,Z,w,h,d,angle=0,active=true){
  const b=new C.Body({mass:0,position:new V(X,Y,Z),shape:new C.Box(new V(w/2,h/2,d/2))})
  b.quaternion.setFromEuler(angle,0,0)
  if(active)world.addBody(b)
  return b
 }
 let ground,annex
 if(terrain){
  const layer=(data,x,z)=>{
  const field=new C.Heightfield(data,{elementSize:terrain.step})
  // Bound all four corners, including cells descending along the diagonal.
  field.getAabbAtIndex=(i,j,box)=>{
   const {step}=terrain,l=data[i],r=data[i+1]
   box.lowerBound.set(i*step,j*step,Math.min(l[j],l[j+1],r[j],r[j+1]))
   box.upperBound.set((i+1)*step,(j+1)*step,Math.max(l[j],l[j+1],r[j],r[j+1]))
  }
  const body=new C.Body({mass:0,position:new V(x,0,z),shape:field})
  body.quaternion.setFromEuler(-Math.PI/2,0,0)
  body.surface=true
  world.addBody(body)
  return body
  }
  ground=layer(terrain.data,-limit,limit)
  // The avenue outside the map, behind the south underpass.
  if(terrain.annex)annex=layer(terrain.annex.data,terrain.annex.x,terrain.annex.z)
 }else ground=fixed(0,-1,0,2*limit+4,2,2*limit+4)
 const wallMaterial=new C.Material()
 // Only obstacles near the car take part in the simulation.
 const obstacles=buildings.map(b=>{
  const w=b.w??22,d=b.d??22,body=fixed(b.x,b.y??b.h/2,b.z,w,b.h,d,0,false)
  if(b.angle)body.quaternion.setFromEuler(0,b.angle,0)
  if(b.quaternion)body.quaternion.set(b.quaternion.x,b.quaternion.y,b.quaternion.z,b.quaternion.w)
  body.material=wallMaterial
  // Turned after it was made: without this the wheels miss the corners of slabs that lie askew.
  body.aabbNeedsUpdate=true
  body.surface=b.surface
  return {body,box:b,x:b.x,z:b.z,reach:80+Math.hypot(w,d)/2,active:false,gone:false}
 })
 const centre={x:Infinity,z:Infinity}
 function activate({x,z}){
  if(Math.hypot(x-centre.x,z-centre.z)<20)return
  centre.x=x;centre.z=z
  for(const o of obstacles){
   if(o.gone)continue
   const near=Math.hypot(x-o.x,z-o.z)<o.reach
   if(near===o.active)continue
   o.active=near
   if(near)world.addBody(o.body)
   else world.removeBody(o.body)
  }
 }
 // Something broke off, or stands again.
 const obstacleOf=box=>obstacles.find(o=>o.box===box)
 function drop(box){const o=obstacleOf(box);if(!o)return;o.gone=true;if(o.active)world.removeBody(o.body);o.active=false}
 function hold(box){const o=obstacleOf(box);if(o){o.gone=false;centre.x=Infinity}}
 for(const s of [-1,1]){
  fixed(s*limit,0,0,.5,40,2*limit+1).material=wallMaterial
  // On the south side Bunyodkor avenue goes on; tashkent-tunnel.js closes what stays shut there.
  const from=s>0&&terrain?.annex?-600:-limit-.5
  fixed((from+limit+.5)/2,0,s*limit,limit+.5-from,40,.5).material=wallMaterial
 }
 const mass=profile.mass,height=profile.height,offset=profile.wheelbase*(profile.rearShare-.5)
 const chassis=new C.Body({mass,collisionFilterGroup:2,angularDamping:.22,linearDamping:.001})
 const [width,roof,length]=profile.dimensions
 chassis.addShape(new C.Box(new V(width/2,.32,length/2)),new V(0,.55-height,-offset))
 chassis.addShape(new C.Box(new V(width*.41,(roof-.78)/2,length*.25)),new V(0,(roof+.78)/2-height,.14-offset))
 world.addBody(chassis)
 chassis.material=new C.Material()
 ground.material=new C.Material()
 if(annex)annex.material=ground.material
 world.addContactMaterial(new C.ContactMaterial(chassis.material,ground.material,{friction:.075,restitution:.08}))
 // Low rebound, low friction: the body can slide along a wall without snagging. Stiff, or full
 // throttle would slowly press the car into the wall until the solver throws it out.
 world.addContactMaterial(new C.ContactMaterial(chassis.material,wallMaterial,{friction:.04,restitution:0,contactEquationStiffness:1e8}))
 // Keep the velocity parallel to the wall while the nose swings clear.
 const incoming=new V(),tangent=new V(),outward=new V()
 let recovery=0,slide=0,direction=1,softContact=false,escape=0,throttle=0
 function turnError(){
  const f=chassis.vectorToWorldFrame(new V(0,0,-direction))
  const dx=tangent.x+.085*outward.x,dz=tangent.z+.085*outward.z
  return Math.atan2(f.z*dx-f.x*dz,f.x*dx+f.z*dz)
 }
 world.addEventListener('preStep',()=>{
  const vel=chassis.velocity,rate=chassis.angularVelocity
  softContact=false;escape=0
  let walls=0
  for(const q of world.contacts){
   const first=q.bi===chassis
   if(!q.enabled||(!first&&q.bj!==chassis)||(first?q.bj:q.bi).material!==wallMaterial||Math.abs(q.ni.y)>.25)continue
   const n=q.ni,sign=first?-1:1
   if(walls&&sign*n.dot(outward)>.98)continue
   walls++
   n.scale(sign,outward)
   const along=incoming.x*outward.z-incoming.z*outward.x
   // Scale the separation impulse by impact speed, never cancel a driver's retreat.
   const normalSpeed=incoming.dot(outward)
   const impact=T.MathUtils.smoothstep(-normalSpeed,2,8)
   const motion=T.MathUtils.smoothstep(Math.hypot(incoming.x,incoming.z),2.5,7)
   if(motion>0&&(slide||!recovery)&&walls===1&&Math.abs(along)>2&&Math.abs(along)>.10*Math.hypot(incoming.x,incoming.z)){
    if(!slide)direction=v<0?-1:1
    tangent.set(outward.z*Math.sign(along),0,-outward.x*Math.sign(along))
    slide=.48
    // Cancel only the inward component. Allow a small clearance for the turning bumper.
    const speed=Math.abs(along)*Math.exp(-.15*world.dt)
    const clearance=motion*Math.min(2.5,.6+speed*.055)
    vel.x=tangent.x*speed+outward.x*clearance
    vel.z=tangent.z*speed+outward.z*clearance
   }else{
    slide=0
    const away=vel.dot(outward)
    softContact=motion===0&&walls===1
    // A standing car that full throttle has pressed into the wall must be let out, however
    // gently, or it sinks further until the solver throws it into the air.
    if(motion===0&&throttle&&chassis.vectorToWorldFrame(new V(0,0,-throttle)).dot(outward)<=0){
     const depth=q.bi.position.vadd(q.ri).vsub(q.bj.position).vsub(q.rj).dot(q.ni)
     escape=Math.max(escape,Math.min(.5,6*Math.max(0,depth-.03)))
    }
    const limit=Math.max(0,normalSpeed)+.8*impact+escape
    if(away>limit)vel.vsub(outward.scale(away-limit),vel)
   }
   recovery=.32
  }
  if(slide>0){
   const error=turnError()
   rate.y=T.MathUtils.clamp(error*9,-3.6,3.6)
   slide=Math.max(0,slide-world.dt)
   if(!walls&&Math.abs(error)<.035){
    slide=0
    rate.y*=.2
    recovery=.18
   }
  }
  if(recovery>0){
   const damp=Math.exp(-12*world.dt)
   rate.x*=damp;rate.z*=damp
   if(!slide)rate.y=T.MathUtils.clamp(rate.y,-1.1,1.1)*damp
   recovery=Math.max(0,recovery-world.dt)
  }
 })
 chassis.addEventListener('collide',e=>{
  // Rubbish that flies about does not dent the car.
  if(e.body.collisionFilterGroup===8)return
  const q=e.contact,first=q.bi===chassis
  const speed=Math.abs(q.getImpactVelocityAlongNormal())
  if(speed<1.4 || (hit&&hit.speed>=speed))return
  const n=q.ni.scale(first?-1:1),point=chassis.position.vadd(first?q.ri:q.rj)
  const local=chassis.pointToLocalFrame(point),normal=chassis.vectorToLocalFrame(n)
  hit={speed,X:point.x,Y:point.y,Z:point.z,nx:n.x,nz:n.z,localX:local.x,localZ:local.z+offset,inX:normal.x,inZ:normal.z}
 })
 for(const w of wheels)w.ray=new C.RaycastResult()
 let wingAngle=0
 function resetBody(X,Z,startYaw=0){
  slide=recovery=wingAngle=0
  chassis.position.set(X+offset*Math.sin(startYaw),height+(terrain?.elevation(X,Z)??0),Z+offset*Math.cos(startYaw))
  chassis.quaternion.setFromAxisAngle(new V(0,1,0),startYaw)
  chassis.previousPosition.copy(chassis.position)
  chassis.previousQuaternion.copy(chassis.quaternion)
  for(const a of [chassis.velocity,chassis.angularVelocity,chassis.force,chassis.torque])a.setZero()
  chassis.aabbNeedsUpdate=true
  chassis.wakeUp()
  for(const w of wheels){w.pivot.position.y=w.radius;w.driveForce=w.load=w.omega=0;w.grounded=false;w.bump=null}
 }
 function step(dt){
  if(dt<=0)return
  activate(chassis.position)
  const gas=held('KeyW','ArrowUp')-held('KeyS','ArrowDown')
  const turn=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')
  const brake=keys.has('Space'),speed=Math.abs(v),damp=T.MathUtils.damp
  const assist=slide&&!turn?T.MathUtils.clamp(-direction*turnError()*2,-1,1):turn
  steer=damp(steer,assist,profile.steerRate*(turn*steer<0?1.2:1),dt)
  slip=damp(slip,brake?1:0,brake?16:7,dt)
  const grounded=wheels.some(w=>w.grounded&&(w.pivot.position.z<0?profile.frontDrive>0:profile.frontDrive<1))
  engine.burnout=profile.frontDrive===0&&grounded&&gas>0&&brake&&speed<2&&v>=-.2
  const drive=engine.step(dt,v,gas,brake,grounded,engine.burnout)
  const stopping=engine.braking
  // Approximate active aero and load-sensitive rear differential.
  const cruise=T.MathUtils.smoothstep(speed,16,65)
  const airBrake=stopping?T.MathUtils.smoothstep(speed,15,38):0
  wingAngle=profile.activeWing?damp(wingAngle,.04+.15*cruise+.54*airBrake,6,dt):0
  const frontLoad=wheels[0].load+wheels[2].load
  const rearLoad=wheels[1].load+wheels[3].load
  const traction=1-.28*Math.min(1,Math.abs(steer)*speed/12)
  const up=chassis.vectorToWorldFrame(new V(0,1,0))
  let contacts=0
  for(const w of wheels){
   const {pivot,wheel,ray}=w
   const X=Math.sign(pivot.position.x)*profile.halfTrack,Z=Math.sign(pivot.position.z)*profile.wheelbase/2
   const front=Z<0,a=tyreAngle(X,Z)
   const axle=front?0:1
   const radius=front?profile.frontRadius:profile.rearRadius
   pivot.rotation.y=a
   const start=chassis.pointToWorldFrame(new V(X,.21,Z-offset))
   const end=start.vsub(up.scale(height+.57))
   ray.reset()
   world.raycastClosest(start,end,{collisionFilterMask:1,skipBackfaces:true},ray)
   const n=ray.hitNormalWorld
   w.grounded=ray.hasHit&&n.dot(up)>.45
   const priorLoad=w.load
   w.driveForce=w.load=0
   pivot.position.y=.20
   if(w.grounded){
    const p=ray.hitPointWorld,vel=chassis.getVelocityAtWorldPoint(p,new V())
    const street=ray.body===ground||ray.body.surface,rise=street?curbHeight(p.x,p.z,p.y,w.radius):0
    // Unevenness reaches the springs through the tyre, which swallows the shortest of it.
    const uneven=street&&terrain?terrain.rough(p.x,p.z,p.y):0,was=w.bump??uneven
    w.bump=was+(uneven-was)*(1-Math.exp(-dt*75))
    const distance=ray.distance-rise-w.bump
    pivot.position.y=T.MathUtils.clamp(height+.21-distance+w.radius,.2,.58)
    // Preload balances static axle weights. Progressive bump stops limit bottoming.
    const compression=height+.21-distance
    const preload=mass*9.81*(front?1-profile.rearShare:profile.rearShare)/2
    const spring=profile.springs[axle]*compression+160000*Math.max(0,compression-.055)
    const damping=profile.damping[axle]*(vel.dot(n)-(w.bump-was)/dt)
    const load=T.MathUtils.clamp(preload+spring-damping,0,32000)
    w.load=load
    if(load>0)contacts++
    const forward=chassis.vectorToWorldFrame(new V(-Math.sin(a),0,-Math.cos(a)))
    // The corner of a kerb pushes back while the wheel climbs it.
    const bump=rise>0&&rise<.11?T.MathUtils.clamp((curbHeight(p.x+.04*forward.x,p.z+.04*forward.z,p.y,w.radius)-curbHeight(p.x-.04*forward.x,p.z-.04*forward.z,p.y,w.radius))/.08,-.6,.6):0
    const right=forward.cross(n);right.normalize()
    n.cross(right,forward)
    const along=vel.dot(forward),across=vel.dot(right)
    const grip=load*profile.grip,lock=front?0:slip
    const resistance=.16
    const axleLoad=front?frontLoad:rearLoad
    const share=front?profile.frontDrive:1-profile.frontDrive
    const split=axleLoad>0?T.MathUtils.clamp(priorLoad/axleLoad,.3,.7):.5
    w.driveForce=share*drive*split*traction*(slide ? .25 : 1)
    let push=w.driveForce-Math.tanh(along*4)*(mass*resistance/4+
      (stopping?mass*profile.brakes*(front?profile.bias:1-profile.bias)/2:0)+lock*grip*.84)
    if(engine.burnout)push=-Math.tanh(along*5)*grip*.8
    // Combined slip: reserve a little lateral authority during hard acceleration.
    const longitudinal=grip*(stopping ? .96 : .94)
    push=T.MathUtils.clamp(push,-longitudinal,longitudinal)
    const available=Math.sqrt(grip*grip-push*push)*(1-.78*lock)
    const side=-(slide ? .12 : 1)*available*Math.tanh(profile.corner[axle]*across/Math.max(3,Math.abs(along)))
    const force=n.scale(load).vadd(forward.scale(push-Math.min(load,2*preload)*bump)).vadd(right.scale(side))
    chassis.applyForce(force,p.vsub(chassis.position))
    w.omega=engine.burnout&&!front?engine.rpm*Math.PI/(30*engine.ratio()):along*(1-lock)/radius
   }else{w.omega*=Math.exp(-dt*.3);w.bump=null}
   wheel.rotation.x=(wheel.rotation.x-w.omega*dt)%(2*Math.PI)
  }
  const velocity=chassis.velocity
  // Estimated drag and aero balance. Wing motion adds drag under braking.
  const cd=profile.cd+.12*wingAngle
  chassis.applyForce(velocity.scale(-.5*1.225*profile.frontalArea*cd*velocity.length()))
  if(contacts>=3){
   const reference=profile.downforce*9.81*(v/(250/3.6))**2
   const frontForce=reference*(.36+.06*cruise)
   const rearForce=reference*(.39+wingAngle)
   chassis.applyForce(up.scale(-frontForce),chassis.vectorToWorldFrame(new V(0,0,-profile.wheelbase*profile.rearShare)))
   chassis.applyForce(up.scale(-rearForce),chassis.vectorToWorldFrame(new V(0,0,profile.wheelbase*(1-profile.rearShare))))

   const rate=chassis.angularVelocity.dot(up)
   chassis.torque.vadd(up.scale(-mass*3.6*rate*(1-slip)),chassis.torque)
  }
  api.before?.(dt)
  incoming.copy(velocity);throttle=gas
  world.step(dt)
  // Tyre forces are integrated after preStep. Suppress their low-speed kick only
  // while pressing into the wall, leaving reverse and steering free.
  if(softContact&&!turn&&incoming.dot(outward)<.02&&
     chassis.vectorToWorldFrame(new V(0,0,-gas)).dot(outward)<=0){
   const kick=velocity.dot(outward)
   if(kick>escape)velocity.vsub(outward.scale(kick-escape),velocity)
  }
  const local=chassis.vectorToLocalFrame(velocity)
  v=-local.z;lateral=local.x
  const centre=chassis.pointToWorldFrame(new V(0,0,-offset))
  x=centre.x;z=centre.z
  const f=chassis.vectorToWorldFrame(new V(0,0,-1))
  if(Math.hypot(f.x,f.z)>.3)yaw=Math.atan2(-f.x,-f.z)
  const angle=Math.atan2(lateral*(v<0?-1:1),Math.max(.1,Math.abs(v)))
  heading=yaw-T.MathUtils.clamp(angle,-.9,.9)
  drifting=engine.burnout||contacts>=2&&Math.abs(lateral)>2.4&&Math.abs(angle)>.17
 }
 const api={get wingAngle(){return wingAngle},chassis,step,resetBody,height,offset,world,drop,hold,before:null}
 return api
}



