function buildCity(T,scene,limit,terrain){
 const {roads,paths,park,water}=cityData
 const curbHeight=buildCurbs(T,scene,roads,limit,terrain.elevation)
 const size=2*limit
 function draw(res,mini){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=res
  const c=canvas.getContext('2d')
  c.scale(res/size,res/size)
  c.translate(limit,limit)
  c.fillStyle=mini?'#172338':'#53665b'
  c.fillRect(-limit,-limit,size,size)
  function line(p,w,color){
   c.beginPath()
   for(const [x,z] of p)c.lineTo(x,z)
   if(w){c.strokeStyle=color;c.lineWidth=w;c.stroke()}
   else{c.fillStyle=color;c.fill()}
  }
  line(park,0,'#36845e')
  for(const p of water)line(p,0,'#278aac')
  c.lineCap=c.lineJoin='round'
  if(!mini)for(const [w,p] of paths)line(p,w,'#cfba98')
  for(const [w,,,p] of roads)line(p,w+2,mini?'#617589':'#adaba4')
  for(const [w,n,,p] of roads)line(p,w,mini?(n>1?'#e5efff':'#617589'):'#363946')
  if(!mini){
   c.lineCap='butt'
   for(const [w,n,one,p] of roads){
    for(let j=1;j<n;j++){
     const center=!one&&j*2===n
     c.setLineDash(center?[]:[3,5])
     const offset=w*(j/n-.5)
     const stripe=p.map(([x,z],i)=>{
      const a=p[i-1]||p[i],b=p[i+1]||p[i]
      const dx=b[0]-a[0],dz=b[1]-a[1],k=offset/(Math.hypot(dx,dz)||1)
      return [x-dz*k,z+dx*k]
     })
     line(stripe,.24,center?'#ffca63':'#f0ede4')
    }
   }
   c.setLineDash([])
  }
  return canvas
 }
 const tex=new T.CanvasTexture(draw(touchDevice?2048:4096,false))
 tex.colorSpace=T.SRGBColorSpace
 tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
 const ground=new T.Mesh(terrain.geometry(T),new T.MeshBasicMaterial({map:tex}))
 ground.rotation.x=-Math.PI/2
 scene.add(ground)

 const hud=document.createElement('div'),map=draw(384,true)
 hud.style.cssText='position:fixed;left:3vw;top:24%;width:clamp(86px,17vh,170px);pointer-events:none;z-index:2'
 map.style.cssText='display:block;width:100%;border-radius:12px;opacity:.92'
 const arrow=document.createElement('div')
 arrow.style.cssText='position:absolute;width:13px;height:17px;background:#ff4971;clip-path:polygon(50% 0,100% 100%,50% 75%,0 100%)'
 hud.append(map,arrow)
 document.body.append(hud)
 const credit=document.createElement('a')
 credit.href='https://www.openstreetmap.org/copyright'
 credit.target='_blank'
 credit.rel='noopener'
 credit.textContent='© OpenStreetMap contributors'
 credit.style.cssText='position:fixed;bottom:2px;right:2px;font:10px Arial;color:white;background:#111a;z-index:3;white-space:nowrap'
 document.body.append(credit)
 function updateCityMap(x,z,yaw,parked){
  hud.hidden=parked
  if(parked)return
  arrow.style.left=(50+100*x/size)+'%'
  arrow.style.top=(50+100*z/size)+'%'
  arrow.style.transform='translate(-50%,-50%) rotate('+(-yaw)+'rad)'
 }
 return {updateCityMap,curbHeight}
}


// Round-ended road strips match the canvas strokes. Only their exposed
// perimeter gets kerbs, so junctions stay clear.
function buildCurbs(T,scene,roads,limit,elevation){
 const grid=new Map(),segments=[],blocks=[]
 const cell=x=>Math.floor(x/16)
 const key=(i,j)=>i*4096+j
 for(const [width,,,points] of roads){
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[u,v]=points[i]
   const dx=u-x,dz=v-z,len=Math.hypot(dx,dz)
   if(!len)continue
   const r=width/2+.12,pad=r+1
   const s={x,z,dx,dz,len,r}
   segments.push(s)
   for(let a=cell(Math.min(x,u)-pad);a<=cell(Math.max(x,u)+pad);a++)
    for(let b=cell(Math.min(z,v)-pad);b<=cell(Math.max(z,v)+pad);b++){
     const k=key(a,b)
     if(!grid.has(k))grid.set(k,[])
     grid.get(k).push(s)
    }
  }
 }
 function edge(x,z){
  let d=Infinity
  const nearby=grid.get(key(cell(x),cell(z)))
  if(nearby)for(const s of nearby){
   const a=x-s.x,b=z-s.z
   const t=Math.max(0,Math.min(1,(a*s.dx+b*s.dz)/(s.len*s.len)))
   d=Math.min(d,Math.hypot(a-t*s.dx,b-t*s.dz)-s.r)
  }
  return d
 }
 const seen=new Set()
 function trace(length,point){
  const n=Math.ceil(length/.22)
  let start=null
  for(let i=0;i<=n;i++){
   const [x,z]=point(i/n)
   const clear=Math.max(Math.abs(x),Math.abs(z))<limit&&edge(x,z)>-.002
   if(clear&&!start)start=[x,z,i]
   if(start&&(!clear||i===n||(i-start[2])*length/n>=1)){
    const [a,b]=start
    const len=Math.hypot(x-a,z-b)
    if(len>.05)blocks.push([(a+x)/2,(b+z)/2,len,Math.atan2(b-z,x-a)])
    start=clear?[x,z,i]:null
   }
  }
 }
 for(const {x,z,dx,dz,len,r} of segments){
  for(const side of [-1,1]){
   trace(len,t=>[x+t*dx-side*r*dz/len,z+t*dz+side*r*dx/len])
  }
  for(const [a,b] of [[x,z],[x+dx,z+dz]]){
   const id=[a,b,r].join()
   if(seen.has(id))continue
   seen.add(id)
   trace(2*Math.PI*r,t=>[a+r*Math.cos(2*Math.PI*t),b+r*Math.sin(2*Math.PI*t)])
  }
 }
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),blocks.length)
 const obj=new T.Object3D(),color=new T.Color()
 blocks.forEach(([x,z,len,angle],i)=>{
  obj.position.set(x,elevation(x,z)+.07,z)
  obj.scale.set(len-.008,.14,.24)
  const dx=Math.cos(angle)*len/2,dz=-Math.sin(angle)*len/2
  const rise=elevation(x+dx,z+dz)-elevation(x-dx,z-dz)
  obj.rotation.set(0,angle,Math.atan2(rise,len),'YXZ')
  obj.updateMatrix()
  mesh.setMatrixAt(i,obj.matrix)
  mesh.setColorAt(i,color.setHex(i%2?0x454752:0xf3efe3))
 })
 scene.add(mesh)
 // Smooth the tyre contact over the width of its footprint.
 return (x,z)=>.14*Math.max(0,Math.min(1,(.25-Math.abs(edge(x,z)))/.16))
}
