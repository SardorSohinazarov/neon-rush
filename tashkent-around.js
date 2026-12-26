// The real city around the Toshkent City map, seen but never driven through: plain bodies on surveyed
// outlines, the streets going on, water, greens, trees. It all sinks into haze away from the map.
// Outlines © OpenStreetMap contributors and Microsoft building footprints (both ODbL); see build-around.cjs for the heights. Wall and roof
// colours, windows and single trees are guesses.
const tashkentAroundShape=q=>Array.from({length:q.length/2},(_,i)=>[q[2*i]/2,q[2*i+1]/2])

// Streets, water and greens, in the order of the other painted layers of tashkent.js.
function paintTashkentAround({layer,asphalt,grass}){
 if(typeof tashkentAround==='undefined')return
 const {roads,water,green}=tashkentAround,shape=tashkentAroundShape
 const closed=q=>{const p=shape(q);return [...p,p[0]]}
 const lawn=layer(grass,4,0x7b9152)
 for(const q of green)lawn.polygon(closed(q))
 lawn.done()
 const lake=layer(null,8,0x3f7f93)
 for(const [line,q] of water){
  if(!line)lake.polygon(closed(q))
  // Canals run on outside only: inside, the map has its own water.
  else{const p=shape(q);for(let i=1;i<p.length;i++)if([p[i-1],p[i]].every(a=>Math.max(Math.abs(a[0]),Math.abs(a[1]))>662))lake.ribbon([p[i-1],p[i]].map(a=>[...a,9]))}
 }
 lake.done()
 tashkentStadium.paint(layer,asphalt)
 // The streets go over the rounded ends of those inside the map, so this part is painted later.
 return ()=>{
  const tar=layer(asphalt,6,0x87888c)
  for(const [w,,q] of roads){
   // Bunyodkor avenue behind the south underpass is one of the streets that can be driven.
   let run=[]
   const end=()=>{if(run.length>1)tar.ribbon(run);run=[]}
   shape(q).forEach((p,i,all)=>{
    const a=all[i-1]
    if(a&&tashkentTunnel.inside((a[0]+p[0])/2,(a[1]+p[1])/2))end()
    run.push([...p,w])
   })
   end()
  }
  tar.done()
 }
}

