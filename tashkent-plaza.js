// The quarter between Zargar, Xadra and Botir Zokirov streets: the Central Plaza flats, Park in
// Mall, the Agrobank tower and the Park Inn tower. Outlines © OpenStreetMap contributors (ODbL).
// The two towers are not mapped; they, and all heights, are triangulated from street panoramas of
// 2026 (Agrobank came out at 99.3 and 99.4 m from two of them). Central Plaza and Park Inn still
// had cranes and unfinished glazing then; here they are shown finished, without the cranes.

const tashkentPlazaYaw=-.0984

function buildTashkentCentralPlaza({T,kit,buildings,surface}){
 const X=324.2,Z=-304.35,yaw=tashkentPlazaYaw,base=surface(X,Z)
 const WHITE=0xdcd9d0,DARK=0x3c424d,STONE=0xd3d1ca,FLOOR=3.4,low=19,floors=18,top=low+floors*FLOOR
 const wall='#cfccc2'
 const styles={
  // One flat: sliding doors behind a balcony.
  flat:{h:FLOOR*3,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,wall)
   for(let y=0;y<h-1;y+=FLOOR){
    const q=(w-1.6)/6
    for(let i=0;i<6;i++)p.glass(.8+i*q,y+.35,q-.06,2.35,i===2||i===3?'#39434f':'#6f8fb4',.45,.1)
   }
  }},
  small:{h:FLOOR*3,paint:()=>(p,w,h)=>{p.wall(0,0,w,h,wall);for(let y=0;y<h-1;y+=FLOOR){p.wall(w/2-.6,y+1,1.2,1.3,'#5a6068');p.glass(w/2-.5,y+1.1,1,1.1,'#50627a',.4,.1)}}},
  stair:{h:FLOOR*3,paint:()=>(p,w,h)=>{p.wall(0,0,w,h,'#dedcd6');for(let y=0;y<h-1;y+=FLOOR)p.glass(w*.72,y+1,.95,1.1,'#41536b',.4,0)}},
  void:{h:FLOOR*3,paint:()=>(p,w,h)=>{p.wall(0,0,w,h,'#2d2f33');for(let y=0;y<h-1;y+=FLOOR)p.wall(0,y,w,.4,'#77777a')}},
  south:{h:FLOOR*3,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#39404a')
   const n=Math.round(w/1.45),q=w/n
   for(let y=0;y<h-1;y+=FLOOR)for(let i=0;i<n;i++)p.glass(i*q+.05,y+.3,q-.1,2.6,p.random()<.25?'#4c5c70':'#a3bfdc',.4,.12)
  }},
  pent:{h:3.2,paint:()=>(p,w,h)=>{const n=Math.round(w/1.6),q=w/n;for(let i=0;i<n;i++)p.glass(i*q,0,q,h,'#a5c4e4',.25,0);for(let i=0;i<=n;i++)p.wall(i*q-.04,0,.08,h,'#dfe5ea');p.wall(0,h-.12,w,.12,'#dfe5ea')}},
  shop:{h:15,paint:()=>(p,w,h)=>{
   const n=Math.max(2,Math.round(w/2)),q=w/n
   for(let i=0;i<n;i++)for(let y=0;y<h;y+=3.75)p.glass(i*q,y,q,3.75,i%4===1?'#b4d0e4':'#86abd6',.3,.04)
   for(let i=0;i<=n;i++)p.wall(i*q-.035,0,.07,h,'#26303c')
   for(let y=0;y<h;y+=1.875)p.wall(0,y,w,.06,'#26303c')
  }},
  back:{h:7.5,paint:()=>(p,w,h)=>{p.wall(0,0,w,h,'#8a8c8e');for(let x=0;x<w;x+=1.5)p.wall(x,0,.04,h,'#6f7274');p.wall(0,3.7,w,.08,'#6f7274')}}
 }
 const {face,flat,block,onWall,length,finish}=kit.building({name:'Central Plaza',x:X,y:base,z:Z,yaw,styles})
 // --- Podium: four glazed floors between white pillars under a wide flat cornice.
 const pod=[-80.9,80.9,-33.3,33.3],roof=17.5
 for(const s of 'enw'){
  const w=length(s,pod),n=s==='n'?13:5
  face(s,pod,-3,15.6,['shop'])
  for(let i=0;i<=n;i++)onWall(s,pod,.5+(w-1)*i/n,6.3,1.1,18.6,.9,STONE)
 }
 face('s',pod,-3,15.6,['back'])
 flat(pod,roof-.1)
 for(const s of 'senw')onWall(s,pod,length(s,pod)/2,16.55,length(s,pod)+4,1.9,2,STONE)
 // --- Three sections of flats, stepping back from each other.
 for(const [x0,x1,z0] of [[-80,-27.4,-8.6],[-26.6,26.6,-7.2],[27.4,80.4,-5.6]]){
  const box=[x0,x1,z0,z0+20],w=x1-x0,k=w/53
  // North side, metres from its left (east) end: kind, from, to.
  for(const [kind,a,b] of [['flat',0,9.6],['flat',10.2,19.4],['small',19.4,22.6],['flat',23.2,31],['void',31,34.4],['stair',34.4,40.6],['flat',40.6,46.4],['flat',47,53]]){
   const part=[x1-b*k,x1-a*k,z0,z0+20]
   if(kind==='stair'){
    const out=[part[0],part[1],z0-2.2,z0+3]
    for(const s of 'enw')face(s,out,low-1.6,top+12,[s==='n'?'stair':'void'])
    face('s',out,top,top+12,['void']);flat(out,top+12)
    // Frame that joins the stair to the roof.
    block(part[1]+1.7,top+9,z0,3.4,.5,4,WHITE);block(part[1]+3.2,top+4,z0-1.6,.4,10,.4,WHITE)
    continue
   }
   face('n',part,low-1.6,top,[kind])
   if(kind==='flat')for(let i=0;i<floors;i++){
    onWall('n',part,(b-a)*k/2,low+i*FLOOR+.1,(b-a)*k+.3,.95,1.7,WHITE)
    onWall('n',part,(b-a)*k/2,low+i*FLOOR+.75,(b-a)*k+.2,.35,1.72,0x59636e)
   }
  }
  for(const a of [9.9,22.9,46.7])block(x1-a*k,(low+top)/2,z0-1,.7,top-low+2,2.2,DARK)
  // South side: long balconies in a dark frame.
  face('s',box,low-1.6,top,['south'])
  for(let i=0;i<floors;i++)onWall('s',box,w/2,low+i*FLOOR+.05,w,.75,1.5,WHITE)
  for(let i=0;i<=6;i++)onWall('s',box,.5+(w-1)*i/6,(low+top)/2,.75,top-low+2,1,DARK)
  // Ends.
  for(const s of 'ew'){
   face(s,box,low-1.6,top,['south'])
   for(let i=0;i<floors;i++)for(const a of [3.6,16.4])onWall(s,box,a,low+i*FLOOR+.05,7.2,.8,(s==='w'?x0<-79:x1>79)?1.8:.3,WHITE)
   for(const a of [7.4,12.6])onWall(s,box,a,(low+top)/2,.7,top-low+2,.7,DARK)
  }
  for(const s of 'sn')onWall(s,box,w/2,top+.4,w+1,1.3,1.6,DARK)
  for(const s of 'ew')onWall(s,box,10,top+.4,21,1.3,1,DARK)
  flat(box,top+.2)
  // Glass storeys on the roof.
  const pent=[x0+4,x1-2,z0+4,z0+17]
  for(const s of 'senw')face(s,pent,top,top+6.4,['pent'])
  flat(pent,top+6.4)
  block(x0+w*.55,top+7.6,z0+10,9,2.4,6,0xcfcdc6)
 }
 finish()
 kit.solid(buildings,{x:X,z:Z,y:base+7,w:161.8,h:20,d:66.6,yaw,parts:12})
}

