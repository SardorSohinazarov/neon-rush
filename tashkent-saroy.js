// Xalqlar do'stligi saroyi (1981) with its square, and the round entrance hall of the metro
// station of the same name. Outlines © OpenStreetMap contributors (ODbL). The palace stands
// south of the drivable area, at its true place; its plan comes from aerial pictures, its
// heights from photographs of the north front and from the length of its shadow.

// Shapes for instancing: convex outlines [x,y], anticlockwise from the front, pushed from z0 to z1.
function saroyShape(T){
 const position=[],normal=[],colour=[],tone=new T.Color()
 function face(points,c){
  const [a,b,d]=points,u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]]
  const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1
  tone.setHex(c)
  for(let i=2;i<points.length;i++)for(const p of [a,points[i-1],points[i]]){position.push(...p);normal.push(n[0]/l,n[1]/l,n[2]/l);colour.push(tone.r,tone.g,tone.b)}
 }
 function prism(outline,z0,z1,c){
  face(outline.map(([x,y])=>[x,y,z1]),c)
  outline.forEach((a,i)=>{const b=outline[(i+1)%outline.length];face([[a[0],a[1],z1],[a[0],a[1],z0],[b[0],b[1],z0],[b[0],b[1],z1]],c)})
 }
 const box=(x0,x1,y0,y1,z0,z1,c)=>prism([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],z0,z1,c)
 // Upright post with n sides; the lower end is closed.
 function post(x,z,r0,r1,y0,y1,n,c){
  const at=(i,r,y)=>[x+r*Math.cos(i*2*Math.PI/n),y,z+r*Math.sin(i*2*Math.PI/n)],under=[]
  for(let i=0;i<n;i++){face([at(i+1,r0,y0),at(i,r0,y0),at(i,r1,y1),at(i+1,r1,y1)],c);under.push(at(i,r0,y0))}
  face(under,c)
 }
 function geometry(){
  const g=new T.BufferGeometry()
  for(const [k,v] of [['position',position],['normal',normal],['color',colour]])g.setAttribute(k,new T.Float32BufferAttribute(v,3))
  return g
 }
 return {face,prism,box,post,geometry}
}

// Places copies: each is [x,y,z,turn,width,height,depth,colour]; all but the first three may be left out.
function saroyCopies(T,root,geometry,material,list){
 if(!list.length)return
 const mesh=new T.InstancedMesh(geometry,material,list.length),pose=new T.Object3D(),tone=new T.Color()
 list.forEach(([x,y,z,turn=0,w=1,h=w,d=w,c],i)=>{
  pose.position.set(x,y,z);pose.rotation.y=turn;pose.scale.set(w,h,d);pose.updateMatrix()
  mesh.setMatrixAt(i,pose.matrix)
  if(c!==undefined)mesh.setColorAt(i,tone.setHex(c))
 })
 mesh.computeBoundingSphere()
 root.add(mesh)
}

// Paving and lawns. They write no depth and are drawn in the order given, like the streets, so
// layers lying on each other do not flicker from afar.
function saroyGround(T,root,order){
 const c=document.createElement('canvas'),g=c.getContext('2d')
 c.width=c.height=256
 g.fillStyle='#d8d8d8';g.fillRect(0,0,256,256)
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=212+(i*7+j*13)%9*2;g.fillStyle='rgb('+v+','+v+','+v+')';g.fillRect(i*64+1,j*64+1,62,62)}
 const map=new T.CanvasTexture(c)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const position=[],normal=[],uv=[],colour=[],tone=new T.Color()
 // Lawns take the middle of one slab and vary in tone instead.
 function tri(points,c,lawn){
  const [a,b,d]=points,up=(d[0]-a[0])*(b[2]-a[2])-(b[0]-a[0])*(d[2]-a[2])>0
  tone.setHex(c)
  const k=lawn?.86+.28*Math.abs(Math.sin(a[0]*12.99+a[2]*78.2)*43758.5%1):1
  for(const p of up?[a,b,d]:[a,d,b]){position.push(...p);normal.push(0,1,0);uv.push(...(lawn?[.1,.1]:[p[0]/5,p[2]/5]));colour.push(tone.r*k,tone.g*k,tone.b*k)}
 }
 function rect(x0,x1,z0,z1,height,c,{lawn=false,step=5}={}){
  const n=Math.ceil((x1-x0)/step),m=Math.ceil((z1-z0)/step),y=typeof height==='function'?height:()=>height
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const [a,b]=[i,i+1].map(k=>x0+(x1-x0)*k/n),[d,e]=[j,j+1].map(k=>z0+(z1-z0)*k/m),p=(x,z)=>[x,y(x,z),z]
   tri([p(a,d),p(a,e),p(b,e)],c,lawn);tri([p(a,d),p(b,e),p(b,d)],c,lawn)
  }
 }
 function ring(x,z,r0,r1,y,c,lawn=false,n=48){
  const at=(i,r)=>{const X=x+r*Math.cos(i*2*Math.PI/n),Z=z+r*Math.sin(i*2*Math.PI/n);return [X,y(X,Z),Z]}
  for(let i=0;i<n;i++){tri([at(i,r0),at(i,r1),at(i+1,r1)],c,lawn);if(r0)tri([at(i,r0),at(i+1,r1),at(i+1,r0)],c,lawn)}
 }
 function finish(){
  const geometry=new T.BufferGeometry()
  for(const [k,v,n] of [['position',position,3],['normal',normal,3],['uv',uv,2],['color',colour,3]])geometry.setAttribute(k,new T.Float32BufferAttribute(v,n))
  const mesh=new T.Mesh(geometry,tashkentGround.look(new T.MeshLambertMaterial({map,vertexColors:true,depthWrite:false}),'hard'))
  mesh.renderOrder=order;mesh.receiveShadow=true
  root.add(mesh)
 }
 return {tri,rect,ring,finish}
}

