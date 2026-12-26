// Real ground levels for the Toshkent City Claude map, in metres above the garage.
// The two Furqat underpasses are a second level below the streets that cross them.
function createTashkentTerrain(limit){
 const {relief,water}=tashkentData,{sin,cos,hypot,floor,min,max,abs}=Math
 const clamp=(v,a,b)=>max(a,min(b,v)),smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
 // Cubic B-spline over the 30 m elevation grid: no creases in the road.
 const weights=t=>[(1-t)**3/6,(3*t**3-6*t*t+4)/6,(-3*t**3+3*t*t+3*t+1)/6,t**3/6]
 function measured(x,z){
  const {edge,spacing,cells,heights}=relief
  const u=clamp((x-edge)/spacing,0,cells-1.001),v=clamp((z-edge)/spacing,0,cells-1.001)
  const i=floor(u),j=floor(v),p=weights(u-i),q=weights(v-j)
  let y=0
  for(let b=0;b<4;b++)for(let a=0;a<4;a++)
   y+=p[a]*q[b]*heights[clamp(j+b-1,0,cells-1)*cells+clamp(i+a-1,0,cells-1)]
  return y
 }
 // Water lies level, so its banks blend into the slope around it.
 const area=p=>abs(p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0)/2)
 const lake=water.reduce((a,b)=>area(b)>area(a)?b:a)
 const box=[0,1].map(k=>[min(...lake.map(p=>p[k])),max(...lake.map(p=>p[k]))])
 const lakeLevel=lake.reduce((s,p)=>s+measured(...p),0)/lake.length
 function shore(x,z){
  let d=Infinity,inside=false
  for(let i=0,j=lake.length-1;i<lake.length;j=i++){
   const [ax,az]=lake[i],[bx,bz]=lake[j],dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz
   if(az>z!==bz>z&&x<dx*(z-az)/dz+ax)inside=!inside
   const t=l?clamp(((x-ax)*dx+(z-az)*dz)/l,0,1):0
   d=min(d,hypot(x-ax-t*dx,z-az-t*dz))
  }
  return inside?0:d
 }
 const bank=70,yard=garage,zero=measured(yard.x,yard.z)
 const n=400,step=2*limit/n,street=[]
 for(let i=0;i<=n;i++){
  const row=new Float64Array(n+1),x=-limit+i*step
  for(let j=0;j<=n;j++){
   const z=limit-j*step
   let y=measured(x,z)
   if(x>box[0][0]-bank&&x<box[0][1]+bank&&z>box[1][0]-bank&&z<box[1][1]+bank)
    y+=(lakeLevel-y)*(1-smooth((shore(x,z)-3)/(bank-3)))
   // The garage floor is level.
   const d=max(abs(x-yard.x),abs(z-yard.z))
   row[j]=(y-zero)*smooth((d-16)/30)
  }
  street.push(row)
 }
 // Interpolate on the same diagonal as the Cannon heightfield.
 function surface(x,z){
  const u=clamp((x+limit)/step,0,n),v=clamp((limit-z)/step,0,n)
  const i=min(n-1,floor(u)),j=min(n-1,floor(v)),a=u-i,b=v-j,l=street[i],r=street[i+1]
  return a+b<=1?l[j]*(1-a-b)+a*r[j]+b*l[j+1]:r[j+1]*(a+b-1)+(1-a)*l[j+1]+(1-b)*r[j]
 }

 // Centre line of each underpass as [x,z,half width]. It descends from its first
 // point to the portal and runs under cover from there to the edge of the map, or to its
 // exit, from where it climbs to its last point (tashkent-tunnel.js).
 const deepest=6.6,roof=.9,bench=10
 // Streets lie this much lower than the ground around them; tashkent.js sets raise, the height of a
 // place above the street, and rough, how uneven it is there. `surface` and `under` are the ground around.
 const kerb=.11
 // Portals sit on the 6 m spacing of the cover slabs.
 const corridors=[
  {bit:1,portal:186,axis:[[-460.4,-335,16.7],[-446,-521,16.7],[-437.5,-607,16.7],[-432,-640,19.5],[-427,-662,24],[-423,-684,28]]},
  {bit:2,portal:180,axis:[[-511,325,16.7],[-513,349,16.7],[-517.5,390,16.7],[-520.5,410,16.7],[-524,430.5,16.7],[-529,451,16.7],[-534,471,16.7],[-540,491,16.7],[-546.5,511,16.7],[-552,524,16.7],[-562,548,16.7],[-573,571,16.7],[-582,590,16.7],[-592,606,16.7],...tashkentTunnel.axis],climbs:true}
 ]
 for(const c of corridors){
  c.at=[0]
  for(let i=1;i<c.axis.length;i++)c.at.push(c.at[i-1]+hypot(c.axis[i][0]-c.axis[i-1][0],c.axis[i][1]-c.axis[i-1][1]))
  c.length=c.at.at(-1)
  // Cover slabs are 6 m long.
  c.exit=c.climbs?Math.round(c.at.at(-2)/6)*6:Infinity
  c.open=s=>s<c.portal||s>c.exit
  c.box=[0,1].map(k=>[min(...c.axis.map(p=>p[k]))-50,max(...c.axis.map(p=>p[k]))+50])
  // Position, direction and half width at a distance along the centre line.
  c.point=s=>{
   let i=1
   while(i<c.axis.length-1&&s>c.at[i])i++
   const a=c.axis[i-1],b=c.axis[i],len=c.at[i]-c.at[i-1],t=(s-c.at[i-1])/len
   return {x:a[0]+(b[0]-a[0])*t,z:a[1]+(b[1]-a[1])*t,half:a[2]+(b[2]-a[2])*clamp(t,0,1),dx:(b[0]-a[0])/len,dz:(b[1]-a[1])/len}
  }
 }
 function locate(x,z){
  for(const c of corridors){
   if(x<c.box[0][0]||x>c.box[0][1]||z<c.box[1][0]||z>c.box[1][1])continue
   let best=null
   for(let i=1;i<c.axis.length;i++){
    const a=c.axis[i-1],b=c.axis[i],dx=b[0]-a[0],dz=b[1]-a[1],len=c.at[i]-c.at[i-1]
    const raw=((x-a[0])*dx+(z-a[1])*dz)/(len*len)
    if(i===1&&raw<0||c.climbs&&i===c.axis.length-1&&raw>1)continue
    const t=clamp(raw,0,1),d=hypot(x-a[0]-t*dx,z-a[1]-t*dz)
    if(!best||d<best.d)best={c,d,s:c.at[i-1]+t*len,half:a[2]+(b[2]-a[2])*t}
   }
   if(best)return best
  }
  return null
 }
 const depth=l=>deepest*(l.s>l.c.exit?smooth((l.c.length-l.s)/(l.c.length-l.c.exit-6)):smooth(l.s/(l.c.portal-6)))
 // Level of a road that uses the underpass.
 function under(x,z,bits=3){
  const l=locate(x,z)
  return surface(x,z)-(l&&bits&l.c.bit&&l.d<l.half+6?depth(l):0)
 }
 // Which underpass is this point in, and is it open to the sky?
 function zone(x,z,beside=0){
  const l=locate(x,z)
  return l&&l.d<l.half+beside?{bit:l.c.bit,open:l.c.open(l.s),s:l.s}:null
 }
 let car=null
 function elevation(x,z){
  const y=surface(x,z)-kerb,l=locate(x,z)
  if(!l||l.d>=l.half)return y+api.raise(x,z)
  return l.c.open(l.s)||car&&car.position.y<y-3?y-depth(l)+api.raise(x,z,-Infinity):y+api.raise(x,z)
 }

 // Physics ground: the street level with the underpasses cut out. The cut is one
 // cell wider than the road; solid benches carry the street up to the edge.
 const floorAt=(x,z,y)=>{const l=locate(x,z);return (l&&l.d<l.half+step*1.42?y-depth(l):y)-kerb}
 const data=street.map((row,i)=>Array.from(row,(y,j)=>floorAt(-limit+i*step,limit-j*step,y)))
 // The piece outside the map continues the same grid: data[i][j] at x+i*step, z-j*step. Square, because
 // the rays of cannon.js take the number of columns for the number of rows as well.
 const annex={x:-limit-82*step,z:limit+144*step}
 annex.data=Array.from({length:145},(_,i)=>Array.from({length:145},(_,j)=>{const x=annex.x+i*step,z=annex.z-j*step;return floorAt(x,z,surface(x,z))}))
 const outside=(x,z,r=0)=>max(abs(x),abs(z))+r>=limit&&!tashkentTunnel.inside(x,z)&&!locate(x,z)?.c.climbs
 const solids=[]
 const up=new THREE.Vector3(),along=new THREE.Vector3(),across=new THREE.Vector3(),basis=new THREE.Matrix4()
 // A block whose top follows the street and whose length follows the underpass.
 function solid(c,s,offset,w,h,len,lift,extra){
  const p=c.point(s),x=p.x-p.dz*offset,z=p.z+p.dx*offset
  if(!c.climbs&&max(abs(x),abs(z))>limit+len)return
  const slope=(dx,dz)=>(surface(x+dx*2,z+dz*2)-surface(x-dx*2,z-dz*2))/4
  along.set(p.dx,slope(p.dx,p.dz),p.dz).normalize()
  across.set(-p.dz,slope(-p.dz,p.dx),p.dx).normalize()
  up.crossVectors(along,across)
  if(up.y<0){up.negate();across.negate()}
  across.crossVectors(up,along).normalize()
  const quaternion=new THREE.Quaternion().setFromRotationMatrix(basis.makeBasis(across,up,along))
  const top=surface(x,z)+lift-h/2
  solids.push({x:x-up.x*h/2,y:top+h/2-up.y*h/2,z:z-up.z*h/2,w,h,d:len,quaternion,overhead:true,...extra})
 }
 for(const c of corridors)for(let s=3;s<c.length;s+=6){
  const p=c.point(s),l={c,s},covered=!c.open(s)
  // Longer blocks where the underpass bends, or wedges would open between them.
  const a=c.point(max(0,s-6)),b=c.point(s+6),turn=abs(a.dx*b.dz-a.dz*b.dx),reach=6.4+turn*(p.half+bench)
  for(const side of [-1,1]){
   solid(c,s,side*(p.half+bench/2),bench,depth(l)+2,reach,-kerb,{surface:true})
   if(!covered&&s>4&&s<c.length-4)solid(c,s,side*(p.half+.2),.4,.9,6.2,.9,{parapet:true})
  }
  if(covered){
   const parts=Math.ceil(2*p.half/8),w=2*p.half/parts
   for(let i=0;i<parts;i++)solid(c,s,-p.half+w*(i+.5),w+.05,roof,reach,-kerb,{surface:true})
  }
 }
 for(const c of corridors){
  const p=c.point(c.portal+.2)
  solid(c,c.portal+.2,0,2*p.half,.9,.4,.9,{parapet:true})
  if(c.climbs){solid(c,c.exit-.2,0,2*c.point(c.exit).half,.9,.4,.9,{parapet:true});continue}
  // The underpass leaves the map here, so it ends at a wall.
  let s=c.length
  while(max(abs(c.point(s).x),abs(c.point(s).z))>limit-4)s--
  solid(c,s,0,2*c.point(s).half,deepest-roof+.4,.8,-roof,{parapet:true})
 }
 // Level of traffic: bits as for under.
 const road=(x,z,bits=0)=>bits?under(x,z,bits)-kerb:surface(x,z)-kerb+api.raise(x,z)
 const api={street,data,step,annex,outside,elevation,surface,under,zone,corridors,depth,solids,roof,bench,kerb,road,raise:()=>0,rough:()=>0,follow(body){car=body}}
 return api
}
