// State Conservatory of Uzbekistan on Botir Zokirov street. Outline © OpenStreetMap contributors
// (ODbL). Heights, bays and the portico are measured on a frontal photograph whose scale comes from
// the outline; the corner balconies follow a photograph of one corner. The concert hall at the back
// was seen only from the air, so its walls repeat the wings.
function buildTashkentConservatory({T,kit,buildings,surface}){
 const X=574,Z=273.5,yaw=-.0923,C=Math.cos(yaw),S=Math.sin(yaw)
 const world=(x,z)=>[X+x*C+z*S,Z-x*S+z*C],ground=(x,z)=>surface(...world(x,z))
 const {hypot,atan2,acos,sin,cos,round,sqrt,PI}=Math
 // The floor lies level with the highest ground around the walls.
 const base=Math.max(...[[-20,-81],[20,-81],[45,-26],[72,-28],[101,1],[72,31],[46,28],[17,83],[-20,83]].map(q=>ground(...q)))+.05
 const LOW=5.1,FRIEZE=18,TOP=21,HIGH=22.3,LOGGIA=5.5
 const CREAM='#dfc48c',WALL=0xdfc48c,WHITE=0xebdab4,GRANITE=0x39423f,GREY=0x9a9c99
 // Window with a round or a pointed head, in both pictures of a facade.
 function opening(p,x,y,w,h,pointed,colour,gloss){
  for(const [g,c] of [[p.a,colour],[p.b,gloss]]){
   g.fillStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y)
   if(pointed){const s=y+h-w*.8;g.lineTo(x+w,s);g.quadraticCurveTo(x+w*.98,s+w*.4,x+w/2,y+h);g.quadraticCurveTo(x+w*.02,s+w*.4,x,s)}
   else g.arc(x+w/2,y+h-w/2,w/2,0,PI)
   g.closePath();g.fill()
  }
 }
 const styles={
  // Ground floor of a bay: an arched window in a white surround.
  low:{h:LOW,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,CREAM);p.wall(0,.7,w,.5,'#ebdab4');p.wall(0,0,w,.7,'#39423f')
   opening(p,w/2-1.65,.7,3.3,3.55,false,'#efe0be','#000')
   opening(p,w/2-1.2,.7,2.4,3.05,false,'#3b2f28','#ccc')
   p.wall(w/2-.05,.7,.1,2.9,'#6d5a48');p.wall(w/2-1.2,2.4,2.4,.1,'#6d5a48')
  }},
  // Bronze glass over two floors, and a pair of pointed windows above it.
  mid:{h:FRIEZE-LOW,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,CREAM)
   const x=w/2-1.75
   for(let i=0;i<4;i++)for(let k=0;k<6;k++)p.glass(x+i*.875,.35+k*1.36,.875,1.36,i%3?'#8a6a4c':'#7a5c43',.45,.04)
   for(let i=0;i<5;i++)p.wall(x+i*.875-.035,.35,.07,8.16,'#3a2d25')
   for(let k=0;k<7;k++)p.wall(x,.35+k*1.36-.035,3.5,.07,'#3a2d25')
   p.wall(0,8.75,w,.12,'#cdbb91');p.wall(0,12.3,w,.12,'#cdbb91')
   for(const s of [-1,1]){opening(p,w/2+s*.86-.6,9.45,1.2,2.4,true,'#efe0be','#000');opening(p,w/2+s*.86-.48,9.5,.96,2.15,true,'#46362c','#ccc')}
  }},
  blank:{h:HIGH,paint:()=>(p,w,h)=>{p.wall(0,0,w,h,CREAM);p.wall(0,.7,w,1,'#ebdab4');p.wall(0,0,w,.7,'#39423f');p.wall(0,LOW,w,.28,'#ebdab4')}},
  // Four floors behind the columns of the portico, with the dark green door.
  porch:{h:FRIEZE,paint:({door})=>(p,w,h)=>{
   p.wall(0,0,w,h,CREAM)
   const n=round(w/5.85),q=w/n
   for(let i=0;i<n;i++)for(const s of [-1,1]){
    const x=(i+.5)*q+s*1.05-.72
    p.glass(x,.5,1.44,2.1,'#6a5545',.4,0)
    p.glass(x,4.8,1.44,2.8,'#5d4a3d',.4,.05);p.glass(x,9,1.44,2.5,'#5d4a3d',.4,.05)
    p.wall(x+.69,4.8,.06,6.7,'#2c241f')
    opening(p,x,12.9,1.44,2.5,true,'#46362c','#ccc')
   }
   for(const y of [3.6,8.1,12.1])p.wall(0,y,w,.2,'#ebdab4')
   if(door){
    p.wall(w/2-2.5,0,5,8.1,'#24352f')
    for(let i=0;i<4;i++)for(let k=0;k<3;k++)p.glass(w/2-1.9+i*.95,.1+k*1.9,.9,1.8,'#7a6a58',.35,0)
   }
  }},
  plain:{h:6,paint:()=>(p,w,h)=>p.wall(0,0,w,h,CREAM)},
  lantern:{h:4,paint:()=>(p,w,h)=>{for(let x=0;x<w-.1;x+=1.5)p.glass(x,0,1.5,h,'#5f7376',.3,0);for(let x=0;x<w;x+=1.5)p.wall(x,0,.09,h,'#8d9896')}}
 }
 const b=kit.building({name:'State Conservatory',x:X,y:base,z:Z,yaw,styles}),{quad,wall,block,volume,curve,band,rounded,sign}=b
 // A straight wall from its left end to its right as seen from outside.
 function side(a,c){
  const w=hypot(c[0]-a[0],c[1]-a[1]),dx=(c[0]-a[0])/w,dz=(c[1]-a[1])/w,turn=atan2(-dz,dx)
  const at=(t,y,o=0)=>[a[0]+dx*t-dz*o,y,a[1]+dz*t+dx*o]
  return {w,at,turn,
   panel(style,from,to,lo,hi,o=0,colour){
    const m=style&&wall(style,to-from),v=m&&(hi-lo)/m.h
    quad(at(from,lo,o),at(to,lo,o),at(to,hi,o),at(from,hi,o),m?{uv:[[0,0],[m.n,0],[m.n,v],[0,v]],layer:m.layer}:{colour})
   },
   box(t,y,o,bw,h,d,colour){const p=at(t,y,o);block(p[0],y,p[2],bw,h,d,colour,turn)}
  }
 }
 // Granite foot down to the falling ground.
 const foot=s=>s.panel(null,0,s.w,-2.5,0,0,GRANITE)
 // White cornice with a row of brackets, over the plain frieze.
 function cornice(s,lo=FRIEZE,hi=TOP){
  s.panel(null,0,s.w,lo,hi,0,WALL)
  s.box(s.w/2,lo+.12,.18,s.w+.36,.24,.36,WHITE)
  s.box(s.w/2,hi-.3,.45,s.w+.9,.6,.9,WHITE)
  s.box(s.w/2,hi-2.05,.2,s.w+.4,.18,.4,WHITE)
  const n=round(s.w/1.1)
  for(let i=0;i<n;i++)s.box((i+.5)*s.w/n,hi-1.22,.24,.62,1.2,.48,WHITE)
 }
 function pier(s,t){
  s.box(t,6.6,.22,1.45,13.2,.44,WHITE);s.box(t,12.75,.34,1.75,1.3,.68,WHITE);s.box(t,.95,.3,1.7,.5,.6,WHITE)
  s.box(t,15.6,.12,1.1,4.7,.24,WHITE)
 }
 // Row of bays; the corners given by `open` belong to a balcony and stand free above the first floor.
 function facade(a,c,{open=[0,0],blank=0,piers=true}={}){
  const s=side(a,c),from=open[0]?LOGGIA:0,to=s.w-(open[1]?LOGGIA:0),x0=from+(open[0]?blank:0),x1=to-(open[1]?blank:0)
  const n=Math.max(1,round((x1-x0)/6.1)),q=(x1-x0)/n
  foot(s);cornice(s)
  for(let i=0;i<n;i++){
   const x=x0+i*q
   s.panel(['low'],x,x+q,0,LOW);s.panel(['mid'],x,x+q,LOW,FRIEZE)
   s.box(x+q/2,LOW+.2,.2,3.9,.25,.4,WHITE)
  }
  if(piers)for(let i=0;i<=n;i++)pier(s,Math.max(.72,Math.min(s.w-.72,x0+i*q)))
  if(blank)for(const [on,l,r] of [[open[0],from,x0],[open[1],x1,to]])if(on)s.panel(['blank'],l,r,0,FRIEZE)
  for(const [on,l] of [[open[0],0],[open[1],to]])if(on)s.panel(['low'],l,l+LOGGIA,0,LOW)
  return s
 }
 // --- Round column with a base and a flared capital.
 const rings=new Map()
 function column(x,z,lo,hi,r,colour){
  const ring=k=>{
   if(!rings.has(k))rings.set(k,rounded(k,k,k,0,0,3))
   return rings.get(k).map(q=>({...q,x:q.x+x,z:q.z+z}))
  }
  const cap=r*2.6
  curve(ring(r*1.35),lo,lo+r*.7,null,WHITE);b.cap(ring(r*1.35),lo+r*.7,WHITE)
  curve(ring(r),lo+r*.7,hi-cap,null,colour)
  curve(ring(r*1.12),hi-cap,hi-cap*.35,null,WHITE);curve(ring(r*1.4),hi-cap*.35,hi,null,WHITE)
 }
 // --- Open corner with two balconies: corner point and the directions into the building.
 function loggia(cx,cz,sx,sz){
  const x=cx+sx*LOGGIA,z=cz+sz*LOGGIA
  const inner=(p,q,nx,nz)=>{
   const flip=-(q[1]-p[1])*nx+(q[0]-p[0])*nz<0,s=flip?side(q,p):side(p,q)
   s.panel(null,0,s.w,LOW,FRIEZE,0,0xd6ba84)
   for(const y of [LOW,9.4,13.7])s.box(s.w*.5,y+1.4,.04,1.5,2.7,.08,0x3a2f29)
  }
  inner([x,cz],[x,z],-sx,0);inner([cx,z],[x,z],0,-sz)
  const box=[Math.min(cx,x),Math.max(cx,x),Math.min(cz,z),Math.max(cz,z)]
  b.flat(box,LOW,true,0xb9b2a4);b.flat(box,FRIEZE,false,0xd9ccaa)
  for(const y of [LOW,9.4,13.7]){
   if(y>LOW)block((cx+x)/2,y-.2,(cz+z)/2,LOGGIA,.45,LOGGIA,WHITE)
   for(const [px,pz,dx,dz] of [[cx+sx*.35,(cz+z)/2,0,1],[(cx+x)/2,cz+sz*.35,1,0]]){
    block(px,y+1.02,pz,dx?LOGGIA:.26,.14,dz?LOGGIA:.26,WHITE)
    for(let i=0;i<11;i++){const o=(i-5)*LOGGIA/11;block(px+dx*o,y+.5,pz+dz*o,.17,.95,.17,WHITE)}
   }
  }
  for(const [u,v] of [[.55,.55],[.55,LOGGIA-.5],[LOGGIA-.5,.55]])column(cx+sx*u,cz+sz*v,LOW,FRIEZE,.4,0xc2c7c9)
 }

 // --- The two wings.
 const north=[-19.8,20.6,-81.5,-20.5],south=[-19.8,17,22.3,83.4]
 facade([-19.8,-81.5],[-19.8,-20.5],{open:[1,0]})
 facade([20.6,-81.5],[-19.8,-81.5],{open:[1,1],blank:4})
 facade([20.6,-20.9],[20.6,-81.5],{open:[0,1]})
 facade([-19.8,22.3],[-19.8,83.4],{open:[0,1]})
 facade([-19.8,83.4],[17,83.4],{open:[1,1],blank:4})
 facade([17,83.4],[17,21.4],{open:[1,0]})
 loggia(-19.8,-81.5,1,1);loggia(20.6,-81.5,-1,1);loggia(-19.8,83.4,1,-1);loggia(17,83.4,-1,-1)
 // --- Middle part and the concert hall with its round end.
 const hall=[44.9,71.5,-26.5,28.4],drum={x:71.5,z:1.25,r:29.9}
 facade([44.9,-20.9],[20.6,-20.9]);facade([17,21.4],[46.4,21.4])
 facade([71.5,-26.5],[44.9,-26.5]);facade([46.4,28.4],[71.5,28.4])
 for(const [a,c] of [[[44.9,-26.5],[44.9,-20.9]],[[46.4,21.4],[46.4,28.4]],[[71.5,drum.z-drum.r],[71.5,-26.5]],[[71.5,28.4],[71.5,drum.z+drum.r]]]){
  const s=side(a,c);foot(s);s.panel(['blank'],0,s.w,0,FRIEZE);cornice(s)
 }
 const bend=15,round2=i=>{const a=PI/2-i*PI/bend;return [drum.x+drum.r*cos(a),drum.z+drum.r*sin(a)]}
 for(let i=0;i<bend;i++)facade(round2(i),round2(i+1),{piers:false})
 // One pier stands on every corner of the curve, turned halfway between its two sides.
 for(let i=1;i<bend;i++){
  const q=round2(i),a=PI/2-i*PI/bend,s=side([q[0]+sin(a),q[1]-cos(a)],[q[0]-sin(a),q[1]+cos(a)])
  pier(cos(a)*(s.at(0,0,1)[0]-s.at(0,0)[0])+sin(a)*(s.at(0,0,1)[2]-s.at(0,0)[2])>0?s:side([q[0]-sin(a),q[1]+cos(a)],[q[0]+sin(a),q[1]-cos(a)]),1)
 }
 // Way in to the hall: a canopy on columns round the middle of the curve.
 {
  const arc=(r,from=-.52,to=.52)=>Array.from({length:11},(_,i)=>{const a=to+(from-to)*i/10;return {x:drum.x+r*cos(a),z:drum.z+r*sin(a),nx:cos(a),nz:sin(a),s:r*(to-from)*i/10}})
  band(arc(drum.r),4.7,.7,4.2,WHITE)
  for(const i of [0,2,4,6,8,10]){const q=arc(drum.r+3.5)[i];column(q.x,q.z,-.4,4.7,.35,WHITE)}
 }

 // --- Roofs, a little below the cornice.
 const ROOF=TOP-.7
 for(const box of [north,south,[-10,44.9,-20.9,22],hall])b.flat(box,ROOF)
 {
  const p=[]
  for(let i=0;i<=bend;i++){const q=round2(i);p.push({x:q[0],z:q[1]})}
  p.push({...p[0]})
  b.cap(p,ROOF,0x8f918f)
 }
 // Glazed ridges over the corridors of the wings.
 for(const [x0,x1,z0,z1] of [[-5,6,-70,-27],[-6,4,30,72]]){
  const m=(x0+x1)/2,y=ROOF+.6,h=y+2.3
  volume([x0,x1,z0,z1],ROOF,y,{any:['lantern']})
  for(const [a,c,e,f] of [[[x0,y,z0],[x0,y,z1],[m,h,z1],[m,h,z0]],[[x1,y,z1],[x1,y,z0],[m,h,z0],[m,h,z1]]]){const l=wall(['lantern'],z1-z0);quad(a,c,e,f,{uv:[[0,0],[l.n,0],[l.n,1],[0,1]],layer:l.layer})}
  quad([x0,y,z1],[x1,y,z1],[m,h,z1],[m,h,z1],{colour:GREY,normals:Array(4).fill([0,0,1])})
  quad([x1,y,z0],[x0,y,z0],[m,h,z0],[m,h,z0],{colour:GREY,normals:Array(4).fill([0,0,-1])})
 }
 // Stage tower and the dark ribs over the auditorium.
 volume([44,58,-14,11],ROOF,ROOF+5.5,{any:['plain']},{parapet:WHITE})
 for(let i=0;i<13;i++){const z=-22+i*3.8,l=sqrt(Math.max(0,24*24-(z-drum.z)**2));block(drum.x+l/2-1,ROOF+.3,z,l+4,.6,1.6,0x55605f)}
 for(let i=0;i<6;i++)block(-16,ROOF+1,-9.5+i*4,9,.6,1.7,0x55605f)

 // --- Portico between two plain blocks: six columns under a round ring.
 const inside=[-14,15.2],back=-13,o={x:-8.3,z:.4,r:20.6},FLOOR=.5,RING=[18.5,23.5]
 volume([-20.9,-8,-20.9,inside[0]],0,HIGH,{w:['blank'],n:['blank'],s:['porch',{}]})
 volume([-20.9,-8,inside[1],22.4],0,HIGH,{w:['blank'],s:['blank'],n:['porch',{}]})
 for(const [a,c] of [[[-20.9,-20.9],[-20.9,inside[0]]],[[-20.9,inside[1]],[-20.9,22.4]]]){
  const s=side(a,c);foot(s);s.box(s.w/2,HIGH-.15,.12,s.w+.24,.3,.24,WHITE)
 }
 const rear=side([back,inside[0]],[back,inside[1]])
 rear.panel(['porch',{door:true}],0,rear.w,FLOOR,RING[0])
 rear.box(rear.w/2,8.7,.75,14.6,.3,1.5,WHITE);rear.box(rear.w/2,9.8,1.4,14.6,.14,.2,WHITE)
 for(let i=0;i<30;i++)rear.box(rear.w/2+(i-14.5)*.49,9.3,1.4,.16,.9,.16,WHITE)
 {
  const p=rear.at(rear.w/2,7.55,.12)
  sign(g=>{g.fillStyle='#d9c48a';g.textAlign='center';g.textBaseline='middle';g.font='600 74px Georgia,serif';g.fillText('O‘ZBEKISTON DAVLAT',512,84);g.fillText('KONSERVATORIYASI',512,176)},p[0],p[1],p[2],1.15,'w')
 }
 // Arc of a given radius between the fronts of the blocks, from north to south.
 function arc(r,n=28){
  const w=acos(Math.min(1,(-20.9-o.x)/-r))
  return Array.from({length:n+1},(_,i)=>{const a=w*(2*i/n-1);return {x:o.x-r*cos(a),z:o.z+r*sin(a),nx:-cos(a),nz:sin(a),s:r*w*2*i/n}})
 }
 const edge=arc(o.r)
 curve(edge,...RING,null,WHITE)
 band(edge,RING[0],.5,.25,WHITE);band(edge,RING[1]-2.7,.25,.3,WHITE);band(edge,RING[1]-.75,.75,.75,WHITE)
 for(let i=0,n=36;i<n;i++){
  const w=acos((-20.9-o.x)/-o.r),a=w*(2*(i+.5)/n-1)
  block(o.x-(o.r+.3)*cos(a),RING[1]-1.6,o.z+(o.r+.3)*sin(a),.62,1.7,.6,WHITE,-PI/2+a)
 }
 for(let i=1;i<edge.length;i++){
  const p=edge[i-1],q=edge[i]
  // Coffered ceiling, roof and floor of the portico.
  quad([p.x,RING[0],p.z],[back,RING[0],p.z],[back,RING[0],q.z],[q.x,RING[0],q.z],{colour:i%4?0x8d8778:0xd8ccb0,normals:Array(4).fill([0,-1,0])})
  quad([p.x,RING[1]-.1,p.z],[q.x,RING[1]-.1,q.z],[-8,RING[1]-.1,q.z],[-8,RING[1]-.1,p.z],{colour:GREY,normals:Array(4).fill([0,1,0])})
  quad([p.x,FLOOR,p.z],[q.x,FLOOR,q.z],[back,FLOOR,q.z],[back,FLOOR,p.z],{colour:0x8b8d89,normals:Array(4).fill([0,1,0])})
 }
 for(const x of [-25,-21,-17])block(x,RING[0]-.06,o.z,.45,.24,2*sqrt(o.r**2-(x-o.x)**2)-.6,0xd8ccb0)
 // Back of the ring above the roof.
 quad([-8,ROOF,edge.at(-1).z],[-8,ROOF,edge[0].z],[-8,RING[1]-.1,edge[0].z],[-8,RING[1]-.1,edge.at(-1).z],{colour:WALL})
 for(const a of [-.74,-.47,-.16,.16,.47,.74])column(o.x-19.3*cos(a),o.z+19.3*sin(a),FLOOR,RING[0],.72,WHITE)
 // Granite steps down to the ground.
 const drop=FLOOR+base-Math.min(ground(-32,0),ground(-26,17),ground(-26,-17)),count=Math.max(2,Math.ceil(drop/.17))
 for(let k=0;k<count;k++){
  const p=arc(o.r+k*.36),q=arc(o.r+(k+1)*.36),y=FLOOR-k*.17
  curve(p,y-.17,y,null,0x4a504e)
  for(let i=1;i<p.length;i++)quad([p[i-1].x,y-.17,p[i-1].z],[q[i-1].x,y-.17,q[i-1].z],[q[i].x,y-.17,q[i].z],[p[i].x,y-.17,p[i].z],{colour:0x9b9d9a,normals:Array(4).fill([0,1,0])})
 }

 // --- Forecourt: grey paving with dark lines, low granite walls and the screen beside it.
 {
  const c=document.createElement('canvas'),g=c.getContext('2d')
  c.width=c.height=256
  g.fillStyle='#a3a19d';g.fillRect(0,0,256,256)
  for(let j=0;j<16;j++)for(let i=0;i<8;i++){const v=150+b.random()*28|0;g.fillStyle='rgb('+v+','+(v-2)+','+(v-5)+')';g.fillRect(i*32+(j%2)*16+1,j*16+1,30,14)}
  g.fillStyle='#6f7071';g.fillRect(0,0,256,18)
  const map=new T.CanvasTexture(c)
  map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  const position=[],uv=[]
  for(const [x0,x1,z0,z1] of [[-52,-34,-24,16],[-34,-28,-18,18],[-70,-52,-12,6]])for(let x=x0;x<x1-.1;x+=3)for(let z=z0;z<z1-.1;z+=2)
   for(const [u,v] of [[0,0],[0,2],[3,2],[0,0],[3,2],[3,0]])position.push(x+u,ground(x+u,z+v)-base,z+v),uv.push((x+u)/6,(z+v)/6)
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(position,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setAttribute('normal',new T.Float32BufferAttribute(position.map((_,i)=>i%3===1?1:0),3))
  const m=new T.Mesh(geometry,new T.MeshLambertMaterial({map,depthWrite:false}))
  // Painted on the ground like the street layers of tashkent.js.
  m.renderOrder=-8
  b.root.add(m)
 }
 const solid=(x,z,w,d,{y=10,h=26,parts=1,long=false}={})=>{const q=world(x,z);kit.solid(buildings,{x:q[0],z:q[1],y:base+y,w,h,d,yaw:yaw+(long?PI/2:0),parts})}
 for(const z of [-24.4,16.4]){
  const y=ground(-49,z)-base
  block(-49,y+.35,z,6,1.1,.7,0x7f8482);block(-49,y+.95,z,6.2,.12,.9,0x5c6260)
  solid(-49,z,6,.7,{y:y+.4,h:1.2})
 }
 {
  const x=-52,z=22,y=ground(x,z)-base
  block(x,y+1.1,z,.8,2.6,2.6,0x55595a,.25);block(x,y+4.1,z,.5,3.7,8,0x2b2e30,.25)
  const s=sin(.25),k=cos(.25)
  quad(...[[-3.8,2.45],[3.8,2.45],[3.8,5.75],[-3.8,5.75]].map(([u,v])=>[x-.27*k+u*s,y+v,z+.27*s+u*k]),{colour:0x4b4f52})
  solid(x,z,1.2,2.8,{y:y+2,h:5})
 }
 b.finish()

 // --- Solid walls. The long parts are cut along their length.
 solid(.4,-51.2,61,40.4,{parts:6,long:true});solid(-1.4,52.4,62,36.8,{parts:6,long:true})
 solid(18,.5,62,42.6,{parts:4});solid(-17,-17.4,7.8,7,{});solid(-17,18.8,7.8,7.2,{})
 solid(58.2,.95,26.6,54.9,{parts:2})
 for(let i=0;i<5;i++){const x=(i+.5)*drum.r/5;solid(drum.x+x,drum.z,drum.r/5,2*sqrt(drum.r**2-(x-1.5)**2))}
 // Steps and columns stop a car as one low block.
 for(const [x,w,d] of [[-22.5,3.2,35],[-25.5,2.8,29],[-28.2,2.6,18]])solid(x,o.z,w,d,{y:0,h:2})
}