function buildTashkentParkInMall({T,kit,buildings,surface}){
 const X=325.6,Z=-212.3,yaw=tashkentPlazaYaw,base=surface(X,Z)
 const DARK=0x3a3d44,SLATE=0x4a4e57
 const ribbon=(p,w,y,h)=>{const n=Math.round(w/1.5),q=w/n;for(let i=0;i<n;i++)p.glass(i*q,y,q,h,'#a4bfd1',.35,.05);for(let i=0;i<=n;i++)p.wall(i*q-.03,y,.06,h,'#c9d0d4')}
 const styles={
  dark:{h:6,paint:({c='#3f4249'})=>(p,w,h)=>{p.wall(0,0,w,h,c);for(let x=0;x<w;x+=1.2)p.wall(x,0,.04,h,'#33363c')}},
  ribbon:{h:5,paint:()=>(p,w,h)=>ribbon(p,w,0,h)},
  shops:{h:7,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#4d4f53')
   const n=Math.max(1,Math.round(w/7.5)),q=w/n
   for(let i=0;i<n;i++){
    for(let k=0;k<4;k++)p.glass(i*q+1+k*(q-2)/4,.3,(q-2)/4-.06,5.4,'#6d7f86',.5,.1)
    p.wall(i*q+1,4.7,q-2,.95,['#1f6fb5','#2e3a40','#176b52','#6b2338','#30333a'][Math.floor(p.random()*5)])
    p.wall(i*q+q/2-1.4,5,2.8,.35,'#e8ecee')
   }
  }},
  floors:{h:12.4,paint:()=>(p,w,h)=>{p.wall(0,0,w,h,'#3f434c');ribbon(p,w,.4,5);ribbon(p,w,6.6,5)}},
  concrete:{h:4,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#8f9193')
   for(let y=0;y<h;y+=1)for(let x=0;x<w;x+=1.2)p.wall(x+.03,y+.03,1.14,.94,['#8b8d8f','#949698','#9a9c9d'][Math.floor(p.random()*3)])
  }},
  // West end: pale slabs between dark ones.
  west:{h:18,paint:()=>(p,w,h)=>{p.wall(0,0,w,h,'#40444c');for(const y of [2.5,9.5])for(let x=0;x<w*.72;x+=2.4)p.wall(x+.03,y,2.34,5,['#aeb0b0','#b6b8b7','#a7a9aa'][Math.floor(p.random()*3)])}},
  metal:{h:4,paint:()=>(p,w,h)=>{p.wall(0,0,w,h,'#9b9d9f');for(let x=0;x<w;x+=.35)p.wall(x,0,.1,h,'#7e8183')}},
  board:{h:12.5,paint:()=>(p,w,h)=>{p.wall(0,0,w,h,'#1f9a4c');for(let x=0;x<w;x+=1)p.wall(x,0,.12,h,'#23a956');p.wall(w*.4,h*.68,w*.3,1.3,'#1b6b3c')}},
  back:{h:9,paint:()=>(p,w,h)=>{p.wall(0,0,w,h,'#45484e');for(let x=0;x<w;x+=2.4)p.wall(x+.03,1,2.34,3.6,'#9b9d9e')}}
 }
 const {face,flat,block,onWall,length,sign,finish}=kit.building({name:'Park in Mall',x:X,y:base,z:Z,yaw,styles})
 const N=-26.7,S=26.7
 // Shop fronts start at the ground; below them only a plinth.
 const front=(s,box,h)=>{face(s,box,-3,0,['dark']);face(s,box,0,h,['shops'])}
 // --- Corner with the supermarket.
 const west=[-97,-50,N,S]
 front('s',west,6.5);front('w',west,6.5)
 face('w',west,6.5,21,['west']);face('s',west,6.5,21,['dark'])
 onWall('s',west,23,13.7,42,12.6,.35,SLATE)
 const board=[-95,-53,N,S+.4]
 face('s',board,7.6,19.9,['board'])
 for(const s of 'sw')face(s,west,21,25.6,['ribbon'])
 for(const s of 'swe'){onWall(s,west,length(s,west)/2,26.4,length(s,west)+.6,1.8,.3,DARK);if(s!=='e')onWall(s,west,length(s,west)/2,20.8,length(s,west)+.6,.6,.3,DARK)}
 face('e',west,20,27,['dark']);flat(west,27)
 // --- Glazed floors, the top one set back behind a terrace.
 const mid=[-50,-4,N,S]
 front('s',mid,6.5);face('s',mid,6.5,18.9,['floors']);face('e',mid,-3,18.9,['floors'])
 onWall('s',mid,23,6.7,46,.9,.5,DARK);onWall('s',mid,23,12.9,46,.8,.4,DARK);onWall('s',mid,23,19.2,46.4,1,.5,DARK)
 flat(mid,19)
 const terrace=[-50,-4,N,S-4]
 face('s',terrace,19,24.2,['ribbon']);face('e',terrace,19,25,['dark']);onWall('s',terrace,23,25,46,1.8,2.4,DARK);flat(terrace,25.8)
 // --- Entrance under the name.
 const gate=[-4,22,N,S-6]
 face('s',gate,-3,9.5,['ribbon']);face('s',gate,9.5,25.5,['concrete']);flat(gate,25.5)
 block(9,6.4,S-1.5,25,.35,9.5,0x4f5a60)
 for(let i=0;i<6;i++){block(-2+i*4.4,8.4,S-4.6,.16,4,.16,0xc8d0d2,0);block(-2+i*4.4,6.9,S-2,.18,.7,9,0xb9c2c4)}
 for(const x of [-2,6.5,15,20])block(x,2,S+1.8,.35,8.6,.35,0x5b6266)
 const name=(g,size,y,text,font)=>{g.font=font+' '+size+'px Georgia,serif';g.fillText(text,512,y)}
 sign(g=>{g.fillStyle='#eef2f5';g.textAlign='center';g.textBaseline='middle';name(g,120,58,'M','700');name(g,150,186,'Park in Mall','700')},9,17.6,S-5.7,6.4,'s')
 // --- East part: shops under a blind dark wall and a window ribbon.
 const east=[22,97,N,S]
 for(const s of 'sew'){
  const w=length(s,east)
  front(s,east,6.8);face(s,east,6.8,19,['dark']);face(s,east,19,24.4,['ribbon'])
  onWall(s,east,w/2,7.7,w+.4,.8,.35,0xb7b5ae);onWall(s,east,w/2,18.9,w+.4,.7,.3,DARK);onWall(s,east,w/2,25.7,w+.6,2.6,.3,DARK)
 }
 flat(east,26.8)
 const plant=[56,93,-14,17]
 for(const s of 'senw')face(s,plant,26,31.5,['metal'])
 flat(plant,31.5)
 // --- Back and roof.
 face('n',[-97,97,N,S],-3,25.6,['back'])
 onWall('n',[-97,97,N,S],97,26,194,1.4,.3,DARK)
 block(-27,27,-4,44,2.6,24,0x6f8797)
 for(let i=0;i<9;i++)block(-90+i*17,28,-19,4,2.2,3,0xb4b7b8)
 // Red name of the supermarket on the roof and over the doors.
 const red=g=>{g.fillStyle='#e02233';g.textAlign='center';g.textBaseline='middle';g.font='italic 900 190px Arial,sans-serif';g.fillText('korzinka',512,128)}
 sign(red,-72,29.6,S-.5,4.6,'s');sign(red,-97.6,6,10,1.6,'w')
 // Steps along the street.
 for(let i=0;i<4;i++)block(0,-.75-i*.16,S+2.4+i*.4,186,.16*2,4.8+i*.8,0x9a9b99)
 finish()
 kit.solid(buildings,{x:X,z:Z,y:base+8,w:194,h:22,d:53.4,yaw,parts:14})
}

