// Tashkent City Park and the four avenues around it, true to scale.
// Ground and underpass structures write depth. Everything painted on them follows
// the same relief and is drawn in order, so layers never flicker.
function buildTashkent({T,scene,block,buildings,renderer,terrain}){
 const {roads,paths,crossings,water,parks,buildings:plots,bounds}=tashkentData
 const {surface,under,zone,kerb}=terrain
 // The ground around a road, and the road itself: streets lie lower by the height of a kerb.
 const around=road=>road.deep?(x,z)=>under(x,z,road.deep):surface
 const levelOf=road=>road.kind==='service'?surface:(x,z)=>around(road)(x,z)-kerb
 tashkentGround.streets.value=tashkentKerb.mask(T,{roads,zone,reach:660,small:typeof touchDevice!=='undefined'&&touchDevice})

 function texture(size,paint){
  const c=document.createElement('canvas')
  c.width=c.height=size
  paint(c.getContext('2d'),size)
  const map=new T.CanvasTexture(c)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
  return map
 }
 function speckle(g,size,count,low,high,alpha,grain){
  for(let i=0;i<count;i++){
   const c=low+Math.random()*(high-low)|0
   g.fillStyle='rgba('+c+','+c+','+c+','+alpha+')'
   g.fillRect(Math.random()*size,Math.random()*size,grain,grain)
  }
 }
 const asphalt=texture(512,(g,s)=>{g.fillStyle='#a6a6a6';g.fillRect(0,0,s,s);speckle(g,s,26000,70,235,.32,1.6)})
 const paving=texture(256,(g,s)=>{
  g.fillStyle='#c9c9c9';g.fillRect(0,0,s,s);speckle(g,s,5000,120,240,.18,2)
  g.fillStyle='#00000030'
  for(let i=0;i<4;i++){g.fillRect(0,i*64,s,2);g.fillRect(i*64,0,2,s)}
 })
 const grass=texture(256,(g,s)=>{g.fillStyle='#b4b4b4';g.fillRect(0,0,s,s);speckle(g,s,16000,60,250,.25,2)})

 let order=-40
 function layer(map,tile,color,solid=false,cells=null){
  // Asphalt also keeps its place on the road: metres across, metres along, width, dust.
  const position=[],uv=[],lane=map===asphalt?[]:null
  let level=surface,cut=null
  // Split large faces so they bend with the ground.
  function tri(a,b,c){
   const ab=Math.hypot(a[0]-b[0],a[1]-b[1]),bc=Math.hypot(b[0]-c[0],b[1]-c[1]),ca=Math.hypot(c[0]-a[0],c[1]-a[1])
   const most=Math.max(ab,bc,ca)
   if(most>14&&!solid){
    const mid=(p,q)=>p.map((v,i)=>(v+q[i])/2)
    if(most===ab){const m=mid(a,b);tri(a,m,c);tri(m,b,c)}
    else if(most===bc){const m=mid(b,c);tri(a,b,m);tri(a,m,c)}
    else{const m=mid(c,a);tri(a,b,m);tri(m,b,c)}
    return
   }
   if(cut&&cut((a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3))return
   const up=(b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1])>0
   for(const p of up?[a,b,c]:[a,c,b]){position.push(p[0],level(p[0],p[1]),p[1]);uv.push(p[0]/tile,p[1]/tile);lane?.push(...p.length>2?p.slice(2):[p[0],p[1],0,0])}
  }
  return {
   tri,
   // Height function and mask for the faces that follow.
   on(height,mask=null){level=height;cut=mask},
   quad(a,b,c,d){tri(a,b,c);tri(a,c,d)},
   polygon(p){
    const ring=p.slice(0,-1).map(q=>new T.Vector2(q[0],q[1]))
    for(const f of T.ShapeUtils.triangulateShape(ring,[]))tri(...f.map(i=>[ring[i].x,ring[i].y]))
   },
   // border(x,z) tells whether the edge of the road is a real one there, where dust gathers.
   ribbon(line,extra=0,border=null){
    // Short steps, because roads often run into each other halfway.
    if(border)line=line.flatMap((b,i)=>{
     const a=line[i-1],n=a?Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/12)):1
     return Array.from({length:n},(_,k)=>k===n-1?b:[0,1,2].map(j=>a[j]+(b[j]-a[j])*(k+1)/n))
    })
    const {left,right}=sides(line,extra),at=[Math.abs(line[0][0]*7+line[0][1]*3)%97]
    for(let i=1;i<line.length;i++)at.push(at[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]))
    const dust=[left,right].map(side=>side.map(p=>border?.(p[0],p[1])?1:0))
    line.forEach(([,,w],i)=>{left[i].push(w/2+extra,at[i],w,dust[0][i]);right[i].push(-w/2-extra,at[i],w,dust[1][i])})
    for(let i=1;i<line.length;i++)this.quad(left[i-1],right[i-1],right[i],left[i])
    for(const end of [0,line.length-1]){
     const [x,z,w]=line[end],r=w/2+extra
     const p=line[Math.max(0,end-1)],q=line[Math.min(line.length-1,end+1)],len=Math.hypot(q[0]-p[0],q[1]-p[1])||1
     const dx=(q[0]-p[0])/len,dz=(q[1]-p[1])/len
     const rim=a=>{const c=r*Math.cos(a),s=r*Math.sin(a),t=(c*dz-s*dx)/(2*r);return [x+c,z+s,c*dz-s*dx,at[end]+c*dx+s*dz,w,dust[0][end]*(.5+t)+dust[1][end]*(.5-t)]}
     for(let i=0;i<14;i++){
      const a=i*Math.PI/7,b=a+Math.PI/7
      tri([x,z,0,at[end],w,(dust[0][end]+dust[1][end])/2],rim(a),rim(b))
     }
    }
   },
   done(){
    const normal=new Float32Array(position.length)
    for(let i=1;i<normal.length;i+=3)normal[i]=1
    // Heavy layers are cut into cells; light ones stay in one piece.
    const look=map===asphalt?m=>tashkentAsphalt.look(T,tashkentGround.look(m,'hard',cells?.level),typeof touchDevice!=='undefined'&&touchDevice):m=>tashkentGround.look(m,map===grass?solid?'soil':'lawn':'hard',cells?.level)
    tashkentCells(T,scene,{position:[position,3],normal:[normal,3],uv:[uv,2],...lane&&{lane:[lane,4]}},look(new T.MeshLambertMaterial({map,color,depthWrite:solid,polygonOffset:solid,polygonOffsetFactor:2,polygonOffsetUnits:8})),
     {cell:position.length>270000?440:1320,...cells,order:order++,receiveShadow:true})
   }
  }
 }
 // Left and right borders of a centre line whose points are [x,z,width].
 function sides(line,extra){
  const left=[],right=[]
  line.forEach(([x,z,w],i)=>{
   const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)]
   const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)||1,r=w/2+extra
   left.push([x+dz/len*r,z-dx/len*r]);right.push([x-dz/len*r,z+dx/len*r])
  })
  return {left,right}
 }

 // Nearby road segments, for hiding paint and kerbs inside junctions.
 const cell=24,grid=new Map()
 function index(item,a,b,r){
  for(let i=Math.floor((Math.min(a[0],b[0])-r)/cell);i<=Math.floor((Math.max(a[0],b[0])+r)/cell);i++)
   for(let j=Math.floor((Math.min(a[1],b[1])-r)/cell);j<=Math.floor((Math.max(a[1],b[1])+r)/cell);j++){
    const k=i*4096+j
    if(!grid.has(k))grid.set(k,[])
    grid.get(k).push(item)
   }
 }
 roads.forEach((road,id)=>{
  // Metres along the road, counted like in ribbon.
  let from=Math.abs(road.p[0][0]*7+road.p[0][1]*3)%97
  for(let i=1;i<road.p.length;i++){
   const a=road.p[i-1],b=road.p[i],long=Math.hypot(b[0]-a[0],b[1]-a[1])
   from+=long
   index({a,b,id,road,long,from:from-long,first:i===1,last:i===road.p.length-1,angle:Math.atan2(b[1]-a[1],b[0]-a[0])},a,b,12)
  }
 })
 // Streets and the underpass below them do not see each other.
 function near(x,z,test,road=null){
  const here=zone(x,z),deep=here&&road?road.deep&here.bit:0
  for(const s of grid.get(Math.floor(x/cell)*4096+Math.floor(z/cell))||[]){
   if(here&&(s.zebra?0:s.road.deep&here.bit)!==deep)continue
   const {a,b}=s,dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz
   if(!l)continue
   const t=((x-a[0])*dx+(z-a[1])*dz)/l
   const u=Math.max(0,Math.min(1,t)),ex=x-a[0]-u*dx,ez=z-a[1]-u*dz,d=Math.sqrt(ex*ex+ez*ez)
   if(test(s,d,t,s.zebra?0:(a[2]+(b[2]-a[2])*u)/2))return true
  }
  return false
 }
 // Some crossings are mapped only to the middle of the road; carry them to the kerb.
 const zebras=crossings.map(line=>line.map(p=>[...p]))
 for(const line of zebras)for(const [end,from] of [[0,1],[line.length-1,line.length-2]]){
  const p=line[end],q=line[from],len=Math.hypot(p[0]-q[0],p[1]-q[1])
  if(!len||crossings.some((other,i)=>zebras[i]!==line&&[other[0],other.at(-1)].some(o=>Math.hypot(o[0]-p[0],o[1]-p[1])<1.5)))continue
  const dx=(p[0]-q[0])/len,dz=(p[1]-q[1])/len
  const onRoad=()=>near(p[0],p[1],(s,d,t,r)=>s.road.kind!=='service'&&d<r)
  for(let i=0;i<40&&onRoad();i++){p[0]+=dx*.5;p[1]+=dz*.5}
 }
 for(const line of zebras)for(let i=1;i<line.length;i++)index({a:line[i-1],b:line[i],zebra:true},line[i-1],line[i],5)
 const covered=(x,z,id,pad)=>near(x,z,(s,d,t,r)=>!s.zebra&&s.id!==id&&d<r+pad,roads[id])
 const onZebra=(x,z,road)=>near(x,z,(s,d)=>s.zebra&&d<3,road)
 // Distance to the nearest edge of a street, and whether a crossing, driveway or road end opens it.
 // An end that meets another street is no road end.
 const loose=roads.map((road,id)=>[road.p[0],road.p.at(-1)].map(p=>!near(p[0],p[1],(s,d,t,r)=>!s.zebra&&s.id!==id&&s.road.kind!=='service'&&d<r+.5,road)))
 function border(x,z,road){
  let e=Infinity,end=false,open=false
  near(x,z,(s,d,t,r)=>{
   if(s.zebra){if(d<3)open=true}
   else if(s.road.kind==='service'){if(d<r+.1)open=true}
   else if(d-r<e){e=d-r;end=s.first&&t<0&&loose[s.id][0]||s.last&&t>1&&loose[s.id][1]}
   return false
  },road)
  return {e,open:open||end}
 }
 terrain.raise=(x,z,y=Infinity,radius=0)=>{
  const q=zone(x,z),{e,open}=border(x,z,q&&(q.open||y<surface(x,z)-3)?{deep:q.bit}:null)
  return tashkentKerb.height(e,open,kerb,radius)
 }
 // Walk along a street and report position, direction and width.
 function walk(line,step,visit){
  let travelled=0,next=step/2
  for(let i=1;i<line.length;i++){
   const a=line[i-1],b=line[i],len=Math.hypot(b[0]-a[0],b[1]-a[1])
   for(;next<=travelled+len;next+=step){
    const t=(next-travelled)/len
    visit(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,(b[0]-a[0])/len,(b[1]-a[1])/len,a[2]+(b[2]-a[2])*t,a[2]===b[2],next)
   }
   travelled+=len
  }
 }

 const {x0,x1,z0,z1}=bounds
 const soil=layer(grass,5,0x8e9468,true),lines=[-9000,-1500,-1000,-760]
 for(let a=x0;a<=x1;a+=10)lines.push(a)
 lines.push(760,1000,1500,9000)
 const openCut=(x,z)=>{const q=zone(x,z);return !!q&&q.open}
 // Leave the ground out around the open ramps; strips along them close the gap.
 const ramp=(x,z)=>{
  for(const c of terrain.corridors)for(let s=0;s<=c.length;s+=5){
   if(!c.open(s))continue
   const p=c.point(s)
   if(Math.abs((x-p.x)*p.dx+(z-p.z)*p.dz)<6&&Math.hypot(x-p.x,z-p.z)<p.half+7.1)return true
  }
  return false
 }
 soil.on((x,z)=>surface(x,z)-.05)
 // The same ground once more below the streets.
 const bed=layer(null,1,0x4a4a4b,true,{level:'road'})
 bed.on((x,z)=>surface(x,z)-kerb-.05)
 // The bowl of the stadium lies below the ground, which is left out there and closed around it.
 const annex=tashkentTunnel.box
 const [left,right,top,bottom]=tashkentStadium.box,across=[...lines,left,right,annex[0]].sort((a,b)=>a-b),along=[...lines,top,bottom,annex[3]].sort((a,b)=>a-b)
 function piece(a,b,c,d){
  if(ramp((a+b)/2,(c+d)/2))return
  soil.quad([a,c],[b,c],[b,d],[a,d])
  if(b-a<50&&d-c<50&&near((a+b)/2,(c+d)/2,(s,e,t,r)=>!s.zebra&&s.road.kind!=='service'&&e<r+8))bed.quad([a,c],[b,c],[b,d],[a,d])
 }
 for(let i=1;i<across.length;i++)for(let j=1;j<along.length;j++){
  const [a,b,c,d]=[across[i-1],across[i],along[j-1],along[j]]
  if(a>=left&&b<=right&&c>=top&&d<=bottom||a>=annex[0]&&b<=annex[1]&&c>=annex[2]&&d<=annex[3])continue
  piece(a,b,c,d)
 }
 for(let a=annex[0];a<annex[1];a+=10)for(let c=annex[2];c<annex[3];c+=10)piece(a,a+10,c,c+10)
 tashkentStadium.ground(soil)
 // A strip along an underpass between two offsets from its centre line.
 function strip(target,c,from,to,a,b){
  for(let s=from;s<to;s+=4){
   const e=Math.min(to,s+4),p=c.point(s),q=c.point(e)
   const at=(k,o)=>[k.x-k.dz*o,k.z+k.dx*o]
   target.quad(at(p,a(p)),at(p,b(p)),at(q,b(q)),at(q,a(q)))
  }
 }
 for(const c of terrain.corridors)for(const soilOrBed of [soil,bed]){
  for(const side of [-1,1])strip(soilOrBed,c,-15,c.portal+15,p=>side*p.half,p=>side*(p.half+16))
  strip(soilOrBed,c,-15,0,p=>-p.half,p=>p.half)
  strip(soilOrBed,c,c.portal,c.portal+15,p=>-p.half,p=>p.half)
  if(!c.climbs)continue
  for(const side of [-1,1])strip(soilOrBed,c,c.exit-15,c.length+15,p=>side*p.half,p=>side*(p.half+16))
  strip(soilOrBed,c,c.exit-15,c.exit,p=>-p.half,p=>p.half)
  strip(soilOrBed,c,c.length,c.length+15,p=>-p.half,p=>p.half)
 }
 soil.done();bed.done()
 // Underpass floor, walls, ceiling, lamps and the closed far end.
 const slab=layer(asphalt,6,0x77777a,true,{level:'road'})
 slab.on((x,z)=>under(x,z)-kerb-.05)
 for(const c of terrain.corridors)strip(slab,c,0,c.length,p=>-p.half,p=>p.half)
 slab.done()
 // Raised concrete beside and between the streets down there.
 const ledge=layer(paving,2.4,0x9a968d,true,{level:'deep'})
 ledge.on(under)
 for(const c of terrain.corridors)strip(ledge,c,0,c.length,p=>-p.half,p=>p.half)
 ledge.done()
 {
  const faces=[],glow=[]
  const face=(list,a,b,c,d)=>list.push(...a,...b,...c,...a,...c,...d)
  for(const c of terrain.corridors){
   const at=(s,o,lift,low)=>{const p=c.point(s),x=p.x-p.dz*o,z=p.z+p.dx*o;return [x,surface(x,z)-(low?terrain.depth({c,s}):0)+lift,z]}
   for(let s=0;s<c.length;s+=4){
    const e=Math.min(c.length,s+4),h=c.point(s).half,k=c.point(e).half
    for(const side of [-1,1])face(faces,at(s,side*h,-kerb-.1,true),at(e,side*k,-kerb-.1,true),at(e,side*k,0),at(s,side*h,0))
    if(e<=c.portal||s>=c.exit)continue
    const from=Math.max(s,c.portal),to=Math.min(e,c.exit)
    for(let i=0;i<4;i++)face(faces,at(from,-h+h*i/2,-terrain.roof),at(to,-k+k*i/2,-terrain.roof),at(to,-k+k*(i+1)/2,-terrain.roof),at(from,-h+h*(i+1)/2,-terrain.roof))
    if(s%12===0)for(const o of [-9,9])face(glow,at(from,o-.25,-terrain.roof-.06),at(Math.min(to,from+3),o-.25,-terrain.roof-.06),at(Math.min(to,from+3),o+.25,-terrain.roof-.06),at(from,o+.25,-terrain.roof-.06))
   }
   for(const mouth of c.climbs?[c.portal,c.exit]:[c.portal]){
    const h=c.point(mouth).half
    for(let i=0;i<4;i++)face(faces,at(mouth,-h+h*i/2,-terrain.roof),at(mouth,-h+h*(i+1)/2,-terrain.roof),at(mouth,-h+h*(i+1)/2,0),at(mouth,-h+h*i/2,0))
   }
  }
  for(const [list,material] of [[faces,new T.MeshLambertMaterial({color:0xa9a59c,side:T.DoubleSide})],[glow,new T.MeshBasicMaterial({color:0xfff1cf,side:T.DoubleSide})]]){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(list,3))
   g.computeVertexNormals()
   const mesh=new T.Mesh(g,material)
   mesh.renderOrder=order
   scene.add(mesh)
  }
  order++
  const rails=terrain.solids.filter(b=>b.parapet)
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial({color:0xc9c4b8}),rails.length)
  rails.forEach((b,i)=>mesh.setMatrixAt(i,new T.Matrix4().compose(new T.Vector3(b.x,b.y,b.z),b.quaternion,new T.Vector3(b.w,b.h,b.d))))
  scene.add(mesh)
  buildings.push(...terrain.solids)
 }
 const paintStreetsAround=paintTashkentAround({layer,asphalt,grass})
 const lawn=layer(grass,4,0x7b9152)
 parks.forEach(p=>lawn.polygon(p))
 lawn.done()
 const lake=layer(null,8,0x3f7f93)
 water.forEach(p=>lake.polygon(p))
 lake.done()
 // Large triangles would hang over the wall of the ramp out of the south underpass; strips close the rest.
 const climb=(x,z)=>{const q=zone(x,z,6);return !!q&&terrain.corridors.some(c=>c.climbs&&c.bit===q.bit&&q.s>c.exit&&q.s<c.length)}
 const walks=layer(paving,2.4,0xb9ab98),streets=roads.filter(r=>r.kind!=='service')
 walks.on(surface,openCut)
 for(const {p,w} of paths)walks.ribbon(p.map(q=>[...q,w]))
 for(const p of tashkentParkPlan().squares)walks.polygon(p)
 for(const r of streets){
  // No pavement down in the underpass.
  walks.on(surface,(x,z)=>{const q=zone(x,z);return !!q&&(q.open||!!(r.deep&q.bit))||climb(x,z)})
  if(!r.walled){walks.ribbon(r.p,3.2);continue}
  // From this point on it runs close to the wall of the ramp: hardly any pavement on that side.
  const {from,away}=r.walled,rest=r.p.slice(from)
  walks.ribbon(r.p.slice(0,from+1),3.2);walks.ribbon(rest,.8)
  walks.ribbon(rest.map(([x,z,w])=>[x+away[0]*2.4,z+away[1]*2.4,w]),.8)
 }
 walks.on(surface)
 for(const c of terrain.corridors)if(c.climbs)for(const side of [-1,1])strip(walks,c,c.exit,c.length,p=>side*p.half,p=>side*(p.half+6))
 walks.done()
 paintTashkentPark({layer,paving})
 // Building outlines only. The buildings themselves come in the next stage.
 const footprint=layer(paving,2.4,0x8b8a90)
 // Outline 203 is only the canopy of the planetarium.
 plots.forEach(({p},i)=>{if(i!==203)footprint.polygon(p)})
 footprint.done()
 for(const low of [false,true]){
  const tar=layer(asphalt,6,0x87888c,false,{cell:440,level:low?'road':'high'})
  roads.forEach((r,id)=>{if((r.kind!=='service')!==low)return;tar.on(levelOf(r),r.deep?null:openCut);tar.ribbon(r.p,0,(x,z)=>!covered(x,z,id,.3))})
  tar.done()
 }
 paintStreetsAround?.()

 // Lines are thinner than a pixel beyond the distance where they are left out.
 const paint=layer(null,1,0xf4f2ea,false,{cell:165,far:300,level:'road'})
 const stripe=(x,z,dx,dz,long,wide)=>{
  const a=dx*long/2,b=dz*long/2,c=-dz*wide/2,d=dx*wide/2
  paint.quad([x-a+c,z-b+d],[x+a+c,z+b+d],[x+a-c,z+b-d],[x-a-c,z-b-d])
 }
 roads.forEach((road,id)=>{
  if(road.kind==='service')return
  paint.on(levelOf(road))
  // Edge lines, broken wherever another road joins.
  walk(road.p,2,(x,z,dx,dz,w)=>{
   for(const s of [-1,1]){
    const X=x-dz*s*(w/2-.35),Z=z+dx*s*(w/2-.35)
    if(road.kind==='main'&&!covered(X,Z,id,.2)&&!onZebra(X,Z,road))stripe(X,Z,dx,dz,2.04,.13)
   }
  })
  // Lane dashes: 3 m of paint, 6 m of gap. Two-way streets get a solid centre.
  walk(road.p,1,(x,z,dx,dz,w,even,at)=>{
   const lanes=Math.round((w-.6)/3.4),angle=Math.atan2(dz,dx)
   if(!even||w<7)return
   for(let i=1;i<lanes;i++){
    const centre=!road.oneway&&i*2===lanes
    if(!centre&&at%9>3)continue
    const side=(i-lanes/2)*3.4,X=x-dz*side,Z=z+dx*side
    const hidden=near(X,Z,(s,d,t,r)=>!s.zebra&&s.id!==id&&s.road.kind!=='service'&&t>0&&t<1&&d<r&&
     (s.id<id||Math.abs(Math.sin(s.angle-angle))>.3),road)
    if(!hidden&&!onZebra(X,Z,road))stripe(X,Z,dx,dz,1.02,centre&&lanes>2?.2:.13)
   }
  })
 })
 paint.on((x,z)=>surface(x,z)-kerb,openCut)
 for(const line of zebras)walk(line.map(p=>[...p,0]),1,(x,z,dx,dz)=>{
  if(near(x,z,(s,d,t,r)=>!s.zebra&&s.road.kind!=='service'&&d<r-.4))stripe(x,z,-dz,dx,4,.5)
 })
 paint.done()

 tashkentKerb.build({T,scene,roads,border,level:around,kerb,limit:660})

 tashkentRoughness.build({T,scene,roads,level:levelOf,small:typeof touchDevice!=='undefined'&&touchDevice,
  free:(x,z,road,id,pad)=>Math.max(Math.abs(x),Math.abs(z))<650&&!zone(x,z)&&!covered(x,z,id,pad)&&!near(x,z,(s,d)=>s.zebra&&d<4)})

 tashkentLoose.begin({T,scene,surface})
 // Street lamps give a sense of speed and are solid, up to a point.
 const lamps=[]
 roads.forEach((road,id)=>{
  if(road.kind==='service')return
  walk(road.p,road.kind==='main'?36:44,(x,z,dx,dz,w)=>{
   const r=w/2+1.1,X=x-dz*r,Z=z+dx*r
   if(covered(X,Z,id,.7)||terrain.outside(X,Z,2))return
   const q=zone(X,Z)
   if(q&&(q.open||road.deep&q.bit))return
   if(tashkentMetro.near(X,Z,.4)||lamps.some(l=>Math.hypot(l.X-X,l.Z-Z)<14))return
   const y=surface(X,Z)
   const box={x:X,z:Z,y:y+4.5,w:.3,h:9,d:.3}
   lamps.push({X,Z,y,angle:Math.atan2(dx,dz),loose:tashkentLoose.item('lamp',{x:X,y,z:Z,h:9,r:.12},box)})
   buildings.push(box)
  })
 })
 const metal=new T.MeshLambertMaterial({color:0x5d646b}),bulb=new T.MeshLambertMaterial({color:0xf5efdc})
 const pose=new T.Object3D()
 // Size and offset; the arm reaches over the road, which is local +X here.
 for(const [size,offset,material] of [[[.17,9,.17],[0,4.5,0],metal],[[2.6,.11,.11],[1.2,8.9,0],metal],[[.9,.12,.3],[2.4,8.84,0],bulb]]){
  const mesh=tashkentLoose.keep(new T.InstancedMesh(new T.BoxGeometry(...size).translate(...offset),material,lamps.length))
  lamps.forEach(({X,Z,y,angle,loose},i)=>{
   loose.parts.push([mesh,i]);loose.arm=angle
   pose.position.set(X,y,Z);pose.rotation.y=angle;pose.updateMatrix()
   mesh.setMatrixAt(i,pose.matrix)
  })
  scene.add(mesh)
 }

 // Detailed buildings, sharing one facade texture.
 const kit=createBuildingKit({T,scene,renderer,small:typeof touchDevice!=='undefined'&&touchDevice})
 for(const build of [buildTashkentNest,buildTashkentHilton,buildTashkentBomi,buildTashkentSqb,buildTashkentAsaka,buildTashkentAloqa,buildTashkentPlanetarium,buildTashkentMall,buildTashkentSummit,buildTashkentFairmont,buildTashkentBlocks,buildTashkentMetro,buildTashkentStreets,buildTashkentSaroy,buildTashkentUTower,buildTashkentSaroyMetro,buildTashkentOpera,buildTashkentTvTower,buildTashkentCentralPlaza,buildTashkentParkInMall,buildTashkentAgrobank,buildTashkentParkInn,buildTashkentOlympic,buildTashkentYouthTheatre,buildTashkentNavoi,buildTashkentConservatory])build({T,kit,buildings,surface})
 tashkentGround.around=buildTashkentAround({T,scene,surface,buildings,renderer,small:typeof touchDevice!=='undefined'&&touchDevice})
 const park=buildTashkentPark({T,scene,kit,buildings,surface,small:typeof touchDevice!=='undefined'&&touchDevice})
 kit.finish()
 buildTashkentTraffic({T,scene,terrain,buildings})
 tashkentTunnel.build({T,scene,surface,buildings})
 // Red and white barriers close the streets at the edge of the map, except where Bunyodkor avenue goes on.
 for(let i=0,x=x0;x<x1;x+=5,i++)for(const z of [z0,z1])if(z<0||x>=-625)block(x+2.5,surface(x+2.5,z)+.45,z,5,1.1,.5,i%2?0xc23a35:0xe3dfd6)
 for(let i=0,z=z0;z<z1;z+=5,i++)for(let x of [x0,x1]){
  // At the Navoiy monument it stands back, and the stairs of the theatre are left free.
  if(x===x1&&z>-393&&z<-367)continue
  if(x===x1&&z>-451&&z<-395)x+=8
  block(x,surface(x,z+2.5)+.45,z+2.5,.5,1.1,5,i%2?0xc23a35:0xe3dfd6)
 }

 // Small north-up map with the car's position. It moves on when the car leaves the square by the avenue.
 const size=2*bounds.x1,hud=document.createElement('div'),pane=document.createElement('div'),mini=document.createElement('canvas')
 const west=annex[0],south=annex[3],wide=x1-west,high=south-z0
 mini.width=Math.round(384*wide/size);mini.height=Math.round(384*high/size)
 const g=mini.getContext('2d')
 g.scale(384/size,384/size);g.translate(-west,-z0);g.lineCap=g.lineJoin='round'
 g.fillStyle='#1b2836';g.fillRect(west,z0,wide,high)
 const trace=p=>{g.beginPath();for(const q of p)g.lineTo(q[0],q[1])}
 for(const [shapes,color] of [[parks,'#36845e'],[water,'#3fa0bd']])for(const p of shapes){trace(p);g.fillStyle=color;g.fill()}
 for(const [kind,color] of [['service','#46586a'],['street','#8ea0b0'],['main','#eef3fa']])for(const r of roads)if(r.kind===kind){
  trace(r.p);g.strokeStyle=color;g.lineWidth=r.p[0][2]+(kind==='main'?4:0);g.stroke()
 }
 hud.style.cssText='position:fixed;left:3vw;top:24%;width:clamp(86px,17vh,170px);pointer-events:none;z-index:2'
 pane.style.cssText='position:relative;width:100%;aspect-ratio:1;overflow:hidden;border-radius:12px;opacity:.92'
 mini.style.cssText='position:absolute;display:block;width:'+100*wide/size+'%'
 pane.append(mini)
 const arrow=document.createElement('div')
 arrow.style.cssText='position:absolute;width:13px;height:17px;background:#ff4971;clip-path:polygon(50% 0,100% 100%,50% 75%,0 100%)'
 // The lap of a race, and the place where it was left. They move with the map.
 const lap=document.createElement('div')
 lap.style.cssText='position:absolute;width:100%;height:100%'
 const route=document.createElement('canvas'),spot=document.createElement('div')
 route.width=mini.width;route.height=mini.height
 lap.style.width=100*wide/size+'%';lap.style.height=100*high/size+'%'
 route.style.cssText='position:absolute;inset:0;width:100%'
 spot.style.cssText='position:absolute;width:11px;height:11px;border-radius:50%;background:#ffd23f;border:2px solid #111;transform:translate(-50%,-50%)'
 route.hidden=spot.hidden=true
 lap.append(route,spot);pane.append(lap)
 hud.append(pane,arrow)
 document.body.append(hud)
 // Tyres climb the same kerbs that are drawn: none at crossings, driveways and road ends.
 function curbHeight(x,z,y=Infinity,radius=0){
  const deck=park.deckHeight(x,z)
  return deck?deck+kerb:terrain.raise(x,z,y,radius)
 }
 // Unevenness under a wheel. Where roads overlap, the one painted last is on top.
 terrain.rough=(x,z,y=Infinity)=>{
  if(park.deckHeight(x,z))return 0
  const q=zone(x,z),place={kind:'',across:0,along:0}
  let top=-1
  near(x,z,(s,d,t,r)=>{
   if(s.zebra||d>=r)return false
   const rank=s.id+(s.road.kind==='service'?0:roads.length)
   if(rank<top)return false
   top=rank;place.kind=s.road.kind;place.along=s.from+t*s.long
   place.across=((x-s.a[0])*(s.b[1]-s.a[1])-(z-s.a[1])*(s.b[0]-s.a[0]))/s.long
   return false
  },q&&(q.open||y<surface(x,z)-3)?{deep:q.bit}:null)
  return tashkentRoughness.height(x,z,top<0?null:place)
 }
 function raceMap(points){
  const g=route.getContext('2d')
  g.scale(384/size,384/size);g.translate(-west,-z0);g.lineJoin='round'
  g.beginPath()
  for(const p of points)g.lineTo(p.x,p.z)
  g.closePath()
  for(const [color,width] of [['#111',30],['#ffb02e',16]]){g.strokeStyle=color;g.lineWidth=width;g.stroke()}
  const [a,b]=points
  g.strokeStyle='#fff';g.lineWidth=16;g.beginPath()
  for(const k of [-28,28])g.lineTo(a.x-(b.z-a.z)/Math.hypot(b.x-a.x,b.z-a.z)*k,a.z+(b.x-a.x)/Math.hypot(b.x-a.x,b.z-a.z)*k)
  g.stroke()
  const at=(e,p)=>{e.style.left=100*(p.x-west)/wide+'%';e.style.top=100*(p.z-z0)/high+'%'},dots=[]
  return {
   show(on){route.hidden=!on;if(!on){spot.hidden=true;for(const d of dots)d.hidden=true}},
   // The opponents, in their colours.
   cars(list){
    while(dots.length<list.length){
     const d=document.createElement('div')
     d.style.cssText='position:absolute;width:9px;height:9px;border-radius:50%;border:1.5px solid #fff;transform:translate(-50%,-50%)'
     lap.append(d);dots.push(d)
    }
    dots.forEach((d,i)=>{const c=list[i];d.hidden=!c?.live;if(c?.live){d.style.background='#'+c.paint.getHexString();at(d,c)}})
   },
   mark(p){
    spot.hidden=!p
    if(p)at(spot,p)
   }
  }
 }
 return {curbHeight,raceMap,updateCityMap(x,z,yaw,parked){
  // The garage buttons use the same corner of the screen.
  hud.hidden=parked||Math.abs(x-garage.x)<11&&Math.abs(z-garage.z)<11
  if(hud.hidden)return
  const left=Math.max(west,Math.min(x0,x-70)),top=Math.min(south-size,Math.max(z0,z+70-size))
  mini.style.left=100*(west-left)/size+'%';mini.style.top=100*(z0-top)/size+'%'
  lap.style.left=100*(west-left)/size+'%';lap.style.top=100*(z0-top)/size+'%'
  arrow.style.left=100*(x-left)/size+'%'
  arrow.style.top=100*(z-top)/size+'%'
  arrow.style.transform='translate(-50%,-50%) rotate('+-yaw+'rad)'
 }}
}
