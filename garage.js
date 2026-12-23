// The lower storey replaces one solid city block. Local -Z opens onto the street.
const garage={x:170,z:270,spawnZ:271,ceiling:5.4}
function buildGarage(T,scene,block,buildings,height){
 const {x,z,ceiling}=garage
 const cyan=0x51ffee,pink=0xff4282,steel=0x34334d,ink=0x131428,white=0xe6f8ff
 function box(X,Y,Z,w,h,d,color){
  block(x+X,Y,z+Z,w,h,d,color)
 }
 function solid(X,Y,Z,w,h,d,color){
  box(X,Y,Z,w,h,d,color)
  buildings.push({x:x+X,z:z+Z,w,h,d,y:Y,overhead:Y-h/2>=ceiling-.01})
 }
 solid(0,(ceiling+height)/2,0,22,height-ceiling,22,0x241d41)
 solid(0,ceiling/2,10.7,22,ceiling,.6,steel)
 box(0,.053,0,22,.006,22,0x25263c)
 // Repeated LED ceiling bays, service cabinets and wheel guards.
 for(const s of [-1,1]){
  solid(s*10.7,ceiling/2,0,.6,ceiling,22,steel)
  solid(s*7.9,ceiling/2,-10.65,6.2,ceiling,.7,ink)
  box(s*4.76,2.5,-10.66,.1,5,.88,cyan)
  box(s*4.95,2.5,-10.26,.09,5,.05,cyan)
  box(s*10.37,1.48,0,.08,.16,21,pink)
  box(s*10.36,1.72,0,.08,.04,21,white)
  box(s*1.92,.062,.5,.075,.008,7,white)
  box(s*4.72,.062,-3,.075,.008,20,cyan)
  for(const Z of [-7,0,7]){
   solid(s*7.5,2.7,Z,.76,5.4,.76,steel)
   box(s*7.5,.63,Z,.84,1.26,.84,ink)
   for(const y of [.34,.76,1.16])box(s*7.5,y,Z,.86,.12,.86,0xffb846)
   box(s*7.1,3.05,Z,.055,3.25,.12,cyan)
   box(s*9.4,1,Z+1.4,1.4,2,2.5,ink)
   for(let j=0;j<5;j++)box(s*8.68,.25+j*.36,Z+1.4,.06,.31,2.36,0x9e2357)
   buildings.push({x:x+s*9.4,z:z+Z+1.4,w:1.4,h:2,d:2.5})
  }
  for(let i=0;i<5;i++){
   const Z=i*4-8
   box(s*4.45,5.26,Z,.16,.1,3.65,white)
   box(s*6.9,5.2,Z,.24,.32,3.96,ink)
  }
  for(let i=0;i<6;i++)box(s*2.7,.062,-4-i*1.6,.115,.008,.84,white)
 }
 for(let i=0;i<=5;i++){
  box(0,5.29,i*4-10,20,.2,.24,ink)
  box(0,5.17,i*4-10,8.95,.06,.125,white)
 }
 for(const y of [1.4,4.25])box(0,y,10.36,20,.09,.04,cyan)
 box(0,4.81,-10.65,9.6,1.18,.7,ink)
 buildings.push({x,z:z-10.65,w:9.6,h:1.18,d:.7,y:4.81,overhead:true})
 box(0,4.22,-10.65,9.6,.06,.8,cyan)
 box(0,5.56,-11.02,22,.12,.05,pink)
 if(!scene)return
 function sign(label,Y,Z,w,h,back,color){
  const c=document.createElement('canvas')
  c.width=1024;c.height=128
  const ctx=c.getContext('2d')
  ctx.fillStyle=color;ctx.font='italic 900 94px Arial';ctx.textAlign='center'
  ctx.fillText(label,512,98,980)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,toneMapped:false}))
  mesh.position.set(x,Y,z+Z)
  if(back)mesh.rotation.y=Math.PI
  scene.add(mesh)
 }
 sign('←   CHIQISH   →',4.78,-10.28,7.4,1,false,'#70fff5')
 sign('NEON   /   GARAGE   01',4.8,-11.04,8.6,1,true,'#ffffff')
 sign('NEON   /   GARAGE   01',2.86,10.32,13,1.7,true,'#ffffff')
}
