// Makes race-track.data.js: the lap of the race, from the roads of tashkent.data.js and tashkent-tunnel.js.
// Run "node build-race.cjs" after a change of the roads, then "node test-race.cjs".
const fs=require('fs'),{hypot,min,max,round,abs}=Math
const code=['tashkent.data','tashkent-tunnel','tashkent-terrain'].map(f=>fs.readFileSync(__dirname+'/'+f+'.js','utf8')).join('\n')
const {roads,terrain,tunnel}=new Function('THREE','garage',code+';return {roads:tashkentData.roads,terrain:createTashkentTerrain(660),tunnel:tashkentTunnel}')(require('./three.min.js'),{x:260.4,z:122})
// The last roads are those of tashkent-tunnel.js: the slip road up to the side road and the gap in the middle.
const slip=roads.length-5,gap=roads.length-1
// One lap with the traffic: Karimov, Abay, Navoiy, Furqat, through the tunnel, round on Bunyodkor avenue
// and back above.
const lap=[69,20,137,136,120,113,1,gap,4,slip,114,138],START=[-150,575],STEP=4
// Marks for the clock near these places.
const GATES=[[512,0],[0,-559],[-508,200],[-740,905]]

const even=(p,step)=>{
 const out=[]
 let left=0
 for(let i=1;i<p.length;i++){
  const a=p[i-1],b=p[i],l=hypot(b[0]-a[0],b[1]-a[1])
  let t=left
  for(;t<l;t+=step)out.push(a.map((v,k)=>v+(b[k]-v)*t/l))
  left=t-l
 }
 return out
}
// x, z, width, how far to either side the corners may be rounded, and which underpass the road uses.
// Through the gap the lap swings out, or the turn would be too narrow for the G63.
const swing=[[322,-7.8],[340,-8.2],[358,-9.2],[372,-9.8],...Array.from({length:13},(_,i)=>[390+9.8*Math.sin(i/12*Math.PI),-9.8*Math.cos(i/12*Math.PI)]),[374,9.6],[364,8.6],[356,7.8]].map(([t,n])=>[...tunnel.at(t,n),10])
const lines=lap.map(id=>even((id===gap?swing:roads[id].p).map(q=>[q[0],q[1],q[2],id===gap?2:10,roads[id].deep]),1))
// Where one road leaves for the next: the nearest pair of points.
const joints=lines.map((a,n)=>{
 const b=lines[(n+1)%lines.length]
 let best={d:Infinity}
 a.forEach((p,i)=>b.forEach((q,j)=>{const d=hypot(p[0]-q[0],p[1]-q[1]);if(d<best.d)best={d,i,j}}))
 if(best.d>6)throw Error('Roads '+lap[n]+' and '+lap[(n+1)%lap.length]+' do not meet: '+best.d)
 return best
})
let points=lines.flatMap((l,n)=>{
 const from=joints.at(n-1).j,to=joints[n].i
 if(to<=from)throw Error('Road '+lap[n]+' is left before it is entered')
 return l.slice(from,to)
})
const closed=p=>even([...p,p[0]],1)
points=closed(points)
// Round the corners as a car takes them; the narrow turn in the gap keeps its shape.
{
 const n=points.length,tight=points.map((q,i)=>{let r=10;for(let j=-24;j<=24;j++)r=min(r,points[(i+j+n)%n][3]+abs(j)/3);return max(2,round(r))})
 for(let pass=0;pass<3;pass++)points=points.map((q,i)=>q.map((v,k)=>{if(k>2)return v;let sum=0;for(let j=-tight[i];j<=tight[i];j++)sum+=points[(i+j+n)%n][k];return sum/(2*tight[i]+1)}))
}
points=closed(points)
const nearest=([x,z])=>points.reduce((b,q,i)=>hypot(q[0]-x,q[1]-z)<hypot(points[b][0]-x,points[b][1]-z)?i:b,0)
const first=nearest(START)
points=[...points.slice(first),...points.slice(0,first)]
// Whole number of steps, so that the last one ends on the first point.
points=even([...points,points[0]],points.length/round(points.length/STEP)).slice(0,round(points.length/STEP))

// Asphalt to the left and to the right of every point, at the height of the lap.
const main=roads.filter(r=>r.kind!=='service'),n=points.length
const height=(x,z,deep)=>deep?terrain.under(x,z,deep):terrain.surface(x,z)
const sides=points.map((p,i)=>{
 const a=points[(i-1+n)%n],b=points[(i+1)%n],l=hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l,deep=round(p[4]),y=height(p[0],p[1],deep)
 const near=main.flatMap(r=>r.p.slice(1).map((q,k)=>[r.p[k],q,r.deep])).filter(([a,b])=>min(a[0],b[0])<p[0]+30&&max(a[0],b[0])>p[0]-30&&min(a[1],b[1])<p[1]+30&&max(a[1],b[1])>p[1]-30)
 const street=(x,z)=>near.some(([a,b,r])=>{
  const u=b[0]-a[0],w=b[1]-a[1],l=u*u+w*w
  if(!l||(u*dx+w*dz)/Math.sqrt(l)<-.5&&abs(height(x,z,r)-y)<1&&hypot(x-p[0],z-p[1])>p[2]/2)return false
  const t=max(0,min(1,((x-a[0])*u+(z-a[1])*w)/l))
  return hypot(x-a[0]-t*u,z-a[1]-t*w)<(a[2]+(b[2]-a[2])*t)/2&&abs(height(x,z,r)-y)<1
 })
 return [-1,1].map(side=>{let o=0;while(o<9&&street(p[0]-dz*side*(o+.25),p[1]+dx*side*(o+.25)))o+=.25;return o})
})
const length=points.reduce((s,p,i)=>s+hypot(points[(i+1)%n][0]-p[0],points[(i+1)%n][1]-p[1]),0)
fs.writeFileSync(__dirname+'/race-track.data.js',`// Made by build-race.cjs. The middle of the lap every ${STEP} m from the start: x, z, width.
const raceTrackData=[${points.map(q=>q.slice(0,3).map(v=>+v.toFixed(1))).join()}]
// For the same points: asphalt to the left and to the right, and 1 or 2 bits of the underpass the road uses.
const raceTrackSides=[${points.map((q,i)=>[...sides[i],round(q[4])]).join()}]
// Marks for the clock, metres from the start.
const raceTrackGates=[${GATES.map(g=>round(nearest(g)*length/n))}]
`)
console.log(n,'points',length.toFixed(0),'m, gates',GATES.map(g=>round(nearest(g)*length/n)).join())
let low=points.map((p,i)=>[sides[i][0]+sides[i][1],i]).sort((a,b)=>a[0]-b[0]).slice(0,10)
console.log('narrowest',low.map(([w,i])=>w+' at '+round(i*length/n)+' ('+points[i].slice(0,2).map(round)+')').join('  '))
console.log('closest edge',points.map((p,i)=>[min(...sides[i]),i]).sort((a,b)=>a[0]-b[0]).slice(0,8).map(([w,i])=>w+' at '+round(i*length/n)+' ('+points[i].slice(0,2).map(round)+')').join('  '))