// Nest One. Footprints and roof levels © OpenStreetMap contributors (ODbL).
function buildNestOne(T,scene,buildings,elevation,flat){
 const root=new T.Group()
 root.name='Nest One'
 const x=flat?330.3:365.7,z=flat?515.6:486.1
 const base=elevation(x,z)
 root.position.set(x,base,z)
 root.rotation.y=flat?-.079:.006
 scene.add(root)
 // One deterministic glass atlas shared by the podium, wings and crown.
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=2048
 const c=canvas.getContext('2d')
 let seed=781
 function random(){seed=seed*16807%2147483647;return seed/2147483647}
 c.fillStyle='#192537';c.fillRect(0,0,1024,2048)
 for(let i=0;i<32;i++)for(let j=0;j<64;j++){
  const a=i*32,b=j*32
  const lit=random()<(flat ? .005 : .14)
  const glass=c.createLinearGradient(a,b,a+6,b+29)
  glass.addColorStop(0,lit?'#ffe2ab':flat?'#71818d':'#657696')
  glass.addColorStop(1,lit?'#ba7640':flat?'#222831':'#242d49')
  c.fillStyle=glass;c.fillRect(a+1,b+1,30,26)
  c.fillStyle='rgba(12,25,43,'+random()*.5+')';c.fillRect(a+1,b+1,30,26)
  c.fillStyle='#182433';c.fillRect(a+15,b,2,27)
  c.fillStyle='#9cabb1';c.fillRect(a,b+28,32,1)
  c.fillStyle=i%4?'#505f6c':'#c2ae93';c.fillRect(a,b,i%4?1:3,32)
 }
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 const facade=new T.MeshBasicMaterial({map:tex})
 const trim=[],matrix=new T.Matrix4()
 function detail(a,y,b,w,h,d,color){
  trim.push([matrix.clone().makeScale(w,h,d).setPosition(a,y,b),new T.Color(color)])
 }
 const gold=0xf66b1b,stone=0xd0c5b4,ink=0x34363b
 function volume(a,b,w,d,lo,hi,floors){
  const g=new T.BoxGeometry(w,hi-lo,d),uv=g.attributes.uv
  for(let i=0;i<uv.count;i++){
   const span=i<8?d:w
   uv.setXY(i,uv.getX(i)*Math.round(span/2)/32,uv.getY(i)*floors/64)
  }
  const m=new T.Mesh(g,facade)
  m.position.set(a,(hi+lo)/2,b);root.add(m)
  detail(a,hi-.25,b,w+.32,.5,d+.32,ink)
  detail(a,hi-.6,b,w+.4,.18,d+.4,gold)
  for(const s of [-1,1])for(const t of [-1,1])
   detail(a+s*w/2,(hi+lo)/2,b+t*d/2,.45,hi-lo,.45,stone)
 }

 // Projecting frames group the windows in pairs of floors. The four
 // corners transition to darker cladding at different heights.
 const white=0xf2f1eb,grey=0x65686c
 function framed(a,b,w,d,lo,hi,rows,color,bays){
  const h=hi-lo
  volume(a,b,w,d,lo,hi,rows*2)
  for(let i=0;i<=rows;i++){
   const y=lo+h*i/rows
   detail(a,y,b,w+.52,.67,d+.52,color)
  }
  for(const sign of [-1,1])for(let i=0;i<=bays;i++){
   const u=i/bays-.5
   detail(a+u*w,lo+h/2,b+sign*d/2,.76,h,.74,color)
   detail(a+sign*w/2,lo+h/2,b+u*d,.74,h,.76,color)
  }
 }
 detail(0,-1,0,184,6,61,ink)
 volume(0,0,184,61,1,10,2)
 framed(-82,-9,20,42,10,93,12,white,4)
 framed(79,9,25,43,10,76,10,white,5)
 framed(-61,20,61,20,10,30,3,stone,12)
 framed(61,-21,61,18,10,26,2,stone,12)
 framed(0,0,61,56,10,19,2,stone,12)
 for(const sign of [-1,1]){
  detail(-82,57,-9+sign*21.5,15,69,.6,ink)
  for(let i=-7;i<=7;i++)detail(-82+i,57,-9+sign*21.9,.16,69,.25,grey)
  detail(79+sign*12.9,43,9,1,66,5,stone)
  detail(-61,27,20+sign*10.4,61,3,.5,stone)
  detail(51,8,sign*31,37,2,.6,gold)
 }
 // Recessed orange spine and offset sky lobbies.
 volume(.5,-1.5,37,39,19,204,46)
 for(const sign of [-1,1]){
  for(let i=-1;i<=1;i++){
   detail(.5+i*2,111,-1.5+sign*19.65,.48,184,.56,gold)
   detail(.5+sign*18.7,111,-1.5+i*2,.56,184,.48,gold)
  }
  for(let i=0;i<46;i++){
   detail(.5,20+i*4,-1.5+sign*19.65,5,.5,.5,gold)
   detail(.5+sign*18.7,20+i*4,-1.5,.5,.5,5,gold)
  }
 }
 for(const [a,b,mid,top,dark] of [[-10.5,-13,85,218,false],[11.5,-13,101,200,true],[-10.5,10,101,200,true],[11.5,10,85,181,false]]){
  const w=17.5,d=18.5
  framed(a,b,w,d,19,mid,(mid-5)/8,white,3)
  volume(a,b,w-1,d-1,mid,mid+7,2)
  for(let i=-3;i<=3;i++){
   detail(a+i*2.7,mid+3.5,b+Math.sign(b)*9,.92,7,.64,gold)
   detail(a+Math.sign(a)*8.5,mid+3.5,b+i*2.8,.64,7,.92,gold)
  }
  framed(a,b,w,d,mid+7,top,Math.round((top-mid-7)/8),dark?grey:white,dark?6:3)
  detail(a,top+1,b,w-1,2,d-1,grey)
 }
 detail(.5,203,-1.5,22,47,17,ink)
 for(let i=-5;i<=5;i++)for(const sign of [-1,1]){
  detail(.5+1.95*i,214,-1.5+sign*8.55,1.7,24,.18,i===5?gold:i%3?0x53555a:0x898989)
  detail(.5+sign*11.05,214,-1.5+i*1.5,.18,24,1.26,i===-4?gold:grey)
 }
 const mast=new T.Mesh(new T.CylinderGeometry(.16,1.35,40,8),new T.MeshBasicMaterial({color:ink}))
 mast.position.set(.5,246.5,-1.5)
 root.add(mast)
 for(let i=0;i<17;i++){
  const span=2.94-i*.145
  detail(.5,227+i*2.3,-1.5,span,.25,span,i%4?grey:white)
 }
 for(const s of [-1,1]){
  for(let a=-90;a<=90;a+=5)detail(a,5,s*30.6,.52,10,.5,stone)
  detail(0,5.9,s*31.5,31,.55,3,gold)
  detail(0,8,s*30.9,30,3.8,.4,ink)
 }
 const sign=document.createElement('canvas')
 sign.width=1024;sign.height=128
 const ctx=sign.getContext('2d')
 ctx.fillStyle='#ffe4ae';ctx.font='600 110px Arial';ctx.textAlign='center'
 ctx.fillText('nestone  A',512,98)
 const logo=new T.CanvasTexture(sign);logo.colorSpace=T.SRGBColorSpace
 const lettering=new T.MeshBasicMaterial({map:logo,transparent:true})
 for(const s of [-1,1]){
  const label=new T.Mesh(new T.PlaneGeometry(26,3.3),lettering)
  label.position.set(0,8,s*31.13);label.rotation.y=s<0?Math.PI:0
  root.add(label)
 }
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),trim.length)
 trim.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,color)})
 root.add(mesh)
 buildings.push({x,z,w:184,d:61,h:20,y:base+6,angle:root.rotation.y})
}
