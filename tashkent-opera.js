// Opera and concert theatre of Tashkent City (2023) with the drive, fountain and flower garden
// between it and Islom Karimov street. Outline © OpenStreetMap contributors (ODbL). Heights and
// facades follow photographs and a film of the finished building, the garden follows its site
// plan and an aerial picture. Uses saroyGround and saroyCopies of tashkent-saroy.js.
function buildTashkentOpera({T,kit,buildings,surface}){
 // Axes of the building: x east, z south towards the street, y from the ground floor.
 const X=187.7,Z=458.5,yaw=-.088,HX=20.2,HZ=33.5,cos=Math.cos(yaw),sin=Math.sin(yaw)
 const world=(x,z)=>[X+x*cos+z*sin,Z-x*sin+z*cos],base=surface(...world(HX,HZ+2))+.12,land=(x,z)=>surface(...world(x,z))-base
 const {min,max,abs,PI}=Math
 const PANEL=0xb3a899,PALE=0xaaa08f,LID=0x5f574d,FIN=0x9c8b78,SOFFIT=0x8f8577,ROOF=0xdcdcd8,PAVING=0xa39c90,LAWN=0x55733c
 const bell=t=>abs(t)<1?Math.cos(t*PI/2)**2:0,ease=t=>{t=max(0,min(1,t));return t*t*(3-2*t)}
 const styles={
  // Ground floor: tall panes, transoms, pale columns standing just inside.
  hall:{h:9.6,paint:()=>(p,w,h)=>{
   const n=4,q=w/n
   p.wall(0,0,w,h,'#23302d')
   for(let i=0;i<n;i++)for(const [y,k] of [[0,2.6],[2.6,2.4],[5,2.3],[7.3,2.3]]){
    p.glass(i*q+.03,y+.03,q-.06,k-.06,'#6f8a80',.5,0)
    if(i===1){p.a.fillStyle='rgba(208,222,208,.55)';p.a.fillRect(i*q+.35,y+.03,.75,k-.06)}
   }
   for(let i=0;i<=n;i++)p.wall(i*q-.035,0,.07,h,'#b9beb8')
   for(const y of [2.6,5,7.3])p.wall(0,y-.04,w,.08,'#b9beb8')
  }},
  // Behind the fins: windows below a solid band.
  windows:{h:12,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#5e554c')
   for(let i=0;i<4;i++)p.glass(i*w/4+.05,3,w/4-.1,5.7,'#5d86ad',.45,0)
   for(const y of [5,7])p.wall(0,y,w,.08,'#3c3a38')
  }},
  solid:{h:12,paint:()=>(p,w,h)=>{
   p.wall(0,0,w,h,'#5b534b')
   for(let i=0;i<4;i++)p.wall(i*w/4,0,.04,h,'#48423c')
   for(let y=2;y<h;y+=2)p.wall(0,y,w,.04,'#48423c')
  }},
  // Metal sheets, four to a repeat.
  sheets:{h:1,paint:()=>(p,w)=>{for(let i=0;i<4;i++){p.wall(i*w/4,0,w/4,1,['#ffffff','#f3f3f3','#fafafa','#ededed'][i]);p.wall(i*w/4,0,.035,1,'#8d8d8d')}}},
  parapet:{h:2,paint:()=>(p,w,h)=>{p.wall(0,0,w,h,'#a9aaa7');for(let i=0;i<w;i+=1.2)p.wall(i,0,.04,h,'#8b8c8a')}},
  louvre:{h:2,paint:()=>(p,w,h)=>{p.wall(0,0,w,h,'#4c5459');for(let y=0;y<h;y+=.25)p.wall(0,y,w,.1,'#8b9296')}}
 }
 const {root,quad,wall,face,flat,block,rounded,cap,finish}=kit.building({name:'Opera theatre',x:X,y:base,z:Z,yaw,styles}),ground=saroyGround(T,root,-20)

 // --- The shell. Everything is a height or an offset at a point of the rounded outline.
 const path=rounded(HX,HZ,5.6,0,0,10,44),length=path[path.length-1].s
 // How far a point belongs to the wave over the entrance and to the flat arches on the long sides.
 const front=p=>p.nz>.95?bell(p.x/14.6):0,side=p=>abs(p.nx)>.95?bell((p.z+1)/17):0
 // The skirt sinks almost to the ground at the back.
 const sill=p=>3.3-2.1*ease((-p.z-14)/13),thick=p=>1.3-.5*ease((-p.z-14)/13)
 const visor=p=>sill(p)+3*front(p)+1.9*side(p),reach=p=>.14+5*front(p)+1.2*side(p)
 const crest=p=>sill(p)+thick(p)+5.2*front(p)+3.4*side(p),lift=p=>front(p)+side(p)
 const eave=p=>12.1-1.6*(p.nz>.95?bell(p.x/HX):0)
 const glass=p=>-.7+2.6*front(p)
 const at=(p,o,y)=>[p.x+p.nx*o,y,p.z+p.nz*o]
 // Strip between two lines along the outline: a below or outside, b above or inside.
 function strip(a,b,{style,each=6,colour,flatNormals=false,from=()=>true}={}){
  const m=style&&wall([style],each),h=style&&styles[style].h
  for(let i=1;i<path.length;i++){
   const p=path[i-1],q=path[i]
   if(!from(p)||!from(q))continue
   const c=[a(p),a(q),b(q),b(p)],sheet=style==='sheets'
   const uv=m&&[p,q,q,p].map((k,j)=>[k.s/each,sheet?+(j>1):c[j][1]/h]),n=k=>[k.nx,0,k.nz]
   quad(...c,{uv,layer:m?m.layer:undefined,colour,normals:flatNormals?undefined:[n(p),n(q),n(q),n(p)]})
  }
 }
 // Footing, ground floor glass.
 strip(p=>at(p,glass(p)+.12,-2.2),p=>at(p,glass(p)+.12,.12),{colour:0x8c877e})
 strip(p=>at(p,glass(p)+.12,.12),p=>at(p,glass(p)-.05,.12),{colour:0xa09a90,flatNormals:true})
 strip(p=>at(p,glass(p),.1),p=>at(p,glass(p),visor(p)+.3),{style:'hall'})
 // Canopy: ceiling, edge, the hollow above it and the upper arch.
 strip(p=>at(p,glass(p)-.1,visor(p)+.22*lift(p)),p=>at(p,reach(p),visor(p)),{colour:SOFFIT,flatNormals:true})
 strip(p=>at(p,reach(p),visor(p)),p=>at(p,reach(p)+.05*lift(p),visor(p)+thick(p)),{style:'sheets',colour:PANEL})
 const under=p=>crest(p)-thick(p)*(1-.25*min(1,lift(p)*2))
 const bend=t=>p=>{const y0=visor(p)+thick(p),y1=max(under(p),visor(p)+.1);return at(p,.1+(reach(p)-.1)*(1-t)**1.7,y0+(y1-y0)*t**1.5)}
 for(let i=0;i<4;i++)strip(bend(i/4),bend((i+1)/4),{style:'sheets',colour:PALE,flatNormals:true,from:p=>lift(p)>.002})
 const rim=p=>.1+.35*min(1,lift(p)*2.5)
 strip(p=>at(p,rim(p),under(p)),p=>at(p,rim(p),crest(p)),{style:'sheets',colour:PANEL})
 strip(p=>at(p,.1,under(p)),p=>at(p,rim(p),under(p)),{colour:SOFFIT,flatNormals:true})
 strip(p=>at(p,rim(p)+.05,crest(p)),p=>at(p,-.7,crest(p)),{colour:LID,flatNormals:true})
 // Wall behind the fins; the foyer and the first bays of the sides have windows.
 const open=p=>p.z>HZ-13
 strip(p=>at(p,-.6,crest(p)-.3),p=>at(p,-.6,eave(p)-.6),{style:'windows',from:open})
 strip(p=>at(p,-.6,crest(p)-.3),p=>at(p,-.6,eave(p)-.6),{style:'solid',from:p=>p.z<=HZ-12})
 // Eaves and roof.
 strip(p=>at(p,-.6,eave(p)-.75),p=>at(p,.32,eave(p)-.75),{colour:SOFFIT,flatNormals:true})
 strip(p=>at(p,.32,eave(p)-.75),p=>at(p,.32,eave(p)),{style:'sheets',colour:PANEL})
 strip(p=>at(p,.32,eave(p)),p=>at(p,-3.4,11.75),{colour:ROOF,flatNormals:true})
 cap(path.map(p=>({x:p.x-3.4*p.nx,z:p.z-3.4*p.nz})),11.75,ROOF)
 // Upright fins all round: the narrow edge catches the light, the broad sides are darker. They
 // stand on the belt, just behind its face and under the eaves, and reach a little into it where it slopes.
 {
  const fin=new T.BoxGeometry(),shade=[.62,.62,.5,.5,1,.5].flatMap(v=>Array(12).fill(v)),fins=[],count=Math.round(length/.72)
  fin.setAttribute('color',new T.Float32BufferAttribute(shade,3))
  for(let i=0,j=1;i<count;i++){
   const s=(i+.5)*length/count
   while(path[j].s<s)j++
   const a=path[j-1],b=path[j],t=(s-a.s)/(b.s-a.s),mix=k=>a[k]+(b[k]-a[k])*t,l=Math.hypot(mix('nx'),mix('nz'))
   const p={x:mix('x'),z:mix('z'),nx:mix('nx')/l,nz:mix('nz')/l},y0=crest(p)-.16,y1=eave(p)-.74,o=min(rim(p)-.27,.1)
   if(y1-y0>.3)fins.push([p.x+o*p.nx,(y0+y1)/2,p.z+o*p.nz,Math.atan2(p.nx,p.nz),.15,y1-y0,.42,FIN])
  }
  saroyCopies(T,root,fin,new T.MeshStandardMaterial({vertexColors:true,roughness:.6}),fins)
 }
 // Raised roof of the hall and the plant behind it.
 const hall=[-14,14.2,-25.5,24]
 for(const s of 'senw')face(s,hall,11.7,13.7,['parapet'])
 flat(hall,13.7,true,ROOF)
 for(const s of 'enw')face(s,[-12.8,12.8,-27.4,-25.5],11.7,13.5,['louvre'])
 flat([-12.8,12.8,-27.4,-25.5],13.5,true,0x9a9f9f)

 // --- Entrance: tall framed doors in the middle, a lower one on the right, two steps.
 const doorZ=x=>HZ+glass({x,z:HZ,nx:0,nz:1})+.06
 for(const [x,w,h,n] of [[0,3.2,4.95,2],[-5.2,1.6,2.6,1],[5.2,1.6,2.6,1]]){
  // The glass is curved, so a frame follows it from one jamb to the other.
  const z=doorZ(x),a=doorZ(x-w/2),b=doorZ(x+w/2)
  for(const s of [-1,1])block(x+s*w/2,h/2+.1,s<0?a:b,.16,h,.22,0xc4b9a6)
  block(x,h+.1,(a+b)/2,Math.hypot(w,b-a)+.16,.16,.22+2*abs(z-(a+b)/2),0xc4b9a6,Math.atan2(a-b,w))
  if(n>1){block(x,2.7,z,w,.12,.2,0xc4b9a6);block(x,1.35,z,.12,2.6,.2,0xc4b9a6);for(const s of [-1,1])block(x+s*.2,1.35,z+.14,.05,1.3,.05,0xd8b86a)}
 }
 for(const [w,d,y] of [[19,3.1,.1],[20.2,3.7,-.06],[21.4,4.3,-.22]])block(0,y-.3,HZ+.2+d/2,w,.6,d,0xa8a297)
 // Potted pines at the doors.
 const pots=[],needles=[]
 for(const x of [-3.6,3.6]){
  const z=HZ+2.55
  pots.push([x,.1,z]);block(x+.1,1.15,z,.13,.9,.13,0x5a4330)
  for(const [a,y,b,r] of [[-.45,1.35,.1,.48],[.5,1.6,-.1,.5],[0,2.05,0,.5],[-.1,1.7,.35,.4],[.15,1.4,-.35,.42]])needles.push([x+a,y,z+b,a*3,r,r*.55,r,0x3f5a33])
 }
 saroyCopies(T,root,new T.CylinderGeometry(.5,.36,.62,14).translate(0,.31,0),new T.MeshLambertMaterial({color:0x5b3a2b}),pots)

 // --- Ground. Later pieces lie on earlier ones.
 // Area between two lines across the axis, both functions of x.
 function sweep(x0,x1,a,b,c,{lawn=false,step=2,deep=5}={}){
  const n=Math.ceil((x1-x0)/step),p=(x,t)=>{const z=a(x)+(b(x)-a(x))*t;return [x,land(x,z),z]}
  let m=1
  for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n;m=max(m,Math.ceil((b(x)-a(x))/deep))}
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const u=x0+(x1-x0)*i/n,v=x0+(x1-x0)*(i+1)/n
   ground.tri([p(u,j/m),p(u,(j+1)/m),p(v,(j+1)/m)],c,lawn);ground.tri([p(u,j/m),p(v,(j+1)/m),p(v,j/m)],c,lawn)
  }
 }
 const line=z=>()=>z
 // Walk round the building, drive, car park at the back.
 ground.rect(-22.8,23.2,-35.8,38.1,land,PAVING,{step:4})
 ground.rect(-22.5,22.8,-42.2,-35.8,land,0x5d5e60,{step:4})
 // Paving on both sides of the drive, up to its mapped edges.
 const along=points=>x=>{let i=1;while(i<points.length-1&&points[i][0]<x)i++;const [a,b]=[points[i-1],points[i]];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])}
 sweep(-22.8,18,line(38.1),along([[-22.8,40.1],[10,38.95],[18,40.4]]),PAVING,{step:1.5})
 sweep(-21.4,21,along([[-21.4,45.5],[8,44.5],[13,44.7],[16,45.8],[18.8,47],[20.1,48.6],[21,50.8]]),line(52),PAVING,{step:1})
 // Lawns beside the building, crossed by two paths on the east.
 for(const [z0,z1] of [[-31,-8.5],[-7,7],[8.5,38]])ground.rect(23.2,26.6,z0,z1,land,LAWN,{lawn:true,step:3})
 ground.rect(-25,-22.8,-33,38,land,LAWN,{lawn:true,step:3})
 for(const s of [-1,1]){
  const edge=x=>35.4+1.4*(1-ease((abs(x)-9.6)/4))
  const x0=s<0?-22.8:9.6,x1=s<0?-9.6:23.2
  sweep(x0,x1,edge,line(38),0xd9d6cf,{step:1});sweep(x0+.35,x1-.35,x=>edge(x)+.3,line(37.7),0x86484a,{step:1,lawn:true});sweep(x0+.6,x1-.6,x=>edge(x)+.62,line(37.4),LAWN,{step:1,lawn:true})
 }
 // The garden, with the wavy pool on its north side.
 const near=x=>49.6+2.9*bell(x/13)+1.6*(abs(x)/21)**6,far=x=>near(x)+2.8
 sweep(-21,21,far,x=>91.6-max(0,-x-17)*.9,LAWN,{lawn:true,step:3,deep:3})
 sweep(-21,21,far,x=>far(x)+2.2,0xd8d5cd,{step:1});sweep(-21,21,x=>far(x)+.35,x=>far(x)+1.85,0x8a4648,{step:1,lawn:true})
 // Flower beds like the petals of a daisy: [angle from the axis, from, to, half width].
 const HUB=86.5,shrubs=[]
 ground.ring(0,HUB,0,4.6,land,PAVING)
 for(const s of [-1,1])sweep(s<0?-21:0,s<0?0:21,x=>HUB-.7+.02*abs(x),x=>HUB+.7+.02*abs(x),PAVING)
 function petal(angle,r0,r1,w,c,lawn){
  const dx=Math.sin(angle),dz=-Math.cos(angle),n=14
  const p=(t,k)=>{const r=r0+(r1-r0)*t,v=k*w*Math.sin(PI*t**.8)**.8,x=dx*r-dz*v,z=HUB+dz*r+dx*v;return [x,land(x,z),z]}
  for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n;ground.tri([p(a,-1),p(b,-1),p(b,1)],c,lawn);ground.tri([p(a,-1),p(b,1),p(a,1)],c,lawn)}
 }
 for(const [angle,r0,r1,w] of [[0,6,21,2.1],[-.73,8.5,28,2.8],[.73,8.5,28,2.8],[-1.12,6.5,21.5,2.5],[1.12,6.5,21.5,2.5]]){
  petal(angle,r0-1.4,r1+1.6,w+.9,0xb1a999,false);petal(angle,r0,r1,w,0xa39a55,true);petal(angle,r0+1.2,r1-1.5,w-.65,0x924446,true)
  for(let r=r0+4;r<r1-4;r+=1.7){const x=Math.sin(angle)*r,z=HUB-Math.cos(angle)*r;shrubs.push([x,land(x,z)+.35,z,r,.62,.55,.62,0x35532c])}
 }
 // Clipped cones on the open lawn.
 const cones=[]
 for(const s of [-1,1])for(const [x,z] of [[17.4,57],[18.6,62.5]])cones.push([s*x,land(s*x,z),z,x,.95,2.7+x%1,.95,0x2f5230])
 const leaf=new T.MeshLambertMaterial({color:0xffffff})
 saroyCopies(T,root,new T.IcosahedronGeometry(1,1),leaf,[...shrubs,...needles])
 saroyCopies(T,root,new T.ConeGeometry(1,1,9).translate(0,.5,0),leaf,cones)

 // Pool: kerb, water and a row of low jets.
 {
  const level=max(land(-20,50),land(0,53),land(20,50))+.06,position=[],step=1,jets=[]
  for(let x=-20.5;x<20.5;x+=step){
   const a=near(x),b=near(x+step),c=far(x),d=far(x+step)
   position.push(x,level,a,x,level,c,x+step,level,d,x,level,a,x+step,level,d,x+step,level,b)
   for(const [u,v] of [[a,b],[c,d]]){
    const l=Math.hypot(step,v-u),z=(u+v)/2,low=land(x+.5,z)-.3
    block(x+step/2,(low+level+.15)/2,z,l+.12,level+.15-low,.38,0xb4ada1,-Math.atan2(v-u,step))
   }
  }
  for(const s of [-1,1]){const z=(near(20.5)+far(20.5))/2,low=land(s*20.5,z)-.3;block(s*20.5,(low+level+.15)/2,z,.38,level+.15-low,3.2,0xb4ada1)}
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(position,3));g.computeVertexNormals()
  root.add(new T.Mesh(g,new T.MeshStandardMaterial({color:0x3f7f92,roughness:.12,metalness:.35,envMapIntensity:1.3})))
  for(let x=-18;x<=18;x+=3)jets.push([x,level,near(x)+1.4,x,1,1.1+.9*bell(x/19)])
  saroyCopies(T,root,new T.CylinderGeometry(.03,.13,1,6,1,true).translate(0,.5,0),new T.MeshLambertMaterial({color:0xe9f5fa,transparent:true,opacity:.55,depthWrite:false}),jets)
  // Three-metre lengths stop a car at the kerb.
  for(let x=-19;x<=19;x+=2.9){const z=near(x)+1.4,[a,b]=world(x,z);buildings.push({x:a,z:b,y:base+level+.1,w:3,h:1,d:3.2,angle:yaw})}
 }
 // Walls for physics: a cross of two boxes leaves the round corners free, and the glass bay.
 const box=(x,z,w,d,parts)=>{const [a,b]=world(x,z);kit.solid(buildings,{x:a,y:base+5,z:b,w,h:14,d,yaw,parts})}
 box(0,0,2*HX-.8,2*HZ-11,3);box(0,0,2*HX-6,2*HZ-1,2);box(0,HZ+.4,14,2.4,1)
 for(const x of [-3.6,3.6]){const [a,b]=world(x,HZ+2.55);buildings.push({x:a,z:b,y:base+.8,w:.9,h:1.6,d:.9})}
 ground.finish()
 finish()
}
