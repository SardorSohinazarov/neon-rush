// The bank quarter of Tashkent City: Bomi Finance Center and the SQB (O'zsanoatqurilishbank)
// tower. Outlines © OpenStreetMap contributors (ODbL). Heights are solved from a photograph that
// shows both towers above their known outlines: Bomi is 122 m, not the 160 m on the map.

function buildTashkentBomi({kit,buildings,surface}){
 const X=-204.7,Z=476.6,yaw=-.0885,base=surface(X,Z),floor=4
 const WHITE=0xe6e8e7,JOINT=0x5b5a55,GREY=0xb9bcbb,CORE=0xdfe1e0
 const top=122.5,deck=117.5,joints=[59.5,90],shoulder=25,first=29
 const styles={
  office:{h:floor*4,paint:()=>(p,w,h)=>{
   const n=Math.round(w/1.55),q=w/n
   for(let k=0;k<4;k++)for(let i=0;i<n;i++){
    p.glass(i*q,k*floor,q,floor,'#b4d6e6',.35,.08)
    // Vents tilted open.
    if(p.random()<.3)p.wall(i*q+.35,k*floor+.9,q-.7,.4,'#39454c')
   }
   for(let k=0;k<4;k++)p.wall(0,k*floor-.08,w,.16,'#79868b')
  }},
  // Smooth dark blue glass without fins, on the north end of the west side.
  blue:{h:floor*4,paint:()=>(p,w,h)=>{
   const n=Math.round(w/1.5),q=w/n
   for(let k=0;k<4;k++)for(let i=0;i<n;i++)p.glass(i*q,k*floor,q,floor,'#4f7ea3',.3,0)
   for(let i=0;i<=n;i++)p.wall(i*q-.03,0,.06,h,'#5d7280')
   for(let k=0;k<4;k++)p.wall(0,k*floor-.05,w,.1,'#5d7280')
  }},
  podium:{h:13.6,paint:()=>(p,w,h)=>{
   const n=Math.round(w/1.5),q=w/n,f=h/4
   for(let k=0;k<8;k++)for(let i=0;i<n;i++)p.glass(i*q,k*f/2,q,f/2,'#c4e2f4',.25,0)
   for(let i=0;i<=n;i++)p.wall(i*q-.035,0,.07,h,'#4c5a62')
   for(let k=0;k<8;k++)p.wall(0,k*f/2-.03,w,.06,'#4c5a62')
   for(let k=0;k<4;k++)for(let i=0;i<n;i++)if(i%7===2||i%7===3)p.wall(i*q+.15,k*f+1.3,q-.3,.3,'#27323a')
  }},
  lobby:{h:9,paint:()=>(p,w,h)=>{
   const n=Math.round(w/2.2),q=w/n
   for(let i=0;i<n;i++)for(let k=0;k<2;k++)p.glass(i*q,k*4.5,q,4.5,p.random()<.06?'#c9c0ae':'#b4d2dc',.35,0)
   for(let i=0;i<=n;i++)p.wall(i*q-.05,0,.1,h,'#434c50')
   p.wall(0,4.45,w,.12,'#434c50')
  }},
  terrace:{h:4,paint:()=>(p,w,h)=>{
   const n=Math.round(w/2.4),q=w/n
   for(let i=0;i<n;i++)p.glass(i*q,0,q,3.6,'#9fb7bb',.3,0)
   for(let i=0;i<=n;i++)p.wall(i*q-.06,0,.12,h,'#5a5f60')
   p.wall(0,3.5,w,.5,'#c9b79c')
  }},
  crown:{h:5,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#d5d8d8')
   const n=Math.round(w/1.55),q=w/n
   for(let i=0;i<n;i++){p.wall(i*q+.4,.35,q-.8,1.7,'#a9b0b3');p.wall(i*q+.4,2.5,q-.8,1.9,'#a9b0b3')}
  }},
  plant:{h:14.5,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#dfe1e0')
   for(let x=2;x<w-2;x+=5.5)p.wall(x,0,1.3,2.4,'#9ea4a6')
   p.wall(0,10,w,3.6,'#2b3138')
   for(let x=0;x<w;x+=1.1)p.wall(x,10,.12,3.6,'#515a63')
  }}
 }
 const {quad,face,flat,block,volume,onWall,length,sign,finish}=kit.building({name:'Bomi Finance Center',x:X,y:base,z:Z,yaw,styles})
 const body=[-27.6,27.6,-19.1,19.1],pod=[-31.5,29.2,-2,31]

 // --- Tower. South of the terrace its lowest floor stands back behind columns.
 volume([-27.6,27.6,-19.1,16.3],-6,first,{n:['office'],e:['office'],w:['office'],s:['terrace']})
 for(const s of 'sen')face(s,body,first,deck,['office'])
 face('w',[body[0],body[1],-13.6,body[3]],first,deck,['office'])
 face('w',[body[0],body[1],body[2],-13.6],first,joints[0],['office'])
 face('w',[body[0],body[1],body[2],-13.6],joints[0],joints[1],['blue'])
 face('w',[body[0],body[1],body[2],-13.6],joints[1],deck,['office'])
 for(const s of 'senw')face(s,body,deck,top,['crown'])
 flat([-27.6,27.6,16.3,19.1],first,false)
 for(let i=0;i<7;i++)block(-26.4+i*8.8,27,18.2,1.1,4,1.1,GREY)

 // White fins, broken by a dark joint at a third and two thirds of the height.
 for(const s of 'senw'){
  const w=length(s,body),n=Math.round(w/1.55)
  for(let i=0;i<=n;i++){
   const a=.22+(w-.44)*i/n,z=s==='w'?body[2]+a:body[3]-a
   const low=s==='s'||(s!=='n'&&z>pod[2]-.3)?first:7.2
   for(const [y0,y1] of [[low,joints[0]-.35],[joints[0]+.35,joints[1]-.35],[joints[1]+.35,top]]){
    if(s==='w'&&z<-13.8&&y0>joints[0]&&y1<joints[1])continue
    onWall(s,body,a,(y0+y1)/2,.5,y1-y0,.45,WHITE)
   }
  }
  for(const y of joints)onWall(s,body,w/2,y,w+.4,.4,.3,JOINT)
  onWall(s,body,w/2,top-.2,w+1.1,.4,.6,WHITE)
 }
 for(const s of 'new')onWall(s,body,length(s,body)/2,6.9,length(s,body)+1.1,.6,.6,GREY)

 // Roof terrace behind the crown, plant tower and the cleaning crane.
 flat(body,deck)
 {
  const [x0,x1,z0,z1]=[body[0]+.4,body[1]-.4,body[2]+.4,body[3]-.4],o={colour:WHITE}
  quad([x1,deck,z1],[x0,deck,z1],[x0,top,z1],[x1,top,z1],o);quad([x0,deck,z0],[x1,deck,z0],[x1,top,z0],[x0,top,z0],o)
  quad([x1,deck,z0],[x1,deck,z1],[x1,top,z1],[x1,top,z0],o);quad([x0,deck,z1],[x0,deck,z0],[x0,top,z0],[x0,top,z1],o)
 }
 volume([-16.7,16.7,-5.2,5.2],deck,132,{any:['plant']},{parapet:CORE})
 block(4,133.6,0,1.6,3,1.6,0xc9cccc);block(-1,135.3,1.5,13,.7,.7,0xc9cccc);block(-7.4,134.5,1.5,.5,1.8,.5,0xc9cccc)

 // --- Podium: a two-storey glass base, an open balcony, and a mirrored block above it.
 volume([pod[0]+.8,pod[1]-.6,pod[2],pod[3]-.9],-6,8.9,{any:['lobby']})
 volume([pod[0]+3.4,pod[1]-3,pod[2],pod[3]-3.6],8.9,11.4,{any:['terrace']})
 volume(pod,11.4,shoulder,{any:['podium']},{soffit:true})
 for(let i=0;i<8;i++)block(pod[0]+1.8+i*(pod[1]-pod[0]-3.4)/7,10.15,pod[3]-1.9,.9,2.5,.9,0xcfd0cd)
 for(const z of [3,12,21])for(const x of [pod[0]+1.8,pod[1]-1.6])block(x,10.15,z,.9,2.5,.9,0xcfd0cd)
 for(const s of 'sew'){onWall(s,pod,length(s,pod)/2,shoulder+.3,length(s,pod)+.3,.7,.25,0x3c464d);onWall(s,pod,length(s,pod)/2,11.4,length(s,pod)+.3,.4,.25,0x6c7276)}
 // Entrance: dark portal in the south side.
 block(6,4.4,pod[3]-.5,17,8.8,1,0x2e3437);block(6,3.9,pod[3]+1.6,15,.35,4,0x50575a)
 for(let i=0;i<4;i++)block(.6+i*3.6,1.8,pod[3]+.05,2.8,3.6,.3,0x6d8790)
 // Advertising screen round the south-west corner.
 block(pod[0]+6,20.8,pod[3]+.2,13.4,10.2,1.2,0x33363a);block(pod[0]-.2,20.8,pod[3]-8,1.2,10.2,17.6,0x33363a)
 block(pod[0]+6,20.8,pod[3]+.83,12.6,9.4,.06,0x77736f);block(pod[0]-.83,20.8,pod[3]-8,.06,9.4,16.8,0x77736f)

 // The name hangs on the south side by its west corner: a red B, the rest in black.
 const name=g=>{
  g.textAlign='left';g.textBaseline='alphabetic';g.fillStyle='#c3212b';g.font='700 250px Georgia,serif'
  g.fillText('B',150,222);let x=150+g.measureText('B').width+8
  g.fillStyle='#23262a';g.font='600 185px Georgia,serif';g.fillText('oMI',x,206)
 }
 sign(name,-17.6,top-3.4,body[3]+1.1,7.6,'s')
 sign(name,pod[0]+6,20.8,pod[3]+.95,2.9,'s')
 finish()
 const lx=(pod[0]+pod[1])/2,lz=(pod[3]+body[2])/2,c=Math.cos(yaw),s=Math.sin(yaw)
 kit.solid(buildings,{x:X+lx*c+lz*s,z:Z-lx*s+lz*c,y:base+10,w:pod[1]-pod[0],h:40,d:pod[3]-body[2],yaw,parts:3})
}

