class Powertrain {
 constructor(profile){
  this.profile=profile
  this.radius=profile.frontRadius*profile.frontDrive+profile.rearRadius*(1-profile.frontDrive)
  this.mass=profile.mass
  this.ratios=profile.ratios
  this.redline=profile.redline
  this.manual=false
  this.reset()
 }
 reset(){
  this.gear=1
  this.rpm=this.profile.idle
  this.shift=this.boost=this.throttle=this.delay=this.limit=0
  this.braking=false
  this.burnout=false
  this.force=0
 }
 ratio(g=this.gear){return this.ratios[g]*this.profile.finalDrive}
 roadRPM(speed,g=this.gear){return Math.abs(speed*this.ratio(g))*30/(Math.PI*this.radius)}
 change(g,speed){
  if(this.shift>0||g<1||g>=this.ratios.length||!this.gear||g===this.gear)return
  if(g<this.gear && this.roadRPM(speed,g)>this.redline)return
  this.shift=this.profile.shiftTime*(g>this.gear?1:1.5)
  this.gear=g
 }
 step(dt,speed,gas,handbrake,grounded,burnout){
  const p=this.profile
  const smooth=(a,b,k)=>a+(b-a)*(1-Math.exp(-k*dt))
  this.shift=Math.max(0,this.shift-dt)
  this.limit=Math.max(0,this.limit-dt)
  const opposite=gas*speed<-.12
  this.delay=opposite ? .32 : gas?Math.max(0,this.delay-dt):0
  this.braking=opposite||this.delay>0
  if(gas&&!this.braking && (gas<0)!==(this.gear===0)){
   this.gear=gas<0?0:1
   this.shift=.12
  }
  const demand=this.braking||handbrake&&!burnout?0:Math.abs(gas)
  this.throttle=smooth(this.throttle,demand,demand?p.response:17)
  const g=this.gear,road=this.roadRPM(speed)
  if(!this.manual&&g&&grounded&&!handbrake){
   const cruising=!demand
   if(road>(cruising?p.shiftAt*.48:p.shiftAt))this.change(g+1,speed)
   else if(g>1 && this.roadRPM(speed,g-1)<(cruising?p.shiftAt*.32:p.shiftAt*.67))this.change(g-1,speed)
  }
  // Slip the clutch at launch. During a shift the clutch briefly disconnects.
  const coupled=grounded&&!handbrake&&speed*this.ratio()>=-.1
  const target=coupled?Math.max(p.idle+this.throttle*1100/Math.sqrt(this.gear||1),this.roadRPM(speed)):
   p.idle+this.throttle*(p.redline-p.idle+250)
  this.rpm=smooth(this.rpm,Math.min(this.redline,target),this.shift?38:coupled?26:6)
  if(this.rpm>=this.redline-10||coupled&&road>=this.redline)this.limit=.095
  if(this.limit&&!coupled)this.rpm-=dt*7600
  const rpm=this.rpm
  // Full-load curve interpolated between factory data points.
  const pressure=this.throttle*Math.min(1,Math.max(0,(rpm-p.idle)/1800))
  this.boost=smooth(this.boost,pressure,pressure>this.boost?p.boostRate:11)
  const points=p.torque
  let i=1
  while(i<points.length-1&&rpm>points[i][0])i++
  const [a,low]=points[i-1],[b,high]=points[i]
  const curve=low+(high-low)*Math.max(0,Math.min(1,(rpm-a)/(b-a)))
  const torque=Math.min(curve,p.kW*1000*30/(Math.PI*rpm))
  const governor=p.limit?Math.max(0,Math.min(1,(p.limit-speed*3.6)/2)):1
  // Torque converter multiplication fades as the turbine catches up in first.
  const converter=1+(this.gear===1?(p.converterGain||0)*Math.max(0,1-road/4500):0)
  const pull=converter*governor*this.throttle*torque*(p.bar===0?1:.52+.48*this.boost)
  const drag=Math.min(1,Math.abs(speed)/4)*(this.limit?1:1-this.throttle)*(18+rpm*.009)
  const clutch=this.shift?0:Math.min(1,(1+Math.abs(speed)/4)/(this.gear||1))
  const drive=this.limit||this.braking||handbrake&&!burnout?0:pull
  // Approximate wheel and engine rotational inertia reflected through the gearbox.
  const inertia=1+.035+.24*(this.ratio()/this.radius)**2/this.mass
  this.force=(drive-(coupled?drag:0))*this.ratio()*.9*clutch/(this.radius*inertia)
  if(!this.gear)this.force*=Math.max(0,1-Math.abs(speed)/13)
  if(!grounded||this.braking)this.force=0
  return this.force
 }
}
