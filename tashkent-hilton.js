// Hilton Tashkent City. Outlines © OpenStreetMap contributors (ODbL); heights and the
// facade are measured by eye from photographs. The entrance faces the park, to the north.
function buildTashkentHilton({kit,buildings,surface}){
 const yaw=-.093,base=surface(91,274),floor=3.55,hx=22.7,hz=15.2,foot=11,top=87
 const BRONZE=0x857f76,PALE=0xc6c3bd,GREY=0xa09d98
 const styles={
  // Rooms: tall panes over a darker band that sits behind the paired ledges.
  rooms:{h:floor*8,paint:()=>(p,w)=>{
   const n=Math.round(w/1.5),q=w/n
   for(let k=0;k<8;k++)for(let i=0;i<n;i++){
    p.glass(i*q,k*floor,q,1.05,'#5c8ea6',.3,0)
    p.glass(i*q,k*floor+1.05,q,floor-1.05,'#93c6de',.3,0)
    if(p.random()<.22){p.a.fillStyle='rgba(205,222,222,.22)';p.a.fillRect(i*q+.15,k*floor+1.1,q-.3,2.1)}
   }
   for(let i=0;i<=n;i++)p.wall(i*q-.045,0,.09,floor*8,'#6d7f84')
  }},
  // The smooth panel between the two curves.
  panel:{h:floor*8,paint:()=>(p,w)=>{
   const n=Math.round(w/1.5),q=w/n
   for(let k=0;k<16;k++)for(let i=0;i<n;i++)p.glass(i*q,k*floor/2,q,floor/2,'#86bbdc',.22,0)
   for(let i=0;i<=n;i++)p.wall(i*q-.035,0,.07,floor*8,'#7d9298')
   for(let k=0;k<16;k++)p.wall(0,k*floor/2-.035,w,.07,'#7d9298')
  }},
  lobby:{h:12,paint:()=>(p,w,h)=>{
   const n=Math.round(w/2),q=w/n
   for(let i=0;i<n;i++)for(let k=0;k<4;k++)p.glass(i*q,k*3,q,3,p.random()<.12?'#cdb58c':'#8fb0bc',.4,0)
   for(let i=0;i<=n;i++)p.wall(i*q-.05,0,.1,h,'#5a6062')
   for(let k=0;k<4;k++)p.wall(0,k*3-.05,w,.1,'#5a6062')
  }},
  // Pierced metal screen: a girih of hexagons, stars and bars over a dark void.
  screen:{h:10.4,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#54524d')
   const g=p.a,n=Math.max(1,Math.round(w/2)),q=w/n,v=10.4/6
   g.strokeStyle='#cbc8c1';g.lineCap='square'
   const line=(...c)=>{g.beginPath();for(let i=0;i<c.length;i+=2)g[i?'lineTo':'moveTo'](c[i],c[i+1]);g.stroke()}
   for(let i=-1;i<=n;i++)for(let k=-1;k<=h/v;k++){
    const x=(i+(k&1)/2)*q,y=k*v,m=q/2,c=v/2
    g.lineWidth=.24
    line(x,y,x+m,y+c,x+q,y);line(x,y+v,x+m,y+c,x+q,y+v)
    line(x+m,y,x+m,y+v)
    g.lineWidth=.17
    line(x+q*.25,y+v*.25,x+m,y+v*.12,x+q*.75,y+v*.25,x+q*.75,y+v*.75,x+m,y+v*.88,x+q*.25,y+v*.75,x+q*.25,y+v*.25)
   }
  }},
  plant:{h:3,paint:()=>(p,w,h)=>{p.wall(0,0,w,h,'#8b9092');for(let y=.2;y<h;y+=.35)p.wall(0,y,w,.12,'#5f6567')}},
  lawn:{h:20,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#5d7a3c')
   for(let i=0;i<260;i++)p.wall(p.random()*w,p.random()*h,.7,.7,p.random()<.5?'#66853f':'#527036')
  }}
 }
 const {quad,wall,block,rounded,curve,band,cap,sign,volume,finish}=kit.building({name:'Hilton Tashkent City',x:91.85,y:base,z:299.2,yaw,styles})

 // --- Tower --------------------------------------------------------------
 // Edges of the smooth panel as shares of the front, from the left, at shares of the height.
 const edge=[[0,.16,.775],[.145,.23,.65],[.27,.31,.59],[.4,.365,.583],[.585,.4,.595],[.8,.365,.635],[1,.31,.677]]
 function limits(y){
  const t=Math.min(1,Math.max(0,(y-foot)/(top-foot)))
  let i=0
  while(i<edge.length-2&&t>edge[i+1][0])i++
  const p=[Math.max(0,i-1),i,i+1,Math.min(edge.length-1,i+2)].map(k=>edge[k]),u=(t-p[1][0])/(p[2][0]-p[1][0])
  return [1,2].map(c=>{
   const m1=(p[2][c]-p[0][c])/(p[2][0]-p[0][0]||1)*(p[2][0]-p[1][0]),m2=(p[3][c]-p[1][c])/(p[3][0]-p[1][0]||1)*(p[2][0]-p[1][0])
   return (2*u**3-3*u*u+1)*p[1][c]+(u**3-2*u*u+u)*m1+(3*u*u-2*u**3)*p[2][c]+(u**3-u*u)*m2
  })
 }
 const tower=rounded(hx,hz,6.2)
 curve(tower,foot-1,top,['rooms'])
 // The part of the outline from the right edge of one panel round to the left edge of the other.
 const sides=y=>{
  const [l,r]=limits(y),east=[],west=[],at=(x,nz)=>({x,z:nz*hz,nx:0,nz,s:0})
  for(const p of tower.slice(0,-1))(p.x>0?east:west).push(p)
  const w=[...west.filter(p=>p.z<0),...west.filter(p=>p.z>=0)]
  // Left on the south side is west; left on the north side is east.
  const e=[at(-hx+r*2*hx,1),...east,at(hx-l*2*hx,-1)]
  return [e,[at(hx-r*2*hx,-1),...w,at(-hx+l*2*hx,1)]]
 }
 for(let k=0,y=foot+1;y<top-4;k++,y+=floor){
  // The two service floors near the top have single ledges.
  for(const path of sides(y+.1))band(path,y,.16,.42,BRONZE)
  if(k<18)for(const path of sides(y+1))band(path,y+.95,.16,.42,BRONZE)
 }
 for(const s of [1,-1]){
  const step=1.9,z=s*(hz+.3),x=f=>s*(-hx+f*2*hx),m=wall(['panel'],2*hx),V=y=>y/m.h
  for(let y=foot-1;y<top-.01;y+=step){
   const y2=Math.min(top,y+step),[l,r]=limits(y),[l2,r2]=limits(y2)
   quad([x(l),y,z],[x(r),y,z],[x(r2),y2,z],[x(l2),y2,z],{uv:[[l*m.n,V(y)],[r*m.n,V(y)],[r2*m.n,V(y2)],[l2*m.n,V(y2)]],layer:m.layer})
   // Raised bronze seams along both curves.
   for(const [a,b] of [[l,l2],[r,r2]]){
    const c=.0085,f=s*(hz+.75),back=s*hz
    quad([x(a-c),y,f],[x(a+c),y,f],[x(b+c),y2,f],[x(b-c),y2,f],{colour:BRONZE})
    quad([x(a-c),y,back],[x(a-c),y,f],[x(b-c),y2,f],[x(b-c),y2,back],{colour:BRONZE})
    quad([x(a+c),y,f],[x(a+c),y,back],[x(b+c),y2,back],[x(b+c),y2,f],{colour:BRONZE})
   }
  }
  // Dark loggia below the fascia that carries the name.
  const [l,r]=limits(top-5),mid=(x(l)+x(r))/2,w=(r-l)*2*hx
  block(mid,top-4.7,s*(hz+.2),w-.8,2.2,.5,0x20282b)
  block(mid,top-1.6,s*(hz+.35),w+1.2,4,.9,0x77756f)
 }
 band(tower,top-.2,1.5,.55,GREY)
 cap(tower,top+.4,0x77797a)
 volume([-13,12,-8,8],top,top+2.6,{any:['plant']})
 for(const x of [-9,-3,4,9])block(x,top+3,0,3.4,1.2,5,0x9a9d9e)
 sign('Hilton',(0.5-(limits(top-1)[0]+limits(top-1)[1])/2)*2*hx,top-1.5,-hz-.95,4.6,'n')

 // --- Podium -----------------------------------------------------------------
 // The screen rises towards the corners and lifts in an arch over the entrance.
 const px=-1,pz=-.8,PX=58.4,PZ=24.7
 const outer=rounded(PX,PZ,5,px,pz,6,28),inner=rounded(PX-1.6,PZ-1.6,4,px,pz,6,28)
 const lift=p=>Math.max(0,1-((p.x-px)/44)**2)
 const low=p=>p.nz<-.9?.6+5.2*Math.sqrt(lift(p)):p.nz>.9?.6+3.6*Math.sqrt(lift(p)):.6
 const high=p=>11.4+1.9*((p.x-px)/PX)**2
 curve(inner,-6,10.6,['lobby'])
 curve(outer,-6,p=>Math.min(.6,low(p)),null,0x8d8982)
 curve(outer,low,high,['screen'])
 band(outer,p=>low(p)-.05,.75,.3,GREY)
 band(outer,p=>high(p)-.1,.5,.35,PALE)
 // Underside of the screen, so that nobody sees into the void behind it.
 for(let i=1;i<outer.length;i++){
  const a=outer[i-1],b=outer[i],c=inner[i-1],d=inner[i]
  quad([c.x,low(a),c.z],[d.x,low(b),d.z],[b.x,low(b),b.z],[a.x,low(a),a.z],{colour:0x7f7b74})
  // Inside of the parapet, seen from the tower and from the air.
  quad([b.x,10.6,b.z],[a.x,10.6,a.z],[a.x,high(a),a.z],[b.x,high(b),b.z],{colour:PALE})
 }
 cap(outer,10.6,0xb9b4aa)
 const lawn=wall(['lawn'],20)
 for(const [x0,x1,z0,z1] of [[-56,-27,-22,6],[-56,-27,9,20],[26,54,-22,-3],[26,54,1,20],[-22,20,18,21]])
  quad([x0,10.7,z1],[x1,10.7,z1],[x1,10.7,z0],[x0,10.7,z0],{uv:[[x0,z1],[x1,z1],[x1,z0],[x0,z0]].map(q=>q.map(v=>v/20)),layer:lawn.layer})
 for(const [x,z] of [[-46,-8],[-35,14],[36,-12],[46,10],[33,8]]){block(x,11.7,z,5,2.2,3,0xe3e1dc);block(x,12.9,z,5.6,.25,3.6,0x8d8f8f)}

 // Canopy: a shallow glass fan over the drive, on a deep curved fascia.
 const half=20,reach=8.5,front=pz-PZ,ribs=16
 const fan=i=>{const a=i/ribs*2-1;return [px-a*half,front-.3-reach*Math.sqrt(Math.max(0,1-a*a))]}
 for(let i=0;i<ribs;i++){
  const [x0,z0]=fan(i),[x1,z1]=fan(i+1),y0=5.4,y1=7.1
  quad([x0,y0,z0],[x1,y0,z1],[x1,y1,z1],[x0,y1,z0],{colour:0x8f8c86})
  quad([x0,y1,z0],[x1,y1,z1],[x1,y1,front],[x0,y1,front],{colour:0xa7b4b8})
  quad([x0,y0+.1,front],[x1,y0+.1,front],[x1,y0+.1,z1],[x0,y0+.1,z0],{colour:0x8b999d})
  if(i)block(x0,y0-.05,(z0+front)/2,.3,.45,Math.abs(z0-front),0x6b6d6c)
 }
 sign('Hilton',px,6.25,front-reach-.5,1.7,'n')
 for(const x of [-15.5,-13,-10.5,10.5,13,15.5]){block(px+x*2.6,4,front-9.5,.14,12,.14,0xcfd2d3);block(px+x*2.6+.75,9.2,front-9.5,1.4,.9,.05,x%2?0x2a7fb8:x>0?0xb4343c:0xe9ebe8)}
 finish()
 kit.solid(buildings,{x:90.8,z:298.35,y:base+3,w:PX*2,h:24,d:PZ*2,yaw,parts:5})
}
