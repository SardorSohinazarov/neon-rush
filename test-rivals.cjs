// node test-rivals.cjs [car ...]: at every level of difficulty five opponents race each other over the whole lap. Nobody drives through
// anybody or leaves the asphalt, all of them finish, and nobody is far quicker or slower than a person can be.
const fs=require('fs'),assert=require('assert'),read=file=>fs.readFileSync(__dirname+'/'+file+'.js','utf8')
new Function('assert','chosen',['profiles','race-track.data','race','race-rivals'].map(read).join('\n')+'\n;('+run+')()')(assert,process.argv.slice(2))
function run(){
 const course=raceCourse(raceTrackData,raceTrackSides),route=raceRoute(course),{abs}=Math
 for(const me of chosen.length?chosen:Object.keys(profiles)){const quickest=[];for(const skill of raceLevels)for(const still of [0,1500,2900,4100]){
  const models=raceModels(me),own=racePace(profiles[me],skill)
  const cars=Array.from({length:5},(_,i)=>{
   const id=models[i%models.length],p=profiles[id],g=raceGrid(i),driver=raceDriver(route,mixPace(racePace(p,skill),own),i*1.7+.4)
   return {id,W:p.dimensions[0],L:p.dimensions[2],s:RUNUP+g.way,shift:g.side,side:g.side,v:0,slip:0,push:0,driver}
  })
  // A person who does not get away from the last place of the grid, or stands in the middle of the road further on.
  const g=raceGrid(5),person={s:still?RUNUP+still:RUNUP+g.way,shift:still?0:g.side,v:0,W:1.9,L:4.5}
  const dt=1/60;let t=0,passed=0,closest=Infinity,order=''
  for(;t<400&&cars.some(c=>!c.driver.gone);t+=dt){
   for(const c of cars){c.driver.go=t>1;if(!c.driver.gone)c.driver.step(c,dt,[person,...cars.filter(o=>o!==c&&!o.driver.gone)])}
   const on=cars.filter(c=>!c.driver.gone)
   for(const [i,a] of on.entries()){
    const [lo,hi]=a.driver.bounds(a,a.s)
    assert(a.shift>lo-1.1&&a.shift<hi+1.1,me+': off the road at '+(a.s-RUNUP).toFixed(0)+' '+a.shift.toFixed(1)+' of '+lo.toFixed(1)+'..'+hi.toFixed(1))
    for(const b of [person,...on.slice(i+1)]){
     const ds=abs(a.s-b.s)-(a.L+b.L)/2,dx=abs(a.shift-b.shift)-(a.W+b.W)/2
     // A graze of the bumpers while somebody brakes hard in a crowd is allowed.
     if(ds<-1){closest=Math.min(closest,dx);assert(dx>-.25,me+': through each other at '+(a.s-RUNUP).toFixed(0)+' '+dx.toFixed(2)+' '+ds.toFixed(2)+' speeds '+a.v.toFixed(1)+' '+b.v.toFixed(1)+' slip '+a.slip.toFixed(1))}
    }
   }
   const now=[...cars].sort((a,b)=>b.s-a.s).map(c=>cars.indexOf(c)).join('');if(now!==order){passed++;order=now}
  }
  const times=cars.map(c=>c.driver.finish)
  assert(times.every(v=>v!==null),me+': not all finished: '+cars.map(c=>[(c.s-RUNUP).toFixed(1),c.shift.toFixed(2),c.v.toFixed(2),c.slip.toFixed(2)].join(' ')).join(' | '))
  if(!still)quickest.push(Math.min(...times))
  console.log(me.padEnd(7),'skill',skill,still?'someone standing at '+still:'free road'.padEnd(24),times.map(raceTime).join('  '),' changes of place',passed,' closest side by side',closest.toFixed(2),'m')
 }
 // Every level is clearly quicker than the one before.
 assert(quickest.every((t,i)=>!i||t<quickest[i-1]-3),me+': levels too close '+quickest)}
 console.log('Rivals OK')
}