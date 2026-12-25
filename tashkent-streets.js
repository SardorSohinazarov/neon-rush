// Street furniture and greenery on the Toshkent City Claude map: trees, hedges, traffic lights, signs,
// bus stops, bins. The road, its markings, kerbs and lamps are drawn by tashkent.js.
// Positions of lights and stops © OpenStreetMap contributors (ODbL); the look follows photographs of
// Navoiy street; Furqat is known from the air only. Trees stand only where an aerial picture shows
// crowns; their kinds and heights, bins and signs are not surveyed.
const tashkentStreets={
 // Streets built so far. OSM joins some carriageways to the next street's name, so a street is
 // known by its line, with everything within reach of it that runs the same way. A street along x has
 // the line z=at+slope*x, one along z has x=at+slope*z; from and to limit it, name adds roads by name.
 // islands: the ground between its carriageways is one lawn, and its walks are not of brick.
 // lawn: metres of grass outside the kerb, where it is wide. brick: red walks behind a strip of
 // grass, [from, to, side, nearest and furthest metres from the kerb]. concrete: where the ground between
 // the carriageways is paved. bare: [from, to, side] left to the square that lies there; paved: the same
 // with slabs. also: names of side carriageways that are not main roads.
 // trees: crowns seen from the air, along that line: [from, to, metres across the line (minus is
 // north or west), kind, depth of a grove, spacing]. Gaps between them are real gaps.
 ready:[
  {name:/^Navoiy/,along:'x',at:-550,slope:.093,reach:27,stops:[[-558,-612],[-308,-561],[-297,-588],[64,-534],[-48,-564],[445,-517]],trees:[
   [-660,-645,-20,'plane'],[-627,-607,-20,'plane'],[-456,-410,-24,'pine',18],[-379,-347,-22,'plane'],[-330,-307,-20,'plane'],[-284,-240,-20,'plane'],[-221,-185,-20,'plane'],
   [-181,-102,-20,'plane'],[-96,-49,-20,'plane'],[-36,0,-20,'plane'],[0,275,-20,'plane'],[190,245,-33,'plane'],[284,347,-20,'plane'],[349,414,-20,'plane'],[421,485,-21,'plane'],
   [504,530,-21,'plane'],[534,547,-21,'plane'],[580,660,-20,'plane'],
   [-660,-552,17,'plane',26],[-520,-500,26,'young'],[-475,-412,23,'fir',14],[-389,-356,26,'plane',12],[-335,-306,17,'plane'],[-295,-284,18,'plane'],[-276,-227,17,'plane'],
   [-217,-167,18,'young'],[-162,-155,18,'plane'],[-139,-95,17,'young'],[-65,-47,18,'plane'],[-44,-24,18,'plane'],[-15,17,18,'plane'],[27,45,18,'plane'],[48,55,17,'young'],
   [69,75,18,'plane'],[81,98,18,'plane'],[108,190,18,'plane'],[194,208,18,'plane'],[217,250,17,'plane'],[252,290,18,'plane'],[307,316,18,'young'],[347,375,19,'plane'],
   [385,412,18,'plane'],[414,427,18,'plane'],[430,437,19,'young'],[455,464,18,'young'],[467,496,20,'plane',8],[500,517,34,'plane'],[527,534,16,'young'],[567,582,24,'plane',14],
   [585,660,19,'plane',22]
  ]},
  // Four carriageways and their slip roads. South of z=335 the street bends west, and so do the rows.
  {along:'z',at:-493.6,slope:-.0803,reach:88,from:-580,to:520,islands:true,stops:[[-492,-468],[-515,-109],[-479,471]],trees:[
   // Over the underpass north of Navoiy, and the banks of the ramp south of it.
   [-655,-618,2,'plane',34],[-655,-618,-3,'plane',10],[-542,-537,-5,'fir',16,5],[-542,-537,8,'fir',16,5],
   [-523,-430,-14,'pine',10,4.6],[-430,-385,-14,'pine',5,4.6],[-523,-448,26,'pine',9,4.6],[-448,-396,27,'plane',7],[-380,-372,28,'plane'],
   // Between the main and the side carriageways, west and then east.
   [-372,-225,-23,'plane'],[-290,-225,-18,'plane'],[-225,-104,-13,'plane',9],[-84,90,-13,'plane',9],[90,215,-18,'plane',6],[215,262,-21,'plane'],[268,290,-23,'fir',0,6],
   [300,335,-12,'fir',0,7],[335,405,-13,'pine',5,4.6],[405,430,-17,'plane',8],[434,444,-20,'fir',0,5],[478,502,-28,'pine',16,5],
   [-376,-205,35,'plane'],[-205,108,28,'plane',8],[108,250,31,'plane',7],[250,285,36,'plane'],[302,385,28,'plane',7],[385,455,26,'plane',14],[455,478,22,'pine',18,6],[494,506,12,'plane',36],
   // West side.
   [-552,-480,-56,'plane',16],[-474,-432,-47,'plane',8],[-366,-332,-42,'plane',12],[-328,-300,-43,'plane',12],[-284,-255,-41,'plane',5],[-192,-138,-41,'plane'],[-180,-140,-55,'plane',16],
   [-120,-42,-41,'plane'],[-118,-42,-53,'plane',20],[-25,50,-41,'plane'],[66,138,-41,'plane'],[150,180,-41,'plane'],[190,215,-42,'plane'],[226,238,-42,'plane'],[292,303,-46,'plane'],
   [352,395,-41,'plane'],[350,395,-52,'plane',18],[395,415,-46,'plane',16],[415,435,-53,'plane',16],[435,455,-60,'plane',12],
   // East side.
   [-545,-497,54,'fir',0,5],[-480,-455,55,'fir'],[-417,-335,56,'fir'],[-228,-165,56,'plane'],[-145,-100,55,'plane'],[-88,118,55,'plane'],[125,150,58,'plane'],[165,262,55,'plane'],
   [50,75,64,'plane'],[225,262,64,'plane'],[288,300,55,'young'],[385,490,56,'plane',16],[490,515,64,'plane',8]
  ]},
  // Islom Karimov: westbound carriageway on the line, eastbound south of it.
  {along:'x',at:560.2,slope:.0545,reach:36,from:-580,islands:true,lawn:16,stops:[[-512,563],[-329,562],[540,606]],
   brick:[[-335,-172,-1,3.2,6.6],[-60,230,-1,1.6,4.2]],concrete:[[-205,660]],bare:[[-660,-425,1]],trees:[
   // Between the carriageways; these are mapped one by one.
   ...[[-584,9.6],[-571,10],[-556,11.1],[-524,9.4],[-509,9.5],[-459,12.8],[-399,10.5],[-376,10.3],[-362,9.5],[-345,11.6],[-318,11.1],[-304,11.4],[-282,10.2],[-266,10.3],[-250,10.4],[-238,10.8]].map(([x,u])=>[x-1,x+1,u+1.8,'plane']),
   // North side.
   [-443,-397,-12,'plane',8],[-386,-330,-12,'plane'],[-330,-258,-12,'plane'],[-243,-185,-12,'plane'],[-148,-138,-12,'plane'],[-109,-91,-12,'plane'],[-76,-18,-12,'plane'],[-8,0,-12,'plane'],
   [30,84,-12,'plane'],[107,118,-12,'plane'],[146,156,-12,'plane'],[165,206,-12,'plane'],[222,300,-12,'plane'],[330,345,-12,'plane'],[355,430,-17,'young',0,8],[480,495,-15,'plane',6],
   [495,521,-13,'plane',8],[538,660,-13,'plane',8],
   // South side, with a row of small round trees by the walk.
   [-376,-368,34,'young'],[-354,-340,38,'plane'],[-317,-165,29,'plane',8],[-162,-130,29,'plane',8],[-142,-130,39,'young'],[-99,-62,29,'plane'],[-95,-42,40,'young',0,8],[-43,-34,31,'plane'],
   [-28,-2,29,'plane'],[-17,0,40,'young'],[0,82,29,'plane'],[0,58,40,'young',0,8],[68,88,38,'plane',6],[125,157,40,'young',0,7],[152,165,29,'plane'],[168,272,29,'plane',8],[176,270,40,'young',0,16],
   [279,300,31,'plane',8],[338,357,30,'plane',6],[354,415,29,'plane'],[361,414,39,'young',0,8],[484,495,31,'plane'],[495,527,29,'plane',6],[551,600,28,'plane'],[566,602,39,'young',0,7],[618,660,28,'plane',6]
  ]},
  // Olmazor, called Abay and Afrosiyob in OSM, with the side carriageways of Botir Zokirov street.
  {along:'z',at:512.5,slope:-.0885,reach:30,also:/^Botir Zokirov/,islands:true,lawn:13,stops:[[531,-348],[525,-119],[501,168],[470,514]],
   concrete:[[-660,660]],paved:[[-392,-333,-1],[398,480,-1],[432,468,1],[495,565,-1]],trees:[
   // East side, up to the walk and behind it.
   [-655,-636,10,'plane'],[-632,-622,13,'plane'],[-598,-572,14,'plane'],[-600,-588,22,'plane'],[-555,-515,20,'young',0,10],[-478,-440,16,'plane',14],[-432,-408,12,'plane'],[-440,-405,25,'plane',14],
   [-401,-392,11,'plane'],[-368,-333,23,'plane'],[-328,-305,10,'plane'],[-300,-262,21,'plane'],[-248,-222,11,'plane',24],[-206,-165,10,'plane',6],[-155,-130,14,'young',0,9],[-125,-68,13,'plane'],
   [-60,25,10,'plane'],[-35,78,27,'young',0,5.8],[37,95,9,'plane'],[102,165,7,'plane',8],[165,215,10,'plane'],[225,255,9,'plane'],[278,330,10,'plane'],
   [332,376,10,'plane'],[388,396,11,'plane'],[350,360,26,'plane'],[380,395,28,'plane',8],[410,428,10,'pine'],[415,490,25,'plane',10,12],[470,495,12,'pine',0,7],[500,548,14,'fir',0,7],[640,655,17,'young'],
   // West side.
   [-645,-625,-32,'plane',8],[-618,-588,-26,'plane',8],[-470,-405,-22,'plane'],[-325,-257,-24,'fir',0,8],[-255,-212,-23,'young'],[-208,-168,-23,'plane'],[-135,-128,-24,'young'],[-122,-112,-26,'plane'],
   [-98,-48,-23,'plane'],[-38,-28,-24,'young'],[-20,-3,-24,'plane'],[0,86,-23,'fir',0,6],[88,214,-23,'plane'],[228,265,-26,'plane',6],[336,420,-39,'fir',0,7],[445,465,-28,'young'],[502,556,-27,'fir',0,7]
  ]}
 ],
 // [x, z, road] of every light, at the node where the traffic waits.
 signals:[[-378,-595,21],[526,-491,121],[602,-501,137],[559,-537,59],[-499,-573,113],[-137,-572,137],[-156,-554,121],[-460,-622,23],[-457,-602,3],[-455,-590,120],
  [-406,-555,3],[-166,-564,136],[-396,-585,120],[556,-465,20],[-495,-585,121],[-398,-554,18],[38,-536,121],[58,-554,137],
  // Furqat at Islom Karimov.
  [-600,506,2],[-613,501,123],[-472,543,114],[-454,568,2],[-426,572,19],[-627,572,114],
  // Islom Karimov at Furqat and at Olmazor.
  [-587,528,117],[-422,537,117],[-456,556,138],[-409,570,69],[419,601,69],[485,587,117],[444,557,59],[460,627,20],
  // Olmazor at Zargar and at Uqchi, and its left turn into Islom Karimov.
  [517,-166,59],[526,-137,20],[477,245,59],[489,287,178],[483,287,20],[457,558,185]]
}

