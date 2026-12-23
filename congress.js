// Congress Hall, Tashkent City. OSM footprint © OpenStreetMap contributors.
// The south entrance faces Islom Karimov street. Dimensions in metres.
function buildCongressHall(T,scene,buildings,elevation,day){
 const root=new T.Group(),angle=day?-.088:-.003
 const X=day?82:110.2,Z=day?420.5:412.5
 root.name='Congress Hall'
 const world=(x,z)=>[X+x*Math.cos(angle)+z*Math.sin(angle),Z+z*Math.cos(angle)-x*Math.sin(angle)]
 const base=elevation(...world(0,78))
 root.position.set(X,base,Z);root.rotation.y=angle;scene.add(root)
 function solid(x,z,w,d){
  const [a,b]=world(x,z)
  buildings.push({x:a,z:b,w,d,y:base+6,h:23,angle})
 }
 solid(0,0,119,139);solid(0,0,108,149);solid(0,77,48,6)
 const blocks=[]
 function box(x,y,z,w,h,d,color,yaw=0){
  const m=new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(w,h,d)).setPosition(x,y,z)
  blocks.push([m,new T.Color(color)])
 }
 function atlas(paint){
  const c=document.createElement('canvas');c.width=c.height=512
  paint(c.getContext('2d'))
  const tex=new T.CanvasTexture(c)
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  return tex
 }
 // Six pointed rosettes interlocked on a triangular lattice.
 const fret=atlas(c=>{
  c.fillStyle=day?'#394447':'#412d23';c.fillRect(0,0,512,512)
  c.strokeStyle=day?'#e1ddd1':'#e9ab5d';c.lineJoin='round'
  for(let j=0;j<=8;j++)for(let i=-1;i<=4;i++){
   c.save();c.translate(128*i+(j%2)*64,64*j);c.scale(1,.57735)
   for(let k=0;k<6;k++){
    c.rotate(Math.PI/3);c.beginPath()
    c.moveTo(0,0);c.lineTo(31,-18);c.lineTo(64,0);c.lineTo(31,18);c.closePath()
    c.lineWidth=7;c.stroke()
    c.beginPath();c.moveTo(0,0);c.lineTo(64,0);c.lineWidth=4;c.stroke()
   }
   c.restore()
  }
  c.fillStyle='#28242444'
  for(let i=0;i<512;i+=256)c.fillRect(i,0,3,512)
 })
 const windows=atlas(c=>{
  const g=c.createLinearGradient(0,0,0,512)
  ;(day?['#7197ac','#b7afa0','#364953','#18303a']:['#323746','#b5814f','#f3bc70','#413735']).forEach((v,i)=>g.addColorStop(i/3,v))
  c.fillStyle=g;c.fillRect(0,0,512,512)
  for(let i=0;i<8;i++){
   c.fillStyle='rgba(10,28,38,'+(.09+.22*Math.sin(i*4)**2)+')';c.fillRect(i*64,0,64,512)
   c.fillStyle='#182531';c.fillRect(i*64,0,4,512)
   c.fillStyle='#c9caca';c.fillRect(i*64+4,0,2,512)
  }
  for(let j=0;j<=512;j+=128){c.fillStyle='#29323a';c.fillRect(0,j,512,4)}
 })
 const roof=atlas(c=>{
  c.fillStyle=day?'#cdcbb9':'#676374';c.fillRect(0,0,512,512)
  for(let i=0;i<512;i+=64){
   c.fillStyle='#38454f20';c.fillRect(0,i,512,30);c.fillRect(i,0,2,512)
  }
 })
 const samples=[],pi=Math.PI
 // Rounded perimeter, sampled at even arc intervals on each corner.
 for(let k=0;k<4;k++){
  const a=k*pi/2,cx=k===0||k===3?51:-51,cz=k<2?66:-66
  for(let i=0;i<16;i++){
   const t=a+i*pi/32
   samples.push([cx+10*Math.cos(t),cz+10*Math.sin(t),Math.cos(t),Math.sin(t)])
  }
  const steps=k%2?132:102
  for(let i=0;i<steps;i++){
   const u=i/steps
   samples.push([cx*(k%2?1:1-2*u)-10*Math.sin(a),cz*(k%2?1-2*u:1)+10*Math.cos(a),-Math.sin(a),Math.cos(a)])
  }
 }
 samples.push(samples[0])
 let run=0
 const rings=samples.map(([x,z,nx,nz],i)=>{
  if(i)run+=Math.hypot(x-samples[i-1][0],z-samples[i-1][1])
  const front=z>65?Math.cos(pi*x/122)**4:0
  const side=Math.abs(x)>50?Math.cos(pi*z/152)**4:0
  const rear=z< -65?Math.cos(pi*x/122)**4:0
  const wave=front+side+.3*rear
  const low=3.8+9.1*wave,high=18.8-3.1*side-1.9*front-2.5*rear
  const point=(offset,y)=>[x+nx*offset,y,z+nz*offset+front*4]
  return {point,low,high,run,front,wave,shade:.8+.15*nx+.12*nz}
 })
 function band(start,end,color,map=null,scale=1,lit=false){
  const pos=[],uv=[],idx=[],rgb=[]
  rings.forEach((r,i)=>{
   for(const fn of [start,end]){
    const p=fn(r),v=lit?1:r.shade
    pos.push(...p);uv.push(r.run/scale,p[1]/(map===fret?scale*1.732:scale));rgb.push(v,v,v)
   }
   const k=i*2
   if(i)idx.push(k-2,k-1,k,k,k-1,k+1)
  })
  const g=new T.BufferGeometry()
  for(const [key,values,n] of [['position',pos,3],['uv',uv,2],['color',rgb,3]])g.setAttribute(key,new T.Float32BufferAttribute(values,n))
  g.setIndex(idx)
  root.add(new T.Mesh(g,new T.MeshBasicMaterial({color,map,side:T.DoubleSide,vertexColors:true})))
 }
 const pale=day?0xd3d2ca:0x858996,led=day?0xf4ebd7:0xffda87
 const sill=r=>r.low-1-1.25*r.wave
 band(r=>r.point(-1.4,-5),r=>r.point(-1.4,15.6),0xffffff,windows,13)
 band(r=>r.point(-1.4,sill(r)),r=>r.point(.2,sill(r)),0x55565c)
 band(r=>r.point(.2,sill(r)),r=>r.point(.2,r.low),pale)
 band(r=>r.point(.22,r.low),r=>r.point(.22,r.low+.19),led,null,1,true)
 band(r=>r.point(0,r.low),r=>r.point(0,r.high),0xffffff,fret,5.6)
 band(r=>r.point(.05,r.high-.19),r=>r.point(.05,r.high),led,null,1,true)
 band(r=>r.point(.15,r.high),r=>r.point(.15,r.high+.48),pale)
 band(r=>r.point(.15,r.high+.48),r=>r.point(-2,15.5),0x94928b)
 // South porte-cochere projects past the glass lobby.
 const canopy=r=>.2+9*r.front
 band(r=>r.point(.18,sill(r)),r=>r.point(canopy(r),sill(r)-.2),0xafa491)
 band(r=>r.point(canopy(r),sill(r)-.2),r=>r.point(canopy(r),sill(r)+.38),pale)
 band(r=>r.point(canopy(r),sill(r)+.38),r=>r.point(.18,sill(r)+.42),0x989891)
 const outline=new T.Shape(rings.slice(0,-1).map(r=>{const [x,,z]=r.point(-1);return new T.Vector2(x,-z)}))
 const cap=new T.ShapeGeometry(outline)
 cap.rotateX(-pi/2);cap.translate(0,15.48,0)
 const uv=cap.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/24,uv.getY(i)/24)
 root.add(new T.Mesh(cap,new T.MeshBasicMaterial({map:roof,side:T.DoubleSide})))
 box(0,17.5,0,88,4,88,day?0x969793:0x484854)
 const lid=new T.PlaneGeometry(88.5,88.5)
 lid.rotateX(-pi/2);lid.translate(0,19.76,0)
 const top=roof.clone();top.repeat.set(4,4);top.needsUpdate=true
 root.add(new T.Mesh(lid,new T.MeshBasicMaterial({map:top})))
 for(const side of [-1,1])for(let i=-3;i<=3;i++){
  box(side*49,16,i*12,2.3,1,3,0x888981)
  box(side*49,16.53,i*12,1.7,.08,2.3,0x545b60)
 }
 for(let i=-3;i<=3;i++){
  const x=i*3.2,z=75+4*Math.cos(pi*x/122)**4
  box(x,2.1,z,3,4.2,.35,0x293d49)
  for(const dx of [-1.45,0,1.45])box(x+dx,2.1,z+.2,.09,4.2,.14,pale)
  box(x,4.2,z+.2,3,.13,.16,led)
  box(x,9.95,z+3,.37,.08,.37,led)
 }
 // Fit the entrance apron to the local grade, stopping before the drive.
 const plaza=new T.PlaneGeometry(56,17,28,12)
 plaza.rotateX(-pi/2)
 const p=plaza.attributes.position
 for(let i=0;i<p.count;i++){
  const a=p.getX(i),t=p.getZ(i)/17+.5
  const b=72+22*t+5*(1-(a/28)**2)
  p.setXYZ(i,a,elevation(...world(a,b))-base+.12,b)
 }
 root.add(new T.Mesh(plaza,new T.MeshBasicMaterial({color:day?0xc7beb0:0x90848c})))
 const plants=[],obj=new T.Object3D()
 for(const side of [-1,1]){
  for(let i=0;i<13;i++){
   const a=side*(i<5?31+i*6:65),b=i<5?80:64-(i-5)*16
   const ground=elevation(...world(a,b))-base
   const h=6.1+1.4*Math.sin(13*i)
   box(a,ground+.7,b,.2,1.4,.2,0x524338)
   obj.position.set(a,ground+h*.5+.8,b)
   obj.scale.set(.82,h/2,.82);obj.updateMatrix()
   plants.push(obj.matrix.clone())
   box(a,ground+.34,b+2,.34,.68,.34,0x434346)
   box(a,ground+.75,b+2,.36,.17,.36,led)
  }
 }
 const foliage=new T.SphereGeometry(1,9,10)
 const vertices=foliage.attributes.position
 for(let i=0;i<vertices.count;i++){
  const k=.79-.4*vertices.getY(i)
  vertices.setXYZ(i,k*vertices.getX(i),vertices.getY(i),k*vertices.getZ(i))
 }
 foliage.computeVertexNormals()
 const trees=new T.InstancedMesh(foliage,new T.MeshLambertMaterial({color:day?0x25492a:0x152e24}),plants.length)
 plants.forEach((m,i)=>trees.setMatrixAt(i,m));root.add(trees)
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),blocks.length)
 blocks.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
 root.add(mesh)
}
