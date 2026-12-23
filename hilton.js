// Hilton Tashkent City. Local metres, entrance towards the park (-Z).
// Footprints © OpenStreetMap contributors, ODbL.
function buildHilton(T,scene,buildings,elevation,day){
 const root=new T.Group()
 root.name='Hilton Tashkent City'
 const x=day?91.8:109.4,z=day?299.2:290.9
 const angle=day?-.087:-.002
 root.position.set(x,elevation(x,z),z)
 root.rotation.y=angle
 scene.add(root)
 const metal=0x37454c,rim=day?0xb9c3c3:0xffd193
 const parts=[]
 function box(a,y,b,w,h,d,color){
  parts.push([new T.Matrix4().makeScale(w,h,d).setPosition(a,y,b),new T.Color(color)])
 }
 function texture(w,h,paint){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  paint(canvas.getContext('2d'))
  const t=new T.CanvasTexture(canvas)
  t.colorSpace=T.SRGBColorSpace
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.anisotropy=4
  return t
 }
 // Shared UVs keep the glass grid continuous around curved corners.
 function sheet(cols,rows,point,map){
  const pos=[],uv=[],indices=[],colors=[]
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const [a,y,b,u,v,light=1]=point(i/cols,j/rows)
   pos.push(a,y,b);uv.push(u,v);colors.push(light,light,light)
   const k=j*(cols+1)+i
   if(i&&j)indices.push(k-cols-2,k-1,k,k-cols-2,k,k-cols-1)
  }
  const g=new T.BufferGeometry()
  for(const [name,arr,n] of [['position',pos,3],['uv',uv,2],['color',colors,3]])
   g.setAttribute(name,new T.Float32BufferAttribute(arr,n))
  g.setIndex(indices)
  root.add(new T.Mesh(g,new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide})))
 }
 let seed=73
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const glass=texture(1024,2048,c=>{
  const sky=c.createLinearGradient(0,0,0,2048)
  const shades=day?['#79b2c7','#6094aa','#456775','#39535a','#97a397']:['#234562','#193958','#254966','#173347','#674e43']
  shades.forEach((s,i)=>sky.addColorStop(i/4,s))
  c.fillStyle=sky;c.fillRect(0,0,1024,2048)
  for(let i=0;i<32;i++)for(let j=0;j<20;j++){
   const a=i*32,b=j*102.4
   c.fillStyle=rand()<(day?.009:.125)?'#edb577':'rgba(10,21,29,'+rand()*.24+')'
   c.fillRect(a,b+14,32,70)
   c.fillStyle='#172d3a';c.fillRect(a,b,1.6,103)
   c.fillStyle='#d6ecfa55';c.fillRect(a+2,b,1,103)
   c.fillStyle='#12253199';c.fillRect(a,b+83,32,19)
  }
  for(let j=0;j<20;j++){
   const b=j*102.4
   for(const offset of [6,82]){
    c.fillStyle='#172834';c.fillRect(0,b+offset,1024,5)
    c.fillStyle=day?'#89a3a7':j===5||j===14?'#ff3653':j<5?'#83ecff':j>14?'#8bffcf':'#edfaff'
    c.fillRect(0,b+offset,1024,day?1:3.4)
   }
  }
 })
 const core=texture(512,1024,c=>{
  c.fillStyle=day?'#39596b':'#14283b';c.fillRect(0,0,512,1024)
  c.fillStyle='#112232'
  for(let i=0;i<16;i++)c.fillRect(i*32,0,2,1024)
  for(let i=0;i<20;i++)c.fillRect(0,i*51.2,512,3)
 })
 box(0,46,0,33,72,24,metal)
 box(0,87.35,0,19,4.5,28,metal)
 const waist=t=>4.2+23*(t-.65)**2
 for(const s of [-1,1]){
  sheet(1,1,(u,t)=>[(u-.5)*32,10+72.1*t,s*12.05,u,t],core)
  for(const side of [-1,1]){
   // Roll the outside edges around a 5 m corner radius.
   sheet(32,64,(u,t)=>{
    const q=u*32,r=waist(t),theta=Math.min(1,Math.max(0,(q-16)/10))*Math.PI/2
    const a=q<16?r+(18-r)*q/16:18+5*Math.sin(theta)
    const b=10+5*Math.cos(theta)-Math.max(0,q-26)*10/6
    const reflection=.77+.19*Math.cos(theta*3)+.31*Math.sin(theta*2)*side
    return [side*a,10+80*t,s*b,(side*(a+25-b)+32)/48,t,reflection]
   },glass)
   sheet(1,64,(u,t)=>[side*waist(t),10+80*t,s*(12+3*u),u*.1,t,.4],core)
   const edge=new T.CatmullRomCurve3(Array.from({length:17},(_,i)=>new T.Vector3(side*waist(i/16),10+5*i,s*15.03)))
   root.add(new T.Mesh(new T.TubeGeometry(edge,48,.14,5,false),new T.MeshBasicMaterial({color:day?metal:0xffb968})))
  }
 }
 box(0,89.55,0,38,.55,28,metal)
 box(0,89.55,0,45,.55,20,metal)
 const width=116,center=0
 box(center,2,0,width,10,48,metal)
 box(center,9,0,width,2.6,49,metal)
 const screen=texture(128,128,c=>{
  c.fillStyle=day?'#a69c89':'#b87a42';c.fillRect(0,0,128,128)
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   c.fillStyle=day?'#45494a':rand()<.45?'#fff3b8':'#684b37'
   c.beginPath();c.arc(i*16+8,j*16+8,3+rand()*4,0,Math.PI*2);c.fill()
  }
 })
 for(const s of [-1,1]){
  const arch=u=>2.3+4.7*Math.cos((u-.5)*Math.PI)**4
  sheet(1,1,(u,t)=>[center+(u-.5)*width,-2+10*t,s*24.1,u*3,t*.15],glass)
  sheet(80,1,(u,t)=>{
   const y=arch(u)*(1-t)+10.6*t
   return [center+(u-.5)*width,y,s*25,u*33,y/3.5]
  },screen)
  sheet(80,1,(u,t)=>[center+(u-.5)*width,arch(u)-.12,s*(24+1.1*t),u*33,t],screen)
  sheet(1,1,(u,t)=>[center+s*width/2,(2.3+8.3*t),(u-.5)*50,u*14,t*2.4],screen)
  box(center,10.6,s*25,width,.16,.22,rim)
  box(0,5.15,s*26,29,.4,4,metal)
  for(let a=-12;a<=12;a+=4)box(a,2.15,s*27,.22,6,.22,rim)
 }
 const logo=texture(512,128,c=>{
  c.fillStyle='#fffbea';c.font='bold 122px Georgia';c.textAlign='center'
  c.fillText('Hilton',256,105)
 })
 for(const s of [-1,1])for(const [y,b,w] of [[87.4,14.05,13],[5.8,28,4]]){
  const m=new T.Mesh(new T.PlaneGeometry(w,w/4),new T.MeshBasicMaterial({map:logo,transparent:true}))
  m.position.set(0,y,s*b);m.rotation.y=s<0?Math.PI:0;root.add(m)
 }
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),parts.length)
 parts.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
 root.add(mesh)
 buildings.push({x:x+center*Math.cos(angle),z:z-center*Math.sin(angle),w:width,d:50,h:16,y:root.position.y+3,angle})
}
