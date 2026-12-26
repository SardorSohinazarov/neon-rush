// How the opponents of a race drive. Nothing here knows of the page or of the graphics: test-race.cjs runs
// it in Node. tashkent-traffic.js draws the cars and lets them be hit.

// The lap as one line of points a metre apart, from RUNUP metres before the start to well past the finish.
// level(x,z,deep) is the height of the road.
const RUNUP=70,COAST=340
function raceRoute(course,level=()=>0){
 const {min,max,hypot,atan2,sin,cos,sign,abs}=Math,n=Math.floor(RUNUP+course.length+COAST+60)
 const r={n,length:course.length,x:[],y:[],z:[],dx:[],dz:[],bend:[],deep:[],left:[],right:[],line:[],turn:new Array(n).fill(0)}
 const spots=Array.from({length:n},(_,i)=>course.at(i-RUNUP))
 for(const q of spots){const deep=course.points[q.i].deep;r.x.push(q.x);r.z.push(q.z);r.deep.push(deep);r.y.push(level(q.x,q.z,deep))}
 for(let i=0;i<n;i++){
  const a=max(0,i-2),b=min(n-1,i+2),x=r.x[b]-r.x[a],z=r.z[b]-r.z[a],l=hypot(x,z)||1
  r.dx.push(x/l);r.dz.push(z/l)
 }
 for(let i=0;i<n;i++){
  const a=max(0,i-5),b=min(n-1,i+5),t=atan2(r.dz[b],r.dx[b])-atan2(r.dz[a],r.dx[a])
  // Right turns are positive.
  r.bend.push(atan2(sin(t),cos(t))/(b-a))
  let left=7,right=7
  for(let k=-2;k<=2;k++){const p=course.points[(spots[i].i+k+course.points.length)%course.points.length];left=min(left,p.left);right=min(right,p.right)}
  r.left.push(left);r.right.push(right)
 }
 // Where the street gets narrower they move over in good time.
 for(const side of [r.left,r.right]){
  for(let i=n-2;i>=0;i--)side[i]=min(side[i],side[i+1]+.06)
  for(let i=1;i<n;i++)side[i]=min(side[i],side[i-1]+.15)
 }
 // The line they like: along the middle, and through a corner on its inner side.
 let line=r.bend.map((b,i)=>{
  const room=(b>0?r.right[i]:r.left[i])-1.8,most=abs(b)>1/25?1:3
  return sign(b)*max(0,min(room,most))*min(1,abs(b)*70)
 })
 for(let pass=0;pass<2;pass++){
  const sum=[0]
  for(const v of line)sum.push(sum.at(-1)+v)
  line=line.map((_,i)=>{const a=max(0,i-14),b=min(n,i+15);return (sum[b]-sum[a])/(b-a)})
 }
 r.line=line
 return r
}

// What a car can do in the hands of an opponent. skill 1 is a decent driver. A weaker one
// brakes earlier, corners more slowly and does not use all the power; a better one gets no more power than
// the car has.
const raceLevels=[.78,1,1.25]
function racePace(profile,skill=1){
 const G=9.81
 return {
  side:.55*G*profile.grip*skill,brake:.55*profile.brakes*skill,pull:.5*G*profile.grip,
  power:profile.kW*1000/profile.mass*Math.min(1,.4+.6*skill),drag:.5*1.225*profile.frontalArea*profile.cd/profile.mass,top:Math.min(60,(profile.limit??400)/3.6)
 }
}
// Opponents are about as strong as the car of the player, whatever they drive.
const mixPace=(a,b)=>Object.fromEntries(Object.keys(a).map(k=>[k,(a[k]+b[k])/2]))

// Which cars meet which: those of the same class.
const raceClasses=[['gentra','cobalt'],['malibu','g63'],['agera']]
const raceModels=id=>raceClasses.find(c=>c.includes(id))??raceClasses.at(-1)

