// A large triangle list cut into square cells, so that what lies behind the camera is not drawn.
// data: name -> [array, item size], unindexed. Cells further than `far` metres are left out.
// Every `piece` corners in a row stay together, and placed(number, mesh, first corner) tells where they went.
function tashkentCells(T,parent,data,material,{cell=440,far=0,order=0,receiveShadow=false,piece=3,placed}={}){
 const p=data.position[0],cells=new Map()
 for(let i=0;i<p.length;i+=3*piece){
  // Everything outside the map belongs to its outermost cells.
  const k=[0,2].map(a=>{const v=Math.max(-659,Math.min(659,(p[i+a]+p[i+a+3]+p[i+a+6])/3));return Math.floor((v+660)/cell)}).join()
  if(!cells.has(k))cells.set(k,[])
  cells.get(k).push(i/3)
 }
 for(const faces of cells.values()){
  const geometry=new T.BufferGeometry()
  for(const [name,[list,size]] of Object.entries(data)){
   const out=new Float32Array(faces.length*piece*size)
   faces.forEach((v,n)=>{for(let j=0;j<piece*size;j++)out[n*piece*size+j]=list[v*size+j]})
   geometry.setAttribute(name,new T.BufferAttribute(out,size))
  }
  const mesh=new T.Mesh(geometry,material)
  mesh.renderOrder=order;mesh.receiveShadow=receiveShadow
  if(placed)faces.forEach((v,n)=>placed(v/piece,mesh,n*piece))
  if(far)parent.add(tashkentLevels(T,[[mesh,0],[new T.Object3D(),far]]))
  else parent.add(mesh)
 }
}
// Gives back the memory of large meshes that never change, once the graphics card has its own copy.
// The bounds are worked out first: later nothing can read the points any more.
function tashkentRelease(T,meshes){
 const seen=new Set()
 for(const o of meshes){
  const g=o.geometry
  if(!g)continue
  if(!g.boundingSphere)g.computeBoundingSphere()
  if(o.isInstancedMesh&&o.frustumCulled&&!o.boundingSphere)o.computeBoundingSphere()
  for(const a of [...Object.values(g.attributes),g.index,o.instanceMatrix,o.instanceColor])
   if(a?.isBufferAttribute&&!a.isInterleavedBufferAttribute&&a.usage===T.StaticDrawUsage&&a.array.byteLength>32768)seen.add(a)
 }
 for(const a of seen)a.array=new a.array.constructor(0)
}
// Picks one of several versions by distance from the edge of the first one.
function tashkentLevels(T,versions){
 const lod=new T.LOD(),box=new T.Box3().setFromObject(versions[0][0]),centre=box.getCenter(new T.Vector3()),reach=box.getSize(new T.Vector3()).length()/2
 lod.position.copy(centre)
 for(const [object,from] of versions){object.position.sub(centre);lod.addLevel(object,from&&from+reach,from?.04:0)}
 return lod
}

