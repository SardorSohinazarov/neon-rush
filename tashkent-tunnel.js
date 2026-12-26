// The south underpass of Furqat street comes up again outside the square map, on Bunyodkor avenue. This
// narrow piece of the avenue can be driven: up the ramp, round through the gap in the middle, and by the
// side road above back to Xalqlar do'stligi.
// Lines of the streets © OpenStreetMap contributors (ODbL), widths from their lanes. Guesses: the ground is
// level there, the gap in the middle (the real one lies much further out), the sign and the steel rails.
const tashkentTunnel=(()=>{
 const {hypot,min,max,abs,cos,sin,atan2,PI}=Math
 // Places along the avenue: t metres out from the mouth of the tunnel, n metres to its east side.
 const MOUTH=[-664.3,729.5],OUT=[-.5115,.8593],EAST=[.8593,.5115],END=440
 const at=(t,n)=>[MOUTH[0]+OUT[0]*t+EAST[0]*n,MOUTH[1]+OUT[1]*t+EAST[1]*n]
 const along=(x,z)=>(x-MOUTH[0])*OUT[0]+(z-MOUTH[1])*OUT[1]
 // What can be driven outside the map. The first two and the last point lie inside it, so there is no seam.
 const edge=[[-626,640],[-626,660],[-627,700],[-630,722],at(0,34),at(180,34),at(200,40),at(END,40),at(END,-30.5),at(0,-30.5),[-678,690],[-669.5,674],[-664,660],[-659.9,660],[-659.9,640]]
 const inside=(x,z)=>{
  if(z<640||z>1140||x>-600||x<-940)return false
  let c=false
  for(let i=0,j=edge.length-1;i<edge.length;j=i++)if((edge[i][1]>z)!==(edge[j][1]>z)&&x<(edge[j][0]-edge[i][0])*(z-edge[i][1])/(edge[j][1]-edge[i][1])+edge[i][0])c=!c
  return c
 }
 // Lines that run on over the end are cut there.
 const cut=p=>{
  const out=[]
  p.forEach((b,i)=>{
   const a=p[i-1],s=along(...b)
   if(a&&(along(...a)-END)*(s-END)<0){const k=(END-along(...a))/(s-along(...a));out.push(a.map((v,j)=>v+(b[j]-v)*k))}
   if(s<=END)out.push(b)
  })
  return out
 }
 const wide=(w,p)=>p.map(q=>[...q,w])

 // --- Streets. The four that reach the border of the map run on in one piece, so that everything that
 // follows a street, traffic too, runs on with them.
 const {roads}=tashkentData,ends=(x,z,last)=>roads.find(r=>{const q=last?r.p.at(-1):r.p[0];return hypot(q[0]-x,q[1]-z)<.5})
 const south=ends(-631.8,660,true),north=ends(-614.3,660),back=ends(-637,660)
 if(south&&north&&back){
  south.p=[...south.p.slice(0,-1),...cut(wide(10.8,[[-671,725.5],[-808.5,956],[-825,984],[-884.5,1084],[-1211,1632.5]]))]
  north.p=[...cut(wide(10.8,[[-929,1190],[-835.5,1034.5],[-793,963.5],[-657.5,733.5]])),...north.p.slice(1)]
  back.p=[...cut([...wide(7.4,[[-962.5,1289],[-792,1005],[-774,973],[-753.5,937]]),...wide(10.8,[[-739,905.5],[-700.5,839.5],[-669.5,786],[-645,743.5],[-644,739],[-643,735.5],[-642,727.5],[-641,718],[-639.5,699.5],[-638.5,680.5]])]),...back.p.slice(1)]
  const add=(w,p,name='')=>roads.push({name,kind:'main',deep:0,oneway:true,p:p.map(q=>q.length>2?q:[...q,w])})
  // The side road out of town, from the junction. Up to three metres further east than the real one at the
  // corner of the map, where there is no ground.
  add(10.8,cut([...wide(10.8,[[-634.9,544.8],[-641,549],[-646.5,560],[-648.5,582],[-650,599.5],[-650.5,611]]),...wide(7.4,[[-650.7,627.5],[-651.7,646],[-654.5,660],[-663.5,676.5],[-671,694],[-675.5,702]]),...wide(10.8,[[-684.5,718.5],[-696.5,739.5],[-820,950],[-896,1079],[-924,1126.5],[-971.5,1206.5]])]),"Bunyodkor shoh ko'chasi")
  roads.at(-1).walled={from:roads.at(-1).p.findIndex(q=>q[0]===-684.5),away:EAST.map(v=>-v)}
  // Slip roads between the avenue and the side roads. The races use the first one, so it has two lanes.
  add(7.4,[[-835.5,1034.5],[-821.5,1019],[-807,1003.5],[-793,988],[-779.5,970.5],[-769.5,954],[-759.5,938],[-749.5,922],[-739,905.5]])
  add(5.6,[[-825,984],[-839.5,1004],[-853.5,1024],[-867.5,1042.5],[-881.5,1061],[-896,1079]])
  // Two ways to turn round above the tunnel, from side road to side road.
  add(5,[[-645,743.5],[-644.5,740],[-644.5,737],[-645,734.5],[-647,730],[-649.5,725.5],[-653.5,721],[-658,717.5],[-661,716],[-664.5,715],[-667,714],[-671,713.5],[-674.5,713.5],[-678,714.5],[-681,716],[-684.5,718.5]])
  add(5,[[-663.5,676.5],[-665,690.5],[-665,695],[-664.5,697.5],[-663.5,699.5],[-662.5,702],[-661,703.5],[-659.5,705],[-658,705.5],[-656.5,706],[-654.5,706],[-652.5,706],[-650,706],[-648,705],[-647,704.5],[-645.5,703.5],[-644,701.5],[-642.5,698],[-641.5,694.5],[-639.5,688],[-638.5,680.5]])
  // The gap in the middle: out of the tunnel, round to the left and back towards the slip road.
  const nearest=(road,q)=>{
   let best=[Infinity]
   for(let i=1;i<road.p.length;i++){const [a,b]=[road.p[i-1],road.p[i]],dx=b[0]-a[0],dz=b[1]-a[1],k=max(0,min(1,((q[0]-a[0])*dx+(q[1]-a[1])*dz)/(dx*dx+dz*dz))),p=[a[0]+dx*k,a[1]+dz*k],d=hypot(p[0]-q[0],p[1]-q[1]);if(d<best[0])best=[d,p]}
   return best[1]
  }
  const from=nearest(south,at(384,-8)),to=nearest(north,at(384,8)),r=hypot(to[0]-from[0],to[1]-from[1])/2,mid=[(from[0]+to[0])/2,(from[1]+to[1])/2]
  const arc=Array.from({length:13},(_,i)=>{const a=i/12*PI,n=-r*cos(a),t=6+r*sin(a);return [mid[0]+EAST[0]*n+OUT[0]*t,mid[1]+EAST[1]*n+OUT[1]*t]})
  // Wide enough for two cars side by side, as the races come through here.
  add(10,[from,...arc,to])
 }
 // The lane from Navoiy street down to the avenue has room for a second one between the ramp and the side
 // road; with a single one a race could not get through. The real one is narrower.
 const lane=roads.find(r=>/^Furqat/.test(r.name)&&r.p.some(q=>hypot(q[0]+484,q[1]+366)<1.5&&q[2]<5))
 for(const q of lane?.p??[])if(q[2]<7.4)q[2]=7.4

 // Along the border: pieces of about four metres with place, length and angle. Not where the map goes on.
 const rim=[]
 edge.forEach((a,i)=>{
  const b=edge[(i+1)%edge.length]
  if(min(a[1],b[1])<659)return
  const l=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,Math.round(l/4)),end=along(...a)>END-1&&along(...b)>END-1
  for(let k=0;k<n;k++){const s=(k+.5)/n;rim.push({x:a[0]+(b[0]-a[0])*s,z:a[1]+(b[1]-a[1])*s,l:l/n,angle:atan2(a[1]-b[1],b[0]-a[0]),end,k})}
 })
 // The roof of the tunnel is no way out of the map either.
 for(let x=-624;x<-600;x+=4)rim.push({x,z:660,l:4,angle:0,hidden:true})

 // Steel rail along the sides, red and white barriers across the end, one sign.
 function build({T,scene,surface,buildings}){
  const rails=rim.filter(q=>!q.end&&!q.hidden),stop=rim.filter(q=>q.end),pose=new T.Object3D(),tone=new T.Color()
  for(const q of rim){
   const y=surface(q.x,q.z)
   buildings.push({x:q.x,z:q.z,y:y+3.4,w:q.l+.2,h:8,d:.4,angle:q.angle})
  }
  const put=(list,size,material,place,colour)=>{
   const mesh=new T.InstancedMesh(new T.BoxGeometry(...size),material,list.length)
   list.forEach((q,i)=>{
    const [side,up]=place
    pose.position.set(q.x+side*cos(q.angle),surface(q.x,q.z)+up,q.z-side*sin(q.angle));pose.rotation.y=q.angle;pose.scale.set(size[0]===1?q.l:1,1,1);pose.updateMatrix()
    mesh.setMatrixAt(i,pose.matrix)
    if(colour)mesh.setColorAt(i,tone.setHex(colour(q)))
   })
   mesh.receiveShadow=true
   scene.add(mesh)
   return mesh
  }
  const steel=new T.MeshLambertMaterial({color:0x9aa1a4})
  put(rails,[1,.3,.07],steel,[0,.62]);put(rails,[.12,.8,.12],steel,[0,.36])
  put(stop,[1,1.1,.5],new T.MeshLambertMaterial(),[0,.45],q=>q.k%2?0xc23a35:0xe3dfd6)
  // In the middle, before the gap.
  const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true})
  c.width=512;c.height=256
  g.fillStyle='#f3f5f6';g.fillRect(0,0,512,256);g.fillStyle='#14549c';g.fillRect(9,9,494,238)
  g.strokeStyle=g.fillStyle='#f3f5f6';g.lineWidth=17
  g.beginPath();g.moveTo(108,214);g.lineTo(108,100);g.arc(76,100,32,0,PI,true);g.lineTo(44,150);g.stroke()
  g.beginPath();g.moveTo(16,142);g.lineTo(72,142);g.lineTo(44,184);g.fill()
  g.textBaseline='middle';g.font='700 50px Arial,sans-serif'
  g.fillText('XALQLAR',156,72,330);g.fillText('DO‘STLIGI',156,130,330);g.font='600 40px Arial,sans-serif';g.fillText('80 m',156,190)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const [x,z]=at(300,0),y=surface(x,z),sign=new T.Group(),plate=new T.Mesh(new T.PlaneGeometry(3.6,1.8),new T.MeshLambertMaterial({map}))
  // Faces whoever comes out of the tunnel.
  sign.position.set(x,y,z);sign.rotation.y=atan2(-OUT[0],-OUT[1])
  plate.position.set(0,3.4,.09)
  const back=new T.Mesh(new T.BoxGeometry(3.6,1.8,.06),steel),pole=new T.Mesh(new T.BoxGeometry(.14,4.3,.14),steel)
  back.position.set(0,3.4,.04);pole.position.set(0,2.15,-.06)
  sign.add(plate,back,pole);scene.add(sign)
  buildings.push({x,z,y:y+2.1,w:.3,h:4.2,d:.3})
 }
 return {
  build,inside,at,along,edge,END,
  // x from, to, z from, to of the ground that needs small pieces.
  box:[-930,-600,660,1130],
  // Is a line that ends here really at the end of the drivable world?
  passes:(x,z)=>inside(x,z)&&along(x,z)<END-15||hypot(x+634.9,z-544.8)<1,
  // Middle line of the south underpass from the border of the map to the end of its ramp: x, z, half width.
  axis:[[...at(0,1.2),15.9],[...at(172,1.2),15.9]],
  spine:[at(-45,0),at(END,0)]
 }
})()
