// Koenigsegg Agera RS by RongstadJ (CC BY 4.0). See README for attribution.
function installAgera(T,car,wheels,panels,interior){
 const shell=new T.Group(),wing=new T.Group()
 const env=panels.find(m=>m.material.envMap)?.material.envMap
 const cockpitBody=panels.slice()
 const originalWing=car.userData.wing
 originalWing.removeFromParent()
 car.add(shell)
 shell.add(wing)
 wing.position.set(0,1,1.89)
 car.userData.wing=wing
 const loader=new T.TextureLoader()
 const tail=[]
 for(const w of wheels){
  const {pivot}=w
  w.radius=pivot.position.z<0?profiles.agera.frontRadius:profiles.agera.rearRadius
  pivot.position.z=Math.sign(pivot.position.z)*profiles.agera.wheelbase/2
  const wheel=w.wheel=new T.Group()
  pivot.clear()
  pivot.add(wheel)
  pivot.position.x=Math.sign(pivot.position.x)*.865
 }
 function decode(s,Type){
  const bytes=Uint8Array.from(atob(s),c=>c.charCodeAt(0))
  return new Type(bytes.buffer)
 }
 function texture(data){
  const t=loader.load('data:image/webp;base64,'+data)
  t.flipY=false
  t.wrapS=t.wrapT=T.RepeatWrapping
  return t
 }
 for(const {name,attributes,maps} of ageraParts){
  const [map,orm,normalMap]=maps.map(texture)
  map.colorSpace=T.SRGBColorSpace
  const material=new T.MeshStandardMaterial({map,normalMap,roughnessMap:orm,metalnessMap:orm,
   metalness:1,roughness:1,envMap:env,envMapIntensity:1.6,side:T.DoubleSide})
  if(name==='HeadlightCover')Object.assign(material,{transparent:true,opacity:.23,depthWrite:false})
  if(name==='TaillightDetail'||name==='RearLight'){
   material.emissiveMap=map
   tail.push(material)
  }
  const geometry=new T.BufferGeometry()
  for(const [i,key] of ['position','normal','uv'].entries())
   geometry.setAttribute(key,new T.BufferAttribute(decode(attributes[i],Float32Array),i===2?2:3))
  const indices=decode(attributes[3],Uint32Array)
  // Align the two axles with the physics pivots, converting centimetres to metres.
  const scale=profiles.agera.wheelbase/253.42
  geometry.rotateY(Math.PI).scale(scale,scale,scale).translate(0,0,-1.97*scale)
  const pos=geometry.attributes.position
  function attach(parent,g,index){
   if(!index.length)return
   g.setIndex(index)
   const mesh=new T.Mesh(g,material)
   mesh.name=name
   mesh.castShadow=mesh.receiveShadow=true
   parent.add(mesh)
   if(parent===shell)panels.push(mesh)
  }
  function select(test){
   const out=[]
   for(let i=0;i<indices.length;i+=3){
    const a=indices[i],b=indices[i+1],c=indices[i+2]
    if(test(a,b,c))out.push(a,b,c)
   }
   return out
  }
  if(/(BrakePad|BrakeCaliper|Diff|Tire|Rim)$/.test(name)){
   const front=name.startsWith('Front')
   for(const {pivot,wheel} of wheels){
    if((pivot.position.z<0)!==front)continue
    const {x,z}=pivot.position
    const half=select((a,b,c)=>(pos.getX(a)+pos.getX(b)+pos.getX(c))*x>0)
    const g=geometry.clone().translate(-x,-(front ? 30.89 : 33.09)*scale,-z)

    const fit=(front?profiles.agera.frontRadius:profiles.agera.rearRadius)/((front?31.04:33.32)*scale)
    g.scale(1,fit,fit)
    attach(name.endsWith('Caliper')||name.endsWith('Diff')?pivot:wheel,g,half)
   }
  }else if(name==='Spoiler'){
   const blade=(a,b,c)=>Math.min(pos.getY(a),pos.getY(b),pos.getY(c))>.955
   attach(wing,geometry.clone().translate(0,-1,-1.89),select(blade))
   attach(shell,geometry,select((...args)=>!blade(...args)))
  }else attach(shell,geometry,Array.from(indices))
 }
 return {
  seat(inside){
   shell.visible=!inside
   interior.cabin.visible=inside
   for(const m of cockpitBody)m.visible=inside
  },
  brake(active){
   for(const m of tail)m.emissive.setHex(active?0xff3020:0x620404)
  }
 }
}
