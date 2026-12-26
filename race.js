// Races on the lap of race-track.data.js, through the south underpass and back above. Alone it is a time
// trial: laps against the clock and the best lap of every car. With opponents (race-rivals.js) it is one lap
// for the best place. The first two functions know nothing of the page: test-race.cjs runs them in Node.

// The lap as a closed line of points: x, z, width, asphalt to the left and right, underpass. s is metres
// from the start, forward along the lap.
function raceCourse(flat,sides=null){
 const {hypot,atan2,sin,cos,abs,max,min,floor}=Math,n=flat.length/3,p=[]
 for(let i=0;i<n;i++)p.push({x:flat[3*i],z:flat[3*i+1],w:flat[3*i+2],left:sides?sides[3*i]:flat[3*i+2]/2,right:sides?sides[3*i+1]:flat[3*i+2]/2,deep:sides?sides[3*i+2]:0})
 let length=0
 p.forEach((a,i)=>{
  const b=p[(i+1)%n]
  a.s=length;a.l=hypot(b.x-a.x,b.z-a.z);a.dx=(b.x-a.x)/a.l;a.dz=(b.z-a.z)/a.l
  length+=a.l
 })
 const wrap=s=>(s%length+length)%length
 function at(s){
  s=wrap(s)
  let i=min(n-1,floor(s/length*n))
  while(i<n-1&&s>=p[i+1].s)i++
  while(i&&s<p[i].s)i--
  const a=p[i],b=p[(i+1)%n],t=(s-a.s)/a.l
  return {i,x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,w:a.w+(b.w-a.w)*t,dx:a.dx,dz:a.dz}
 }
 // The nearest place on the lap within reach metres of s. The road may come close to itself elsewhere.
 function find(x,z,s,reach=60){
  const from=at(s-reach).i,count=Math.ceil(2*reach/length*n)+2
  let best={d:Infinity,s:0,w:0}
  for(let k=0;k<count;k++){
   const a=p[(from+k)%n],t=max(0,min(a.l,(x-a.x)*a.dx+(z-a.z)*a.dz)),d=hypot(x-a.x-a.dx*t,z-a.z-a.dz*t)
   if(d<best.d)best={d,s:a.s+t,w:a.w}
  }
  return best
 }
 // Corners: where the road bends more tightly than 130 m. turn: radians, to the right positive.
 const corners=[],angle=a=>atan2(sin(a),cos(a)),R=3
 let open=null
 p.forEach((a,i)=>{
  const b=p[(i+R)%n],c=p[(i-R+n)%n],bend=angle(atan2(b.dz,b.dx)-atan2(c.dz,c.dx))/(2*R*length/n)
  if(abs(bend)<1/130){open=null;return}
  if(!open||open.turn*bend<0)corners.push(open={from:a.s,to:a.s,turn:0})
  open.to=a.s;open.turn+=bend*a.l
 })
 return {points:p,length,at,find,wrap,corners:corners.filter(c=>abs(c.turn)>.35)}
}

// Laps against the clock. The first one starts from standstill at the green light, the next ones
// at the line. Whoever leaves the road goes on counting only where the lap was left.
function raceLaps(course,gates,from=0){
 const {length}=course,marks=[...gates,length],MARGIN=12
 // way: metres driven along the lap, the line being at 0.
 let way=from,clock=0,began=0,lap=0,next=0,splits=[],off=false,back=0
 return {
  get lap(){return lap+1},get time(){return clock-began},get off(){return off},get way(){return way},get wrong(){return back>1.2},
  // vx, vz: speed over the ground. Returns what happened: {split} or {finish}, or null.
  step(dt,x,z,vx=0,vz=0){
   clock+=dt
   const near=course.find(x,z,way)
   off=near.d>near.w/2+MARGIN
   const road=course.at(way),along=vx*road.dx+vz*road.dz
   back=!off&&along<-3?back+dt:0
   if(off)return null
   const gone=course.wrap(near.s-way+length/2)-length/2
   way+=gone
   const mark=lap*length+marks[next]
   if(way<mark||gone<=0)return null
   // The moment of crossing lies between two frames.
   const when=clock-dt*Math.min(1,(way-mark)/gone),time=when-began
   if(next<gates.length){
    splits.push(time);next++
    return {split:next,time}
   }
   const done={finish:lap+1,time,splits}
   splits=[];next=0;lap++;began=when
   return done
  }
 }
}

const raceTime=t=>{
 const n=Math.floor(t*100+1e-6)
 return Math.floor(n/6000)+':'+String(Math.floor(n/100)%60).padStart(2,'0')+'.'+String(n%100).padStart(2,'0')
}

