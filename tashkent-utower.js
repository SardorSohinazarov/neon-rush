// NRG U-Tower, the 27-storey block of flats across the crossing from the Xalqlar do'stligi palace.
// It stands just outside the drivable area, at its true place. Outlines of the tower and its base ©
// OpenStreetMap contributors (ODbL). Floors, the white bands that draw the U, the arches and the two
// crowns are counted off photographs of the finished front; the back is taken to look the same.
function buildTashkentUTower({T,kit,buildings,surface}){
 const X=-726.3,Z=630.1,YAW=2.1,base=surface(X,Z),{abs,min,max,hypot,round}=Math
 const FLOOR=3.3,FIRST=15.7,TERRACE=10.4,ROOF=88.4,RAIL=1.95
 const WHITE=0xf1f2f2,DARK=0x23282d,UNDER=0x6d7276
 const smooth=t=>{t=min(1,max(0,t));return t*t*(3-2*t)}
 const styles={
  // Dark rooms behind the balconies: tall panes between slim posts, some of them louvred.
  rooms:{h:FLOOR*4,paint:()=>(p,w,h)=>{
   const n=max(1,round(w/1.6)),q=w/n
   for(let k=0;k<4;k++){
    for(let i=0;i<n;i++){
     if(p.random()<.16){p.wall(i*q,k*FLOOR,q,FLOOR,'#4b4d4f');for(let y=.2;y<FLOOR;y+=.3)p.wall(i*q,k*FLOOR+y,q,.12,'#2c2e30')}
     else p.glass(i*q,k*FLOOR,q,FLOOR,'#33454f',.6,.06)
     p.wall(i*q-.05,k*FLOOR,.1,FLOOR,'#1e2225')
    }
    p.wall(0,(k+1)*FLOOR-.4,w,.4,'#25292c')
   }
  }},
  rail:{h:2,paint:()=>(p,w,h)=>{
   const n=max(1,round(w/1.5)),q=w/n
   for(let i=0;i<n;i++){p.glass(i*q,0,q,h,'#44687f',.3,0);p.wall(i*q-.02,0,.04,h,'#2c3f4c')}
  }},
  shops:{h:TERRACE,paint:()=>(p,w,h)=>{
   const n=max(1,round(w/2)),q=w/n
   for(let i=0;i<n;i++){
    for(const [y,t] of [[0,4.7],[5.6,4.8]]){p.glass(i*q,y,q,t,'#53636c',.5,0);if(p.random()<.4)p.a.fillStyle='rgba(255,206,140,.11)',p.a.fillRect(i*q,y,q,t*.8)}
    p.wall(i*q-.05,0,.1,h,'#1d2124')
   }
  }}
 }
 const {root,quad,curve,cap,block,sign,rounded,finish}=kit.building({name:'U-Tower',x:X,y:base,z:Z,yaw:YAW,styles})
 // Closed outline with round corners. The long sides have a point at every x in xs and may be dented there.
 function ring(hx,hz,r,xs,dent=()=>0){
  const out=[],put=(x,z,nx,nz)=>out.push({x,z,nx,nz,s:0}),A=hx-r,B=hz-r,steps=5
  const bend=(x,z,from)=>{for(let i=0;i<=steps;i++){const a=from-i/steps*Math.PI/2;put(x+Math.cos(a)*r,z+Math.sin(a)*r,Math.cos(a),Math.sin(a))}}
  const side=(list,k)=>{for(const x of list){const d=(dent(x+.05)-dent(x-.05))/.1,l=hypot(d,1);put(x,k*(hz-dent(x)),d/l,k/l)}}
  const inner=xs.filter(x=>abs(x)<A-.05).sort((a,b)=>a-b)
  bend(-A,B,Math.PI);side(inner,1);bend(A,B,Math.PI/2);bend(A,-B,0);side([...inner].reverse(),-1);bend(-A,-B,-Math.PI/2)
  out.push({...out[0]})
  for(let i=1;i<out.length;i++)out[i].s=out[i-1].s+hypot(out[i].x-out[i-1].x,out[i].z-out[i-1].z)
  return out
 }
 // Level strip between a path and the same path moved inwards.
 function shelf(path,y,depth,up,colour){
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],p=(q,o)=>[q.x-q.nx*o,y,q.z-q.nz*o]
   if(up)quad(p(a,0),p(b,0),p(b,depth),p(a,depth),{colour,normals:Array(4).fill([0,1,0])})
   else quad(p(a,depth),p(b,depth),p(b,0),p(a,0),{colour,normals:Array(4).fill([0,-1,0])})
  }
 }
 const mirror=list=>list.flatMap(x=>[-x,x]),HX=29,HZ=11,DENT=1.7

 // --- Tower. Broad white parapets are the letter; where glass takes their place only a slab edge is left:
 // inside the U above, outside its round bottom below.
 curve(ring(26.4,8.4,2.6,[]),TERRACE,ROOF,['rooms'])
 for(let i=-1;i<22;i++){
  const y=FIRST+i*FLOOR,open=i>6?10.4:i===6?9.6:i===5?5.8:null,shut=[-9,9,15,20.4,25.6][i+1]
  const dent=x=>open===null?0:DENT*(1-smooth((abs(x)-open)/2.6))
  const white=x=>open!==null?smooth((abs(x)-open)/2.6):shut!==undefined?1-smooth((abs(x)-shut)/2.4):1
  const xs=open!==null?mirror([0,.65,1.3,1.95,2.6].map(d=>open+d)):shut>0?mirror([0,.8,1.6,2.4].map(d=>shut+d)):[]
  const path=ring(HX,HZ,4,xs,dent)
  const tall=p=>y+.7+(RAIL-.7)*white(p.x)
  curve(path,y,tall,null,WHITE)
  if(open!==null||shut!==undefined)curve(path,tall,y+RAIL,['rail'],undefined,-.06)
  shelf(path,y,3.4,false,UNDER)
  shelf(path,y+.35,3.4,true,0x9a9a96)
 }
 // The open deck on the 27th floor, a dark edge with the name in the middle of it.
 const top=ring(HX-.3,HZ-.3,4,mirror([10.4,11.05,11.7,12.35,13]),x=>DENT*(1-smooth((abs(x)-10.4)/2.6)))
 shelf(top,ROOF-.4,3.4,false,UNDER)
 curve(top,ROOF-.4,ROOF+1.4,null,DARK)
 cap(top,ROOF+1.1,0xa89f90)
 curve(top,ROOF+1.4,ROOF+2.4,['rail'],undefined,-.25)
 for(const [x,z,w,h,d,c] of [[0,0,13,3.4,6,0x2f3940],[-11,0,6,4.2,8,0xd9d2c3],[11,0,6,4.2,8,0xd9d2c3],[0,0,5,5,3.4,0xe4e4e0],[-21,0,7,3.6,7,0x4a5258],[21,0,7,3.6,7,0x4a5258]])block(x,ROOF+1.1+h/2,z,w,h,d,c)
 for(const k of [1,-1])sign(g=>{
  g.lineWidth=30;g.strokeStyle='#fff';g.lineJoin='miter'
  g.beginPath();g.moveTo(205,196);g.lineTo(290,92);g.lineTo(350,172);g.lineTo(430,70);g.stroke()
  g.beginPath();g.arc(352,86,17,0,7);g.fill()
  g.font='900 176px Arial,sans-serif';g.textAlign='left';g.fillText('NRG',446,138)
 },0,ROOF+.75,k*(HZ-DENT+.05),3.3,k>0?0:Math.PI)

 // --- Two crowns of white tubes over the legs, leaning in, highest at the corners.
 {
  const path=ring(HX,HZ,4,mirror([12.4,14.5,17,19.5,22.5])),TUBES=18
  const at=(p,t)=>{
   const rise=(6+3.6*smooth((abs(p.x)-12.4)/12))*t,lean=.1+1.9*t*t
   // The free ends curl towards the middle on their way up.
   const curl=abs(p.x)<12.5?-Math.sign(p.x)*1.1*t:0
   return [p.x-p.nx*lean+curl,ROOF+.9+rise,p.z-p.nz*lean]
  }
  const strip=(a,b,c,d)=>{quad(a,b,c,d,{colour:WHITE});quad(b,a,d,c,{colour:0xd5d8d9})}
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i]
   if(abs(a.x)<12.3||abs(b.x)<12.3||a.x*b.x<0)continue
   for(let k=0;k<=TUBES;k++){const t=k/TUBES,u=t+.03;strip(at(a,t),at(b,t),at(b,u),at(a,u))}
   // Slim posts and one brace a field carry the tubes.
   const w=hypot(b.x-a.x,b.z-a.z)
   if(w<1.6)continue
   const mix=(t,k)=>{const p=at(a,t),q=at(b,t);return p.map((v,j)=>v+(q[j]-v)*k-(j===0?a.nx:j===2?a.nz:0)*.12)},e=.16/w
   strip(mix(0,0),mix(0,e),mix(1,e),mix(1,0))
   strip(mix(0,e),mix(0,2*e),mix(1,1),mix(1,1-e))
  }
 }

 // --- Base: two glazed floors behind the arches and a garden on their roof.
 const shop=ring(33.4,21.8,8,[])
 curve(shop,-3,TERRACE,['shops'])
 for(const [y,h] of [[4.7,.9],[TERRACE-.5,1]]){const p=ring(34.6,23,9,[]);curve(p,y,y+h,null,WHITE);shelf(p,y,1.4,false,0xb9bcbd);shelf(p,y+h,1.4,true,0xd8d8d4)}
 cap(shop,TERRACE+.3,0x4a6835)
 shelf(ring(31.6,20,7,[]),TERRACE+.36,2,true,0xb8aa98)
 shelf(ring(33.6,22,8,[]),TERRACE+.36,1,true,0xa4513f)
 // Shrubs on both sides of the walk round the garden. Their places are made up.
 {
  const spots=[]
  for(const [path,step] of [[ring(29.3,17.6,6,[]),4.3],[ring(32.4,20.9,7,[]),7.1]]){
   let next=1
   for(let i=1;i<path.length;i++)for(;next<path[i].s;next+=step){
    const a=path[i-1],b=path[i],t=(next-a.s)/(b.s-a.s),k=spots.length
    spots.push([a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,.8+k*7%5*.16,k])
   }
  }
  const mesh=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial(),spots.length),pose=new T.Object3D(),tone=new T.Color()
  spots.forEach(([x,z,r,k],i)=>{
   pose.position.set(x,TERRACE+.3+r*.7,z);pose.rotation.y=k*2.4;pose.scale.set(r,r*(k%4?1:1.7),r);pose.updateMatrix()
   mesh.setMatrixAt(i,pose.matrix);mesh.setColorAt(i,tone.setHex([0x3f6230,0x54763a,0x486b45][k%3]))
  })
  mesh.computeBoundingSphere()
  root.add(mesh)
 }
 // Entrance in the middle of the front.
 block(0,2.2,22,5.4,4.4,.5,0xcdb88c);block(0,2,22.3,3.4,4,.3,0x2a3136);block(0,4.6,22.9,7,.3,2.4,WHITE)

 // Every arch spans three bays, so each crosses its neighbours twice on the way up.
 {
  const path=rounded(36,24.4,10),L=path[path.length-1].s,N=28,bay=L/N,H=14.9
  const front=path.filter(p=>p.nz===1&&p.nx<1e-6),middle=(front[0].s+front[front.length-1].s)/2
  const spot=s=>{
   s=(s%L+L)%L
   let i=1
   while(path[i].s<s)i++
   const a=path[i-1],b=path[i],t=b.s>a.s?(s-a.s)/(b.s-a.s):0,nx=a.nx+(b.nx-a.nx)*t,nz=a.nz+(b.nz-a.nz)*t,l=hypot(nx,nz)
   return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,nx:nx/l,nz:nz/l}
  }
  const half=[[0,-.2],[.03,.3],[.09,.39],[.19,.48],[.33,.57],[.5,.657],[.75,.77],[1,.865],[1.25,.94],[1.5,1]]
  const line=[...half,...half.slice(0,-1).reverse().map(([d,y])=>[3-d,y])]
  for(let j=0;j<N;j++){
   const from=middle+(j-.5)*bay
   const cut=line.map(([d,y],i)=>{
    const [p,q]=[line[max(0,i-1)],line[min(line.length-1,i+1)]]
    let ds=(q[0]-p[0])*bay,dy=(q[1]-p[1])*H
    const l=hypot(ds,dy);ds/=l;dy/=l
    // Across the rib, in the plane of the wall. Ribs get deeper towards the top.
    const wide=.52,deep=.8+1.5*smooth(y)
    return [[-1,0],[1,0],[1,1],[-1,1]].map(([k,back])=>{const m=spot(from+d*bay+dy*wide*k),o=back*deep;return [m.x-m.nx*o,y*H-ds*wide*k,m.z-m.nz*o]})
   })
   // Corner 0 lies on the upper side of the rib, corner 1 below it, 2 and 3 behind them.
   for(let i=1;i<cut.length;i++){
    const a=cut[i-1],b=cut[i]
    quad(a[1],b[1],b[0],a[0],{colour:WHITE})
    quad(b[2],a[2],a[3],b[3],{colour:0xd9dcdd})
    quad(a[0],b[0],b[3],a[3],{colour:WHITE})
    quad(a[2],b[2],b[1],a[1],{colour:0xc9cccd})
   }
  }
 }
 finish()
 kit.solid(buildings,{x:X,y:base+TERRACE/2,z:Z,w:66,h:TERRACE+2,d:43,yaw:YAW,parts:3})
 kit.solid(buildings,{x:X,y:base+ROOF/2,z:Z,w:57,h:ROOF,d:21,yaw:YAW,parts:3})
}
