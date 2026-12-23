// Tashkent Planetarium in Tashkent City Park: two halls side by side with a round lobby in the
// corner between them. Outline © OpenStreetMap contributors (ODbL). Heights, signs and glazing are
// solved from a photograph of the south front; its four corners all came out at 10.4-10.6 m.
// No photograph of the north side was found, so that side simply continues the same cladding.

function buildTashkentPlanetarium({T,kit,buildings,surface}){
 // Local x runs south-east and local z south-west; the origin is the centre of the lobby.
 const X=-49.3,Z=180.6,yaw=-.896,base=surface(-50,196),R=12.9,FRONT=.675
 const top=10.5,west=[-26.4,.3,-8,12.9],east=[-17.4,10.6,-23.6,-7.6]
 const WOOD=[0x7a4a30,0x8a5638,0x6b3f29,0x93603f],COPPER=0xc47238,PALE=0xd9dad6
 const styles={
  dark:{h:4,paint:()=>(p,w,h)=>{p.wall(0,0,w,h,'#26272a');for(let x=0;x<w;x+=1.2)p.wall(x,0,.05,h,'#17181a')}},
  panel:{h:5,paint:()=>(p,w,h)=>{p.wall(0,0,w,h,'#55575b');for(let x=0;x<w;x+=1.5)p.wall(x,0,.04,h,'#3a3c40');p.wall(0,0,w,.04,'#3a3c40');p.wall(0,2.5,w,.04,'#3a3c40')}},
  stone:{h:4.4,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#c9c5bc')
   for(let y=0;y<h;y+=1.1)for(let x=0;x<w;x+=1.2)p.wall(x+.02,y+.02,1.16,1.06,['#cfcbc2','#c6c2b8','#d3d0c8'][Math.floor(p.random()*3)])
  }},
  // Doors in the middle, posters of the starry sky at both ends.
  entrance:{h:3.7,paint:()=>(p,w,h)=>{
   const n=12,q=w/n
   for(let i=0;i<n;i++){
    const poster=i<3||i>8
    p.glass(i*q,0,q,2.6,poster?'#2b2360':'#7f929b',.35,0);p.glass(i*q,2.6,q,h-2.6,poster?'#5a2a78':'#9fb3bb',.3,0)
    if(!poster)continue
    for(let k=0;k<26;k++)p.wall(i*q+p.random()*q,p.random()*h,.05,.05,['#fff','#b9a4ff','#e58be0','#7fb7ff'][k%4])
    p.wall(i*q+.16,.95,q-.32,1.25,['#c9d3e8','#2d6fb4','#b8538f'][i%3]);p.wall(i*q+.24,1.05,q-.48,.35,'#1b1d3a')
   }
   for(let i=0;i<=n;i++)p.wall(i*q-.035,0,.07,h,'#e4e6e6')
   p.wall(0,2.56,w,.08,'#e4e6e6');p.wall(0,h-.08,w,.08,'#e4e6e6')
  }}
 }
 const {root,random,face,flat,block,onWall,length,curve,band,cap,sign,finish}=kit.building({name:'Tashkent Planetarium',x:X,y:base,z:Z,yaw,styles})
 // Part of a circle, left to right as seen from outside; angles turn from local x to local z.
 function arc(r,from,to,cx=0,cz=0){
  const n=Math.max(2,Math.ceil(Math.abs(from-to)/.08)),out=[]
  for(let i=0;i<=n;i++){const a=from+(to-from)*i/n,c=Math.cos(a),s=Math.sin(a);out.push({x:cx+r*c,z:cz+r*s,nx:c,nz:s,s:Math.abs(from-to)*r*i/n})}
  return out
 }
 // --- West hall: upright boards over a dark wall, under a pale roof that stands out.
 for(const s of 'senw'){
  face(s,west,-2,top-.5,['dark'])
  const w=length(s,west),n=Math.round(w/.78)
  for(let i=0;i<n;i++){
   const low=.15+random()*.5
   onWall(s,west,(i+.5)*w/n,(low+top-.9)/2,.46,top-.9-low,.16,WOOD[Math.floor(random()*4)])
  }
 }
 const eaves=[west[0]-1,west[1]+1,west[2]-1,west[3]+1]
 flat(eaves,top);flat(eaves,top-.45,false,0x4a4b4e)
 for(const s of 'senw')onWall(s,eaves,length(s,eaves)/2,top-.2,length(s,eaves)+.1,.55,.12,PALE)
 for(const [x,z] of [[-19,-2],[-9,5]])block(x,top+.5,z,2.4,1,1.8,0x9fa3a5)
 // --- East hall: a copper frame round dark walls.
 for(const s of 'senw'){
  const w=length(s,east)
  face(s,east,-2,top,[s==='s'?'panel':'dark'])
  onWall(s,east,w/2,top-.45,w+.6,1.1,.3,COPPER)
  for(const t of [.55,w-.55])onWall(s,east,t,(top-1)/2,1.1,top-1,.3,COPPER)
  onWall(s,east,w/2,.2,w,.5,.3,COPPER)
  if(s!=='s')for(let i=0,n=Math.round((w-2.4)/.8);i<=n;i++)onWall(s,east,1.2+(w-2.4)*i/n,5,.2,9,.2,0x55585e)
 }
 flat(east,top+.05)
 for(const [x,z] of [[-10,-16],[2,-14]])block(x,top+.5,z,2.6,1,2,0x9fa3a5)
 // --- Lobby drum.
 const left=1.6,right=-.62,glass=.43
 curve(arc(R,left,FRONT+glass),-2,4.4,['stone'])
 curve(arc(R,FRONT+glass,FRONT-glass),0,3.7,['entrance'])
 curve(arc(R,FRONT+glass,FRONT-glass),-2,0,null,0x8f8c86)
 curve(arc(R,FRONT+glass,FRONT-glass),3.7,4.4,null,PALE)
 curve(arc(R,FRONT-glass,right),-2,4.4,['stone'])
 band(arc(R,left,right),4.4,1.75,.25,0xe2e2de)
 band(arc(R,left,right),5.95,.18,.45,0xf0f0ec)
 cap(arc(R+.1,Math.PI*2,0),5.9,0x8d8f90)
 // Narrow windows in the stone east of the entrance.
 for(let a=FRONT-glass-.16;a>right+.16;a-=.2)block(Math.cos(a)*R,2,Math.sin(a)*R,.5,2.6,.3,0x26343c,Math.PI/2-a)
 // Canopy ring with radial steel ribs under it.
 const from=1.5,to=-.42
 for(const [r,h,d,c] of [[R,.16,3.4,0xe6e6e2],[R+3.35,.34,.12,0x8b8f92]])band(arc(r,from,to),4.2,h,d,c)
 for(let a=from;a>=to;a-=.075)block(Math.cos(a)*(R+1.75),4.08,Math.sin(a)*(R+1.75),.07,.2,3.3,0x3b3d40,Math.PI/2-a)
 for(const a of [from-.03,FRONT+.52,FRONT-.52,to+.03])block(Math.cos(a)*(R+3),2.05,Math.sin(a)*(R+3),.16,4.3,.16,0x3b3d40)
 // --- Both lines of the name stand free along the curve.
 function letters(text,r,y,h,w){
  const c=document.createElement('canvas'),g=c.getContext('2d')
  c.width=1024;c.height=Math.round(1024*h/w)
  g.fillStyle='#fff';g.textAlign='center';g.textBaseline='alphabetic';g.font='900 100px Arial,sans-serif'
  const m=g.measureText(text),tall=m.actualBoundingBoxAscent
  g.setTransform(1000/m.width,0,0,(c.height-8)/tall,512,c.height-4);g.fillText(text,0,0)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  const position=[],uv=[],index=[],n=24
  for(let i=0;i<=n;i++){
   const a=FRONT+w/r*(.5-i/n)
   for(const k of [0,1]){position.push(Math.cos(a)*r,y+k*h,Math.sin(a)*r);uv.push(i/n,k)}
   if(i<n)index.push(2*i,2*i+2,2*i+3,2*i,2*i+3,2*i+1)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(position,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setIndex(index)
  root.add(new T.Mesh(geometry,new T.MeshBasicMaterial({map,alphaTest:.4,side:T.DoubleSide})))
 }
 letters('PLANETARIUM',R+2.6,4.7,1.15,9.2)
 letters('TASHKENT',R+.5,6.15,1,5.5)
 // --- Round blue signs on the two walls that face the visitor.
 const disc=g=>{
  g.beginPath();g.arc(512,128,126,0,7);g.fillStyle='#14204f';g.fill()
  g.lineWidth=5;g.strokeStyle='#2f5fb0';g.stroke()
  for(let i=0;i<70;i++){const a=random()*6.28,r=random()*116;g.fillStyle=i%3?'#7f9be0':'#fff';g.fillRect(512+Math.cos(a)*r,128+Math.sin(a)*r,2,2)}
  g.fillStyle='#fff';g.textAlign='center';g.font='900 33px Arial,sans-serif'
  g.fillText('TASHKENT',512,116);g.font='900 29px Arial,sans-serif';g.fillText('PLANETARIUM',512,150)
 }
 sign(disc,(west[0]+west[1])/2,4.5,west[3]+.4,5.6,'s')
 sign(disc,east[1]+.5,5.65,(east[2]+east[3])/2,5.8,'e')
 // --- Round benches on the square: a pale bowl with a wooden seat.
 const c=Math.cos(yaw),s=Math.sin(yaw),local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
 for(const [wx,wz] of [[-35,204],[-65,206]]){
  const [x,z]=local(wx,wz),y=surface(wx,wz)-base,ring=r=>arc(r,Math.PI*2,0,x,z)
  curve(ring(1.9),y-.3,y+.42,null,0xdcdad3)
  band(ring(1.5),y+.42,.12,.62,0x7a4a30)
  curve(ring(1.5),y+.4,y+.7,null,0xdcdad3)
  cap(ring(1.5),y+.7,0x55703a)
  buildings.push({x:wx,z:wz,y:base+y+.3,w:3.2,h:1,d:3.2,angle:.4})
 }
 finish()
 const put=(x,z,w,d,turn,parts)=>kit.solid(buildings,{x:X+x*c+z*s,z:Z-x*s+z*c,y:base+4,w,h:14,d,yaw:yaw+turn,parts})
 for(const [x0,x1,z0,z1] of [west,east])put((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,0,2)
 for(let a=left-.2;a>right;a-=.4)put(Math.cos(a)*(R-2),Math.sin(a)*(R-2),5.3,4,Math.PI/2-a,1)
}
