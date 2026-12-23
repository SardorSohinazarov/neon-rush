// The old television tower of 1956 on Botir Zokirov street. Outline © OpenStreetMap contributors
// (ODbL). Widths, colour bands and heights are measured on two street panoramas of 2026, 115 and
// 213 m away; both put the tip at 204-208 m, the published 186 m seems to leave out the antenna.

function buildTashkentTvTower({T,kit,buildings,surface}){
 const X=639.2,Z=-274.1,yaw=-.09,base=surface(X,Z)
 const RED=0xb02a32,PALE=0xe9e2d2,SHAFT=0x2b3a63,GREY=0xb9bec2
 const {root,block,band,cap,finish}=kit.building({name:'Old TV tower',x:X,y:base,z:Z,yaw,styles:{}})
 // Height and side of the square frame at every ring.
 const rings=[[1.2,20.6],[15,18.5],[30,16.3],[38,15.1],[46,13.9],[54.5,12.7],[63,11.6],[73.5,10.5],[84.5,9.4],[97,8.2],[105.5,7.4],[113.5,6.7],[122,5.9],[130,5.2],[136.5,4.6],[143,4]]
 const paint=y=>y<30||y>46&&y<63||y>75&&y<97||y>113.5&&y<130||y>178&&y<194?RED:PALE
 const bars=[]
 const bar=(a,b,r,colour)=>bars.push([a,b,r,colour??paint((a[1]+b[1])/2)])
 const corner=(i,h)=>[[-h,h],[h,h],[h,-h],[-h,-h]][i%4]
 // One storey of a square frame: legs, a ring on top and crossed braces on every side.
 function storey(y0,s0,y1,s1,leg,ring,brace){
  for(let i=0;i<4;i++){
   const at=(k,s,y)=>{const [x,z]=corner(k,s/2);return [x,y,z]}
   bar(at(i,s0,y0),at(i,s1,y1),leg)
   bar(at(i,s1,y1),at(i+1,s1,y1),ring)
   if(brace){bar(at(i,s0,y0),at(i+1,s1,y1),brace);bar(at(i+1,s0,y0),at(i,s1,y1),brace)}
  }
 }
 for(let i=1;i<rings.length;i++){
  const [y0,s0]=rings[i-1],[y1,s1]=rings[i],k=1-y0/260
  storey(y0,s0,y1,s1,.42*k,.2*k,.13*k)
  // Inner diagonals that carry the lift shaft.
  if(i%2===0)for(const q of [0,1]){const [x,z]=corner(q,s1/2);bar([x,y1,z],[-x,y1,-z],.13*k)}
 }
 // Upper mast, the caged drum on it and the last antenna.
 for(let y=143;y<187;y+=4.5)storey(y,y<158?2.6:2.1,y+4.5,y+4.5<158?2.6:2.1,.13,.07,.06)
 for(const y of [188,194])storey(y-.2,3.6,y,3.6,.1,.16,0)
 storey(188,3.6,194,3.6,.12,.1,.08)
 bar([0,194,0],[0,204,0],.16,GREY)
 for(const y of [196.5,199,201.5])for(const a of [0,Math.PI/2])bar([-Math.cos(a)*1.1,y,-Math.sin(a)*1.1],[Math.cos(a)*1.1,y,Math.sin(a)*1.1],.05,GREY)
 // Lift shaft in the middle, dark blue, with its ladder.
 for(let i=0;i<4;i++){const [x,z]=corner(i,.55);bar([x,1,z],[x,143,z],.1,SHAFT)}
 for(let y=4;y<142;y+=3)for(let i=0;i<4;i++){const [x,z]=corner(i,.55),[u,v]=corner(i+1,.55);bar([x,y,z],[u,y+3,v],.05,SHAFT)}
 // Two eight-sided platforms round the mast.
 const octagon=r=>{const out=[];for(let i=0;i<=8;i++){const a=Math.PI/8-i*Math.PI/4;out.push({x:Math.cos(a)*r,z:Math.sin(a)*r,nx:Math.cos(a),nz:Math.sin(a),s:i})}return out}
 for(const [y,r] of [[148.3,4.4],[157.4,4]]){
  band(octagon(1.2),y,.35,r-1.2,RED)
  cap(octagon(1.25),y+.34,RED)
  for(const h of [.8,1.3])for(let i=0,p=octagon(r-.1);i<8;i++){
   bar([p[i].x,y+h,p[i].z],[p[i+1].x,y+h,p[i+1].z],.05,RED)
   bar([p[i].x,y+.3,p[i].z],[p[i].x,y+1.3,p[i].z],.06,RED)
  }
  for(const p of octagon(r-.6).slice(1))bar([p.x,y,p.z],[p.x*.42,y-4.5,p.z*.42],.09,RED)
 }
 // Service decks of the wide part: a pale frame at 46 m, and a balcony on the east at 78 m.
 for(const side of [-1,1]){block(0,46.1,side*6.6,13.9,.18,1.2,PALE);block(side*6.6,46.1,0,1.2,.18,13.9,PALE)}
 for(const y of [72,79]){block(6.4,y,0,2.6,.25,3,PALE);for(const z of [-1.4,1.4])bar([7.6,72,z],[7.6,79,z],.08,PALE)}
 // Flat aerials of the mobile networks on the legs.
 for(const [y,s] of [[48.5,13.6],[44,14.2]])for(let i=0;i<4;i++){const [x,z]=corner(i,s/2+.4);block(x,y,z,.35,2.2,.35,0xd5d8d8)}
 // Concrete footings.
 for(let i=0;i<4;i++){
  const [x,z]=corner(i,10.3),c=Math.cos(yaw),s=Math.sin(yaw)
  block(x,.1,z,2.6,2.6,2.6,0x9b9990)
  kit.solid(buildings,{x:X+x*c+z*s,z:Z-x*s+z*c,y:base+2,w:2.6,h:8,d:2.6,yaw,parts:1})
 }
 finish()
 const steel=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,5,1,true),new T.MeshStandardMaterial({roughness:.65,metalness:.15}),bars.length)
 const pose=new T.Object3D(),up=new T.Vector3(0,1,0),colour=new T.Color()
 bars.forEach(([a,b,r,c],i)=>{
  const from=new T.Vector3(...a),to=new T.Vector3(...b),along=to.clone().sub(from),long=along.length()
  pose.position.copy(from).add(to).multiplyScalar(.5)
  pose.quaternion.setFromUnitVectors(up,along.divideScalar(long))
  pose.scale.set(r,long,r);pose.updateMatrix()
  steel.setMatrixAt(i,pose.matrix);steel.setColorAt(i,colour.setHex(c))
 })
 root.add(steel)
 // Radio relay dishes, each on the leg it hangs from.
 const dish=new T.InstancedMesh(new T.CylinderGeometry(1.25,.8,1.1,14),new T.MeshStandardMaterial({color:0xc9ced2,roughness:.6}),4)
 ;[[5.6,93,1.2,0],[6.4,83,-1.5,0],[-6,81.5,3.5,Math.PI],[1.5,82,6,-Math.PI/2]].forEach(([x,y,z,turn],i)=>{
  pose.position.set(x,y,z);pose.rotation.set(0,turn,-Math.PI/2);pose.scale.set(1,1,1);pose.updateMatrix()
  dish.setMatrixAt(i,pose.matrix)
 })
 root.add(dish)
 // Red warning lights.
 const lamps=new T.InstancedMesh(new T.SphereGeometry(.35,6,5),new T.MeshBasicMaterial({color:0xff3020}),9)
 const lights=[[0,204,0],...[[97,8.2],[158.9,5.6]].flatMap(([y,s])=>[0,1,2,3].map(i=>{const [x,z]=corner(i,s/2);return [x,y,z]}))]
 lights.forEach(([x,y,z],i)=>{pose.position.set(x,y,z);pose.rotation.set(0,0,0);pose.scale.set(1,1,1);pose.updateMatrix();lamps.setMatrixAt(i,pose.matrix)})
 root.add(lamps)
}