function buildTashkentAgrobank({T,kit,buildings,surface}){
 const X=463,Z=-311,yaw=tashkentPlazaYaw,base=surface(X,Z),{cos,sin,PI,hypot,round}=Math
 const curtain=(p,w,h,rows,tone)=>{
  const n=Math.max(2,round(w/1.5)),q=w/n,H=h/rows
  for(let r=0;r<rows;r++){
   for(let i=0;i<n;i++){p.glass(i*q,r*H,q,H*.72,tone[p.random()<.18?1:0],.28,.05);p.glass(i*q,r*H+H*.72,q,H*.28,tone[2],.2,0)}
   p.wall(0,r*H,w,.05,'#2d4a74');p.wall(0,r*H+H*.72,w,.04,'#2d4a74')
  }
  for(let i=0;i<=n;i++)p.wall(i*q-.025,0,.05,h,'#34537f')
 }
 const styles={
  tower:{h:16,paint:()=>(p,w,h)=>curtain(p,w,h,4,['#86aedd','#a9c7e8','#6c98cf'])},
  crown:{h:4.4,paint:()=>(p,w,h)=>{p.glass(0,0,w,h,'#8fb4da',.1,0);for(let x=0;x<w;x+=1.5)p.wall(x,0,.12,h,'#e2e8ee');for(let y=0;y<h;y+=1.1)p.wall(0,y,w,.1,'#e2e8ee')}},
  hall:{h:10,paint:()=>(p,w,h)=>curtain(p,w,h,2,['#86a6c4','#a3bdd4','#7696b6'])},
  low:{h:8.6,paint:()=>(p,w,h)=>{
   curtain(p,w,h,2,['#7ba6de','#91b7e6','#6c98d2'])
   for(let i=0;i<w/6;i++)for(const y of [1.6,5.9])if(p.random()<.45)p.wall(i*6+1.5,y,1.4,1.3,'#1d2c44')
  }}
 }
 const {face,flat,block,onWall,length,curve,cap,sign,finish}=kit.building({name:'Agrobank',x:X,y:base,z:Z,yaw,styles})
 // Plan like a leaf: the south-east and north-west corners are round, the other two sharp.
 function leaf(hx,hz,r){
  const out=[],put=(x,z,nx,nz)=>out.push({x,z,nx,nz,s:0})
  const bend=(x,z,from)=>{for(let i=0;i<=10;i++){const a=from-i/10*PI/2;put(x+cos(a)*r,z+sin(a)*r,cos(a),sin(a))}}
  put(-hx,hz,0,1);bend(hx-r,hz-r,PI/2);put(hx,-hz,1,0);put(hx,-hz,0,-1);bend(r-hx,r-hz,-PI/2);put(-hx,hz,-1,0)
  for(let i=1;i<out.length;i++)out[i].s=out[i-1].s+hypot(out[i].x-out[i-1].x,out[i].z-out[i-1].z)
  return out
 }
 const hx=25,hz=13.5,p=leaf(hx,hz,11),box=[-hx,hx,-hz,hz]
 curve(p,-3,10.5,['hall']);curve(p,10.5,95.6,['tower']);curve(p,95.6,100,['crown'])
 curve(p,100,100.5,null,0xe6ebef,.15)
 cap(p,95.4,0x6f7d8c)
 block(-2,97,0,22,3,9,0x8b97a3)
 // Louvres of the plant floors.
 for(const y of [20.5,93])onWall('n',box,14,y,15,3.6,.12,0x8d8f8f)
 for(const y of [20.5,93])onWall('e',box,18.6,y,9,3.6,.12,0x8d8f8f)
 // Slit from top to bottom on the north and south walls.
 onWall('n',box,5,53,.5,85,.14,0x1b2a42);onWall('s',box,6,53,.5,85,.14,0x1b2a42)
 // White canopy round the entrance corner.
 block(4,10.6,-hz-3.6,50,1.3,7.4,0xd9dde0);block(hx+3.4,10.6,-2,7,1.3,36,0xd9dde0)
 for(const x of [-16,-4,8,20,30])block(x,3.6,-hz-6,.7,13,.7,0xc9cdd0)
 for(const z of [-6,5,14])block(hx+5.8,3.6,z,.7,13,.7,0xc9cdd0)
 // --- Six-storey wing to the south.
 const wing=[-23,23.6,hz,77]
 for(const s of 'sew'){
  face(s,wing,-3,26,['low'])
  onWall(s,wing,length(s,wing)/2,26,length(s,wing)+.3,.7,.25,0xc6cdd3)
 }
 flat(wing,26)
 for(const a of [20,42])onWall('e',wing,a,13,.5,27,.5,0xcfd5da)
 for(const [x,z] of [[-8,30],[8,52]])block(x,27.4,z,9,2.6,7,0xb4bac0)
 sign(g=>{g.fillStyle='#f4f7f9';g.textAlign='center';g.textBaseline='middle';g.font='900 150px Arial,sans-serif';g.fillText('AGROBANK',512,128)},24.1,23.6,26,3.6,'e')
 finish()
 const c=cos(yaw),s=sin(yaw),put=(x,z,w,d,parts)=>kit.solid(buildings,{x:X+x*c+z*s,z:Z-x*s+z*c,y:base+7,w,h:20,d,yaw,parts})
 put(0,0,48,26,2);put(.3,45.2,46.6,63.6,2)
 for(const x of [8,20,30])put(x,-hz-6,.8,.8,1)
}

