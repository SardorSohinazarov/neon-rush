// Selected model only. Asset packs are scripts so index.html works under file:// too.
function buildRoadCar(T,car,wheels,panels,profile){
 const gentra=profile===profiles.gentra,cobalt=profile===profiles.cobalt,rs=profile===profiles.agera
 const suv=profile===profiles.g63,loader=new T.TextureLoader()
 const eye=gentra?[-.35,1.145,.139]:cobalt?[-.298,1.179,-.1]:rs?[-.319,.873,.105]:suv?[-.395,1.59,.19]:[-.38,1.174,-.045]
 const textures={}
 for(const [i,data] of Object.entries(vehicleAsset.textures)){
  const map=loader.load('data:image/webp;base64,'+data)
  map.flipY=false;map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace
  if(rs&&i==='0')map.repeat.set(128,-128)
  textures[i]=map
 }
 const mats=vehicleAsset.materials.map(({t,color,metal,rough,blend},i)=>{
  const glass=gentra?i===23||i===38:cobalt?i===9:rs?i===1:suv?i===26:i===29,paint=gentra?i===13:rs?i===2:suv?i===23:i===8
  const material=new T.MeshStandardMaterial({color:new T.Color(...color),map:textures[t]||null,
   metalness:Math.min(.46,metal),roughness:Math.max(.18,rough),side:T.DoubleSide,
   transparent:glass||blend,opacity:glass?.27:blend?.75:1,depthWrite:!glass&&!blend})
  if(gentra&&(i===27||i===29))material.userData.stopLight=true
  if(gentra&&(i===28||i===33))material.opacity=.31
  if(cobalt&&(i===7||i===12))material.userData.stopLight=true
  if(paint){material.userData.bodyPaint=true;material.roughness=.2;material.metalness=.24}
  if(rs){
   if(paint){
    material.map.repeat.set(-128,128)
    material.metalness=.36
   }
   if(i===11){material.transparent=false;material.alphaTest=.45;material.depthWrite=true}
   if(i===8)material.opacity=.24
   if(i===13||i===7)material.userData.stopLight=true
   if(i===14){material.emissiveMap=material.map;material.emissive.setHex(0xc4dfff)}
   if(glass)material.map=null
  }
  if(glass)material.color.setHex(0x344051)
  return material
 })
 if(gentra){
  mats[13].roughness=.17
  mats[9].metalness=.74
  mats[9].roughness=.21
  mats[33].opacity=.17
  mats[28].opacity=.46
  mats[24].emissive.setHex(0x484e57)
  const chrome=new T.MeshStandardMaterial({color:0xdce1e7,metalness:.65,roughness:.22})
  const gold=new T.MeshStandardMaterial({color:0xefad20,metalness:.38,roughness:.26})
  const dark=new T.MeshStandardMaterial({color:0x131519,roughness:.54})
  function trim(material,x,y,z,w,h,d,angle=0){
   const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),material)
   mesh.position.set(x,y,z)
   mesh.rotation.x=angle
   car.add(mesh);panels.push(mesh)
  }
  // Follow the rake of the grille with short, swept chrome bars.
  for(const [y,z,width] of [[.56,-2.12,.64],[.62,-2.076,.72],[.686,-2.032,.78]]){
   for(let j=-4;j<=4;j++){
    const x=j*width/9
    trim(chrome,x,y,z+.47*x*x,width/9+.002,.013,.012,.55)
    panels.at(-1).rotation.y=-.94*x
   }
  }
  function badge(y,z,side){
   for(const [mat,pad,offset] of [[chrome,.009,0],[gold,0,.005]]){
    trim(mat,0,y,z+side*offset,.142+pad,.023+pad,.008)
    trim(mat,0,y,z+side*(offset+.001),.058+pad,.052+pad,.009)
   }
  }
  badge(.621,-2.09,-1)
  badge(.873,2.241,1)
  for(const [y,z] of [[.417,-2.171],[.71,2.227]]){
   trim(dark,0,y,z,.524,.119,.016)
   trim(chrome,0,y,z+Math.sign(z)*.009,.498,.096,.003)
  }
 }
 const cabin=new T.Group(),wheel=new T.Group(),column=new T.Group()
 car.add(cabin,column);column.add(wheel)
 column.position.set(...(gentra?[-.35,.769,-.396]:cobalt?[-.298,.822,-.673]:rs?[-.319,.648,-.465]:suv?[-.395,1.296,-.322]:[-.38,.894,-.60]))
 column.rotation.x=suv?-.41:-.33
 const parents={body:car,steering:wheel,left:cabin,right:cabin,rear:cabin}
 if(rs){
  const wing=new T.Group()
  wing.position.set(0,.85,1.88)
  car.add(wing)
  parents.wing=car.userData.wing=wing
 }
 const mirrors=[]
 for(const s of [-1,1])for(const d of [-1,1]){
  const i=wheels.length,pivot=new T.Group(),rim=new T.Group(),radius=d<0?profile.frontRadius:profile.rearRadius
  pivot.position.set(s*profile.halfTrack,radius,d*profile.wheelbase/2)
  car.add(pivot);pivot.add(rim)
  wheels.push({pivot,wheel:rim,radius})
  parents['wheel'+i]=rim;parents['caliper'+i]=pivot
 }
 const unpack=(s,Type)=>new Type(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer)
 for(const part of vehicleAsset.meshes){
  const {parent,m,wide}=part,geo=new T.BufferGeometry(),a=unpack(part.v,Int16Array)
  for(const [key,start,count,scale] of [['position',0,3,10000],['normal',3,3,32767],['uv',6,2,4096]]){
   const values=new Float32Array(a.length/8*count)
   for(let j=0;j<values.length;j++)values[j]=a[Math.floor(j/count)*8+start+j%count]/scale
   geo.setAttribute(key,new T.BufferAttribute(values,count))
  }
  geo.setIndex(new T.BufferAttribute(unpack(part.ix,wide?Uint32Array:Uint16Array),1))
  const mesh=new T.Mesh(geo,parent==='body'?mats[m].clone():mats[m])
  mesh.castShadow=!mesh.material.transparent;mesh.receiveShadow=true
  parents[parent].add(mesh)
  if(parents[parent]===cabin){
   geo.computeBoundingBox()
   const box=geo.boundingBox,size=box.getSize(new T.Vector3()),uv=geo.attributes.uv,pos=geo.attributes.position
   for(let i=0;i<pos.count;i++)uv.setXY(i,(pos.getX(i)-box.min.x)/size.x,(pos.getY(i)-box.min.y)/size.y)
   const target=new T.WebGLRenderTarget(256,Math.round(256*size.y/size.x))
   target.texture.wrapS=T.RepeatWrapping;target.texture.repeat.x=-1;target.texture.offset.x=1
   mesh.material=new T.MeshBasicMaterial({map:target.texture,toneMapped:false,side:T.DoubleSide})
   mesh.castShadow=false
   const sign=parent==='rear'?0:parent==='left'?-1:1
   mirrors.push({target,camera:new T.PerspectiveCamera(sign?21:16,size.x/size.y,.1,400),
    eye:new T.Vector3(sign*1.12,box.max.y,sign?box.max.z:2.65),yaw:sign*.17,pitch:-.08})
  }else if(parent==='body')panels.push(mesh)
  else if(parent==='wing')geo.translate(0,-.85,-1.88)
  else if(parent==='steering'){
   // Unwind the donor column tilt before applying the Gentra's steering axis.
   if(gentra)geo.translate(.395,-1.296,.322).rotateX(.41).scale(.93,.93,.93)
   else geo.translate(-column.position.x,-column.position.y,-column.position.z).rotateX(-column.rotation.x)
  }
  else{
   const i=Number(parent.slice(-1)),p=wheels[i].pivot.position
   if(rs){
    const radius=i%2 ? .356 : .334
    geo.translate(-p.x,-radius,-p.z)
    geo.scale(1,p.y/radius,p.y/radius)
    part.v=part.ix=null
    continue
   }
   if(gentra||cobalt){geo.translate(-p.x,-p.y,-p.z);part.v=part.ix=null;continue}
   geo.translate(-p.x,suv?-.397:-.3405,suv?(i%2?-1.441:1.442):-(i%2?1.412:-1.418)-(i<2?.006:-.006))
   const fit=p.y/(suv?.3965:.343)
   geo.scale(1,fit,fit)
  }
  part.v=part.ix=null
 }

