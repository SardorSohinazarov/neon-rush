// Makes race-track.data.js: the lap of the time trial, from the roads of tashkent.data.js.
// Run "node build-race.cjs" after a change of the roads, then "node test-race.cjs".
const fs=require('fs'),{hypot,min,max,round}=Math
const {roads}=new Function(fs.readFileSync(__dirname+'/tashkent.data.js','utf8')+';return tashkentData')()
// One lap clockwise, with the traffic, on the surface: Karimov, Furqat, Navoiy, Abay.
const lap=[117,19,114,86,3,18,121,135,59],START=[175,571],STEP=4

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
const lines=lap.map(id=>even(roads[id].p.map(q=>q.slice(0,3)),1).map((q,i,all)=>q.length>2?q:[...q,all[0][2]]))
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
// Round the corners as a car takes them.
for(let pass=0;pass<3;pass++)points=points.map((q,i)=>q.map((_,k)=>{let sum=0;for(let j=-10;j<=10;j++)sum+=points.at((i+j)%points.length)[k];return sum/21}))
points=closed(points)
const first=points.reduce((b,q,i)=>hypot(q[0]-START[0],q[1]-START[1])<hypot(points[b][0]-START[0],points[b][1]-START[1])?i:b,0)
points=[...points.slice(first),...points.slice(0,first)]
// Whole number of steps, so that the last one ends on the first point.
points=even([...points,points[0]],points.length/round(points.length/STEP)).slice(0,round(points.length/STEP))
fs.writeFileSync(__dirname+'/race-track.data.js','// Made by build-race.cjs. The middle of the lap every '+STEP+' m from the start: x, z, width.\nconst raceTrackData=['+points.map(q=>q.map(v=>+v.toFixed(1))).join()+']\n')
console.log(points.length,'points')