function buildTashkentParkInn({T,kit,buildings,surface}){
 const X=458.5,Z=-213,yaw=tashkentPlazaYaw,base=surface(X,Z),FLOOR=3.5
 const panel=(p,w,h,phase)=>{
  p.wall(0,0,w,h,'#8aa4c4')
  const n=Math.round(w/1.65),q=w/n
  for(let r=0;r*FLOOR<h-1;r++)for(let i=0;i<n;i++){
   p.glass(i*q,r*FLOOR,q,FLOOR,['#8eacd4','#99b6dc','#84a2ca'][Math.floor(p.random()*3)],.14,0)
   // Small dark windows, shifted from floor to floor.
   if((i+r*2+phase)%4===0){p.wall(i*q+.3,r*FLOOR+.9,.9,1.9,'#d9dcd8');p.glass(i*q+.4,r*FLOOR+1,.7,1.7,'#1c2533',.2,0)}
  }
  for(let i=0;i<=n;i++)p.wall(i*q-.03,0,.06,h,'#9fb2c6')
  for(let r=0;r*FLOOR<h;r++)p.wall(0,r*FLOOR,w,.07,'#8fa3b8')
 }
 const styles={
  wide:{h:FLOOR*4,paint:()=>(p,w,h)=>panel(p,w,h,0)},
  narrow:{h:FLOOR*4,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#8b97a3')
   const n=Math.round(w/1.1),q=w/n
   for(let r=0;r<4;r++)for(let i=0;i<n;i++)p.glass(i*q+.06,r*FLOOR+.7,q-.12,2.6,p.random()<.3?'#23303f':'#92afd3',.35,.05)
   for(let r=0;r<4;r++)p.wall(0,r*FLOOR,w,.16,'#dfe3e4')
  }},
  plant:{h:4,paint:()=>(p,w,h)=>{p.wall(0,0,w,h,'#24272c');for(let x=0;x<w;x+=.6)p.wall(x,0,.13,h,'#d6d9da')}},
  hall:{h:8,paint:()=>(p,w,h)=>{const n=Math.round(w/2.2),q=w/n;for(let i=0;i<n;i++)for(const y of [0,4])p.glass(i*q,y,q,4,'#5d7688',.4,.08);for(let i=0;i<=n;i++)p.wall(i*q-.04,0,.08,h,'#2a2f36');p.wall(0,3.9,w,.2,'#2a2f36')}}
 }
 const {face,flat,block,onWall,length,sign,finish}=kit.building({name:'Park Inn',x:X,y:base,z:Z,yaw,styles})
 const box=[-21.5,21.5,-16,16],inner=[-19.5,19.5,-14,14]
 for(const s of 'senw'){
  const w=length(s,box),n=s==='s'||s==='n'?6:4
  face(s,inner,-3,8,['hall'])
  for(let i=0;i<=n;i++)onWall(s,inner,.6+(w-5.2)*i/n,2.5,1,11,1.9,0x9b9a96)
  const style=[s==='s'||s==='n'?'wide':'narrow']
  face(s,box,8,57,style);face(s,box,57,61,['plant']);face(s,box,61,96,style)
  onWall(s,box,w/2,8.1,w+.3,.5,.2,0xd3d6d6);onWall(s,box,w/2,96.2,w+.4,1,.25,0xc9cccd)
 }
 flat(box,8,false);flat(box,96.4)
 block(0,98,0,24,4,14,0x7a838d)
 // Open steel frame round the roof.
 for(const y of [98.6,101]){for(const z of [-17,17])block(0,y,z,46,.3,.3,0x5a6068);for(const x of [-22.6,22.6])block(x,y,0,.3,.3,34,0x5a6068)}
 for(let i=0;i<=8;i++)for(const z of [-17,17])block(-22.6+i*5.65,99,z,.25,5,.25,0x5a6068)
 for(let i=1;i<6;i++)for(const x of [-22.6,22.6])block(x,99,-17+i*5.67,.25,5,.25,0x5a6068)
 sign(g=>{g.fillStyle='#f2f5f7';g.textAlign='center';g.textBaseline='middle';g.font='700 170px Arial,sans-serif';g.fillText('park inn',512,122)},0,91.6,16.35,4.4,'s')
 finish()
 kit.solid(buildings,{x:X,z:Z,y:base+7,w:41,h:20,d:30,yaw,parts:2})
}