const windowMesh=panels.filter(o=>o.material.map===null&&o.material.opacity===.27)
 const tail=panels.filter(o=>rs||gentra||cobalt?o.material.userData.stopLight:o.material.color.r>.3&&o.material.color.g<.13)
 const screen=document.createElement('canvas')
 screen.width=512;screen.height=220;screen.getContext('2d').scale(.5,.5)
 const screenTexture=new T.CanvasTexture(screen)
 screenTexture.colorSpace=T.SRGBColorSpace
 function panel(w,h,map,x,y,z){
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false}))
  mesh.position.set(x,y,z);(map===screenTexture?car:cabin).add(mesh);return mesh
 }
 if(rs||gentra||cobalt){
  if(gentra){
   // Recessed instrument faces, immediately ahead of the original static dials.
   const cluster=panel(.257,.111,screenTexture,-.352,.932,-.631)
   cluster.material.transparent=true
   cluster.material.alphaTest=.1
   cluster.material.depthWrite=false

  }
  else if(cobalt)panel(.225,.098,screenTexture,-.298,.908,-.811).rotation.x=-.25
  else panel(.202,.087,screenTexture,-.319,.702,-.568).rotation.x=-.25
  const target=new T.WebGLRenderTarget(320,gentra?92:80)
  target.texture.wrapS=T.RepeatWrapping;target.texture.repeat.x=-1;target.texture.offset.x=1
  if(gentra)panel(.229,.064,target.texture,0,1.255,-.232).rotation.y=-.032
  else panel(.195,.049,target.texture,0,cobalt?1.29:1.015,cobalt?-.61:-.405).rotation.y=-.32
  mirrors.push({target,camera:new T.PerspectiveCamera(15,320/target.height,.1,400),eye:new T.Vector3(0,1,2.4),yaw:0,pitch:-.04})
 }else panel(.255,.11,screenTexture,...(suv?[-.395,1.335,-.514]:[-.38,.952,-.728])).rotation.x=-.25
 // Keep lighting independent of the interior-only mirror group.
 const cabinLight=new T.PointLight(0x88eaff,0,suv?1.45:1.12,2)
 cabinLight.position.set(0,eye[1]+.025,eye[2]-.28)
 car.add(cabinLight)
 const mask=document.createElement('canvas')
 mask.width=128;mask.height=256
 const ctx=mask.getContext('2d')
 ctx.filter='blur(10px)';ctx.fillRect(12,16,104,224)
 const shadow=new T.Mesh(new T.PlaneGeometry(2.3,5.1),new T.MeshBasicMaterial({map:new T.CanvasTexture(mask),color:0,transparent:true,opacity:.64,depthWrite:false}))
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.016;car.add(shadow)
 return {eye,shadow,interior:{cabinLight,cabin,wheel,screen,screenTexture,mirrors,side:[]},
  seat(inside){cabin.visible=inside;for(const mesh of windowMesh)mesh.visible=!inside},
  brake(active){for(const mesh of tail)mesh.material.emissive.setHex(active?0xff1305:0x400000)}
 }
}