// The race in the game. drive: what the race needs of the car, map: the line on the small map.
function setupRace({T,scene,terrain,car,name,map,drive}){
 const course=raceCourse(raceTrackData,raceTrackSides),GATES=raceTrackGates,GRID=-9,MOST=5
 // The number belongs to the lap: another lap has other records.
 const key='neon.race.2.'+car,find=id=>document.getElementById(id)
 // Height of the road at a place of the lap.
 const level=(q,x=q.x,z=q.z)=>terrain.road(x,z,course.points[q.i].deep)
 let best=null
 try{const saved=JSON.parse(localStorage.getItem(key));if(saved?.time>0&&saved.splits?.length===GATES.length)best=saved}catch{}

 // --- What stands and lies on the road during a race only. Nothing of it can be hit.
 const props=new T.Group()
 props.name='Race';props.visible=false
 scene.add(props)
 // Flat shapes on the road. Corners in metres to the right of the lap and along it, counterclockwise.
 const paint={position:[],normal:[],color:[],index:[]}
 function mark(s,corners,color){
  const first=paint.position.length/3,q=course.at(s),c=new T.Color(color)
  for(const [side,along] of corners){
   const x=q.x-q.dz*side+q.dx*along,z=q.z+q.dx*side+q.dz*along
   paint.position.push(x,level(q,x,z)+.035,z);paint.normal.push(0,1,0);paint.color.push(c.r,c.g,c.b)
  }
  for(let i=2;i<corners.length;i++)paint.index.push(first,first+i-1,first+i)
 }
 // Chequered line across the road, in squares of about .6 m.
 {
  const w=course.at(0).w-.4,n=Math.round(w/.6),k=w/n
  for(let i=0;i<n;i++)for(let j=0;j<3;j++){
   const a=-w/2+i*k,b=(j-1.5)*k
   mark(0,[[a,b],[a+k,b],[a+k,b+k],[a,b+k]],(i+j)%2?0x16181c:0xf2f2ee)
  }
 }
 // Arrows lead into every corner and through it: some of them lie in wide junctions.
 for(const c of course.corners)for(let s=c.from-60;s<c.to+8;s+=s<c.from-10?20:11){
  mark(s,[[0,1.5],[-1.5,0],[-1.5,-1.2],[0,.3]],0xf5a623)
  mark(s,[[0,1.5],[0,.3],[1.5,-1.2],[1.5,0]],0xf5a623)
 }
 {
  const g=new T.BufferGeometry()
  for(const k of ['position','normal','color'])g.setAttribute(k,new T.Float32BufferAttribute(paint[k],3))
  g.setIndex(paint.index)
  const lines=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.9,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6}))
  lines.renderOrder=1
  props.add(lines)
 }
 // From the middle of the road to the kerb, behind which the posts stand.
 const kerbAt=(q,side)=>{
  let o=q.w/2-1
  while(o<16&&terrain.raise(q.x-q.dz*side*o,q.z+q.dx*side*o)<terrain.kerb*.99)o+=.25
  return o+.6
 }
 const metal=new T.MeshLambertMaterial({color:0x2a2f38})
 function sign(text,ink,back,w,h){
  const canvas=document.createElement('canvas'),g=canvas.getContext('2d')
  canvas.width=Math.min(1024,Math.round(w/h*128));canvas.height=128
  g.fillStyle=back;g.fillRect(0,0,canvas.width,128)
  g.fillStyle=ink;g.font='900 84px Arial';g.textAlign='center';g.textBaseline='middle'
  g.fillText(text,canvas.width/2,68)
  const picture=new T.CanvasTexture(canvas)
  picture.colorSpace=T.SRGBColorSpace;picture.anisotropy=4
  return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map:picture}))
 }
 // Two posts and a board over the road, to be read by those who come along the lap.
 function arch(s,text,ink,back,height,w,h){
  const q=course.at(s),right=kerbAt(q,1),left=kerbAt(q,-1),aside=(right-left)/2,span=right+left,frame=new T.Group()
  frame.position.set(q.x-q.dz*aside,level(q),q.z+q.dx*aside)
  frame.rotation.y=Math.atan2(-q.dx,-q.dz)
  const bar=(w,h,d,x,y)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),metal);m.position.set(x,y,0);frame.add(m)}
  for(const side of [-1,1])bar(.28,height+1,.28,side*span/2,height/2-.5)
  bar(span+.28,.24,.28,0,height)
  const board=sign(text,ink,back,w,h),rear=new T.Mesh(new T.PlaneGeometry(w,h).rotateY(Math.PI),metal)
  board.position.set(-aside,height-h/2-.12,.16)
  rear.position.set(-aside,height-h/2-.12,.15)
  frame.add(board,rear);props.add(frame)
 }
 arch(0,'START  ·  FINISH','#111418','#f2f2ee',6.4,9,1.1)
 GATES.forEach((s,i)=>arch(s,'N'+(i+1),'#ffffff','#2563c9',6.2,3,.9))

 // --- The clock on the screen.
 const style=document.createElement('style')
 style.textContent=`
#race{position:fixed;z-index:3;top:12px;left:50%;transform:translateX(-50%);text-align:center;text-shadow:0 2px 8px #110824;pointer-events:none;white-space:nowrap}
#race[hidden],#raceCount[hidden]{display:none}
#raceClock{font:italic 900 40px Arial;font-variant-numeric:tabular-nums}
#race small{letter-spacing:.5px;font-size:13px;margin-top:2px}
#raceNote{min-height:22px;margin-top:6px;font-size:17px}
#raceNote.good{color:#6dff9c}
#raceNote.bad{color:#ff8f9f}
#racePlace{font:italic 900 30px Arial;color:#57fff5}
#racePlace:empty{display:none}
#raceTurn{font:bold 20px Arial;color:#ffc04d;min-height:24px}
#raceCount{position:fixed;z-index:3;inset:0;display:grid;place-items:center;padding-bottom:16vh;font:italic 900 clamp(80px,22vh,200px) Arial;text-shadow:0 4px 30px #110824;pointer-events:none}
body.racing #ignition{display:none!important}
@media(any-pointer:coarse){#race{top:max(62px,env(safe-area-inset-top))}#raceClock{font-size:28px}}
@media(any-pointer:coarse) and (max-width:560px){#race{top:128px}}`
 document.head.append(style)
 const hud=document.createElement('section'),count=document.createElement('div')
 hud.id='race';hud.hidden=true
 hud.setAttribute('aria-label','Poyga')
 hud.innerHTML='<div id="racePlace"></div><div id="raceClock"></div><small id="raceInfo"></small><div id="raceNote" role="status"></div><div id="raceTurn"></div>'
 count.id='raceCount';count.hidden=true
 document.body.append(hud,count)
 // Chosen in the menu before every race.
 let rivals=3,skill=1
 const models=raceModels(car),short={gentra:'Gentra',cobalt:'Cobalt',malibu:'Malibu',g63:'G63',agera:'Agera'}
 const text=(id,value)=>{const e=find(id);if(e.textContent!==value)e.textContent=value}
 let noteLeft=0
 function note(value,kind='',seconds=4){text('raceNote',value);find('raceNote').className=kind;noteLeft=seconds}
 const gap=d=>(d<0?'−':'+')+Math.abs(d).toFixed(2)

 // --- The opponents.
 const COLOURS=[['Qizil',0xb3202a],['Oq',0xf1f2f0],['Ko‘k',0x1f4fa8],['Sariq',0xe0a010],['Qora',0x16181b]]
 let road=null,field=[],place=null,mine=null
 function line(){
  tashkentTraffic.race(null)
  field=[];mine=null
  if(!rivals)return
  road??=raceRoute(course,(x,z,deep)=>terrain.road(x,z,deep))
  // The first car on the grid is not always the same one.
  const turn=Math.floor(Math.random()*COLOURS.length),own=racePace(profiles[car],skill)
  const list=Array.from({length:rivals},(_,i)=>{
   const id=models[(i+turn)%models.length],[colour,paint]=COLOURS[(i+turn)%COLOURS.length],grid=raceGrid(i)
   return {id,paint,name:colour+' '+short[id],s:RUNUP+grid.way,side:grid.side,driver:raceDriver(road,mixPace(racePace(profiles[id],skill),own),Math.random()*10)}
  })
  const cars=tashkentTraffic.race(road,list,()=>{
   if(!laps||laps.off)return null
   const q=course.at(laps.way)
   return {s:RUNUP+laps.way,shift:(place.z-q.z)*q.dx-(place.x-q.x)*q.dz,v:place.vx*q.dx+place.vz*q.dz}
  })
  field=cars.map((c,i)=>({name:list[i].name,car:c,driver:list[i].driver}))
 }
 // First those who have finished, by their time, then the others by the way they have come.
 function standing(){
  const all=[{me:true,name:'Siz',time:mine,way:laps.way},...field.map(f=>({name:f.name,paint:f.car.paint,time:f.driver.finish,way:f.car.s-RUNUP}))]
  return all.sort((a,b)=>a.time!==null&&b.time!==null?a.time-b.time:a.time!==null?-1:b.time!==null?1:b.way-a.way)
 }
 let laps=null,wait=0,shown=0,go=0,since=0
 const route=map(course.points)
 // How many opponents, and which of the levels of difficulty.
 function start(choice){
  if(!drive.ready())return
  if(choice){rivals=Math.min(MOST,choice.rivals);skill=raceLevels[choice.level]}
  const grid=rivals?raceGrid(rivals):{way:GRID,side:0},q=course.at(grid.way)
  const X=q.x-q.dz*grid.side,Z=q.z+q.dx*grid.side
  laps=raceLaps(course,GATES,grid.way)
  place={x:X,z:Z,vx:0,vz:0}
  wait=3.6;shown=go=since=0
  count.hidden=true
  tashkentTraffic.clear(true)
  line()
  drive.place(X,Z,Math.atan2(-q.dx,-q.dz))
  document.body.classList.add('racing')
  props.visible=true;hud.hidden=false
  route.show(true);route.mark(null)
  note('')
  refresh()
 }
 function quit(){
  if(!laps)return
  laps=null;wait=go=0
  tashkentTraffic.race(null)
  field=[];mine=null
  tashkentTraffic.clear(false)
  document.body.classList.remove('racing')
  props.visible=false;hud.hidden=count.hidden=true
  route.show(false)
 }
 function refresh(){
  text('racePlace',field.length?standing().findIndex(r=>r.me)+1+' / '+(field.length+1):'')
  text('raceClock',raceTime(mine??laps.time))
  if(mine!==null){text('raceInfo','Marra');text('raceTurn','');return}
  text('raceInfo',field.length?name+'  ·  1 aylana':laps.lap+'-aylana  ·  '+name+'  ·  '+(best?'Rekord '+raceTime(best.time):'Rekord hali yo‘q'))
  // The next corner, from 300 m before it until its end.
  const s=course.wrap(laps.way),c=course.corners.find(c=>course.wrap(c.to-s)<c.to-c.from+300)
  const left=c&&course.wrap(c.to-s)>c.to-c.from?Math.ceil(course.wrap(c.from-s)/10)*10:0
  text('raceTurn',!c||laps.off?'':(c.turn>0?'O‘ngga ➜':'⬅ Chapga')+(left?' '+left+' m':''))
 }
 return {
  start,quit,
  get active(){return laps!==null},
  // For the menu: where the race stands, and after the finish who came when.
  now:()=>(field.length?standing().findIndex(r=>r.me)+1+'-o‘rin, ':'')+raceTime(mine??laps.time),
  result(){
   if(!laps||mine===null)return null
   const rows=standing().map(r=>({me:!!r.me,name:r.name,time:r.time,colour:r.paint?'#'+r.paint.getHexString():''}))
   return {since,place:rows.findIndex(r=>r.me)+1,rows}
  },
  // The car stands still until the light turns green.
  get waiting(){return wait>0},
  // Once per frame. dt runs the countdown; driven, the time the car has really moved, runs the clock.
  update(dt,driven,x,z,vx,vz){
   if(!laps)return
   place={x,z,vx,vz}
   if(field.length)route.cars(field.map(f=>f.car))
   if(mine!==null)since+=dt
   if(wait>0){
    wait-=dt
    const n=Math.ceil(wait)
    if(wait<=0){for(const f of field)f.driver.go=true;count.textContent='BOSHLA!';go=.9;drive.beep(880,.5)}
    else if(n<=3&&n!==shown){shown=n;count.textContent=n;drive.beep(440,.16)}
    count.hidden=wait>3
    return
   }
   if(go>0&&(go-=dt)<=0)count.hidden=true
   const event=laps.step(driven,x,z,vx,vz)
   if(field.length){
    if(event?.split)note('N'+event.split+'  '+raceTime(event.time))
    if(event?.finish&&mine===null){
     mine=event.time
     const at=standing().findIndex(r=>r.me)+1
     note(at===1?'G‘alaba!':at+'-o‘rin',at===1?'good':'',1e9)
     drive.beep(at===1?1175:660,.4)
    }
   }else if(event?.split){
    const d=best&&event.time-best.splits[event.split-1]
    note('N'+event.split+'  '+raceTime(event.time)+(best?'  '+gap(d):''),!best?'':d<0?'good':'bad')
   }
   if(!field.length&&event?.finish){
    const d=best&&event.time-best.time
    if(!best||d<0){
     note((best?'Yangi rekord!  ':'Birinchi natija:  ')+raceTime(event.time)+(best?'  '+gap(d):''),'good',7)
     best={time:event.time,splits:event.splits}
     try{localStorage.setItem(key,JSON.stringify(best))}catch{}
     drive.beep(1175,.35)
    }else note('Aylana  '+raceTime(event.time)+'  '+gap(d),'bad',7)
   }
   route.mark(laps.off&&mine===null?course.at(laps.way):null)
   if(mine!==null);
   else if(laps.off)note('Trassadan chiqdingiz: xaritadagi sariq nuqtaga qayting','bad',.4)
   else if(laps.wrong)note('Teskari yo‘nalish!','bad',.4)
   else if(noteLeft>0&&(noteLeft-=dt)<=0)note('')
   refresh()
  }
 }
}
