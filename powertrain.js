// Agera RS petrol twin-turbo V8, seven-speed dual clutch, rear drive. Speed in m/s, torque in Nm, output in newtons.
class Powertrain {
 constructor(radius,mass=1395){
  this.radius=radius
  this.mass=mass
  this.ratios=[-2.9,2.75,1.65,1.24,1.02,.88,.76,.65]
  this.redline=8250
  this.manual=false
  this.reset()
 }
 reset(){
  this.gear=1
  this.rpm=900
  this.shift=this.boost=this.throttle=this.delay=this.limit=0
  this.braking=false
  this.burnout=false
  this.force=0
 }
 ratio(g=this.gear){return this.ratios[g]*4}
 roadRPM(speed,g=this.gear){return Math.abs(speed*this.ratio(g))*30/(Math.PI*this.radius)}
 change(g,speed){
  if(this.shift>0||g<1||g>=this.ratios.length||!this.gear||g===this.gear)return
  if(g<this.gear && this.roadRPM(speed,g)>this.redline)return
  this.shift=g>this.gear ? .06 : .09
  this.gear=g
 }
 step(dt,speed,gas,handbrake,grounded,burnout){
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
  this.throttle=smooth(this.throttle,demand,demand?9:17)
  const g=this.gear,road=this.roadRPM(speed)
  if(!this.manual&&g&&grounded&&!handbrake){
   if(road>8075 && demand)this.change(g+1,speed)
   else if(g>1 && this.roadRPM(speed,g-1)<(demand?5400:2600))this.change(g-1,speed)
  }
  // Slip the clutch at launch. During a shift the clutch briefly disconnects.
  const coupled=grounded&&!handbrake&&speed*this.ratio()>=-.1
  const target=coupled?Math.max(900+this.throttle*1100/Math.sqrt(this.gear||1),this.roadRPM(speed)):
   900+this.throttle*7600
  this.rpm=smooth(this.rpm,Math.min(this.redline,target),this.shift?38:coupled?26:6)
  if(this.rpm>=this.redline-10||coupled&&road>=this.redline)this.limit=.095
  if(this.limit&&!coupled)this.rpm-=dt*7600
  const rpm=this.rpm
  // Full-load curve interpolated between factory data points.
  const pressure=this.throttle*Math.min(1,Math.max(0,(rpm-900)/1800))
  this.boost=smooth(this.boost,pressure,pressure>this.boost?6:11)
  // Torque between published points is estimated. Cap shaft power at 865 kW.
  const curve=rpm<2700?500+(rpm-900)*500/1800:
   rpm<4100?1000+(rpm-2700)*280/1400:
   rpm<6170?1280-(rpm-4100)*180/2070:
   rpm<7800?1100-(rpm-6170)*41/1630:1059-(rpm-7800)*.26
  const torque=Math.min(curve,865000*30/(Math.PI*rpm))
  const pull=this.throttle*torque*(.52+.48*this.boost)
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
