// National Olympic Committee of Uzbekistan, Olmazor street 6, facing west.
// Outline and heights © OpenStreetMap contributors (ODbL). The west front, the ends and the rings
// follow photographs, scaled by the 80.4 m of the front and the two mapped columns. No photograph
// shows the blocks behind it; those are plain. Uses saroyCopies of tashkent-saroy.js.
function buildTashkentOlympic({T,kit,buildings,surface}){
 // Middle of the west front; x east, z south, y from the ground before the stairs.
 const X=574.3,Z=13.75,yaw=-.097,cos=Math.cos(yaw),sin=Math.sin(yaw)
 const world=(x,z)=>[X+x*cos+z*sin,Z-x*sin+z*cos],base=surface(...world(-19,0)),land=(x,z)=>surface(...world(x,z))-base
 const WHITE=0xf0f1ef,SHADE=0xdcdedd,BROWN=0x5c2d23,DARK=0x3d1c15,FLOOR=3.6,TOP=20,LONG=40.2,DEEP=22.7,{PI}=Math
 const slabs=(p,w,h)=>{p.wall(0,0,w,h,'#f0f1ef');for(let y=.8;y<h;y+=.8)p.wall(0,y,w,.02,'#d3d6d6');for(let x=0;x<w-.1;x+=1.2)p.wall(x,0,.02,h,'#dcdfdf')}
 const styles={
  slabs:{h:16.4,paint:()=>slabs},
  // One tall round-headed window.
  arch:{h:16.4,paint:()=>(p,w,h)=>{
   slabs(p,w,h)
   const c=w/2,shape=(g,r,y0,colour)=>{g.fillStyle=colour;g.beginPath();g.moveTo(c-r,y0);g.lineTo(c-r,10.7);g.arc(c,10.7,r,PI,0,true);g.lineTo(c+r,y0);g.fill()}
   shape(p.a,1.72,.75,'#d5d8d8');shape(p.a,1.5,.9,'#17334f')
   p.a.save();p.b.save()
   for(const g of [p.a,p.b]){g.beginPath();g.moveTo(c-1.42,.98);g.lineTo(c-1.42,10.7);g.arc(c,10.7,1.42,PI,0,true);g.lineTo(c+1.42,.98);g.clip()}
   for(let i=0;i<3;i++)for(let j=0;j<8;j++)p.glass(c-1.42+i*.95,.98+j*1.42,.9,1.37,'#4f93c8',.35,0)
   p.a.restore();p.b.restore()
  }},
  // Basement of brown granite, with a window under every arch.
  base:{h:3.6,paint:({open})=>(p,w,h)=>{
   p.wall(0,0,w,h,'#5c2d23')
   for(let y=0;y<h;y+=.6)for(let x=0;x<w;x+=1.2)p.wall(x+.02,y+.02,1.16,.56,['#5c2d23','#643328','#55291f'][Math.floor(p.random()*3)])
   p.wall(0,h-.25,w,.25,'#6d3b2e')
   if(open){p.wall(w/2-.95,1.35,1.9,1.4,'#3d1c15');p.glass(w/2-.8,1.5,1.6,1.1,'#3f4c55',.4,0)}
  }},
  // Curved glazing of the entrance.
  lobby:{h:13.4,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#1a2f45')
   for(let i=0;i<8;i++)for(let j=0;j<9;j++)p.glass(i*w/8+.04,j*h/9+.04,w/8-.08,h/9-.08,'#4a8cc4',.35,0)
   for(const y of [3.6,7.6])p.wall(0,y,w,.35,'#e7e9e8')
  }},
  slot:{h:13,paint:()=>(p,w,h)=>{p.wall(0,0,w,h,'#17334f');for(let i=0;i<6;i++)for(let j=0;j<9;j++)p.glass(i*w/6+.04,j*h/9+.04,w/6-.08,h/9-.08,'#4680b0',.4,0)}},
  office:{h:3.4,paint:()=>(p,w,h)=>{p.wall(0,0,w,h,'#e9ebe9');p.wall(0,0,w,.03,'#cfd2d2');p.wall(w/2-.85,.85,1.7,1.9,'#c9cdcd');p.glass(w/2-.75,.95,.72,1.7,'#54809f');p.glass(w/2+.03,.95,.72,1.7,'#54809f')}}
 }
 const {root,quad,wall,flat,block,curve,band,cap,sign,finish}=kit.building({name:'Olympic Committee',x:X,y:base,z:Z,yaw,styles})
 function panel(a,b,lo,hi,style,n=1,options={}){
  const m=wall([style,options],Math.hypot(b[0]-a[0],b[1]-a[1])/n),v=(hi-lo)/styles[style].h
  quad([a[0],lo,a[1]],[b[0],lo,b[1]],[b[0],hi,b[1]],[a[0],hi,a[1]],{uv:[[0,0],[n,0],[n,v],[0,v]],layer:m.layer})
 }
 const BAY=4.9,EDGE=9.5,LAST=EDGE+4*BAY
 // --- Main block, west front: four windows on either side of the entrance, blank corners.
 for(const [a,b,style,n] of [[-LONG,-LAST,'slabs',1],[-LAST,-EDGE,'arch',4],[-EDGE,EDGE,'slabs',2],[EDGE,LAST,'arch',4],[LAST,LONG,'slabs',1]]){
  panel([0,a],[0,b],FLOOR,TOP,style,n);panel([-.12,a],[-.12,b],0,FLOOR,'base',style==='arch'?4:2,{open:style==='arch'})
 }
 for(const s of [-1,1]){
  // Ends with one tall framed opening.
  const z=s*LONG,a=s>0?0:DEEP,b=DEEP-a,o=z+s*.03,m=DEEP/2
  panel([a,z],[b,z],FLOOR,TOP,'slabs',2);panel([a,z+s*.12],[b,z+s*.12],0,FLOOR,'base',4)
  panel([m-s*3.6,o],[m+s*3.6,o],FLOOR+.4,17,'slot')
  for(const q of [-1,1]){block(m+q*3.85,10.5,z+s*.2,.6,13.2,.5,WHITE);block(m+q*1.25,10.5,z+s*.18,.45,13,.36,WHITE)}
  block(m,17.2,z+s*.25,8.6,.5,.6,WHITE);block(m,3.85,z+s*.25,8.6,.4,.6,SHADE)
 }
 panel([DEEP,LONG],[DEEP,-LONG],0,FLOOR,'base',12);panel([DEEP,LONG],[DEEP,-LONG],FLOOR,FLOOR+13.6,'office',20);panel([DEEP,LONG],[DEEP,-LONG],FLOOR+13.6,TOP,'slabs',4)
 flat([0,DEEP,-LONG,LONG],TOP-.3)
 // Skirt under the basement, moulding under the parapet and the coping.
 block(DEEP/2,-1.5,0,DEEP+.24,3,2*LONG+.24,DARK)
 const ledge=(y,h,d,c)=>{for(const x of [0,DEEP])block(x,y,0,d*2,h,2*LONG+2*d,c);for(const z of [-LONG,LONG])block(DEEP/2,y,z,DEEP+2*d,h,2*d,c)}
 ledge(18.3,.14,.1,SHADE);ledge(TOP-.1,.35,.22,WHITE);ledge(FLOOR+.12,.24,.16,SHADE)

 // --- Entrance: round canopy on two columns before a curved glass wall. Both arcs come from the map.
 const CX=2.7,arc=(r,x=0)=>{const e=Math.acos((CX-x)/r),out=[];for(let i=0;i<=24;i++){const a=(i/12-1)*e;out.push({x:CX-Math.cos(a)*r,z:Math.sin(a)*r,nx:-Math.cos(a),nz:Math.sin(a),s:(a+e)*r})}return out}
 const rim=arc(9.6),glass=arc(6.9)
 curve(glass,FLOOR,17,['lobby'])
 curve(rim,17,20.7,null,WHITE)
 for(const [y,h,d] of [[17,.35,.22],[17.9,.12,.08],[19.7,.14,.12],[20.35,.4,.3]])band(rim,y,h,d,y===17.9?SHADE:WHITE)
 cap(rim,20.7,SHADE)
 for(let i=1;i<rim.length;i++)quad([rim[i-1].x,17,rim[i-1].z],[rim[i].x,17,rim[i].z],[0,17,rim[i].z],[0,17,rim[i-1].z],{colour:SHADE,normals:Array(4).fill([0,-1,0])})
 block(-4.1,5.4,0,.9,3.6,4.6,WHITE);block(-4.58,5,0,.06,2.8,2.2,0x7b4a2a);block(-4.62,5,0,.04,2.8,.05,0x3a2415)
 block(-4.2,9.2,0,.5,3.5,6.6,0x24282c)
 // Terrace, 20 steps, stepped granite walls beside them.
 block(-5.5,.3,0,11,6.6,21,BROWN)
 for(let i=0;i<20;i++){const top=FLOOR-(i+1)*.18;block(-11.17-i*.34,(top-2.5)/2,0,.34,top+2.5,16,i%2?0x623226:0x54291f)}
 for(const s of [-1,1])for(let i=0;i<4;i++){const top=3.7-i*.8;block(-11.9-i*1.75,(top-2.5)/2,s*9.25,1.75,top+2.5,2.5,BROWN);block(-11.9-i*1.75,top+.04,s*9.25,1.85,.1,2.6,DARK)}
 const RING=[[0x1f6fc0,-1.12,0],[0x1c1c1e,0,0],[0xd0283a,1.12,0],[0xf2b51d,-.56,-.5],[0x1f8a4c,.56,-.5]]
 for(const s of [-1,1]){
  block(-10.6,4.75,s*8.9,.15,1.9,3.7,0x1b1c1e)
  sign(g=>{
   g.lineWidth=9;g.strokeStyle='#fff'
   for(const [,x,y] of RING){g.beginPath();g.arc(512+x*62,70-y*62,29,0,7);g.stroke()}
   g.fillStyle='#fff';g.textAlign='center';g.font='600 44px Arial,sans-serif';g.fillText('O‘ZBEKISTON MILLIY',512,185);g.fillText('OLIMPIYA QO‘MITASI',512,238)
  },-10.7,4.75,s*8.9,1.7,'w')
 }
 // --- Blocks behind.
 const plain=([x0,x1,z0,z1],top)=>{
  const at={n:[[x1,z0],[x0,z0]],s:[[x0,z1],[x1,z1]],e:[[x1,z1],[x1,z0]],w:[[x0,z0],[x0,z1]]}
  for(const [a,b] of Object.values(at)){const w=Math.hypot(b[0]-a[0],b[1]-a[1]);panel(a,b,.4,top,'office',Math.max(1,Math.round(w/3.6)))}
  flat([x0,x1,z0,z1],top);block((x0+x1)/2,-1,(z0+z1)/2,x1-x0+.2,2.9,z1-z0+.2,BROWN)
  for(const z of [z0,z1])block((x0+x1)/2,top+.1,z,x1-x0+.4,.5,.4,WHITE);for(const x of [x0,x1])block(x,top+.1,(z0+z1)/2,.4,.5,z1-z0+.4,WHITE)
 }
 const rear=[[[34.1,54.7,-27.9,55.2],14],[[62.1,90.7,0,16.4],10.4],[[DEEP,34.1,26.5,31.3],3.6],[[54.7,62.1,0,10.9],3.6],[[DEEP,25.9,-7.3,6.3],17]]
 for(const [box,top] of rear)plain(box,top)
 // Flag over the entrance, and three poles on each side of the stairs.
 block(1.5,24.5,0,.14,8,.14,0xd9dcde)
 for(const [y,c] of [[27.9,0x1f9fcf],[27.3,0xf4f4f2],[26.7,0x2c9a4b]])block(1.5,y,1.3,.04,.6,2.4,c)
 for(const s of [-1,1])for(const i of [0,1,2])block(-9.5,FLOOR+4.5,s*(6.4+i*1.5),.09,9,.09,0xd9dcde)
 // Olympic rings on the lawn south of the stairs, turned towards the road from the south.
 const RX=-15.5,RZ=29,turn=-PI/2+.45,gy=land(RX,RZ),along=[Math.cos(turn),-Math.sin(turn)]
 block(RX,gy+.1,RZ,1.3,.9,7,BROWN,turn+PI/2)
 for(const o of [-2,0,2])block(RX+along[0]*o,gy+2.3,RZ+along[1]*o,.14,4,.14,0xd9dcde)
 finish()
 const smooth=new T.MeshStandardMaterial({color:WHITE,roughness:.6}),paint=new T.MeshStandardMaterial({roughness:.4})
 const posts=[[-4.1,FLOOR,-4.72],[-4.1,FLOOR,4.72]]
 saroyCopies(T,root,new T.CylinderGeometry(.85,.95,1,20,1,true).translate(0,.5,0),smooth,posts.map(p=>[...p,0,1,13.4,1]))
 saroyCopies(T,root,new T.CylinderGeometry(1.15,1.15,.5,20).translate(0,.25,0),smooth,posts.flatMap(([x,y,z])=>[[x,y,z],[x,y+12.9,z]]))
 saroyCopies(T,root,new T.TorusGeometry(1.25,.16,8,36),paint,RING.map(([c,x,y],i)=>{const k=x*2.75,d=i>2?.14:0;return [RX+along[0]*k-Math.sin(turn)*-d,gy+6.2+y*2.7,RZ+along[1]*k+Math.cos(turn)*d,turn,1,1,1,c]}))
 // Columnar junipers beside the stairs and under the windows.
 const shrubs=[];for(const s of [-1,1]){for(const z of [12.2,17,22,27])shrubs.push([-3,land(-3,s*z)-.1,s*z,z,1,3+z%3*.5,1]);for(const x of [-9.8])shrubs.push([x,FLOOR,s*10,0,.7,2.6,.7])}
 saroyCopies(T,root,new T.ConeGeometry(.75,1,7).translate(0,.5,0),new T.MeshStandardMaterial({color:0x2f4a2c,roughness:1,flatShading:true}),shrubs)

 const solid=([x0,x1,z0,z1],top)=>{const [x,z]=world((x0+x1)/2,(z0+z1)/2);kit.solid(buildings,{x,z,y:base+top/2-1.5,w:x1-x0,h:top+3,d:z1-z0,yaw,parts:Math.ceil((x1-x0)/9)})}
 solid([0,DEEP,-LONG,LONG],TOP);solid([-11,0,-10.5,10.5],FLOOR);solid([-18,-11,-10.5,10.5],1.2)
 for(const [box,top] of rear)solid(box,top)
 {const [x,z]=world(RX,RZ);kit.solid(buildings,{x,z,y:base+gy+2,w:7,h:5,d:1.3,yaw:yaw+turn,parts:1})}
}
