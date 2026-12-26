// Other cars on the avenues of the Toshkent City map. They follow the one-way carriageways of
// tashkentData.roads in their own lane, keep their distance, overtake, give way and stop at the lights.
// They live around the player only and are light copies of the player's own cars (traffic-cars.data.js),
// with the green city buses of tashkent-bus.js among them.
// How often each car and colour is met, and how people drive, is a guess.
// clear(true) empties the streets of moving cars, as for a race; clear(false) lets them come back.
// race(route,list,person) puts the opponents of race-rivals.js on the road, race(null) takes them away.
const tashkentTraffic={update(){},clear(){},race(){return []},cars:[],routes:[],parked:[]}

function buildTashkentTraffic({T,scene,terrain,buildings,small=typeof touchDevice!=='undefined'&&touchDevice}){
 if(typeof trafficCars==='undefined')return
 const {roads}=tashkentData,{hypot,min,max,abs,atan2,cos,sin,sqrt,round,floor,PI}=Math
 let seed=9241
 const random=()=>(seed=seed*16807%2147483647)/2147483647
 const clamp=(v,a,b)=>max(a,min(b,v)),smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
 const wrap=a=>atan2(sin(a),cos(a))
 const LANE=3.4,RIM=630

 // --- Carriageways as points one metre apart: x, z, direction and width.
 const lines=new Map()
 roads.forEach((road,id)=>{
  if(!road.oneway||!(road.kind==='main'||/^Botir/.test(road.name)))return
  const out=[]
  let gone=0,next=0
  for(let i=1;i<road.p.length;i++){
   const a=road.p[i-1],b=road.p[i],l=hypot(b[0]-a[0],b[1]-a[1])
   if(!l)continue
   for(;next<=gone+l;next++){const t=(next-gone)/l;out.push({x:a[0]+(b[0]-a[0])*t,z:a[1]+(b[1]-a[1])*t,dx:(b[0]-a[0])/l,dz:(b[1]-a[1])/l,w:a[2]+(b[2]-a[2])*t})}
   gone+=l
  }
  lines.set(id,out)
 })
 // Opposite carriageways overlap in places. room: how far left of its line a car may drive there.
 for(const [id,line] of lines)for(let i=0;i<line.length;i+=4){
  const q=line[i]
  let room=Infinity
  for(const [other,b] of lines)if(other!==id&&roads[other].deep===roads[id].deep)for(let j=0;j<b.length;j+=3){
   const x=b[j].x-q.x,z=b[j].z-q.z
   if(abs(x)>14||abs(z)>14||b[j].dx*q.dx+b[j].dz*q.dz>-.9||abs(x*q.dx+z*q.dz)>3)continue
   const left=x*q.dz-z*q.dx
   if(left>0)room=min(room,left/2-1.35)
  }
  for(let k=i;k<min(line.length,i+4);k++)line[k].room=room
 }
 const rim=q=>max(abs(q.x),abs(q.z))>RIM&&!tashkentTunnel.passes(q.x,q.z)
 function closest(line,x,z){
  let best=Infinity,s=0
  line.forEach((q,i)=>{const d=hypot(q.x-x,q.z-z);if(d<best){best=d;s=i}})
  return {d:best,s}
 }
 // --- Where one carriageway leads into another. side: 1 right, -1 left of the longer road.
 const level=(id,q)=>terrain.road(q.x,q.z,roads[id].deep)
 const exits=new Map([...lines.keys()].map(id=>[id,[]]))
 const sideOf=(q,p)=>(p.x-q.x)*-q.dz+(p.z-q.z)*q.dx>0?1:-1
 for(const [id,line] of lines){
  const first=line[0],last=line.at(-1)
  for(const [other,b] of lines){
   if(other===id)continue
   if(!rim(last)){
    const {d,s}=closest(b,last.x,last.z)
    if(d<5&&b.length-s>12&&abs(level(id,last)-level(other,b[s]))<1&&abs(wrap(atan2(b[s].dz,b[s].dx)-atan2(last.dz,last.dx)))<2.7)exits.get(id).push({to:other,from:line.length-1,s,end:true,side:sideOf(b[s],line[max(0,line.length-18)])})
   }
   if(!rim(first)){
    const {d,s}=closest(b,first.x,first.z)
    if(d<1.2&&s>5&&b.length-s>12&&abs(level(id,first)-level(other,b[s]))<1&&abs(wrap(atan2(b[s].dz,b[s].dx)-atan2(first.dz,first.dx)))<2.2)exits.get(other).push({to:id,from:s,s:0,end:false,side:sideOf(b[s],line[min(line.length-1,18)])})
   }
  }
 }

 // --- Traffic lights: the lamps that stand on the map say where to stop and when.
 const lights=[]
 {
  let lamps=null
  scene.traverse(o=>{if(o.name==='Traffic lights')lamps=o})
  const m=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),k=new T.Vector3(),e=new T.Vector3()
  for(const [x,z,id] of tashkentStreets.signals){
   const line=lines.get(id)
   if(!lamps||!line)continue
   let best=null
   for(let i=0;i<lamps.count;i++){
    if(lamps.geometry.attributes.lamp.getX(i)>.5)continue
    lamps.getMatrixAt(i,m);m.decompose(p,q,k);e.set(0,0,-1).applyQuaternion(q)
    if(k.x<.1||hypot(p.x-x,p.z-z)>26)continue
    const at=closest(line,p.x,p.z),r=line[at.s]
    if(at.d<r.w/2+5&&e.x*r.dx+e.z*r.dz>.95&&(!best||at.d<best.d))best={...at,phase:lamps.geometry.attributes.lamp.getY(i)}
   }
   if(best&&!lights.some(l=>l.id===id&&abs(l.s-best.s)<6))lights.push({id,s:best.s,phase:best.phase})
  }
 }

 // --- Routes: a walk from the edge of the map to the edge, as one smooth line in the right lanes.
 const laneOffset=(w,f)=>{const n=max(1,round((w-.6)/LANE));return (round(f*(n-1))-(n-1)/2)*LANE}
 function lane(line,from,to,enter,cruise,leave){
  const off=[]
  for(let i=0;i<line.length;i++){
   const a=enter===null?1:smooth((i-from-15)/50),b=leave===null?0:smooth((i-to+75)/50),o=f=>laneOffset(line[i].w,f)
   const middle=o(cruise)*a+(enter===null?0:o(enter)*(1-a))
   off.push(max(-line[i].room,leave===null?middle:middle*(1-b)+o(leave)*b))
  }
  const out=[]
  line.forEach((q,i)=>{
   let sum=0,n=0
   for(let k=max(0,i-9);k<=min(line.length-1,i+9);k++){sum+=off[k];n++}
   out.push({x:q.x-q.dz*sum/n,z:q.z+q.dx*sum/n,s:i,w:q.w})
  })
  // A little further at both ends, so that lanes that meet at an angle cross.
  const a=line[0],b=line.at(-1),head=out[0],tail=out.at(-1)
  for(let k=1;k<=12;k++){
   out.unshift({x:head.x-a.dx*k,z:head.z-a.dz*k,s:-k,w:a.w})
   out.push({x:tail.x+b.dx*k,z:tail.z+b.dz*k,s:line.length-1+k,w:b.w})
  }
  return out
 }
 function plan(start){
  const legs=[{id:start,from:0,enter:null}]
  for(;;){
   const leg=legs.at(-1),line=lines.get(leg.id)
   if(legs.length>9)return null
   const ways=exits.get(leg.id).filter(e=>e.from>leg.from+(e.end?4:35)&&!legs.some(l=>l.id===e.to&&(l.to??Infinity)>e.s-40))
   const forks=ways.filter(e=>!e.end).sort((a,b)=>a.from-b.from)
   let way=forks.find(()=>random()<.3)
   if(!way&&rim(line.at(-1))){leg.to=line.length-1;leg.leave=null;return legs}
   const ends=ways.filter(e=>e.end)
   way??=ends[floor(random()*ends.length)]??forks.at(-1)
   if(!way)return null
   leg.to=way.from;leg.leave=way.end?.5:way.side>0?1:0;leg.way=way
   legs.push({id:way.to,from:way.s,enter:way.end?way.side>0?1:0:.5})
  }
 }
 function route(legs){
  let points=[]
  const joints=[]
  legs.forEach((leg,n)=>{
   const line=lane(lines.get(leg.id),leg.from,leg.to,leg.enter,random(),leg.leave).map(q=>({...q,id:leg.id}))
   if(!n){points=line.filter(q=>q.s>=0);return}
   const way=legs[n-1].way
   let best=null
   for(let i=0;i<points.length;i++){
    const p=points[i]
    if(p.id!==legs[n-1].id||p.s<way.from-25||p.s>way.from+45)continue
    for(let j=0;j<line.length;j++){
     const q=line[j]
     if(q.s<way.s-25||q.s>way.s+45)continue
     const cost=max(.6,hypot(p.x-q.x,p.z-q.z))+.012*(abs(p.s-way.from)+abs(q.s-way.s))
     if(!best||cost<best.cost)best={cost,i,j}
    }
   }
   points=points.slice(0,best.i+1)
   joints.push({i:points.length-1,end:way.end})
   points.push(...line.slice(best.j+1))
  })
  while(points.at(-1).s>lines.get(points.at(-1).id).length-1)points.pop()
  // Round the corners, then space the points evenly again.
  for(let pass=0;pass<3;pass++)points=points.map((q,i)=>{
   const r=min(3,i,points.length-1-i)
   let x=0,z=0
   for(let k=-r;k<=r;k++){x+=points[i+k].x;z+=points[i+k].z}
   return {...q,x:x/(2*r+1),z:z/(2*r+1)}
  })
  const even=[points[0]],marks=[]
  let left=1
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],l=hypot(b.x-a.x,b.z-a.z)
   let t=left
   for(;t<=l;t++)even.push({...b,x:a.x+(b.x-a.x)*t/l,z:a.z+(b.z-a.z)*t/l})
   left=t-l
   for(const j of joints)if(j.i===i)marks.push({s:even.length-1,end:j.end})
  }
  const n=even.length,out={n,x:new Float32Array(n),y:new Float32Array(n),z:new Float32Array(n),dx:new Float32Array(n),dz:new Float32Array(n),v:new Float32Array(n),rank:new Float32Array(n),turn:new Int8Array(n),left:new Float32Array(n),right:new Float32Array(n),stops:[],road:even.map(q=>q.id),at:even.map(q=>q.s)}
  // Metres from the path to the kerb on the right.
  const kerb=out.kerb=new Float32Array(n)
  even.forEach((q,i)=>{
   const a=even[max(0,i-1)],b=even[min(n-1,i+1)],l=hypot(b.x-a.x,b.z-a.z)||1
   out.x[i]=q.x;out.z[i]=q.z;out.dx[i]=(b.x-a.x)/l;out.dz[i]=(b.z-a.z)/l
   const deep=roads[q.id].deep
   out.y[i]=terrain.road(q.x,q.z,deep)
   out.rank[i]=1+q.w/100
   // Room for changing lanes, to either side of the path.
   const line=lines.get(q.id),l0=line[clamp(q.s,0,line.length-1)],o=(q.x-l0.x)*-l0.dz+(q.z-l0.z)*l0.dx
   kerb[i]=q.w/2-o;out.right[i]=max(0,q.w/2-1.5-o);out.left[i]=max(0,min(q.w/2-1.5,l0.room)+o)
  })
  for(let i=0;i<n;i++){
   const a=max(0,i-3),b=min(n-1,i+3),bend=abs(wrap(atan2(out.dz[b],out.dx[b])-atan2(out.dz[a],out.dx[a])))/(b-a)
   out.v[i]=clamp(sqrt(2.3/max(bend,1e-4)),2.5,even[i].w>10?17:even[i].w>7?14:10.5)
  }
  // Slow down in time for a bend, and pull away gently after it.
  for(let i=n-2;i>=0;i--)out.v[i]=min(out.v[i],sqrt(out.v[i+1]**2+3))
  for(const {s,end} of marks){
   if(end)for(let i=max(0,s-70);i<=min(n-1,s+1);i++)out.rank[i]-=1
   for(let i=max(0,s-30);i<min(n,s+25);i++)out.left[i]=out.right[i]=0
   const a=max(0,s-22),b=min(n-1,s+22),bend=wrap(atan2(out.dz[b],out.dx[b])-atan2(out.dz[a],out.dx[a]))
   // A slip road leaves or joins at a small angle, but the driver signals there as well.
   if(abs(bend)>.12)for(let i=max(0,s-45);i<=min(n-1,s+10);i++)out.turn[i]=bend>0?1:-1
  }
  for(const l of lights)for(let i=1;i<n;i++)if(out.road[i]===l.id&&out.road[i-1]===l.id&&out.at[i-1]<l.s&&out.at[i]>=l.s){out.stops.push({s:i,phase:l.phase});break}
  // Bus stops on the way. side: how far right of the path a bus stands there, a step from the kerb.
  // from: past the last junction and the last narrow place before it, where the bus may start to move over.
  out.halts=[]
  for(const h of tashkentStreets.halts??[])for(let i=70;i<n-40;i++)if(out.road[i]===h.id&&out.road[i-1]===h.id&&out.at[i-1]<h.s&&out.at[i]>=h.s){
   const side=kerb[i]-1.65
   let open=i
   while(open>i-240&&open>0&&kerb[open]-1.6>=side-.1)open--
   if(side>-.5&&side<9)out.halts.push({s:i,side,from:max(open,...marks.filter(m=>m.s<i+6).map(m=>m.s+14))})
   break
  }
  out.halts.sort((a,b)=>a.s-b.s)
  return out
 }
 const routes=[],entries=[...lines].filter(([,line])=>rim(line[0])).map(([id])=>id)
 {
  // Every entry gets its turn; the same walk is taken once.
  const known=new Set()
  for(let i=0;i<entries.length*14&&routes.length<56;i++){
   const legs=plan(entries[i%entries.length]),key=legs?.map(l=>l.id).join()
   if(!legs||known.has(key)&&random()<.6)continue
   known.add(key)
   const r=route(legs)
   if(r.n>60)routes.push(r)
  }
 }
 const total=routes.reduce((s,r)=>s+r.n,0)

 // --- Models: light copies of the cars the player can choose, made by pack-traffic.cjs. Every car in
 // that file takes part. Forward is -Z. kind: 0 paint, 1 glass, 2 matt, 3 metal, 4 tail lamp, 7 headlamp.
 const unpack=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer
 function geometry({count,v,ix},axles,half){
  const raw=unpack(v),g=new T.BufferGeometry(),part=new Uint8Array(raw,count*12,count)
  const kind=new Float32Array(count),axle=new Float32Array(count*4)
  g.setAttribute('position',new T.BufferAttribute(Float32Array.from(new Int16Array(raw,0,count*3),n=>n/10000),3))
  g.setAttribute('normal',new T.BufferAttribute(new Int8Array(raw,count*6,count*3),3,true))
  g.setAttribute('color',new T.BufferAttribute(new Uint8Array(raw,count*9,count*3),3,true))
  part.forEach((p,i)=>{
   const w=p>>3
   kind[i]=p&7
   // The outer end of each lamp is the indicator.
   if(!w&&kind[i]>3&&abs(g.attributes.position.getX(i))>half*.74)kind[i]+=.25
   if(w)axle.set([...axles[w-1],axles[w-1][2]<0?2:1],i*4)
  })
  g.setAttribute('kind',new T.BufferAttribute(kind,1));g.setAttribute('axle',new T.BufferAttribute(axle,4))
  g.setIndex(new T.BufferAttribute(new Uint16Array(unpack(ix)),1))
  return g
 }
 // Everyday cars are seen more often than a supercar. A car not named here gets an ordinary share.
 const shares={cobalt:1.5,gentra:1.2,malibu:1,g63:.6,agera:.22}
 const kinds=Object.entries(trafficCars).map(([id,c])=>({id,share:shares[id]??.6,mass:c.mass,W:min(c.size[0],2.02),H:c.size[1],L:c.size[2],r:c.axles[0][1],base:abs(c.axles[1][2]-c.axles[0][2]),
  // Strong cars are driven a little more eagerly.
  eager:clamp((profiles[id]?.kW??100)/c.mass*2-.15,0,1),shapes:c.levels.map(l=>geometry(l,c.axles,c.size[0]/2))}))
 {const all=kinds.reduce((s,k)=>s+k.share,0);for(const k of kinds)k.share/=all}
 // The lightest version for cars far away: corners that share a cell of a coarse grid become one.
 function coarse(g,cell=.28){
  const p=g.attributes.position,n=g.attributes.normal,cells=new Map(),same=new Map(),to=[],place=[],index=[]
  for(let i=0;i<p.count;i++){
   const at=[p.getX(i),p.getY(i),p.getZ(i)],k=at.map(v=>round(v/cell)).join(),q=[n.getX(i),n.getY(i),n.getZ(i)],m=q.map(abs).indexOf(max(...q.map(abs)))
   const c=cells.get(k)??cells.set(k,{sum:[0,0,0],n:0}).get(k),face=k+'/'+m+(q[m]<0)+g.attributes.kind.getX(i)
   at.forEach((v,j)=>c.sum[j]+=v);c.n++
   place[i]=c;to[i]=same.get(face)??same.set(face,i).get(face)
  }
  const ix=g.index
  for(let i=0;i<ix.count;i+=3){
   const t=[0,1,2].map(j=>ix.getX(i+j)),[a,b,c]=t.map(v=>place[v])
   if(a!==b&&b!==c&&c!==a)index.push(...t.map(v=>to[v]))
  }
  // Only the corners still in use.
  const used=[...new Set(index)],at=new Map(used.map((v,i)=>[v,i])),out=new T.BufferGeometry()
  for(const [name,a] of Object.entries(g.attributes)){
   const list=new a.array.constructor(used.length*a.itemSize)
   used.forEach((v,i)=>{for(let j=0;j<a.itemSize;j++)list[i*a.itemSize+j]=name==='position'?place[v].sum[j]/place[v].n:a.array[v*a.itemSize+j]})
   out.setAttribute(name,new T.BufferAttribute(list,a.itemSize,a.normalized))
  }
  out.setIndex(index.map(v=>at.get(v)))
  return out
 }
 for(const k of kinds)k.shapes.push(coarse(k.shapes.at(-1)))
 // One in ten is a city bus. Buses are never parked and keep their own colours.
 if(typeof tashkentBusModel!=='undefined')for(const sign of [{number:'131',lines:["DO'STLIK 2-MAVZESI",'OLIMPIYA SHAHARCHASI'],lit:true},{number:'80',lines:['SERGELI 7-MAVZESI',"MUHAMMAD YUSUF KO'CHASI"],lit:false}]){
  const b=tashkentBusModel(T,sign)
  kinds.push({id:'bus'+sign.number,bus:true,share:.05/.9,mass:11500,W:b.size[0],H:b.size[1],L:b.size[2],r:b.radius,base:b.rear-b.front,front:-b.front,rear:b.rear,eager:0,shapes:b.shapes})
 }
 {const all=kinds.reduce((s,k)=>s+k.share,0);for(const k of kinds)k.share/=all}
 const COUNT=small?30:60,STEPS=small?[14,55,110]:[26,85,150]
 const material=new T.MeshStandardMaterial({vertexColors:true,envMapIntensity:1.15})
 material.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader
   .replace('#include <common>',`#include <common>
attribute float kind;attribute vec4 axle;attribute vec4 signs;attribute vec4 rolling;
varying float vKind;varying float vSide;varying vec4 vSigns;
vec3 turnWheel(vec3 p,vec3 o){
 if(axle.w<.5)return p;
 p-=o;
 float c=cos(rolling.x),s=sin(rolling.x);
 p=vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);
 if(axle.w>1.5){c=cos(rolling.y);s=sin(rolling.y);p=vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x);}
 return p+o;
}`)
   .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=turnWheel(objectNormal,vec3(0.));')
   // The body dips and leans on its springs, the wheels stay on the road.
   .replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=turnWheel(transformed,axle.xyz);if(axle.w<.5)transformed.y+=rolling.z*position.z+rolling.w*position.x;')
   .replace('#include <color_vertex>','vKind=kind;vSide=position.x;vSigns=signs;vColor=color;\n#ifdef USE_INSTANCING_COLOR\nif(kind<.5)vColor=instanceColor;\n#endif')
  s.fragmentShader=s.fragmentShader
   .replace('#include <common>','#include <common>\nvarying float vKind;varying float vSide;varying vec4 vSigns;')
   // Cars appear and vanish as a fine grain, so they need no sorting.
   .replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(vSigns.w<.999&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>=vSigns.w)discard;\nint part=int(vKind+.01);bool outer=fract(vKind+.01)>.2;')
   .replace('#include <color_fragment>','#include <color_fragment>\nif(part==1)diffuseColor.rgb=vec3(.012,.016,.02);')
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=part==0?.24:part==1?.06:part==2?.8:.28;')
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=part==0?.28:part==1?.3:part==3?.75:0.;')
   .replace('#include <emissivemap_fragment>','if(part==4)totalEmissiveRadiance+=vec3(1.7,.03,.02)*(.06+vSigns.x);if(part==6)totalEmissiveRadiance+=vec3(.5,.72,.9);if(part==7)totalEmissiveRadiance+=vec3(.34,.36,.4);if(outer&&part>3&&(vSide<0.?vSigns.y:vSigns.z)>.5)totalEmissiveRadiance=vec3(2.,.62,.03);')
 }
 const layer=(shapes,COUNT)=>shapes.map(g=>{
  const signs=new T.InstancedBufferAttribute(new Float32Array(COUNT*4),4),rolling=new T.InstancedBufferAttribute(new Float32Array(COUNT*4),4)
  g.setAttribute('signs',signs);g.setAttribute('rolling',rolling)
  const mesh=new T.InstancedMesh(g,material,COUNT)
  mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(COUNT*3).fill(1),3)
  mesh.moving=[mesh.instanceMatrix,mesh.instanceColor,signs,rolling]
  for(const a of mesh.moving)a.setUsage(T.DynamicDrawUsage)
  // The cars are spread all around the player, so one sphere would never be out of view.
  mesh.frustumCulled=false;mesh.count=0;mesh.name='Traffic'
  scene.add(mesh)
  return mesh
 })
 for(const k of kinds)k.meshes=layer(k.shapes,COUNT)
 const shade=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,
  vertexShader:'attribute float strength;varying vec2 vAt;varying float vStrength;void main(){vAt=uv*2.-1.;vStrength=strength;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 vAt;varying float vStrength;void main(){vec2 e=1.-smoothstep(vec2(.45,.72),vec2(1.),abs(vAt));gl_FragColor=vec4(.02,.02,.03,.62*e.x*e.y*vStrength);}'}),COUNT)
 const strength=new T.InstancedBufferAttribute(new Float32Array(COUNT),1).setUsage(T.DynamicDrawUsage)
 shade.geometry.setAttribute('strength',strength)
 shade.instanceMatrix.setUsage(T.DynamicDrawUsage)
 shade.frustumCulled=false;shade.count=0;shade.renderOrder=2;shade.name='Traffic shadows'
 scene.add(shade)

 // --- Cars.
 const paints=[[.5,0xf1f2f0],[.13,0x9da2a6],[.11,0x4a4f55],[.1,0x16181b],[.05,0x23406b],[.04,0x7d1b20],[.04,0xb8ad98],[.03,0x2f5f8f]]
 const pick=list=>{let r=random();return list.find(k=>(r-=k.share??k[0])<0)??list[0]}
 const cars=[],NEAR=48,FAR=470
 const parked=[],shoved=[]
 let world=null,rubber=null,clock=0,tick=0,shown=-1
 const sample=(r,s,o)=>{
  const i=clamp(floor(s),0,r.n-2),t=clamp(s-i,0,1)
  o.x=r.x[i]+(r.x[i+1]-r.x[i])*t;o.y=r.y[i]+(r.y[i+1]-r.y[i])*t;o.z=r.z[i]+(r.z[i+1]-r.z[i])*t
  const dx=r.dx[i]+(r.dx[i+1]-r.dx[i])*t,dz=r.dz[i]+(r.dz[i+1]-r.dz[i])*t,l=sqrt(dx*dx+dz*dz)||1
  o.dx=dx/l;o.dz=dz/l
  return o
 }
 // The same for a car: beside the path while it changes lanes, and never quite in the middle.
 const spotOf=(car,s,o,shift=car.shift+(car.side-car.shift)*smooth((s-car.s)/max(9,car.v*2.4)))=>{
  sample(car.route,s,o)
  const off=shift+.16*sin(s*.023+car.mark)+.07*sin(s*.061+car.mark*3)
  o.x-=o.dz*off;o.z+=o.dx*off
  return o
 }
 // Where the car stands at s. A bus is long: both of its axles follow the path, the body lies between.
 const fore={},aft={}
 const seat=(car,s,o)=>{
  const k=car.kind
  if(!k.bus)return spotOf(car,s,o)
  // Changing lanes it points where it is going.
  const lean=car.slip/max(3,car.v)
  spotOf(car,s+k.front,fore,car.shift+lean*k.front);spotOf(car,s-k.rear,aft,car.shift-lean*k.rear)
  const x=fore.x-aft.x,z=fore.z-aft.z,l=hypot(x,z)
  if(l<1)return spotOf(car,s,o)
  o.dx=x/l;o.dz=z/l;o.x=aft.x+o.dx*k.rear;o.z=aft.z+o.dz*k.rear;o.y=aft.y+(fore.y-aft.y)*k.rear/k.base
  return o
 }
 const player={x:0,y:0,z:0,dx:0,dz:-1,v:0,vx:0,vz:0,L:4.5,W:1.9,fx:0,fz:-1}
 const spot={}
 // Put a car on the road where the player does not see it appear.
 function place(car,first){
  for(let tries=0;tries<30;tries++){
   let n=random()*total,r=routes[0]
   for(const q of routes){if(n<q.n){r=q;break}n-=q.n}
   const entry=!first&&random()<.25,s=entry?6:8+random()*(r.n-40)
   sample(r,s,spot)
   const dx=spot.x-player.x,dz=spot.z-player.z,d=hypot(dx,dz)
   const behind=(dx*player.fx+dz*player.fz)/(d||1)<-.35
   if(d>FAR-40||d<(first?45:entry?70:behind?130:260))continue
   const k=pick(kinds)
   if(cars.some(c=>c.live&&c!==car&&abs(c.y-spot.y)<3&&hypot(c.x-spot.x,c.z-spot.z)<(c.kind.L+k.L)/2+9))continue
   Object.assign(car,{live:true,kind:k,route:r,s,L:k.L,W:k.W,mood:.84+random()*.2+.12*k.eager,gap:.95+random()*.75-.2*k.eager,pull:1.3+random()*.7+1.1*k.eager,delay:.25+random()*.9,ready:0,caught:false,push:0,side:0,shift:0,slip:0,pass:random()*2,dive:0,diveV:0,lean:0,leanV:0,crashed:false,rest:0,wait:0,stuck:0,spin:0,steer:0,brake:0,force:0,errX:0,errZ:0,errYaw:0,yaw:undefined,age:first?9:0,mark:random()*10})
   if(k.bus)Object.assign(car,{v:0,until:0,leaving:false,halt:r.halts.findIndex(h=>h.s>s+70),mood:.68+random()*.1,gap:1.3+random()*.4,pull:.95+random()*.3})
   Object.assign(car,seat(car,s,spot))
   // Not faster than a queue right ahead allows.
   car.v=min(r.v[floor(s)]*car.mood,...cars.filter(c=>c.live&&c!==car&&hypot(c.x-spot.x,c.z-spot.z)<45).map(c=>c.v+3),14)
   car.paint=new T.Color(pick(paints)[1])
   return true
  }
  car.live=false
  return false
 }
 function remove(car){
  if(car.body)world.removeBody(car.body)
  car.body=null;car.live=false
 }

 // How far ahead a body stands in the way of the car, if it does. The path is sampled every 2.5 m.
 const ahead={},reach=34,trail=Array.from({length:reach},()=>({}))
 function gapTo(car,o,count){
  const r=(car.W+o.W)/2+.22,h=max(0,o.L/2-o.W/2)
  for(let k=0;k<count;k++){
   const p=trail[k]
   if(abs(p.y-o.y)>3)return Infinity
   const ex=p.x-o.x,ez=p.z-o.z,u=clamp(ex*o.dx+ez*o.dz,-h,h)
   if((ex-u*o.dx)**2+(ez-u*o.dz)**2>r*r)continue
   const c=abs(p.dx*o.dx+p.dz*o.dz),along=-(ex*p.dx+ez*p.dz)
   const gap=p.d+along-o.L/2*c-o.W/2*sqrt(max(0,1-c*c))-car.L/2
   // What is level with the car or behind it does not hold it up.
   if(p.d+along<.6)continue
   return max(.05,gap)
  }
  return Infinity
 }
 const follow=(car,gap,lead,still=2.4)=>{
  const v=car.v,want=still+max(0,v*car.gap+v*(v-lead)/(2*sqrt(1.7*2.6)))
  return car.pull*(1-(want/max(gap,.3))**2)
 }
 // Is the lane beside free: nobody level with the car, close ahead or coming up fast behind?
 function clearBeside(car,side){
  const free=(o,v)=>{
   if(abs(o.y-car.y)>4)return true
   const both=(car.L+o.L)/2+3.4,ex=o.x-car.x,ez=o.z-car.z,on=ex*car.dx+ez*car.dz,across=-ex*car.dz+ez*car.dx-(side-car.shift)
   return abs(across)>2.3||on>both+car.v*.9+max(0,car.v-v)*3||on<-(both+max(0,v-car.v)*3.5)
  }
  return cars.every(o=>o===car||!o.live||free(o,o.crashed?0:o.v)&&(abs(o.side-o.shift)<.5||free({L:o.L,x:o.x-o.dz*(o.side-o.shift),y:o.y,z:o.z+o.dx*(o.side-o.shift)},o.v)))
   &&free(player,player.vx*car.dx+player.vz*car.dz)
 }
 // Does somebody stand on the car's path in the junction behind this stop line?
 const full=(car,line)=>{
  for(let s=line+4;s<min(line+46,car.route.n-2);s+=4){
   spotOf(car,s,spot)
   for(const o of cars)if(o!==car&&o.live&&o.v<1.5&&abs(o.y-spot.y)<3){
    // The nearest place along it: the tail of a bus may stand in the junction.
    const ex=spot.x-o.x,ez=spot.z-o.z,h=max(0,o.L/2-2.6),u=clamp(ex*o.dx+ez*o.dz,-h,h)
    if((ex-u*o.dx)**2+(ez-u*o.dz)**2<9)return true
   }
  }
  return false
 }
 const room=(car,side,far=30+car.v*4)=>{
  const list=side>0?car.route.right:car.route.left
  for(let i=floor(car.s),end=i+far;i<end;i+=5)if(!(list[min(i,car.route.n-1)]>=abs(side)-.35))return false
  return true
 }
 // Change lanes to get past something slow; come back in time where the path needs it.
 function steerLane(car,gap,lead,red,dead){
  if(car.side&&!room(car,car.side)){
   // Someone is beside: drop back first, as long as there is road left for it.
   if(!clearBeside(car,0)&&room(car,car.side,8+car.v*1.6)){if(car.v>3)car.force=min(car.force,-1.6);return}
   car.side=0;car.pass=clock+4;return
  }
  if(clock<car.pass||abs(car.side-car.shift)>.3)return
  const slow=lead<max(3,car.route.v[floor(car.s)]*car.mood*.72)&&gap<(dead?55:18+car.v*1.6)
  // A bus stays in its lane unless something has broken down there.
  if(!slow||red&&!dead||car.kind.bus&&!dead){
   // Now and then back to the own lane.
   if(car.side&&!slow&&clock>car.pass+9&&clearBeside(car,0)){car.side=0;car.pass=clock+6}
   return
  }
  car.pass=clock+(dead?.6:1.5)
  // Too close to swing out past the bumper ahead.
  if(gap<5.5+max(0,car.v-lead)*1.2)return
  for(const side of random()<.7?[car.side-LANE,car.side+LANE]:[car.side+LANE,car.side-LANE])
   if((abs(side)<.1||room(car,side))&&clearBeside(car,side)){car.side=abs(side)<.1?0:side;car.pass=clock+5+random()*5;return}
 }
 // Does the road stay wide enough for a bus that far to the right?
 const wide=(car,side)=>{
  for(let i=floor(car.s),end=min(i+30,car.route.n);i<end;i+=3)if(car.route.kerb[i]-1.5<side)return false
  return true
 }
 // A bus changes lanes one by one, when there is room.
 function sidle(car,to){
  const way=to-car.side,step=clamp(way,-LANE,LANE)
  if(abs(way)<.02||abs(car.side-car.shift)>.3)return
  if(abs(step)<1.4||clearBeside(car,car.side+step)&&(step<0||wide(car,car.side+step)))car.side+=step
 }
 // The bus and its next stop: over to the kerb, stand there for a while, back into the traffic.
 // Returns the acceleration it may have, or null when no stop is near.
 function serve(car,look){
  const h=car.route.halts[car.halt]
  if(!h)return null
  const gap=h.s+4.5-car.s-car.L/2,next=()=>{car.halt++;car.until=0;car.leaving=false}
  if(gap>240)return null
  if(!car.until){
   const aside=h.side-car.shift>1.8
   // It could not get over in time, or it was pushed past the stop.
   if(gap<-4||gap<16&&aside){next();return null}
   if(car.s>=h.from)sidle(car,h.side)
   else if(gap>look)return null
   // Still in the wrong lane: slower, to have time for a gap.
   if(aside)return gap<look?follow(car,gap+10,2.5):Infinity
   if(gap>2.5||car.v>.1)return gap<look?follow(car,max(.3,gap+1.6),0):Infinity
   car.until=clock+9+random()*7
  }
  car.stuck=0
  if(clock<car.until)return -3
  // Out again: the indicator first, then as soon as the lane beside is free.
  car.leaving=true
  if(clock<car.until+1.5)return -3
  const back=max(0,car.side-LANE)
  if(car.side-back>1.4&&!clearBeside(car,back)&&clock<car.until+10)return -3
  next();car.side=back
  return Infinity
 }
 // One decision: the acceleration until the next one.
 function decide(car){
  const {route:r,v}=car,look=clamp(v*3+14,18,80),count=min(reach,Math.ceil(look/2.5))
  for(let k=0;k<count;k++){const p=trail[k];p.d=(k+1)*2.5;spotOf(car,car.s+p.d,p)}
  const limit=max(1.5,r.v[clamp(floor(car.s+v*.5),0,r.n-1)]*car.mood)
  let force=car.pull*(1-(v/limit)**(v>limit?2:4))
  let held=false,red=false,close=Infinity,speed=0,dead=false
  const hold=(gap,lead,still)=>{force=min(force,follow(car,gap,lead,still));if(gap<9&&lead<1)held=true}
  const behind=(gap,lead,wreck)=>{hold(gap,lead,wreck?7:2.4);if(gap<close){close=gap;speed=lead;dead=wreck}}
  // Caught between the stop lines of a junction: the others let such a car out.
  car.caught=car.stuck>3&&r.stops.some(l=>l.s<car.s&&l.s>car.s-50)
  for(const l of r.stops){
   const gap=l.s-3-car.s-car.L/2
   if(gap<-1||gap>90)continue
   const t=(clock+l.phase)%64
   // On yellow only those who can still stop comfortably do.
   if(t>=28&&!(t<32&&v*v/(2*3.4)>gap)){red=true;if(gap<look)force=min(force,follow(car,max(.3,gap+1.6),0));if(gap<3)car.stuck=0}
   else if(gap<25){
    red=red||v<2
    // Green, but the junction has not cleared: wait at the line, do not block the others.
    if(gap>0&&gap<look&&full(car,l.s))force=min(force,follow(car,max(.3,gap+1.6),0))
   }
  }
  const mine=r.rank[clamp(floor(car.s),0,r.n-1)]
  for(const o of shoved.length?[...cars,...shoved]:cars){
   if(o===car||!o.live||abs(o.y-car.y)>7)continue
   const ex=o.x-car.x,ez=o.z-car.z
   if(ex*ex+ez*ez>(look+o.L)**2)continue
   const facing=car.dx*o.dx+car.dz*o.dz,gap=gapTo(car,o,count)
   if(gap<Infinity){behind(gap,max(0,o.v*(o.crashed?0:facing)),o.crashed);continue}
   // Side by side at walking pace: the one in front goes first.
   const crawl=facing>.9&&min(v,o.v)<4
   if(o.crashed||!crawl&&o.v<1&&!o.caught)continue
   // Paths that meet further on: the one on the lesser road waits, then the one further away.
   let meet=0,theirs=0
   const touch=((car.W+o.W)/2+.3)**2
   for(let j=1;j<=16&&!meet;j++){
    spotOf(o,o.s+j*2.5,ahead)
    // The other one is simply behind on the same path.
    if((car.x-ahead.x)**2+(car.z-ahead.z)**2<2.9)break
    for(let k=0;k<count;k++){
     const p=trail[k]
     if((p.x-ahead.x)**2+(p.z-ahead.z)**2<touch&&abs(p.y-ahead.y)<3){meet=p.d;theirs=j*2.5;break}
    }
   }
   if(!meet)continue
   if(o.caught&&!crawl){
    if(car.stuck<8&&!(car.caught&&car.stuck>=o.stuck)&&meet-car.L/2-3.2>v*v/9)hold(max(.3,meet-car.L/2-3.2),0)
    continue
   }
   if(crawl){
    const lead=ex*car.dx+ez*car.dz
    // Nobody waits for the other for ever.
    if(meet<15&&car.stuck<5&&(lead>.2||lead>-.2&&car.id>o.id))hold(max(.3,meet-car.L/2-1.2),o.v)
    continue
   }
   const time=meet/max(v,2.5),other=theirs/o.v
   if(abs(time-other)>2.4)continue
   const stop=meet-car.L/2-3.2,sure=stop<v*v/9,firm=theirs-o.L/2-3.2<o.v*o.v/9,rank=o.route.rank[clamp(floor(o.s),0,o.route.n-1)]
   const first=sure!==firm?sure:abs(mine-rank)>.02?mine>rank:abs(time-other)>.05?time<other:cars.indexOf(car)<cars.indexOf(o)
   if(first)continue
   // From the next lane: drop back behind the other one instead of stopping.
   if(facing>.9)force=min(force,max(-3.2,follow(car,max(.5,meet-theirs-(car.L+o.L)/2),o.v)))
   else if(car.stuck<12)hold(max(.3,stop),0)
  }
  // The player: where the car is now, and where it is about to be.
  if(abs(player.y-car.y)<4&&hypot(player.x-car.x,player.z-car.z)<look+30){
   const gap=gapTo(car,player,count)
   if(gap<Infinity)behind(gap,max(0,player.vx*car.dx+player.vz*car.dz),player.rest>4)
   else if(abs(player.v)>1.5)for(let k=0;k<count;k++){
    const p=trail[k],t=p.d/max(v,3)
    if(t>2.2)break
    if(hypot(player.x+player.vx*t-p.x,player.z+player.vz*t-p.z)<(car.W+player.W)/2+.5){hold(max(.3,p.d-car.L/2-1.5),max(0,player.vx*p.dx+player.vz*p.dz));break}
   }
  }
  const stop=car.kind.bus?serve(car,look):null
  if(stop!==null){force=min(force,stop);if(stop<0&&car.v<1)held=true}
  car.held=held
  car.force=clamp(force,-8.5,car.pull)
  if(stop!==null)return
  if(car.kind.bus&&car.side&&!dead&&room(car,car.side))sidle(car,0)
  else steerLane(car,close,speed,red,dead)
 }

 // --- Bodies in the physics world of the player's car, for those close to it. The wheels of the
 // player do not feel them (their rays see group 1 only) and they never press on the ground.
 const up=new T.Vector3(),along=new T.Vector3(),across=new T.Vector3(),basis=new T.Matrix4(),turn=new T.Quaternion(),pose=new T.Matrix4(),one=new T.Vector3(1,1,1),centre=new T.Vector3()
 function attitude(car){
  if(car.parked)return turn.copy(car.lie)
  // Pitch and roll follow the road under both ends of the car.
  const r=car.route,a=clamp(floor(car.s-car.L*.3),0,r.n-1),b=clamp(floor(car.s+car.L*.3),0,r.n-1),run=hypot(r.x[b]-r.x[a],r.z[b]-r.z[a])||1
  along.set(-car.dx,-(r.y[b]-r.y[a])/run,-car.dz).normalize()
  up.set(0,1,0);across.crossVectors(up,along).normalize();up.crossVectors(along,across)
  return turn.setFromRotationMatrix(basis.makeBasis(across,up,along))
 }
 const CENTRE=.5
 function embody(car){
  const C=CANNON,V=C.Vec3
  if(!rubber){
   rubber=new C.Material()
   world.addContactMaterial(new C.ContactMaterial(rubber,player.material,{friction:.22,restitution:.12}))
  }
  const body=car.body=new C.Body({mass:car.kind.mass,collisionFilterGroup:4,collisionFilterMask:6,linearDamping:0,angularDamping:0})
  // Reaches below the road, or a hard hit could be resolved upwards and lift the player.
  const roof=min(1.45,car.kind.H-.1)
  body.addShape(new C.Box(new V(car.W/2-.02,(roof+.9)/2,car.L/2)),new V(0,(roof-.9)/2-CENTRE,0))
  body.material=rubber
  body.linearFactor.set(1,0,1);body.angularFactor.set(0,1,0)
  body.addEventListener('collide',e=>{
   const other=cars.find(c=>c.live&&c.body===e.body)??parked.find(c=>c.body===e.body)
   if(e.body!==player.chassis&&!other?.crashed)return
   const hard=abs(e.contact.getImpactVelocityAlongNormal())
   if(car.racer&&!car.crashed&&hard<2.5&&e.body===player.chassis){
    // Racing drivers do not stop for a light touch. They make room or lift off.
    const x=player.x-car.x,z=player.z-car.z,ahead=x*car.dx+z*car.dz,beside=z*car.dx-x*car.dz
    if(abs(ahead)<car.L*.75)car.slip=beside>0?-1.4:1.4
    else if(ahead>0)car.v=min(car.v,max(0,player.v-.5))
    else car.v+=hard*.3
    return
   }
   car.force=0;car.rest=0;car.down=0
   if(!car.crashed)car.blow=0
   car.crashed=true
   car.blow=max(car.blow,hard)
  })
  setBody(car)
  world.addBody(body)
 }
 function setBody(car){
  const q=attitude(car),b=car.body
  b.position.set(car.x,car.y+CENTRE,car.z)
  b.quaternion.set(q.x,q.y,q.z,q.w)
  b.velocity.set(car.dx*car.v,0,car.dz*car.v)
  b.angularVelocity.set(0,0,0)
  b.aabbNeedsUpdate=true
 }
 // Walls by squares of 16 m: a car that was hit asks several times a frame, and there are ten
 // thousand of them. Made at the first crash, when the whole city stands.
 const SQUARE=16,square=(x,z)=>floor(x/SQUARE)*4096+floor(z/SQUARE),none=[],reachOf=b=>((b.w??22)+(b.d??22))/2+1
 let walls=null
 function wallsAt(x,z){
  if(!walls){
   walls=new Map()
   for(const b of buildings){
    if(b.overhead&&!b.parapet)continue
    const r=reachOf(b)
    for(let i=floor((b.x-r)/SQUARE);i<=floor((b.x+r)/SQUARE);i++)for(let j=floor((b.z-r)/SQUARE);j<=floor((b.z+r)/SQUARE);j++){
     const k=i*4096+j
     if(walls.has(k))walls.get(k).push(b);else walls.set(k,[b])
    }
   }
  }
  return walls.get(square(x,z))??none
 }
 const within=(x,z,y,car)=>wallsAt(x,z).some(b=>{
  if(b.broken)return false
  const u=x-b.x,w=z-b.z,h=b.y??b.h/2,reach=reachOf(b)
  if(abs(u)>reach||abs(w)>reach||y+1<h-b.h/2||y+.3>h+b.h/2)return false
  const c=cos(b.angle||0),s=sin(b.angle||0)
  if(!(abs(u*c-w*s)<(b.w??22)/2+.7&&abs(u*s+w*c)<(b.d??22)/2+.7))return false
  return !(b.loose&&tashkentLoose.shove(b.loose,car.kind.mass,car.body.velocity))
 })
 // A car that was hit slides on its tyres until it stands; after a light touch it drives on.
 function slideOn(car,dt){
  const b=car.body
  if(b){
   const {velocity:w,angularVelocity:a}=b,f=-Math.sin(car.yaw),g=-Math.cos(car.yaw)
   const roll=w.x*f+w.z*g,skid=w.x*-g+w.z*f,slow=(v,d)=>Math.sign(v)*max(0,abs(v)-d*dt)
   const p=slow(roll,3.2),q=slow(skid,7.5)
   w.set(f*p-g*q,0,g*p+f*q)
   a.set(0,slow(clamp(a.y,-5,5),3.4),0)
   car.yaw=wrap(car.yaw+a.y*dt)
   const x=b.position.x,z=b.position.z
   // Walls stop it; the body itself only knows other cars.
   const nose=car.L/2-.3,zone=terrain.zone(car.x,car.z),deep=car.y<terrain.surface(car.x,car.z)-1.5
   const wall=[-nose,0,nose].some(o=>within(x+f*o,z+g*o,car.y,car)||deep&&!terrain.zone(x+f*o,z+g*o))||!deep&&terrain.zone(x,z)?.open&&!zone?.open||terrain.outside(x,z,3)
   if(wall){w.set(-w.x*.15,0,-w.z*.15);a.set(0,a.y*.4,0);b.position.x=car.x;b.position.z=car.z}
   else{car.x=x;car.z=z}
   car.y=deep||terrain.zone(car.x,car.z)?.open?terrain.road(car.x,car.z,3):terrain.road(car.x,car.z)
   car.v=hypot(w.x,w.z);car.dx=-Math.sin(car.yaw);car.dz=-Math.cos(car.yaw)
   car.spin-=p*dt/car.kind.r
   b.position.y=car.y+CENTRE
   b.quaternion.setFromAxisAngle(new CANNON.Vec3(0,1,0),car.yaw)
   b.aabbNeedsUpdate=true
  }else car.v=0
  car.push=0;car.side=car.shift;car.slip=0;springs(car,0,0,dt)
  car.rest=car.v<.15?car.rest+dt:0
  if(car.parked)return
  if(car.racer)return regain(car,dt)
  if(car.rest>3.5&&car.blow<5){
   // Back onto the path from where it was pushed to, if that is close enough.
   const r=car.route
   let best=Infinity,s=car.s
   for(let i=max(0,floor(car.s)-8);i<=min(r.n-1,floor(car.s)+12);i++){const d=hypot(r.x[i]-r.dz[i]*car.shift-car.x,r.z[i]+r.dx[i]*car.shift-car.z);if(d<best){best=d;s=i}}
   const turned=wrap(car.yaw-atan2(-r.dx[s],-r.dz[s]))
   if(best<1.3&&abs(turned)<.3){
    car.s=s;car.crashed=false;car.v=0;car.stuck=0
    seat(car,s,spot)
    car.errX=car.x-spot.x;car.errZ=car.z-spot.z;car.errYaw=turned
   }
  }
 }
 // An opponent in a race drives on as soon as it has the car in hand again.
 function regain(car,dt){
  const r=car.route
  let best=Infinity,s=floor(car.s)
  for(let i=max(1,s-50),end=min(r.n-2,s+70);i<=end;i++){const d=(r.x[i]-car.x)**2+(r.z[i]-car.z)**2;if(d<best){best=d;s=i}}
  const x=car.x-r.x[s],z=car.z-r.z[s],side=z*r.dx[s]-x*r.dz[s],turned=wrap(car.yaw-atan2(-r.dx[s],-r.dz[s]))
  // Where it lies, for those who have to get past.
  car.s=s+clamp(x*r.dx[s]+z*r.dz[s],-.9,.9);car.shift=car.side=side
  car.down=(car.down??0)+dt
  const [lo,hi]=car.racer.bounds(car,car.s),rolling=car.down>.45&&abs(turned)<.45&&car.v>3&&side>lo-1.5&&side<hi+1.5
  if(!rolling&&car.rest<.9)return
  Object.assign(car,{crashed:false,blow:0,rest:0,push:0,slip:0,v:rolling?car.v*cos(turned):0,shift:clamp(side,lo,hi),errYaw:turned})
  car.side=car.shift
  spotOf(car,car.s,spot)
  car.errX=car.x-spot.x;car.errZ=car.z-spot.z
  car.racer.shaken()
 }
 // The body on its springs: nose down under braking, leaning out of a bend, with a little rebound.
 function springs(car,forward,side,dt){
  const h=min(dt,.034)
  car.diveV+=((-forward*.0058-car.dive)*62-car.diveV*8.5)*h;car.dive+=car.diveV*h
  car.leanV+=((side*.0075-car.lean)*55-car.leanV*8)*h;car.lean+=car.leanV*h
 }
 function drive(car,dt){
  const r=car.route,before=car.v,facing=car.yaw
  // A driver needs a moment to set off, and squeezes the pedal rather than stamping on it.
  car.ready=before>.1&&car.force>0?9:car.force>0?car.ready+dt:max(0,min(car.ready,car.delay)-dt*.5)
  const want=before<.1&&car.force>0&&car.ready<car.delay?0:car.force
  car.push+=clamp(want-car.push,-(want<-4?40:9)*dt,2.6*dt)
  car.v=max(0,car.v+car.push*dt)
  if(car.held&&car.v<.12&&car.force<0)car.v=0
  const step=(before+car.v)/2*dt
  car.s+=step
  // Sideways only as fast as the car rolls.
  const most=car.kind.bus?min(1.1,car.v*.16):min(1.5,car.v*.45),aim=clamp((car.side-car.shift)*1.05,-most,most)
  car.slip+=(aim-car.slip)*min(1,dt*3.2)
  // Braking hard, a bus stops moving sideways as well.
  if(car.kind.bus)car.slip=clamp(car.slip,-most,most)
  if(car.v<.05)car.slip=0
  car.shift+=car.slip*dt
  if(!car.side&&abs(car.shift)<.02&&abs(car.slip)<.02)car.shift=car.slip=0
  settle(car,before,facing,step,aim,dt)
 }
 // Where the car is after a step, which way it points and how it leans.
 function settle(car,before,facing,step,aim,dt){
  const r=car.route
  seat(car,car.s,car)
  if(car.errX||car.errZ||car.errYaw){
   const k=Math.exp(-step*.22)
   car.errX*=k;car.errZ*=k;car.errYaw*=k
   if(abs(car.errX)+abs(car.errZ)+abs(car.errYaw)<.01)car.errX=car.errZ=car.errYaw=0
   car.x+=car.errX;car.z+=car.errZ
  }
  car.yaw=atan2(-car.dx,-car.dz)+car.errYaw-(car.kind.bus?0:atan2(car.slip,max(3,car.v)))
  car.dx=-Math.sin(car.yaw);car.dz=-Math.cos(car.yaw)
  car.spin=(car.spin-step/car.kind.r)%(2*PI)
  const i=clamp(floor(car.s),0,r.n-1),j=min(r.n-1,i+4),bend=wrap(atan2(-r.dx[j],-r.dz[j])-atan2(-r.dx[i],-r.dz[i]))/4
  car.steer+=(clamp(bend*car.kind.base-(aim-car.slip)*.05,-.55,.55)-car.steer)*min(1,dt*6)
  car.stuck=car.v<.3?car.stuck+dt:0
  if(dt>0&&facing!==undefined)springs(car,(car.v-before)/dt,clamp(-wrap(car.yaw-facing)/dt*car.v,-6,6),dt)
 }

 let empty=false
 tashkentTraffic.clear=on=>{
  empty=on
  if(on)for(const car of cars)if(car.live&&!car.racer)remove(car)
 }
 // --- Opponents in a race: cars like the others, with a driver from race-rivals.js.
 const racers=[]
 let person=null
 tashkentTraffic.race=(route,list=[],who=null)=>{
  for(const car of racers){if(car.live)remove(car);cars.splice(cars.indexOf(car),1)}
  racers.length=0;person=who
  if(!route)return racers
  for(const [i,{id,s,side,paint,driver}] of list.entries()){
   const kind=kinds.find(k=>k.id===id)
   if(!kind)continue
   const car={id:'racer'+i,live:true,body:null,racer:driver,kind,route,s,L:kind.L,W:kind.W,side,shift:side,v:0,slip:0,push:0,force:0,age:9,mark:i*1.7,spin:0,steer:0,brake:0,dive:0,diveV:0,lean:0,leanV:0,
    crashed:false,blow:0,rest:0,down:0,stuck:0,errX:0,errZ:0,errYaw:0,yaw:undefined,paint:new T.Color(paint)}
   seat(car,s,car)
   car.yaw=atan2(-car.dx,-car.dz)
   cars.push(car);racers.push(car)
  }
  return racers
 }
 // The player as the opponents see them: how far along the lap, how far to the side, how much in the way.
 function seenPlayer(){
  const p=person?.()
  if(!p)return null
  const i=clamp(floor(p.s),0,racers[0].route.n-1),r=racers[0].route,c=abs(player.fx*r.dx[i]+player.fz*r.dz[i]),q=sqrt(max(0,1-c*c))
  return {...p,y:player.y,W:player.W*c+player.L*q,L:player.L*c+player.W*q}
 }
 function race(car,dt,others){
  const before=car.v,facing=car.yaw,{step,aim}=car.racer.step(car,dt,others.filter(o=>o!==car&&o.live!==false&&abs(o.y-car.y)<3))
  settle(car,before,facing,step,aim,dt)
  // The road falls to its sides, and opponents use all of it.
  car.y=terrain.road(car.x,car.z,car.route.deep[floor(car.s)])
  if(car.racer.gone)remove(car)
 }
 // Called once per frame, before the physics steps of that frame.
 // eye: the camera, when it is not with the player (view from above).
 tashkentTraffic.update=(dt,chassis,profile,eye=null)=>{
  clock=performance.now()/1000
  dt=min(dt,.1)
  const {position:p,velocity:w,quaternion:q}=chassis
  player.x=p.x;player.y=p.y-.4;player.z=p.z;player.vx=w.x;player.vz=w.z;player.v=hypot(w.x,w.z)
  player.fx=-2*(q.x*q.z+q.w*q.y);player.fz=-(1-2*(q.x*q.x+q.y*q.y))
  const l=hypot(player.fx,player.fz)||1
  player.fx/=l;player.fz/=l;player.dx=player.fx;player.dz=player.fz
  player.rest=player.v<.4?(player.rest??0)+dt:0
  player.W=profile.dimensions[0];player.L=profile.dimensions[2]
  player.chassis=chassis;player.material=chassis.material;world=chassis.world
  if(!cars.length&&routes.length)for(let i=0;i<COUNT;i++){const car={id:i,live:false,body:null};place(car,true);cars.push(car)}
  tick++
  const others=racers.length?[seenPlayer(),...racers].filter(Boolean):null
  for(const [i,car] of cars.entries()){
   if(car.racer&&!car.live)continue
   // An empty place is tried again a few times a second.
   if(!car.live){if(!empty&&(tick+i)%15===0)place(car,false);continue}
   car.age+=dt
   const d=hypot(car.x-player.x,car.z-player.z)
   const hidden=d>170||d>75&&(car.x-player.x)*player.fx+(car.z-player.z)*player.fz<0
   if(!car.racer&&(d>FAR||car.s>car.route.n-2.5||hidden&&(car.crashed&&car.rest>8||car.stuck>45||car.caught&&car.stuck>15))){remove(car);continue}
   const close=d<NEAR+car.L/2&&abs(car.y-player.y)<5
   if(close&&!car.body)embody(car)
   else if(car.body&&d>NEAR+20){world.removeBody(car.body);car.body=null}
   if(car.crashed){slideOn(car,dt);continue}
   if(car.racer){
    if(car.body)setBody(car)
    race(car,dt,others)
    continue
   }
   if((tick+i)%(d>200?6:3)===0)decide(car)
   // The body starts this frame where the car is and moves on with it during the physics steps.
   if(car.body)setBody(car)
   drive(car,dt)
  }
  standing(dt,eye)
  draw(dt,eye)
 }
 // Parked cars change to a lighter version sooner: there are many of them, all around.
 const version=d=>d<STEPS[0]?0:d<STEPS[1]?1:d<STEPS[2]?2:3
 function draw(dt,eye){
  for(const k of kinds)for(const m of k.meshes)m.count=0
  let n=0
  const flash=clock*1.45%1<.55?1:0
  for(const car of cars){
   if(!car.live)continue
   const d=hypot(car.x-player.x,car.z-player.z),seen=eye?hypot(car.x-eye.x,car.y-eye.y,car.z-eye.z):d,k=car.kind,m=k.meshes[version(k.bus?seen*.55:seen)],i=m.count++,r=car.route,[,,signs,rolling]=m.moving
   if(car.crashed)turn.setFromAxisAngle(up.set(0,1,0),car.yaw)
   else attitude(car)
   centre.set(car.x,car.y,car.z)
   pose.compose(centre,turn,one)
   m.setMatrixAt(i,pose);m.setColorAt(i,car.paint)
   const shown=min(1,car.age/1.2,car.crashed?1:max(0,min(car.s-3,r.n-4-car.s)/22),max(0,(FAR-d)/25))
   const slowing=!car.crashed&&(car.push<-.9||car.v<.2)
   car.brake+=((slowing?1:0)-car.brake)*min(1,dt*14)
   const change=car.side-car.shift,way=car.crashed||car.racer?0:car.leaving?-1:abs(change)>.5?change:r.turn[clamp(floor(car.s),0,r.n-1)]
   signs.setXYZW(i,car.brake,car.crashed||way<0?flash:0,car.crashed||way>0?flash:0,shown)
   rolling.setXYZW(i,car.spin,car.steer,car.dive,car.lean)
   centre.y+=.035
   pose.compose(centre,turn,one)
   pose.scale(across.set(car.W*1.22,1,car.L*1.1))
   shade.setMatrixAt(n,pose);strength.setX(n++,shown)
  }
  for(const k of kinds)for(const m of k.meshes)for(const a of m.moving)a.needsUpdate=true
  shade.count=n
  shade.instanceMatrix.needsUpdate=strength.needsUpdate=true
 }
 // --- Parked cars. They are like the others that were hit: a car that is pushed slides and stays there.
 function standing(dt,eye){
  let moved=false
  for(const car of parked){
   const d=hypot(car.x-player.x,car.z-player.z),close=d<NEAR+car.L/2&&abs(car.y-player.y)<5
   if(close&&!car.body)embody(car)
   else if(car.body&&d>NEAR+20){world.removeBody(car.body);car.body=null;car.v=0}
   if(!car.body)continue
   if(!car.crashed){setBody(car);continue}
   if(!shoved.includes(car))shoved.push(car)
   // Once it stands it is as still as before.
   if(car.rest>1.5){car.crashed=false;car.v=0;car.rest=0;lay(car);shown=-1;continue}
   slideOn(car,dt)
   turn.setFromAxisAngle(up.set(0,1,0),car.yaw);car.lie.copy(turn)
   moved=true
  }
  if(!moved&&tick-shown<6&&shown>=0)return
  shown=tick
  for(const k of kinds)for(const m of k.still??[])m.count=0
  let n=0
  const from=eye??player
  for(const car of parked){
   const d=hypot(car.x-from.x,car.y-from.y,car.z-from.z)
   // From above they are seen further.
   const far=eye?700:SIGHT
   if(d>far)continue
   const m=car.kind.still[version(d*1.5)],i=m.count++,[,,signs,rolling]=m.moving
   pose.compose(centre.set(car.x,car.y,car.z),car.lie,one)
   m.setMatrixAt(i,pose);m.setColorAt(i,car.paint)
   const seen=min(1,(far-d)/30)
   signs.setXYZW(i,0,0,0,seen);rolling.setXYZW(i,car.spin,0,car.dive,car.lean)
   centre.y+=.035
   pose.compose(centre,car.lie,across.set(car.W*1.22,1,car.L*1.1))
   under.setMatrixAt(n,pose);dark.setX(n++,seen)
  }
  for(const k of kinds)for(const m of k.still??[])for(const a of m.moving)a.needsUpdate=true
  under.count=n
  under.instanceMatrix.needsUpdate=dark.needsUpdate=true
 }
 // The car stands on the ground under its four corners.
 function lay(car){
  const f=-Math.sin(car.yaw),g=-Math.cos(car.yaw),a=car.kind.base/2,b=car.W*.42,level=(s,t)=>terrain.road(car.x+f*s-g*t,car.z+g*s+f*t)
  const front=(level(a,b)+level(a,-b))/2,back=(level(-a,b)+level(-a,-b))/2,right=(level(a,b)+level(-a,b))/2,left=(level(a,-b)+level(-a,-b))/2
  car.y=(front+back)/2
  along.set(-f,(back-front)/(2*a),-g).normalize();across.set(-g,(right-left)/(2*b),f).normalize()
  up.crossVectors(along,across).normalize();across.crossVectors(up,along)
  car.lie.setFromRotationMatrix(basis.makeBasis(across,up,along))
 }
 const SIGHT=small?120:180,common=kinds.filter(k=>k.id!=='agera'&&!k.bus),sum=common.reduce((s,k)=>s+k.share,0)
 for(const place of tashkentParkedPlaces({roads,terrain,buildings,random,small})){
  let r=random()*sum
  const kind=common.find(k=>(r-=k.share)<0)??common[0]
  const car={...place,parked:true,live:true,kind,L:kind.L,W:kind.W,dx:-Math.sin(place.yaw),dz:-Math.cos(place.yaw),lie:new T.Quaternion(),paint:new T.Color(pick(paints)[1]),
   v:0,side:0,shift:0,slip:0,spin:random()*6,push:0,force:0,dive:0,diveV:0,lean:0,leanV:0,rest:0,blow:0,stuck:0,crashed:false,body:null}
  lay(car);parked.push(car)
 }
 for(const k of common)k.still=layer(k.shapes.map(g=>{const own=new T.BufferGeometry().setIndex(g.index);for(const [name,a] of Object.entries(g.attributes))own.setAttribute(name,a);return own}),max(1,parked.filter(c=>c.kind===k).length))
 const dark=new T.InstancedBufferAttribute(new Float32Array(max(1,parked.length)),1).setUsage(T.DynamicDrawUsage)
 const under=new T.InstancedMesh(shade.geometry.clone().setAttribute('strength',dark),shade.material,max(1,parked.length))
 under.instanceMatrix.setUsage(T.DynamicDrawUsage)
 under.frustumCulled=false;under.count=0;under.renderOrder=2;under.name='Parked shadows'
 scene.add(under)
 Object.assign(tashkentTraffic,{cars,routes,lights,kinds,player,parked})
}
