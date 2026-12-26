// What gives way when a car drives into it: bins fly off, posts and small trees bend or break and
// fall, hedges and shrubs are flattened and stay so. All of it stands up again with a restart (R).
// Whether something breaks is a matter of energy: below `energy` joules it stands like a wall and is
// only bent, above it the car loses that much and drives on. The energies are estimates.
const tashkentLoose=(()=>{
 const {min,max,abs,hypot,sin,cos,sqrt,sign,floor,PI}=Math
 const clamp=(v,a,b)=>max(a,min(b,v))
 const KINDS={
  bin:{energy:250,mass:18},
  sign:{energy:4000},park:{energy:24000},lamp:{energy:45000},light:{energy:45000},nose:{energy:15000},
  tree:{energy:30000,tree:true},shrub:{energy:9000,tree:true},bush:{energy:1500,soft:true}
 }
 // Height at which the bumper takes hold of a post.
 const BUMPER=.35,DEBRIS=8
 let T,scene,surface,chassis,hold,drop,world,onHit,noise,size,offset,height
 const grid=new Map(),moving=new Set(),changed=new Set(),pose={x:0,y:-1e4,z:0,fx:0,fz:-1}
 const square=(x,z)=>floor(x/8)*4096+floor(z/8)
 const file=o=>{o.square=square(o.x,o.z);if(!grid.has(o.square))grid.set(o.square,new Set());grid.get(o.square).add(o)}
 function around(x,z,visit){
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const list=grid.get(square(x+8*i,z+8*j));if(list)for(const o of [...list])visit(o)}
 }
 // One thing that can give way. parts: [instanced mesh, index, lit] that move with it (what is lit
 // goes out when it falls), hidden: the same for its shadow, which vanishes, far: [mesh, first corner, corners] of the picture for far away,
 // signs: pieces of the facade mesh, arm: which way its arm points, as a turn from +x.
 function item(kind,{x,y,z,h,r},box=null){
  const o={...KINDS[kind],kind,x,y,z,h,r,home:[x,y,z],box,parts:[],hidden:[],far:[],signs:[],theta:0,down:false,last:-9}
  if(box)box.loose=o
  file(o)
  return o
 }

 // --- Leaving pieces out of a mesh whose corners are only on the graphics card any more.
 const gaps=new Map()
 function trimmed(mesh){
  const q=gaps.get(mesh),g=mesh.geometry
  g.clearGroups()
  mesh.material=q.list.size?[q.material]:q.material
  if(!q.list.size)return
  let at=0
  for(const [from,count] of [...q.list].sort((a,b)=>a[0]-b[0])){
   if(from>at)g.addGroup(at,from-at,0)
   at=from+count
  }
  if(at<q.total)g.addGroup(at,q.total-at,0)
 }
 function conceal([mesh,from,count],on=true){
  if(!gaps.has(mesh))gaps.set(mesh,{material:mesh.material,total:mesh.geometry.attributes.position.count,list:new Map()})
  const {list}=gaps.get(mesh)
  if(on)list.set(from,count);else list.delete(from)
  changed.add(mesh)
 }

 // --- Moving instances. Their matrices must stay in memory: tashkentRelease leaves dynamic ones alone.
 const keep=mesh=>{mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);return mesh}
 function write(mesh,i,m){
  const a=mesh.instanceMatrix
  a.array.set(m.elements,16*i);a.addUpdateRange(16*i,16);a.needsUpdate=true
 }
 let first,turned,shift,spin,axis,flat,none
 // The first change notes how everything stood.
 function touch(o){
  if(o.was)return
  o.was=o.parts.map(([mesh,i])=>{
   if(mesh.boundingSphere&&!mesh.userData.roomy){mesh.boundingSphere.radius+=6;mesh.userData.roomy=true}
   return new T.Matrix4().fromArray(mesh.instanceMatrix.array,16*i)
  })
  changed.add(o)
 }
 function move(o,m){
  o.parts.forEach(([mesh,i,lit],k)=>write(mesh,i,lit&&o.down?none:turned.multiplyMatrices(m,o.was[k])))
  for(const s of o.signs)if(s.mesh){s.mesh.matrix.copy(m);s.mesh.matrixWorldNeedsUpdate=true}
 }
 // The signs are part of one large mesh; those of a falling post get a mesh of their own.
 function free(o){
  for(const s of o.signs){
   conceal([s.from.mesh,s.start,s.count])
   const g=new T.BufferGeometry()
   for(const [k,v] of Object.entries(s.data))g.setAttribute(k,new T.BufferAttribute(v,3))
   s.mesh=new T.Mesh(g,gaps.get(s.from.mesh).material)
   s.mesh.matrixAutoUpdate=false
   scene.add(s.mesh)
  }
 }
 // What is seen of it from far away, and its shadow.
 function vanish(o){
  o.hiddenWas=o.hidden.map(([mesh,i])=>{const m=new T.Matrix4().fromArray(mesh.instanceMatrix.array,16*i);write(mesh,i,none);return m})
  for(const q of o.far)conceal(q)
 }
 // Turned by theta about its foot towards dx,dz, the foot moved to x,y,z.
 function lay(o){
  const [X,Y,Z]=o.home
  axis.set(o.dz,0,-o.dx)
  first.makeRotationAxis(axis,o.theta).setPosition(o.x,o.foot??Y,o.z)
  // An arm over the road rolls to the ground with its post instead of pointing at the sky.
  if(o.arm!==undefined&&o.down){
   const t=Math.atan2(-o.dz,o.dx)+PI/2-o.arm
   first.multiply(shift.makeRotationY((t-PI*Math.round(t/PI))*min(1,o.theta/1.4)))
  }
  first.multiply(shift.makeTranslation(-X,-Y,-Z))
  move(o,first)
 }

 // --- Chips and leaves in the air.
 const CHIPS=160,chips=[]
 let chipMesh,chipAt=0,stumps,stumpAt=0
 function burst(x,y,z,vx,vz,n,colours,s=.07){
  for(let i=0;i<n;i++){
   const a=Math.random()*2*PI,k=chipAt++%CHIPS
   chips[k]={x:x+(Math.random()-.5)*.7,y:y+Math.random()*.5,z:z+(Math.random()-.5)*.7,vx:vx*(.3+.7*Math.random())+1.6*cos(a),vy:1+Math.random()*2.6,vz:vz*(.3+.7*Math.random())+1.6*sin(a),turn:a,s:s*(.6+.8*Math.random()),life:1.1+Math.random()}
   chipMesh.setColorAt(k,tone.setHex(colours[i%colours.length]))
  }
  chipMesh.instanceColor.needsUpdate=true
 }
 let tone
 const GREEN=[0x5f8a35,0x7d963c,0x44682a],PAPER=[0xe6e3da,0xb9b2a2,0x9a4a3a,0x5b7fa0]
 function fly(dt){
  let any=false
  chips.forEach((c,i)=>{
   if(!c)return
   any=true
   c.life-=dt
   const drag=Math.exp(-2.4*dt)
   c.vx*=drag;c.vz*=drag;c.vy=max(-2.2,c.vy-9.8*dt)
   c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;c.turn+=5*dt
   const ground=surface(c.x,c.z)+.02
   if(c.y<ground){c.y=ground;c.vx=c.vz=0}
   if(c.life<=0){chips[i]=null;chipMesh.setMatrixAt(i,none);return}
   spin.setFromAxisAngle(axis.set(sin(i),.6,cos(i)).normalize(),c.turn)
   chipMesh.setMatrixAt(i,first.compose(flat.set(c.x,c.y,c.z),spin,axis.setScalar(c.s)))
  })
  if(any)chipMesh.instanceMatrix.needsUpdate=true
 }

 // --- The car as a rectangle seen from above.
 function track(){
  if(!chassis)return
  const q=chassis.quaternion,x=-2*(q.x*q.z+q.w*q.y),z=-(1-2*(q.x*q.x+q.y*q.y)),l=hypot(x,z)||1
  pose.fx=x/l;pose.fz=z/l
  pose.x=chassis.position.x+pose.fx*offset;pose.z=chassis.position.z+pose.fz*offset
  pose.y=chassis.position.y-height
 }
 // Metres ahead of the middle, and to the right of it.
 const ahead=(x,z)=>(x-pose.x)*pose.fx+(z-pose.z)*pose.fz,beside=(x,z)=>-(x-pose.x)*pose.fz+(z-pose.z)*pose.fx
 // How far the car reaches from a point under it (or just before it) in a direction.
 function reach(x,z,dx,dz){
  let near=-Infinity,far=Infinity
  for(const [p,d,half] of [[ahead(x,z),dx*pose.fx+dz*pose.fz,size[2]/2],[beside(x,z),-dx*pose.fz+dz*pose.fx,size[0]/2]]){
   if(abs(d)<1e-4){if(abs(p)>half)return 0;continue}
   const a=(-half-p)/d,b=(half-p)/d
   near=max(near,min(a,b));far=min(far,max(a,b))
  }
  return near<far&&near<.2&&far>0?far:0
 }

 // --- Before every step of the physics: what does the car run into?
 function strike(dt){
  if(!chassis)return
  track()
  const {velocity:v,angularVelocity:w}=chassis,L=size[2]/2,W=size[0]/2
  const speedAhead=abs(v.x*pose.fx+v.z*pose.fz),speedBeside=abs(v.z*pose.fx-v.x*pose.fz)
  around(pose.x,pose.z,o=>{
   if(o.down||o.body||abs(pose.y-o.y)>1.2)return
   const u=ahead(o.x,o.z),s=beside(o.x,o.z),r=o.soft?-.1:o.r
   if(abs(u)>L+r+speedAhead*dt*1.5||abs(s)>W+r+speedBeside*dt*1.5)return
   const pu=clamp(u,-L,L),ps=clamp(s,-W,W)
   let nu=u-pu,ns=s-ps
   if(!nu&&!ns){if(abs(u)/L>abs(s)/W)nu=sign(u);else ns=sign(s)||1}
   const l=hypot(nu,ns);nu/=l;ns/=l
   const nx=nu*pose.fx-ns*pose.fz,nz=nu*pose.fz+ns*pose.fx
   // The struck point, from the centre of mass.
   const px=pose.x+pu*pose.fx-ps*pose.fz-chassis.position.x,pz=pose.z+pu*pose.fz+ps*pose.fx-chassis.position.z
   const vx=v.x+w.y*pz,vz=v.z-w.y*px,vn=vx*nx+vz*nz
   if(o.soft){
    const speed=hypot(v.x,v.z)
    if(speed<.05)return
    crush(o,v.x/speed,v.z/speed)
    if(speed>1){const k=sqrt(max(1/speed**2,1-2*o.energy/(chassis.mass*speed*speed)));v.x*=k;v.z*=k}
    burst(o.x,o.y+.4,o.z,v.x*.5,v.z*.5,min(9,2+speed|0),GREEN)
    noise?.(min(.5,speed/30),true)
    return
   }
   if(vn<(o.loose?.12:.45))return
   const arm=px*nz-pz*nx,mass=1/(1/chassis.mass+arm*arm*12/(chassis.mass*(size[0]**2+size[2]**2)))
   const energy=o.loose?0:o.energy,had=mass*vn*vn/2
   if(had<=energy){
    // Not enough: it stays standing, a little bent.
    if(vn>1.5&&world.time-o.last>.5&&!o.mass)lean(o,vx,vz,.24*sqrt(had/energy))
    o.last=world.time
    return
   }
   const after=sqrt(vn*vn-2*energy/mass),J=mass*(vn-after)+(o.mass||0)*after
   chassis.applyImpulse(new CANNON.Vec3(-J*nx,0,-J*nz),new CANNON.Vec3(px,0,pz))
   const felt=min(vn,1.5*(vn-after)+.5*sqrt(2*energy/mass))
   if(felt>1.4)onHit?.({speed:felt,X:chassis.position.x+px,Y:pose.y+.5,Z:chassis.position.z+pz,nx:-nx,nz:-nz,localX:ps,localZ:-pu,inX:-ns,inZ:nu})
   else noise?.(clamp(vn/26,.08,.5))
   fell(o,vx,vz,after)
  })
 }
 function lean(o,vx,vz,angle){
  touch(o)
  const l=hypot(vx,vz)
  if(!o.theta){o.dx=vx/l;o.dz=vz/l}
  // The signs are cut out at the first bend, so that they lean with their post.
  if(!o.freed){free(o);o.freed=true}
  o.theta=min(.32,o.theta+angle)
  lay(o)
  if(o.tree)burst(o.x,o.y+1.4,o.z,vx*.1,vz*.1,5,GREEN)
 }
 // It gives way, struck at vx,vz; after is the speed that the car keeps.
 function fell(o,vx,vz,after){
  touch(o)
  if(o.box&&!o.box.broken){o.box.broken=true;drop(o.box)}
  if(!o.freed){free(o);o.freed=true}
  if(o.mass)return toss(o,vx,vz,after)
  const l=hypot(vx,vz)||1
  if(o.theta<.05){o.dx=vx/l;o.dz=vz/l}
  o.down=true
  vanish(o)
  o.turn=.5+after*.12
  // A light push folds it over at the foot, a hard one tears it off and takes it along.
  o.slide=o.kind==='sign'?0:clamp((after-3)*.45,0,8)
  if(o.slide>.6){
   const wide=o.tree?.017*o.h:o.kind==='nose'?0:.13
   if(wide){
    const i=stumpAt++%stumps.count
    stumps.setMatrixAt(i,first.makeScale(wide,o.tree?.22:.07,wide).setPosition(o.x,o.y,o.z))
    stumps.setColorAt(i,tone.setHex(o.tree?0x8a7250:0x565d63))
    stumps.instanceMatrix.needsUpdate=stumps.instanceColor.needsUpdate=true
   }
  }
  moving.add(o)
  if(o.tree)burst(o.x,o.y+1,o.z,vx*.6,vz*.6,16,GREEN,.09)
 }
 function topple(o,dt){
  o.x+=o.dx*o.slide*dt;o.z+=o.dz*o.slide*dt
  o.slide=max(0,o.slide-7*dt)
  o.foot=surface(o.x,o.z)+(o.y-surface(o.home[0],o.home[2]))
  // Flat on the ground, or on the thickness of its crown.
  const far=.7*o.h,end=PI/2-Math.atan2(surface(o.x+o.dx*far,o.z+o.dz*far)-surface(o.x,o.z)+(o.tree?.35*o.crown:.08),far)
  o.turn+=14.7/o.h*sin(o.theta)*dt
  o.theta+=o.turn*dt
  // The car presses it down in front of itself, so it never stands inside the car.
  const over=abs(pose.y-o.y)<1.2?reach(o.x,o.z,o.dx,o.dz):0
  if(over){const least=Math.atan2(over,BUMPER);if(o.theta<least){o.theta=least;o.turn=max(o.turn,1)}}
  if(o.theta>=end){
   o.theta=end
   if(o.turn>1.1&&!over){o.turn*=-.16;if(o.tree&&!o.landed)burst(o.x+o.dx*far,surface(o.x+o.dx*far,o.z+o.dz*far)+.4,o.z+o.dz*far,0,0,10,GREEN,.09);if(!o.landed)noise?.(o.tree?.12:.2);o.landed=true}
   else if(!o.slide){moving.delete(o)}
   else o.turn=0
  }
  lay(o)
 }
 function crush(o,dx,dz){
  touch(o)
  o.down=true
  vanish(o)
  const [X,Y,Z]=o.home,low=.2,over=.5
  // Pressed low, spread out, and combed the way the car went.
  first.set(1.12,over*dx,0,0, 0,low,0,0, 0,over*dz,1.12,0, 0,0,0,1).setPosition(X,Y,Z).multiply(shift.makeTranslation(-X,-Y,-Z))
  move(o,first)
 }

 // --- A bin is a body of its own until it lies still.
 function toss(o,vx,vz,after){
  const C=CANNON,l=hypot(vx,vz)||1,fast=min(l,45)
  grid.get(o.square)?.delete(o)
  const b=o.body=new C.Body({mass:o.mass,collisionFilterGroup:DEBRIS,collisionFilterMask:1|2|DEBRIS,linearDamping:.08,angularDamping:.25})
  b.addShape(new C.Box(new C.Vec3(.21,.5,.21)))
  b.position.set(o.x,o.loose?o.at.y:o.y+.56,o.z)
  if(o.loose)b.quaternion.set(o.q.x,o.q.y,o.q.z,o.q.w)
  else{b.position.y+=.06;burst(o.x,o.y+.9,o.z,vx*.7,vz*.7,min(14,fast|0),PAPER,.11)}
  const side=(Math.random()-.5)*.35,k=1.12+.12*Math.random()
  b.velocity.set(k*vx-side*vz,min(6.5,.35+fast*.2*(.8+.4*Math.random())),k*vz+side*vx)
  // It is struck below its middle, so its top comes back over the car.
  const roll=min(13,fast*.75)
  b.angularVelocity.set(-roll*vz/l,(Math.random()-.5)*6,roll*vx/l)
  o.quiet=0
  world.addBody(b)
  moving.add(o)
 }
 function carry(o,dt){
  const b=o.body,p=b.position,q=b.quaternion
  if(p.y<surface(p.x,p.z)-12||max(abs(p.x),abs(p.z))>668&&!tashkentTunnel.inside(p.x,p.z)){world.removeBody(b);o.body=null;o.down=true;moving.delete(o);move(o,none);return}
  const [X,Y,Z]=o.home
  first.makeRotationFromQuaternion(spin.set(q.x,q.y,q.z,q.w)).setPosition(p.x,p.y,p.z).multiply(shift.makeTranslation(-X,-Y-.5,-Z))
  move(o,first)
  o.quiet=b.velocity.length()<.25&&b.angularVelocity.length()<.4?o.quiet+dt:0
  if(o.quiet<.6)return
  world.removeBody(b)
  o.body=null;o.loose=true;o.x=p.x;o.y=p.y-.3;o.z=p.z;o.r=.36
  o.at={y:p.y};o.q={x:q.x,y:q.y,z:q.z,w:q.w}
  moving.delete(o);file(o)
 }

 // --- Hedges. A piece near the car is swapped for a finer one whose corners can be pressed down.
 // Along it 8 steps; across it the profile of the hedge as [share of half the width, share of the height, which face].
 const ALONG=8,PROFILE=[[1,0,0],[.93,.5,0],[.86,1,0],[.86,1,1],[.43,1,1],[0,1,1],[-.43,1,1],[-.86,1,1],[-.86,1,2],[-.93,.5,2],[-1,0,2]]
 const EACH=(ALONG+1)*PROFILE.length,hedges=new Map(),slots=[]
 let bed=null,bedAt=0
 function hedgeRow(pieces,material,{SLOTS=240}={}){
  for(const o of pieces){const k=square((o.p[0]+o.q[0])/2,(o.p[2]+o.q[2])/2);if(!hedges.has(k))hedges.set(k,[]);hedges.get(k).push(o)}
  const g=new T.BufferGeometry(),index=[]
  for(let s=0;s<SLOTS;s++)for(let i=0;i<ALONG;i++)for(let j=0;j+1<PROFILE.length;j++){
   if(PROFILE[j][2]!==PROFILE[j+1][2])continue
   const a=s*EACH+i*PROFILE.length+j,b=a+PROFILE.length
   index.push(a,b,b+1,a,b+1,a+1)
  }
  for(const [k,n] of [['position',3],['normal',3],['uv',2],['color',3],['bark',1]])g.setAttribute(k,new T.BufferAttribute(new Float32Array(SLOTS*EACH*n),n).setUsage(T.DynamicDrawUsage))
  g.setIndex(index)
  bed=new T.Mesh(g,material)
  bed.name='Pressed hedges';bed.frustumCulled=false
  slots.length=SLOTS
  return bed
 }
 function open(o){
  const slot=bedAt++%slots.length,old=slots[slot],{position,normal,uv,color}=bed.geometry.attributes
  if(old){conceal(old.far,false);old.slot=undefined}
  slots[slot]=o;o.slot=slot;o.floor=new Float32Array(EACH);o.low=new Uint8Array(EACH)
  conceal(o.far)
  const {p,q,n,w,h,l,u,v,c}=o,LEAF=3.6
  for(let i=0,e=slot*EACH,m=0;i<=ALONG;i++)for(const [k,t,f] of PROFILE){
   const s=i/ALONG,y=p[1]+(q[1]-p[1])*s
   o.floor[m++]=y
   position.setXYZ(e,p[0]+(q[0]-p[0])*s+n[0]*k*w/2,y+t*h,p[2]+(q[2]-p[2])*s+n[1]*k*w/2)
   if(f===1)normal.setXYZ(e,0,1,0);else normal.setXYZ(e,sign(k)*n[0],.3,sign(k)*n[1])
   uv.setXY(e,u+(f===2?1-s:s)*l/LEAF,f===1?v+min(.41,.86*w/LEAF)*(.86-k)/1.72:v+t*h/LEAF)
   color.setXYZ(e++,.27*c,.42*c,.15*c)
  }
  sent(slot)
 }
 function sent(slot){
  for(const a of Object.values(bed.geometry.attributes)){a.addUpdateRange(slot*EACH*a.itemSize,EACH*a.itemSize);a.needsUpdate=true}
 }
 function press(){
  if(!bed||pose.y<-999)return
  const L=size[2]/2+.32,W=size[0]/2+.3,far=hypot(L,W)
  let fresh=0
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const o of hedges.get(square(pose.x+8*i,pose.z+8*j))??[]){
   const x=(o.p[0]+o.q[0])/2,z=(o.p[2]+o.q[2])/2
   if(hypot(x-pose.x,z-pose.z)>far+o.l/2+o.w/2||pose.y>o.p[1]+o.h||pose.y<o.p[1]-1.2)continue
   // Its own outline against the car's, so that a hedge the car only passes stays whole.
   const half=o.w/2,du=abs((o.q[0]-o.p[0])*pose.fx+(o.q[2]-o.p[2])*pose.fz)/2+half*abs(o.n[0]*pose.fx+o.n[1]*pose.fz),ds=abs((o.q[2]-o.p[2])*pose.fx-(o.q[0]-o.p[0])*pose.fz)/2+half*abs(o.n[1]*pose.fx-o.n[0]*pose.fz)
   if(abs(ahead(x,z))>L+du||abs(beside(x,z))>W+ds)continue
   const cu=(pose.x-x)*(o.q[0]-o.p[0])/o.l+(pose.z-z)*(o.q[2]-o.p[2])/o.l,cs=(pose.x-x)*o.n[0]+(pose.z-z)*o.n[1]
   const fu=(pose.fx*(o.q[0]-o.p[0])+pose.fz*(o.q[2]-o.p[2]))/o.l,fs=pose.fx*o.n[0]+pose.fz*o.n[1]
   if(abs(cu)>o.l/2+L*abs(fu)+W*abs(fs)||abs(cs)>half+L*abs(fs)+W*abs(fu))continue
   if(o.slot===undefined)open(o)
   const {position,color}=bed.geometry.attributes
   let any=0
   for(let k=0,e=o.slot*EACH;k<EACH;k++,e++){
    if(o.low[k])continue
    const X=position.getX(e),Z=position.getZ(e)
    if(abs(ahead(X,Z))>L||abs(beside(X,Z))>W)continue
    o.low[k]=1;any++
    const rest=.05+.07*(.5+.5*sin(X*19+Z*23))
    if(position.getY(e)>o.floor[k]+rest)position.setY(e,o.floor[k]+rest)
    color.setXYZ(e,color.getX(e)*.8,color.getY(e)*.68,color.getZ(e)*.7)
   }
   if(any){fresh+=any;sent(o.slot)}
  }
  if(!fresh)return
  const v=chassis.velocity,speed=hypot(v.x,v.z)
  if(speed<1)return
  // Twigs cost the car a little of its speed.
  const k=sqrt(max(1/speed**2,1-2*fresh*14/(chassis.mass*speed*speed)))
  v.x*=k;v.z*=k
  if(Math.random()<fresh/45)burst(pose.x+pose.fx*size[2]/2*sign(ahead(pose.x+v.x,pose.z+v.z)),pose.y+.35,pose.z+pose.fz*size[2]/2*sign(ahead(pose.x+v.x,pose.z+v.z)),v.x*.6,v.z*.6,3,GREEN)
  noise?.(min(.35,.05+speed/70),true)
 }

 // --- Leaves never show inside the car: what of a plant is within it, is pressed under its floor.
 const uniforms={pressIn:{value:null},pressOut:{value:null},pressBox:{value:null}}
 function shader(s){
  Object.assign(s.uniforms,uniforms)
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform mat4 pressIn,pressOut;uniform vec4 pressBox;')
   .replace('#include <project_vertex>',`vec4 pressed=vec4(transformed,1.);
#ifdef USE_INSTANCING
pressed=instanceMatrix*pressed;
#endif
pressed=modelMatrix*pressed;
{vec3 at=(pressIn*pressed).xyz;
if(abs(at.x)<pressBox.x&&abs(at.z)<pressBox.y&&at.y>pressBox.z&&at.y<pressBox.w){at.y=pressBox.z;pressed=pressOut*vec4(at,1.);}}
vec4 mvPosition=viewMatrix*pressed;
gl_Position=projectionMatrix*mvPosition;`)
 }

 function begin(o){
  T=o.T;scene=o.scene;surface=o.surface
  first=new T.Matrix4();turned=new T.Matrix4();shift=new T.Matrix4();spin=new T.Quaternion();axis=new T.Vector3();flat=new T.Vector3();tone=new T.Color()
  none=new T.Matrix4().makeScale(0,0,0)
  uniforms.pressIn.value=new T.Matrix4();uniforms.pressOut.value=new T.Matrix4();uniforms.pressBox.value=new T.Vector4()
  const pool=(g,m,n,name)=>{
   const mesh=keep(new T.InstancedMesh(g,m,n))
   for(let i=0;i<n;i++){mesh.setMatrixAt(i,none);mesh.setColorAt(i,tone.setHex(0xffffff))}
   mesh.instanceColor.setUsage(T.DynamicDrawUsage)
   mesh.name=name;mesh.frustumCulled=false
   scene.add(mesh)
   return mesh
  }
  chipMesh=pool(new T.PlaneGeometry(1,.6),new T.MeshLambertMaterial({side:T.DoubleSide}),CHIPS,'Flying leaves')
  stumps=pool(new T.CylinderGeometry(.92,1.1,1,7).translate(0,.5,0),new T.MeshLambertMaterial(),60,'Stumps')
 }
 // The car that drives: called once everything stands.
 function join(o){
  ({chassis,offset,height,hold,drop,world}=o.vehicle);size=o.size;onHit=o.onHit;noise=o.noise
  uniforms.pressBox.value.set(size[0]/2,size[2]/2,.17,size[1]*.98)
 }
 function update(dt,car){
  track()
  for(const o of [...moving])if(o.body)carry(o,dt);else topple(o,dt)
  press()
  fly(dt)
  car.updateMatrixWorld()
  uniforms.pressOut.value.copy(car.matrixWorld);uniforms.pressIn.value.copy(car.matrixWorld).invert()
  settle()
 }
 function settle(){for(const q of changed)if(q.isMesh){trimmed(q);changed.delete(q)}}
 // A car of the traffic that was hit slides into something: does it give way?
 function shove(o,mass,v){
  const speed=hypot(v.x,v.z),had=mass*speed*speed/2
  if(o.down||o.body)return true
  if(had<=o.energy)return false
  const k=sqrt(1-o.energy/had)
  fell(o,v.x,v.z,speed*k)
  v.x*=k;v.z*=k
  return true
 }
 function restore(){
  for(const o of changed){
   if(o.isMesh)continue
   if(o.body)world.removeBody(o.body)
   o.parts.forEach(([mesh,i],k)=>write(mesh,i,o.was[k]))
   o.hidden.forEach(([mesh,i],k)=>{if(o.hiddenWas)write(mesh,i,o.hiddenWas[k])})
   for(const q of o.far)conceal(q,false)
   for(const s of o.signs)if(s.mesh){conceal([s.from.mesh,s.start,s.count],false);scene.remove(s.mesh);s.mesh.geometry.dispose();s.mesh=null}
   if(o.box?.broken){o.box.broken=false;hold(o.box)}
   grid.get(o.square)?.delete(o)
   ;[o.x,o.y,o.z]=o.home
   if(o.loose)o.r=.21
   Object.assign(o,{theta:0,down:false,body:null,loose:false,freed:false,landed:false,was:null,hiddenWas:null,foot:undefined,last:-9})
   file(o)
   changed.delete(o)
  }
  moving.clear()
  slots.forEach((o,i)=>{if(o){conceal(o.far,false);o.slot=undefined;slots[i]=undefined}})
  if(bed&&bedAt){bed.geometry.attributes.position.clearUpdateRanges();bed.geometry.attributes.position.array.fill(0);bed.geometry.attributes.position.needsUpdate=true}
  bedAt=0
  if(stumpAt){for(let i=0;i<stumps.count;i++)stumps.setMatrixAt(i,none);stumps.instanceMatrix.needsUpdate=true;stumpAt=0}
  chips.forEach((c,i)=>{if(c)c.life=0})
  settle()
 }
 return {item,keep,begin,join,strike,update,restore,shove,hedgeRow,shader,DEBRIS,grid,moving,hedges}
})()