function buildTashkentSaroy({T,kit,buildings,surface}){
 // Axes of the square: x east, z south, middle at the flagpole.
 const X=-543.5,Z=745,yaw=-.068,cos=Math.cos(yaw),sin=Math.sin(yaw),base=surface(X,660)
 const world=(x,z)=>[X+x*cos+z*sin,Z-x*sin+z*cos],land=(x,z)=>surface(...world(x,z))-base
 const MARBLE=0xacaeab,GREY=0x92989c,STONE=0x9d978b,GRANITE=0x5e3a34,BRONZE=0x2c2722,PAVING=0xa09a90,RED=0x8d6f64,LAWN=0x4f6f38,STEP=[0x857c73,0x65443c]
 const styles={
  // One bay, 9 m: three lattices below, dark glass above.
  bay:{h:15.2,paint:()=>(p,w,h)=>{
   const n=Math.max(1,Math.round(w/3)),q=w/n
   p.wall(0,0,w,h,'#8f897d')
   for(let i=0;i<n;i++){
    const x=i*q
    p.glass(x+.2,7.1,q-.4,h-7.1,'#4a4438',.35,0)
    p.wall(x+.2,10.4,q-.4,.1,'#6d6048')
    p.wall(x+.5,.2,q-1,5.4,'#1d1c1a')
    // Lattice of isosceles triangles.
    const a=x+.55,b=x+q-.55,m=(a+b)/2,g=p.a
    g.strokeStyle='#d9d6cd';g.lineWidth=.13
    for(let k=0;k<6;k++){
     const y=.3+k*.88
     for(const l of [[a,y,m,y+.88],[b,y,m,y+.88],[a,y+.88,m,y],[b,y+.88,m,y],[a,y,a,y+.88],[b,y,b,y+.88],[m,y,m,y+.88]]){g.beginPath();g.moveTo(l[0],l[1]);g.lineTo(l[2],l[3]);g.stroke()}
    }
   }
  }},
  // Behind a portal: glass, a window band and the doors.
  entry:{h:15.2,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#8d9398')
   for(let i=0;i<6;i++)p.glass(w/2-3.3+i*1.1,7.2,1.02,h-7.2,'#3c3831',.3,0)
   p.wall(w/2-2.3,0,4.6,6.2,'#7a5f35')
   for(let i=0;i<5;i++)p.glass(w/2-2.2+i*.89,4.6,.82,1.4,'#6b5c44',.3,0)
   for(let i=0;i<4;i++)p.glass(w/2-2.2+i*1.12,.1,1,3.4,'#2b2925',.3,0)
   p.wall(w/2-2.3,3.6,4.6,.9,'#b3b9bc')
  }},
  emblem:{h:3.4,paint:({kind})=>(p,w,h)=>{
   p.wall(0,0,w,h,'#c9ccca')
   const g=p.a,m=w/2
   p.wall(m-1.35,.25,2.7,2.9,'#8f8a7a')
   g.strokeStyle='#cfc9b4';g.lineWidth=.13
   const arc=(x,y,r,a,b)=>{g.beginPath();g.arc(x,y,r,a,b);g.stroke()}
   for(const s of [-1,1]){
    for(let k=0;k<4;k++)arc(m+s*.62,.7+k*.55,.42,s>0?-1.2:Math.PI-1.4,s>0?1.4:Math.PI+1.2)
    g.beginPath();g.moveTo(m+s*.25,.4);g.quadraticCurveTo(m+s*(kind?.75:1.1),1.6,m+s*.35,2.7);g.stroke()
   }
   if(kind===1){arc(m,1.9,.45,0,7);g.beginPath();g.moveTo(m,.5);g.lineTo(m,1.9);g.stroke();arc(m,2.6,.35,0,Math.PI)}
   else for(let k=-1;k<2;k++){g.beginPath();g.moveTo(m+k*.16,.6);g.lineTo(m+k*.16,2.5);g.stroke()}
  }},
  marble:{h:2,paint:()=>(p,w,h)=>{p.wall(0,0,w,h,'#8d9396');for(let y=0;y<h;y+=.5)for(let x=0;x<w;x+=1){const v=150+p.random()*22|0;p.wall(x+.01,y+.01,.98,.48,'rgb('+v+','+(v+4)+','+(v+7)+')')}}},
  // White metal of the stage and hall box.
  panel:{h:13.3,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#cfcfc8')
   const n=Math.round(w/2.16),q=w/n
   for(let i=0;i<n;i++){
    p.wall(i*q,0,q-.05,h,i%2?'#cacac3':'#d3d3cc')
    if(i%2===0){p.wall(i*q-.09,0,.18,h,'#8d8c84')}
    else{p.wall(i*q-.05,h*.42,.1,h*.5,'#a9a89f')}
    p.wall(i*q,p.random()*4,q*.5,.08,'#cdcabd')
   }
   for(const y of [h*.25,h*.6])p.wall(0,y,w,.05,'#c2c1b8')
  }},
  granite:{h:2,paint:()=>(p,w,h)=>{p.wall(0,0,w,h,'#4a302b');for(let y=0;y<h;y+=.5)for(let x=0;x<w;x+=1.2){const v=p.random()*20|0;p.wall(x+.015,y+.015,1.17,.47,'rgb('+(96+v)+','+(58+v)+','+(50+v)+')')}}},
  water:{h:4,paint:()=>(p,w,h)=>{p.glass(0,0,w,h,'#6fa3ab',0,0);p.wall(0,h-.3,0,0,'#000')}}
 }
 const {root,random,quad,wall,face,flat,block,finish}=kit.building({name:"Xalqlar do'stligi saroyi",x:X,y:base,z:Z,yaw,styles})
 const matt=new T.MeshStandardMaterial({vertexColors:true,roughness:.78}),ground=saroyGround(T,root,-20)

 // --- The square. Inside the map it lies on the land; behind the barrier it climbs in four
 // low flights to the level of the palace. The land rises eastwards and the square with it.
 const edge=-79,rise=.6,flights=[edge,-69,-58,-48],top=flights.length*rise,W=-78,E=74
 ground.rect(W,E,-175,edge,land,PAVING,{step:4})
 // Trees and lamps keep off the mapped footpaths.
 const clear=(x,z,r)=>{
  const [a,b]=world(x,z)
  return !tashkentData.paths.some(({p,w})=>p.some((q,i)=>{
   if(!i)return false
   const o=p[i-1],dx=q[0]-o[0],dz=q[1]-o[1],t=Math.max(0,Math.min(1,((a-o[0])*dx+(b-o[1])*dz)/(dx*dx+dz*dz||1)))
   return Math.hypot(a-o[0]-t*dx,b-o[1]-t*dz)<w/2+r
  }))
 }
 const level=(x,z)=>land(x,z)+flights.filter(q=>q<=z).length*rise
 // Height for a piece that lies between two flights.
 const deck=z=>{const up=flights.filter(q=>q<=z).length*rise;return (x,Z)=>land(x,Z)+up}
 flights.forEach((z,i)=>ground.rect(W,E,z,flights[i+1]??74,deck(z),PAVING))
 const lawn=(x0,x1,z0,z1)=>{
  // Cut at the flights, so a lawn never hangs over a step.
  const cuts=[z0,...flights.filter(q=>q>z0&&q<z1),z1]
  for(let i=1;i<cuts.length;i++)ground.rect(x0,x1,cuts[i-1]+(i>1?.8:0),cuts[i],deck(cuts[i-1]),LAWN,{lawn:true,step:4})
 }
 const stripe=(x,z0,z1)=>{const cuts=[z0,...flights.filter(q=>q>z0&&q<z1),z1];for(let i=1;i<cuts.length;i++)ground.rect(-x,x,cuts[i-1],cuts[i],deck(cuts[i-1]),RED,{step:4})}
 stripe(7.5,-128,42)
 for(const s of [-1,1]){
  const pair=(a,b,z0,z1)=>lawn(Math.min(a*s,b*s),Math.max(a*s,b*s),z0,z1)
  pair(12,22,-149,-134);pair(11.5,29.5,-91,-44);pair(42,72,-119,-76);pair(42,72,-72,-42);pair(42,72,-36,38)
  pair(11,28.5,-38,-22);pair(11,28.5,24,38)
 }
 ground.ring(0,0,0,27,level,RED);ground.ring(0,0,17.6,19.6,level,0x3f5a2c,true);ground.ring(0,0,0,8,level,0x878d8d)
 // Steps between the flights, three to each.
 const wallTile=(ax,az,bx,bz,lo,hi,end=hi,style='granite')=>{
  const m=wall([style],Math.hypot(bx-ax,bz-az)),h=m.h
  quad([ax,lo,az],[bx,lo,bz],[bx,end,bz],[ax,hi,az],{uv:[[0,lo/h],[m.n,lo/h],[m.n,end/h],[0,hi/h]],layer:m.layer})
 }
 flights.forEach((z,i)=>{
  for(let k=0;k<3;k++)for(let j=0;j<19;j++){
   const [a,b]=[j,j+1].map(q=>W+(E-W)*q/19),low=i*rise+k*rise/3-(k?0:.15),high=i*rise+(k+1)*rise/3,z0=z-.7+k*.35,z1=z0+(k<2?.35:.7),colour=STEP[k%2]
   const p=(x,y,q)=>[x,land(x,q)+y,q]
   quad(p(b,low,z0),p(a,low,z0),p(a,high,z0),p(b,high,z0),{colour:0x5b4139});quad(p(a,high,z1),p(b,high,z1),p(b,high,z0),p(a,high,z0),{colour})
  }
  const next=flights[i+1]??74
  wallTile(W,z,W,next,-4,level(W,z),level(W,next-.01));wallTile(E,next,E,z,-4,level(E,next-.01),level(E,z))
 })
 // --- Fountains: two star basins.
 const jets=[]
 for(const s of [-1,1]){
  const cx=19.5*s,cz=-108.5,y=land(cx,cz)
  // Two crossed squares, the second one smaller, as seen from the air.
  const ring=[[-9,-9],[-3,-7],[3,-7],[9,-9],[7,-3],[7,3],[9,9],[3,7],[-3,7],[-9,9],[-7,3],[-7,-3]]
  const water=wall(['water'],4).layer
  ring.forEach((a,i)=>{
   const b=ring[(i+1)%ring.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),turn=Math.atan2(-(b[1]-a[1]),b[0]-a[0])
   block(cx+(a[0]+b[0])/2,y+.2,cz+(a[1]+b[1])/2,l+.4,.8,.55,GRANITE,turn)
   const p=q=>[cx+q[0]*.98,y+.42,cz+q[1]*.98]
   quad(p(b),p(a),[cx,y+.42,cz],[cx,y+.42,cz],{layer:water,uv:[[0,0],[1,0],[1,1],[0,1]],normals:Array(4).fill([0,1,0])})
  })
  block(cx,y+.45,cz,2.2,.9,2.2,GRANITE,Math.PI/4)
  jets.push([cx,y+.8,cz,0,.7,4.6,.7])
  for(let i=0;i<8;i++){const a=i*Math.PI/4;jets.push([cx+4.6*Math.cos(a),y+.4,cz+4.6*Math.sin(a),0,.45,2.3,.45])}
  const [wx,wz]=world(cx,cz)
  for(const [w,d] of [[18.6,6],[6,18.6],[14.4,14.4]])kit.solid(buildings,{x:wx,z:wz,y:base+y+.1,w,h:1,d,yaw,parts:1})
 }
 {
  // A jet is a narrow spray, open at the top.
  const spray=new T.CylinderGeometry(1,.12,1,9,1,true).translate(0,.5,0)
  saroyCopies(T,root,spray,new T.MeshLambertMaterial({color:0xf2f8fb,transparent:true,opacity:.34,side:T.DoubleSide,depthWrite:false}),jets)
 }

 // --- Palace. y is counted from its platform, 4 m above the square.
 const P=top+4,CX=-2,CZ=158,HX=49,HZ=54,wx=45,wz=50,H=19,eaves=15.2
 {
  const x0=CX-66,x1=CX+66,z0=70,z1=232
  ground.rect(x0,x1,z0,z1,P,0xa8a296,{step:9})
  wallTile(x1,z0,CX+47,z0,-4,P);wallTile(CX-47,z0,x0,z0,-4,P)
  wallTile(x0,z0,x0,z1,-4,P);wallTile(x1,z1,x1,z0,-4,P);wallTile(x0,z1,x1,z1,-4,P)
  for(const s of [-1,1]){
   // Planted terrace in front of the wall, and the side stairs.
   block(CX+s*56.5,top-.1,67.5,19,3.8,5,GRANITE)
   for(let k=0;k<10;k++)block(CX+s*(66.6+k*.9),top+2.3-k*.4,86,.95,3,16,k%2?STEP[0]:STEP[1])
  }
  // Main stairs: two flights with a landing.
  for(let k=0;k<20;k++)block(CX,k?top+k*.2-.3:top-1.3,k<10?68.4+k*.42:73.4+(k-10)*.42+(k===19?.5:0),94,k?1:3,k===9?1.8:k===19?1.6:.5,k%2?STEP[0]:STEP[1])
 }
 // Sides as seen from outside: t runs left to right, n points out.
 const sides=[
  {n:[0,-1],t:[-1,0],half:wx,out:wz,cups:33,span:HX,bays:9,front:true},{n:[0,1],t:[1,0],half:wx,out:wz,cups:33,span:HX,bays:9},
  {n:[1,0],t:[0,-1],half:wz,out:wx,cups:36,span:HZ,bays:10},{n:[-1,0],t:[0,1],half:wz,out:wx,cups:36,span:HZ,bays:10}
 ]
 const modules=[],cups=[],pillars=[],portals=[]
 for(const s of sides){
  const at=(u,y,o)=>[CX+s.t[0]*u+s.n[0]*(s.out+o),P+y,CZ+s.t[1]*u+s.n[1]*(s.out+o)],turn=Math.atan2(-s.t[1],s.t[0])
  const panel=(style,u0,u1,lo,hi,o=0,from=0)=>{
   const m=wall(style,u1-u0),v=y=>(y-from)/m.h
   quad(at(u0,lo,o),at(u1,lo,o),at(u1,hi,o),at(u0,hi,o),{uv:[[0,v(lo)],[m.n,v(lo)],[m.n,v(hi)],[0,v(hi)]],layer:m.layer})
  }
  const first=-s.bays*4.5,doors=s.front?[2,4,6]:[]
  for(let i=0;i<s.bays;i++){
   const u=first+4.5+i*9
   if(doors.includes(i)){
    panel(['entry'],u-4.5,u+4.5,0,eaves)
    portals.push([...at(u,0,0),turn])
    panel(['emblem',{kind:i===4?1:i===2?0:2}],u-2.6,u+2.6,9.6,13,2.62,9.6)
   }else{
    panel(['bay'],u-4.5,u+4.5,0,eaves)
    for(const k of [-3,0,3])modules.push([...at(u+k,0,0),turn])
   }
  }
  for(const k of [-1,1]){
   const a=k<0?-s.half:-first,b=k<0?first:s.half
   panel(['bay'],a,b,0,eaves)
   modules.push([...at((a+b)/2,0,0),turn,(b-a)/3,1,1])
  }
  for(let i=0;i<=s.bays;i++)pillars.push([...at(first+i*9,0,0),turn])
  const pitch=2*s.span/s.cups
  for(let i=1;i<s.cups-1;i++)cups.push([...at(-s.span+pitch*(i+.5),0,0),turn,pitch/3])
 }
 for(const [a,b] of [[1,1],[1,-1],[-1,1],[-1,-1]])cups.push([CX+a*(HX-3.2),P,CZ+b*(HZ-3.2),Math.atan2(a,b),1.2,1,1])
 {
  const g=saroyShape(T)
  for(const s of [-1,1]){
   const x=(a,b)=>s<0?[-b,-a]:[a,b]
   g.box(...x(1.24,1.5),0,eaves,0,.95,STONE)
   g.box(...x(.95,1.08),.15,5.6,0,.4,MARBLE)
   g.box(...x(.2,.38),8.5,12.8,.3,.85,STONE)
   const blade=[[.55,9.6],[1.08,10.6],[1.08,13.2],[.55,13.2]]
   g.prism(s>0?blade:blade.map(([a,b])=>[-a,b]).reverse(),.35,1.15,0xaaa599)
   // The parapet of the gallery is folded.
   const f=s>0?[[0,.5],[1.24,.25]]:[[-1.24,.25],[0,.5]]
   g.face([[f[0][0],5.6,f[0][1]],[f[1][0],5.6,f[1][1]],[f[1][0],7.1,f[1][1]],[f[0][0],7.1,f[0][1]]],0xaaa599)
   g.face([[f[0][0],7.1,f[0][1]],[f[1][0],7.1,f[1][1]],[f[1][0],7.1,0],[f[0][0],7.1,0]],STONE)
  }
  g.box(-.07,.07,7.1,eaves,.1,.5,0x8b7f66)
  saroyCopies(T,root,g.geometry(),matt,modules)
 }
 {
  // Marble pillar, wider towards its foot.
  const g=saroyShape(T),q=.55,b=2.9,t=1.3
  g.face([[-q,0,b],[q,0,b],[q,eaves,t],[-q,eaves,t]],GREY)
  g.face([[q,0,b],[q,0,0],[q,eaves,0],[q,eaves,t]],0xb4b7b5);g.face([[-q,0,0],[-q,0,b],[-q,eaves,t],[-q,eaves,0]],0xb4b7b5)
  saroyCopies(T,root,g.geometry(),matt,pillars)
 }
 {
  // Marble cup of the cornice with the bolt below it.
  const g=saroyShape(T),a=.78,b=1.46,z=4,k=3.2,lo=15,mid=15.95
  g.face([[-a,mid,z],[a,mid,z],[a,H,z],[-a,H,z]],MARBLE)
  g.face([[a,mid,z],[b,lo,k],[b,H,k],[a,H,z]],0xa3a6a5);g.face([[-b,lo,k],[-a,mid,z],[-a,H,z],[-b,H,k]],0xa3a6a5)
  g.face([[b,lo,k],[b,lo,0],[b,H,0],[b,H,k]],GREY);g.face([[-b,lo,0],[-b,lo,k],[-b,H,k],[-b,H,0]],GREY)
  g.face([[-b,lo,0],[b,lo,0],[b,lo,k],[-b,lo,k]],0x8e8b83);g.face([[-b,lo,k],[b,lo,k],[a,mid,z],[-a,mid,z]],0x9c9991)
  g.face([[-b,H,k],[-a,H,z],[a,H,z],[b,H,k],[b,H,0],[-b,H,0]],0x8c8a84)
  g.post(0,2.5,.66,.66,14.55,lo,8,STONE);g.post(0,2.5,.46,.46,14,14.55,8,STONE)
  g.box(-.09,.09,17,18.85,z,z+.14,0xdadbd8)
  saroyCopies(T,root,g.geometry(),matt,cups)
 }
 {
  // Portal: a hood with cut corners over a marble frame.
  const g=saroyShape(T),c=0x9ba2a6
  g.box(-2.6,2.6,9.4,13.2,0,2.6,c)
  g.prism([[2.6,9.4],[3.5,8.3],[3.5,13.2],[2.6,13.2]],0,2.6,c);g.prism([[-3.5,8.3],[-2.6,9.4],[-2.6,13.2],[-3.5,13.2]],0,2.6,c)
  for(const s of [-1,1]){const [p,q]=s>0?[2.4,3.7]:[-3.7,-2.4];g.box(p,q,0,7.3,0,1.9,c)}
  g.box(-2.4,2.4,6.1,7.3,0,1.9,c);g.box(-2.4,2.4,3.6,4.5,0,1.1,c)
  saroyCopies(T,root,g.geometry(),matt,portals)
 }
 // Underside of the cornice, roof, lanterns and the hall rising through it.
 {
  const o=3,hall=[CX-32.5,CX+32.5,CZ+4-37,CZ+4+37]
  flat([CX-HX+o,CX+HX-o,CZ-HZ+o,CZ+HZ-o],P+eaves,false,0x55524a)
  flat([CX-HX+1,CX+HX-1,CZ-HZ+1,CZ+HZ-1],P+H-.5,true,0xa9a598)
  for(const s of 'nsew')face(s,hall,P+H-.5,P+31.8,['panel'])
  flat(hall,P+31.4,true)
  for(const s of [-1,1]){block(CX,P+31.8,CZ+4+s*37,65.4,.35,.5,0x77756e);block(CX+s*32.5,P+31.8,CZ+4,.5,.35,74.4,0x77756e)}
  for(const u of [-18,0,18]){
   const z=CZ-HZ+11,y0=P+H-.5,y1=P+22.6,a=4.7,b=3.8,m=wall(['marble'],8).layer
   const low=[[-a,-2],[-2.6,-a],[2.6,-a],[a,-2],[a,2],[2.6,a],[-2.6,a],[-a,2]],high=low.map(([p,q])=>[p*b/a,q*b/a])
   low.forEach((p,i)=>{
    const j=(i+1)%8,at=(q,y)=>[CX+u+q[0],y,z+q[1]]
    quad(at(low[j],y0),at(p,y0),at(high[i],y1),at(high[j],y1),{layer:m,uv:[[0,0],[1,0],[1,2],[0,2]]})
    quad(at(high[j],y1),at(high[i],y1),[CX+u,y1,z],[CX+u,y1,z],{colour:0x6d6c67})
   })
  }
  for(const x of [26,28])block(CX+x,P+33.2,CZ-30,.35,3,.35,0xd8d8d4)
 }
 const [px,pz]=world(CX,CZ)
 kit.solid(buildings,{x:px,z:pz,y:base+P+8,w:2*wx,h:24,d:2*wz,yaw,parts:3})

 // --- Flag, 60 m, and the monument to the Shomahmudov family.
 {
  const pole=new T.Mesh(new T.CylinderGeometry(.32,.75,60,14).translate(0,30+top,0),new T.MeshStandardMaterial({color:0xe9ebec,roughness:.45}))
  const c=document.createElement('canvas'),g=c.getContext('2d')
  c.width=1024;c.height=512
  for(const [colour,y,h] of [['#0099b5',0,164],['#ce1126',164,8],['#fff',172,168],['#ce1126',340,8],['#1eb53a',348,164]]){g.fillStyle=colour;g.fillRect(0,y,1024,h)}
  g.fillStyle='#fff';g.beginPath();g.arc(150,82,61,0,7);g.fill()
  g.fillStyle='#0099b5';g.beginPath();g.arc(172,82,61,0,7);g.fill()
  g.fillStyle='#fff'
  for(const [row,n] of [[0,3],[1,4],[2,5]])for(let i=0;i<n;i++){
   const x=416-i*41,y=130-(2-row)*48
   g.beginPath()
   for(let k=0;k<10;k++){const a=k*Math.PI/5-Math.PI/2,r=k%2?5:13;g.lineTo(x+r*Math.cos(a),y+r*Math.sin(a))}
   g.fill()
  }
  const map=new T.CanvasTexture(c),cloth=new T.PlaneGeometry(22,11,28,6),v=cloth.attributes.position
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  // Fly end sags and ripples; the hoist stays on the pole.
  for(let i=0;i<v.count;i++){const u=v.getX(i)+11,t=u/22;v.setXYZ(i,u*.93+.4,v.getY(i)-t*t*4.2+Math.sin(u*.55)*.35*t,Math.sin(u*.62+v.getY(i)*.16)*1.15*Math.sqrt(t))}
  cloth.computeVertexNormals()
  const flag=new T.Mesh(cloth,new T.MeshLambertMaterial({map,side:T.DoubleSide}))
  flag.position.set(0,top+53.6,0);flag.rotation.y=2.75
  // Seen from the north the hoist is on the right, so the back of the cloth shows; it reads the same way round.
  root.add(pole,flag)
  block(0,top+.5,0,4.4,1,4.4,GRANITE,Math.PI/4)
  block(0,level(0,-50)+.6,-52,11,1.6,8,GRANITE);block(0,level(0,-50)+1.6,-52,7,.8,5,GRANITE)
  const bodies=[],y=level(0,-50)+1.9
  const figure=(x,z,h,turn=0,seated=false)=>{
   const k=h/1.8,low=seated?.5:1
   bodies.push([x,y+.62*k*low,z,turn,.25*k*(seated?1.9:1),.72*k*low,.22*k*(seated?1.9:1)],[x,y+(.62*low+.62)*k,z,turn,.28*k,.46*k,.19*k],[x,y+(.62*low+1.22)*k,z,turn,.125*k,.17*k,.14*k])
   bodies.push([x+.27*k*Math.cos(turn),y+(.62*low+.6)*k,z-.27*k*Math.sin(turn)-.1*k,turn,.07*k,.36*k,.09*k])
  }
  figure(1.6,-52,4.6,.3);figure(-1.1,-52,4.4,-.2,true)
  for(const [x,z,h] of [[-2.7,-52.6,2.6],[-3.4,-51.6,2.9],[-3.9,-53,2],[2.9,-52.7,2.8],[3.7,-51.8,2.4],[4,-53,1.9],[.3,-53.2,2.3],[-2,-50.6,2.7],[1.9,-53.4,2.1]])figure(x,z,h,random()*.8-.4)
  saroyCopies(T,root,new T.SphereGeometry(1,9,7),new T.MeshStandardMaterial({color:BRONZE,roughness:.5,metalness:.35}),bodies)
 }

 // --- White lamps with globes.
 {
  const lamps=[],put=(x,z)=>{if(z>edge||clear(x,z,.8))lamps.push([x,level(x,z),z])}
  for(const s of [-1,1]){
   for(let z=-126;z<44;z+=17)if(Math.abs(z)>24)put(s*31,z)
   for(const z of [-120,-86,-62,-34,44])put(s*9.5,z)
   for(const a of [.5,1.1,-.5,-1.1])put(s*22.5*Math.cos(a),22.5*Math.sin(a))
  }
  const g=saroyShape(T),globes=[]
  g.post(0,0,.14,.12,0,1,8,0xe8eaea);g.post(0,0,.09,.07,1.2,7.2,8,0xe8eaea)
  g.box(-1.05,1.05,6,6.08,-.04,.04,0xe8eaea);g.box(-.04,.04,6,6.08,-1.05,1.05,0xe8eaea)
  saroyCopies(T,root,g.geometry(),matt,lamps)
  for(const [x,y,z] of lamps)for(const [a,b,h] of [[0,0,7.45],[1.05,0,5.75],[-1.05,0,5.75],[0,1.05,5.75],[0,-1.05,5.75]])globes.push([x+a,y+h,z+b,0,.27])
  saroyCopies(T,root,new T.SphereGeometry(1,8,6),new T.MeshLambertMaterial({color:0xfff6dc,emissive:0x5a5238}),globes)
  for(const [x,y,z] of lamps)if(z<edge){const [a,b]=world(x,z);buildings.push({x:a,z:b,y:base+y+3.5,w:.3,h:7,d:.3})}
 }

 // --- Greenery: clusters of leaves on cards, as in the park, and small conifers by the stairs.
 {
  const c=document.createElement('canvas'),g=c.getContext('2d')
  c.width=c.height=256
  for(let i=0;i<300;i++){
   const a=random()*7,r=Math.sqrt(random())*108,l=120+random()*130|0
   g.fillStyle='rgb('+l+','+l+','+l+')';g.beginPath();g.ellipse(128+r*Math.cos(a),128+r*Math.sin(a),13,6,random()*7,0,7);g.fill()
  }
  const map=new T.CanvasTexture(c),leaves=new T.MeshLambertMaterial({map,vertexColors:true,alphaTest:.45,side:T.DoubleSide})
  map.colorSpace=T.SRGBColorSpace
  // Every leaf keeps the light of the round crown, whichever side of the card is seen.
  leaves.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')}
  const crown=(cards,shape,size)=>{
   const position=[],normal=[],uv=[],colour=[]
   for(let i=0;i<cards;i++){
    const o=shape((i+.5)/cards,i*2.39996),n=new T.Vector3(o[3],o[4],o[5]).normalize(),f=new T.Vector3(n.x+Math.sin(i*7.1)*.9,n.y*.6+Math.sin(i*4.3)*.5,n.z+Math.sin(i*5.7)*.9).normalize(),side=new T.Vector3(-f.z,.01,f.x).normalize(),up=new T.Vector3().crossVectors(f,side),l=.6+.4*o[1]
    for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
     position.push(o[0]+(side.x*a+up.x*b)*size,o[1]+(side.y*a+up.y*b)*size,o[2]+(side.z*a+up.z*b)*size)
     normal.push(n.x,n.y*.8+.35,n.z);uv.push((a+1)/2,(b+1)/2);colour.push(l,l,l)
    }
   }
   const q=new T.BufferGeometry()
   for(const [k,v,m] of [['position',position,3],['normal',normal,3],['uv',uv,2],['color',colour,3]])q.setAttribute(k,new T.Float32BufferAttribute(v,m))
   return q
  }
  // Uneven masses of leaves round the stem.
  const masses=[[0,.8,0,.17],[.16,.66,.05,.16],[-.13,.68,.12,.16],[-.09,.58,-.15,.15],[.1,.52,-.13,.14],[.02,.5,.16,.14]]
  const broad=crown(54,(t,a)=>{const i=Math.round(a/2.39996),[x,y,z,k]=masses[i%6],v=1-2*((i*.618)%1),r=Math.sqrt(1-v*v),c=Math.cos(a),q=Math.sin(a);return [x+r*c*k,y+v*k,z+r*q*k,x*3+c*r*.6,(y-.62)*2.5+v*.6,z*3+q*r*.6]},.12)
  const cone=crown(34,(t,a)=>{const r=.19*(1-t)+.01;return [r*Math.cos(a),.1+t*.86,r*Math.sin(a),Math.cos(a),.35,Math.sin(a)]},.09)
  const round=[],pointed=[],trunks=[],greens=[0x5b7f36,0x4c7431,0x68893d,0x73934a]
  const plant=(kind,x,z,h,y)=>{
   if(z<edge&&(!clear(x,z,1.4)||tashkentMetro.near(...world(x,z),1.5)))return
   const list=kind?pointed:round,k=h*(.9+random()*.25)
   list.push([x,y-.05,z,random()*6.3,k,h,k,kind?[0x3e6540,0x4a7048][random()*2|0]:greens[random()*4|0]])
   if(!kind)trunks.push([x,y-.1,z,0,h/9,h*.55,h/9])
   const [a,b]=world(x,z)
   if(z<edge)buildings.push({x:a,z:b,y:base+y+1.5,w:.42,h:3.4,d:.42})
  }
  const here=(x,z)=>x<W||x>E||z>74?land(x,z):level(x,z)
  for(const s of [-1,1]){
   for(let z=-118;z<36;z+=9.5)for(let x=46;x<71;x+=9.5){
    const X1=s*(x+random()*4-2),Z1=z+random()*4-2
    if(random()<.8&&Math.abs(Z1-edge)>2.5)plant(random()<.25,X1,Z1,random()<.25?5+random()*2:7+random()*4,here(X1,Z1))
   }
   // Clipped cones by the main stairs, and the old trees round the palace.
   for(let i=0;i<5;i++)plant(true,CX+s*(49.5+i*3.6),67.5,3.2+random(),top+1.8)
   for(let z=66;z<250;z+=10)for(let x=84;x<128;x+=11)if(random()<.85){const X1=s*(x+random()*5),Z1=z+random()*5;plant(random()<.3,X1,Z1,8+random()*5,land(X1,Z1))}
  }
  for(let x=-76;x<74;x+=9)for(const z of [240,252])plant(random()<.5,x+random()*4,z+random()*4,8+random()*5,land(x,z))
  saroyCopies(T,root,broad,leaves,round);saroyCopies(T,root,cone,leaves,pointed)
  saroyCopies(T,root,new T.CylinderGeometry(.14,.22,1,6).translate(0,.5,0),new T.MeshLambertMaterial({color:0x5b4a3b}),trunks)
 }
 ground.finish()
 finish()
}

