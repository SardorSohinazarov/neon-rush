// Places for parked cars on the Toshkent City map: by the kerb of the smaller streets and beside the
// driveways, mostly where there are buildings. OSM does not say where cars stand, so this is a guess.
// tashkent-traffic.js draws them and lets them be pushed.
function tashkentParkedPlaces({roads,terrain,buildings,random,small=false}){
 const {hypot,min,max,abs,floor,atan2,sin}=Math,LIMIT=640,HALF=2.45,WIDE=.98
 const near=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=max(0,min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return hypot(x-a[0]-t*dx,z-a[1]-t*dz)}
 // Everything a car must not stand on, in squares of 20 m.
 const cells=new Map(),key=(i,j)=>i*4096+j
 const put=(x0,x1,z0,z1,o)=>{for(let i=floor(x0/20);i<=floor(x1/20);i++)for(let j=floor(z0/20);j<=floor(z1/20);j++){const k=key(i,j);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(o)}}
 const lines=(p,o,r)=>{for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i];put(min(a[0],b[0])-r,max(a[0],b[0])+r,min(a[1],b[1])-r,max(a[1],b[1])+r,{...o,a,b})}}
 // clear: metres between the edge of the line and a car; walls count as near from far away.
 roads.forEach((r,id)=>lines(r.p,{road:id,half:r.p[0][2]/2,clear:r.kind==='service'?.8:4.5},r.p[0][2]/2+5))
 tashkentData.paths.forEach(p=>lines(p.p,{half:p.w/2,clear:.1},p.w/2+1))
 tashkentData.crossings.forEach(p=>lines(p,{half:0,clear:5},5))
 tashkentData.water.forEach(p=>lines([...p,p[0]],{half:0,clear:1.5},2))
 tashkentData.buildings.forEach(b=>lines([...b.p,b.p[0]],{half:0,clear:.9,wall:true},22))
 for(const b of buildings){
  if(b.overhead)continue
  const w=(b.w??22)/2,d=(b.d??22)/2,r=hypot(w,d)+.4
  put(b.x-r,b.x+r,b.z-r,b.z+r,{box:b,w,d})
 }
 const inside=(p,x,z)=>{let on=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])on=!on;return on}
 const solid=tashkentData.buildings.map(({p})=>({p,x0:min(...p.map(q=>q[0])),x1:max(...p.map(q=>q[0])),z0:min(...p.map(q=>q[1])),z1:max(...p.map(q=>q[1]))}))
 const spots=[]
 // Looks at the car's corners and middle. Returns 0 when something is in the way, 2 near a building.
 function free(x,z,dx,dz,own){
  let house=1
  for(const [s,t] of [[0,0],[HALF,WIDE],[HALF,-WIDE],[-HALF,WIDE],[-HALF,-WIDE],[0,WIDE],[0,-WIDE]]){
   const X=x+dx*s-dz*t,Z=z+dz*s+dx*t
   if(terrain.zone(X,Z))return 0
   for(const o of cells.get(key(floor(X/20),floor(Z/20)))||[]){
    if(o.box){
     const u=X-o.box.x,v=Z-o.box.z,c=Math.cos(o.box.angle||0),n=sin(o.box.angle||0)
     if(abs(u*c-v*n)<o.w+.35&&abs(u*n+v*c)<o.d+.35)return 0
    }else if(o.road!==own||o.road===undefined){
     const d=near(X,Z,o.a,o.b)
     if(d<o.half+o.clear)return 0
     if(o.wall&&d<20)house=2
    }
   }
   if(solid.some(b=>X>b.x0&&X<b.x1&&Z>b.z0&&Z<b.z1&&inside(b.p,X,Z)))return 0
  }
  // Thin posts and trunks between the corners.
  for(const o of cells.get(key(floor(x/20),floor(z/20)))||[])if(o.box&&o.w+o.d<1.2){
   const u=o.box.x-x,v=o.box.z-z
   if(abs(u*dx+v*dz)<HALF+.4&&abs(-u*dz+v*dx)<WIDE+.4)return 0
  }
  return spots.some(q=>hypot(q.x-x,q.z-z)<5.6&&(abs((q.x-x)*dx+(q.z-z)*dz)<5.3&&abs(-(q.x-x)*dz+(q.z-z)*dx)<2.3))?0:house
 }
 roads.forEach((road,id)=>{
  const street=road.kind==='street'&&!/^Botir/.test(road.name||''),service=road.kind==='service'
  if(road.deep||!street&&!service)return
  const length=road.p.slice(1).reduce((s,b,i)=>s+hypot(b[0]-road.p[i][0],b[1]-road.p[i][1]),0)
  for(const side of [1,-1]){
   // A narrow street keeps room to pass.
   if(street&&road.p[0][2]<9&&side<0)continue
   let gone=0,next=9+random()*5
   for(let i=1;i<road.p.length;i++){
    const a=road.p[i-1],b=road.p[i],l=hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l
    for(;l&&next<gone+l;next+=5.9+random()*.9){
     const roll=random(),turn=random(),nudge=random()
     if(next>length-9)break
     const t=(next-gone)/l,half=(a[2]+(b[2]-a[2])*t)/2,off=side*(service?half+1.25:half-1.2)+(nudge-.5)*.2
     const x=a[0]+(b[0]-a[0])*t-dz*off,z=a[1]+(b[1]-a[1])*t+dx*off
     // They stand in groups with gaps between them.
     const group=.5+.5*sin(x*.041+1.9*sin(z*.023))*sin(z*.047+1.3*sin(x*.019))
     if(max(abs(x),abs(z))>LIMIT||roll>(service?.42:.6)*group*group*(small?.5:1)||hypot(x-260,z-122)<26)continue
     // The road bends here: the car would not follow the kerb.
     if(!service&&(next-gone<2.6||gone+l-next<2.6)&&l<12)continue
     const room=free(x,z,dx,dz,id)
     if(!room||room===1&&roll>.2*group)continue
     // Most stand the way they drove; on a driveway it does not matter.
     const way=(service?turn<.5:side>0||turn<.12)?1:-1
     spots.push({x,z,yaw:atan2(-dx*way,-dz*way)+(nudge-.5)*.05})
    }
    gone+=l
   }
  }
 })
 return spots
}
