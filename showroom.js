// The showroom of the menu: the same model as in the game (buildRoadCar), one at a time, to be turned by hand.
// Needs three.min.js, profiles.js and road-car.js. file: the address of the data of a car.
// A car that was loaded stays ready until clear(); keep: how many at most.
function createShowroom({canvas,file,onState=()=>{},spin=true,keep=8}){
 const T=THREE,renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(24,1,.1,60)
 // Pictures made of the model have this shape, so that the model takes their place without a jump.
 const SHAPE=1.75,TALL=Math.tan(12*Math.PI/180),HOME={turn:2.47,tilt:.13,far:7.6}
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12
 // A studio to be mirrored in the paint: a long lamp above, two at the sides, a bright floor.
 {
  const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true})
  c.width=1024;c.height=512
  const wall=g.createLinearGradient(0,0,0,512)
  for(const [at,colour] of [[0,'#2a3350'],[.42,'#46557f'],[.52,'#7d8bb0'],[.56,'#39415c'],[1,'#1b2033']])wall.addColorStop(at,colour)
  g.fillStyle=wall;g.fillRect(0,0,1024,512)
  g.filter='blur(7px)';g.fillStyle='#fff'
  for(const x of [150,662])g.fillRect(x,70,240,62)
  for(const x of [20,470,900])g.fillRect(x,176,46,86)
  const map=new T.CanvasTexture(c),make=new T.PMREMGenerator(renderer)
  map.mapping=T.EquirectangularReflectionMapping;map.colorSpace=T.SRGBColorSpace
  scene.environment=make.fromEquirectangular(map).texture
  make.dispose();map.dispose()
 }
 scene.add(new T.HemisphereLight(0xe8eeff,0x3a3f55,1.1))
 for(const [x,y,z,power] of [[-3,5,-5,2.1],[5,4,3,.9]]){const l=new T.DirectionalLight(0xffffff,power);l.position.set(x,y,z);scene.add(l)}

 // A soft shadow under the car. The one of the game has edges that show on a plain floor.
 {
  const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true})
  c.width=128;c.height=256
  g.scale(1,2)
  const round=g.createRadialGradient(64,64,18,64,64,63)
  round.addColorStop(0,'rgba(3,6,18,.8)');round.addColorStop(.55,'rgba(3,6,18,.5)');round.addColorStop(1,'rgba(3,6,18,0)')
  g.fillStyle=round;g.fillRect(0,0,128,128)
  const floor=new T.Mesh(new T.PlaneGeometry(3.7,6.6),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,toneMapped:false}))
  floor.rotation.x=-Math.PI/2;floor.position.y=.005
  scene.add(floor)
 }
 // Cars that are built, and files on their way or not used yet.
 const ready=new Map(),files=new Map()
 let asked=0
 let car=null,shown='',wanted='',paint='',turn=HOME.turn,tilt=HOME.tilt,far=HOME.far,touched=false,on=false,last=0,dirty=true,job=0
 // Every data file declares the same name, so each is read in a small page of its own.
 const read=id=>new Promise((done,fail)=>{
  const frame=document.createElement('iframe'),name='carData'+(++job)
  const end=data=>{delete window[name];setTimeout(()=>frame.remove());data?done(data):fail(Error('No model: '+id))}
  window[name]=end
  frame.hidden=true
  const from=new URL(file(id),document.baseURI).href
  frame.srcdoc='<script src="'+from+'"><\/script><script>parent.'+name+'(typeof vehicleAsset==="undefined"?null:vehicleAsset)<\/script>'
  document.body.append(frame)
 })
 function build(id,data){
  window.vehicleAsset=data
  const group=new T.Group(),panels=[],wheels=[],model=buildRoadCar(T,group,wheels,panels,profiles[id])
  delete window.vehicleAsset
  const painted=[]
  for(const m of panels){
   m.updateMatrix();m.geometry.applyMatrix4(m.matrix)
   m.position.set(0,0,0);m.rotation.set(0,0,0);m.scale.setScalar(1)
   // Some faces of this one point the wrong way; the game works them out anew as well.
   if(id==='gentra')m.geometry.computeVertexNormals()
  }
  // The body and the wing.
  const parts=[]
  group.traverse(o=>{if(o.isMesh&&o.material.userData.bodyPaint)parts.push(o)})
  for(const m of parts){
   const old=m.material
   // Clear lacquer over the paint.
   const coat=m.material=new T.MeshPhysicalMaterial({color:old.color,map:old.map,side:old.side,metalness:old.metalness,roughness:.38,clearcoat:1,clearcoatRoughness:.03})
   painted.push({coat,color:old.color.clone(),map:old.map})
   old.dispose()
  }
  model.seat(false);model.brake(false);model.shadow.visible=false
  // The front wheels turned a little show the rims.
  for(const [i,{pivot}] of wheels.entries())if(i%2===0)pivot.rotation.y=-.3
  return {id,group,painted,model}
 }
 function drop(old){
  const seen=new Set()
  old.group.traverse(o=>{
   o.geometry?.dispose()
   for(const m of [o.material].flat())if(m&&!seen.has(m)){seen.add(m);for(const v of Object.values(m))if(v?.isTexture)v.dispose();m.dispose()}
  })
  for(const m of old.model.interior.mirrors)m.target.dispose()
  scene.remove(old.group)
 }
 function applyPaint(){
  if(!car)return
  for(const {coat,color,map} of car.painted){
   if(paint)coat.color.set(paint);else coat.color.copy(color)
   const want=paint?null:map
   if(coat.map!==want){coat.map=want;coat.needsUpdate=true}
  }
  dirty=true
 }
 function size(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return false
  const ratio=Math.min(2,devicePixelRatio||1)
  if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio)){renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);dirty=true}
  camera.aspect=w/h
  camera.fov=2*Math.atan(TALL*Math.max(1,SHAPE/camera.aspect))*180/Math.PI
  camera.updateProjectionMatrix()
  return true
 }
 function draw(){
  const flat=Math.cos(tilt)*far
  camera.position.set(flat*Math.sin(turn),.68+Math.sin(tilt)*far,flat*Math.cos(turn))
  camera.lookAt(0,.68,0)
  renderer.render(scene,camera)
  dirty=false
 }
 function frame(now){
  if(!on)return
  requestAnimationFrame(frame)
  const dt=Math.min(.05,(now-last)/1000);last=now
  if(!size()||!car)return
  if(spin&&!touched){turn+=dt*.32;dirty=true}
  if(dirty)draw()
 }
 // Turning by hand, zoom with the wheel or two fingers.
 const fingers=new Map()
 canvas.style.touchAction='pan-y'
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);touched=true}
 canvas.onpointermove=e=>{
  const was=fingers.get(e.pointerId)
  if(!was)return
  const other=[...fingers].find(([id])=>id!==e.pointerId)?.[1],apart=p=>Math.hypot(p[0]-other[0],p[1]-other[1]),now=[e.clientX,e.clientY]
  if(other)zoom(apart(was)/Math.max(1,apart(now)))
  else{turn-=(now[0]-was[0])*.009;tilt=Math.max(.02,Math.min(1.1,tilt+(now[1]-was[1])*.005))}
  fingers.set(e.pointerId,now);dirty=true
 }
 canvas.onpointerup=canvas.onpointercancel=e=>fingers.delete(e.pointerId)
 const zoom=k=>{far=Math.max(5.2,Math.min(9.5,far*k));touched=true;dirty=true}
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.0009))},{passive:false})
 const home=()=>{turn=HOME.turn;tilt=HOME.tilt;far=HOME.far;touched=false;dirty=true}
 canvas.ondblclick=home
 return {
  renderer,home,draw,size,
  get shown(){return shown},
  paint(value){paint=value;applyPaint()},
  // Resolves when the model is on the screen, or when another car was asked for meanwhile.
  async show(id){
   if(wanted===id)return
   // Only the latest request goes on: the same car may be asked for twice before its file has come.
   const mine=++asked
   wanted=id;shown=''
   if(!ready.has(id)){
    onState('loading',id)
    // Whoever leafs through the cars quickly does not load all of them.
    if(!files.has(id))await new Promise(done=>setTimeout(done,220))
    if(asked!==mine)return
    try{
     // A car that was left before its file had come is not fetched twice.
     if(!files.has(id))files.set(id,read(id))
     const data=await files.get(id)
     if(asked!==mine)return
     files.delete(id)
     const next=build(id,data),maps=next.painted.map(p=>p.map).filter(Boolean)
     ready.set(id,next)
     while(maps.some(m=>m.image?.complete===false))await new Promise(done=>setTimeout(done,30))
    }catch(e){
     console.error(e)
     files.delete(id)
     if(asked===mine){wanted='';onState('failed',id)}
     return
    }
   }
   if(asked!==mine||!ready.has(id))return
   if(car)scene.remove(car.group)
   car=ready.get(id);scene.add(car.group)
   // The one used last goes to the end; the first in the row is the one to give up.
   ready.delete(id);ready.set(id,car)
   while(ready.size>keep){const [old,first]=ready.entries().next().value;ready.delete(old);drop(first)}
   applyPaint();home()
   if(size())draw()
   shown=id
   onState('ready',id)
  },
  // The game is about to start and needs the memory.
  clear(){
   for(const old of ready.values())drop(old)
   ready.clear();files.clear()
   car=null;shown=wanted='';asked++
   renderer.renderLists.dispose()
  },
  // For good: gives the graphics memory back as well.
  close(){
   on=false
   this.clear()
   renderer.dispose();renderer.forceContextLoss()
  },
  get kept(){return [...ready.keys()]},
  run(value){if(value===on)return;on=value;if(on){last=performance.now();dirty=true;requestAnimationFrame(frame)}},
  picture(){if(!car||!size())return null;draw();return canvas.toDataURL('image/webp',.92)}
 }
}