// Entrance hall of the metro: a ring of 24 folded legs under a shallow roof, 40 m across.
function buildTashkentSaroyMetro({T,kit,buildings,surface}){
 const X=-359.8,Z=466.1,N=24,H=7.4,R=20.1,V=19.1,arch=4.55,base=surface(X,Z),turn=Math.PI/2
 const CREAM=0xe6bfa6,WHITE=0xf3f1ec,STONE=0x8d9190
 const styles={
  // Dark glazing between white posts on a marble plinth.
  hall:{h:6.4,paint:({door})=>(p,w,h)=>{
   p.wall(0,0,w,h,'#d9d6cf')
   for(let i=0;i<3;i++)p.glass(w*(i+.08)/3,1,w*.84/3,h-1.3,'#39444a',.35,0)
   for(let y=1.9;y<h;y+=1)p.wall(0,y,w,.05,'#59615f')
   p.wall(0,0,w,1,'#8f9694')
   if(door){p.wall(0,3,w,h-3,'#d8c9a6');p.wall(0,0,w,3,'#5a4632');for(let i=0;i<4;i++)p.glass(w*(i+.07)/4,.1,w*.86/4,2.7,'#46545a',.3,0)}
  }}
 }
 const {root,quad,wall,sign,finish}=kit.building({name:"Xalqlar do'stligi metro",x:X,y:base,z:Z,yaw:0,styles}),ground=saroyGround(T,root,-20)
 const at=(a,r,y)=>[r*Math.cos(a),y,r*Math.sin(a)],land=(x,z)=>surface(X+x,Z+z)-base
 // Seen from outside, the angle falls from left to right.
 const step=2*Math.PI/N
 for(let i=0;i<N;i++){
  // An arch faces due south, where the way in is.
  const v=turn+i*step
  for(const s of [-1,1]){
   const l=v-s*step/2,order=s>0?q=>q:q=>[q[1],q[0],q[3],q[2]]
   const put=(a,b,c,d,o)=>quad(...order([a,b,c,d]),o)
   const ridge=(y,o=0)=>at(l,R+o,y),valley=(y,o=0)=>at(v,V+o,y)
   // Edge of the leg: from its narrow foot up to the fold over the arch, k further along the wall.
   const side=(y,o=0,k=0)=>{const t=(y+.6)/(H+.6),e=.42+(.07-.42)*t+k;return at(v-s*step*e,V+(R-V)*(.84+(.14-.84)*t+k*2)+o,y)}
   const shoulder=4.3
   put(side(-.6),ridge(-.6),ridge(H),side(H),{colour:CREAM})
   // Small wedge above the arch.
   put(valley(arch+.35,.3),side(shoulder),side(H),valley(H,.2),{colour:0xecc8b0})
   const lift=.05
   put(side(-.6,lift),side(-.6,lift,.028),side(H,lift,.028),side(H,lift),{colour:WHITE})
   put(at(l+s*.006,R-.02+lift,-.6),ridge(-.6,lift),ridge(H,lift),at(l+s*.006,R-.02+lift,H),{colour:WHITE})
   put(valley(arch+.35,.34),at(v-s*.0035,V+.32,arch+.32),at(v-s*.0035,V+.24,H),valley(H,.24),{colour:WHITE})
   // Depth of the arch.
   const inner=(y,e)=>at(v-s*step*e,17.4,y)
   put(side(-.6),side(shoulder),inner(shoulder,.2),inner(-.6,.36),{colour:0xd5d1c9})
   put(side(shoulder),valley(arch+.35,.3),inner(arch+.35,0),inner(shoulder,.2),{colour:0xb9b5ac})
   // Dark edge of the roof and the fold of the roof itself.
   put(valley(H,.3),ridge(H,.12),ridge(H+.22,.12),valley(H+.22,.3),{colour:0x5d5a55})
   put(valley(H+.22,.12),ridge(H+.22,.12),at(l,11,H+.55),at(v,11,H+.3),{colour:0xb9bab0})
   put(at(v,11,H+.3),at(l,11,H+.55),at(l,11,H+1.1),at(v,11,H+1.1),{colour:0xd3d2c8})
   put(at(v,11,H+1.1),at(l,11,H+1.1),[0,H+1.25,0],[0,H+1.25,0],{colour:0xaeb0a6})
   // Spouts on the ridges.
   if(s>0)quad(at(l+.016,R+.7,H-2),at(l-.016,R+.7,H-2),at(l-.016,R+.7,H-1.7),at(l+.016,R+.7,H-1.7),{colour:CREAM}),quad(at(l+.016,R,H-1.7),at(l+.016,R+.7,H-1.7),at(l-.016,R+.7,H-1.7),at(l-.016,R,H-1.7),{colour:CREAM}),quad(at(l+.016,R,H-2),at(l+.016,R+.7,H-2),at(l+.016,R+.7,H-1.7),at(l+.016,R,H-1.7),{colour:CREAM}),quad(at(l-.016,R+.7,H-2),at(l-.016,R,H-2),at(l-.016,R,H-1.7),at(l-.016,R+.7,H-1.7),{colour:CREAM})
  }
  // Glazed ring, set back under the roof, and the ceiling of the walk round it.
  const a=v+step/2,b=v-step/2,r=15.6,m=wall(['hall',{door:i===0}],2*r*Math.sin(step/2))
  quad(at(a,r,-.6),at(b,r,-.6),at(b,r,6.3),at(a,r,6.3),{uv:[[0,-.6/6.4],[1,-.6/6.4],[1,6.3/6.4],[0,6.3/6.4]],layer:m.layer})
  quad(at(a,r,5.2),at(b,r,5.2),at(b,V,5.2),at(a,V,5.2),{colour:0xc9c5bc})
  if(i%2===0){
   const c=v+step/2,t=17.2
   kit.solid(buildings,{x:X+t*Math.cos(c),z:Z+t*Math.sin(c),y:base+3.4,w:2*20.2*Math.tan(step),h:8.4,d:5.6,yaw:Math.atan2(-Math.cos(c),-Math.sin(c)),parts:2})
  }
 }
 sign(g=>{g.fillStyle='#5a3c22';g.textAlign='center';g.textBaseline='middle';g.font='700 92px Arial,sans-serif';g.fillText("XALQLAR DO‘STLIGI",512,96);g.font='600 60px Arial,sans-serif';g.fillText('METRO BEKATI',512,186)},0,3.8,15.8,1,'s')
 // Paved yard down to the walk along Islom Karimov street.
 ground.rect(-24,24,-26,51,land,0x98948c,{step:4})
 ground.finish()
 finish()
}
