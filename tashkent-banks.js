// Asaka Tower and the Aloqabank tower in the bank quarter of Tashkent City. Outlines ©
// OpenStreetMap contributors (ODbL). Asaka's height is solved from a photograph that shows it
// beside Bomi; Aloqabank's parts are proportioned from pictures around its tagged 120 m.

function buildTashkentAsaka({kit,buildings,surface}){
 const X=-200.3,Z=391,base=surface(X,Z),floor=4.1,lobby=10,bands=[41,86.1]
 const METAL=0x74818a,PALE=0xc5cccf,DARK=0x39444a
 // Six corners with the height of the glass above them: a rectangle that has lost two opposite
 // corners, rising to a peak at the two that are left.
 const peak=120,dip=108.5,deck=103
 const SW=[-21.4,24.8,peak],SE=[9.6,20.4,dip],E=[19.2,5.9,dip],NE=[22.2,-17.8,peak],NW=[-8.7,-24.9,dip],W=[-18.3,-9.1,dip]
 const pane=(p,w,h,tones,dark)=>{
  const n=Math.max(1,Math.round(w/1.5)),q=w/n
  for(let k=0;k<h/floor-.01;k++)for(let i=0;i<n;i++){
   p.glass(i*q,k*floor,q,1.15,tones[0],.2,0)
   p.glass(i*q,k*floor+1.15,q,floor-1.15,tones[1],.32,.04)
  }
  for(let i=0;i<=n;i++)p.wall(i*q-.035,0,.07,h,dark)
  for(let k=0;k<h/floor-.01;k++)p.wall(0,k*floor+1.1,w,.09,dark)
 }
 const styles={
  office:{h:floor*4,paint:()=>(p,w,h)=>pane(p,w,h,['#a5cbe0','#7ba9c9'],'#64767f')},
  louvres:{h:floor,paint:()=>(p,w,h)=>{pane(p,w,h,['#a5cbe0','#7ba9c9'],'#64767f');p.wall(w*.12,.4,w*.72,h-.8,'#3b464b');for(let y=.55;y<h-.6;y+=.5)p.wall(w*.12,y,w*.72,.2,'#78868b')}},
  // The open steel and glass crown.
  crown:{h:6,paint:()=>(p,w,h)=>{
   const n=Math.max(1,Math.round(w/1.5)),q=w/n
   p.a.fillStyle='#9fbfcb';p.a.fillRect(0,0,w,h);p.b.fillStyle='#777';p.b.fillRect(0,0,w,h)
   p.a.strokeStyle='#7f9197';p.a.lineWidth=.14
   for(let x=0;x<w;x+=6){p.a.beginPath();p.a.moveTo(x,0);p.a.lineTo(x+6,h);p.a.stroke()}
   for(let i=0;i<=n;i++)p.wall(i*q-.05,0,.1,h,'#dbe3e5')
   for(let y=0;y<h;y+=1.5)p.wall(0,y,w,.1,'#dbe3e5')
  }},
  lobby:{h:lobby,paint:()=>(p,w,h)=>{
   const n=Math.max(1,Math.round(w/1.9)),q=w/n
   for(let i=0;i<n;i++)for(let k=0;k<4;k++)p.glass(i*q,k*2.5,q,2.5,'#9cc3cc',.35,0)
   for(let i=0;i<=n;i++)p.wall(i*q-.05,0,.1,h,'#5c6a6f')
   for(let k=0;k<4;k++)p.wall(0,k*2.5-.04,w,.08,'#5c6a6f')
  }},
  slot:{h:floor*4,paint:()=>(p,w,h)=>{
   const n=Math.max(1,Math.round(w/2)),q=w/n
   for(let k=0;k<4;k++){for(let i=0;i<n;i++)p.glass(i*q,k*floor,q,floor,'#6f98a8',.45,.05);p.wall(0,k*floor-.2,w,.45,'#59666b')}
  }}
 }
 const {quad,wall,block,sign,finish}=kit.building({name:'Asaka Tower',x:X,y:base,z:Z,yaw:0,styles})
 // One side of the outline, from its left corner to its right as seen from outside.
 function side(a,b){
  const w=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/w,dz=(b[1]-a[1])/w,turn=Math.atan2(-dz,dx)
  const at=(t,y,o=0)=>[a[0]+dx*t-dz*o,y,a[1]+dz*t+dx*o],roof=t=>a[2]+(b[2]-a[2])*t/w
  // Panel over the whole side; both ends of its upper edge may differ.
  const panel=(style,lo,h0,h1=h0,o=0,from=0)=>{
   const m=wall([style],w),v=y=>(y-from)/m.h
   quad(at(0,lo,o),at(w,lo,o),at(w,h1,o),at(0,h0,o),{uv:[[0,v(lo)],[m.n,v(lo)],[m.n,v(h1)],[0,v(h0)]],layer:m.layer})
  }
  const box=(t,y,o,bw,h,d,c)=>{const p=at(t,y,o);block(p[0],y,p[2],bw,h,d,c,turn)}
  return {w,at,roof,panel,box,turn}
 }
 for(const [a,b,fins] of [[SW,SE,false],[E,NE,false],[NE,NW,true],[W,SW,true]]){
  const s=side(a,b)
  s.panel('lobby',-6,lobby)
  s.panel('office',lobby,bands[0])
  s.panel('louvres',bands[0],bands[0]+floor,undefined,0,bands[0])
  s.panel('office',bands[0]+floor,bands[1])
  s.panel('louvres',bands[1],bands[1]+floor,undefined,0,bands[1])
  s.panel('office',bands[1]+floor,deck)
  s.panel('crown',deck,a[2],b[2],0,deck)
  // Back of the crown, seen across the roof.
  quad(s.at(s.w,deck,-.25),s.at(0,deck,-.25),s.at(0,a[2],-.25),s.at(s.w,b[2],-.25),{colour:0xa9bcc2})
  if(fins){
   const n=Math.round(s.w/1.5)
   for(let i=0;i<=n;i++){const t=s.w*i/n,top=s.roof(t);s.box(t,(lobby+top)/2,.24,.16,top-lobby,.5,METAL)}
  }else for(const t of [.1,s.w-.1]){const top=s.roof(t);s.box(t,(lobby+top)/2,.12,.24,top-lobby,.3,PALE)}
  s.box(s.w/2,lobby,.25,s.w+.4,.55,.6,PALE)
 }
 // The two cut corners: floors set back between light fins, shaded by white blades.
 for(const [a,b] of [[SE,E],[NW,W]]){
  const s=side(a,b),back=-2.4,top=deck
  s.panel('lobby',-6,lobby)
  s.panel('slot',lobby,top,undefined,back)
  for(const t of [0,s.w]){
   const p=[s.at(t,lobby,0),s.at(t,lobby,back),s.at(t,dip,back),s.at(t,dip,0)]
   quad(...(t?[p[1],p[0],p[3],p[2]]:p),{colour:0x7f8c91})
   s.box(t,(lobby+dip)/2,.35,.4,dip-lobby,1.1,PALE)
  }
  for(let y=lobby+floor;y<top;y+=floor){s.box(s.w/2,y,back+.7,s.w-.6,.3,1.4,0xd9dddd);s.box(s.w/2,y-1.3,-.35,s.w-.6,.14,.5,0xd9dddd)}
  quad(s.at(0,lobby),s.at(s.w,lobby),s.at(s.w,lobby,back),s.at(0,lobby,back),{colour:0x8d989c})
  s.box(s.w/2,lobby,-.3,s.w+.4,.55,1,PALE)
  // Doors under a canopy.
  s.box(s.w/2,5,1.6,s.w-3,.35,4.6,0xaeb8bb);s.box(s.w/2,1.7,.05,6,3.4,.4,DARK)
 }
 // Folded glass roof, sinking from both peaks to the middle.
 const ring=[SW,SE,E,NE,NW,W],mid=[0,deck+1.5,0]
 for(let i=0;i<6;i++){
  const a=ring[i],b=ring[(i+1)%6],cut=(a===SE&&b===E)||(a===NW&&b===W),y=q=>Math.min(q[2]-1,deck+(q[2]===peak?9:2))
  const p=q=>[q[0]*.97,cut?deck:y(q),q[1]*.97]
  quad(p(a),p(b),mid,mid,{colour:i%2?0x8fa9b3:0xa4bbc3})
 }
 for(const [x,z] of [[-5,3],[5,-3]])block(x,deck+4,z,6,4,5,0xaeb6b8)
 // The red emblem and the name hang below the peak on the south and the north side.
 for(const [a,b,name] of [[SW,SE,'AsakaTower'],[NE,NW,'Asakabank']]){
  const s=side(a,b),e=s.at(6.4,108.5,.75),n=s.at(8.6,103.6,.75)
  sign(g=>{
   g.fillStyle='#d01f2e';g.fillRect(390,6,244,244);g.strokeStyle='#5c0c14';g.lineWidth=15
   for(const l of [[395,200,628,28],[395,160,560,40],[395,240,540,205],[540,118,540,250],[586,85,586,250],[540,205,634,205]]){g.beginPath();g.moveTo(l[0],l[1]);g.lineTo(l[2],l[3]);g.stroke()}
  },e[0],e[1],e[2],6.6,s.turn)
  sign(name,n[0],n[1],n[2],3.4,s.turn,'700 180px Arial,sans-serif')
 }
 finish()
 // Solid rim, one row of boxes behind each side, and a core.
 for(let i=0;i<6;i++){
  const s=side(ring[i],ring[(i+1)%6]),c=s.at(s.w/2,0,-3)
  kit.solid(buildings,{x:X+c[0],z:Z+c[2],y:base+10,w:s.w,h:40,d:6,yaw:s.turn,parts:s.w>20?2:3})
 }
 kit.solid(buildings,{x:X,z:Z,y:base+10,w:28,h:40,d:28,yaw:0,parts:1})
}