// One opponent. car holds s (metres on the route), shift (metres to the right of its middle), v, slip,
// push, W and L, the same fields as a car of the traffic.
function raceDriver(route,pace,mark){
 const {min,max,abs,sqrt,floor,sin,exp}=Math,clamp=(v,a,b)=>max(a,min(b,v))
 // Speeds that the corners allow, and room to brake before them.
 const limits=route.bend.map(b=>min(pace.top,sqrt(pace.side/max(abs(b),1e-5))))
 for(let i=route.n-2;i>=0;i--)limits[i]=min(limits[i],sqrt(limits[i+1]**2+2*pace.brake))
 const habit=sin(mark*7)*1.1,line=RUNUP+route.length,end=line+COAST
 let think=0,target=null,wait=.12+.3*abs(sin(mark*13)),stuck=0,back=0
 const bounds=(car,s)=>{
  const i=clamp(floor(s),0,route.n-1),lo=-(route.left[i]-car.W/2-.4),hi=route.right[i]-car.W/2-.4
  return lo<hi?[lo,hi]:[(lo+hi)/2,(lo+hi)/2]
 }
 // Where to drive across the road, seeing all the others.
 function choose(car,others,wish){
  const [lo,hi]=bounds(car,car.s+car.v*.5),look=12+car.v*2.4,places=[clamp(wish,lo,hi),clamp(car.shift,lo,hi)]
  for(let c=lo;c<=hi;c+=.7)places.push(c)
  places.push(hi)
  let best=Infinity,to=car.shift
  for(const c of places){
   let cost=abs(c-wish)*.25+abs(c-car.shift)*.3
   for(const o of others){
    const ds=o.s-car.s,wide=(car.W+o.W)/2,long=(car.L+o.L)/2,over=abs(c-o.shift)<wide+(abs(ds)<long+.8?.35:.2)
    if(abs(ds)<long+.8){
     // Level with it: neither into it nor through it.
     // Where the road gets narrower the other one will be pushed inwards: leave it that room as well.
     const near=o.v>.1?clamp(o.shift,...bounds(car,o.s+o.v)):o.shift
     if(over||abs(c-near)<wide+.2||(o.shift-car.shift)*(o.shift-c)<0)cost+=over?1000:500
    }else if(ds>0&&ds<look){
     // Worst of all: over to where it could not stop any more.
     if(over)cost+=(1-ds/look)*9*clamp((wants-o.v)*.5,0,1)+(ds-long-1<(car.v**2-o.v**2)/(2*pace.brake)?300:0)
    }
    else if(ds<0&&over&&-ds<long+3+max(0,o.v-car.v)*3&&abs(car.shift-o.shift)>=wide)cost+=5+(-ds-long<(o.v-car.v)*3?60:0)
   }
   if(cost<best-.01){best=cost;to=c}
  }
  return to
 }
 let wants=0
 return {
  time:0,finish:null,go:false,limits,bounds,
  get way(){return this.at-RUNUP},at:0,
  step(car,dt,others){
   this.at=car.s
   if(this.go)this.time+=dt
   const i=clamp(floor(car.s+car.v*.08),0,route.n-1),before=car.v
   wants=limits[i]*(1+.02*sin(car.s*.006+mark))
   if(this.finish!==null)wants=min(wants,max(0,end-car.s)*.075)
   if(!this.go||this.time<wait)wants=0
   if((think-=dt)<=0||target===null){think=.13;target=choose(car,others,route.line[i]+habit*(abs(route.bend[i])>1/60?.3:1))}
   // Behind another car: no faster than lets it stop in time.
   let speed=wants
   for(const o of others){
    const ds=o.s-car.s,gap=ds-(car.L+o.L)/2,wide=(car.W+o.W)/2+(car.v<4?.08:.25)
    // Side by side into a place too narrow for two: the one behind gives way, but not to
    // somebody who stands there: it would wait for ever.
    if(ds>0&&gap<1&&o.v>.1){const [a,b]=bounds(car,car.s+car.v*1.2+6);if(b-a<wide+.3||[car.shift,o.shift].some(v=>v<a-.2||v>b+.2))speed=min(speed,max(0,o.v-2))}
    if(ds<=0||gap>170||min(abs(car.shift-o.shift),abs(car.shift+car.slip*.5-o.shift))>=wide)continue
    // Whoever stands is given room to steer round. From a standstill it creeps out to the side.
    if(stuck>.6&&gap>.35&&abs(target-o.shift)>=wide-.1){speed=min(speed,2.5);continue}
    speed=min(speed,sqrt(max(0,o.v)**2+1.4*pace.brake*max(0,gap-(o.v<2?4.5:1)-.12*car.v)))
    if(gap<2)speed=min(speed,max(0,o.v-(2-gap)*2))
   }
   // Too close to steer past: back a few metres first.
   if(stuck>3&&back<=0){back=3.5;stuck=.7}
   if(back>0&&car.v<.4){
    back-=1.4*dt
    if(!others.some(o=>car.s-o.s>0&&car.s-o.s<(car.L+o.L)/2+.6&&abs(car.shift-o.shift)<(car.W+o.W)/2)){car.s-=1.4*dt;speed=0}
   }
   const v=car.v,engine=min(pace.pull,pace.power*(.5+.3*min(1,v/40))/max(v,4))-pace.drag*v*v-.16
   const want=speed>v?min(engine,(speed-v)*4+.2):max(-1.5*pace.brake,(speed-v)*4)
   car.push+=clamp(want-car.push,-60*dt,14*dt)
   car.v=max(0,v+car.push*dt)
   if(car.v>2)back=0
   if(speed<.05&&car.v<.3){car.v=0;car.push=0}
   car.force=want
   stuck=back>0?.7:car.v<1.2&&wants>3?stuck+dt:car.v>3?0:stuck
   const step=(before+car.v)/2*dt,most=min(3.2,max(car.v*.17,min(.9,car.v*.5))),aim=clamp((target-car.shift)*1.2,-most,most)
   car.slip+=(aim-car.slip)*(1-exp(-dt*5))
   // Never into a car alongside, however both came to want the same place.
   for(const o of others){
    const d=car.shift-o.shift,wide=(car.W+o.W)/2
    if(abs(car.s-o.s)<(car.L+o.L)/2+.6+.7*max(0,(car.v-o.v)*(o.s>car.s?1:-1))&&abs(d)>wide-1&&abs(d)<wide+.4&&car.slip*d<=0)car.slip=abs(d)<wide+.2?(d<0?-1:1)*(abs(d)<wide+.08?1.6:.5):0
   }
   if(car.v<.05)car.slip=0
   car.side=car.shift+=car.slip*dt
   const [lo,hi]=bounds(car,car.s)
   if(car.shift<lo-.6||car.shift>hi+.6)car.shift+=(clamp(car.shift,lo,hi)-car.shift)*min(1,dt*2)
   car.s+=step
   if(this.finish===null&&car.s>=line)this.finish=this.time-(car.v>0?(car.s-line)/car.v:0)
   this.at=car.s
   // Far enough past the finish it leaves the race.
   this.gone=this.finish!==null&&car.v<.6
   return {step,aim}
  },
  // Think anew after a knock.
  shaken(){target=null}
 }
}

// Places on the grid, two by two: metres along and to the right of the lap.
const raceGrid=i=>({way:-9-7*i,side:i%2?2.4:-2.4})
