// Rebuild tashkent-around.data.js, the real surroundings of the map: node build-around.cjs [saved-overpass.json|-] [tile.csv.gz]
// The tile fills quarters that OSM has not drawn. It holds outlines found on satellite pictures: Microsoft Global
// ML Building Footprints (ODbL), region Uzbekistan, quadkey 121322232, 69 MB, listed in
// https://minedbuildings.z5.web.core.windows.net/global-buildings/dataset-links.csv. Without it only OSM is used.
// Data © OpenStreetMap contributors, ODbL 1.0. Same axes as build-tashkent.cjs: metres, X east, Z south.
// Outlines are surveyed. Heights come from the tags; where there are none, from the closest similar
// building that has one, else from its kind and size. The last field of a building tells which.
const fs=require('fs')
const REACH=1500,INNER=660,area='(41.3028,69.2297,41.3306,69.2663)'
const query='[out:json][timeout:60];('+['way[building]','relation[building]','way[highway~"^(primary|secondary|tertiary|residential|unclassified|living_street)"]','way[natural=water]','relation[natural=water]','way[waterway~"^(canal|river)$"]','way[leisure=park]','way[landuse~"^(grass|forest)$"]'].map(k=>k+area+';').join('')+');out tags geom;'
const point=p=>[(p.lon-69.248)*83640,190-(p.lat-41.315)*111100]
const {abs,hypot,min,max,round}=Math
async function load(){
 if(process.argv[2]&&process.argv[2]!=='-')return JSON.parse(fs.readFileSync(process.argv[2],'utf8'))
 for(const host of ['overpass-api.de','overpass.kumi.systems','maps.mail.ru/osm/tools/overpass'])try{
  const r=await fetch('https://'+host+'/api/interpreter',{method:'POST',signal:AbortSignal.timeout(70000),
   headers:{'User-Agent':'osm-map-build/1.0','Content-Type':'application/x-www-form-urlencoded'},body:'data='+encodeURIComponent(query)})
  if(r.ok)return await r.json()
 }catch{}
 throw Error('No Overpass server answered')
}
const size=p=>abs(p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0)/2)
const middle=p=>[0,1].map(k=>p.reduce((s,q)=>s+q[k],0)/p.length)
// Drops the closing point and points that lie on a straight wall.
function outline(g){
 let p=g.map(point)
 if(p.length<4||hypot(p[0][0]-p.at(-1)[0],p[0][1]-p.at(-1)[1])>.1)return null
 p.pop()
 for(let i=0;i<p.length&&p.length>3;){
  const a=p[(i+p.length-1)%p.length],b=p[i],c=p[(i+1)%p.length],l=hypot(c[0]-a[0],c[1]-a[1])
  if(l<.01||abs((c[0]-a[0])*(b[1]-a[1])-(c[1]-a[1])*(b[0]-a[0]))/l<.35)p.splice(i,1)
  else i++
 }
 return p
}
// Outlines of the tile near the map, one GeoJSON feature a line.
async function detected(){
 if(!process.argv[3])return []
 const out=[],lines=require('readline').createInterface({input:fs.createReadStream(process.argv[3]).pipe(require('zlib').createGunzip())})
 for await(const l of lines){
  const at=l.indexOf('[[['),lon=+l.slice(at+3,at+12)
  if(lon<69.228||lon>69.268)continue
  const f=JSON.parse(l),p=outline(f.geometry.coordinates[0].map(([lon,lat])=>({lon,lat})))
  if(p&&p.every(q=>max(abs(q[0]),abs(q[1]))<REACH+60))out.push({p,h:f.properties.height>0?f.properties.height:0})
 }
 return out
}
const inside=(p,x,z)=>{
 let c=false
 for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c
 return c
}
const span=p=>[0,1].flatMap(k=>[min(...p.map(q=>q[k])),max(...p.map(q=>q[k]))])
// Share of an outline that lies on another one, from points two metres apart.
function shared(p,q){
 const [a,b,c,d]=span(p),[e,f,g,h]=span(q)
 if(a>f||b<e||c>h||d<g)return 0
 let n=0,on=0
 for(let x=a+.5;x<b;x+=2)for(let z=c+.5;z<d;z+=2)if(inside(p,x,z)){n++;if(inside(q,x,z))on++}
 return n?on/n:0
}
const rings=e=>(e.geometry?[e.geometry]:(e.members||[]).filter(m=>m.role==='outer'&&m.geometry).map(m=>m.geometry)).map(outline).filter(Boolean)
const flat=p=>p.flatMap(q=>q.map(v=>round(v*2)))
Promise.all([load(),detected()]).then(([{elements},found])=>{
 const houses=[],roads=[],water=[],green=[]
 for(const e of elements){
  const t=e.tags||{}
  if(t.building){
   if(/^(roof|construction|ruins|no)$/.test(t.building))continue
   for(const p of rings(e)){
    const a=size(p),[x,z]=middle(p)
    if(a<25||max(abs(x),abs(z))>REACH)continue
    const touches=p.some(q=>max(abs(q[0]),abs(q[1]))<INNER)
    const length=p.reduce((s,q,i)=>s+hypot(q[0]-p[(i+1)%p.length][0],q[1]-p[(i+1)%p.length][1]),0)
    houses.push({p,a,x,z,r:hypot(...[0,1].map(k=>max(...p.map(q=>abs(q[k]-[x,z][k]))))),inside:touches,type:t.building,narrow:4*a/length,h:parseFloat(t.height)||0,levels:+t['building:levels']||0})
   }
  }else if(t.highway){
   if(t.tunnel&&t.tunnel!=='no')continue
   const link=/_link$/.test(t.highway),big=/^(primary|secondary|tertiary)/.test(t.highway)
   const w=(+t.lanes||(link?1:big&&t.oneway==='yes'?3:2))*3.4+.6
   // Only what lies outside the map; the lines start a little inside, below the streets drawn there.
   let run=null
   const line=e.geometry.map(point),fine=[line[0]]
   for(let i=1;i<line.length;i++){const [a,b]=[line[i-1],line[i]],n=Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/25);for(let k=1;k<=n;k++)fine.push(a.map((v,j)=>v+(b[j]-v)*k/n))}
   for(const [i,q] of fine.entries()){
    const m=max(abs(q[0]),abs(q[1]))
    if(m<INNER-2||m>REACH){run=null;continue}
    if(!run){roads.push(run={w,big,p:[]});const b=fine[i-1];if(b&&max(abs(b[0]),abs(b[1]))<INNER)run.p.push(b)}
    run.p.push(q)
   }
  }else if(t.waterway)water.push({line:true,p:e.geometry.map(point)})
  else for(const p of rings(e)){
   if(size(p)<(t.natural==='water'?60:250)||p.every(q=>max(abs(q[0]),abs(q[1]))<INNER+5)||middle(p).some(v=>abs(v)>REACH))continue
   ;(t.natural==='water'?water:green).push({p})
  }
 }
 // Only where OSM has nothing: no building, street or water below, and wholly outside the map.
 const surveyed=houses.length,drop={small:0,map:0,building:0,street:0}
 for(const {p,h} of found){
  const a=size(p),[x,z]=middle(p),reach=hypot(...[0,1].map(k=>max(...p.map(q=>abs(q[k]-[x,z][k])))))
  if(a<30||max(abs(x),abs(z))>REACH){drop.small++;continue}
  if(p.some(q=>max(abs(q[0]),abs(q[1]))<INNER+3)){drop.map++;continue}
  if(houses.some(b=>hypot(b.x-x,b.z-z)<reach+b.r&&(shared(p,b.p)>.08||shared(b.p,p)>.08))){drop.building++;continue}
  const crossed=(line,w)=>line.some((q,i)=>{
   if(!i)return false
   const o=line[i-1],dx=q[0]-o[0],dz=q[1]-o[1],l=dx*dx+dz*dz||1
   const gap=(u,v)=>{const t=max(0,min(1,((u-o[0])*dx+(v-o[1])*dz)/l));return hypot(u-o[0]-t*dx,v-o[1]-t*dz)}
   return gap(x,z)<reach+w&&(p.some(c=>gap(...c)<w)||inside(p,...q)||inside(p,(o[0]+q[0])/2,(o[1]+q[1])/2))
  })
  if(roads.some(r=>crossed(r.p,r.w/2+.5))||water.some(q=>q.line?crossed(q.p,5):shared(p,q.p)>.05)){drop.street++;continue}
  const length=p.reduce((s,q,i)=>s+hypot(q[0]-p[(i+1)%p.length][0],q[1]-p[(i+1)%p.length][1]),0)
  houses.push({p,a,x,z,r:reach,inside:false,type:'yes',narrow:4*a/length,h,levels:0,found:true})
 }
 console.log('detected',found.length,'added',houses.length-surveyed,'left out',JSON.stringify(drop))
 const known=houses.filter(b=>!b.found&&(b.h||b.levels)),floors=b=>b.levels||max(1,round(b.h/3.2)),count=[0,0,0,0]
 const out=houses.map(b=>{
  let n=floors(b),from=b.found?3:0
  if(!b.h&&!b.levels){
   const like=known.filter(k=>k.a>b.a*.62&&k.a<b.a*1.6&&k.narrow>b.narrow*.75&&k.narrow<b.narrow*1.33).map(k=>[hypot(k.x-b.x,k.z-b.z),k]).filter(k=>k[0]<160).sort((p,q)=>p[0]-q[0])[0]
   if(/^(garages?|service|shed|kiosk|industrial|detached)$/.test(b.type)){n=1;from=2}
   else if(like&&b.type!=='house'){n=b.found?min(5,floors(like[1])):floors(like[1]);from=1} // no guessed towers on satellite outlines
   // Old quarters are one floor high; long narrow blocks of flats mostly four.
   else{from=2;n=b.type==='house'||b.a<230?1:b.type==='apartments'?(b.a>380?4:3):/^(school|kindergarten)$/.test(b.type)?(b.a>600?3:2):b.a<450?2:b.narrow>9&&b.narrow<17&&b.a>520?4:b.a<1500?2:3}
  }
  count[from]++
  const h=b.h||n*(n<3?3.4:3.1)+(n<3?.3:1)
  const kind=n<3&&b.a<420?0:/^(apartments|residential)$/.test(b.type)||n>2&&b.narrow<18?1:2
  return [round(h*10),kind,b.inside?1:0,flat(b.p),from,...(b.found?[1]:[])]
 })
 const data={reach:REACH,buildings:out,roads:roads.filter(r=>r.p.length>1).map(r=>[r.w,r.big?1:0,flat(r.p)]),water:water.map(q=>[q.line?1:0,flat(q.p)]),green:green.map(q=>flat(q.p))}
 fs.writeFileSync(__dirname+'/tashkent-around.data.js','// Data © OpenStreetMap contributors, ODbL 1.0 (https://www.openstreetmap.org/copyright). Built by build-around.cjs.\n// Buildings whose list ends in an extra 1: Microsoft Global ML Building Footprints, ODbL 1.0.\n// Coordinates are half metres. Buildings: height in decimetres, kind (0 house, 1 flats, 2 other), touches the map, outline, height from (0 tag, 1 neighbour, 2 size, 3 satellite).\nconst tashkentAround='+JSON.stringify(data)+'\n')
 console.log('buildings',out.length,'inside',out.filter(b=>b[2]).length,'height from tag/neighbour/size/satellite',count.join('/'),'roads',data.roads.length,'water',water.length,'green',green.length,(fs.statSync(__dirname+'/tashkent-around.data.js').size/1e3|0)+' kB')
}).catch(e=>{console.error(e.message);process.exitCode=1})
