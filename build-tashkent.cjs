// Rebuild tashkent.data.js from OpenStreetMap: node build-tashkent.cjs [saved-overpass.json saved-srtm.json]
// Data © OpenStreetMap contributors, ODbL 1.0. Metres, X east, Z south.
// Elevation: NASA SRTM 30 m, public domain, through opentopodata.org.
const fs=require('fs')
const area='(41.3095,69.2405,41.3225,69.2555)'
const query='[out:json][timeout:90];('+['way[highway]','way[building]','relation[building]','way[natural=water]','way[leisure=park]'].map(k=>k+area+';').join('')+');out tags geom;'
const bounds={x0:-660,x1:660,z0:-660,z1:660}
const point=p=>[(p.lon-69.248)*83640,190-(p.lat-41.315)*111100]
const round=n=>Math.round(n*10)/10
const main=/^(primary|secondary|tertiary)/,street=/^(residential|unclassified|living_street)/
const lane=3.4,key=p=>p[0].toFixed(1)+','+p[1].toFixed(1)
async function load(){
 if(process.argv[2])return JSON.parse(fs.readFileSync(process.argv[2],'utf8'))
 const r=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',
  headers:{'User-Agent':'osm-map-build/1.0','Content-Type':'application/x-www-form-urlencoded'},body:'data='+encodeURIComponent(query)})
 if(!r.ok)throw Error('Overpass '+r.status)
 return r.json()
}
// Split a line where it leaves the map.
function clip(line){
 const runs=[];let run=null
 const {x0,x1,z0,z1}=bounds
 for(let i=1;i<line.length;i++){
  const [a,b]=[line[i-1],line[i]],d=[b[0]-a[0],b[1]-a[1]]
  let s=0,e=1
  for(const [p,q] of [[-d[0],a[0]-x0],[d[0],x1-a[0]],[-d[1],a[1]-z0],[d[1],z1-a[1]]]){
   if(p===0){if(q<0)s=2}
   else if(p<0)s=Math.max(s,q/p)
   else e=Math.min(e,q/p)
  }
  if(s>=e){run=null;continue}
  const at=t=>a.map((n,k)=>n+(b[k]-n)*t).concat(a.slice(2))
  if(s>0||!run)runs.push(run=[at(s)])
  run.push(e<1?at(e):b)
  if(e<1)run=null
 }
 return runs
}
function lanes(t){
 if(+t.lanes)return +t.lanes
 if(/_link$/.test(t.highway))return 1
 return main.test(t.highway)&&t.oneway==='yes'?3:2
}
const heading=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])
const bend=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))
// Join OSM fragments of one street so width and markings run on unbroken.
function join(list){
 for(let again=true;again;){
  again=false
  const starts=new Map()
  for(const r of list)if(r.p.length){const k=key(r.p[0]);if(!starts.has(k))starts.set(k,[]);starts.get(k).push(r)}
  for(const a of list){
   if(!a.p.length)continue
   const end=a.p.at(-1),out=heading(a.p.at(-2),end)
   let best=null,turn=.6
   for(const b of starts.get(key(end))||[]){
    if(b===a||!b.p.length||b.kind!==a.kind||b.oneway!==a.oneway)continue
    const t=bend(out,heading(b.p[0],b.p[1]))+(a.name===b.name?0:.25)
    if(t<turn){best=b;turn=t}
   }
   if(best){a.deep|=best.deep;a.p.push(...best.p.slice(1));a.p[a.p.length-best.p.length][2]=Math.max(end[2],best.p[0][2]);best.p=[];again=true}
  }
 }
 return list.filter(r=>r.p.length)
}
// Lanes begin or end within 20 m of the wider end, not along a whole segment.
function taper(p){
 const out=[p[0]]
 for(let i=1;i<p.length;i++){
  const a=p[i-1],b=p[i],len=Math.hypot(b[0]-a[0],b[1]-a[1])
  if(a[2]!==b[2]&&len>30){
   const t=a[2]>b[2]?20/len:1-20/len
   out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,Math.min(a[2],b[2])])
  }
  out.push(b)
 }
 return out
}
// Round every corner with a short quadratic curve.
function curve(p){
 const out=[p[0]]
 for(let i=1;i<p.length-1;i++){
  const [a,b,c]=[p[i-1],p[i],p[i+1]],la=Math.hypot(b[0]-a[0],b[1]-a[1]),lc=Math.hypot(c[0]-b[0],c[1]-b[1])
  if(la<.05||lc<.05)continue
  const angle=bend(heading(a,b),heading(b,c))
  if(angle<.02){out.push(b);continue}
  const d=Math.min(la*.45,lc*.45,14),n=Math.max(1,Math.min(6,Math.ceil(angle/.12)))
  const s=b.map((v,k)=>k<2?v+(a[k]-v)*d/la:v),e=b.map((v,k)=>k<2?v+(c[k]-v)*d/lc:v)
  for(let j=0;j<=n;j++){const t=j/n;out.push(b.map((v,k)=>k<2?s[k]*(1-t)**2+2*v*t*(1-t)+e[k]*t*t:v))}
 }
 out.push(p.at(-1))
 return out
}
const cells=49,spacing=30,edge=-720
async function heights(){
 if(process.argv[3])return JSON.parse(fs.readFileSync(process.argv[3],'utf8'))
 const points=[],out=[]
 for(let j=0;j<cells;j++)for(let i=0;i<cells;i++)
  points.push((41.315+(190-edge-spacing*j)/111100).toFixed(6)+','+(69.248+(edge+spacing*i)/83640).toFixed(6))
 for(let k=0;k<points.length;k+=100){
  const r=await fetch('https://api.opentopodata.org/v1/srtm30m?interpolation=bilinear&locations='+points.slice(k,k+100).join('|'))
  if(!r.ok)throw Error('Elevation '+r.status)
  out.push(...(await r.json()).results.map(p=>p.elevation))
  await new Promise(f=>setTimeout(f,1100))
 }
 return out
}
// The radar also saw roofs and trees. Fit a local plane around every point and
// trust high outliers least, which leaves the ground.
function ground(raw){
 const reach=8,out=[]
 for(let j=0;j<cells;j++)for(let i=0;i<cells;i++){
  let fit=[0,0,0]
  for(let pass=0;pass<5;pass++){
   const m=[0,0,0,0,0,0],v=[0,0,0]
   for(let b=Math.max(0,j-reach);b<=Math.min(cells-1,j+reach);b++)for(let a=Math.max(0,i-reach);a<=Math.min(cells-1,i+reach);a++){
    const x=a-i,z=b-j,h=raw[b*cells+a],e=h-(fit[0]+fit[1]*x+fit[2]*z)
    const w=Math.exp(-(x*x+z*z)/24.5)*(pass?1/(1+(e/(e>0?1.2:3))**2):1)
    m[0]+=w;m[1]+=w*x;m[2]+=w*z;m[3]+=w*x*x;m[4]+=w*x*z;m[5]+=w*z*z
    v[0]+=w*h;v[1]+=w*h*x;v[2]+=w*h*z
   }
   const [A,B,C,D,E,F]=m,det=A*(D*F-E*E)-B*(B*F-E*C)+C*(B*E-D*C)
   fit=[(v[0]*(D*F-E*E)-B*(v[1]*F-E*v[2])+C*(v[1]*E-D*v[2]))/det,
    (A*(v[1]*F-v[2]*E)-v[0]*(B*F-E*C)+C*(B*v[2]-v[1]*C))/det,
    (A*(D*v[2]-E*v[1])-B*(B*v[2]-v[1]*C)+v[0]*(B*E-D*C))/det]
  }
  out.push(Math.round(fit[0]*100)/100)
 }
 return out
}
Promise.all([load(),heights()]).then(([{elements},raw])=>{
 const roads=[],paths=[],crossings=[],water=[],parks=[],buildings=[]
 const ring=g=>g.map(point).map(p=>p.map(round))
 const within=p=>p.some(([x,z])=>x>bounds.x0&&x<bounds.x1&&z>bounds.z0&&z<bounds.z1)
 for(const e of elements){
  const t=e.tags||{},hw=t.highway
  if(hw){
   const line=e.geometry.map(point),car=main.test(hw)||street.test(hw)
   // Furqat's underpasses are kept: deep is 1 for Navoiy, 2 for Islom Karimov; minor tunnels are left out.
   if(!car&&t.tunnel&&t.tunnel!=='no')continue
   if(car||hw==='service'){
    const n=lanes(t),w=hw==='service'?5:hw==='living_street'?5.5:n*lane+.6
    const kind=main.test(hw)?'main':hw==='service'?'service':'street'
    for(const p of clip(line.map(p=>[...p,w])))roads.push({name:t.name||'',kind,deep:t.tunnel==='yes'&&+t.layer<0?(line[0][1]<0?1:2):0,oneway:t.oneway==='yes',p})
   }else if(t.footway==='crossing')crossings.push(...clip(line).map(p=>p.map(q=>q.map(round))))
   else if(['footway','pedestrian','cycleway','path'].includes(hw))
    paths.push(...clip(line).map(p=>({w:hw==='pedestrian'?6:2.6,p:p.map(q=>q.map(round))})))
  }else if(t.building){
   const h=parseFloat(t.height)||(+t['building:levels']||4)*3.4
   const outlines=e.geometry?[e.geometry]:(e.members||[]).filter(m=>m.role==='outer'&&m.geometry).map(m=>m.geometry)
   for(const g of outlines){const p=ring(g);if(within(p)&&p.length>3)buildings.push({name:t['name:en']||t.name||'',h:round(h),p})}
  }else if(t.natural==='water'){const p=ring(e.geometry);if(within(p))water.push(p)}
  else{const p=ring(e.geometry);if(within(p))parks.push(p)}
 }
 const joined=join(roads).map(r=>({...r,p:curve(taper(r.p)).map(p=>p.map(round))}))
 const data={bounds,roads:joined,paths,crossings,water,parks,buildings,relief:{edge,spacing,cells,heights:ground(raw)}}
 fs.writeFileSync(__dirname+'/tashkent.data.js','// Data © OpenStreetMap contributors, ODbL 1.0 (https://www.openstreetmap.org/copyright). Built by build-tashkent.cjs.\nconst tashkentData='+JSON.stringify(data)+'\n')
 console.log(Object.entries(data).map(([k,v])=>k+' '+(v.length??'')).join(', '))
 const len=r=>r.p.slice(1).reduce((s,q,i)=>s+Math.hypot(q[0]-r.p[i][0],q[1]-r.p[i][1]),0)
 for(const r of joined.filter(r=>r.kind!=='service').sort((a,b)=>len(b)-len(a)).slice(0,22))console.log(r.name,r.kind,Math.round(len(r))+' m',[...new Set(r.p.map(p=>p[2]))].join('/'),r.p[0].join(),r.p.at(-1).join())
})
