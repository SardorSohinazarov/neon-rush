// Tashkent City Park: trees, bushes, lamps, benches, pavilions, bridges and the red walk round
// the lake. Outlines © OpenStreetMap contributors (ODbL). The planting follows aerial pictures:
// rows of round crowns along the walks, small conifers on the lawns, shrubs on the lake bank.
// Single trees are not surveyed.

// Worked out on first use, so the file may load before the map data.
let tashkentParkPlanned=null
function tashkentParkPlan(){
 if(tashkentParkPlanned)return tashkentParkPlanned
 const at=(x,z)=>tashkentData.paths.reduce((best,p)=>{
  const d=Math.min(...p.p.map(q=>Math.hypot(q[0]-x,q[1]-z)))
  return d<best.d?{d,p:p.p}:best
 },{d:Infinity}).p
 return tashkentParkPlanned={
  lake:tashkentData.water.find(p=>p.length===110),
  park:tashkentData.parks.find(p=>p.some(q=>q[0]<-150)),
  // Closed wide outlines are paved squares.
  squares:tashkentData.paths.filter(({p,w})=>w===6&&p[0][0]===p[p.length-1][0]&&p[0][1]===p[p.length-1][1]).map(q=>q.p)
   // The square in front of the planetarium, up to its doors.
   .concat([[[-83,212],[-72,214.4],[-70,221],[-28,222.5],[-22,218],[-28,207],[-36,205],[-39,192],[-50,188],[-61,190],[-60,203],[-73,201]]]),
  // The red walk, from its start at the west pavilion round the south and the east side.
  red:[[-100,65],[-90,74],[-66,95],[-56,101],[-44,104],[-17,115],[15,123],[45,131],[57,132.6],[80,131.6],[101,128],[125,119.5],[142,106],[154,88],[159,79],[165,68],[169,35],[169,24],[163,-7],[155,-28],[143,-51],[123,-81],[108,-100]],
  // Decks a car can cross: [from, to, width].
  roadDecks:[[[-92,72],[-64,97],10],[[119.7,-86],[146.3,-46],5.2]],
  walkDecks:[
   [[[-37,25],[-28,33],[-17,40],[-4,47],[5,49],[14,50],[26,50],[36,49],[47,47]],2.8],
   [[[41,36],[43,48]],2.6],[[[-60,38],[-50,41]],3],[[[137,-10],[125,3]],2.8],[[[136,33.7],[124,33.7]],6],
   [[[117,55.5],[111,53],[105,51],[95,53],[86,59],[80,68],[79,79],[81,84],[84,90]],3.2]
  ],
  islands:[[116,-49,2.4],[111,-15,1.7],[117,-12,2.1]],
  sails:[[8,-54,7],[14,-60,6],[104,78,7],[-78,146,7]],
  playgrounds:[[-125.5,-83,7],[-110,-95,8],[-111,-60,15],[-88,-48,7],[-30.5,-150,7],[-34.5,-100,11],[183,19,7],[181,-26,3],[178,-16,5],[193,-13,4],[186,-1.5,2.5],[-26.5,-122,6.5]],
  stage:[44.5,16],
  sign:[-126,-182.5],
  at
 }
}

// Flat colours laid over the lawns and walks, before the street markings.
function paintTashkentPark({layer,paving}){
 const {red,playgrounds}=tashkentParkPlan()
 const track=layer(paving,1.6,0x96665f)
 track.ribbon(red.map(q=>[...q,5]))
 track.ribbon([[-83,211.4,1.8],[-69,213.6,1.8],[-28,217.4,1.8]])
 track.done()
 for(const [colour,k,shift] of [[0xd98a3c,1,0],[0x3f86a8,.62,.18]]){
  const pad=layer(null,1,colour)
  for(const [x,z,r] of playgrounds){
   const c=[x+shift*r,z-shift*r],ring=Array.from({length:21},(_,i)=>{
    const a=i*Math.PI/10,q=r*k*(1+.12*Math.sin(3*a+x))
    return [c[0]+q*Math.cos(a),c[1]+q*Math.sin(a)]
   })
   for(let i=0;i<20;i++)pad.tri(c,ring[i],ring[i+1])
  }
  pad.done()
 }
}

// Trees on the open ground between the buildings, thicker in the yards of the houses. OSM has no
// single trees there, so their places are a guess; squares and surveyed street rows stay as they are.
function tashkentYards({random,inside,segment,free,grow,pick,thin,park}){
 const {bounds,roads,buildings:plots,parks}=tashkentData
 const wide=roads.filter(r=>r.kind==='main'||/^Botir/.test(r.name||'')).map(r=>r.p)
 // Squares that other files pave, as x from, to, z from, to.
 const bare=[[-660,-440,545,660],[555,660,-480,-360],[575,660,130,400]]
 const near=(lines,x,z,d)=>lines.some(p=>{for(let i=1;i<p.length;i++)if(segment(x,z,p[i-1],p[i])<d)return true;return false})
 const span=(p,k)=>[Math.min(...p.map(q=>q[k]))-24,Math.max(...p.map(q=>q[k]))+24]
 const walls=plots.map(({p})=>({p,x:span(p,0),z:span(p,1)}))
 for(let x=bounds.x0+8;x<bounds.x1-8;x+=8)for(let z=bounds.z0+8;z<bounds.z1-8;z+=8){
  const X=x+random()*7.3,Z=z+random()*7.3,roll=random()
  // Trees stand in loose groups with open ground between them.
  const group=.5+.5*Math.sin(X*.047+1.7*Math.sin(Z*.031))*Math.sin(Z*.052+1.3*Math.sin(X*.027))
  if(roll>.9*thin||bare.some(([a,b,c,d])=>X>a&&X<b&&Z>c&&Z<d)||inside(park,X,Z)||parks.some(p=>inside(p,X,Z)))continue
  const yard=walls.some(b=>X>b.x[0]&&X<b.x[1]&&Z>b.z[0]&&Z<b.z[1]&&near([b.p],X,Z,24))
  if(roll>(yard?.42+.43*group:.55*group*group)*thin||!free(X,Z,2.6)||near(wide,X,Z,27))continue
  grow(pick(yard?[['broad',.5],['round',.26],['spruce',.12],['plum',.07],['thuja',.05]]:[['broad',.55],['spruce',.25],['round',.2]]),X,Z)
 }
}