function buildTashkentAloqa({kit,buildings,surface}){
 const X=-126.2,Z=314.1,yaw=-.082,base=surface(X,Z),floor=4.1,lobby=11.5
 const FIN=0xb9c3c8,PALE=0xd0d6d8,DARK=0x39444a
 const glass=(p,w,h,tones,line,step=1.5)=>{
  const n=Math.max(1,Math.round(w/step)),q=w/n
  for(let k=0;k<h/floor-.01;k++)for(let i=0;i<n;i++){p.glass(i*q,k*floor,q,1,tones[0],.18,0);p.glass(i*q,k*floor+1,q,floor-1,tones[1],.32,.05)}
  for(let i=0;i<=n;i++)p.wall(i*q-.03,0,.06,h,line)
 }
 const styles={
  // Main block: light floor lines behind upright fins.
  office:{h:floor*4,paint:()=>(p,w,h)=>{glass(p,w,h,['#c3dde4','#7fb2c4'],'#6b7d84',1.6);for(let k=0;k<4;k++)p.wall(0,k*floor+.95,w,.1,'#aab8bc')}},
  side:{h:floor*4,paint:()=>(p,w,h)=>{glass(p,w,h,['#7ea6b8','#6b9db4'],'#5b6c74');for(let k=0;k<4;k++)p.wall(0,k*floor+.95,w,.08,'#7f9097')}},
  // The tall blade is a screen: pale printed glass crossed by a rail on every floor.
  blade:{h:floor*4,paint:()=>(p,w,h)=>{
   glass(p,w,h,['#eefafd','#d6f0f8'],'#8fa4ab',1.4)
   for(let k=0;k<4;k++){p.wall(0,k*floor-.09,w,.18,'#d5dfe1');p.wall(0,k*floor+2,w,.07,'#c0cdd0')}
  }},
  louvres:{h:floor,paint:()=>(p,w,h)=>{p.wall(0,0,w,h,'#3f4a4f');for(let y=.15;y<h;y+=.5)p.wall(0,y,w,.22,'#84929a')}},
  crown:{h:6,paint:()=>(p,w,h)=>{
   const n=Math.max(1,Math.round(w/1.6)),q=w/n
   p.a.fillStyle='#b3cdd5';p.a.fillRect(0,0,w,h);p.b.fillStyle='#666';p.b.fillRect(0,0,w,h)
   for(let i=0;i<=n;i++)p.wall(i*q-.05,0,.1,h,'#8a9aa0')
   for(let y=0;y<h;y+=2)p.wall(0,y,w,.1,'#8a9aa0')
  }},
  lobby:{h:lobby,paint:()=>(p,w,h)=>{
   const n=Math.max(1,Math.round(w/1.8)),q=w/n
   for(let i=0;i<n;i++)for(let k=0;k<3;k++)p.glass(i*q,k*h/3,q,h/3,'#f0f1e4',.25,0)
   for(let i=0;i<=n;i++)p.wall(i*q-.06,0,.12,h,'#6a7477')
   for(let k=0;k<3;k++)p.wall(0,k*h/3-.05,w,.1,'#6a7477')
  }},
  plant:{h:4,paint:()=>(p,w,h)=>{p.wall(0,0,w,h,'#969da0');for(let y=.2;y<h;y+=.4)p.wall(0,y,w,.14,'#6c7376')}}
 }
 const {face,flat,quad,block,volume,onWall,length,sign,finish}=kit.building({name:'Aloqabank Tower',x:X,y:base,z:Z,yaw,styles})
 const main=[-11.2,25.6,-8.5,19],blade=[-25.7,-12,-8,20.5],rear=[-24.4,25.6,-20.4,-8.5],porch=[12.4,25.7,-23.3,-20.4]
 // Glass parapet round a roof, with its inner side.
 function crown(box,lo,hi,sides){
  for(const s of sides)face(s,box,lo,hi,['crown'])
  flat(box,lo)
  const [x0,x1,z0,z1]=[box[0]+.3,box[1]-.3,box[2]+.3,box[3]-.3],o={colour:0xa9b8bd}
  quad([x1,lo,z1],[x0,lo,z1],[x0,hi,z1],[x1,hi,z1],o);quad([x0,lo,z0],[x1,lo,z0],[x1,hi,z0],[x0,hi,z0],o)
  quad([x1,lo,z0],[x1,lo,z1],[x1,hi,z1],[x1,hi,z0],o);quad([x0,lo,z1],[x0,lo,z0],[x0,hi,z0],[x0,hi,z1],o)
 }
 // --- Main block, 108 m.
 for(const s of 'se'){
  face(s,main,-6,lobby,['lobby']);face(s,main,lobby,66,['office']);face(s,main,66,66+floor,['louvres']);face(s,main,66+floor,103,['office'])
  const w=length(s,main),n=Math.round(w/1.6)
  for(let i=0;i<=n;i++)onWall(s,main,.12+(w-.24)*i/n,(lobby+108.3)/2,.2,108.3-lobby,.55,FIN)
  onWall(s,main,w/2,lobby,w+.6,.7,.9,PALE)
 }
 face('n',main,98,103,['side']);face('w',main,-6,103,['side'])
 crown(main,103,108,'senw')
 // --- Blade, 120 m, a dark gap away from the main block.
 for(const s of 'sew')face(s,blade,-6,115,['blade'])
 face('n',blade,-6,115,['side'])
 crown(blade,115,120,'senw')
 for(const s of 'senw')for(const t of [.15,length(s,blade)-.15])onWall(s,blade,t,60+3,.3,114,.3,PALE)
 // --- Rear block, 102 m, with the porch.
 for(const s of 'enw'){face(s,rear,-6,lobby,['lobby']);face(s,rear,lobby,98,['side']);onWall(s,rear,length(s,rear)/2,lobby,length(s,rear)+.4,.6,.6,PALE)}
 face('s',rear,lobby,98,['side'])
 crown(rear,98,102,'senw')
 volume(porch,-6,lobby,{any:['lobby']},{parapet:PALE})
 volume([-6,20,-14,10],103,106.5,{any:['plant']})
 // Entrance on the south side under a long canopy.
 block(8,5.2,main[3]+2.4,18,.4,4.8,PALE);block(8,1.8,main[3]+.1,9,3.6,.4,DARK)
 for(const x of [0,16])block(x,2.6,main[3]+4.4,.35,5.2,.35,PALE)
 sign(g=>{
  // A house of two roofs, then the name.
  g.fillStyle='#fff';g.fillRect(40,60,130,140)
  g.strokeStyle='#5d9db4';g.lineWidth=16;g.lineJoin='miter'
  g.beginPath();g.moveTo(40,150);g.lineTo(105,108);g.lineTo(170,150);g.stroke()
  g.textAlign='left';g.textBaseline='middle';g.font='700 158px Arial,sans-serif';g.fillText('AloqaBank',200,136)
 },15,104.6,main[3]+.75,4.9,'s')
 finish()
 const c=Math.cos(yaw),s=Math.sin(yaw),put=(lx,lz,w,d,parts)=>kit.solid(buildings,{x:X+lx*c+lz*s,z:Z-lx*s+lz*c,y:base+10,w,h:40,d,yaw,parts})
 put(0,0,51.4,41,3);put(19,-21.8,13.4,3.2,1)
}