function buildTashkentAround({T,scene,surface,buildings,renderer,small=false}){
 if(typeof tashkentAround==='undefined')return
 const {hypot,min,max,abs,round,floor,atan2,PI}=Math,shape=tashkentAroundShape,EDGE=660
 let seed=4817
 const random=()=>(seed=seed*16807%2147483647)/2147483647
 const inside=(p,x,z)=>{
  let c=false
  for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c
  return c
 }
 // One picture for all walls: four windows by four floors. Its left edge is bare wall.
 const c=document.createElement('canvas'),g=c.getContext('2d')
 c.width=c.height=256
 g.fillStyle='#fff';g.fillRect(0,0,256,256)
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){
  const l=52+random()*46|0
  g.fillStyle='#d9d6d0';g.fillRect(i*64+15,j*64+13,34,38)
  g.fillStyle='rgb('+l+','+(l+9)+','+(l+17)+')';g.fillRect(i*64+18,j*64+16,28,32)
  g.fillStyle='rgba(235,232,222,.75)';g.fillRect(i*64+31,j*64+16,2,32)
  if(random()<.3)g.fillRect(i*64+18,j*64+16,13,14+random()*18)
  g.fillStyle='rgba(0,0,0,.1)';g.fillRect(i*64,j*64+62,64,2)
 }
 const map=new T.CanvasTexture(c)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const WALLS=[[0xb9ab96,0xa99a86,0xc2b7a6,0xb3a08b,0x9f978c],[0xbdb5a8,0xaaa59c,0xb8a992,0xc4bdb0,0xa79a8c],[0xb7b3ab,0xa8a9a8,0xc0b49f,0x9da3a8]]
 const ROOFS=[[0xb3aa9c,0x9d9a93,0xc2bdb2,0x8a6256,0x98a2a8,0xaaa294],[0xc4c0b6,0xb0aca3,0xa19d95,0xcfccc4],[0xcdcac3,0xb4b8ba,0x8d9aa5,0xc2b9aa,0x8d6d60,0xa8a59e]]
 const data={position:[],normal:[],uv:[],color:[]},tone=new T.Color()
 const put=(points,n,uv,k=1)=>points.forEach((p,i)=>{data.position.push(...p);data.normal.push(...n);data.uv.push(...(uv?uv[i]:[0,0]));data.color.push(tone.r*k,tone.g*k,tone.b*k)})
 // Buildings inside the map that are modelled in detail elsewhere are known by their walls.
 const {park}=tashkentParkPlan(),apart=[[82,420,90]]
 const walls=buildings.filter(b=>max(b.w??22,b.d??22)>2.5&&(b.h??22)>2.5)
 const modelled=p=>{
  const x=p.reduce((s,q)=>s+q[0],0)/p.length,z=p.reduce((s,q)=>s+q[1],0)/p.length
  if(inside(park,x,z)||apart.some(([a,b,r])=>hypot(a-x,b-z)<r))return true
  return walls.some(b=>inside(p,b.x,b.z)||hypot(b.x-x,b.z-z)<min(b.w??22,b.d??22)/2||p.some((q,i)=>{const r=p[(i+1)%p.length];return hypot((q[0]+r[0])/2-b.x,(q[1]+r[1])/2-b.z)<2.5}))
 }
 const built=[],added=[],others=[]
 for(const [tall,kind,touches,q] of tashkentAround.buildings){
  let p=shape(q)
  if(tashkentStadium.stands(p)||tashkentLandmarks.stands(p))continue
  if(modelled(p)){others.push(p);continue}
  const area=p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0)/2
  if(area<0)p.reverse()
  const h=tall/10,levels=p.map(a=>surface(...a)),low=min(...levels)-.4,top=(min(...levels)+max(...levels))/2+h
  const pick=list=>list[kind][random()*list[kind].length|0],wall=pick(WALLS),roof=pick(ROOFS),shade=.9+random()*.2
  const floors=max(1,round(h/(h<7?3.4:3.1))),bay=kind?3.3:4.6
  built.push(p)
  p.forEach((a,i)=>{
   const b=p[(i+1)%p.length],l=hypot(b[0]-a[0],b[1]-a[1])
   if(l<.05)return
   const n=[(b[1]-a[1])/l,0,-(b[0]-a[0])/l],u=l<bay*.8?0:round(l/bay)/4,v0=-(top-h-low)/h*floors/4,v=floors/4
   tone.setHex(wall)
   const [A,B,C,D]=[[a[0],low,a[1]],[b[0],low,b[1]],[b[0],top,b[1]],[a[0],top,a[1]]]
   put([A,C,B,A,D,C],n,[[0,v0],[u,v],[u,v0],[0,v0],[0,v],[u,v]],shade)
   if(touches&&max(abs(a[0]+b[0]),abs(a[1]+b[1]))/2<EDGE+4)
    buildings.push({x:(a[0]+b[0])/2+n[0]*-.4,z:(a[1]+b[1])/2+n[2]*-.4,y:low+h/2,w:l,h:h+1,d:.8,angle:atan2(a[1]-b[1],b[0]-a[0])})
  })
  if(touches)added.push(p[0])
  tone.setHex(roof)
  // Small houses have a hipped roof, everything else a flat one.
  const x=p.reduce((s,a)=>s+a[0],0)/p.length,z=p.reduce((s,a)=>s+a[1],0)/p.length
  const convex=p.length<7&&p.every((a,i)=>{const b=p[(i+1)%p.length],d=p[(i+2)%p.length];return (b[0]-a[0])*(d[1]-b[1])-(b[1]-a[1])*(d[0]-b[0])>=-.5})
  if(kind===0&&convex){
   const rise=min(2.4,Math.sqrt(abs(area))*.16)
   p.forEach((a,i)=>{
    const b=p[(i+1)%p.length],l=hypot(b[0]-a[0],b[1]-a[1])||1,out=[(b[1]-a[1])/l,-(b[0]-a[0])/l],reach=max(.5,(a[0]-x)*out[0]+(a[1]-z)*out[1]),k=hypot(rise,reach)
    put([[a[0],top,a[1]],[x,top+rise,z],[b[0],top,b[1]]],[out[0]*rise/k,reach/k,out[1]*rise/k],null,shade)
   })
  }else for(const f of T.ShapeUtils.triangulateShape(p.map(a=>new T.Vector2(...a)),[])){
   const [a,b,d]=f.map(i=>p[i]),up=(b[1]-a[1])*(d[0]-a[0])-(b[0]-a[0])*(d[1]-a[1])>0
   put((up?[a,b,d]:[a,d,b]).map(q=>[q[0],top,q[1]]),[0,1,0],null,shade)
  }
 }
 const material=tashkentGround.haze(new T.MeshLambertMaterial({map,vertexColors:true}))
 material.userData.shades=true
 tashkentStadium.build({T,scene,surface})
 tashkentLandmarks.build({T,scene,surface,renderer})
 const root=new T.Group()
 root.name='City around'
 tashkentCells(T,root,{position:[data.position,3],normal:[data.normal,3],uv:[data.uv,2],color:[data.color,3]},material,{cell:440})

 // --- Trees: along the streets, on greens and in the yards, wherever nothing else stands.
 const R=1080,scale=.5,n=2*R*scale,plan=document.createElement('canvas'),d=plan.getContext('2d',{willReadFrequently:true})
 plan.width=plan.height=n
 d.setTransform(scale,0,0,scale,n/2,n/2);d.lineJoin=d.lineCap='round';d.strokeStyle=d.fillStyle='#fff'
 const trace=(p,close)=>{d.beginPath();for(const q of p)d.lineTo(q[0],q[1]);if(close)d.closePath()}
 d.lineWidth=7
 for(const p of [...built,...others,...tashkentStadium.taken,...tashkentLandmarks.taken]){trace(p,true);d.fill();d.stroke()}
 for(const [w,,q] of tashkentAround.roads){d.lineWidth=w+4;trace(shape(q));d.stroke()}
 for(const [w,p] of tashkentStadium.lanes){d.lineWidth=w+4;trace(p);d.stroke()}
 d.lineWidth=4;trace(tashkentTunnel.edge,true);d.fill();d.stroke()
 for(const [line,q] of tashkentAround.water){d.lineWidth=line?14:4;trace(shape(q),!line);if(!line)d.fill();d.stroke()}
 const taken=d.getImageData(0,0,n,n).data,spots=[]
 const plant=(x,z,h)=>{
  if(max(abs(x),abs(z))<EDGE+9||max(abs(x),abs(z))>R-4)return
  const i=4*(floor(z*scale+n/2)*n+floor(x*scale+n/2))+3
  if(taken[i])return
  // Crowns do not grow through each other.
  for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const k=i+4*(a*n+b);if(k>=0&&k<taken.length)taken[k]=1}
  spots.push([x,z,h])
 }
 const thin=small?.4:1
 for(const [w,big,q] of tashkentAround.roads){
  const p=shape(q)
  for(let i=1;i<p.length;i++){
   const a=p[i-1],b=p[i],l=hypot(b[0]-a[0],b[1]-a[1])||1
   for(let s=random()*9;s<l;s+=big?9:12)for(const side of [-1,1])if(random()<(big?.7:.45)*thin){
    const o=side*(w/2+3.6+random()*2),x=a[0]+(b[0]-a[0])*s/l,z=a[1]+(b[1]-a[1])*s/l
    plant(x-(b[1]-a[1])/l*o,z+(b[0]-a[0])/l*o,big?8+random()*4:5+random()*4)
   }
  }
 }
 for(const q of tashkentAround.green){
  const p=shape(q),span=k=>[min(...p.map(a=>a[k])),max(...p.map(a=>a[k]))],[x0,x1]=span(0),[z0,z1]=span(1)
  for(let x=x0;x<x1;x+=9)for(let z=z0;z<z1;z+=9){const X=x+random()*8,Z=z+random()*8;if(random()<.5*thin&&inside(p,X,Z))plant(X,Z,5+random()*6)}
 }
 for(const p of built)if(random()<.8*thin){const a=p[random()*p.length|0],t=random()*2*PI,r=5+random()*5;plant(a[0]+r*Math.cos(t),a[1]+r*Math.sin(t),4+random()*4.5)}
 // Open ground: loose groups. The city is full of trees that no map shows.
 for(let x=-R;x<R;x+=12)for(let z=-R;z<R;z+=12){
  const X=x+random()*11,Z=z+random()*11,group=.5+.5*Math.sin(X*.041+1.7*Math.sin(Z*.029))*Math.sin(Z*.047+1.3*Math.sin(X*.025))
  if(random()<(.2+.6*group)*thin)plant(X,Z,5+random()*6)
 }
 // Two rough masses of leaves on a stem, 1 m high.
 const parts=[[new T.IcosahedronGeometry(.3,0).scale(1,.95,1).translate(.04,.66,0),1],[new T.IcosahedronGeometry(.22,0).translate(-.13,.55,.12),.8],[new T.CylinderGeometry(.018,.026,.45,3,1,true).toNonIndexed().translate(0,.22,0),0]]
 const tree=new T.BufferGeometry(),t={position:[],normal:[],color:[]}
 for(const [part,k] of parts){const q=part.attributes;for(let i=0;i<q.position.count;i++){const y=q.position.getY(i),s=k*(.62+.6*(y-.35));t.position.push(q.position.getX(i),y,q.position.getZ(i));t.normal.push(q.normal.getX(i),q.normal.getY(i),q.normal.getZ(i));t.color.push(...(k?[s,s,s]:[.55,.35,.5]))}}
 for(const k in t)tree.setAttribute(k,new T.Float32BufferAttribute(t[k],3))
 const leaves=tashkentGround.haze(new T.MeshLambertMaterial({vertexColors:true})),greens=[0x46672c,0x3c5b28,0x546f35,0x647536,0x35562f]
 leaves.userData.shades=true
 // One group for each side of the map, so those behind the camera are skipped.
 const sectors=new Map(),pose=new T.Object3D()
 for(const s of spots){const k=floor((atan2(s[1],s[0])/PI+1)*4)%8;if(!sectors.has(k))sectors.set(k,[]);sectors.get(k).push(s)}
 for(const list of sectors.values()){
  const mesh=new T.InstancedMesh(tree,leaves,list.length)
  list.forEach(([x,z,h],i)=>{
   pose.position.set(x,surface(x,z)-.1,z);pose.rotation.y=random()*6.28;pose.scale.set(h*(.95+random()*.3),h,h*(.95+random()*.3));pose.updateMatrix()
   mesh.setMatrixAt(i,pose.matrix);mesh.setColorAt(i,tone.setHex(greens[random()*greens.length|0]).multiplyScalar(.6+random()*.25))
  })
  root.add(mesh)
 }
 scene.add(root)
 return {built:built.length,added,trees:spots.length}
}