function buildTashkentPark({T,scene,kit,buildings,surface,small=false}){
 const plan=tashkentParkPlan(),{lake,park}=plan,level=surface(37,55)
 let seed=907
 const random=()=>(seed=seed*16807%2147483647)/2147483647
 const inside=(p,x,z)=>{
  let c=false
  for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c
  return c
 }
 const segment=(x,z,a,b)=>{
  const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)))
  return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)
 }
 // --- What planting has to keep clear of, in 20 m cells.
 const cells=new Map(),key=(i,j)=>i*4096+j
 function mark(a,b,r,kind){
  const lo=k=>Math.floor((Math.min(a[k],b[k])-r-4)/20),hi=k=>Math.floor((Math.max(a[k],b[k])+r+4)/20)
  for(let i=lo(0);i<=hi(0);i++)for(let j=lo(1);j<=hi(1);j++){
   const k=key(i,j)
   if(!cells.has(k))cells.set(k,[])
   cells.get(k).push({a,b,r,kind})
  }
 }
 const line=(p,r,kind)=>{for(let i=1;i<p.length;i++)mark(p[i-1],p[i],r,kind)}
 tashkentData.paths.forEach(p=>line(p.p,p.w/2,'path'))
 line(plan.red,2.5,'path')
 tashkentData.roads.forEach(r=>line(r.p,r.p[0][2]/2+1.2,'road'))
 tashkentData.water.forEach(p=>line(p,.6,'water'))
 tashkentData.buildings.forEach(b=>line(b.p,.8,'house'))
 plan.playgrounds.forEach(([x,z,r])=>mark([x,z],[x,z],r,'play'))
 plan.sails.forEach(([x,z])=>mark([x,z],[x,z],2,'play'))
 mark(plan.stage,plan.stage,25,'house')
 mark(plan.sign,plan.sign,9,'house')
 mark([garage.x,garage.z],[garage.x,garage.z],15,'house')
 const solidAreas=[...plan.squares,...tashkentData.water,...tashkentData.buildings.map(b=>b.p)]
 // Clear distance to the nearest path, road, shore or wall, up to about 4 m.
 function gap(x,z){
  let d=4
  for(const s of cells.get(key(Math.floor(x/20),Math.floor(z/20)))||[])d=Math.min(d,segment(x,z,s.a,s.b)-s.r)
  return d
 }
 const free=(x,z,r)=>gap(x,z)>=r&&!solidAreas.some(p=>inside(p,x,z))&&!buildings.some(b=>Math.hypot(b.x-x,b.z-z)<Math.min(b.w??22,b.d??22)/2+r)
 function along(p,step,visit){
  let left=step/2
  for(let i=1;i<p.length;i++){
   const dx=p[i][0]-p[i-1][0],dz=p[i][1]-p[i-1][1],l=Math.hypot(dx,dz)
   if(!l)continue
   while(left<l){visit(p[i-1][0]+dx*left/l,p[i-1][1]+dz*left/l,dx/l,dz/l);left+=step}
   left-=l
  }
 }

 // --- Foliage. One picture: a cluster of leaves, a spray of needles and a plain corner.
 const c=document.createElement('canvas'),g=c.getContext('2d')
 c.width=c.height=512
 const spot=(x,y,rx,ry,a,l)=>{g.fillStyle='rgb('+l+','+l+','+l+')';g.beginPath();g.ellipse(x,y,rx,ry,a,0,7);g.fill()}
 for(let i=0;i<330;i++){
  const a=random()*7,r=Math.sqrt(random())*104
  spot(128+r*Math.cos(a),128+r*Math.sin(a),12+random()*7,5+random()*4,random()*7,130+random()*125|0)
 }
 for(let i=0;i<420;i++){
  const t=random(),w=(1-t)*92+10
  spot(384+(random()*2-1)*w,26+(1-t)*204,3,13+random()*8,(random()-.5)*1.5,120+random()*135|0)
 }
 g.fillStyle='#fff';g.fillRect(0,256,512,256)
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const time={value:0}
 const leaves=new T.MeshLambertMaterial({map,vertexColors:true,alphaTest:.45,side:T.DoubleSide})
 leaves.onBeforeCompile=s=>{
  s.uniforms.time=time
  // Crowns are lit as one round volume, so both sides of a leaf card keep the same normal.
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
  tashkentLoose.shader(s)
  // Bark keeps its own colour; the instance tint is for the leaves.
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float time;')
   .replace('#include <color_vertex>','#include <color_vertex>\nif(color.r>color.b*1.4)vColor=color;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\n{float far=instanceMatrix[3].x+instanceMatrix[3].z;transformed.x+=.035*position.y*sin(time*1.3+far*.21+position.z*2.)*step(.25,position.y);}')
 }
 // Unit plants, 1 m high; instances scale them.
 function plant(cards,{trunk=0,core,shape,needles=false}){
  const position=[],normal=[],uv=[],colour=[]
  const put=(p,n,u,v,s)=>{position.push(...p);normal.push(...n);uv.push(u,v);colour.push(...(Array.isArray(s)?s:[s,s,s]))}
  const bark=[.135,.1,.08]
  if(trunk)for(let i=0;i<5;i++){
   const a=[i,i+1].map(k=>[Math.cos(k*Math.PI*.4),Math.sin(k*Math.PI*.4)]),r=.017
   const q=(k,y)=>[a[k][0]*r*(1.25-y*.6),y,a[k][1]*r*(1.25-y*.6)],n=k=>[a[k][0],0,a[k][1]]
   for(const [k,y] of [[0,0],[0,trunk],[1,trunk],[0,0],[1,trunk],[1,0]])put(q(k,y),n(k),.5,.2,bark)
  }
  // Dark inside of the crown, so it stays closed from far away.
  const middle=shape.y
  for(const part of [].concat(core)){
  const ico=part.index?part.toNonIndexed():part,v=ico.attributes.position
  for(let i=0;i<v.count;i++){
   const p=[v.getX(i),v.getY(i),v.getZ(i)],n=[p[0],(p[1]-middle)*.8,p[2]],l=Math.hypot(...n)||1
   put(p,n.map(q=>q/l),.5,.2,.3)
  }
  }
  for(let i=0;i<cards;i++){
   const {at,out,size,face=out}=shape.card(i/cards,i),light=new T.Vector3(...out).normalize(),o=new T.Vector3(...face).normalize()
   const side=new T.Vector3(-o.z,0,o.x)
   if(side.lengthSq()<.01)side.set(1,0,0)
   side.normalize()
   const up=new T.Vector3().crossVectors(side,o)
   if(up.y<0)up.negate()
   if(!needles){const a=random()*6.28,s=side.clone();side.multiplyScalar(Math.cos(a)).addScaledVector(up,Math.sin(a));up.multiplyScalar(Math.cos(a)).addScaledVector(s,-Math.sin(a))}
   const n=[light.x*.85,light.y*.85+.3,light.z*.85],shade=.62+.38*Math.max(0,Math.min(1,(at[1]-shape.low)/(shape.high-shape.low)))
   const u0=needles?.505:.005,p=(a,b)=>new T.Vector3(...at).addScaledVector(side,a*size).addScaledVector(up,b*size).addScaledVector(o,needles||a===b?0:-.5*size).toArray()
   for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])put(p(a,b),n,u0+(a+1)*.245,.505+(b+1)*.245,shade)
  }
  const geometry=new T.BufferGeometry()
  for(const [k,d,n] of [['position',position,3],['normal',normal,3],['uv',uv,2],['color',colour,3]])geometry.setAttribute(k,new T.Float32BufferAttribute(d,n))
  return geometry
 }
 const ball=(y,r,h,size)=>({y,low:y-h,high:y+h,card(t,i){
  const v=1-2*(t+.02),a=i*2.39996,s=Math.sqrt(Math.max(0,1-v*v)),out=[s*Math.cos(a),v,s*Math.sin(a)]
  return {at:[out[0]*r*.84,y+v*h*.84,out[2]*r*.84],out:[out[0]+(random()-.5)*.7,v+(random()-.5)*.7,out[2]+(random()-.5)*.7],size:size*(.85+random()*.3)}
 }})
 // Old trees: several uneven masses of leaves round the stem.
 const masses=[[0,.8,0,.2],[.17,.66,.05,.18],[-.12,.68,.13,.18],[-.1,.62,-.15,.17],[.1,.6,-.14,.16],[.03,.54,.17,.15]]
 const crown=size=>({y:.62,low:.42,high:1,card(t,i){
  const [x,y,z,r]=masses[i%masses.length],n=Math.floor(i/masses.length),v=.95-1.75*((n*.618+.31*(i%masses.length))%1),a=i*2.39996,q=Math.sqrt(Math.max(0,1-v*v)),o=[q*Math.cos(a),v,q*Math.sin(a)]
  const p=[x+o[0]*r*.85,y+v*r*.8,z+o[2]*r*.85]
  return {at:p,face:o.map((c,j)=>c*1.7+[p[0],p[1]-.6,p[2]][j]*2.2),out:[p[0]*2.2+o[0]*.5+(random()-.5)*.35,(p[1]-.6)*2.2+v*.5,p[2]*2.2+o[2]*.5+(random()-.5)*.35],size:size*(.8+random()*.4)}
 }})
 const cone=(low,r,size)=>({y:.45,low,high:1,card(t,i){
  const y=low+t*(.93-low),a=i*2.39996,w=r*(1-(y-low)/(1-low))
  return {at:[Math.cos(a)*w*.8,y,Math.sin(a)*w*.8],out:[Math.cos(a),.45,Math.sin(a)],size:size*(1.15-.6*t)}
 }})
 const blob=(y,r,h)=>new T.IcosahedronGeometry(1,1).scale(r*.72,h*.72,r*.72).translate(0,y,0)
 const k=small?.6:1
 // Plants far away: fewer, larger cards round a simpler core. The random sequence is kept, so
 // the planting itself does not depend on them.
 const distant=make=>{const s=seed,g=make();seed=s;return g}
 const rough=(y,r,h)=>new T.IcosahedronGeometry(1,0).scale(r*.8,h*.8,r*.8).translate(0,y,0)
 const FAR={
  round:distant(()=>plant(10,{trunk:.6,core:rough(.7,.27,.27),shape:ball(.7,.27,.26,.215)})),
  broad:distant(()=>plant(24,{trunk:.5,core:masses.map(([x,y,z,q])=>new T.OctahedronGeometry(q*.72,0).translate(x,y,z)),shape:crown(.165)})),
  plum:distant(()=>plant(11,{trunk:.5,core:rough(.68,.27,.27),shape:ball(.68,.29,.29,.22)})),
  spruce:distant(()=>plant(16,{trunk:.14,core:new T.ConeGeometry(.21,.86,5,1,true).translate(0,.52,0),shape:cone(.12,.29,.2),needles:true})),
  thuja:distant(()=>plant(9,{core:new T.IcosahedronGeometry(1,0).scale(.15,.5,.15).translate(0,.4,0),shape:ball(.42,.18,.52,.18)})),
  bush:distant(()=>plant(6,{core:rough(.42,.62,.5),shape:ball(.42,.68,.48,.52)}))
 }
 // height range, crown radius as a share of height, colours, collider width
 const kinds={
  round:{geometry:plant(26*k|0,{trunk:.6,core:blob(.7,.27,.27),shape:ball(.7,.29,.28,.15)}),h:[3.8,5.2],r:.3,tones:[0x93a84c,0x86a049,0xa3b055,0x7b9848],solid:.3,loose:'tree'},
  broad:{geometry:plant(66*k|0,{trunk:.5,core:masses.map(([x,y,z,q])=>new T.IcosahedronGeometry(q*.62,0).translate(x,y,z)),shape:crown(.115)}),h:[6.5,10],r:.34,tones:[0x557f33,0x4a7430,0x64893a,0x6f9440],solid:.42},
  plum:{geometry:plant(30*k|0,{trunk:.5,core:blob(.68,.27,.27),shape:ball(.68,.31,.31,.155)}),h:[3.6,4.8],r:.32,tones:[0x5d4145,0x523a42,0x694845],solid:.26,loose:'tree'},
  spruce:{geometry:plant(38*k|0,{trunk:.14,core:new T.ConeGeometry(.2,.86,7).translate(0,.52,0),shape:cone(.12,.3,.15),needles:true}),h:[3,6],r:.28,tones:[0x3f6a47,0x4a7550,0x57806a,0x39603c],solid:.34,loose:'tree'},
  thuja:{geometry:plant(22*k|0,{core:new T.IcosahedronGeometry(1,1).scale(.14,.5,.14).translate(0,.4,0),shape:ball(.42,.19,.54,.13)}),h:[2.2,3.6],r:.17,tones:[0x4c7a35,0x5d8a3a],solid:.4,loose:'shrub'},
  bush:{geometry:plant(13*k|0,{core:blob(.42,.62,.5),shape:ball(.42,.72,.52,.4)}),h:[.8,1.4],r:.7,tones:[0x5f8a35,0x4f7a30,0x7d963c,0x86684e,0x8a6262],solid:0,loose:'bush'}
 }
 for(const q of Object.values(kinds))q.list=[]
 const grown=new Map()
 function grow(kind,x,z,scale=1,y=null,solid=true){
  const q=kinds[kind],h=(q.h[0]+random()*(q.h[1]-q.h[0]))*scale,r=h*q.r
  // Crowns may touch, not grow through each other.
  const i=Math.floor(x/8),j=Math.floor(z/8)
  for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++)for(const t of grown.get(key(a,b))||[])if(Math.hypot(t.x-x,t.z-z)<(t.r+r)*.8)return false
  if(!grown.has(key(i,j)))grown.set(key(i,j),[])
  const tree={x,z,h,r,y:y??surface(x,z)-.05,flat:y!==null}
  grown.get(key(i,j)).push(tree);q.list.push(tree)
  if(solid&&q.solid){
   const box={x,z,y:tree.y+1.5,w:q.solid,h:3.4,d:q.solid}
   buildings.push(box)
   // The old broad trees stand like a wall.
   if(q.loose)tree.loose=tashkentLoose.item(q.loose,{x,y:tree.y,z,h,r:q.solid/2},box)
  }else if(solid&&q.loose)tree.loose=tashkentLoose.item(q.loose,{x,y:tree.y,z,h,r})
  if(tree.loose)tree.loose.crown=r
  return true
 }
 const pick=list=>{let r=random();for(const [name,p] of list)if((r-=p)<0)return name;return list[0][0]}
 const thin=small?.5:1

 // Trees on the islands of the lake.
 for(const [x,z] of plan.islands)grow('plum',x,z,.8,level+.75,false)
 // The red walk and the amphitheatre ring are lined on both sides.
 const row=(p,w,step,types,chance)=>along(p,step,(x,z,dx,dz)=>{for(const s of [-1,1]){
  const o=w/2+1.7+random()*.5,X=x-dz*o*s,Z=z+dx*o*s
  if(random()<chance*thin&&inside(park,X,Z)&&free(X,Z,1.15))grow(pick(types),X,Z)
 }})
 row(plan.red,5,7.5,[['round',.45],['broad',.3],['plum',.25]],.85)
 row(plan.at(72,10),2.6,5.5,[['round',.85],['plum',.15]],.95)
 // Shrubs with a few conifers on the bank.
 along(lake,2.3,(x,z,dx,dz)=>{
  for(const s of [-1,1]){
   const o=2+random()*1.6,X=x-dz*o*s,Z=z+dx*o*s
   if(inside(lake,X,Z)||random()>.62*thin||!free(X,Z,.75))continue
   grow(random()<.86?'bush':'thuja',X,Z)
  }
 })
 for(const p of tashkentData.paths){
  if(!p.p.some(q=>inside(park,q[0],q[1])))continue
  row(p.p,p.w,8.5,[['round',.42],['broad',.27],['plum',.11],['spruce',.12],['thuja',.08]],.55)
 }
 // Lawns: scattered conifers and older trees, thicker towards the streets.
 const box=[0,1].map(a=>[Math.min(...park.map(q=>q[a])),Math.max(...park.map(q=>q[a]))])
 for(let x=box[0][0];x<box[0][1];x+=9)for(let z=box[1][0];z<box[1][1];z+=9){
  const X=x+random()*9,Z=z+random()*9
  if(random()<.42*thin&&inside(park,X,Z)&&free(X,Z,2))grow(pick([['spruce',.4],['broad',.36],['round',.12],['thuja',.12]]),X,Z)
 }
 tashkentYards({random,inside,segment,free,grow,pick,thin,park})
 const pose=new T.Object3D(),tone=new T.Color()
 const beds=new Map()
 for(const [kind,q] of Object.entries(kinds))q.list.forEach(t=>{
  pose.position.set(t.x,t.y,t.z);pose.rotation.y=random()*6.28;pose.scale.set(t.h*(.92+random()*.16),t.h,t.h*(.92+random()*.16));pose.updateMatrix()
  const bed=Math.floor(t.x/80)+','+Math.floor(t.z/80)
  if(!beds.has(bed))beds.set(bed,{})
  ;(beds.get(bed)[kind]??=[]).push([pose.matrix.clone(),tone.setHex(q.tones[random()*q.tones.length|0]).multiplyScalar(.9+random()*.25).clone(),t.loose])
 })
 // Every bed of 80 m has two versions: moving plants nearby, one still mesh further away.
 const still=new T.MeshLambertMaterial({map,vertexColors:true,alphaTest:.45,side:T.DoubleSide})
 still.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')}
 const parks=new T.Group(),spin=new T.Matrix3(),v=new T.Vector3()
 parks.name='Park plants'
 for(const bed of beds.values()){
  const close=new T.Group(),out={position:[],normal:[],uv:[],color:[]},distant=[]
  for(const [kind,list] of Object.entries(bed)){
   const mesh=tashkentLoose.keep(new T.InstancedMesh(kinds[kind].geometry,leaves,list.length)),a=FAR[kind].attributes
   list.forEach(([m,colour,loose],i)=>{
    if(loose){loose.parts.push([mesh,i]);distant.push([loose,out.position.length/3,a.position.count])}
    mesh.setMatrixAt(i,m);mesh.setColorAt(i,colour)
    spin.getNormalMatrix(m)
    for(let j=0;j<a.position.count;j++){
     out.position.push(...v.fromBufferAttribute(a.position,j).applyMatrix4(m).toArray())
     out.normal.push(...v.fromBufferAttribute(a.normal,j).applyMatrix3(spin).normalize().toArray())
     out.uv.push(a.uv.getX(j),a.uv.getY(j))
     const r=a.color.getX(j),g=a.color.getY(j),b=a.color.getZ(j)
     if(r>b*1.4)out.color.push(r,g,b)
     else out.color.push(r*colour.r,g*colour.g,b*colour.b)
    }
   })
   mesh.onBeforeRender=()=>{time.value=performance.now()/1000}
   close.add(mesh)
  }
  const geometry=new T.BufferGeometry()
  for(const [name,size] of [['position',3],['normal',3],['uv',2],['color',3]])geometry.setAttribute(name,new T.Float32BufferAttribute(out[name],size))
  const simple=new T.Mesh(geometry,still)
  for(const [loose,from,count] of distant)loose.far.push([simple,from,count])
  parks.add(tashkentLevels(T,[[close,0],[simple,65]]))
 }
 scene.add(parks)
 pose.rotation.y=0

 // Soft shadows thrown away from the sun, lying on the slope.
 {
  const s=document.createElement('canvas'),h=s.getContext('2d')
  s.width=s.height=64
  const fade=h.createRadialGradient(32,32,4,32,32,31)
  fade.addColorStop(0,'rgba(0,0,0,1)');fade.addColorStop(.62,'rgba(0,0,0,.75)');fade.addColorStop(1,'rgba(0,0,0,0)')
  h.fillStyle=fade;h.fillRect(0,0,64,64)
  const all=Object.values(kinds).flatMap(q=>q.list).filter(t=>!t.flat)
  const quad=new T.PlaneGeometry(2,2).rotateX(-Math.PI/2)
  const mesh=tashkentLoose.keep(new T.InstancedMesh(quad,new T.MeshBasicMaterial({map:new T.CanvasTexture(s),color:0x0d1a10,transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),all.length))
  const X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3(),m=new T.Matrix4()
  all.forEach((t,i)=>{
   const x=t.x+.2*t.h,z=t.z+.6*t.h,e=t.r
   X.set(2*e,surface(x+e,z)-surface(x-e,z),0).normalize()
   Z.set(0,surface(x,z+e)-surface(x,z-e),2*e).normalize()
   Y.crossVectors(Z,X)
   m.makeBasis(X.multiplyScalar(t.r*1.1),Y,Z.multiplyScalar(t.r*1.45)).setPosition(x,surface(x,z)+.05,z)
   t.loose?.hidden.push([mesh,i])
   mesh.setMatrixAt(i,m)
  })
  mesh.renderOrder=1
  scene.add(mesh)
 }

 // --- Lamps, benches, bridges and stone work: turned boxes and rings.
 const boxes=[],put=(x,y,z,w,h,d,colour,turn=0,tilt=0)=>boxes.push([x,y,z,w,h,d,colour,turn,tilt])
 const rings=[],standing=[],METAL=0x3b4247,WOOD=0x6e5642,PALE=0xd5cfc4
 function lamp(x,z){
  const y=surface(x,z)
  const box={x,z,y:y+3.3,w:.2,h:6.6,d:.2}
  standing.push([tashkentLoose.item('park',{x,y,z,h:6.6,r:.1},box),boxes.length,rings.length])
  put(x,y+3.3,z,.17,6.6,.17,METAL)
  for(const h of [5.3,6.4])rings.push([x,y+h,z])
  buildings.push(box)
 }
 function bench(x,z,turn){
  const y=surface(x,z),c=Math.cos(turn),s=Math.sin(turn)
  put(x,y+.46,z,1.9,.08,.5,WOOD,turn)
  put(x-.27*s,y+.78,z-.27*c,1.9,.5,.07,WOOD,turn)
  for(const o of [-.75,.75])put(x+o*c,y+.23,z-o*s,.08,.46,.5,METAL,turn)
  buildings.push({x,z,y:y+.45,w:1.9,h:.95,d:.6,angle:turn})
 }
 const lit=[],near=(x,z,d)=>lit.some(q=>Math.hypot(q[0]-x,q[1]-z)<d)
 function furnish(p,w){
  let n=0
  along(p,13,(x,z,dx,dz)=>{
   n++
   const s=n&1?1:-1,o=w/2+.75,X=x-dz*o*s,Z=z+dx*o*s
   if(!inside(park,X,Z)||!free(X,Z,.4))return
   if([...grown.get(key(Math.floor(X/8),Math.floor(Z/8)))||[]].some(t=>Math.hypot(t.x-X,t.z-Z)<1))return
   if(n%2&&!near(X,Z,17)){lit.push([X,Z]);lamp(X,Z)}
   else if(n%4===0&&!near(X,Z,3))bench(X,Z,Math.atan2(-dz,dx)+(s>0?Math.PI:0))
  })
 }
 furnish(plan.red,5)
 for(const p of tashkentData.paths)if(p.p.length>5&&p.p.some(q=>inside(park,q[0],q[1])))furnish(p.p,p.w)

 // Bridges. Each is a strip with sloped ends; cars use the two wide ones.
 const TOP=.38,RAMP=4
 function strip(p,w,colour,ramped){
  let l=0
  for(let i=1;i<p.length;i++){
   const a=p[i-1],b=p[i],dx=b[0]-a[0],dz=b[1]-a[1],s=Math.hypot(dx,dz),turn=Math.atan2(-dz,dx),X=(a[0]+b[0])/2,Z=(a[1]+b[1])/2
   if(ramped){
    const flat=s-2*RAMP
    put(X,level+TOP-.2,Z,flat,.4,w,colour,turn)
    const tilt=Math.atan2(TOP,RAMP)
    for(const e of [-1,1]){
     const o=e*(flat/2+RAMP/2)
     put(X+dx/s*o,level+TOP/2-.1,Z+dz/s*o,Math.hypot(RAMP,TOP),.2,w,colour,turn,-e*tilt)
    }
   }else put(X,level+TOP-.15,Z,s+w*.18,.3,w,colour,turn)
   // Curved posts and a hand rail on both sides.
   const rail=ramped?s-2*RAMP:s
   for(const e of [-1,1]){
    const o=e*(w/2-.1),x=X-dz/s*o,z=Z+dx/s*o
    put(x,level+TOP+1.02,z,rail,.09,.16,WOOD,turn)
    put(x,level+TOP+.55,z,rail,.04,.04,METAL,turn)
    for(let q=(l%2)-rail/2+.2;q<rail/2;q+=2)put(x+dx/s*q,level+TOP+.5,z+dz/s*q,.07,1,.12,METAL,turn)
    if(ramped){
     const n=Math.ceil(rail/3)
     for(let k=0;k<n;k++){const q=(k+.5)/n*rail-rail/2;buildings.push({x:x+dx/s*q,z:z+dz/s*q,y:level+.6,w:rail/n,h:1.9,d:.25,angle:turn})}
    }
   }
   l+=s
  }
 }
 const decks=plan.roadDecks.map(([a,b,w])=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return {a,l,w,dx:(b[0]-a[0])/l,dz:(b[1]-a[1])/l}})
 plan.roadDecks.forEach(([a,b,w],i)=>strip([a,b],w,i?0x96665f:0xb0a797,true))
 plan.walkDecks.forEach(([p,w])=>strip(p,w,0x9c8468,false))
 function deckHeight(x,z){
  for(const d of decks){
   const X=x-d.a[0],Z=z-d.a[1],t=X*d.dx+Z*d.dz
   if(t>0&&t<d.l&&Math.abs(Z*d.dx-X*d.dz)<d.w/2)return TOP*Math.min(1,t/RAMP,(d.l-t)/RAMP)
  }
  return 0
 }
 // The lake wall opens where a wide bridge crosses it.
 for(const b of buildings.filter(b=>b.h===1.15&&b.d===.65)){
  const n=Math.max(1,Math.ceil(b.w/.8)),c=Math.cos(b.angle),s=Math.sin(b.angle),point=k=>[b.x+c*(k/n-.5)*b.w,b.z-s*(k/n-.5)*b.w]
  const wet=k=>deckHeight(...point(k+.5))>0
  if(!Array.from({length:n},(_,k)=>k).some(wet))continue
  buildings.splice(buildings.indexOf(b),1)
  for(let k=0;k<n;k++){
   if(wet(k))continue
   const from=k
   while(k<n&&!wet(k))k++
   const [x0,z0]=point(from),[x1,z1]=point(k)
   buildings.push({...b,x:(x0+x1)/2,z:(z0+z1)/2,w:(k-from)/n*b.w})
  }
 }

 // Stone rims of the islands.
 const discs=plan.islands.map(([x,z,r])=>[x,z,r])
 // Amphitheatre: six curved rows of pale stone facing the round stage.
 {
  const [X,Z]=plan.stage,y=surface(X,Z)
  discs.push([X,Z,8,y-.35])
  for(let i=0;i<6;i++){
   const r=10+i*2.2,n=18
   for(let j=0;j<n;j++){
    const a=Math.PI*(1.02+.96*(j+.5)/n),h=.45*(i+1)+.8
    put(X+r*Math.cos(a),y+h/2-.8,Z+r*Math.sin(a),r*Math.PI*.96/n+.3,h,2.25,i%2?0xd3ccbd:0xc8c0b0,-a-Math.PI/2)
   }
  }
  for(let j=0;j<9;j++){
   const a=Math.PI*(1.02+.96*(j+.5)/9),r=16
   buildings.push({x:X+r*Math.cos(a),z:Z+r*Math.sin(a),y:y+1,w:r*Math.PI*.96/9,h:4,d:14,angle:-a-Math.PI/2})
  }
 }
 // "Tashkent City" in metal letters on a granite plinth. Its place in the park is approximate.
 {
  const [x,z]=plan.sign,y=surface(x,z),turn=Math.PI+.09,s=document.createElement('canvas'),h=s.getContext('2d')
  s.width=1024;s.height=160
  h.fillStyle='#fff';h.textAlign='center';h.textBaseline='alphabetic'
  // Small capitals: only T and C are tall.
  const parts=[['T',150],['ASHKENT',108],['C',178],['ITY',108]].map(([t,q])=>{h.font='600 '+q+'px Georgia,serif';return [t,q,h.measureText(t).width||q*.7*t.length]})
  const wide=parts.reduce((a,q)=>a+q[2],0)
  h.textAlign='left';h.setTransform(1000/wide,0,0,1,12,134)
  let pen=0
  for(const [t,q,l] of parts){h.font='600 '+q+'px Georgia,serif';h.fillText(t,pen,0);pen+=l}
  const letters=new T.CanvasTexture(s);letters.colorSpace=T.SRGBColorSpace
  put(x,y+.3,z,12,.8,1.3,0x5b5f62,turn)
  for(let i=0;i<6;i++){
   const m=new T.Mesh(new T.PlaneGeometry(10.6,1.66),new T.MeshStandardMaterial({map:letters,color:i%5?0x73797d:0xcfd4d7,metalness:.6,roughness:.35,alphaTest:.5,side:T.DoubleSide}))
   const o=(i-2.5)*.06
   m.position.set(x+o*Math.sin(turn),y+1.4,z+o*Math.cos(turn));m.rotation.y=turn
   scene.add(m)
  }
  buildings.push({x,z,y:y+.8,w:12,h:2.6,d:1.3,angle:turn})
 }
 const cube=tashkentLoose.keep(new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),boxes.length))
 pose.rotation.order='YXZ'
 boxes.forEach(([x,y,z,w,h,d,colour,turn,tilt],i)=>{
  pose.position.set(x,y,z);pose.rotation.set(0,turn,tilt);pose.scale.set(w,h,d);pose.updateMatrix()
  cube.setMatrixAt(i,pose.matrix);cube.setColorAt(i,tone.setHex(colour))
 })
 cube.name='Park furniture'
 scene.add(cube)
 const hoop=tashkentLoose.keep(new T.InstancedMesh(new T.TorusGeometry(.5,.075,3,9).rotateX(Math.PI/2),new T.MeshLambertMaterial({color:0x6d757a,emissive:0x3b3626}),rings.length))
 for(const [lamp,b,r] of standing)lamp.parts.push([cube,b],[hoop,r],[hoop,r+1])
 rings.forEach(([x,y,z],i)=>hoop.setMatrixAt(i,new T.Matrix4().makeTranslation(x,y,z)))
 scene.add(hoop)
 const rim=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,28),new T.MeshLambertMaterial({color:0xcfc8ba}),discs.length)
 discs.forEach(([x,z,r,y],i)=>rim.setMatrixAt(i,new T.Matrix4().makeScale(r,.8,r).setPosition(x,y??level+.4,z)))
 scene.add(rim)

 // White sails: a sheet pulled down at two corners and up at the others.
 {
  const p=[],n=8
  for(const [x,z,r] of plan.sails){
   const y=surface(x,z),v=(i,j)=>{const a=i/n*2-1,b=j/n*2-1,q=1-.22*(1-b*b),w=1-.22*(1-a*a);return [x+a*r*q,y+3.9+1.5*a*b,z+b*r*w]}
   for(let i=0;i<n;i++)for(let j=0;j<n;j++)p.push(...v(i,j),...v(i,j+1),...v(i+1,j+1),...v(i,j),...v(i+1,j+1),...v(i+1,j))
  }
  const sheet=new T.BufferGeometry()
  sheet.setAttribute('position',new T.Float32BufferAttribute(p,3));sheet.computeVertexNormals()
  scene.add(new T.Mesh(sheet,new T.MeshLambertMaterial({color:0xf4f1ea,side:T.DoubleSide,emissive:0x3a3936})))
 }

 // --- Pavilions and cafes on their mapped outlines. The planetarium is a building of its own.
 {
  const styles={
   glass:{h:3.6,paint:()=>(p,w,h)=>{
    const n=Math.max(1,Math.round(w/1.6)),q=w/n
    for(let i=0;i<n;i++)p.glass(i*q,.3,q,h-.6,'#a9c6cb',.4,.05)
    for(let i=0;i<=n;i++)p.wall(i*q-.05,0,.1,h,'#4b4a47')
    p.wall(0,0,w,.3,'#6c675f');p.wall(0,h-.35,w,.35,'#4b4a47')
   }},
   wood:{h:3.4,paint:()=>(p,w,h)=>{
    p.wall(0,0,w,h,'#7a5a3e')
    for(let x=0;x<w;x+=.18)p.wall(x,0,.05,h,'#5b412c')
    if(w>2)p.glass(w*.18,.95,w*.64,1.5,'#b9cdd0',.35,0)
   }},
   stone:{h:3.6,paint:()=>(p,w,h)=>{
    p.wall(0,0,w,h,'#d8d0c2')
    const n=Math.max(1,Math.round(w/3.2)),q=w/n
    for(let i=0;i<n;i++)p.glass(i*q+q*.14,.35,q*.72,h-1,'#a3bdc4',.4,.1)
   }}
  }
  const hall=kit.building({name:'Park pavilions',x:0,y:0,z:0,yaw:0,styles})
  const area=p=>{let a=0;for(let i=1;i<p.length;i++)a+=p[i-1][0]*p[i][1]-p[i][0]*p[i-1][1];return a/2}
  for(const b of tashkentData.buildings){
   const m=b.p.slice(0,-1),cx=m.reduce((s,q)=>s+q[0],0)/m.length,cz=m.reduce((s,q)=>s+q[1],0)/m.length
   if(!inside(park,cx,cz)||Math.hypot(cx+50,cz-173)<32||b.h>20)continue
   // Outside on the right when walking along +area rings; walls need left to right from outside.
   const ring=area(b.p)>0?m.slice().reverse():m,size=Math.abs(area(b.p)),drum=size>500
   const ground=Math.min(...m.map(q=>surface(q[0],q[1]))),top=Math.max(...m.map(q=>surface(q[0],q[1])))+(drum?6.4:size>150?7.2:3.4)
   const style=drum?'stone':size>150?'glass':size>45?'stone':'wood',roof=drum?0x6a5c55:size>45?0xcac4ba:0x5a4636
   const n=ring.length,grow=o=>ring.map((q,i)=>{const l=Math.hypot(q[0]-cx,q[1]-cz)||1;return [q[0]+(q[0]-cx)/l*o,q[1]+(q[1]-cz)/l*o]})
   const eave=grow(drum?1.2:.7)
   for(let i=0;i<n;i++){
    const p=ring[i],q=ring[(i+1)%n],e=eave[i],f=eave[(i+1)%n],l=Math.hypot(q[0]-p[0],q[1]-p[1])
    if(l<.05)continue
    const w=hall.wall([style],Math.max(1,l)),v=y=>(y-(top-w.h*Math.round((top-ground)/w.h)))/w.h
    hall.quad([p[0],ground-.5,p[1]],[q[0],ground-.5,q[1]],[q[0],top,q[1]],[p[0],top,p[1]],{uv:[[0,v(ground-.5)],[w.n,v(ground-.5)],[w.n,v(top)],[0,v(top)]],layer:w.layer})
    hall.quad([e[0],top,e[1]],[f[0],top,f[1]],[f[0],top+.35,f[1]],[e[0],top+.35,e[1]],{colour:drum?0xe6e1d6:roof})
    hall.quad([q[0],top,q[1]],[f[0],top,f[1]],[e[0],top,e[1]],[p[0],top,p[1]],{colour:0x8d877c})
   }
   for(const [i,j,h] of T.ShapeUtils.triangulateShape(eave.map(q=>new T.Vector2(q[0],q[1])),[])){
    const t=[i,j,h].map(k=>[eave[k][0],top+.35,eave[k][1]])
    if((t[1][2]-t[0][2])*(t[2][0]-t[0][0])-(t[1][0]-t[0][0])*(t[2][2]-t[0][2])<0)t.reverse()
    hall.quad(t[0],t[1],t[2],t[2],{colour:roof})
   }
   if(drum){
    // White lantern in the middle of the round restaurant.
    const p=hall.rounded(4.6,4.6,4.5,cx,cz,5)
    hall.curve(p,top,top+2.2,null,0xe9e4da);hall.cap(p,top+2.2,0x4d4540)
   }
   // Solid box along the longest wall.
   let turn=0,most=0
   for(let i=0;i<n;i++){const p=ring[i],q=ring[(i+1)%n],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l>most){most=l;turn=Math.atan2(-(q[1]-p[1]),q[0]-p[0])}}
   const c=Math.cos(turn),s=Math.sin(turn),u=ring.map(q=>[q[0]*c-q[1]*s,q[0]*s+q[1]*c]),lim=k=>[Math.min(...u.map(q=>q[k])),Math.max(...u.map(q=>q[k]))]
   const [a0,a1]=lim(0),[b0,b1]=lim(1),A=(a0+a1)/2,B=(b0+b1)/2
   if(drum)for(const t of [0,.7854])kit.solid(buildings,{x:cx,z:cz,y:ground+3,w:(a1-a0)*.92,h:9,d:(b1-b0)*.42,yaw:t,parts:3}),kit.solid(buildings,{x:cx,z:cz,y:ground+3,w:(a1-a0)*.92,h:9,d:(b1-b0)*.42,yaw:t+Math.PI/2,parts:3})
   else kit.solid(buildings,{x:A*c+B*s,z:-A*s+B*c,y:ground+2.5,w:a1-a0,h:8,d:b1-b0,yaw:turn,parts:Math.max(1,Math.round((a1-a0)/8))})
  }
  hall.finish()
 }
 return {deckHeight,count:Object.fromEntries(Object.entries(kinds).map(([k,q])=>[k,q.list.length])),lamps:lit.length}
}