// Parts shared by the detailed buildings of the Tashkent City map.
// All facades live in one layered texture, so a building costs a few draw calls however many
// kinds of wall it has. Alpha holds the glass: 1 mirrors the sky, 0 is a matt wall.
function createBuildingKit({T,scene,renderer,small=false}){
 // Most phones cannot read packed blocks and keep plain pixels.
 const packed=renderer.extensions.has('WEBGL_compressed_texture_s3tc')
 const size=small?256:512,layers=[],keys=new Map(),uniform={value:null}
 let seed=51
 const random=()=>(seed=seed*16807%2147483647)/2147483647
 const material=new T.MeshStandardMaterial({vertexColors:true,envMapIntensity:1.5})
 material.onBeforeCompile=s=>{
  s.uniforms.facades=uniform
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 tile;varying vec3 vTile;').replace('#include <begin_vertex>','#include <begin_vertex>\nvTile=tile;')
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nprecision highp sampler2DArray;\nuniform sampler2DArray facades;varying vec3 vTile;')
   .replace('#include <map_fragment>','vec4 facade=texture(facades,vec3(vTile.xy,floor(vTile.z+.5)));diffuseColor.rgb*=pow(facade.rgb,vec3(2.2));')
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.86,.13,facade.a);')
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=.7*facade.a;')
 }
 // Paints one layer. Coordinates are metres, y upwards.
 function layer(key,w,h,paint){
  if(keys.has(key))return keys.get(key)
  const make=()=>{
   const c=document.createElement('canvas')
   c.width=c.height=size
   const g=c.getContext('2d',{willReadFrequently:true})
   g.setTransform(size/w,0,0,-size/h,0,size)
   return g
  }
  const a=make(),b=make()
  const rect=(g,c,x,y,rw,rh)=>{g.fillStyle=c;g.fillRect(x,y,rw,rh)}
  rect(a,'#fff',0,0,w,h);rect(b,'#000',0,0,w,h)
  paint({
   a,b,random,
   wall(x,y,rw,rh,c){rect(a,c,x,y,rw,rh);rect(b,'#000',x,y,rw,rh)},
   glass(x,y,rw,rh,c='#b4cde0',vary=.4,blinds=.12){
    rect(a,c,x,y,rw,rh)
    rect(a,'rgba(8,18,30,'+(random()*vary).toFixed(2)+')',x,y,rw,rh)
    if(random()<blinds)rect(a,'rgba(225,222,210,.45)',x,y+rh*.35,rw,rh*.65)
    // Shade under the lintel gives the opening its depth.
    rect(a,'rgba(5,10,16,.55)',x,y+rh-.22,rw,.22)
    rect(b,'#fff',x,y,rw,rh)
   }
  },w,h)
  // Whole pixels at a time, alpha in the top byte.
  const words=g=>new Uint32Array(g.getImageData(0,0,size,size).data.buffer),colour=words(a),gloss=words(b)
  // The first row of a data texture is its bottom.
  const data=new Uint32Array(size*size)
  for(let y=0,i=0;y<size;y++)for(let x=0,j=(size-1-y)*size;x<size;x++,i++,j++)data[i]=colour[j]&0xffffff|gloss[j]<<24
  // Smaller copies are averaged here: drivers were seen to corrupt the mipmaps they generate
  // for layered textures.
  const chain=[data]
  for(let n=size/2;n>=1;n/=2){
   const from=chain[chain.length-1],to=new Uint32Array(n*n),row=n*2,half=0xff00ff
   // Two channels in one sum: each has 16 bits of room.
   for(let y=0,i=0;y<n;y++)for(let x=0,j=y*2*row;x<n;x++,i++,j+=2){
    const p=from[j],q=from[j+1],r=from[j+row],s=from[j+row+1]
    to[i]=(p&half)+(q&half)+(r&half)+(s&half)+0x20002>>>2&half|((p>>>8&half)+(q>>>8&half)+(r>>>8&half)+(s>>>8&half)+0x20002>>>2&half)<<8
   }
   chain.push(to)
  }
  keys.set(key,layers.push(chain.map((level,k)=>new Uint8Array((packed?tashkentPack(level,size>>k):level).buffer)))-1)
  return layers.length-1
 }
 const blank=layer('blank',1,1,()=>{})
 const cube=new T.BoxGeometry(),cubeMaterial=new T.MeshStandardMaterial({roughness:.8})
 // tashkent-ground.js lets these throw shade on the ground.
 material.userData.shades=cubeMaterial.userData.shades=true
 const corners={
  s:(x0,x1,z0,z1)=>[x0,z1,x1,z1,0,1],n:(x0,x1,z0,z1)=>[x1,z0,x0,z0,0,-1],
  e:(x0,x1,z0,z1)=>[x1,z1,x1,z0,1,0],w:(x0,x1,z0,z1)=>[x0,z0,x0,z1,-1,0]
 }
 const length=(side,[x0,x1,z0,z1])=>side==='s'||side==='n'?x1-x0:z1-z0
 // Pier and window widths across a wall, stretched to fit it.
 const fit=(spec,w)=>{const k=w/spec.reduce((s,q)=>s+q[1],0);let x=0;return spec.map(([type,q])=>{const r=[type,x,q*k];x+=q*k;return r})}

 // One building in its own axes: x east, z south, y up, turned by yaw.
 // styles: name -> {h: height of the repeat, paint: options => (p,w,h) => ...}
 function building({name,x,y,z,yaw,styles}){
  const root=new T.Group(),trim=[],position=[],normal=[],tile=[],tint=[],white=new T.Color(1,1,1)
  root.name=name
  root.position.set(x,y,z)
  root.rotation.y=yaw
  function vertex(p,n,u,v,l,c=white){position.push(p[0],p[1],p[2]);normal.push(n[0],n[1],n[2]);tile.push(u,v,l);tint.push(c.r,c.g,c.b)}
  // Layer and number of repeats for a wall w metres wide.
  function wall([style,options={}],w){
   const n=w>32?Math.ceil(w/30):1,s=styles[style],each=w/n
   return {n,h:s.h,layer:layer(name+style+JSON.stringify(options)+Math.round(each*2),each,s.h,s.paint(options))}
  }
  // Four corners, anticlockwise as seen from outside: bottom left, bottom right, top right, top left.
  function quad(a,b,c,d,{uv,layer:l=blank,colour,normals}={}){
   let n=normals
   if(!n){
    const u=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],v=[d[0]-b[0],d[1]-b[1],d[2]-b[2]]
    const m=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],k=Math.hypot(...m)||1
    n=Array(4).fill(m.map(q=>q/k))
   }
   const t=uv||[[0,0],[1,0],[1,1],[0,1]],q=[a,b,c,d],col=colour===undefined?white:new T.Color(colour)
   for(const i of [0,1,2,0,2,3])vertex(q[i],n[i],t[i][0],t[i][1],l,col)
  }
  function face(side,box,lo,hi,style){
   const [ax,az,bx,bz,nx,nz]=corners[side](...box),m=wall(style,Math.hypot(bx-ax,bz-az)),v=(hi-lo)/m.h
   quad([ax,lo,az],[bx,lo,bz],[bx,hi,bz],[ax,hi,az],{uv:[[0,0],[m.n,0],[m.n,v],[0,v]],layer:m.layer,normals:Array(4).fill([nx,0,nz])})
  }
  const roof=()=>layer('roof',20,20,p=>{
   p.wall(0,0,20,20,'#7b7d7e')
   for(let i=0;i<10;i++){const c=119+random()*9|0;p.wall(i*2,0,2,20,'rgb('+c+','+c+','+(c+1)+')');p.wall(i*2,0,.07,20,'#6a6c6d');p.wall(i*2,random()*20,2,.07,'#6e7071')}
   for(let i=0;i<26;i++)p.wall(random()*18,random()*18,.6+random()*2.6,.5+random()*2,'rgba('+(random()<.5?'255,250,240':'30,28,26')+',.05)')
  })
  function flat([x0,x1,z0,z1],h,up=true,colour){
   const uv=[[x0,z1],[x1,z1],[x1,z0],[x0,z0]].map(q=>q.map(v=>v/20))
   const l=up&&colour===undefined?roof():blank,c=colour??(up?undefined:0xc4c8ca)
   if(up)quad([x0,h,z1],[x1,h,z1],[x1,h,z0],[x0,h,z0],{uv,layer:l,colour:c})
   else quad([x0,h,z0],[x1,h,z0],[x1,h,z1],[x0,h,z1],{colour:c})
  }
  const block=(x,y,z,w,h,d,colour,turn=0)=>trim.push([x,y,z,w,h,d,colour,turn])
  // Box with one style per side (any = the rest), a roof, and a soffit where it overhangs.
  function volume(box,lo,hi,sides,{soffit=false,parapet}={}){
   for(const s of 'senw')if(sides[s]||sides.any)face(s,box,lo,hi,sides[s]||sides.any)
   flat(box,hi)
   if(soffit)flat(box,lo,false)
   if(parapet!==undefined){
    const [x0,x1,z0,z1]=box
    for(const z of [z0,z1])block((x0+x1)/2,hi+.4,z,x1-x0+.5,1.5,.5,parapet)
    for(const x of [x0,x1])block(x,hi+.4,(z0+z1)/2,.5,1.5,z1-z0+.5,parapet)
   }
  }
  // Box standing on a wall: along is metres from its left edge.
  function onWall(side,box,along,y,w,h,d,colour){
   const [ax,az,bx,bz,nx,nz]=corners[side](...box),l=Math.hypot(bx-ax,bz-az)
   block(ax+(bx-ax)*along/l+nx*d/2,y,az+(bz-az)*along/l+nz*d/2,nx?d:w,h,nx?w:d,colour)
  }
  function piers(side,box,lo,hi,spec,depth,colour){
   for(const [type,x,q] of fit(spec,length(side,box)))if(type==='p')onWall(side,box,x+q/2,(lo+hi)/2,q,hi-lo,depth,colour)
  }
  function ledges(side,box,lo,hi,step,h,depth,colour){
   const w=length(side,box)
   for(let y=lo;y<hi-1;y+=step)onWall(side,box,w/2,y+h/2,w+(depth>.3?.3:0),h,depth,colour)
  }
  // --- Curved walls. A path is a list of {x,z,nx,nz,s}, s being metres along it, running
  // left to right for someone looking at the wall from outside.
  function rounded(hx,hz,r,cx=0,cz=0,steps=8,straight=1){
   const out=[],put=(x,z,nx,nz)=>out.push({x:cx+x,z:cz+z,nx,nz,s:0})
   const run=(x0,z0,x1,z1,nx,nz)=>{for(let i=1;i<straight;i++)put(x0+(x1-x0)*i/straight,z0+(z1-z0)*i/straight,nx,nz)}
   const bend=(x,z,from)=>{for(let i=0;i<=steps;i++){const a=from-i/steps*Math.PI/2,c=Math.cos(a),n=Math.sin(a);put(x+c*r,z+n*r,c,n)}}
   const X=hx-r,Z=hz-r
   bend(-X,Z,Math.PI);run(-X,hz,X,hz,0,1)
   bend(X,Z,Math.PI/2);run(hx,Z,hx,-Z,1,0)
   bend(X,-Z,0);run(X,-hz,-X,-hz,0,-1)
   bend(-X,-Z,-Math.PI/2);run(-hx,-Z,-hx,Z,-1,0)
   out.push({...out[0]})
   for(let i=1;i<out.length;i++)out[i].s=out[i-1].s+Math.hypot(out[i].x-out[i-1].x,out[i].z-out[i-1].z)
   return out
  }
  // Wall along a path; lo and hi are heights or functions of the path point.
  function curve(path,lo,hi,style,colour,out=0){
   const w=path[path.length-1].s,m=style?wall(style,w):null,at=(f,p)=>typeof f==='function'?f(p):f
   for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],p=(q,y)=>[q.x+q.nx*out,y,q.z+q.nz*out],l=[at(lo,a),at(lo,b),at(hi,b),at(hi,a)]
    if(l[2]-l[1]<.01&&l[3]-l[0]<.01)continue
    const uv=m&&[[a,l[0]],[b,l[1]],[b,l[2]],[a,l[3]]].map(([q,y])=>[q.s/w*m.n,y/m.h]),na=[a.nx,0,a.nz],nb=[b.nx,0,b.nz]
    quad(p(a,l[0]),p(b,l[1]),p(b,l[2]),p(a,l[3]),{uv:uv||undefined,layer:m?m.layer:blank,colour,normals:[na,nb,nb,na]})
   }
  }
  // Horizontal ledge following a path, standing out by depth.
  function band(path,y,h,depth,colour){
   const at=typeof y==='function'?y:()=>y
   curve(path,p=>at(p),p=>at(p)+h,null,colour,depth)
   for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],p=(q,o,k)=>[q.x+q.nx*o,at(q)+k,q.z+q.nz*o]
    quad(p(a,depth,h),p(b,depth,h),p(b,0,h),p(a,0,h),{colour})
    quad(p(a,0,0),p(b,0,0),p(b,depth,0),p(a,depth,0),{colour})
   }
  }
  // Level cap over a convex path.
  function cap(path,y,colour){
   const cx=path.reduce((s,p)=>s+p.x,0)/path.length,cz=path.reduce((s,p)=>s+p.z,0)/path.length,c=new T.Color(colour)
   for(let i=1;i<path.length;i++)for(const q of [path[i-1],path[i],{x:cx,z:cz}])vertex([q.x,y,q.z],[0,1,0],0,0,blank,c)
  }
  // Lettering on a wall that faces the given side, or a turn about y; x,z is its middle. Instead of white text it
  // can be a function that draws in colour on a 1024 by 256 canvas.
  function sign(text,x,y,z,height,side,font='600 200px Georgia,serif'){
   const c=document.createElement('canvas'),g=c.getContext('2d')
   c.width=1024;c.height=256
   g.font=font;g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle'
   if(typeof text==='function')text(g)
   else g.fillText(text,512,136)
   const map=new T.CanvasTexture(c)
   map.colorSpace=T.SRGBColorSpace
   const m=new T.Mesh(new T.PlaneGeometry(height*4,height),new T.MeshBasicMaterial({map,transparent:true,alphaTest:.35}))
   m.position.set(x,y,z)
   m.rotation.y=typeof side==='number'?side:{s:0,e:Math.PI/2,n:Math.PI,w:-Math.PI/2}[side]
   root.add(m)
  }
  // Notes what draw() adds, so that it can later be taken out of the mesh: mesh is known after finish().
  const whole={mesh:null}
  function apart(draw){
   const from=position.length,cut=list=>new Float32Array(list.slice(from))
   draw()
   return {from:whole,start:from/3,count:(position.length-from)/3,data:{position:cut(position),normal:cut(normal),tile:cut(tile),color:cut(tint)}}
  }
  function finish(){
   const g=new T.BufferGeometry()
   for(const [k,v] of [['position',position],['normal',normal],['tile',tile],['color',tint]])g.setAttribute(k,new T.Float32BufferAttribute(v,3))
   root.add(whole.mesh=new T.Mesh(g,material))
   if(trim.length){
    const boxes=new T.InstancedMesh(cube,cubeMaterial,trim.length),pose=new T.Object3D(),colour=new T.Color()
    trim.forEach(([x,y,z,w,h,d,c,turn],i)=>{
     pose.position.set(x,y,z);pose.rotation.y=turn;pose.scale.set(w,h,d);pose.updateMatrix()
     boxes.setMatrixAt(i,pose.matrix);boxes.setColorAt(i,colour.setHex(c))
    })
    root.add(boxes)
   }
   scene.add(root)
  }
  return {root,random,fit,length,quad,wall,face,flat,block,volume,onWall,piers,ledges,rounded,curve,band,cap,sign,apart,finish}
 }
 // Uploads the facades once every building is in place.
 function finish(){
  const mipmaps=layers[0].map((level,k)=>{
   const data=new Uint8Array(level.length*layers.length)
   // The single layers go as soon as they are copied, or all of them would be in memory twice.
   layers.forEach((chain,i)=>{data.set(chain[k],i*level.length);chain[k]=null})
   return {data,width:size>>k,height:size>>k}
  })
  // The one array texture of Three.js that takes ready mipmaps, packed or plain.
  const t=new T.CompressedArrayTexture(mipmaps,size,size,layers.length,packed?T.RGBA_S3TC_DXT5_Format:T.RGBAFormat,T.UnsignedByteType)
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
  t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
  t.needsUpdate=true
  // The graphics card has its own copy from then on.
  t.onUpdate=()=>{for(const level of t.mipmaps)level.data=null;t.onUpdate=null}
  uniform.value=t
  layers.length=0
 }
 // Solid base for physics, in slices because the camera test ignores rotation.
 function solid(buildings,{x,y,z,w,h,d,yaw,parts}){
  const wide=w/parts
  for(let i=0;i<parts;i++){
   const o=(i-(parts-1)/2)*wide
   buildings.push({x:x+o*Math.cos(yaw),z:z-o*Math.sin(yaw),y,w:wide,h,d,angle:yaw})
  }
 }
 return {building,finish,solid}
}
