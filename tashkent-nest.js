// Nest One, 266.5 m to the tip of the spire. Outlines © OpenStreetMap contributors (ODbL).
// Levels, proportions and facades are measured by eye from photographs.
// Everything is laid out in the building's own axes: x east, z south, y up, metres.
function buildTashkentNest({T,kit,buildings,surface}){
 const base=surface(330,513),floor=3.4,yaw=-.079

 const TAN='#978a7f',WHITE='#d6dbde',SPANDREL='#46525c',ORANGE='#d9622b'
 const tanHex=0x978a7f,whiteHex=0xd6dbde
 const tanSouth=[['p',.8],['w',2],['p',.7],['b',1.6],['p',.5],['w',2],['p',.9],['w',2.3],['p',2.5]]
 const tanEast=[['p',1.5],['w',2.1],['p',1.3],['w',2.1],['p',1.3],['w',2.1],['p',1.3],['w',2.1],['p',1.3],['w',2.1],['p',1.5]]
 const tanUpper=[['p',4.6],...tanEast.slice(1)]

 const styles={
  tan:{h:floor*12,paint:spec=>(p,w,h)=>{
   p.wall(0,0,w,h,TAN)
   for(const [type,x,q] of fit(spec,w)){
    if(type==='p')continue
    for(let k=0;k<12;k++){
     const y=k*floor
     if(type==='b'){p.wall(x,y,q,floor,'#2b2c2e');p.glass(x,y+.1,q,1.05,'#a9b6bc',.15);continue}
     p.wall(x,y,q,floor,SPANDREL)
     p.glass(x,y+.75,q*.48,2.65);p.glass(x+q*.52,y+.75,q*.48,2.65)
    }
   }
   for(let y=0;y<h;y+=floor*4)p.wall(0,y,w,.9,'#a09387')
  }},
  // White frame: pairs of floors, filled with an irregular mix of windows and panels.
  white:{h:floor*12,paint:({end=2.2,start=.5,balcony=true})=>(p,w,h)=>{
   p.wall(0,0,w,h,WHITE)
   const inner=w-start-end,n=Math.round(inner/1.2),q=inner/n
   for(let g=0;g<6;g++){
    const y=g*floor*2
    for(let i=0;i<n;i++){
     const x=start+i*q,r=random()
     if(balcony&&i%6>3){
      if(i%6===4)for(let k=0;k<2;k++){p.wall(x,y+k*floor,q*2,floor,'#3a4148');p.glass(x+q*.3,y+k*floor+.9,q*1.2,2.1,'#6f8798')}
      continue
     }
     p.wall(x,y,q,floor*2,'#5b6872')
     for(let k=0;k<2;k++)p.glass(x+.08,y+k*floor+.7,q-.16,2.6)
     if(r<.3)p.wall(x+q*.55,y,q*.45,floor*2,WHITE)
     p.wall(x-.07,y,.14,floor*2,'#e3e7e9')
    }
    p.wall(0,y,w,.75,'#e1e6e8')
   }
  }},
  curtain:{h:floor*8,paint:({tint,line})=>(p,w,h)=>{
   const n=Math.round(w/1.45),q=w/n
   for(let k=0;k<8;k++)for(let i=0;i<n;i++){
    p.glass(i*q,k*floor+.95,q,floor-.95,tint,.22)
    p.glass(i*q,k*floor,q,.95,tint,.3)
    if(random()<.1)p.wall(i*q+q*.65,k*floor+.95,q*.35,floor-.95,'#33495e')
   }
   for(let i=0;i<=n;i++)p.wall(i*q-.05,0,.1,h,line)
   for(let k=0;k<8;k++){p.wall(0,k*floor-.05,w,.1,line);p.wall(0,k*floor+.9,w,.1,line)}
  }},
  core:{h:60,paint:({fins})=>(p,w,h)=>{
   p.wall(0,0,w,h,'#3f5b70')
   for(let x=0;x<w;x+=.75){p.wall(x,0,.05,h,'#34495a');if(random()<.25)p.wall(x,random()*h,.7,8+random()*14,'#486a82')}
   for(let i=0;i<w*1.5;i++){const x=Math.floor(random()*w/.75)*.75,y=random()*h;p.wall(x+.1,y,.55,4+random()*6,random()<.5?'#93b2c4':'#6f94ab')}
   if(fins)for(let x=0;x<w*.45;x+=.9){p.wall(x,0,.45,h,'#8ea6b5');p.wall(x+.45,0,.45,h,'#1f2d38')}
  }},
  orange:{h:floor*4,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,ORANGE)
   for(let k=0;k<4;k++){p.wall(0,k*floor,w,.3,'#b64d1f');for(let x=.7;x+1.2<w;x+=3){p.wall(x,k*floor+.8,1.2,2.2,'#4a2c20')}}
  }},
  // Storey-high gap between the stacked blocks: orange columns over a dark void.
  gap:{h:6,paint:()=>(p,w,h)=>{p.wall(0,0,w,h,'#3c2018');for(let x=0;x<w;x+=3.2)p.wall(x,0,1.1,h,ORANGE);p.wall(0,h-.5,w,.5,'#8c3b18')}},
  office:{h:18,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#e6e9ea')
   const n=Math.round(w/2.7),q=w/n
   for(let i=0;i<n;i++)for(let k=0;k<4;k++){
    const y=1.3+k*4
    p.wall(i*q+.6,y,q-1.2,4,'#4c5a66');p.glass(i*q+.6,y+.9,q-1.2,3.1)
    p.wall(i*q+q/2-.05,y,.1,4,'#cfd6d9')
   }
   p.wall(0,16.6,w,1.4,'#eef0f0')
  }},
  setback:{h:6.7,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#a3988a')
   for(let x=.5;x+3<w;x+=4){p.glass(x,.8,3,2.3,'#7d929f');p.glass(x,3.9,3,2.4,'#7d929f');p.wall(x+1.45,.8,.1,5.5,'#3b4247')}
  }},
  frame:{h:floor*4,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#dfe4e6')
   const n=Math.round(w/3.4),q=w/n
   for(let i=0;i<n;i++)for(let k=0;k<4;k++){p.wall(i*q+.55,k*floor+.5,q-1.1,floor-.5,'#4a5863');p.glass(i*q+.55,k*floor+1,q-1.1,2.3)}
  }},
  // Stone wings with tall windows set between white and dark uprights.
  stone:{h:7.4,paint:({c='#9a8f84'})=>(p,w,h)=>{
   p.wall(0,0,w,h,c)
   const n=Math.round((w-1.6)/1.1),q=(w-1.6)/n
   for(let i=0;i<n;i++){
    const r=random()
    if(r<.3)p.wall(.8+i*q,1.1,q,5.5,'#dcdcd6')
    else if(r<.42)p.wall(.8+i*q,1.1,q,5.5,'#3b4046')
    else for(const y of [1.1,4])p.glass(.8+i*q+.06,y,q-.12,2.6,'#7f94a1')
   }
   p.wall(0,3.7,w,.3,'#6d665f')
  }},
  terrace:{h:5,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#8f877f')
   for(let x=.8;x+2.6<w;x+=3.6){p.glass(x,.3,2.6,3.4,'#73848e');p.wall(x+1.25,.3,.1,3.4,'#34383b')}
   p.wall(0,4.2,w,.8,'#b7b1a9')
  }},
  shop:{h:11,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#2e3032')
   for(let x=.15;x<w;x+=3){p.glass(x,0,2.7,9.4,'#8fa0aa',.5);p.glass(x,9.6,2.7,1.2,'#d0b48c',.3)}
  }},
  home:{h:floor*6,paint:({stripes})=>(p,w,h)=>{
   p.wall(0,0,w,h,'#e4e6e6')
   const n=Math.round(w/1.25),q=w/n
   for(let k=0;k<6;k++)for(let i=0;i<n;i++){
    const x=i*q,y=k*floor,r=random()
    if(stripes&&r<.22){p.wall(x,y,q,floor,'#3f444a');continue}
    if(i%2)p.glass(x+.1,y+.7,q-.2,2.4,'#71858f')
   }
   for(let k=0;k<6;k++)p.wall(0,k*floor,w,.25,'#cdd1d2')
  }},
  crown:{h:5,paint:()=>(p,w,h)=>{p.wall(0,0,w,h,'#e4e6e6');for(let x=0;x<w;x+=.8)if(random()<.5)p.wall(x,random()*2,.8,5,random()<.6?'#3f444a':'#a79c8c')}},
  plain:{h:4,paint:({c})=>(p,w,h)=>p.wall(0,0,w,h,c)},
  panel:{h:floor*4,paint:({c,joint})=>(p,w,h)=>{p.wall(0,0,w,h,c);for(let k=0;k<4;k++)p.wall(0,k*floor,w,.08,joint);p.wall(w/2,0,.06,h,joint)}},
 }
 const {root,random,fit,length,block,volume,onWall,piers,ledges,finish}=kit.building({name:'Nest One',x:330.8,y:base,z:513.4,yaw,styles})

 // --- Main tower -------------------------------------------------------
 const foot=19.6
 // Orange lining that shows in the slots between the four stacks.
 volume([-17.9,17.9,-18.7,18.4],16.5,178,{any:['orange']})
 volume([-11,11,-9.5,7.9],170,238,{any:['core',{}],s:['core',{fins:true}],w:['core',{fins:true}]})
 // Louvres of the crown and the orange fin down the east side of the core.
 for(let i=0;i<13;i++)block(-10.6+i*.85,238.2,8,.3,3.4,.7,0x8ea6b5)
 for(let i=0;i<20;i++)block(-11.1,238.2,7.6-i*.88,.7,3.4,.3,0x8ea6b5)
 block(11.5,208,-1.2,1.6,62,1,0xd9622b)

 // South-east: taupe stone, with a shallower block laid over its east face.
 const se=[6.4,19.7,-3.1,20.8],bulge=[17,21.1,-3.1,16.5]
 volume(se,foot,188,{s:['tan',tanSouth],e:['tan',tanUpper],any:['panel',{c:TAN,joint:'#85766a'}]},{soffit:true,parapet:tanHex})
 volume(bulge,foot,140,{e:['tan',tanEast],any:['panel',{c:TAN,joint:'#85766a'}]},{soffit:true,parapet:tanHex})
 piers('s',se,foot,188,tanSouth,.55,tanHex)
 piers('e',se,140,188,tanUpper,.55,tanHex)
 piers('e',se,foot,140,[['p',4],['w',19.9]],.55,tanHex)
 piers('e',bulge,foot,140,tanEast,.55,tanHex)
 ledges('s',se,foot,188,floor*4,.9,.65,0xa09387)
 ledges('e',se,foot+floor*36,188,floor*4,.9,.65,0xa09387)
 ledges('e',bulge,foot,140,floor*4,.9,.65,0xa09387)

 // The other three are pairs of blocks with an open orange storey between them.
 const plainWhite=['panel',{c:WHITE,joint:'#b3bbc0'}]
 function stack(box,gap,hi,out,sides,upper){
  const [x0,x1,z0,z1]=box,inset=[x0+1.6,x1-1.6,z0+1.6,z1-1.6]
  volume(box,foot,gap,{any:plainWhite,...sides},{soffit:true,parapet:whiteHex})
  volume(inset,gap,gap+6,{any:['gap']})
  const top=[x0-(out.w||0),x1+(out.e||0),z0-(out.n||0),z1+(out.s||0)]
  volume(top,gap+6,hi,{any:plainWhite,...(upper||sides)},{soffit:true,parapet:upper?0x26394a:whiteHex})
  return top
 }
 const frame=(side,box,lo,hi)=>{
  const w=length(side,box)
  ledges(side,box,lo,hi,floor*2,.75,.5,0xe1e6e8)
  onWall(side,box,.25,(lo+hi)/2,.5,hi-lo,.6,whiteHex)
  onWall(side,box,w-1.1,(lo+hi)/2,2.2,hi-lo,.5,whiteHex)
 }
 const balconies=(side,box,lo,hi)=>{
  const inner=length(side,box)-2.7,n=Math.round(inner/1.2),q=inner/n
  for(let i=4;i<n;i+=6)for(let k=0,y=lo;y<hi-floor;y+=floor,k++)if((k+i/2)%3)onWall(side,box,.5+(i+1)*q,y+.65,q*1.8,1.1,.95,0xc3ccd1)
 }
 const w1=['white',{}]
 for(const [box,gap,hi,out,sides] of [
  [[-19.7,1.1,4.3,20.8],72,205,{s:.7,w:.7},{s:w1,w:w1}],
  [[-19.7,-3.2,-20.8,0],96,218,{n:.7,w:.7},{n:w1,w:w1}]
 ]){
  const top=stack(box,gap,hi,out,sides)
  for(const s of Object.keys(sides)){frame(s,box,foot,gap);frame(s,top,gap+6,hi);balconies(s,box,foot,gap);balconies(s,top,gap+6,hi)}
 }
 const ne=[.3,19.7,-20.8,-6.9],w2=['white',{balcony:false,end:1.2}],blue=['curtain',{tint:'#86aed6',line:'#3c566e'}]
 stack(ne,115,211,{n:.8,e:.8},{n:w2,e:w2},{any:blue})
 for(const s of 'ne')frame(s,ne,foot,115)

 // --- Podium ------------------------------------------------------------
 // It starts below the pavement because the street slopes along it.
 const shop=['shop'],terrace=['terrace'],grey=0xb7b1a9
 volume([-29.6,29.6,-27.4,32],-6,5,{any:shop})
 volume([-30.6,30.6,-28.4,33],5,10,{any:terrace},{soffit:true,parapet:grey})
 volume([-30.6,19.7,3,27],10,16.5,{any:terrace},{parapet:grey})
 volume([-19.7,30.5,-23.9,-3.9],10,16.5,{any:terrace},{parapet:grey})
 // Low west part and the eight-storey wing on the street.
 volume([-92.4,-30.6,-28.4,13],-6,8,{any:shop})
 volume([-91.4,-30.6,13,32],-6,5,{any:shop})
 volume([-92.4,-30.6,13,33],5,29.4,{any:['stone',{}]},{soffit:true,parapet:0x8a8178})
 // East terrace and the seven-storey wing behind it.
 volume([30.6,90.4,-27.4,32],-6,5,{any:shop})
 volume([30.6,91.4,-28.4,-11],5,28,{any:['stone',{c:'#b3a898'}]},{soffit:true,parapet:0xa39a8c})
 // Slab edge and columns along the street fronts.
 block(-12.9,5.1,32.7,159,.8,1.2,grey)
 block(-.5,5.1,-28.1,184,.8,1.2,grey)
 block(91.1,5.1,-19.7,1.2,.8,17,grey)
 for(let x=-91.8;x<=91.2;x+=6.1){block(x,-.5,32.6,.9,11,.9,0xaaa39a);block(x,-.5,-28,.9,11,.9,0xaaa39a)}
 for(let z=-22;z<=28;z+=6.2)block(91,-.5,z,.9,11,.9,0xdfe2e3)

 // --- East tower: white frame base, recessed floor, overhanging glass box ---
 const office=[66.7,91.6,-11,33],glassBox=['curtain',{tint:'#a9cbe6',line:'#d3dee4'}]
 volume(office,4,22,{any:['office']},{soffit:true,parapet:0xe9ecec})
 volume([68.3,90,-9.4,31.4],22,28.7,{any:['setback']})
 volume([66.2,92.6,2,34],28.7,81,{any:glassBox},{soffit:true,parapet:0xdfe5e8})
 volume([67.4,91,-11,2],22,84,{any:['frame']},{parapet:0xdfe5e8})
 for(const s of 'sew'){
  const w=length(s,office),n=Math.round(w/2.7)
  for(let i=0;i<=n;i++)onWall(s,office,Math.min(w-.45,Math.max(.45,i*w/n)),12.2,.8,16.4,.35,0xe9ecec)
 }
 block(79.4,28.9,18,27.4,.8,33,0xe9ecec)
 block(79,85.5,12,20,.6,18,0xe4e8ea)
 for(const [x,z] of [[70,4],[88,4],[70,20],[88,20]])block(x,83.2,z,.6,4.4,.6,0xe4e8ea)
 block(80,82.6,24,9,2.6,8,0x8f999e)

 // --- West tower: white flats with balconies and a striped crown ---
 const west=[-92.4,-72.3,-28.4,13]
 volume(west,8,91,{s:['home',{}],w:['home',{}],e:['home',{stripes:true}],n:['home',{stripes:true}]})
 volume([-91.6,-73.1,-27.6,12.2],91,96,{any:['crown']})
 for(let y=29.4+floor;y<90;y+=floor){
  onWall('s',west,16.3,y+.5,6.6,1.15,1.5,0xe9ebeb)
  for(const a of [6,20,34])onWall('w',west,a,y+.5,6,1.15,1.5,0xe9ebeb)
 }

 // --- Spire: a tapering lattice, exactly to the tip -------------------------
 const tip=266.5,mast=[.6,-1]
 block(mast[0],239.5,mast[1],9,3.4,8,0x5b6b77)
 const steel=[]
 const bar=(a,b,r)=>steel.push([a,b,r])
 const half=y=>1.5-1.25*(y-241)/(258-241)
 for(let y=241;y<258;y+=1.7){
  const a=half(y),b=half(y+1.7),c=[[-1,-1],[1,-1],[1,1],[-1,1]]
  c.forEach(([x,z],i)=>{
   const [u,v]=c[(i+1)%4]
   bar([x*a,y,z*a],[x*b,y+1.7,z*b],.16)
   bar([x*a,y,z*a],[u*b,y+1.7,v*b],.09)
   bar([x*a,y,z*a],[u*a,y,v*a],.1)
  })
 }
 bar([0,256,0],[0,262,0],.28)
 bar([0,262,0],[0,tip,0],.12)
 for(const [y,r] of [[249,1.5],[254,1.1],[258,.8]])bar([0,y-.25,0],[0,y+.25,0],r)
 const pose=new T.Object3D(),up=new T.Vector3(0,1,0)
 const rods=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,6),new T.MeshStandardMaterial({color:0x46525b,roughness:.5,metalness:.4}),steel.length)
 steel.forEach(([a,b,r],i)=>{
  const p=new T.Vector3(...a),d=new T.Vector3(...b).sub(p),l=d.length()
  pose.position.copy(p).addScaledVector(d,.5);pose.position.x+=mast[0];pose.position.z+=mast[1]
  pose.quaternion.setFromUnitVectors(up,d.normalize());pose.scale.set(r,l,r);pose.updateMatrix()
  rods.setMatrixAt(i,pose.matrix)
 })
 root.add(rods)

 const beacons=[[mast[0]+.4,258.5,mast[1]],[19,190,20],[-19.6,207,20.8],[19.6,213,-20.8],[-19.6,220,-20.8]]
 const lamps=new T.InstancedMesh(new T.SphereGeometry(.4,8,6),new T.MeshBasicMaterial({color:0xff3020}),beacons.length)
 beacons.forEach((p,i)=>lamps.setMatrixAt(i,new T.Matrix4().makeTranslation(...p)))
 root.add(lamps)
 finish()
 kit.solid(buildings,{x:330.3,z:515.65,y:base+10,w:184.1,h:40,d:61.3,yaw,parts:6})
}