function buildTashkentSqb({kit,buildings,surface}){
 const X=-124.4,Z=469.9,yaw=-.065,base=surface(X,Z),floor=4.1
 // Four flat fronts, each split by a groove, that never meet: the corners are cut open.
 const out=20.7,half=18,groove=.8,top=150,deck=141,bands=[45,92]
 const METAL=0x9aa5aa,DARK=0x4b555a
 const gable=u=>17-7.5*Math.abs(u)/half
 const styles={
  office:{h:floor*4,paint:()=>(p,w,h)=>{
   const n=Math.round(w/1.55),q=w/n
   for(let k=0;k<4;k++)for(let i=0;i<n;i++){
    p.glass(i*q,k*floor,q,1.1,'#6796aa',.25,0)
    p.glass(i*q,k*floor+1.1,q,floor-1.1,'#9accdf',.3,.05)
   }
   for(let i=0;i<=n;i++)p.wall(i*q-.035,0,.07,h,'#5f7077')
   for(let k=0;k<4;k++)p.wall(0,k*floor+1.05,w,.09,'#5f7077')
  }},
  crown:{h:9,paint:()=>(p,w,h)=>{
   const n=Math.round(w/1.55),q=w/n
   for(let k=0;k<4;k++)for(let i=0;i<n;i++){p.glass(i*q,k*2.25,q,2.25,'#c6e4ea',.12,0);p.a.fillStyle='#b9d0d2';p.b.fillStyle='#555';for(const g of [p.a,p.b])g.fillRect(i*q,k*2.25,q,2.25)}
   for(let i=0;i<=n;i++)p.wall(i*q-.035,0,.07,h,'#74868c')
   for(let k=0;k<4;k++)p.wall(0,k*2.25-.05,w,.1,'#74868c')
  }},
  louvres:{h:4.1,paint:()=>(p,w,h)=>{p.wall(0,0,w,h,'#39454b');for(let y=.15;y<h;y+=.62)p.wall(0,y,w,.26,'#77858b')}},
  slot:{h:floor*4,paint:()=>(p,w,h)=>{
   for(let k=0;k<4;k++){p.glass(0,k*floor,w,floor,'#39534f',.3,0);p.wall(0,k*floor-.15,w,.3,'#5d6a63')}
  }},
  base:{h:18,paint:()=>(p,w,h)=>{
   const n=Math.round(w/2.2),q=w/n
   for(let k=0;k<8;k++)for(let i=0;i<n;i++)p.glass(i*q,k*2.25,q,2.25,'#83a8b4',.4,0)
   const g=p.a;g.strokeStyle='#6f7c80';g.lineWidth=.09
   for(let i=0;i<=n;i++)p.wall(i*q-.04,0,.08,h,'#5f6b70')
   for(let k=0;k<8;k++)for(let i=0;i<n;i++){g.beginPath();g.moveTo(i*q,k*2.25);g.lineTo((i+1)*q,(k+1)*2.25);g.stroke()}
  }},
  plant:{h:5,paint:()=>(p,w,h)=>{p.wall(0,0,w,h,'#8d9395');for(let y=.2;y<h;y+=.4)p.wall(0,y,w,.14,'#666d70')}}
 }
 const {quad,wall,flat,block,volume,sign,finish}=kit.building({name:'SQB Tower',x:X,y:base,z:Z,yaw,styles})
 for(const s of 'senw'){
  // u runs left to right for someone facing this front, o outwards.
  const P=(u,y,o)=>s==='s'?[u,y,o]:s==='e'?[o,y,-u]:s==='n'?[-u,y,-o]:[-o,y,u]
  const box=(u,y,o,w,h,d,c)=>{const [x,,z]=P(u,y,o);block(x,y,z,s==='s'||s==='n'?w:d,h,s==='s'||s==='n'?d:w,c)}
  // Panel between u0 and u1; each edge has its own bottom and top.
  const panel=(u0,u1,a0,a1,b0,b1,o,style,from=0)=>{
   const m=wall([style],Math.abs(u1-u0)),v=y=>(y-from)/m.h
   quad(P(u0,a0,o),P(u1,a1,o),P(u1,b1,o),P(u0,b0,o),{uv:[[0,v(a0)],[m.n,v(a1)],[m.n,v(b1)],[0,v(b0)]],layer:m.layer})
  }
  for(const [u0,u1] of [[-half,-groove],[groove,half]]){
   panel(u0,u1,gable(u0),gable(u1),bands[0],bands[0],out,'office')
   panel(u0,u1,bands[0]+4.1,bands[0]+4.1,bands[1],bands[1],out,'office')
   panel(u0,u1,bands[1]+4.1,bands[1]+4.1,deck,deck,out,'office')
   for(const y of bands)panel(u0,u1,y,y,y+4.1,y+4.1,out,'louvres',y)
   panel(u0,u1,deck,deck,top,top,out,'crown',deck)
   // Back of the glass parapet.
   quad(P(u1,deck,out-.3),P(u0,deck,out-.3),P(u0,top,out-.3),P(u1,top,out-.3),{colour:0x9fb6ba})
   panel(u0,u1,-6,-6,gable(u0),gable(u1),out-.7,'base')
   // Gable: a metal edge over the recessed base.
   const e=out+.55,l=[gable(u0),gable(u1)]
   quad(P(u0,l[0]-.45,e),P(u1,l[1]-.45,e),P(u1,l[1]+.35,e),P(u0,l[0]+.35,e),{colour:METAL})
   quad(P(u0,l[0]+.35,e),P(u1,l[1]+.35,e),P(u1,l[1]+.35,out),P(u0,l[0]+.35,out),{colour:METAL})
   quad(P(u0,l[0]-.45,out-.7),P(u1,l[1]-.45,out-.7),P(u1,l[1]-.45,e),P(u0,l[0]-.45,e),{colour:DARK})
   // Fins, heavier along the groove and the corners.
   for(let i=0;i<=11;i++){
    const u=u0+(u1-u0)*i/11,edge=i===0||i===11,y=gable(u)
    box(u,(y+top)/2,out+(edge?.25:.18),edge?.34:.13,top-y,edge?.6:.36,METAL)
   }
   // Lighting frame over the parapet.
   const mid=(u0+u1)/2
   box(mid,top+1.5,out-.3,16.6,.14,.14,0x4a4f52)
   for(let i=0;i<5;i++)box(mid-7.6+i*3.8,top+.7,out-.3,.12,1.6,.12,0x4a4f52)
  }
  // Groove, open at the top.
  const g=out-1,h=143.5
  panel(-groove,groove,-6,-6,h,h,g,'slot')
  for(const k of [-1,1]){
   const a=[P(k*groove,-6,out),P(k*groove,-6,g),P(k*groove,top,g),P(k*groove,top,out)]
   quad(...(k<0?a:[a[1],a[0],a[3],a[2]]),{colour:DARK})
  }
  // Cut corner on the right of this front: two returns and a dark glass slant.
  const c0=out-1.9,p=[[half,out],[half,c0],[c0,half],[out,half]],Q=([u,o],y)=>P(u,y,o)
  for(let i=0;i<3;i++){
   const m=wall(['slot'],Math.hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1])),hi=i===1?145:top,o=i===1?{uv:[[0,-6/m.h],[1,-6/m.h],[1,hi/m.h],[0,hi/m.h]],layer:m.layer}:{colour:0x7d888c}
   quad(Q(p[i],-6),Q(p[i+1],-6),Q(p[i+1],hi),Q(p[i],hi),o)
  }
  // Folded glass canopy over the doors.
  const tip=P(0,4.7,out+6.5),ridge=P(0,8.2,out-.6),l=P(-8.5,5.2,out-.6),r=P(8.5,5.2,out-.6)
  quad(l,tip,ridge,ridge,{colour:0x7f959d});quad(tip,r,ridge,ridge,{colour:0x7f959d})
  quad(l,ridge,tip,tip,{colour:0x59666b});quad(tip,ridge,r,r,{colour:0x59666b})
  for(const u of [-3.3,0,3.3])box(u,1.7,out-.6,2.6,3.4,.3,0x31424a)
  const at=P(-11.3,146.2,out+.75)
  sign(g=>{
   // Ring in grey, red and blue, then the letters.
   g.lineWidth=34;let a=-2.7
   for(const [c,l] of [['#aeb6bb',2.3],['#d3262f',1.5],['#1d3f94',2.45]]){g.strokeStyle=c;g.beginPath();g.arc(260,128,76,a,a+l);g.stroke();a+=l}
   g.fillStyle='#1d3f94';g.textAlign='left';g.textBaseline='middle';g.font='800 170px Arial,sans-serif';g.fillText('SQB',385,136)
  },at[0],at[1],at[2],5.4,s)
 }
 flat([-19.6,19.6,-19.6,19.6],deck)
 volume([-10,10,-10,10],deck,146.5,{any:['plant']})
 for(const [x,z] of [[-5,-5],[5,-5],[-5,5],[5,5]])block(x,147.1,z,5,1.2,5,0x9da2a4)
 finish()
 kit.solid(buildings,{x:X,z:Z,y:base+10,w:out*2,h:40,d:out*2,yaw,parts:2})
}
