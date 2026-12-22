// Rigid chassis, SI units, Y up, local forward -Z. Each tyre independently
// samples the surface along its suspension axis.
// Koenigsegg Agera RS petrol, SI units. Axle positions relative to body centre.
const RS={
 wheelbase:2.662, rearShare:.56, mass:1395,
 frontRadius:19*.0254/2+.265*.35, rearRadius:20*.0254/2+.345*.30,
 frontalArea:1.873, steeringLock:Math.atan(2.662/(Math.sqrt(5.5**2-2.662**2)-.865))
}
function makeVehicle(){
 const C=CANNON,V=C.Vec3,world=new C.World({gravity:new V(0,-9.81,0)})
 world.broadphase=new C.SAPBroadphase(world)
 world.solver.iterations=14
 world.defaultContactMaterial.friction=.38
 world.defaultContactMaterial.restitution=.16
 function fixed(X,Y,Z,w,h,d,angle=0){
  const b=new C.Body({mass:0,position:new V(X,Y,Z),shape:new C.Box(new V(w/2,h/2,d/2))})
  b.quaternion.setFromEuler(angle,0,0)
  world.addBody(b)
  return b
 }
 const ground=fixed(0,-1,0,700,2,700)
 for(const b of buildings)fixed(b.x,b.h/2,b.z,22,b.h,22)
 for(const s of [-1,1]){
  fixed(s*limit,6,0,.5,14,665)
  fixed(0,6,s*limit,665,14,.5)
 }
 const slope=.31
 const ramp=fixed(8,5*Math.sin(slope)-2*Math.cos(slope)-.02,-32-1.85*Math.sin(slope),4,4,10,slope)
 const deck=new T.Group()
 deck.position.set(8,5*Math.sin(slope)-.15*Math.cos(slope)-.02,-32);deck.rotation.x=slope
 scene.add(deck)
 function strip(X,Y,Z,w,h,d,color){
  const m=new T.Mesh(cube,new T.MeshBasicMaterial({color}))
  m.position.set(X,Y,Z);m.scale.set(w,h,d);deck.add(m)
  return m
 }
 strip(0,-1.85,0,4,4,10,0x41415a)
 for(const s of [-1,1]){
  strip(s*1.92,.16,0,.16,.04,10,0x42fff5)
  for(let i=-3;i<=3;i+=2)strip(.78*s,.165,i,1.85,.03,.26,0xffc040).rotation.y=-s*.49
 }
 const mass=RS.mass,height=.45,offset=RS.wheelbase*(RS.rearShare-.5)
 const chassis=new C.Body({mass,collisionFilterGroup:2,angularDamping:.22,linearDamping:.001})
 chassis.addShape(new C.Box(new V(1.03,.32,2.15)),new V(0,.10,-offset))
 chassis.addShape(new C.Box(new V(.84,.26,1.09)),new V(0,.66,.14-offset))
 world.addBody(chassis)
 chassis.material=new C.Material()
 ramp.material=new C.Material()
 ground.material=new C.Material()
 world.addContactMaterial(new C.ContactMaterial(chassis.material,ground.material,{friction:.075,restitution:.08}))
 world.addContactMaterial(new C.ContactMaterial(chassis.material,ramp.material,{friction:.015,restitution:.01}))
 chassis.addEventListener('collide',e=>{
  const q=e.contact,first=q.bi===chassis
  const speed=Math.abs(q.getImpactVelocityAlongNormal())
  if(speed<1.4 || (hit&&hit.speed>=speed))return
  const n=q.ni.scale(first?-1:1),point=chassis.position.vadd(first?q.ri:q.rj)
  const local=chassis.pointToLocalFrame(point),normal=chassis.vectorToLocalFrame(n)
  hit={speed,X:point.x,Y:point.y,Z:point.z,nx:n.x,nz:n.z,localX:local.x,localZ:local.z+offset,inX:normal.x,inZ:normal.z}
 })
 for(const w of wheels)w.ray=new C.RaycastResult()
 let wingAngle=0
 function resetBody(X,Z){
  wingAngle=0
  chassis.position.set(X,height,Z+offset)
  chassis.quaternion.set(0,0,0,1)
  for(const a of [chassis.velocity,chassis.angularVelocity,chassis.force,chassis.torque])a.setZero()
  chassis.aabbNeedsUpdate=true
  chassis.wakeUp()
  for(const w of wheels){w.pivot.position.y=w.radius;w.load=w.omega=0;w.grounded=false}
 }
 function step(dt){
  if(dt<=0)return
  const gas=held('KeyW','ArrowUp')-held('KeyS','ArrowDown')
  const turn=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')
  const brake=keys.has('Space'),speed=Math.abs(v),damp=T.MathUtils.damp
  steer=damp(steer,turn,turn*steer<0?12:10,dt)
  slip=damp(slip,brake?1:0,brake?16:7,dt)
  const grounded=wheels[1].grounded||wheels[3].grounded
  engine.burnout=grounded&&gas>0&&brake&&speed<2&&v>=-.2
  const drive=engine.step(dt,v,gas,brake,grounded,engine.burnout)
  const stopping=engine.braking
  // Approximate active aero and load-sensitive rear differential.
  const cruise=T.MathUtils.smoothstep(speed,16,65)
  const airBrake=stopping?T.MathUtils.smoothstep(speed,15,38):0
  wingAngle=damp(wingAngle,.04+.15*cruise+.54*airBrake,6,dt)
  const rearLoad=wheels[1].load+wheels[3].load
  const traction=1-.28*Math.min(1,Math.abs(steer)*speed/12)
  const up=chassis.vectorToWorldFrame(new V(0,1,0))
  let contacts=0
  for(const w of wheels){
   const {pivot,wheel,ray}=w,{x:X,z:Z}=pivot.position
   const front=Z<0,a=tyreAngle(X,Z)
   pivot.rotation.y=a
   const start=chassis.pointToWorldFrame(new V(X,.21,Z-offset))
   const end=start.vsub(up.scale(1.02))
   ray.reset()
   world.raycastClosest(start,end,{collisionFilterMask:1,skipBackfaces:true},ray)
   const n=ray.hitNormalWorld
   w.grounded=ray.hasHit&&n.dot(up)>.45
   const priorLoad=w.load
   w.load=0
   pivot.position.y=.20
   if(w.grounded){
    const p=ray.hitPointWorld,vel=chassis.getVelocityAtWorldPoint(p,new V())
    const distance=ray.distance
    pivot.position.y=T.MathUtils.clamp(height+.21-distance+w.radius,.2,.58)
    // Preload balances static axle weights. Progressive bump stops limit bottoming.
    const compression=height+.21-distance
    const preload=mass*9.81*(front?1-RS.rearShare:RS.rearShare)/2
    const spring=(front?52000:62000)*compression+160000*Math.max(0,compression-.055)
    const damping=(front?4800:5400)*vel.dot(n)
    const load=T.MathUtils.clamp(preload+spring-damping,0,32000)
    w.load=load
    if(load>0)contacts++
    const forward=chassis.vectorToWorldFrame(new V(-Math.sin(a),0,-Math.cos(a)))
    const right=forward.cross(n);right.normalize()
    n.cross(right,forward)
    const along=vel.dot(forward),across=vel.dot(right)
    const grip=load*1.49,lock=front?0:slip
    const resistance=.16
    const split=rearLoad>0?T.MathUtils.clamp(priorLoad/rearLoad,.3,.7):.5
    let push=(front?0:drive*split*traction)-Math.tanh(along*4)*(mass*resistance/4+
      (stopping?mass*12.4*(front ? .325 : .175):0)+lock*grip*.84)
    if(engine.burnout)push=-Math.tanh(along*5)*grip*.8
    // Combined slip: reserve a little lateral authority during hard acceleration.
    const longitudinal=grip*(stopping ? .96 : .94)
    push=T.MathUtils.clamp(push,-longitudinal,longitudinal)
    const available=Math.sqrt(grip*grip-push*push)*(1-.78*lock)
    const side=-available*Math.tanh((front?8:10)*across/Math.max(3,Math.abs(along)))
    const force=n.scale(load).vadd(forward.scale(push)).vadd(right.scale(side))
    chassis.applyForce(force,p.vsub(chassis.position))
    w.omega=engine.burnout&&!front?engine.rpm*Math.PI/(30*engine.ratio()):along*(1-lock)/w.radius
   }else w.omega*=Math.exp(-dt*.3)
   wheel.rotation.x=(wheel.rotation.x-w.omega*dt)%(2*Math.PI)
  }
  const velocity=chassis.velocity
  // Estimated drag and aero balance. Wing motion adds drag under braking.
  const cd=.33+.12*wingAngle
  chassis.applyForce(velocity.scale(-.5*1.225*RS.frontalArea*cd*velocity.length()))
  if(contacts>=3){
   const reference=485*9.81*(v/(250/3.6))**2
   const frontForce=reference*(.36+.06*cruise)
   const rearForce=reference*(.39+wingAngle)
   chassis.applyForce(up.scale(-frontForce),chassis.vectorToWorldFrame(new V(0,0,-RS.wheelbase*RS.rearShare)))
   chassis.applyForce(up.scale(-rearForce),chassis.vectorToWorldFrame(new V(0,0,RS.wheelbase*(1-RS.rearShare))))

   const rate=chassis.angularVelocity.dot(up)
   chassis.torque.vadd(up.scale(-mass*3.6*rate*(1-slip)),chassis.torque)
  }
  world.step(dt)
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
 return {get wingAngle(){return wingAngle},chassis,step,resetBody,height,offset}
}