function buildTashkentStreets({T,kit,buildings,surface,ground=terrain,small=typeof touchDevice!=='undefined'&&touchDevice}){
 const {roads,crossings,paths,water,buildings:plots,bounds}=tashkentData,{hypot,floor,min,max,abs,atan2,cos,sin,PI}=Math
 let seed=4177
 const random=()=>(seed=seed*16807%2147483647)/2147483647
 const clamp=(v,a,b)=>max(a,min(b,v))
 const streets=tashkentStreets.ready
 // Position along a street and across it, and back.
 const measure=(q,x,z)=>{const s=q.along==='x'?x:z;return [s,(q.along==='x'?z:x)-q.at-q.slope*s]}
 const spot=(q,s,u)=>{const o=q.at+q.slope*s+u;return q.along==='x'?[s,o]:[o,s]}
 // The street that a point of a road belongs to; the first one listed wins where they cross.
 const here=(road,x,z,dx,dz)=>road.kind==='service'?undefined:streets.find(q=>{
  if(road.kind!=='main'&&!q.also?.test(road.name))return false
  if(q.name?.test(road.name||''))return true
  const [s,u]=measure(q,x,z)
  return s>=(q.from??-Infinity)&&s<=(q.to??Infinity)&&abs(u)<q.reach&&abs(q.along==='x'?dx+dz*q.slope:dz+dx*q.slope)>.94
 })
 const ready=(road,q)=>road.p.some((b,i)=>{
  const a=road.p[i-1],n=a?Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/12):0
  for(let k=0;k<=n&&n;k++)if(here(road,a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n,(b[0]-a[0])/hypot(b[0]-a[0],b[1]-a[1]),(b[1]-a[1])/hypot(b[0]-a[0],b[1]-a[1]))===q)return true
  return false
 })
 const edge=bounds.x1-4,outside=(x,z)=>abs(x)>edge||abs(z)>edge

 // --- What lies around a point.
 const cell=24,grid=new Map()
 const add=(item,a,b,r)=>{
  for(let i=floor((min(a[0],b[0])-r)/cell);i<=floor((max(a[0],b[0])+r)/cell);i++)for(let j=floor((min(a[1],b[1])-r)/cell);j<=floor((max(a[1],b[1])+r)/cell);j++){
   const k=i*4096+j
   if(!grid.has(k))grid.set(k,[])
   grid.get(k).push(item)
  }
 }
 const addLine=(p,reach,make)=>{for(let i=1;i<p.length;i++)add({a:p[i-1],b:p[i],...make},p[i-1],p[i],reach)}
 roads.forEach((road,id)=>addLine(road.p,14,{road,id}))
 crossings.forEach(p=>addLine(p,6,{zebra:true}))
 paths.forEach(({p,w})=>addLine(p,6,{path:w}))
 function near(x,z,test){
  const q=ground.zone(x,z)
  for(const s of grid.get(floor(x/cell)*4096+floor(z/cell))||[]){
   // An underpass does not count for the street above it.
   if(s.road&&q&&s.road.deep&q.bit)continue
   const {a,b}=s,dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz
   if(!l)continue
   const t=clamp(((x-a[0])*dx+(z-a[1])*dz)/l,0,1),d=hypot(x-a[0]-t*dx,z-a[1]-t*dz)
   if(test(s,d,s.road?(a[2]+(b[2]-a[2])*t)/2:0,atan2(dz,dx)))return true
  }
  return false
 }
 const pit=(x,z,road)=>{const q=ground.zone(x,z);return !!q&&(q.open||!!(road.deep&q.bit))}
 // The same with some room, for things that must clear the wall of an open ramp.
 const pitNear=(x,z,road,r)=>pit(x,z,road)||[[r,0],[-r,0],[0,r],[0,-r],[r*.7,r*.7],[r*.7,-r*.7],[-r*.7,r*.7],[-r*.7,-r*.7]].some(([u,v])=>ground.zone(x+u,z+v)?.open)
 const covered=(x,z,id,pad)=>near(x,z,(s,d,r)=>s.road&&s.id!==id&&d<r+pad)
 const onZebra=(x,z,r=3)=>near(x,z,(s,d)=>s.zebra&&d<r)
 const onPath=(x,z,pad)=>near(x,z,(s,d)=>s.path&&d<s.path/2+pad)
 const inside=(p,x,z)=>{
  let c=false
  for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c
  return c
 }
 const areas=[...plots.map(q=>q.p),...water,...tashkentParkPlan().squares].map(p=>({p,x0:min(...p.map(q=>q[0])),x1:max(...p.map(q=>q[0])),z0:min(...p.map(q=>q[1])),z1:max(...p.map(q=>q[1]))}))
 const taken=(x,z,r=0)=>areas.some(a=>x>a.x0-r&&x<a.x1+r&&z>a.z0-r&&z<a.z1+r&&(inside(a.p,x,z)||r&&[[r,0],[-r,0],[0,r],[0,-r]].some(([u,v])=>inside(a.p,x+u,z+v))))
 // Solid things that stand here already, in their own turned axes.
 const standing=buildings.filter(b=>!b.overhead)
 const nearby=new Map()
 const file=b=>{const k=floor(b.x/60)*4096+floor(b.z/60);if(!nearby.has(k))nearby.set(k,[]);nearby.get(k).push(b)}
 standing.forEach(file)
 const hits=(x,z,r)=>[-1,0,1].some(i=>[-1,0,1].some(j=>(nearby.get((floor(x/60)+i)*4096+floor(z/60)+j)||[]).some(b=>{
  const u=x-b.x,v=z-b.z
  if(abs(u)>60||abs(v)>60)return false
  const c=cos(b.angle||0),s=sin(b.angle||0)
  return abs(u*c-v*s)<(b.w??22)/2+r&&abs(u*s+v*c)<(b.d??22)/2+r
 })))
 function stand(box){buildings.push(box);file(box)}

 // Walk along a street: position, direction, width, whether the width is steady, distance.
 function walk(line,step,visit,from=step/2){
  let gone=0,next=from
  for(let i=1;i<line.length;i++){
   const a=line[i-1],b=line[i],l=hypot(b[0]-a[0],b[1]-a[1])
   for(;next<=gone+l;next+=step){const t=(next-gone)/l;visit(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,(b[0]-a[0])/l,(b[1]-a[1])/l,a[2]+(b[2]-a[2])*t,a[2]===b[2],next)}
   gone+=l
  }
 }
 // The same for one distance along the street, and the distance of the closest point.
 function at(line,s){
  for(let i=1;i<line.length;i++){
   const a=line[i-1],b=line[i],l=hypot(b[0]-a[0],b[1]-a[1])
   if(s<=l||i===line.length-1){const t=clamp(s/l,0,1);return {x:a[0]+(b[0]-a[0])*t,z:a[1]+(b[1]-a[1])*t,dx:(b[0]-a[0])/l,dz:(b[1]-a[1])/l,w:a[2]+(b[2]-a[2])*t,even:a[2]===b[2]}}
   s-=l
  }
 }
 function locate(line,x,z){
  let best={d:Infinity,s:0},gone=0
  for(let i=1;i<line.length;i++){
   const a=line[i-1],b=line[i],dx=b[0]-a[0],dz=b[1]-a[1],l=hypot(dx,dz),t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(l*l||1),0,1),d=hypot(x-a[0]-t*dx,z-a[1]-t*dz)
   if(d<best.d)best={d,s:gone+t*l}
   gone+=l
  }
  return best
 }
 const lengthOf=line=>line.reduce((s,q,i)=>i?s+hypot(q[0]-line[i-1][0],q[1]-line[i-1][1]):0,0)

 // Everything goes into one group, turned by nothing: map coordinates are its own.
 const b=kit.building({name:'Streets',x:0,y:0,z:0,yaw:0,styles:{signs:{h:1,paint:()=>paintSigns}}})
 function mesh(data,material,order=0){
  const g=new T.BufferGeometry()
  for(const [k,v,n] of data)g.setAttribute(k,new T.Float32BufferAttribute(v,n))
  const m=new T.Mesh(g,material)
  m.renderOrder=order
  b.root.add(m)
  return m
 }
 function picture(size,draw){
  const c=document.createElement('canvas')
  c.width=c.height=size
  draw(c.getContext('2d'),size)
  const map=new T.CanvasTexture(c)
  map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  return map
 }

 // --- Flat layers painted over the ground of tashkent.js, which wrote the depth.
 function flat(map,tile,order,kind){
  const position=[],normal=[],uv=[],colour=[],tone=new T.Color()
  return {
   tri(p,q,r,c){
    tone.set(c)
    const up=(q[1]-p[1])*(r[0]-p[0])-(q[0]-p[0])*(r[1]-p[1])>0
    for(const v of up?[p,q,r]:[p,r,q]){position.push(v[0],surface(v[0],v[1]),v[1]);normal.push(0,1,0);uv.push(v[0]/tile,v[1]/tile);colour.push(tone.r,tone.g,tone.b)}
   },
   quad(p,q,r,s,c){this.tri(p,q,r,c);this.tri(p,r,s,c)},
   done(){
    if(position.length)mesh([['position',position,3],['normal',normal,3],['uv',uv,2],['color',colour,3]],tashkentGround.look(new T.MeshLambertMaterial({map,vertexColors:true,depthWrite:false}),kind),order)
   }
  }
 }
 const speckle=(g,s,n,low,high,a,size)=>{for(let i=0;i<n;i++){const c=low+random()*(high-low)|0;g.fillStyle='rgba('+c+','+c+','+c+','+a+')';g.fillRect(random()*s,random()*s,size,size)}}
 const lawn=flat(picture(256,(g,s)=>{g.fillStyle='#b4b4b4';g.fillRect(0,0,s,s);speckle(g,s,16000,60,250,.25,2)}),4,-8,'lawn')
 const tiles=flat(picture(256,(g,s)=>{
  g.fillStyle='#d0d0d0';g.fillRect(0,0,s,s)
  for(let j=0;j<8;j++)for(let i=-1;i<4;i++){const c=185+random()*55|0;g.fillStyle='rgb('+c+','+c+','+c+')';g.fillRect(i*64+(j%2)*32+1,j*32+1,62,30)}
  speckle(g,s,4000,90,250,.16,2)
 }),1.6,-7,'hard')
 const GRASS=0x7b9152,BRICK=0xa8604c,PAVE=0xb9ab98,CONCRETE=0xc4c0b8
 // --- Traffic lights: where the driver stops, before the crossing that belongs to the light.
 const posts=[]
 for(const [x,z,id] of tashkentStreets.signals){
  const road=roads[id],{s:node}=locate(road.p,x,z),end=lengthOf(road.p)
  let s=node
  for(let k=max(0,node-12);k<=min(end,node+13);k+=.5){const q=at(road.p,k);if(onZebra(q.x,q.z,2.4)){s=k-1.2;break}}
  if(s<2)s=min(end,2)
  const o=at(road.p,s)
  if(!outside(o.x,o.z)&&!pit(o.x,o.z,road)&&!posts.some(p=>p.id===id&&abs(p.s-s)<14))posts.push({...o,id,s})
 }
 // Lights of one junction share a clock; crossing streets get opposite halves of it.
 const junctions=[]
 for(const p of posts){
  let j=junctions.find(q=>q.some(o=>hypot(o.x-p.x,o.z-p.z)<95))
  if(!j)junctions.push(j=[])
  j.push(p);p.phase=(junctions.indexOf(j)*17+(abs(p.dx)>.7?0:32))%64
 }

 // --- Furniture that repeats: each model is one instanced mesh. Its own axes: x to the right of the
 // driver who sees it, y up, z towards the driver.
 const models={},tone=new T.Color(),VA=new T.Vector3(),VB=new T.Vector3(),VC=new T.Vector3()
 let part
 const facing=o=>atan2(-o.dx,-o.dz)
 function model(name,make){part={position:[],normal:[],colour:[]};make();models[name]={...part,list:[]}}
 // loose: the thing in tashkent-loose.js that it is a part of.
 const set=(name,x,y,z,yaw,wide=1,loose)=>models[name].list.push([x,y,z,yaw,wide,loose])
 // Something solid that gives way to a hard blow.
 function weak(kind,box,h){
  stand(box)
  return tashkentLoose.item(kind,{x:box.x,y:surface(box.x,box.z),z:box.z,h,r:box.w/2},box)
 }
 // Tapered pipe between two points.
 function pipe(p,q,r0,r1,c,n=6){
  tone.set(c)
  VA.set(q[0]-p[0],q[1]-p[1],q[2]-p[2]).normalize()
  VB.set(abs(VA.y)>.9?1:0,abs(VA.y)>.9?0:1,0).cross(VA).normalize();VC.crossVectors(VA,VB)
  for(let i=0;i<n;i++){
   const e=[i,i+1].map(k=>{const a=k*2*PI/n;return [cos(a)*VB.x+sin(a)*VC.x,cos(a)*VB.y+sin(a)*VC.y,cos(a)*VB.z+sin(a)*VC.z]})
   for(const [k,top] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
    const o=top?q:p,r=top?r1:r0,m=e[k]
    part.position.push(o[0]+m[0]*r,o[1]+m[1]*r,o[2]+m[2]*r);part.normal.push(...m);part.colour.push(tone.r,tone.g,tone.b)
   }
  }
 }
 function box(x,y,z,w,h,d,c){
  tone.set(c)
  const P=([a,e,o])=>[x+a*w/2,y+e*h/2,z+o*d/2]
  for(const [n,v] of [[[1,0,0],[[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]]],[[-1,0,0],[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]]],[[0,0,1],[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]],
   [[0,0,-1],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]]],[[0,1,0],[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]]],[[0,-1,0],[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]]])
   for(const i of [0,1,2,0,2,3]){part.position.push(...P(v[i]));part.normal.push(...n);part.colour.push(tone.r,tone.g,tone.b)}
 }
 const STEEL=0xb9bfc3,BLACK=0x15181a,BLUE=0x1f62ad,WHITE=0xe8eaea
 model('mast',()=>{pipe([0,-.3,0],[0,6.5,0],.12,.09,STEEL,8);pipe([0,-.3,0],[0,.35,0],.2,.17,STEEL,8);box(.24,1.5,0,.3,.6,.22,0x8d9498)})
 // The arm is one metre long and stretched to its length.
 model('arm',()=>pipe([0,6.15,0],[-1,6.4,0],.075,.045,STEEL))
 model('head',()=>{
  box(0,0,0,.36,1.02,.22,BLACK)
  for(let i=0;i<3;i++){const y=.32-i*.32;box(0,y+.135,.2,.27,.025,.2,BLACK);for(const k of [-1,1])box(k*.135,y+.06,.17,.02,.15,.13,BLACK)}
 })
 model('pole',()=>pipe([0,-.3,0],[0,3.2,0],.035,.035,STEEL))
 model('bin',()=>{box(0,.55,0,.42,.85,.42,0x3c4246);box(0,1.02,0,.48,.06,.48,0x24282b);box(0,.86,.215,.28,.13,.01,0x0c0e0f);box(0,.06,0,.34,.12,.34,0x24282b)})
 // Padded yellow end of an island with black chevrons, and the pole of its arrow.
 model('nose',()=>{
  pipe([0,-.2,0],[0,.14,0],.62,.62,0x24282b,12);pipe([0,.1,0],[0,.95,0],.55,.42,0xf0a51c,12);pipe([0,.95,0],[0,1.02,0],.42,.05,0xf0a51c,12)
  for(const y of [.24,.54])for(const k of [-1,1])for(let i=0;i<4;i++)box(k*(.05+i*.1),y+.19-i*.055,.565-i*i*.02-y*.13,.1,.1,.05,BLACK)
  pipe([0,1,0],[0,2.5,0],.035,.035,STEEL)
 })
 // Light roof on posts with a glazed back, a bench and a panel for the route map.
 model('shelter',()=>{
  for(const z of [-2.7,0,2.7])for(const x of [-.7,.7])if(z||x>0)pipe([x,-.4,z],[x,2.55,z],.05,.05,WHITE)
  box(-.1,2.66,0,2.4,.2,6.6,0xdfe3e4);box(-.1,2.54,0,2.2,.05,6.4,0xb7bcbf)
  for(const y of [.35,2.3])box(.7,y,0,.05,.06,5.4,WHITE)
  for(const z of [-1.35,1.35])box(.72,1.32,z,.02,1.85,2.5,0x8fa9b0)
  box(.38,.47,-.4,.42,.07,3.6,0x7d5a3e)
  for(const z of [-1.9,-.4,1.1])box(.38,.23,z,.36,.45,.07,0x4a4f52)
  box(0,1.35,-3,1.25,1.9,.12,BLUE)
 })

 // Lenses glow by a shared clock: [x,y,z,yaw,kind,phase,radius].
 const lenses=[]
 function head(o,x,y,z){
  set('head',x,y,z,facing(o),1,o.loose)
  for(let i=0;i<3;i++)lenses.push([x-o.dx*.115,y+.32-i*.32,z-o.dz*.115,facing(o),i,o.phase,.115,o.loose])
 }
 for(const o of posts){
  const place=u=>[o.x+o.dx*.8-o.dz*u,o.z+o.dz*.8+o.dx*u]
  let side=0
  // On the right, or on the left where another road runs along the right side.
  // Where a side carriageway joins, the pole stands beyond it, unless its own light serves both.
  const beyond=here(roads[o.id],o.x,o.z,o.dx,o.dz)?.also&&!posts.some(p=>p.pole&&p.dx*o.dx+p.dz*o.dz>.9&&hypot(p.x-o.x,p.z-o.z)<14)?[5,6,7,8,9,10]:[]
  for(const k of [1,-1])for(const r of [1,1.6,2.4,3.4,...beyond]){const u=k*(o.w/2+r),q=place(u);if(!side&&!covered(...q,-1,.35)&&!hits(...q,.2)&&!pitNear(...q,roads[o.id],.6))side=u}
  if(!side)continue
  const [x,z]=place(side),y=surface(x,z),reach=(side>0?1:-1)*max(clamp(o.w*.55+1,3.6,9),abs(side)-o.w/2>4?abs(side)-o.w/2+2:0)
  o.pole=[x,z]
  o.loose=weak('light',{x,z,y:y+3,w:.3,h:6,d:.3},6.5);o.loose.arm=facing(o)
  set('mast',x,y,z,facing(o),1,o.loose);set('arm',x,y,z,facing(o),reach,o.loose)
  for(const q of abs(reach)>5?[.97,.52]:[.95]){const [X,Z]=place(side-reach*q);head(o,X,y+5.7+.25*q,Z)}
  head(o,x-o.dx*.24,y+3,z-o.dz*.24)
 }
 const bins=[]
 function putBin(x,z,o){
  bins.push([x,z])
  const y=surface(x,z)
  // Its opening looks away from the traffic.
  set('bin',x,y,z,atan2(-o.dz,o.dx),1,weak('bin',{x,z,y:y+.5,w:.42,h:1,d:.42},1))
 }

 // --- Bus stops: light roof on posts, glass back, bench and the blue sign.
 const stops=[]
 for(const street of streets)for(const [x,z] of street.stops){
  let best={d:Infinity}
  roads.forEach((road,id)=>{
   if(!ready(road,street))return
   const l=locate(road.p,x,z),o=at(road.p,l.s),d=l.d-o.w/2
   if(d<best.d&&o.w>7&&here(road,o.x,o.z,o.dx,o.dz)===street&&!pit(o.x,o.z,road))best={...o,d,id,s:l.s}
  })
  // Look along the kerb for room.
  let place=null
  for(const shift of [0,6,-6,12,-12,18,-18,26,-26,36,-36,48,-48]){
   const s=best.s+shift
   if(place||s<8||s>lengthOf(roads[best.id].p)-8)continue
   const o=at(roads[best.id].p,s)
   const clear=[-4,-2,0,2,4].every(k=>[.7,2.2,3.4].every(r=>{const u=o.w/2+r,X=o.x+o.dx*k-o.dz*u,Z=o.z+o.dz*k+o.dx*u;return !covered(X,Z,best.id,.2)&&!onZebra(X,Z,4)&&!outside(X,Z)&&!hits(X,Z,.2)&&!pit(X,Z,roads[best.id])}))
   if(clear)place={...o,id:best.id,s}
  }
  if(!place||stops.some(q=>hypot(q.x-place.x,q.z-place.z)<25))continue
  stops.push(place)
  const o=place,put=(k,r)=>{const u=o.w/2+r;return [o.x+o.dx*k-o.dz*u,o.z+o.dz*k+o.dx*u]}
  const [cx,cz]=put(0,2.4),y=surface(cx,cz)+.02
  set('shelter',cx,y,cz,facing(o))
  const [ax,az]=put(3,2.4)
  sign('map',ax-o.dx*.07,y+1.35,az-o.dz*.07,facing(o),1.1,1.7)
  const [sx,sz]=put(-4.4,.7),sy=surface(sx,sz)
  const flag=weak('sign',{x:sx,z:sz,y:sy+1.5,w:.12,h:3,d:.12},3.2)
  set('pole',sx,sy,sz,facing(o),1,flag);sign('bus',sx-o.dx*.05,sy+2.65,sz-o.dz*.05,facing(o),.62,.93,flag)
  putBin(...put(-3.7,2.9),{dx:-o.dx,dz:-o.dz})
  kit.solid(buildings,abs(o.dx)>abs(o.dz)?{x:cx-o.dz*.7,z:cz+o.dx*.7,y:y+1.2,w:5.8,h:2.5,d:.3,yaw:atan2(-o.dz,o.dx),parts:3}:{x:cx-o.dz*.7,z:cz+o.dx*.7,y:y+1.2,w:.3,h:2.5,d:5.8,yaw:atan2(o.dx,o.dz),parts:1})
  stand({x:ax,z:az,y:y+1.3,w:.5,h:2.6,d:.5})
  tiles.quad(put(-5.2,.26),put(4.2,.26),put(4.2,3.7),put(-5.2,3.7),PAVE)
 }
 const nearStop=(x,z,r)=>stops.some(o=>{const u=x-o.x,v=z-o.z;return abs(u*o.dx+v*o.dz)<5+r&&abs(-u*o.dz+v*o.dx)<o.w/2+4.5+r})

 // --- Signs, all from one picture of the facade texture.
 function paintSigns(p){
  const g=p.a
  p.wall(0,0,1,1,'#8b9094')
  const frame=(x,y,w,h,c,border)=>{g.fillStyle=border;g.fillRect(x,y,w,h);g.fillStyle=c;g.fillRect(x+w*.05,y+w*.05,w*.9,h-w*.1)}
  const shape=(q,c)=>{g.fillStyle=c;g.beginPath();q.forEach(v=>g.lineTo(...v));g.fill()}
  // Pedestrian crossing, plain blue as on Navoiy.
  frame(0,0,.34,.34,'#1450a5','#fff')
  shape([[.05,.05],[.29,.05],[.17,.285]],'#fff')
  g.fillStyle='#111';g.beginPath();g.arc(.172,.21,.014,0,7);g.fill()
  shape([[.155,.19],[.187,.19],[.195,.125],[.215,.07],[.2,.07],[.172,.12],[.14,.07],[.125,.07],[.158,.13]],'#111')
  // Bus stop.
  frame(.36,0,.22,.33,'#1450a5','#fff');g.fillStyle='#fff';g.fillRect(.385,.09,.17,.17)
  g.fillStyle='#111';g.fillRect(.4,.135,.14,.06);g.fillStyle='#fff';for(const x of [.408,.44,.472,.504])g.fillRect(x,.162,.026,.024)
  g.fillStyle='#111';for(const x of [.425,.512]){g.beginPath();g.arc(x,.134,.013,0,7);g.fill()}
  // Route map in the shelter.
  frame(.6,0,.22,.34,'#eef0ee','#fff')
  for(const [c,y] of [['#d33b35',.24],['#2c8a4b',.17],['#2d62b0',.1]]){g.strokeStyle=c;g.lineWidth=.008;g.beginPath();g.moveTo(.63,y);g.lineTo(.7,y+.03);g.lineTo(.79,y-.02);g.stroke()}
  g.fillStyle='#1f62ad';g.fillRect(.615,.29,.19,.03)
  // Round signs: keep right, and no stopping.
  const disc=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
  disc(.915,.085,.085,'#fff');disc(.915,.085,.074,'#1450a5')
  g.save();g.translate(.915,.085);g.rotate(-2.356);shape([[-.011,-.052],[.011,-.052],[.011,.01],[.034,.01],[0,.055],[-.034,.01],[-.011,.01]],'#fff');g.restore()
  disc(.915,.265,.085,'#d32a2a');disc(.915,.265,.062,'#1450a5')
  for(const k of [-1,1])shape([[.865,.265-k*.038],[.877,.265-k*.05],[.965,.265+k*.038],[.953,.265+k*.05]],'#d32a2a')
  ;['Alisher NAVOIY','FURQAT','Islom KARIMOV','OLMAZOR'].forEach((name,i)=>{
   const y=.38+i*.15
   shape([[0,y+.13],[1,y+.13],[1,y+.045],[.8,y+.035],[.65,y],[.35,y],[.2,y+.035],[0,y+.045]],'#fff')
   shape([[.012,y+.12],[.988,y+.12],[.988,y+.054],[.79,y+.045],[.64,y+.01],[.36,y+.01],[.21,y+.045],[.012,y+.054]],'#1c55b8')
   g.save();g.translate(.5,y);g.scale(.001,-.001);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle'
   g.font='700 62px Arial,sans-serif';g.fillText(name,0,-85);g.font='600 30px Arial,sans-serif';g.fillText('KO‘CHASI',0,-32);g.restore()
  })
 }
 // With `loose` it falls together with its post.
 function sign(name,x,y,z,yaw,w,h,loose){
  if(loose)loose.signs.push(b.apart(()=>plate(name,x,y,z,yaw,w,h)))
  else plate(name,x,y,z,yaw,w,h)
 }
 function plate(name,x,y,z,yaw,w,h){
  const at={cross:[0,0,.34,.34],bus:[.36,0,.58,.33],map:[.6,0,.82,.34],n0:[0,.38,1,.51],n1:[0,.53,1,.66],n2:[0,.68,1,.81],n3:[0,.83,1,.96]}[name]
  const l=b.wall(['signs'],1).layer,c=cos(yaw),s=sin(yaw),n=[s,0,c],P=(u,v,lift=0)=>[x+c*u*w/2+n[0]*lift,y+v*h/2,z-s*u*w/2+n[2]*lift]
  if(at){
   b.quad(P(-1,-1),P(1,-1),P(1,1),P(-1,1),{uv:[[at[0],at[1]],[at[2],at[1]],[at[2],at[3]],[at[0],at[3]]],layer:l})
   b.quad(P(1,-1),P(-1,-1),P(-1,1),P(1,1),{colour:0x9aa0a3})
   return
  }
  // Round signs are cut to shape; the main road sign is a yellow square on its corner.
  const corners=name==='main'?4:16,mid={keep:[.915,.085],stop:[.915,.265]}[name],spoke=i=>{const a=PI/2+i*2*PI/corners;return [cos(a),sin(a)]}
  function fan(k,lift,colour,back){
   for(let i=0;i+2<corners;i+=2){
    const q=[0,i+1,i+2,min(i+3,corners)].map(spoke).map(([u,v])=>[u*k,v*k])
    if(back)q.reverse()
    b.quad(...q.map(([u,v])=>P(u,v,lift)),{colour,uv:mid&&!back?q.map(([u,v])=>[mid[0]+u*.08,mid[1]+v*.08]):undefined,layer:mid&&!back?l:undefined,normals:Array(4).fill(back?[-s,0,-c]:n)})
   }
  }
  if(mid)fan(1,0)
  else{fan(1,0,0xf4f4f0);fan(.9,.004,0x1b1b1b);fan(.86,.008,0xf4f4f0);fan(.62,.012,0xf2ab12)}
  fan(1,0,0x9aa0a3,true)
 }
 // A post with signs one above the other, seen by the driver of o.
 function post(o,u,list,room=.3){
  const X=o.x-o.dz*u,Z=o.z+o.dx*u
  if(outside(X,Z)||covered(X,Z,-1,.3)||covered(X,Z,o.id,room)||onZebra(X,Z,2.2)||hits(X,Z,.3)||pitNear(X,Z,roads[o.id],.8))return false
  const y=surface(X,Z)
  const loose=weak('sign',{x:X,z:Z,y:y+1.5,w:.12,h:3,d:.12},3.2)
  set('pole',X,y,Z,facing(o),1,loose)
  list.forEach((name,i)=>sign(name,X-o.dx*.05,y+2.85-i*.78,Z-o.dz*.05,facing(o),name==='main'?.9:.7,name==='main'?.9:.7,loose))
  return true
 }
 // Name of the street that is crossed, on the pole of the light.
 const names=[/^(Alisher )?Navoiy/,/^(Furqat|Bunyodkor)/,/^Islom/,/^(Afrosiyob|Abay|Botir)/]
 for(const o of posts)if(o.pole){
  const own=names.findIndex(n=>n.test(roads[o.id].name||''))
  let other=-1
  near(o.x+o.dx*14,o.z+o.dz*14,(s,d,r)=>{const k=s.road?names.findIndex(n=>n.test(s.road.name||'')):-1;if(k>=0&&k!==own&&d<r+12)other=k;return false})
  const [x,z]=o.pole,y=surface(x,z)
  if(other>=0)sign('n'+other,x-o.dx*.14,y+4.3,z-o.dz*.14,facing(o),1.7,.23,o.loose)
  if(own>=0)sign('n'+own,x-o.dz*.14,y+4.62,z+o.dx*.14,atan2(-o.dz,o.dx),1.7,.23,o.loose)
 }
 // Crossing signs beside the zebras, and along the way the main road and no stopping signs.
 for(const street of streets)roads.forEach((road,id)=>{
  if(!ready(road,street))return
  // The tip between a slip road and its street is too narrow for a post.
  const room=street.islands?1.5:.3
  let was=false,last=-50,plain=20,n=0
  walk(road.p,1,(x,z,dx,dz,w,even,s)=>{
   if(here(road,x,z,dx,dz)!==street)return
   const on=onZebra(x,z,2),o=k=>({...at(road.p,clamp(s+k,0,lengthOf(road.p))),id})
   plain++
   if(on&&!was&&s-last>20){
    last=s
    const light=posts.find(p=>p.id===id&&p.pole&&abs(p.s-s)<16)
    if(light)sign('cross',light.pole[0]-dx*.14-dz*.5,surface(...light.pole)+3,light.pole[1]-dz*.14+dx*.5,facing({dx,dz}),.7,.7,light.loose)
    else{const q=o(-1);post(q,q.w/2+.7,['cross'],room)}
   }
   was=on
   if(plain>=95&&!on&&!nearStop(x-dz*(w/2+1),z+dx*(w/2+1),6)&&post(o(0),w/2+1.35,n%2?['stop']:['main','stop'].slice(road.kind==='main'?0:1),room)){plain=0;n++}
  })
 })

 // --- Greenery: trees with whitewashed trunks, pines and clipped hedges.
 const leafMap=picture(512,g=>{
  g.clearRect(0,0,512,512)
  const spot=(x,y,rx,ry,a,l)=>{g.fillStyle='rgb('+l+','+l+','+l+')';g.beginPath();g.ellipse(x,y,rx,ry,a,0,7);g.fill()}
  for(let i=0;i<620;i++){const a=random()*7,r=Math.pow(random(),.62)*(84+34*sin(a*5+1)*random());spot(128+r*cos(a),128+r*sin(a),7+random()*5,3.5+random()*2.5,random()*7,95+random()*160|0)}
  for(let i=0;i<380;i++){const t=random(),w=(1-t)*88+12;spot(384+(random()*2-1)*w,26+(1-t)*204,3,13+random()*9,(random()-.5)*1.6,115+random()*140|0)}
  // Lower half: dense leaves for hedges, and a white corner for bark.
  g.fillStyle='#777';g.fillRect(0,256,512,256)
  for(let i=0;i<5200;i++){
   // Leaves at the left edge go on at the right one, as hedges repeat the picture along their length.
   const x=random()*512,o=[288+random()*224,3+random()*3,2+random()*1.5,random()*7,85+random()*135|0]
   spot(x,...o);if(x<8)spot(x+512,...o);if(x>504)spot(x-512,...o)
  }
  g.fillStyle='#fff';g.fillRect(0,256,512,24)
 })
 const clock={value:0},plain=[.5,.475]
 const leaves=new T.MeshLambertMaterial({map:leafMap,vertexColors:true,alphaTest:.45,side:T.DoubleSide})
 leaves.onBeforeCompile=s=>{
  s.uniforms.clock=clock
  // Crowns are lit as round volumes, so both sides of a card share a normal.
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
  tashkentLoose.shader(s)
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float clock;attribute float bark;')
   // The tint of an instance is for its leaves only.
   .replace('#include <color_vertex>','#include <color_vertex>\nif(bark>.5)vColor=color;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\ntransformed.x+=.012*max(0.,position.y-.3)*sin(clock*1.2+(instanceMatrix[3].x+instanceMatrix[3].z)*.21+position.z*3.);\n#endif')
 }
 // Unit plant, 1 m high.
 function plant({trunk,limbs=[],masses,cards,size,needles,sides=6}){
  const out={position:[],normal:[],uv:[],colour:[],bark:[]}
  const put=(p,n,u,v,c,k)=>{out.position.push(...p);out.normal.push(...n);out.uv.push(u,v);out.colour.push(...c);out.bark.push(k)}
  const tube=(p,q,r0,r1,c)=>{
   for(let i=0;i<sides;i++){
    const e=[i,i+1].map(k=>[cos(k*2*PI/sides),0,sin(k*2*PI/sides)])
    for(const [k,t] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){const o=t?q:p,r=t?r1:r0;put([o[0]+e[k][0]*r,o[1],o[2]+e[k][2]*r],e[k],...plain,c,1)}
   }
  }
  const brown=[.15,.115,.09]
  if(trunk.white)tube([0,0,0],[0,trunk.white,0],trunk.r,trunk.r*.93,[.82,.82,.79])
  tube([0,trunk.white||0,0],[0,trunk.h,0],trunk.r*.93,trunk.r*.6,brown)
  for(const [x,y,z] of limbs)tube([0,trunk.h*.86,0],[x,y,z],trunk.r*.5,trunk.r*.2,brown)
  const middle=masses.reduce((s,m)=>s+m[1],0)/masses.length,low=min(...masses.map(m=>m[1]-m[4])),high=max(...masses.map(m=>m[1]+m[4]))
  for(const [x,y,z,r,h] of masses){
   const ico=new T.IcosahedronGeometry(1,0),v=(ico.index?ico.toNonIndexed():ico).attributes.position
   for(let i=0;i<v.count;i++){const n=[v.getX(i),v.getY(i),v.getZ(i)];const k=.6+.12*sin(n[0]*9+n[1]*7+n[2]*11+x*40);put([x+n[0]*r*k,y+n[1]*h*k,z+n[2]*r*k],n,.25+n[0]*.22+n[2]*.05,.2+n[1]*.17,[.6,.6,.6],0)}
  }
  for(let i=0;i<cards;i++){
   const [x,y,z,r,h]=masses[i%masses.length],n=floor(i/masses.length),v=.96-1.8*((n*.618+.31*(i%masses.length))%1),a=i*2.39996,q=Math.sqrt(max(0,1-v*v))
   const e=.68+random()*.24,p=[x+q*cos(a)*r*e,y+v*h*e,z+q*sin(a)*r*e],light=new T.Vector3(p[0]*2.4+q*cos(a)*.5+(random()-.5)*.4,(p[1]-middle)*2.2+v*.5,p[2]*2.4+q*sin(a)*.5+(random()-.5)*.4).normalize()
   // Light falls on the crown as a whole, but each card lies on its own mass of leaves, or it would stick out.
   const o=needles?light:new T.Vector3(q*cos(a),v,q*sin(a)).multiplyScalar(1.7).add(light).normalize()
   const u=new T.Vector3(-o.z,0,o.x)
   if(u.lengthSq()<.01)u.set(1,0,0)
   u.normalize()
   const w=new T.Vector3().crossVectors(u,o),k=size*(.8+random()*.4)
   if(w.y<0)w.negate()
   if(!needles){const t=random()*6.28,s=u.clone();u.multiplyScalar(cos(t)).addScaledVector(w,sin(t));w.multiplyScalar(cos(t)).addScaledVector(s,-sin(t))}
   const nn=[light.x*.85,light.y*.85+.3,light.z*.85],c=.74+.36*clamp((p[1]-low)/(high-low),0,1),u0=needles?.505:.005
   for(const [e,f] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])put([0,1,2].map(j=>p[j]+u.getComponent(j)*e*k+w.getComponent(j)*f*k-(needles||e===f?0:.6*k*o.getComponent(j))),nn,u0+(e+1)*.245,.505+(f+1)*.245,[c,c,c],0)
  }
  const g=new T.BufferGeometry()
  for(const [k,v,n] of [['position',out.position,3],['normal',out.normal,3],['uv',out.uv,2],['color',out.colour,3],['bark',out.bark,1]])g.setAttribute(k,new T.Float32BufferAttribute(v,n))
  return g
 }
 const few=small?.55:1
 const kinds={
  plane:{h:[10,14.5],r:.3,tones:[0x74984a,0x688c46,0x829f54,0x93a85a,0x5f8342],solid:.5,make:{trunk:{h:.42,r:.02,white:.1},limbs:[[.1,.58,.04],[-.1,.6,.07],[-.05,.56,-.1]],
   masses:[[.02,.84,-.02,.15,.15],[.15,.7,.06,.15,.13],[-.13,.73,.09,.16,.14],[-.09,.62,-.15,.15,.12],[.13,.56,-.12,.13,.1],[-.03,.53,.17,.14,.1],[.05,.68,-.04,.18,.16]],cards:96*few|0,size:.088}},
  young:{h:[4.5,6.5],r:.27,tones:[0x6b9440,0x5d8638,0x7d9c48],solid:.24,loose:'tree',make:{trunk:{h:.45,r:.014,white:.2},
   masses:[[0,.74,0,.22,.23],[.08,.58,.06,.17,.14],[-.09,.6,-.05,.17,.14]],cards:44*few|0,size:.115}},
  pine:{h:[7,10.5],r:.24,tones:[0x4f7a50,0x5b8757,0x446d48],solid:.42,make:{trunk:{h:.5,r:.017,white:.14},needles:true,
   masses:[[0,.3,0,.24,.13],[.03,.47,-.02,.22,.15],[-.03,.63,.02,.18,.15],[0,.78,0,.13,.14],[0,.9,0,.07,.1]],cards:64*few|0,size:.11}}
 }
 kinds.fir={...kinds.pine,h:[2.4,4.2],solid:.3,loose:'tree'}
 for(const q of Object.values(kinds))q.geometry=plant(q.make)
 const forest=new Map(),planted=new Map()
 function grow(kind,x,z){
  const q=kinds[kind],h=q.h[0]+random()*(q.h[1]-q.h[0]),r=h*q.r,i=floor(x/8),j=floor(z/8)
  for(let a=i-1;a<=i+1;a++)for(let c=j-1;c<=j+1;c++)if((planted.get(a*4096+c)||[]).some(t=>hypot(t.x-x,t.z-z)<min(6,(t.r+r)*.62)))return
  const k=i*4096+j,t={x,z,h,r,y:surface(x,z)-.05}
  if(!planted.has(k))planted.set(k,[])
  planted.get(k).push(t)
  const bed=floor(x/80)+','+floor(z/80)
  if(!forest.has(bed))forest.set(bed,{})
  ;(forest.get(bed)[kind]??=[]).push(t)
  const box={x,z,y:t.y+1.7,w:q.solid,h:3.6,d:q.solid}
  if(q.loose){t.loose=weak(q.loose,box,h);t.loose.crown=r}else stand(box)
 }
 const hedges={position:[],normal:[],uv:[],colour:[],bark:[]},pieces=[]
 // One clipped piece between two points, higher than the kerb.
 function hedge(p,q,h,w){
  const l=hypot(q[0]-p[0],q[1]-p[1]),fx=(q[0]-p[0])/l,fz=(q[1]-p[1])/l,n=[-fz,fx],c=.8+random()*.2,u=random()*.6,v=random()*.02,LEAF=3.6
  const P=(o,k,y)=>[o[0]+n[0]*k*w/2,surface(o[0],o[1])+y,o[1]+n[1]*k*w/2]
  const face=(a,b2,c2,d,m,long)=>{
   const uv=[[u,v],[u+l/LEAF,v],[u+l/LEAF,v+long],[u,v+long]],list=[a,b2,c2,d]
   for(const i of [0,1,2,0,2,3]){hedges.position.push(...list[i]);hedges.normal.push(...m);hedges.uv.push(...uv[i]);hedges.colour.push(.27*c,.42*c,.15*c);hedges.bark.push(0)}
  }
  pieces.push({p:P(p,0,0),q:P(q,0,0),n,l,h,w,u,v,c})
  face(P(p,1,0),P(q,1,0),P(q,.86,h),P(p,.86,h),[n[0],.3,n[1]],h/LEAF)
  face(P(q,-1,0),P(p,-1,0),P(p,-.86,h),P(q,-.86,h),[-n[0],.3,-n[1]],h/LEAF)
  face(P(p,.86,h),P(q,.86,h),P(q,-.86,h),P(p,-.86,h),[0,1,0],min(.41,.86*w/LEAF))
 }
 // Low kerb between the brick walk and the planting.
 const rim={position:[],normal:[]}
 function edging(p,q){
  const l=hypot(q[0]-p[0],q[1]-p[1]),n=[-(q[1]-p[1])/l,(q[0]-p[0])/l],P=(o,k,h)=>[o[0]+n[0]*k*.07,surface(o[0],o[1])+h,o[1]+n[1]*k*.07]
  for(const [m,list] of [[[n[0],0,n[1]],[P(p,1,0),P(q,1,0),P(q,1,.13),P(p,1,.13)]],[[-n[0],0,-n[1]],[P(q,-1,0),P(p,-1,0),P(p,-1,.13),P(q,-1,.13)]],[[0,1,0],[P(p,1,.13),P(q,1,.13),P(q,-1,.13),P(p,-1,.13)]]])
   for(const i of [0,1,2,0,2,3]){rim.position.push(...list[i]);rim.normal.push(...m)}
 }

 // --- Median: the strip on the driver's left, up to the carriageway that comes the other way.
 for(const id of [121]){
  const road=roads[id]
  let run=[]
  const finish=()=>{
   if(run.length>5)for(const [q,k] of [[run[0],1],[run.at(-1),-1]]){
    const o={dx:q.dx*k,dz:q.dz*k},[x,z]=q.p,y=surface(x,z)
    if(q.gap<1.5||hits(x,z,.6))continue
    const nose=weak('nose',{x,z,y:y+.6,w:.9,h:1.2,d:.9},2.5)
    set('nose',x,y,z,facing(o),1,nose);sign('keep',x-o.dx*.05,y+2.2,z-o.dz*.05,facing(o),.62,.62,nose)
   }
   run.forEach((q,i)=>{
    const r=run[i+1]
    if(!r)return
    lawn.quad(q.a,r.a,r.b,q.b,GRASS)
    if(i>1&&i<run.length-3&&min(q.gap,r.gap)>1.5)hedge(q.p,r.p,.55,min(q.gap-.7,r.gap-.7,1.5))
   })
   run=[]
  }
  walk(road.p,2.5,(x,z,dx,dz,w)=>{
   const e=u=>[x+dz*(w/2+u),z-dx*(w/2+u)]
   let gap=0
   while(gap<8&&!covered(...e(gap),id,0))gap+=.2
   const opposite=gap<8&&near(...e(gap+.4),(s,d,r,a)=>s.road&&s.id!==id&&s.road.kind==='main'&&d<r+.3&&cos(a-atan2(dz,dx))<-.7)
   const p=e(gap/2)
   if(!opposite||gap<1||outside(...p)||pit(...p,road)||onZebra(...p,3.6)||onPath(...p,.2))return finish()
   if(run.length&&hypot(p[0]-run.at(-1).p[0],p[1]-run.at(-1).p[1])>4)finish()
   run.push({p,gap,dx,dz,a:e(.26),b:e(gap-.26)})
  })
  finish()
 }

 // --- Lawn between the carriageways of one street, from the left kerb of each to the next road, or
 // to the wall of an open ramp.
 const during=(list,q,x,z)=>{const [s,u]=measure(q,x,z);return list?.find(([from,to,side])=>s>=from&&s<=to&&(!side||side*u>0))}
 function islands(street,road,id){
  let last=null
  walk(road.p,2,(x,z,dx,dz,w)=>{
   const e=u=>[x+dz*(w/2+u),z-dx*(w/2+u)]
   let gap=.3
   if(here(road,x,z,dx,dz)!==street||pit(x,z,road)){last=null;return}
   while(gap<45&&!covered(...e(gap),id,0)&&!pitNear(...e(gap),road,.4)&&!outside(...e(gap)))gap+=.3
   const now={e,gap:gap-.5,ok:gap>1.4&&gap<45&&!onZebra(...e(gap/2),3)}
   if(last?.ok&&now.ok&&abs(gap-.5-last.gap)<4&&hypot(e(0)[0]-last.e(0)[0],e(0)[1]-last.e(0)[1])<4){
    // In pieces, so that wide lawns bend with the ground.
    const n=Math.ceil(max(gap,last.gap)/3),at=(q,k)=>q.e(.26+(q.gap-.26)*k/n)
    const paved=gap<6&&during(street.concrete,street,x,z)
    for(let k=0;k<n;k++)(paved?tiles:lawn).quad(at(last,k),at(now,k),at(now,k+1),at(last,k+1),paved?CONCRETE:GRASS)
   }
   last=now
  })
 }
 // --- Verges, from the kerb outwards: brick walk, low kerb, hedge, lawn with old trees. A surveyed
 // walk close to the kerb takes the place of the brick, and the planting moves behind it.
 const inner=(e,road,id,street)=>{
  for(let u=.6;u<26;u+=.6){const q=e(u);if(pitNear(...q,road,.4)||near(...q,(s,d,r)=>s.road&&(s.road.kind==='main'||street.also?.test(s.road.name))&&s.id!==id&&d<r))return true}
  return false
 }
 function verges(street,road,id){
  let last=null,sinceBin=30
  walk(road.p,2,(x,z,dx,dz,w)=>{
   if(here(road,x,z,dx,dz)!==street){last=null;return}
   sinceBin+=2
   const e=u=>[x-dz*(w/2+u),z+dx*(w/2+u)]
   const open=u=>{const q=e(u);return !outside(...q)&&!pit(...q,road)&&!covered(...q,id,.35)&&!taken(...q)&&!onZebra(...q,3.4)}
   let room=0,from=Infinity,to=0
   if(open(.3))for(room=.5;room<(street.lawn||6.5)&&open(room+.5);)room+=.5
   for(let u=.3;u<room;u+=.25)if(onPath(...e(u),-.05)){if(from===Infinity)from=u;if(u-to<.6||!to)to=u}
   // Towards another carriageway there is only the lawn of the island.
   if(street.islands&&(inner(e,road,id,street)||during(street.bare,street,...e(1)))){last=null;return}
   const red=during(street.brick,street,...e(1))
   const behind=from<3.6,base=behind?to+.2:street.islands?.33:1.57,limit=behind?room:min(room,from)
   const slabs=during(street.paved,street,...e(1))
   const now={e,base,limit,room,from,red,slabs,ok:limit-base>=1.2&&!nearStop(...e(2),1)}
   if(last&&now.ok&&last.ok&&hypot(e(0)[0]-last.e(0)[0],e(0)[1]-last.e(0)[1])<4&&abs(base-last.base)<1.3){
    const strip=(layer,a,c,colour)=>layer.quad(last.e(a(last)),e(a(now)),e(c(now)),last.e(c(last)),colour)
    if(slabs){
     const n=Math.ceil(max(limit,last.limit)/3),at=k=>q=>.26+(q.limit-.26)*k/n
     if(slabs===last.slabs)for(let k=0;k<n;k++)strip(tiles,at(k),at(k+1),PAVE)
    }else if(street.islands){if(behind&&from>.8&&last.from>.8&&last.from<6.6)strip(lawn,()=>.26,q=>q.from,GRASS)}
    else if(!behind)strip(tiles,()=>.26,()=>1.5,BRICK)
    else if(from>.8&&last.from>.8&&last.from<6.6)strip(tiles,()=>.26,q=>q.from,BRICK)
    if(slabs);// the slabs are down already
    else if(red&&red===last.red&&min(limit,last.limit)>red[3]+1){
     strip(lawn,q=>q.base,()=>red[3],GRASS);strip(tiles,()=>red[3],q=>min(q.limit,red[4]),BRICK)
    }else if(street.lawn){
     // In pieces, like the lawn of the islands.
     const n=Math.ceil(max(limit-base,last.limit-last.base)/3),at=k=>q=>q.base+(q.limit-q.base)*k/n
     for(let k=0;k<n;k++)strip(lawn,at(k),at(k+1),GRASS)
    }else strip(lawn,q=>q.base,q=>min(q.limit,q.base+2.8),GRASS)
    if(!street.islands)edging(last.e(last.base),e(base))
    if(!street.islands&&!hits(...e(base+.5),.3))hedge(last.e(last.base+.5),e(base+.5),.45+random()*.12,.7)
    if(!street.islands&&!behind&&from>6.4&&room>=6)strip(tiles,()=>4.4,()=>6,PAVE)
   }
   last=now
   if(!now.ok)return
   if(sinceBin>=62){const q=e(street.lawn&&!behind?min(limit+.4,red?red[4]+.3:99):behind?to-.1:room>6?4.7:1.25);if(!hits(...q,.4)&&!covered(...q,-1,.4)&&!(street.islands&&bins.some(p=>hypot(p[0]-q[0],p[1]-q[1])<25))){sinceBin=0;putBin(...q,{dx,dz})}}
  })
 }
 // The surveyed trees. A trunk that would stand on a road or a walk moves away from the street.
 function rows(street){
  for(const [from,to,across,kind,depth=0,step={plane:8,fir:10}[kind]||6] of street.trees){
   const side=Math.sign(across),n=max(1,Math.round((to-from)/step))
   for(let row=0;row<=depth;row+=step)for(let i=0;i<n;i++){
    const s=from+(i+.5)*(to-from)/n+(random()-.5)*2,jitter=depth?(random()-.5)*3:(random()-.5)*.8
    for(let u=abs(across)-2+row+jitter,k=0;k<16;k++,u+=.5){
     const [x,z]=spot(street,s,side*u)
     if(outside(x,z)||pitNear(x,z,roads[0],kind==='plane'?1.2:2.8)||covered(x,z,-1,.9)||onZebra(x,z,3.4)||onPath(x,z,.5)||taken(x,z,.6)||hits(x,z,.8)||nearStop(x,z,.5)||posts.some(p=>p.pole&&hypot(p.pole[0]-x,p.pole[1]-z)<4))continue
     if(!small||random()<.5)grow(kind,x,z)
     break
    }
   }
  }
 }
 // Every bed of 80 m has two versions: swaying trees nearby, one still mesh of plain ones further away.
 const shade=new T.Color(),all=[]
 for(const street of streets){
  if(street.islands)roads.forEach((road,id)=>{if(ready(road,street))islands(street,road,id)})
  roads.forEach((road,id)=>{if(ready(road,street))verges(street,road,id)})
  rows(street)
  for(const q of Object.values(kinds))if(!q.plain){
   const m=q.make,wide=m.masses.length>4?[0,1,2,3].map(i=>m.masses[i].map((v,k)=>k>2?v*1.18:v)):m.masses
   q.plain=plant({...m,limbs:[],sides:3,masses:wide,cards:18,size:m.size*1.75}).attributes
  }
  // Size, turn and tint are drawn street by street, so a new street leaves the others as they were.
  for(const bed of forest.values())for(const [kind,list] of Object.entries(bed)){
   const tones=kinds[kind].tones
   for(const t of list)if(!t.tint){
    t.wide=t.h*(.92+random()*.16);t.turn=random()*6.28
    t.tint=shade.setHex(tones[random()*tones.length|0]).multiplyScalar(.9+random()*.25).clone();all.push(t)
   }
  }
 }

 // --- Hand everything to the renderer.
 lawn.done();tiles.done()
 const enamel=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),pose=new T.Object3D()
 tashkentCells(T,b.root,{position:[rim.position,3],normal:[rim.normal,3]},new T.MeshLambertMaterial({color:0xcfcac0}),{cell:165,far:240})
 for(const [name,q] of Object.entries(models)){
  if(!q.list.length)continue
  const g=new T.BufferGeometry(),m=tashkentLoose.keep(new T.InstancedMesh(g,enamel,q.list.length))
  for(const [k,v] of [['position',q.position],['normal',q.normal],['color',q.colour]])g.setAttribute(k,new T.Float32BufferAttribute(v,3))
  q.list.forEach(([x,y,z,yaw,wide,loose],i)=>{loose?.parts.push([m,i]);pose.position.set(x,y,z);pose.rotation.set(0,yaw,0);pose.scale.set(wide,1,1);pose.updateMatrix();m.setMatrixAt(i,pose.matrix)})
  m.name='Street '+name
  b.root.add(m)
 }
 tashkentCells(T,b.root,{position:[hedges.position,3],normal:[hedges.normal,3],uv:[hedges.uv,2],color:[hedges.colour,3],bark:[hedges.bark,1]},leaves,{cell:220,piece:18,placed:(i,mesh,from)=>{pieces[i].far=[mesh,from,18]}})
 b.root.add(tashkentLoose.hedgeRow(pieces,leaves,{SLOTS:small?80:240}))
 const point=new T.Vector3(),turned=new T.Matrix3()
 for(const bed of forest.values()){
  const close=new T.Group(),far={position:[],normal:[],uv:[],color:[],bark:[]},distant=[]
  for(const [kind,list] of Object.entries(bed)){
   const q=kinds[kind],p=q.plain,m=tashkentLoose.keep(new T.InstancedMesh(q.geometry,leaves,list.length))
   list.forEach((t,i)=>{
    if(t.loose){t.loose.parts.push([m,i]);distant.push([t.loose,far.position.length/3,p.position.count])}
    pose.position.set(t.x,t.y,t.z);pose.rotation.set(0,t.turn,0);pose.scale.set(t.wide,t.h,t.wide);pose.updateMatrix()
    shade.copy(t.tint);m.setMatrixAt(i,pose.matrix);m.setColorAt(i,shade)
    turned.getNormalMatrix(pose.matrix)
    for(let v=0;v<p.position.count;v++){
     const bark=p.bark.getX(v)
     far.position.push(...point.fromBufferAttribute(p.position,v).applyMatrix4(pose.matrix))
     far.normal.push(...point.fromBufferAttribute(p.normal,v).applyMatrix3(turned).normalize())
     far.uv.push(p.uv.getX(v),p.uv.getY(v));far.bark.push(bark)
     far.color.push(p.color.getX(v)*(bark?1:shade.r),p.color.getY(v)*(bark?1:shade.g),p.color.getZ(v)*(bark?1:shade.b))
    }
   })
   m.onBeforeRender=()=>{clock.value=performance.now()/1000}
   m.name='Street trees'
   close.add(m)
  }
  const g=new T.BufferGeometry()
  for(const [k,size] of [['position',3],['normal',3],['uv',2],['color',3],['bark',1]])g.setAttribute(k,new T.Float32BufferAttribute(far[k],size))
  const simple=new T.Mesh(g,leaves)
  for(const [loose,from,count] of distant)loose.far.push([simple,from,count])
  b.root.add(tashkentLevels(T,[[close,0],[simple,65]]))
 }
 // Soft shadows on the road, thrown away from the sun.
 if(all.length){
  const map=picture(64,h=>{
   h.clearRect(0,0,64,64)
   const f=h.createRadialGradient(32,32,4,32,32,31)
   f.addColorStop(0,'rgba(0,0,0,1)');f.addColorStop(.6,'rgba(0,0,0,.7)');f.addColorStop(1,'rgba(0,0,0,0)')
   h.fillStyle=f;h.fillRect(0,0,64,64)
  })
  const m=tashkentLoose.keep(new T.InstancedMesh(new T.PlaneGeometry(2,2).rotateX(-PI/2),new T.MeshBasicMaterial({map,color:0x0d1a10,transparent:true,opacity:.4,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),all.length))
  const X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3(),matrix=new T.Matrix4()
  all.forEach((t,i)=>{
   const x=t.x+.2*t.h,z=t.z+.55*t.h,e=t.r
   t.loose?.hidden.push([m,i])
   X.set(2*e,surface(x+e,z)-surface(x-e,z),0).normalize();Z.set(0,surface(x,z+e)-surface(x,z-e),2*e).normalize();Y.crossVectors(Z,X)
   m.setMatrixAt(i,matrix.makeBasis(X.multiplyScalar(e*1.05),Y,Z.multiplyScalar(e*1.4)).setPosition(x,surface(x,z)+.05,z))
  })
  m.renderOrder=1
  b.root.add(m)
 }
 // Lenses: 28 s green, the last three blinking, 3 s yellow, then red and red with yellow.
 if(lenses.length){
  const g=new T.CircleGeometry(1,12),m=new T.InstancedMesh(g,new T.ShaderMaterial({uniforms:{clock},
   vertexShader:'uniform float clock;attribute vec2 lamp;varying vec3 vColour;varying vec2 vUv2;void main(){float t=mod(clock+lamp.y,64.);float on=lamp.x<.5?step(31.,t):lamp.x<1.5?max(step(28.,t)*step(t,31.),step(62.,t)):step(t,28.)*(1.-step(25.,t)*step(.5,fract(t)));vec3 c=lamp.x<.5?vec3(1.,.03,.02):lamp.x<1.5?vec3(1.,.42,.01):vec3(.02,.9,.3);vColour=c*mix(.05,1.,on);vUv2=position.xy;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec3 vColour;varying vec2 vUv2;void main(){gl_FragColor=vec4(vColour*(1.2-.45*dot(vUv2,vUv2)),1.);\n#include <colorspace_fragment>\n}'}),lenses.length)
  const lamp=new Float32Array(lenses.length*2)
  tashkentLoose.keep(m)
  lenses.forEach(([x,y,z,yaw,kind,phase,r,loose],i)=>{
   loose?.parts.push([m,i,true])
   pose.position.set(x,y,z);pose.rotation.set(0,yaw,0);pose.scale.set(r,r,r);pose.updateMatrix()
   m.setMatrixAt(i,pose.matrix);lamp[2*i]=kind;lamp[2*i+1]=phase
  })
  g.setAttribute('lamp',new T.InstancedBufferAttribute(lamp,2))
  m.onBeforeRender=()=>{clock.value=performance.now()/1000}
  m.name='Traffic lights'
  b.root.add(m)
 }
 b.finish()
 if(typeof tashkentStreetDebug!=='undefined')tashkentStreetDebug.push(...all.map(t=>[t.x,t.z,t.r]))
 // Where the buses stop: tashkent-traffic.js.
 tashkentStreets.halts=stops.map(({x,z,id,s})=>({x,z,id,s}))
 return {signals:posts.filter(p=>p.pole).length,stops:stops.length,trees:all.length}
}
